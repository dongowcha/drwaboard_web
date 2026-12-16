import {
  BORDER_STYLES,
  EXTRA_OPTION_IDS,
  FLAVOURS,
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  SIZES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { formatLocalizedColorLabel, getText } from '../i18n/translations.js';
import {
  buildEmbeddedFontCss,
  createDefaultState,
  getDaysInMonth,
  loadSvgImage,
} from './colorAndFormat.js';
import { sanitizeFontName, sanitizeHexColor } from './security.js';

const VALID_LANGS = new Set(['en', 'zh-HK', 'zh-CN']);
const VALID_SHAPES = new Set(['round', 'heart']);
const VALID_FLAVOUR_IDS = new Set(FLAVOURS.map((f) => f.id));
const VALID_BORDER_IDS = new Set(BORDER_STYLES.map((b) => b.id));
const VALID_TOP_MODES = new Set(['calendar', 'message', 'photo']);
const VALID_REVEAL_MODES = new Set(['message', 'photo']);
const VALID_PIPING_STYLES = new Set(['A', 'B']);
const VALID_COLOR_OPTIONS = new Set(['single', 'multi']);

// Always share the live studio address so links open on every device and platform.
const DEFAULT_STUDIO_SHARE_URL = 'https://studio.twentyninecake.com';

const MAX_SHARE_PARAM_LEN = 8192;
const MAX_MESSAGE_LEN = 180;
const MAX_PLAQUE_LEN = 60;
const MAX_ALPHABET_LEN = 24;

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function clampInt(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function sanitizeBoundedText(value, maxLen, fallback = '', allowNewlines = true) {
  if (typeof value !== 'string') return fallback;
  let cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  if (!allowNewlines) {
    cleaned = cleaned.replace(/[\r\n]+/g, ' ');
  } else {
    cleaned = cleaned.replace(/\r\n?/g, '\n');
  }
  return cleaned.slice(0, maxLen);
}

function sanitizeExtras(val) {
  if (!Array.isArray(val)) return [];
  const ids = Array.from(new Set(val.filter((id) => EXTRA_OPTION_IDS.has(id))));
  return ids.includes('none') ? ['none'] : ids;
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function encodeUtf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const encoded = encodeURIComponent(str);
  const bytes = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded[i] === '%') {
      bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(encoded.charCodeAt(i));
    }
  }
  return new Uint8Array(bytes);
}

function decodeUtf8Bytes(bytes) {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  let pct = '';
  for (let i = 0; i < bytes.length; i++) {
    pct += `%${bytes[i].toString(16).padStart(2, '0')}`;
  }
  return decodeURIComponent(pct);
}

function utf8ToBase64Url(str) {
  const bytes = encodeUtf8Bytes(String(str ?? ''));
  let base64;
  if (typeof globalThis.Buffer !== 'undefined') {
    base64 = globalThis.Buffer.from(bytes).toString('base64');
  } else {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    base64 = btoa(binary);
  }
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToUtf8(paramStr) {
  const trimmed = String(paramStr ?? '').trim();
  if (!trimmed || trimmed.length > MAX_SHARE_PARAM_LEN) return null;
  if (!/^[A-Za-z0-9+/_-]+={0,2}$/.test(trimmed)) return null;

  let b64 = trimmed.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/g, '');
  if (b64.length % 4 === 1) return null;
  while (b64.length % 4 !== 0) b64 += '=';

  let bytes;
  if (typeof globalThis.Buffer !== 'undefined') {
    bytes = new Uint8Array(globalThis.Buffer.from(b64, 'base64'));
  } else {
    const binary = atob(b64);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
  }
  return decodeUtf8Bytes(bytes);
}

