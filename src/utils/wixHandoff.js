const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const WIX_STORE_URL =
  env.VITE_WIX_STORE_URL || 'https://www.twentyninecake.com';

export const WIX_CART_HANDOFF_URL =
  env.VITE_WIX_CART_URL || 'https://www.twentyninecake.com/add-custom-cake';

export const WIX_CART_PAGE_URL =
  env.VITE_WIX_CART_PAGE_URL || `${WIX_STORE_URL.replace(/\/+$/, '')}/cart-page`;

export const WIX_BURNAWAY_PAGE_URL =
  env.VITE_WIX_BURNAWAY_URL || 'https://www.twentyninecake.com/burnawayboard';

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;
const ORDER_REF_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function sanitizeLocalOrderRef(raw) {
  const trimmed = String(raw || '').trim();
  if (!ORDER_REF_REGEX.test(trimmed)) return null;
  return trimmed.toUpperCase();
}

function generateRandomChars(length = 6) {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(length);
    cryptoObj.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < length; i += 1) {
      out += ORDER_REF_ALPHABET[bytes[i] % ORDER_REF_ALPHABET.length];
    }
    return out;
  }

  let out = '';
  while (out.length < length) {
    out += Math.random().toString(36).slice(2).toUpperCase();
  }
  return out.slice(0, length);
}

function generateRequestId() {
  return `req-${Date.now().toString(36)}-${generateRandomChars(6).toLowerCase()}`;
}

function canonicalizeValue(value) {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      const entry = value[key];
      if (entry !== undefined) {
        sorted[key] = canonicalizeValue(entry);
      }
    }
    return sorted;
  }
  return value;
}

/**
 * Generates a unique, Wix-safe custom cake order reference:
 * `BA-<ts36>-<6-char-random>` matching `/^BA-[A-Z0-9-]{4,36}$/i`.
 */
export function generateOrderRef() {
  const ts36 = Date.now().toString(36).toUpperCase();
  return `BA-${ts36}-${generateRandomChars(6)}`;
}

/**
 * Computes a deterministic canonical string representing the customer's cake
 * specification so retries or double-taps on an unchanged design reuse the
 * same `orderRef` for cart idempotency.
 */
export function computeDesignFingerprint(spec = {}) {
  const safeSpec = spec && typeof spec === 'object' ? spec : {};
  const rawSummaryLines = Array.isArray(safeSpec.summaryLines) ? safeSpec.summaryLines : [];
  const normalizedSummaryLines = rawSummaryLines
    .map((line) => canonicalizeValue(line))
    .sort((a, b) => {
      const sa = JSON.stringify(a);
      const sb = JSON.stringify(b);
      return sa < sb ? -1 : sa > sb ? 1 : 0;
    });

  const canonical = {
    addons: canonicalizeValue(
      safeSpec.addons && typeof safeSpec.addons === 'object' ? safeSpec.addons : {}
    ),
    extraColorCount: Math.max(0, Math.floor(Number(safeSpec.extraColorCount) || 0)),
    flavourId: String(safeSpec.flavourId ?? safeSpec.flavour ?? ''),
    pipingStyle: String(safeSpec.pipingStyle ?? ''),
    shape: String(safeSpec.shape || 'round'),
    size: String(safeSpec.size || '6"'),
    summaryLines: normalizedSummaryLines,
  };

  return JSON.stringify(canonical);
}

/**
 * Builds the compact Wix cart-handoff URL so the Wix Studio eCommerce Catalog
 * Service Plugin can verify the HKD total server-side and add ONE sole custom
 * cake item into the native Wix Cart (without relying on Wix Stores products).
 */
