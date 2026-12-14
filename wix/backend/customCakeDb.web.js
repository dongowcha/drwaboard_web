/**
 * Wix Web Module & Backend Data Access Layer
 * File path in Classic Wix Editor / Wix Studio IDE:
 *   Backend -> customCakeDb.web.js
 *
 * Persists custom Burn Away Cake design specifications in the Wix CMS
 * `CustomCakeDesigns` collection keyed by `orderRef` (`BA-...`), and keeps
 * order/payment status synchronized with Wix eCommerce order events.
 *
 * All Wix Data operations use `{ suppressAuth: true }` on the backend so
 * public visitors never get direct CMS permissions, and every write/read is
 * wrapped in `try/catch` so missing CMS setup NEVER blocks Wix Cart checkout.
 */
import { Permissions, webMethod } from 'wix-web-module';
import wixData from 'wix-data';

export const COLLECTION_NAME = 'CustomCakeDesigns';

export const DESIGN_STATUSES = Object.freeze({
  DRAFT: 'DRAFT',
  IN_CART: 'IN_CART',
  PAID: 'PAID',
  IN_PRODUCTION: 'IN_PRODUCTION',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

const VALID_STATUS_SET = new Set(Object.values(DESIGN_STATUSES));
const PROTECTED_PAID_STATUSES = new Set([
  DESIGN_STATUSES.PAID,
  DESIGN_STATUSES.IN_PRODUCTION,
  DESIGN_STATUSES.COMPLETED,
]);
const STATUS_RANK = Object.freeze({
  [DESIGN_STATUSES.DRAFT]: 1,
  [DESIGN_STATUSES.IN_CART]: 2,
  [DESIGN_STATUSES.PAID]: 3,
  [DESIGN_STATUSES.IN_PRODUCTION]: 4,
  [DESIGN_STATUSES.COMPLETED]: 5,
});

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;
const DATA_URI_REGEX = /^data:/i;
const BASE64_MARKER_REGEX = /;base64,/i;
const ALLOWED_LANGS = new Set(['en', 'zh-HK', 'zh-CN']);
const VALID_SIZES = {
  round: new Set(['4"', '5"', '6"', '8"']),
  heart: new Set(['6"', '8"']),
};

const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_JSON_FIELD_LENGTH = 16000;
const MAX_SUMMARY_LENGTH = 4000;

function normalizeOrderRef(raw) {
  const trimmed = String(raw ?? '').trim().toUpperCase();
  return ORDER_REF_REGEX.test(trimmed) ? trimmed : null;
}

function normalizeShape(rawShape) {
  return rawShape === 'heart' ? 'heart' : 'round';
}

function normalizeSize(shape, rawSize) {
  const cleaned = String(rawSize ?? '')
    .trim()
    .replace(/[″”"']/g, '');
  const candidate = `${cleaned}"`;
  return VALID_SIZES[shape]?.has(candidate) ? candidate : '6"';
}

function normalizeStatus(rawStatus, fallback = DESIGN_STATUSES.IN_CART) {
  const upper = String(rawStatus ?? '').trim().toUpperCase();
  return VALID_STATUS_SET.has(upper) ? upper : fallback;
}

function clampInt(raw, min, max, fallback = 0) {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

function toFiniteNonNegativeNumber(raw, fallback = 0) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

function safeString(value, maxLen = 500) {
  const str = String(value ?? '').trim();
  if (!str) return '';
  if (DATA_URI_REGEX.test(str) || BASE64_MARKER_REGEX.test(str)) {
    return '[stripped-data-uri]';
  }
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

function parseMaybeJson(raw) {
  if (raw && typeof raw === 'object') return raw;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || (trimmed[0] !== '{' && trimmed[0] !== '[')) return null;
  try {
    const parsed = JSON.parse(trimmed);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function sanitizeJsonValue(value, depth = 0) {
  if (depth > 6) return null;
  if (value === null || value === undefined) return null;

  if (typeof value === 'string') {
    if (DATA_URI_REGEX.test(value.trim()) || BASE64_MARKER_REGEX.test(value)) {
      return '[omitted-binary-data]';
    }
    return value.length > 1000 ? value.slice(0, 1000) : value;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }

  if (Array.isArray(value)) {
    return value.slice(0, 50).map((item) => sanitizeJsonValue(item, depth + 1));
  }

  if (typeof value === 'object') {
    const out = {};
    const keys = Object.keys(value).slice(0, 40);
    for (const key of keys) {
      if (
        key === 'topImage' ||
        key === 'revealImage' ||
        key === 'imageDataUrl' ||
        key === 'dataUrl' ||
        key === 'base64'
      ) {
        if (value[key]) {
          out.hasPhoto = true;
        }
        continue;
      }
      const cleaned = sanitizeJsonValue(value[key], depth + 1);
      if (cleaned !== undefined) {
        out[safeString(key, 64)] = cleaned;
      }
    }
    return out;
  }

  return null;
}

function safeJsonStringify(obj, maxLen = MAX_JSON_FIELD_LENGTH) {
  const sanitized = sanitizeJsonValue(obj ?? {});
  let serialized;
  try {
    serialized = JSON.stringify(sanitized ?? {});
  } catch {
    return '{}';
  }

  if (serialized.length <= maxLen) {
    return serialized;
  }

  const keys =
    sanitized && typeof sanitized === 'object' && !Array.isArray(sanitized)
      ? Object.keys(sanitized).slice(0, 20)
      : [];
  const wrapper = {
    truncated: true,
    keys,
    preview: serialized.slice(0, Math.max(0, maxLen - 160)),
  };
  return JSON.stringify(wrapper).slice(0, maxLen);
}

function buildTopDesignPayload(payload = {}) {
  const nested =
    parseMaybeJson(payload.topDesign) ||
    parseMaybeJson(payload.topDesignJson) ||
    (payload.topDesign && typeof payload.topDesign === 'object' ? payload.topDesign : null);

  const hasExplicitTop = Boolean(
    nested ||
      payload.topMode ||
      payload.calendar ||
      payload.topMsg ||
      payload.topImage ||
      payload.topImageName ||
      payload.topLayerSummary ||
      payload.addons?.noBurnawayLayer !== undefined
  );

  if (!hasExplicitTop) return null;

  const src = nested || {};
  const mode = safeString(src.mode || payload.topMode || '', 32);
  const calendar = src.calendar || payload.calendar || null;
  const message = src.message || src.topMsg || payload.topMsg || null;
  const fileName = safeString(
    src.fileName || src.imageName || src.topImageName || payload.topImageName || '',
    255
  );
  const hasPhoto = Boolean(
    src.hasPhoto ||
      src.topImage ||
      src.imageDataUrl ||
      src.dataUrl ||
      payload.topImage ||
      fileName
  );

  const noBurnawayLayer = Boolean(payload.addons?.noBurnawayLayer ?? src.noBurnawayLayer);
  const summary = safeString(src.summary || payload.topLayerSummary || '', 500);
  const resolvedMode =
    mode || (calendar ? 'calendar' : message ? 'message' : hasPhoto ? 'photo' : '');

  if (!resolvedMode && !noBurnawayLayer && !calendar && !message && !hasPhoto && !fileName && !summary) {
    return null;
  }

  const structured = {
    mode: resolvedMode,
    noBurnawayLayer,
    ...(calendar && typeof calendar === 'object' ? { calendar } : {}),
    ...(message && typeof message === 'object' ? { message } : {}),
    hasPhoto,
    ...(fileName ? { fileName } : {}),
    ...(summary ? { summary } : {}),
  };

  return safeJsonStringify(structured);
}

function buildRevealDesignPayload(payload = {}) {
  const nested =
    parseMaybeJson(payload.revealDesign) ||
    parseMaybeJson(payload.revealDesignJson) ||
    (payload.revealDesign && typeof payload.revealDesign === 'object' ? payload.revealDesign : null);

  const hasExplicitReveal = Boolean(
    nested ||
      payload.revealMode ||
      payload.revealMsg ||
      payload.revealImage ||
      payload.revealImageName
  );

  if (!hasExplicitReveal) return null;

  const src = nested || {};
  const mode = safeString(src.mode || payload.revealMode || '', 32);
  const message = src.message || src.revealMsg || payload.revealMsg || null;
  const fileName = safeString(
    src.fileName || src.imageName || src.revealImageName || payload.revealImageName || '',
    255
  );
  const hasPhoto = Boolean(
    src.hasPhoto ||
      src.revealImage ||
      src.imageDataUrl ||
      src.dataUrl ||
      payload.revealImage ||
      fileName
  );
  const summary = safeString(src.summary || '', 500);
  const resolvedMode = mode || (message ? 'message' : hasPhoto ? 'photo' : '');

  if (!resolvedMode && !message && !hasPhoto && !fileName && !summary) {
    return null;
  }

  const structured = {
    mode: resolvedMode,
    ...(message && typeof message === 'object' ? { message } : {}),
    hasPhoto,
    ...(fileName ? { fileName } : {}),
    ...(summary ? { summary } : {}),
  };

  return safeJsonStringify(structured);
}

function buildAddonsPayload(payload = {}) {
  const nested =
    parseMaybeJson(payload.addons) ||
    parseMaybeJson(payload.addonsJson) ||
    (payload.addons && typeof payload.addons === 'object' ? payload.addons : null);

  if (nested) {
    return safeJsonStringify(nested);
  }

  const hasFlatAddonKeys =
    payload.flower !== undefined ||
    payload.bow !== undefined ||
    payload.alphaQty !== undefined ||
    payload.alphabetLetters !== undefined ||
    payload.caramel !== undefined ||
    payload.ganache !== undefined;

  if (!hasFlatAddonKeys) return null;

  const flowerMode =
    payload.flower === 'double' ? 'double' : payload.flower === 'single' ? 'single' : null;
  const alphaQty = clampInt(payload.alphaQty ?? payload.alphabetLetters, 0, 24, 0);

  return safeJsonStringify({
    flower: Boolean(flowerMode),
    flowerColorMode: flowerMode,
    bow: payload.bow === true || payload.bow === '1',
    alphabetLetters: alphaQty,
    caramel: payload.caramel === true || payload.caramel === '1',
    ganache: payload.ganache === true || payload.ganache === '1',
  });
}

function buildSummaryText(payload = {}, shape, size, flavour, pipingStyle) {
  if (typeof payload.summaryText === 'string' && payload.summaryText.trim()) {
    return safeString(payload.summaryText, MAX_SUMMARY_LENGTH);
  }

  if (Array.isArray(payload.summaryLines) && payload.summaryLines.length > 0) {
    const joined = payload.summaryLines
      .map((line) => {
        if (typeof line === 'string') return line.trim();
        if (line && typeof line === 'object') {
          const label = safeString(line.label, 120);
          const value = safeString(line.value, 500);
          return label ? `${label}: ${value}` : value;
        }
        return '';
      })
      .filter(Boolean)
      .join('\n');
    if (joined) return safeString(joined, MAX_SUMMARY_LENGTH);
  }

  const parts = [`${shape === 'heart' ? 'Heart' : 'Round'} ${size}`];
  if (flavour) parts.push(flavour);
  if (pipingStyle) parts.push(pipingStyle);
  return safeString(parts.join(' | '), MAX_SUMMARY_LENGTH);
}

function resolveNextStatus(existingStatus, requestedStatus, { allowCancel = false } = {}) {
  const existing = VALID_STATUS_SET.has(existingStatus) ? existingStatus : null;
  if (!existing) return requestedStatus;

  if (requestedStatus === DESIGN_STATUSES.CANCELLED) {
    if (allowCancel) return DESIGN_STATUSES.CANCELLED;
    return PROTECTED_PAID_STATUSES.has(existing) ? existing : DESIGN_STATUSES.CANCELLED;
  }

  // Never downgrade PAID / IN_PRODUCTION / COMPLETED back to DRAFT or IN_CART
  if (
    PROTECTED_PAID_STATUSES.has(existing) &&
    (requestedStatus === DESIGN_STATUSES.DRAFT || requestedStatus === DESIGN_STATUSES.IN_CART)
  ) {
    return existing;
  }

  const existingRank = STATUS_RANK[existing] || 0;
  const requestedRank = STATUS_RANK[requestedStatus] || 0;
  if (existingRank > 0 && requestedRank > 0 && requestedRank < existingRank) {
    return existing;
  }

  return requestedStatus;
}

function computeExpiresAt(status, now) {
  if (status === DESIGN_STATUSES.DRAFT || status === DESIGN_STATUSES.IN_CART) {
    return new Date(now.getTime() + DRAFT_TTL_MS);
  }
  return null;
}

/**
 * Backend-only idempotent upsert of a custom cake design record.
 * Deliberately NOT wrapped in `webMethod` so `customCakeCart.web.js` calls it
 * directly on the backend without exposing an unauthenticated public endpoint.
 */
export async function saveCustomCakeDesignSafe(orderRef, designPayload = {}) {
  const payload = designPayload && typeof designPayload === 'object' ? designPayload : {};
  const normalizedRef = normalizeOrderRef(orderRef || payload.orderRef);
  if (!normalizedRef) {
    return { saved: false, skipped: true, reason: 'invalid_order_ref' };
  }

  try {
    const existingRes = await wixData
      .query(COLLECTION_NAME)
      .eq('orderRef', normalizedRef)
      .limit(1)
      .find({ suppressAuth: true });
    const existing = existingRes?.items?.[0] || null;

    const now = new Date();
    const shape = payload.shape ? normalizeShape(payload.shape) : normalizeShape(existing?.shape);
    const size = payload.size
      ? normalizeSize(shape, payload.size)
      : existing?.size
        ? normalizeSize(shape, existing.size)
        : '6"';

    const flavourId =
      safeString(payload.flavourId || payload.flavourKey || '', 64) || existing?.flavourId || '';
    const flavour =
      safeString(payload.flavour || payload.flavourName || '', 200) || existing?.flavour || '';
    const pipingStyle =
      safeString(payload.pipingStyle || payload.styleLabel || '', 120) ||
      existing?.pipingStyle ||
      '';

    const rawTotal = payload.totalHkd ?? payload.total;
    const totalHkd =
      rawTotal !== undefined && rawTotal !== null && rawTotal !== ''
        ? toFiniteNonNegativeNumber(rawTotal, existing?.totalHkd ?? 0)
        : toFiniteNonNegativeNumber(existing?.totalHkd, 0);

    const rawExtraColors = payload.extraColorCount ?? payload.extraColors;
    const extraColorCount =
      rawExtraColors !== undefined && rawExtraColors !== null && rawExtraColors !== ''
        ? clampInt(rawExtraColors, 0, 10, existing?.extraColorCount ?? 0)
        : clampInt(existing?.extraColorCount, 0, 10, 0);

    const zonesObj = parseMaybeJson(payload.zones) || parseMaybeJson(payload.zonesJson);
    const zonesJson = zonesObj ? safeJsonStringify(zonesObj) : existing?.zonesJson || '{}';

    const topDesignJson = buildTopDesignPayload(payload) || existing?.topDesignJson || '{}';
    const revealDesignJson =
      buildRevealDesignPayload(payload) || existing?.revealDesignJson || '{}';
    const addonsJson = buildAddonsPayload(payload) || existing?.addonsJson || '{}';

    const hasExplicitSummary = Boolean(
      (typeof payload.summaryText === 'string' && payload.summaryText.trim()) ||
        (Array.isArray(payload.summaryLines) && payload.summaryLines.length > 0)
    );
    const summaryText = hasExplicitSummary
      ? buildSummaryText(payload, shape, size, flavour, pipingStyle)
      : existing?.summaryText || buildSummaryText(payload, shape, size, flavour, pipingStyle);

    const lang = ALLOWED_LANGS.has(payload.lang) ? payload.lang : existing?.lang || 'en';
    const requestedStatus = normalizeStatus(payload.status, DESIGN_STATUSES.IN_CART);
    const status = resolveNextStatus(existing?.status, requestedStatus);
    const expiresAt = computeExpiresAt(status, now);

    const record = {
      ...(existing || {}),
      orderRef: normalizedRef,
      shape,
      size,
      flavourId,
      flavour,
      pipingStyle,
      totalHkd,
      extraColorCount,
      zonesJson,
      topDesignJson,
      revealDesignJson,
      addonsJson,
      summaryText,
      lang,
      status,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      expiresAt,
    };

    const savedItem = existing?._id
      ? await wixData.update(COLLECTION_NAME, record, { suppressAuth: true })
      : await wixData.insert(COLLECTION_NAME, record, { suppressAuth: true });

    return {
      saved: true,
      created: !existing?._id,
      orderRef: normalizedRef,
      item: savedItem || record,
    };
  } catch (err) {
    console.warn('[customCakeDb] saveCustomCakeDesignSafe failed (non-blocking):', {
      orderRef: normalizedRef,
      message: err?.message || String(err),
    });
    return {
      saved: false,
      skipped: true,
      reason: 'db_error',
      error: err?.message || String(err),
    };
  }
}

/**
 * Backend-only helper invoked by `wix/backend/events.js` when Wix eCommerce
 * orders are approved, paid, or cancelled. Creates a minimal reconciliation
 * stub if the design was not previously saved to `CustomCakeDesigns`.
 */
export async function markDesignStatusByOrderRef(orderRef, statusPatch = {}) {
  const patch = statusPatch && typeof statusPatch === 'object' ? statusPatch : {};
  const normalizedRef = normalizeOrderRef(orderRef || patch.orderRef);
  if (!normalizedRef) {
    return { updated: false, skipped: true, reason: 'invalid_order_ref' };
  }

  try {
    const existingRes = await wixData
      .query(COLLECTION_NAME)
      .eq('orderRef', normalizedRef)
      .limit(1)
      .find({ suppressAuth: true });
    const existing = existingRes?.items?.[0] || null;

    const now = new Date();
    const requestedStatus = normalizeStatus(patch.status, DESIGN_STATUSES.PAID);
    const nextStatus = resolveNextStatus(existing?.status, requestedStatus, { allowCancel: true });

    const wixOrderId = safeString(patch.wixOrderId || existing?.wixOrderId || '', 128);
    const wixOrderNumber = safeString(patch.wixOrderNumber || existing?.wixOrderNumber || '', 64);

    const hasPaidAmount =
      patch.paidAmountHkd !== undefined &&
      patch.paidAmountHkd !== null &&
      patch.paidAmountHkd !== '';
    const paidAmountHkd = hasPaidAmount
      ? toFiniteNonNegativeNumber(patch.paidAmountHkd, existing?.paidAmountHkd ?? 0)
      : existing?.paidAmountHkd ?? null;

    const paidCurrency =
      safeString(patch.paidCurrency || existing?.paidCurrency || '', 16).toUpperCase() ||
      (hasPaidAmount ? 'HKD' : '');

    const buyerEmail = safeString(patch.buyerEmail || existing?.buyerEmail || '', 254);
    const buyerPhone = safeString(patch.buyerPhone || existing?.buyerPhone || '', 64);

    const paidAt =
      nextStatus === DESIGN_STATUSES.PAID ||
      nextStatus === DESIGN_STATUSES.IN_PRODUCTION ||
      nextStatus === DESIGN_STATUSES.COMPLETED
        ? existing?.paidAt || (patch.paidAt ? new Date(patch.paidAt) : now)
        : existing?.paidAt || null;

    const expiresAt =
      nextStatus === DESIGN_STATUSES.DRAFT || nextStatus === DESIGN_STATUSES.IN_CART
        ? existing?.expiresAt || computeExpiresAt(nextStatus, now)
        : null;

    if (existing) {
      const updatedRecord = {
        ...existing,
        orderRef: normalizedRef,
        status: nextStatus,
        ...(wixOrderId ? { wixOrderId } : {}),
        ...(wixOrderNumber ? { wixOrderNumber } : {}),
        ...(paidAmountHkd !== null && paidAmountHkd !== undefined ? { paidAmountHkd } : {}),
        ...(paidCurrency ? { paidCurrency } : {}),
        ...(buyerEmail ? { buyerEmail } : {}),
        ...(buyerPhone ? { buyerPhone } : {}),
        ...(paidAt ? { paidAt } : {}),
        updatedAt: now,
        expiresAt,
      };

      const savedItem = await wixData.update(COLLECTION_NAME, updatedRecord, {
        suppressAuth: true,
      });

      return {
        updated: true,
        createdStub: false,
        orderRef: normalizedRef,
        status: nextStatus,
        item: savedItem || updatedRecord,
      };
    }

    // Minimal reconciliation stub when no pre-existing design row was recorded
    const shape = normalizeShape(patch.shape);
    const size = normalizeSize(shape, patch.size);
    const fallbackTotal =
      paidAmountHkd !== null && paidAmountHkd !== undefined
        ? paidAmountHkd
        : toFiniteNonNegativeNumber(patch.totalHkd ?? patch.total, 0);

    const stubRecord = {
      orderRef: normalizedRef,
      shape,
      size,
      flavourId: safeString(patch.flavourId || '', 64),
      flavour: safeString(patch.flavour || '', 200),
      pipingStyle: safeString(patch.pipingStyle || '', 120),
      totalHkd: fallbackTotal,
      extraColorCount: clampInt(patch.extraColorCount ?? patch.extraColors, 0, 10, 0),
      zonesJson: '{}',
      topDesignJson: '{}',
      revealDesignJson: '{}',
      addonsJson: buildAddonsPayload(patch) || '{}',
      summaryText: safeString(
        patch.summaryText || `Reconciliation stub from Wix Order ${wixOrderNumber || wixOrderId || normalizedRef}`,
        MAX_SUMMARY_LENGTH
      ),
      lang: ALLOWED_LANGS.has(patch.lang) ? patch.lang : 'en',
      status: nextStatus,
      wixOrderId,
      wixOrderNumber,
      ...(paidAmountHkd !== null && paidAmountHkd !== undefined ? { paidAmountHkd } : {}),
      ...(paidCurrency ? { paidCurrency } : {}),
      buyerEmail,
      buyerPhone,
      ...(paidAt ? { paidAt } : {}),
      createdAt: now,
      updatedAt: now,
      expiresAt,
    };

    const savedStub = await wixData.insert(COLLECTION_NAME, stubRecord, { suppressAuth: true });

    return {
      updated: true,
      createdStub: true,
      orderRef: normalizedRef,
      status: nextStatus,
      item: savedStub || stubRecord,
    };
  } catch (err) {
    console.warn('[customCakeDb] markDesignStatusByOrderRef failed:', {
      orderRef: normalizedRef,
      message: err?.message || String(err),
    });
    return {
      updated: false,
      skipped: true,
      reason: 'db_error',
      error: err?.message || String(err),
    };
  }
}

export const getDesignByOrderRef = webMethod(Permissions.Admin, async (orderRef) => {
  const normalizedRef = normalizeOrderRef(orderRef);
  if (!normalizedRef) return null;

  try {
    const res = await wixData
      .query(COLLECTION_NAME)
      .eq('orderRef', normalizedRef)
      .limit(1)
      .find({ suppressAuth: true });
    return res?.items?.[0] || null;
  } catch (err) {
    console.warn('[customCakeDb] getDesignByOrderRef failed:', {
      orderRef: normalizedRef,
      message: err?.message || String(err),
    });
    return null;
  }
});

export const listRecentDesigns = webMethod(Permissions.Admin, async (options = {}) => {
  const { limit = 50, status } = options || {};
  const clampedLimit = clampInt(limit, 1, 100, 50);

  let normalizedStatus = null;
  if (status !== undefined && status !== null && String(status).trim() !== '') {
    const candidate = String(status).trim().toUpperCase();
    if (!VALID_STATUS_SET.has(candidate)) {
      return [];
    }
    normalizedStatus = candidate;
  }

  try {
    let query = wixData.query(COLLECTION_NAME);
    if (normalizedStatus) {
      query = query.eq('status', normalizedStatus);
    }
    const res = await query
      .descending('updatedAt')
      .limit(clampedLimit)
      .find({ suppressAuth: true });
    return res?.items || [];
  } catch (err) {
    console.warn('[customCakeDb] listRecentDesigns failed:', {
      status: normalizedStatus,
      limit: clampedLimit,
      message: err?.message || String(err),
    });
    return [];
  }
});