export function encodeDesignToShareParam(state = {}, lang = 'en') {
  const dflt = createDefaultState();
  const safeLang = VALID_LANGS.has(lang) ? lang : 'en';
  const shape = VALID_SHAPES.has(state?.shape) ? state.shape : dflt.shape;
  const validSizes = SIZES[shape] || SIZES.round;
  const size = validSizes.some((s) => s.id === state?.size) ? state.size : validSizes[0].id;
  const flavour = VALID_FLAVOUR_IDS.has(state?.flavour) ? state.flavour : dflt.flavour;
  const pipingStyle = VALID_PIPING_STYLES.has(state?.pipingStyle) ? state.pipingStyle : dflt.pipingStyle;
  const styleAColorOption = VALID_COLOR_OPTIONS.has(state?.styleAColorOption)
    ? state.styleAColorOption
    : dflt.styleAColorOption;
  const heartColorOption = VALID_COLOR_OPTIONS.has(state?.heartColorOption)
    ? state.heartColorOption
    : dflt.heartColorOption;

  const zones = {};
  for (const z of ZONES) {
    zones[z.id] = sanitizeHexColor(state?.zones?.[z.id], dflt.zones[z.id]);
  }

  const calYear = clampInt(state?.calendar?.year, 2024, 2030, dflt.calendar.year);
  const calMonth = clampInt(state?.calendar?.month, 0, 11, dflt.calendar.month);
  const maxDay = getDaysInMonth(calYear, calMonth);
  const calDay = clampInt(state?.calendar?.day, 1, maxDay, Math.min(dflt.calendar.day, maxDay));

  const rawAddons = isPlainObject(state?.addons) ? state.addons : {};

  // Explicitly exclude binary base64 topImage / revealImage so URLs stay compact
  const payload = {
    v: 1,
    lang: safeLang,
    shape,
    size,
    flavour,
    pipingStyle,
    styleAColorOption,
    heartColorOption,
    crownStyle: VALID_BORDER_IDS.has(state?.crownStyle) ? state.crownStyle : dflt.crownStyle,
    middleStyle: VALID_BORDER_IDS.has(state?.middleStyle) ? state.middleStyle : dflt.middleStyle,
    rimStyle: VALID_BORDER_IDS.has(state?.rimStyle) ? state.rimStyle : dflt.rimStyle,
    bottomBorderStyle: VALID_BORDER_IDS.has(state?.bottomBorderStyle)
      ? state.bottomBorderStyle
      : dflt.bottomBorderStyle,
    zones,
    topMode: VALID_TOP_MODES.has(state?.topMode) ? state.topMode : dflt.topMode,
    calendar: {
      year: calYear,
      month: calMonth,
      day: calDay,
      heartEnabled:
        state?.calendar?.heartEnabled !== undefined
          ? Boolean(state.calendar.heartEnabled)
          : dflt.calendar.heartEnabled,
      heartColor: sanitizeHexColor(state?.calendar?.heartColor, dflt.calendar.heartColor),
      font: sanitizeFontName(state?.calendar?.font, dflt.calendar.font),
      color: sanitizeHexColor(state?.calendar?.color, dflt.calendar.color),
    },
    topMsg: {
      text: sanitizeBoundedText(state?.topMsg?.text, MAX_MESSAGE_LEN, dflt.topMsg.text, true),
      font: sanitizeFontName(state?.topMsg?.font, dflt.topMsg.font),
      color: sanitizeHexColor(state?.topMsg?.color, dflt.topMsg.color),
      size: clampInt(state?.topMsg?.size, 10, 36, dflt.topMsg.size),
    },
    revealMode: VALID_REVEAL_MODES.has(state?.revealMode) ? state.revealMode : dflt.revealMode,
    revealMsg: {
      text: sanitizeBoundedText(state?.revealMsg?.text, MAX_MESSAGE_LEN, dflt.revealMsg.text, true),
      font: sanitizeFontName(state?.revealMsg?.font, dflt.revealMsg.font),
      color: sanitizeHexColor(state?.revealMsg?.color, dflt.revealMsg.color),
      size: clampInt(state?.revealMsg?.size, 10, 36, dflt.revealMsg.size),
    },
    burnPct: clampInt(state?.burnPct, 0, 100, 0),
    addons: {
      noSideSwag: Boolean(rawAddons.noSideSwag),
      noBurnawayLayer: Boolean(rawAddons.noBurnawayLayer),
      flower: Boolean(rawAddons.flower),
      flowerColorMode: rawAddons.flowerColorMode === 'double' ? 'double' : 'single',
      flowerColor1: sanitizeHexColor(rawAddons.flowerColor1, dflt.addons.flowerColor1),
      flowerColor2: sanitizeHexColor(rawAddons.flowerColor2, dflt.addons.flowerColor2),
      bow: Boolean(rawAddons.bow),
      bowColor: sanitizeHexColor(rawAddons.bowColor, dflt.addons.bowColor),
      plaque: Boolean(rawAddons.plaque),
      plaqueText: sanitizeBoundedText(rawAddons.plaqueText, MAX_PLAQUE_LEN, dflt.addons.plaqueText, false),
      plaqueFont: sanitizeFontName(rawAddons.plaqueFont, dflt.addons.plaqueFont),
      plaqueColor: sanitizeHexColor(rawAddons.plaqueColor, dflt.addons.plaqueColor),
      alphabet: Boolean(rawAddons.alphabet),
      alphabetText: sanitizeBoundedText(
        rawAddons.alphabetText,
        MAX_ALPHABET_LEN,
        dflt.addons.alphabetText,
        false
      ),
      alphabetColor: sanitizeHexColor(rawAddons.alphabetColor, dflt.addons.alphabetColor),
      caramel: Boolean(rawAddons.caramel),
      ganache: Boolean(rawAddons.ganache),
      extras: sanitizeExtras(rawAddons.extras),
    },
  };

  return utf8ToBase64Url(JSON.stringify(payload));
}

