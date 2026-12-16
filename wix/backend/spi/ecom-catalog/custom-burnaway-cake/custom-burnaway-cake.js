/**
 * Wix Service Plugin: eCommerce Catalog (`ecom-catalog`)
 * File path in Wix Editor / Wix Studio IDE:
 *   Service Plugins -> ecom-catalog -> custom-burnaway-cake -> custom-burnaway-cake.js
 *
 * Pure JS (zero Wix runtime imports) so both Wix Studio SPI and Node unit
 * tests can verify 100% HKD pricing parity.
 *
 * Returns ONE sole custom-priced item for the Wix Cart — no Wix Stores catalog
 * products, variants, or add-on items required.
 */

export const BASE_PRICES = {
  round: { '4"': 518, '5"': 628, '6"': 738, '8"': 1228 },
  heart: { '6"': 698, '8"': 938 },
};

const EXTRA_COLOR_PRICE = 20;
const FLOWER_SINGLE_PRICE = 60;
const FLOWER_DOUBLE_PRICE = 90;
const BOW_PRICE = 40;
const ALPHABET_LETTER_PRICE = 12;
const CARAMEL_PRICE = 20;
const GANACHE_PRICE = 20;

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;

function sanitizeOrderRef(raw, fallback = 'CUSTOM') {
  const trimmed = String(raw || '').trim();
  if (ORDER_REF_REGEX.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const cleaned = trimmed.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  return cleaned || fallback;
}

function sanitizeSummaryLine(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

export function normalizeShape(rawShape) {
  return String(rawShape || '').trim().toLowerCase() === 'heart' ? 'heart' : 'round';
}

export function normalizeSize(shape, rawSize) {
  const safeShape = normalizeShape(shape);
  const sizeTable = BASE_PRICES[safeShape];
  const cleaned = String(rawSize || '')
    .trim()
    .replace(/[″”"']/g, '');
  const candidate = `${cleaned}"`;
  if (Object.prototype.hasOwnProperty.call(sizeTable, candidate)) {
    return candidate;
  }
  return '6"';
}

export function computeVerifiedTotal(opts = {}) {
  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const shape = normalizeShape(safeOpts.shape);
  const size = normalizeSize(shape, safeOpts.size);
  const basePrice = BASE_PRICES[shape][size];

  let total = basePrice;

  // Premium flavour surcharge + Step 5 extras (keep in sync with src/constants/cakeOptions.js)
  if (safeOpts.flavour === 'uji-matcha' || safeOpts.flavourId === 'uji-matcha') total += 70;
  const extras = String(safeOpts.extras || '').split(',').map((s) => s.trim());
  if (!extras.includes('none')) {
    if (extras.includes('cooler')) total += 30;
    if (extras.includes('knife')) total += 5;
  }

  const rawExtraColors = safeOpts.extraColors ?? safeOpts.extraColorCount ?? 0;
  const extraColors = Math.max(0, Math.min(10, Math.floor(Number(rawExtraColors) || 0)));
  total += extraColors * EXTRA_COLOR_PRICE;

  if (
    safeOpts.flower === 'double' ||
    (safeOpts.flower === true && safeOpts.flowerColorMode === 'double')
  ) {
    total += FLOWER_DOUBLE_PRICE;
  } else if (safeOpts.flower === 'single' || safeOpts.flower === true) {
    total += FLOWER_SINGLE_PRICE;
  }

  if (safeOpts.bow === '1' || safeOpts.bow === true || safeOpts.bow === 1 || safeOpts.bow === 'true') {
    total += BOW_PRICE;
  }

  const rawAlphaQty = safeOpts.alphaQty ?? safeOpts.alphabetLetters ?? 0;
  const alphaQty = Math.max(0, Math.min(24, Math.floor(Number(rawAlphaQty) || 0)));
  total += alphaQty * ALPHABET_LETTER_PRICE;

  if (
    safeOpts.caramel === '1' ||
    safeOpts.caramel === true ||
    safeOpts.caramel === 1 ||
    safeOpts.caramel === 'true'
  ) {
    total += CARAMEL_PRICE;
  }
  if (
    safeOpts.ganache === '1' ||
    safeOpts.ganache === true ||
    safeOpts.ganache === 1 ||
    safeOpts.ganache === 'true'
  ) {
    total += GANACHE_PRICE;
  }

  return { shape, size, total };
}

export const getCatalogItems = async (options, context) => {
  void context;
  const catalogReferences = options?.catalogReferences || [];

  const catalogItems = catalogReferences
    .map((ref) => {
      // Support both wrapped `{ catalogReference, quantity }` and flat `CatalogReference` payloads
      const catalogRef = ref?.catalogReference || ref;
      if (!catalogRef || !catalogRef.catalogItemId) return null;

      const opts = catalogRef.options || {};
      const { shape, size, total: verifiedTotal } = computeVerifiedTotal(opts);
      const shapeLabel = shape === 'heart' ? 'Heart' : 'Round';
      const orderRef = sanitizeOrderRef(opts.orderRef || catalogRef.catalogItemId, 'CUSTOM');
      const safeSummary = sanitizeSummaryLine(opts.summary);

      const descriptionLines = [
        {
          name: { original: 'Order Ref' },
          plainText: { original: orderRef },
        },
      ];

      if (safeSummary) {
        descriptionLines.push({
          name: { original: 'Summary' },
          plainText: { original: safeSummary },
        });
      }

      console.info('[custom-burnaway-cake] getCatalogItems resolved', {
        appId: catalogRef.appId,
        catalogItemId: catalogRef.catalogItemId,
        orderRef,
        shape,
        size,
        verifiedTotal,
      });

      return {
        catalogReference: catalogRef,
        data: {
          productName: {
            original: `Custom Burn Away Cake (${shapeLabel} ${size})`,
          },
          itemType: {
            preset: 'PHYSICAL',
          },
          price: String(verifiedTotal),
          quantityAvailable: 1,
          physicalProperties: {
            sku: orderRef.slice(0, 40),
            shippable: true,
          },
          descriptionLines,
        },
      };
    })
    .filter(Boolean);

  return { catalogItems };
};