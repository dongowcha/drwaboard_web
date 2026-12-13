export const WIX_STORE_URL =
  import.meta.env.VITE_WIX_STORE_URL || 'https://www.twentyninecake.com';

export const WIX_CART_HANDOFF_URL =
  import.meta.env.VITE_WIX_CART_URL || 'https://www.twentyninecake.com/add-custom-cake';

/**
 * Builds the compact Wix cart-handoff URL so the Wix Studio eCommerce Catalog
 * Service Plugin can verify the HKD total server-side and add ONE sole custom
 * cake item into the native Wix Cart (without relying on Wix Stores products).
 */
export function buildWixCartHandoffUrl(spec = {}, lang = 'en', baseUrl = WIX_CART_HANDOFF_URL) {
  const url = new URL(baseUrl);
  const params = url.searchParams;

  const orderRef =
    spec.orderRef ||
    `BA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const shape = spec.shape === 'heart' ? 'heart' : 'round';
  const size = String(spec.size || '6"');

  params.set('v', '2');
  params.set('lang', lang);
  params.set('rid', orderRef);
  params.set('shape', shape);
  params.set('size', size);

  if (spec.extraColorCount > 0) params.set('extraColors', String(spec.extraColorCount));

  const addons = spec.addons || {};
  if (addons.flower) {
    params.set('flower', addons.flowerColorMode === 'double' ? 'double' : 'single');
  }
  if (addons.bow) params.set('bow', '1');
  if (addons.alphabetLetters > 0) params.set('alphaQty', String(addons.alphabetLetters));
  if (addons.caramel) params.set('caramel', '1');
  if (addons.ganache) params.set('ganache', '1');

  params.set('total', String(Number(spec.total) || 0));

  return url.toString();
}