export function decodeDesignFromShareParam(paramStr) {
  if (typeof paramStr !== 'string' || !paramStr.trim()) return null;

  try {
    const jsonStr = base64UrlToUtf8(paramStr);
    if (!jsonStr) return null;

    const parsed = JSON.parse(jsonStr);
    if (!isPlainObject(parsed)) return null;
    if (parsed.v !== 1) return null;

    if (!VALID_SHAPES.has(parsed.shape)) return null;
    const shape = parsed.shape;

    const validSizes = SIZES[shape];
    if (!validSizes || !validSizes.some((s) => s.id === parsed.size)) return null;
    const size = parsed.size;

    const dflt = createDefaultState();

    if (parsed.flavour !== undefined && !VALID_FLAVOUR_IDS.has(parsed.flavour)) return null;
    const flavour = parsed.flavour ?? dflt.flavour;

    if (parsed.pipingStyle !== undefined && !VALID_PIPING_STYLES.has(parsed.pipingStyle)) return null;
    const pipingStyle = parsed.pipingStyle ?? dflt.pipingStyle;

    if (
      parsed.styleAColorOption !== undefined &&
      !VALID_COLOR_OPTIONS.has(parsed.styleAColorOption)
    ) {
      return null;
    }
    const styleAColorOption = parsed.styleAColorOption ?? dflt.styleAColorOption;

    if (
      parsed.heartColorOption !== undefined &&
      !VALID_COLOR_OPTIONS.has(parsed.heartColorOption)
    ) {
      return null;
    }
    const heartColorOption = parsed.heartColorOption ?? dflt.heartColorOption;

    for (const borderKey of ['crownStyle', 'middleStyle', 'rimStyle', 'bottomBorderStyle']) {
      if (parsed[borderKey] !== undefined && !VALID_BORDER_IDS.has(parsed[borderKey])) {
        return null;
      }
    }

    if (parsed.topMode !== undefined && !VALID_TOP_MODES.has(parsed.topMode)) return null;
    const topMode = parsed.topMode ?? dflt.topMode;

    if (parsed.revealMode !== undefined && !VALID_REVEAL_MODES.has(parsed.revealMode)) return null;
    const revealMode = parsed.revealMode ?? dflt.revealMode;

    if (parsed.zones !== undefined && !isPlainObject(parsed.zones)) return null;
    if (parsed.calendar !== undefined && !isPlainObject(parsed.calendar)) return null;
    if (parsed.topMsg !== undefined && !isPlainObject(parsed.topMsg)) return null;
    if (parsed.revealMsg !== undefined && !isPlainObject(parsed.revealMsg)) return null;
    if (parsed.addons !== undefined && !isPlainObject(parsed.addons)) return null;

    const lang = VALID_LANGS.has(parsed.lang) ? parsed.lang : 'en';

    const rawZones = parsed.zones || {};
    const zones = {};
    for (const z of ZONES) {
      zones[z.id] = sanitizeHexColor(rawZones[z.id], dflt.zones[z.id]);
    }

    const rawCal = parsed.calendar || {};
    const calYear = clampInt(rawCal.year, 2024, 2030, dflt.calendar.year);
    const calMonth = clampInt(rawCal.month, 0, 11, dflt.calendar.month);
    const maxDay = getDaysInMonth(calYear, calMonth);
    const calDay = clampInt(rawCal.day, 1, maxDay, Math.min(dflt.calendar.day, maxDay));
    const calendar = {
      year: calYear,
      month: calMonth,
      day: calDay,
      heartEnabled:
        rawCal.heartEnabled !== undefined ? Boolean(rawCal.heartEnabled) : dflt.calendar.heartEnabled,
      heartColor: sanitizeHexColor(rawCal.heartColor, dflt.calendar.heartColor),
      font: sanitizeFontName(rawCal.font, dflt.calendar.font),
      color: sanitizeHexColor(rawCal.color, dflt.calendar.color),
    };

    const rawTopMsg = parsed.topMsg || {};
    const topMsg = {
      text: sanitizeBoundedText(rawTopMsg.text, MAX_MESSAGE_LEN, dflt.topMsg.text, true),
      font: sanitizeFontName(rawTopMsg.font, dflt.topMsg.font),
      color: sanitizeHexColor(rawTopMsg.color, dflt.topMsg.color),
      size: clampInt(rawTopMsg.size, 10, 36, dflt.topMsg.size),
    };

    const rawRevealMsg = parsed.revealMsg || {};
    const revealMsg = {
      text: sanitizeBoundedText(rawRevealMsg.text, MAX_MESSAGE_LEN, dflt.revealMsg.text, true),
      font: sanitizeFontName(rawRevealMsg.font, dflt.revealMsg.font),
      color: sanitizeHexColor(rawRevealMsg.color, dflt.revealMsg.color),
      size: clampInt(rawRevealMsg.size, 10, 36, dflt.revealMsg.size),
    };

    const rawAddons = parsed.addons || {};
    const noBurnawayLayer = Boolean(rawAddons.noBurnawayLayer);
    const addons = {
      noSideSwag: Boolean(rawAddons.noSideSwag),
      noBurnawayLayer,
      flower: Boolean(rawAddons.flower),
      flowerColorMode: rawAddons.flowerColorMode === 'double' ? 'double' : 'single',
      flowerColor1: sanitizeHexColor(rawAddons.flowerColor1, dflt.addons.flowerColor1),
      flowerColor2: sanitizeHexColor(rawAddons.flowerColor2, dflt.addons.flowerColor2),
      bow: Boolean(rawAddons.bow),
      bowColor: sanitizeHexColor(rawAddons.bowColor, dflt.addons.bowColor),
      plaque: Boolean(rawAddons.plaque),
      plaqueText: sanitizeBoundedText(rawAddons.plaqueText, MAX_PLAQUE_LEN, dflt.addons.plaqueText, false),
      plaqueFont: sanitizeFontName(rawAddons.plaqueFont, dflt.addons.plaqueFont),
      plaqueColor: sanitizeHexColor(rawAddons.plaqueColor, dflt.addons.plaqueColor),
      alphabet: Boolean(rawAddons.alphabet),
      alphabetText: sanitizeBoundedText(
        rawAddons.alphabetText,
        MAX_ALPHABET_LEN,
        dflt.addons.alphabetText,
        false
      ),
      alphabetColor: sanitizeHexColor(rawAddons.alphabetColor, dflt.addons.alphabetColor),
      caramel: Boolean(rawAddons.caramel),
      ganache: Boolean(rawAddons.ganache),
      extras: sanitizeExtras(rawAddons.extras),
    };

    const statePatch = {
      shape,
      size,
      flavour,
      pipingStyle,
      styleAColorOption,
      heartColorOption,
      crownStyle: parsed.crownStyle ?? dflt.crownStyle,
      middleStyle: parsed.middleStyle ?? dflt.middleStyle,
      rimStyle: parsed.rimStyle ?? dflt.rimStyle,
      bottomBorderStyle: parsed.bottomBorderStyle ?? dflt.bottomBorderStyle,
      zones,
      topMode,
      step4LayerTab: noBurnawayLayer ? 'reveal' : 'top',
      calendar,
      topMsg,
      revealMode,
      revealMsg,
      burnPct: clampInt(parsed.burnPct, 0, 100, 0),
      addons,
    };

    return { lang, statePatch };
  } catch {
    return null;
  }
}

