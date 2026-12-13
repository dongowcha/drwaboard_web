/**
 * Wix Service Plugin: eCommerce Catalog (`ecom-catalog`)
 * File path in Wix Editor / Wix Studio IDE:
 *   Service Plugins -> ecom-catalog -> custom-burnaway-cake -> custom-burnaway-cake.js
 *
 * Returns ONE sole custom-priced item for the Wix Cart — no Wix Stores catalog
 * products, variants, or add-on items required.
 */

const BASE_PRICES = {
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

function normalizeShape(rawShape) {
  return rawShape === 'heart' ? 'heart' : 'round';
}

function normalizeSize(shape, rawSize) {
  const sizeTable = BASE_PRICES[shape];
  const cleaned = String(rawSize || '')
    .trim()
    .replace(/[″”"']/g, '');
  const candidate = `${cleaned}"`;
  if (Object.prototype.hasOwnProperty.call(sizeTable, candidate)) {
    return candidate;
  }
  return '6"';
}

function computeVerifiedTotal(opts = {}) {
  const shape = normalizeShape(opts.shape);
  const size = normalizeSize(shape, opts.size);
  const basePrice = BASE_PRICES[shape][size];

  let total = basePrice;

  const extraColors = Math.max(0, Math.min(10, Math.floor(Number(opts.extraColors) || 0)));
  total += extraColors * EXTRA_COLOR_PRICE;

  if (opts.flower === 'double') total += FLOWER_DOUBLE_PRICE;
  else if (opts.flower === 'single') total += FLOWER_SINGLE_PRICE;

  if (opts.bow === '1' || opts.bow === true) total += BOW_PRICE;

  const alphaQty = Math.max(0, Math.min(24, Math.floor(Number(opts.alphaQty) || 0)));
  total += alphaQty * ALPHABET_LETTER_PRICE;

  if (opts.caramel === '1' || opts.caramel === true) total += CARAMEL_PRICE;
  if (opts.ganache === '1' || opts.ganache === true) total += GANACHE_PRICE;

  return { shape, size, total };
}

export const getCatalogItems = async (options, context) => {
  const catalogReferences = options?.catalogReferences || [];

  const catalogItems = catalogReferences
    .map((ref) => {
      // Support both wrapped `{ catalogReference, quantity }` and flat `CatalogReference` payloads
      const catalogRef = ref?.catalogReference || ref;
      if (!catalogRef || !catalogRef.catalogItemId) return null;

      const opts = catalogRef.options || {};
      const { shape, size, total: verifiedTotal } = computeVerifiedTotal(opts);
      const shapeLabel = shape === 'heart' ? 'Heart' : 'Round';
      const orderRef = String(opts.orderRef || catalogRef.catalogItemId || 'CUSTOM');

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
          descriptionLines: [
            {
              name: { original: 'Order Ref' },
              plainText: { original: orderRef },
            },
          ],
        },
      };
    })
    .filter(Boolean);

  return { catalogItems };
};
