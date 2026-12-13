/**
 * Wix Studio Service Plugin: eCommerce Catalog (`ecom-catalog`)
 * File path in Wix Studio IDE:
 *   /src/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js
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

function computeVerifiedTotal(opts = {}) {
  const shape = opts.shape === 'heart' ? 'heart' : 'round';
  const sizeTable = BASE_PRICES[shape];
  const basePrice = sizeTable[opts.size] ?? sizeTable['6"'];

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

  return total;
}

export const getCatalogItems = async (options) => {
  const catalogReferences = options?.catalogReferences || [];

  const catalogItems = catalogReferences.map((ref) => {
    const opts = ref?.catalogReference?.options || {};
    const shapeLabel = opts.shape === 'heart' ? 'Heart' : 'Round';
    const sizeLabel = opts.size || '6"';
    const orderRef = opts.orderRef || ref?.catalogReference?.catalogItemId || 'CUSTOM';
    const verifiedTotal = computeVerifiedTotal(opts);

    return {
      catalogReference: ref.catalogReference,
      data: {
        productName: {
          original: `Custom Burn Away Cake (${shapeLabel} ${sizeLabel})`,
        },
        itemType: {
          preset: 'PHYSICAL',
        },
        price: String(verifiedTotal),
        sku: orderRef,
        descriptionLines: [
          {
            name: { original: 'Order Ref' },
            plainText: { original: String(orderRef) },
          },
        ],
      },
    };
  });

  return { catalogItems };
};