// Short share codes are stored design ids; full payloads are much longer base64 JSON.
export function isShortShareCode(param) {
  return /^[a-zA-Z0-9]{8,40}$/.test(String(param || '')) && !String(param).startsWith('eyJ');
}

export function buildShareDesignUrl(state, lang = 'en', baseUrl) {
  return buildShareUrlFromParam(encodeDesignToShareParam(state, lang), baseUrl, lang);
}

export function buildShareUrlFromParam(d, baseUrl, lang) {
  const safeLang = VALID_LANGS.has(lang) ? lang : null;
  let resolvedBase = DEFAULT_STUDIO_SHARE_URL;

  if (typeof baseUrl === 'string' && baseUrl.trim()) {
    resolvedBase = baseUrl.trim();
  }

  try {
    const url = new URL(resolvedBase);
    url.searchParams.set('d', d);
    if (safeLang) url.searchParams.set('lang', safeLang);
    return url.toString();
  } catch {
    const url = new URL(DEFAULT_STUDIO_SHARE_URL);
    url.searchParams.set('d', d);
    if (safeLang) url.searchParams.set('lang', safeLang);
    return url.toString();
  }
}

export function buildSocialShareText({
  state,
  pricing,
  shapeTitle,
  styleLabel,
  activeFlavour,
  lang = 'en',
  shareUrl = '',
} = {}) {
  const safeLang = VALID_LANGS.has(lang) ? lang : 'en';
  const resolvedShapeTitle =
    shapeTitle ||
    (state?.shape === 'heart'
      ? getText(safeLang, 'shapeHeartTitle')
      : getText(safeLang, 'shapeRoundTitle'));
  const resolvedSize = state?.size || '6"';
  const flavourId = activeFlavour?.id || state?.flavour || 'earl-grey';
  const resolvedFlavour =
    getText(safeLang, `flavourNames.${flavourId}`) || activeFlavour?.name || 'Earl Grey';
  const resolvedStyle =
    styleLabel ||
    (state?.shape === 'heart'
      ? getText(safeLang, 'styleHeartSingle')
      : state?.pipingStyle === 'B'
        ? getText(safeLang, 'styleBRound')
        : getText(safeLang, 'styleASingle'));
  const totalAmount = Number(pricing?.total ?? pricing?.basePrice ?? 0);
  const totalFormatted = `HK$${totalAmount.toLocaleString('en-US')}`;
  const cleanUrl = String(shareUrl || '').trim();
  const hasBurnaway = !state?.addons?.noBurnawayLayer;

  if (safeLang === 'zh-HK') {
    const surpriseLine = hasBurnaway
      ? `🔥 點燃頂層威化紙揭開隱藏驚喜 — 預計總額 ${totalFormatted}`
      : `✨ 手工裱花客製設計 — 預計總額 ${totalFormatted}`;
    return [
      '🎂 看看我在 Twenty Nine Cake Studio 設計的專屬 Burn Away 蛋糕！',
      `🎀 ${resolvedShapeTitle} ${resolvedSize} • ${resolvedFlavour} • ${resolvedStyle}`,
      surpriseLine,
      cleanUrl ? `點擊查看或繼續客製設計：${cleanUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (safeLang === 'zh-CN') {
    const surpriseLine = hasBurnaway
      ? `🔥 点燃顶层威化纸揭开隐藏惊喜 — 预计总额 ${totalFormatted}`
      : `✨ 手工裱花定制设计 — 预计总额 ${totalFormatted}`;
    return [
      '🎂 看看我在 Twenty Nine Cake Studio 设计的专属 Burn Away 蛋糕！',
      `🎀 ${resolvedShapeTitle} ${resolvedSize} • ${resolvedFlavour} • ${resolvedStyle}`,
      surpriseLine,
      cleanUrl ? `点击查看或继续定制设计：${cleanUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const surpriseLine = hasBurnaway
    ? `🔥 Light the top wafer paper to reveal the hidden surprise inside — ${totalFormatted}`
    : `✨ Custom buttercream cake design — ${totalFormatted}`;
  return [
    '🎂 Look at this custom Burn Away Cake I designed at Twenty Nine Cake Studio!',
    `🎀 ${resolvedShapeTitle} ${resolvedSize} • ${resolvedFlavour} • ${resolvedStyle}`,
    surpriseLine,
    cleanUrl ? `View or customize it here: ${cleanUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(String(text || ''))}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapCanvasText(ctx, text, x, y, maxW, lineH, maxLines = 3) {
  const raw = String(text ?? '');
  if (!raw) return y;
  const paragraphs = raw.split(/\r?\n/);
  let curY = y;
  let lineCount = 0;

  for (const para of paragraphs) {
    // Support both space-separated Latin words and continuous CJK characters
    const tokens = para.includes(' ') ? para.split(/\s+/) : Array.from(para);
    const joiner = para.includes(' ') ? ' ' : '';
    let line = '';
    for (const token of tokens) {
      const test = line ? `${line}${joiner}${token}` : token;
      if (ctx.measureText(test).width > maxW && line) {
        lineCount += 1;
        if (lineCount >= maxLines) {
          ctx.fillText(`${line.slice(0, Math.max(1, line.length - 1))}…`, x, curY);
          return curY + lineH;
        }
        ctx.fillText(line, x, curY);
        line = token;
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line) {
      lineCount += 1;
      if (lineCount > maxLines) return curY;
      ctx.fillText(line, x, curY);
      curY += lineH;
    }
  }
  return curY;
}

function formatConciseAddonsList(state, pricing, lang) {
  if (Array.isArray(pricing?.addonLabels) && pricing.addonLabels.length > 0) {
    return pricing.addonLabels.join(' • ');
  }
  const addons = state?.addons || {};
  const parts = [];
  if (addons.flower) {
    const isDouble = addons.flowerColorMode === 'double';
    const price = isDouble ? FLOWER_DOUBLE_PRICE : FLOWER_SINGLE_PRICE;
    parts.push(
      isDouble
        ? `${getText(lang, 'flowerDoubleShort') || 'Double Flower'} (+HK$${price})`
        : `${getText(lang, 'flowerSingleShort') || 'Flower'} (+HK$${price})`
    );
  }
  if (addons.bow) parts.push(`${getText(lang, 'bowAddonTitle') || 'Satin Bow'} (+HK$40)`);
  if (addons.alphabet) {
    const qty = String(addons.alphabetText || '').replace(/\s+/g, '').length;
    if (qty > 0) parts.push(`${getText(lang, 'alphabetAddonTitle') || 'Alphabet'} (+HK$${qty * 12})`);
  }
  if (addons.caramel) parts.push(`${getText(lang, 'caramelAddonTitle') || 'Caramel'} (+HK$20)`);
  if (addons.ganache) parts.push(`${getText(lang, 'ganacheAddonTitle') || 'Ganache'} (+HK$20)`);
  if (addons.noBurnawayLayer) parts.push(getText(lang, 'noBurnawayLayerLabel') || 'No Burnaway Layer');
  if (addons.noSideSwag) parts.push(getText(lang, 'noSideSwagLabel') || 'No side swag');
  return parts.join(' • ') || getText(lang, 'wixNone') || 'None';
}

function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } else {
      resolve(null);
    }
  });
}

function dataUrlToBlob(dataUrl) {
  try {
    const [header, b64] = String(dataUrl).split(',');
    const mimeMatch = header.match(/data:([^;]+)/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  } catch {
    return null;
  }
}

export async function renderSharePreviewPng({
  state,
  pricing,
  shapeTitle,
  styleLabel,
  activeFlavour,
  topSvgInner,
  sideSvgInner,
  sketchCanvas,
  strokes,
  lang = 'en',
} = {}) {
  if (typeof document === 'undefined') {
    throw new Error('Canvas rendering requires a browser environment');
  }

  const safeLang = VALID_LANGS.has(lang) ? lang : 'en';
  const noBurnawayLayer = Boolean(state?.addons?.noBurnawayLayer);

  let embeddedFontCss = '';
  try {
    const usedFonts = [
      !noBurnawayLayer && state?.topMode === 'calendar' ? state?.calendar?.font : null,
      !noBurnawayLayer && state?.topMode === 'calendar' ? 'Quicksand' : null,
      !noBurnawayLayer && state?.topMode === 'message' ? state?.topMsg?.font : null,
      state?.revealMode === 'message' ? state?.revealMsg?.font : null,
      state?.addons?.plaque ? state?.addons?.plaqueFont : null,
      state?.addons?.alphabet ? 'Fredoka' : null,
      'Playfair Display',
      'DM Sans',
    ].filter(Boolean);

    if (document.fonts?.load) {
      await Promise.allSettled(
        Array.from(new Set(usedFonts)).map((f) => document.fonts.load(`600 18px '${f}'`))
      );
    }
    embeddedFontCss = await buildEmbeddedFontCss(usedFonts);
  } catch {
    embeddedFontCss = '';
  }

  const fontStyleTag = embeddedFontCss ? `<defs><style>${embeddedFontCss}</style></defs>` : '';
  const topMarkup = topSvgInner
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${topSvgInner}</svg>`
    : null;
  const sideMarkup = sideSvgInner
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 360 360">${fontStyleTag}${sideSvgInner}</svg>`
    : null;

  const [topImg, sideImg] = await Promise.all([
    topMarkup ? loadSvgImage(topMarkup).catch(() => null) : Promise.resolve(null),
    sideMarkup ? loadSvgImage(sideMarkup).catch(() => null) : Promise.resolve(null),
  ]);

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D canvas context');

  // Porcelain studio background
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, W, H);

  // Subtle editorial border frame
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Header band
  ctx.fillStyle = '#2B2623';
  ctx.fillRect(0, 0, W, 152);

  ctx.fillStyle = '#FAF7F2';
  ctx.font = 'bold 40px "Playfair Display", Georgia, serif';
  ctx.fillText('Twenty Nine Cake Studio — Burn Away Cake', 56, 72);

  const subText =
    safeLang === 'zh-HK'
      ? '專屬燃燒蛋糕客製設計預覽 • Bespoke Burn Away Cake Preview'
      : safeLang === 'zh-CN'
        ? '专属燃烧蛋糕定制设计预览 • Bespoke Burn Away Cake Preview'
        : 'Bespoke Burn Away Cake Design Card';
  ctx.fillStyle = '#E6DDD0';
  ctx.font = '500 20px "DM Sans", sans-serif';
  ctx.fillText(subText, 56, 114);

  // Burn preview badge (when burnPct > 0)
  const burnPct = clampInt(state?.burnPct, 0, 100, 0);
  if (burnPct > 0) {
    const badgeLabel = `🔥 Burn Preview ${burnPct}%`;
    ctx.font = 'bold 17px "DM Sans", sans-serif';
    const badgeW = Math.ceil(ctx.measureText(badgeLabel).width) + 34;
    const badgeX = W - 56 - badgeW;
    const badgeY = 92;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, 36, 18);
    ctx.fillStyle = '#C86D51';
    ctx.fill();
    ctx.fillStyle = '#FAF7F2';
    ctx.textAlign = 'center';
    ctx.fillText(badgeLabel, badgeX + badgeW / 2, badgeY + 24);
    ctx.textAlign = 'left';
  }

  // Cake visual preview card (Top View + Side Elevation side-by-side)
  const previewX = 56;
  const previewY = 184;
  const previewW = W - 112;
  const previewH = 544;

  drawRoundedRect(ctx, previewX, previewY, previewW, previewH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle cream grid dot backdrop inside preview card
  ctx.save();
  drawRoundedRect(ctx, previewX + 1, previewY + 1, previewW - 2, previewH - 2, 27);
  ctx.clip();
  ctx.fillStyle = '#FCF9F5';
  ctx.fillRect(previewX, previewY, previewW, previewH);
  ctx.fillStyle = '#E5DACB';
  for (let gx = previewX + 22; gx < previewX + previewW - 10; gx += 26) {
    for (let gy = previewY + 22; gy < previewY + previewH - 10; gy += 26) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Divider line between Top & Side views
  ctx.strokeStyle = '#EFE7DC';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2, previewY + 34);
  ctx.lineTo(W / 2, previewY + previewH - 34);
  ctx.stroke();

  const topHeading =
    safeLang === 'zh-HK'
      ? `TOP VIEW • ${getText(safeLang, 'topViewHeading')}`
      : safeLang === 'zh-CN'
        ? `TOP VIEW • ${getText(safeLang, 'topViewHeading')}`
        : 'TOP VIEW';
  const sideHeading =
    safeLang === 'zh-HK'
      ? `SIDE ELEVATION • ${getText(safeLang, 'sideViewHeading')}`
      : safeLang === 'zh-CN'
        ? `SIDE ELEVATION • ${getText(safeLang, 'sideViewHeading')}`
        : 'SIDE ELEVATION';

  ctx.fillStyle = '#7A6F67';
  ctx.font = 'bold 16px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(topHeading, previewX + previewW * 0.25, previewY + 42);
  ctx.fillText(sideHeading, previewX + previewW * 0.75, previewY + 42);
  ctx.textAlign = 'left';

  if (topImg) {
    ctx.drawImage(topImg, previewX + 24, previewY + 58, 436, 436);
  }
  if (sideImg) {
    ctx.drawImage(sideImg, previewX + previewW / 2 + 24, previewY + 58, 436, 436);
  }

  if (sketchCanvas && (strokes || []).length > 0 && sketchCanvas.width > 0 && sketchCanvas.height > 0) {
    try {
      ctx.drawImage(sketchCanvas, previewX, previewY + 48, previewW, previewH - 64);
    } catch {
      // Ignore tainted or unmounted canvas overlay safely
    }
  }

  // Specs editorial card
  const specX = 56;
  const specY = 758;
  const specW = W - 112;
  const specH = 490;

  drawRoundedRect(ctx, specX, specY, specW, specH, 28);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Warm accent header strip inside specs card
  ctx.fillStyle = '#C86D51';
  ctx.font = 'bold 15px "DM Sans", sans-serif';
  const specTitle =
    safeLang === 'zh-HK'
      ? 'CAKE SPECIFICATION • 蛋糕設計規格'
      : safeLang === 'zh-CN'
        ? 'CAKE SPECIFICATION • 蛋糕设计规格'
        : 'DESIGN SPECIFICATION';
  ctx.fillText(specTitle, specX + 36, specY + 44);

  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(specX + 36, specY + 60);
  ctx.lineTo(specX + specW - 36, specY + 60);
  ctx.stroke();

  const resolvedShapeTitle =
    shapeTitle ||
    (state?.shape === 'heart'
      ? getText(safeLang, 'shapeHeartTitle')
      : getText(safeLang, 'shapeRoundTitle'));
  const resolvedSize = state?.size || '6"';
  const serves = pricing?.sizeObj?.serves || '';
  const flavourId = activeFlavour?.id || state?.flavour || 'earl-grey';
  const resolvedFlavour =
    getText(safeLang, `flavourNames.${flavourId}`) || activeFlavour?.name || 'Earl Grey';
  const resolvedStyle =
    styleLabel ||
    (state?.shape === 'heart'
      ? getText(safeLang, 'styleHeartSingle')
      : state?.pipingStyle === 'B'
        ? getText(safeLang, 'styleBRound')
        : getText(safeLang, 'styleASingle'));
  const addonsSummary = formatConciseAddonsList(state, pricing, safeLang);
  const totalAmount = Number(pricing?.total ?? pricing?.basePrice ?? 0);

  const labelShape =
    safeLang === 'zh-HK' ? '形狀與尺寸' : safeLang === 'zh-CN' ? '形状与尺寸' : 'SHAPE & SIZE';
  const labelFlavour = safeLang === 'zh-HK' ? '蛋糕口味' : safeLang === 'zh-CN' ? '蛋糕口味' : 'FLAVOUR';
  const labelPiping =
    safeLang === 'zh-HK' ? '裱花款式' : safeLang === 'zh-CN' ? '裱花款式' : 'PIPING STYLE';
  const labelAddons =
    safeLang === 'zh-HK' ? '附加配飾' : safeLang === 'zh-CN' ? '附加配饰' : 'ADD-ONS';

  let rowY = specY + 100;
  const colLeftX = specX + 36;
  const colRightX = specX + 500;
  const colLeftW = 436;
  const colRightW = specW - 536;

  // Row 1: Shape & Size | Flavour
  ctx.fillStyle = '#7A6F67';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.fillText(labelShape, colLeftX, rowY);
  ctx.fillText(labelFlavour, colRightX, rowY);

  rowY += 32;
  ctx.fillStyle = '#2B2623';
  ctx.font = 'bold 24px "Playfair Display", Georgia, serif';
  wrapCanvasText(
    ctx,
    `${resolvedShapeTitle} ${resolvedSize}${serves ? ` (${serves})` : ''}`,
    colLeftX,
    rowY,
    colLeftW,
    28,
    2
  );
  wrapCanvasText(ctx, resolvedFlavour, colRightX, rowY, colRightW, 28, 2);

  // Row 2: Piping Style | Swatch Dots
  rowY += 66;
  ctx.fillStyle = '#7A6F67';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.fillText(labelPiping, colLeftX, rowY);

  // Colour dots preview on right column
  const colourHeading =
    safeLang === 'zh-HK' ? '主要配色' : safeLang === 'zh-CN' ? '主要配色' : 'PALETTE';
  ctx.fillText(colourHeading, colRightX, rowY);

  rowY += 30;
  ctx.fillStyle = '#2B2623';
  ctx.font = '600 20px "DM Sans", sans-serif';
  wrapCanvasText(ctx, resolvedStyle, colLeftX, rowY, colLeftW, 26, 2);

  // Draw up to 4 unique zone color dots with label
  const zoneHexes = Array.from(
    new Set(
      ['crown', 'base', 'middle', 'rim', 'bottom']
        .map((k) => state?.zones?.[k])
        .filter(Boolean)
        .map((h) => sanitizeHexColor(h, WHITE_HEX))
    )
  ).slice(0, 4);

  let dotX = colRightX + 12;
  for (const hex of zoneHexes) {
    ctx.beginPath();
    ctx.arc(dotX, rowY - 6, 11, 0, Math.PI * 2);
    ctx.fillStyle = hex;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(43,38,35,0.28)';
    ctx.stroke();
    dotX += 30;
  }
  if (zoneHexes.length > 0) {
    ctx.fillStyle = '#57534E';
    ctx.font = '500 15px "DM Sans", sans-serif';
    ctx.fillText(formatLocalizedColorLabel(safeLang, zoneHexes[0]), dotX + 6, rowY - 1);
  }

  // Row 3: Add-ons (full width)
  rowY += 68;
  ctx.fillStyle = '#7A6F67';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.fillText(labelAddons, colLeftX, rowY);

  rowY += 28;
  ctx.fillStyle = '#2B2623';
  ctx.font = '500 18px "DM Sans", sans-serif';
  wrapCanvasText(ctx, addonsSummary, colLeftX, rowY, specW - 72, 25, 2);

  // Highlighted HKD total strip at bottom of specs card
  const totalBarX = specX + 28;
  const totalBarY = specY + specH - 96;
  const totalBarW = specW - 56;
  const totalBarH = 68;

  drawRoundedRect(ctx, totalBarX, totalBarY, totalBarW, totalBarH, 18);
  ctx.fillStyle = '#F4EDE3';
  ctx.fill();
  ctx.strokeStyle = '#E6DDD0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const totalLabelText =
    safeLang === 'zh-HK'
      ? '預計總額 (HKD)'
      : safeLang === 'zh-CN'
        ? '预计总额 (HKD)'
        : 'ESTIMATED TOTAL (HKD)';

  ctx.fillStyle = '#2B2623';
  ctx.font = 'bold 18px "DM Sans", sans-serif';
  ctx.fillText(totalLabelText, totalBarX + 24, totalBarY + 41);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#C86D51';
  ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(`HK$${totalAmount.toLocaleString('en-US')}`, totalBarX + totalBarW - 24, totalBarY + 44);
  ctx.textAlign = 'left';

  // Footer watermark
  ctx.fillStyle = '#7A6F67';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Twenty Nine Cake Studio  •  twentyninecake.com', W / 2, 1300);
  ctx.textAlign = 'left';

  const dataUrl = canvas.toDataURL('image/png');
  const blob = (await canvasToBlob(canvas)) || dataUrlToBlob(dataUrl);
  const safeShapeFile = String(resolvedShapeTitle || 'Cake')
    .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, '_')
    .replace(/^_+|_+$/g, '');
  const safeSizeFile = String(resolvedSize).replace('"', 'in').replace(/[^a-z0-9_-]/gi, '');
  const fileName = `TwentyNine_BurnAway_Share_${safeShapeFile || 'Cake'}_${safeSizeFile || '6in'}.png`;

  let file = null;
  if (typeof File !== 'undefined' && blob) {
    try {
      file = new File([blob], fileName, { type: 'image/png' });
    } catch {
      file = null;
    }
  }

  return { blob, dataUrl, fileName, file };
}

export function triggerDownloadBlob(blob, fileName = 'TwentyNine_BurnAway_Preview.png') {
  if (typeof document === 'undefined' || !blob) return false;
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return false;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore cleanup errors
    }
  }, 1500);

  return true;
}

