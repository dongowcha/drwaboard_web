/**
 * Wix Web Module
 * File path in Wix Editor / Wix Studio IDE:
 *   Backend -> customCakeCart.web.js
 *
 * Adds ONE sole custom Burn Away Cake line item into the visitor's native
 * Wix Cart using your `ecom-catalog` Service Plugin, with server-side
 * idempotency on `orderRef` (`currentCart.getCurrentCart()` check) and safe
 * non-blocking persistence to `CustomCakeDesigns` (`customCakeDb.web.js`).
 *
 * NOTE: After adding & publishing (Publish #1) the `ecom-catalog` service plugin,
 * copy your plugin's App ID (36-char UUID) from Wix Site Events / Logs, paste it
 * into `CUSTOM_CATALOG_APP_ID` below, and Publish again (Publish #2).
 */
import { Permissions, webMethod } from 'wix-web-module';
import { currentCart } from 'wix-ecom-backend';
import { saveCustomCakeDesignSafe } from 'backend/customCakeDb.web';

// Replace with your `ecom-catalog` Service Plugin App ID (36-char UUID)
const CUSTOM_CATALOG_APP_ID = 'YOUR_ECOM_CATALOG_PLUGIN_APP_ID';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;

const VALID_SIZES = {
  round: new Set(['4"', '5"', '6"', '8"']),
  heart: new Set(['6"', '8"']),
};

const BASE_PRICES = {
  round: { '4"': 518, '5"': 628, '6"': 738, '8"': 1228 },
  heart: { '6"': 698, '8"': 938 },
};

function sanitizeOrderRef(raw) {
  const trimmed = String(raw || '').trim();
  if (!ORDER_REF_REGEX.test(trimmed)) return null;
  return trimmed.toUpperCase();
}

function generateFallbackOrderRef() {
  const ts36 = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
  return `BA-${ts36}-${rand}`;
}

function normalizeShape(rawShape) {
  return String(rawShape || '').trim().toLowerCase() === 'heart' ? 'heart' : 'round';
}