export function buildWixCartHandoffUrl(spec = {}, lang = 'en', baseUrl = WIX_CART_HANDOFF_URL) {
  const safeSpec = spec && typeof spec === 'object' ? spec : {};
  const url = new URL(baseUrl || WIX_CART_HANDOFF_URL);
  const params = url.searchParams;

  const orderRef = sanitizeLocalOrderRef(safeSpec.orderRef) || generateOrderRef();
  const shape = safeSpec.shape === 'heart' ? 'heart' : 'round';
  const size = String(safeSpec.size || '6"');
  const resolvedLang = String(lang || 'en');

  params.set('v', '2');
  params.set('lang', resolvedLang);
  params.set('rid', orderRef);
  params.set('shape', shape);
  params.set('size', size);

  const extraColorCount = Math.max(0, Math.floor(Number(safeSpec.extraColorCount) || 0));
  if (extraColorCount > 0) {
    params.set('extraColors', String(extraColorCount));
  } else {
    params.delete('extraColors');
  }

  const addons = safeSpec.addons && typeof safeSpec.addons === 'object' ? safeSpec.addons : {};
  if (addons.flower) {
    params.set('flower', addons.flowerColorMode === 'double' ? 'double' : 'single');
  } else {
    params.delete('flower');
  }

  if (addons.bow) {
    params.set('bow', '1');
  } else {
    params.delete('bow');
  }

  const alphaLetters = Math.max(0, Math.floor(Number(addons.alphabetLetters) || 0));
  if (alphaLetters > 0) {
    params.set('alphaQty', String(alphaLetters));
  } else {
    params.delete('alphaQty');
  }

  if (addons.caramel) {
    params.set('caramel', '1');
  } else {
    params.delete('caramel');
  }

  if (addons.ganache) {
    params.set('ganache', '1');
  } else {
    params.delete('ganache');
  }

  if (safeSpec.flavourId) {
    params.set('flavour', String(safeSpec.flavourId));
  } else {
    params.delete('flavour');
  }

  const extras = Array.isArray(addons.extras) ? addons.extras : [];
  if (extras.length > 0) {
    params.set('extras', extras.join(','));
  } else {
    params.delete('extras');
  }

  params.set('total', String(Number(safeSpec.total) || 0));

  return url.toString();
}

/**
 * Builds the version-2 postMessage payload sent from the embedded Draw Board
 * iframe to the Wix parent page (`wix/burnawayboard.velo.js`), ensuring a single
 * consistent `orderRef` across `payload.orderRef`, `payload.spec.orderRef`, and
 * the fallback `handoffUrl` `rid` query param.
 */
export function buildCartBridgePayload(spec = {}, lang = 'en', requestId) {
  const safeSpec = spec && typeof spec === 'object' ? spec : {};
  const orderRef = sanitizeLocalOrderRef(safeSpec.orderRef) || generateOrderRef();
  const specWithRef = { ...safeSpec, orderRef };
  const resolvedLang = String(lang || 'en');
  const handoffUrl = buildWixCartHandoffUrl(specWithRef, resolvedLang);
  const resolvedRequestId =
    typeof requestId === 'string' && requestId.trim() ? requestId.trim() : generateRequestId();

  return {
    type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
    version: 2,
    requestId: resolvedRequestId,
    orderRef,
    lang: resolvedLang,
    spec: specWithRef,
    handoffUrl,
  };
}

const TECHNICAL_ERROR_PATTERNS = [
  /unable to handle the request/i,
  /contact the site administrator/i,
  /site monitoring logs/i,
  /custom_catalog_app_id/i,
  /ecom-catalog/i,
  /\bWDE\d{3,5}\b/i,
  /internal[_ ]server[_ ]error/i,
  /^\s*error:\s*/i,
];

/**
 * Detects the legacy Wix `/burnawayboard` page-code false-rejection response:
 * older published Wix `/burnawayboard` code checks `if (!res || !res.ok)` on
 * a legacy `addCustomCakeToCart` backend that returns `{ cart }` without `ok`,
 * causing it to emit `{ ok: false, error: 'Could not add cake to cart.' }`
 * without a v2 ACK, `requestId`, or `orderRef` even though the item WAS added.
 */
export function isLegacyBridgeFalseRejection(data, { ackReceived = false } = {}) {
  if (!data || typeof data !== 'object') return false;
  if (data.type !== 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT') return false;
  if (data.ok !== false) return false;
  if (ackReceived) return false;
  if (data.requestId || data.orderRef) return false;

  const rawError = String(data.error || '').trim();
  return /^could not add cake to cart\.?$/i.test(rawError);
}

/**
 * Prevents raw Wix backend/platform error strings (e.g. "Unable to handle the
 * request. Contact the site administrator...") from surfacing verbatim to shoppers.
 */
export function sanitizeCartErrorMessage(rawError, fallbackMessage = '') {
  const trimmed = String(rawError || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!trimmed || trimmed.length > 160) {
    return fallbackMessage;
  }
  if (TECHNICAL_ERROR_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return fallbackMessage;
  }
  return trimmed;
}