export async function copyTextReliable(text) {
  const str = String(text ?? '');
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(str);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }

  if (typeof document === 'undefined' || !document.body) return false;
  let ta = null;
  try {
    ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, str.length);
    return Boolean(document.execCommand?.('copy'));
  } catch {
    return false;
  } finally {
    ta?.remove();
  }
}

export function canUseNativeFileShare(file) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return false;
  }
  if (!file) return true;
  if (typeof navigator.canShare !== 'function') return false;
  try {
    return Boolean(navigator.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

export async function shareViaNativeSheet({ file, title, text, url } = {}) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return { status: 'unsupported' };
  }

  let payload = {};
  if (title) payload.title = title;
  if (text) payload.text = text;
  if (url) payload.url = url;

  if (file && canUseNativeFileShare(file)) {
    const withFiles = { ...payload, files: [file] };
    let canFull = true;
    try {
      canFull = navigator.canShare(withFiles);
    } catch {
      canFull = false;
    }

    if (canFull) {
      payload = withFiles;
    } else {
      // Some mobile browsers reject combining `files` + `url`; include URL in text instead
      const combinedText = [text, url && !String(text || '').includes(url) ? url : '']
        .filter(Boolean)
        .join('\n');
      const textAndFile = combinedText ? { title, text: combinedText, files: [file] } : { files: [file] };
      try {
        payload = navigator.canShare(textAndFile) ? textAndFile : { files: [file] };
      } catch {
        payload = { files: [file] };
      }
    }
  }

  try {
    await navigator.share(payload);
    return { status: 'shared' };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { status: 'cancelled' };
    }
    if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
      return { status: 'blocked', error: err };
    }
    return { status: 'error', error: err };
  }
}