function normalizeSize(shape, rawSize) {
  const safeShape = normalizeShape(shape);
  const cleaned = String(rawSize || '')
    .trim()
    .replace(/[″”"']/g, '');
  const candidate = `${cleaned}"`;
  return VALID_SIZES[safeShape].has(candidate) ? candidate : '6"';
}

function toBool(value) {
  return value === true || value === '1' || value === 1 || value === 'true';
}

function sanitizeShortText(value, maxLen = 120) {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeDesignLayerMeta(layerMeta, legacyName, hasLegacyPhoto) {
  const obj = layerMeta && typeof layerMeta === 'object' ? { ...layerMeta } : {};
  delete obj.topImage;
  delete obj.revealImage;
  delete obj.imageDataUrl;
  delete obj.dataUrl;
  const hasPhoto = Boolean(obj.hasPhoto || hasLegacyPhoto || legacyName);
  const fileName = sanitizeShortText(obj.fileName || legacyName || '', 120);
  return { ...obj, hasPhoto, fileName };
}

const FLAVOUR_SURCHARGES = { 'uji-matcha': 70 };
const EXTRA_PRICES = { matches: 0, cooler: 30, knife: 5, none: 0 };

function normalizeExtras(raw) {
  const list = Array.isArray(raw) ? raw : String(raw || '').split(',');
  const ids = Array.from(new Set(list.map((s) => String(s).trim()).filter((s) => s in EXTRA_PRICES)));
  return ids.includes('none') ? ['none'] : ids;
}

function computeExpectedTotalHkd({ shape, size, extraColors, flower, bow, alphaQty, caramel, ganache, flavourId, extras = [] }) {
  let total = BASE_PRICES[shape]?.[size] || 738;
  total += FLAVOUR_SURCHARGES[flavourId] || 0;
  for (const id of extras) total += EXTRA_PRICES[id] || 0;
  total += extraColors * 20;
  if (flower === 'double') total += 90;
  else if (flower === 'single') total += 60;
  if (bow) total += 40;
  total += alphaQty * 12;
  if (caramel) total += 20;
  if (ganache) total += 20;
  return total;
}

function resolveCatalogAppId(overrideAppId) {
  const explicit = String(overrideAppId || '').trim();
  if (UUID_REGEX.test(explicit)) return explicit;

  const configured = String(CUSTOM_CATALOG_APP_ID || '').trim();
  if (UUID_REGEX.test(configured)) return configured;

  const envId =
    typeof process !== 'undefined' && process?.env?.WIX_CUSTOM_CATALOG_APP_ID
      ? String(process.env.WIX_CUSTOM_CATALOG_APP_ID).trim()
      : '';
  if (UUID_REGEX.test(envId)) return envId;

  return configured;
}

/**
 * Normalizes both flat query-param payloads (from `/add-custom-cake`) and
 * nested `spec` payloads (from `/burnawayboard` postMessage bridge) into a
 * single canonical shape.
 */
export function normalizeCartInput(params = {}) {
  const root = params && typeof params === 'object' ? params : {};
  const spec = root.spec && typeof root.spec === 'object' ? root.spec : root;
  const addons =
    (spec.addons && typeof spec.addons === 'object' ? spec.addons : null) ||
    (root.addons && typeof root.addons === 'object' ? root.addons : {});

  const rawOrderRef = root.orderRef ?? root.rid ?? spec.orderRef ?? spec.rid;
  const orderRef = sanitizeOrderRef(rawOrderRef) || generateFallbackOrderRef();

  const shape = normalizeShape(spec.shape ?? root.shape);
  const size = normalizeSize(shape, spec.size ?? root.size);

  const rawExtraColors = root.extraColors ?? spec.extraColors ?? spec.extraColorCount ?? 0;
  const extraColors = Math.max(0, Math.min(10, Math.floor(Number(rawExtraColors) || 0)));

  let flower = '';
  const rawFlower = root.flower ?? spec.flower ?? addons.flower;
  if (rawFlower === 'double' || (rawFlower === true && addons.flowerColorMode === 'double')) {
    flower = 'double';
  } else if (rawFlower === 'single' || rawFlower === true) {
    flower = 'single';
  }

  const bow = toBool(root.bow ?? spec.bow ?? addons.bow);

  const rawAlphaQty =
    addons.alphabet === false
      ? 0
      : (root.alphaQty ??
        spec.alphaQty ??
        addons.alphabetLetters ??
        (addons.alphabet && typeof addons.alphabetText === 'string'
          ? addons.alphabetText.replace(/\s+/g, '').length
          : 0));
  const alphaQty = Math.max(0, Math.min(24, Math.floor(Number(rawAlphaQty) || 0)));

  const caramel = toBool(root.caramel ?? spec.caramel ?? addons.caramel);
  const ganache = toBool(root.ganache ?? spec.ganache ?? addons.ganache);

  const rawLang = String(root.lang ?? spec.lang ?? 'en').trim();
  const lang = rawLang === 'zh-HK' || rawLang === 'zh-CN' ? rawLang : 'en';

  const flavourId = sanitizeShortText(spec.flavourId ?? root.flavourId ?? '', 64);
  const flavour = sanitizeShortText(spec.flavour ?? root.flavour ?? '', 120);
  const extras = normalizeExtras(root.extras ?? spec.extras ?? addons.extras);
  const pipingStyle = sanitizeShortText(spec.pipingStyle ?? root.pipingStyle ?? '', 120);

  const summaryLines = Array.isArray(spec.summaryLines)
    ? spec.summaryLines
        .filter((line) => line && typeof line === 'object')
        .map((line) => `${sanitizeShortText(line.label, 48)}: ${sanitizeShortText(line.value, 240)}`)
    : [];

  const summaryText = sanitizeShortText(
    spec.summaryText ?? root.summaryText ?? summaryLines.join(' | '),
    4000
  );

  const explicitSummary = sanitizeShortText(
    root.summary ?? spec.summary ?? (flavour ? `${flavour}${pipingStyle ? ` • ${pipingStyle}` : ''}` : ''),
    120
  );

  const totalHkd = computeExpectedTotalHkd({
    shape,
    size,
    extraColors,
    flower,
    bow,
    alphaQty,
    caramel,
    ganache,
    flavourId,
    extras,
  });

  const designPayload = {
    orderRef,
    shape,
    size,
    flavourId,
    flavour,
    pipingStyle,
    totalHkd,
    extraColorCount: extraColors,
    zones: spec.zones && typeof spec.zones === 'object' ? spec.zones : undefined,
    topDesign: sanitizeDesignLayerMeta(spec.topDesign, spec.topImageName, Boolean(spec.topImage)),
    revealDesign: sanitizeDesignLayerMeta(
      spec.revealDesign,
      spec.revealImageName,
      Boolean(spec.revealImage)
    ),
    addons: {
      noSideSwag: Boolean(addons.noSideSwag),
      noBurnawayLayer: Boolean(addons.noBurnawayLayer),
      flower: Boolean(flower),
      flowerColorMode: flower || null,
      flowerColor1: sanitizeShortText(addons.flowerColor1 || '', 64) || null,
      flowerColor2: sanitizeShortText(addons.flowerColor2 || '', 64) || null,
      bow,
      bowColor: sanitizeShortText(addons.bowColor || '', 64) || null,
      alphabetLetters: alphaQty,
      alphabetText: sanitizeShortText(addons.alphabetText || '', 40) || null,
      alphabetColor: sanitizeShortText(addons.alphabetColor || '', 64) || null,
      caramel,
      ganache,
      extras,
    },
    summaryText,
    lang,
    status: 'IN_CART',
  };

  return {
    orderRef,
    shape,
    size,
    extraColors,
    flower,
    bow,
    alphaQty,
    caramel,
    ganache,
    flavourId,
    extras,
    lang,
    summary: explicitSummary,
    designPayload,
  };
}

/**
 * Searches a Wix Cart payload for an existing custom cake item matching `orderRef`.
 * Supports both Wix eCommerce v1 (`item.catalogReference`, `item.physicalProperties`)
 * and v2 (`item.source.catalogReference`, `item.attributes.physicalProperties`) shapes.
 */
export function findExistingOrderRefItem(cart, orderRef) {
  const target = sanitizeOrderRef(orderRef) || String(orderRef || '').trim().toUpperCase();
  if (!target) return null;

  const items = cart?.lineItems || cart?.cart?.lineItems || [];
  if (!Array.isArray(items)) return null;

  return (
    items.find((item) => {
      const catRef = item?.catalogReference || item?.source?.catalogReference;
      const itemId = String(
        catRef?.catalogItemId || item?.rootCatalogItemId || item?.source?.rootCatalogItemId || ''
      )
        .trim()
        .toUpperCase();
      const optRef = String(catRef?.options?.orderRef || '').trim().toUpperCase();
      const sku = String(
        item?.physicalProperties?.sku || item?.attributes?.physicalProperties?.sku || ''
      )
        .trim()
        .toUpperCase();
      return itemId === target || optRef === target || sku === target;
    }) || null
  );
}

/**
 * Builds the exact Wix eCommerce `lineItem` passed to `currentCart.addToCurrentCart`.
 */
export function buildCustomCakeLineItem(appId, normalized) {
  const safe = normalized && typeof normalized === 'object' ? normalized : {};
  const orderRef = sanitizeOrderRef(safe.orderRef) || generateFallbackOrderRef();
  const shape = normalizeShape(safe.shape);
  const size = normalizeSize(shape, safe.size);
  const extraColors = Math.max(0, Math.min(10, Math.floor(Number(safe.extraColors) || 0)));
  const flower =
    safe.flower === 'double' ? 'double' : safe.flower === 'single' ? 'single' : '';
  const bow = toBool(safe.bow) ? '1' : '0';
  const alphaQty = Math.max(0, Math.min(24, Math.floor(Number(safe.alphaQty) || 0)));
  const caramel = toBool(safe.caramel) ? '1' : '0';
  const ganache = toBool(safe.ganache) ? '1' : '0';

  const options = {
    orderRef,
    shape,
    size,
    extraColors: String(extraColors),
    flower,
    bow,
    alphaQty: String(alphaQty),
    caramel,
    ganache,
    flavour: sanitizeShortText(safe.flavourId || '', 64),
    extras: normalizeExtras(safe.extras).join(','),
  };

  if (typeof safe.summary === 'string' && safe.summary.trim()) {
    options.summary = sanitizeShortText(safe.summary, 120);
  }

  return {
    catalogReference: {
      appId,
      catalogItemId: orderRef,
      options,
    },
    quantity: 1,
  };
}

async function safePersistDesign(saveDesignSafe, normalized) {
  if (typeof saveDesignSafe !== 'function') return;
  try {
    await saveDesignSafe(normalized.orderRef, normalized.designPayload);
  } catch (dbErr) {
    console.warn('[customCakeCart] Non-blocking CustomCakeDesigns save failed:', dbErr?.message || dbErr);
  }
}

async function safeGetCurrentCart(currentCartApi) {
  if (typeof currentCartApi?.getCurrentCart !== 'function') return null;
  try {
    return await currentCartApi.getCurrentCart();
  } catch (cartErr) {
    // CART_NOT_FOUND or empty cart is expected on a shopper's very first item
    console.info('[customCakeCart] getCurrentCart empty/skipped:', cartErr?.message || cartErr);
    return null;
  }
}

function getCartItemCount(cart) {
  const items = cart?.lineItems || cart?.cart?.lineItems || [];
  return Array.isArray(items) ? items.length : 0;
}

/**
 * Pure dependency-injectable cart verification helper.
 */
export async function executeCheckOrderRefInCart(
  orderRef,
  { currentCartApi = currentCart } = {}
) {
  const cleanRef = sanitizeOrderRef(orderRef);
  if (!cleanRef) {
    return { ok: true, inCart: false, orderRef: '' };
  }
  const cart = await safeGetCurrentCart(currentCartApi);
  const existingItem = findExistingOrderRefItem(cart, cleanRef);
  return {
    ok: true,
    inCart: Boolean(existingItem),
    orderRef: cleanRef,
    itemCount: getCartItemCount(cart),
  };
}

/**
 * Pure dependency-injectable cart addition executor used by `addCustomCakeToCart`
 * and unit tests.
 */
export async function executeAddCustomCake(
  params = {},
  {
    appId: overrideAppId,
    currentCartApi = currentCart,
    saveDesignSafe = saveCustomCakeDesignSafe,
  } = {}
) {
  const appId = resolveCatalogAppId(overrideAppId);
  if (!UUID_REGEX.test(appId)) {
    const errMsg =
      'CUSTOM_CATALOG_APP_ID is not configured with a valid Service Plugin UUID. Run Publish #1, copy the ecom-catalog appId from Wix Site Events, paste it into Backend/customCakeCart.web.js, and Publish #2.';
    console.error('[customCakeCart] Misconfigured appId:', appId);
    throw new Error(errMsg);
  }

  const normalized = normalizeCartInput(params);
  const existingCart = await safeGetCurrentCart(currentCartApi);
  const existingItem = findExistingOrderRefItem(existingCart, normalized.orderRef);

  if (existingItem) {
    await safePersistDesign(saveDesignSafe, normalized);
    return {
      ok: true,
      duplicate: true,
      orderRef: normalized.orderRef,
      cart: existingCart,
    };
  }

  const lineItem = buildCustomCakeLineItem(appId, normalized);
  let updatedCart = null;

  try {
    updatedCart = await currentCartApi.addToCurrentCart({ lineItems: [lineItem] });
  } catch (addErr) {
    // If Wix threw due to a concurrent duplicate add (e.g. quantityAvailable: 1)
    // or a transient response error after persisting, verify cart state before failing.
    const recheckedCart = await safeGetCurrentCart(currentCartApi);
    if (findExistingOrderRefItem(recheckedCart, normalized.orderRef)) {
      await safePersistDesign(saveDesignSafe, normalized);
      return {
        ok: true,
        duplicate: true,
        orderRef: normalized.orderRef,
        cart: recheckedCart,
      };
    }
    throw addErr;
  }

  let addedItem = findExistingOrderRefItem(updatedCart, normalized.orderRef);
  if (!addedItem) {
    const recheckedCart = await safeGetCurrentCart(currentCartApi);
    addedItem = findExistingOrderRefItem(recheckedCart, normalized.orderRef);
    if (addedItem) {
      updatedCart = recheckedCart;
    }
  }

  if (!addedItem) {
    const returnedItems = updatedCart?.lineItems || updatedCart?.cart?.lineItems || [];
    console.error('[customCakeCart] addToCurrentCart returned without matching custom cake item', {
      appId,
      orderRef: normalized.orderRef,
      returnedCount: Array.isArray(returnedItems) ? returnedItems.length : 0,
    });
    throw new Error(
      'Custom cake was not returned by the ecom-catalog Service Plugin. Verify CUSTOM_CATALOG_APP_ID matches your published custom-burnaway-cake plugin in Wix Site Events.'
    );
  }

  await safePersistDesign(saveDesignSafe, normalized);

  return {
    ok: true,
    duplicate: false,
    orderRef: normalized.orderRef,
    cart: updatedCart,
  };
}

export const addCustomCakeToCart = webMethod(Permissions.Anyone, async (params = {}) => {
  const result = await executeAddCustomCake(params);
  // Return a compact, plain JSON object to avoid Wix webMethod serialization issues
  // on large internal cart payloads.
  return {
    ok: true,
    duplicate: Boolean(result.duplicate),
    orderRef: result.orderRef,
    itemCount: getCartItemCount(result.cart),
  };
});

export const checkOrderRefInCart = webMethod(Permissions.Anyone, async (orderRef) => {
  return executeCheckOrderRefInCart(orderRef);
});