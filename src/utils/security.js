export const ALLOWED_WIX_ORIGINS = Object.freeze([
  'https://www.twentyninecake.com',
  'https://twentyninecake.com',
  'https://studio.twentyninecake.com',
]);

const WIX_SUBDOMAIN_ORIGIN_RE =
  /^https:\/\/[a-z0-9-]+\.(wixsite\.com|wixstudio\.com|editorx\.io|filesusr\.com|wix\.com)$/i;

const DEV_LOCALHOST_ORIGIN_RE = /^http:\/\/(localhost|127\.0\.0\.1):([1-9]\d{0,4})$/i;

const HEX_COLOR_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const ALLOWED_FONT_NAMES = new Set([
  'Great Vibes',
  'Dancing Script',
  'Playfair Display',
  'Pacifico',
  'Sacramento',
  'Caveat',
  'Fredoka',
  'Quicksand',
  'DM Sans',
]);

const MAX_IMAGE_DATA_URL_LENGTH = 15_000_000;
const IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

const ALLOWED_UPLOAD_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ORDER_REF_RE = /^BA-[A-Z0-9-]{4,36}$/i;

export function isTrustedWixOrigin(origin) {
  if (typeof origin !== 'string' || !origin || /\s/.test(origin)) {
    return false;
  }

  const normalized = origin.toLowerCase();
  if (ALLOWED_WIX_ORIGINS.includes(normalized)) {
    return true;
  }

  if (WIX_SUBDOMAIN_ORIGIN_RE.test(origin)) {
    return true;
  }

  const isDev = typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV);
  if (isDev) {
    const devMatch = origin.match(DEV_LOCALHOST_ORIGIN_RE);
    if (devMatch) {
      const port = Number(devMatch[2]);
      return port >= 1 && port <= 65535;
    }
  }

  return false;
}

export function getPreferredParentOrigin() {
  if (typeof document === 'undefined' || !document?.referrer) {
    return 'https://www.twentyninecake.com';
  }

  try {
    const referrerOrigin = new URL(document.referrer).origin;
    if (isTrustedWixOrigin(referrerOrigin)) {
      return referrerOrigin;
    }
  } catch {
    // Ignore malformed document.referrer values
  }

  return 'https://www.twentyninecake.com';
}

export function sanitizeHexColor(value, fallback = '#FFFDF7') {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  const match = trimmed.match(HEX_COLOR_RE);
  if (!match) {
    return fallback;
  }
  const hex = match[1];
  if (hex.length === 3) {
    return `#${(hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]).toUpperCase()}`;
  }
  return `#${hex.toUpperCase()}`;
}

export function sanitizeFontName(value, fallback = 'Great Vibes') {
  if (typeof value !== 'string') {
    return fallback;
  }
  const trimmed = value.trim();
  return ALLOWED_FONT_NAMES.has(trimmed) ? trimmed : fallback;
}

export function sanitizeImageDataUrl(value) {
  if (typeof value !== 'string' || !value || value.length > MAX_IMAGE_DATA_URL_LENGTH) {
    return null;
  }
  if (!IMAGE_DATA_URL_RE.test(value)) {
    return null;
  }
  return value;
}

export function validateUploadedImageFile(file, maxBytes = 10 * 1024 * 1024) {
  if (!file || typeof file !== 'object') {
    return { ok: false, reason: 'invalid_type' };
  }

  const mimeType = typeof file.type === 'string' ? file.type.trim().toLowerCase() : '';
  if (!ALLOWED_UPLOAD_IMAGE_TYPES.has(mimeType)) {
    return { ok: false, reason: 'invalid_type' };
  }

  if (typeof file.size !== 'number' || !Number.isFinite(file.size) || file.size <= 0) {
    return { ok: false, reason: 'invalid_type' };
  }

  if (file.size > maxBytes) {
    return { ok: false, reason: 'too_large' };
  }

  return { ok: true };
}

export function sanitizeOrderRef(raw) {
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim();
  if (!ORDER_REF_RE.test(trimmed)) {
    return null;
  }
  return trimmed.toUpperCase();
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
