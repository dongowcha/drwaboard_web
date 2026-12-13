export const WIX_STORE_URL =
  import.meta.env.VITE_WIX_STORE_URL || 'https://www.twentyninecake.com';

export const WIX_CART_HANDOFF_URL =
  import.meta.env.VITE_WIX_CART_URL || 'https://www.twentyninecake.com/add-custom-cake';

/**
 * Builds the Wix helper page URL that carries the custom cake configuration
 * via query parameters so a lightweight Wix Velo page can add all matching
 * catalog items directly to the shopper's Wix Cart.
 */
export function buildWixCartHandoffUrl(spec, lang = 'en', baseUrl = WIX_CART_HANDOFF_URL) {
  const url = new URL(baseUrl);
  const params = url.searchParams;

  params.set('v', '1');
  params.set('lang', lang);
  params.set('shape', spec.shape);
  params.set('size', spec.size);
  if (spec.flavourId) params.set('flavour', spec.flavourId);
  if (spec.extraColorCount > 0) params.set('extraColors', String(spec.extraColorCount));

  const addons = spec.addons || {};
  if (addons.noSideSwag) params.set('noSideSwag', '1');
  if (addons.noBurnawayLayer) params.set('noBurnaway', '1');
  if (addons.flower) {
    params.set('flower', addons.flowerColorMode === 'double' ? 'double' : 'single');
    if (addons.flowerColor1) params.set('flowerC1', addons.flowerColor1);
    if (addons.flowerColorMode === 'double' && addons.flowerColor2) {
      params.set('flowerC2', addons.flowerColor2);
    }
  }
  if (addons.bow) {
    params.set('bow', '1');
    if (addons.bowColor) params.set('bowColor', addons.bowColor);
  }
  if (addons.alphabetLetters > 0) {
    params.set('alphaQty', String(addons.alphabetLetters));
    if (addons.alphabetText) params.set('alphaText', addons.alphabetText);
    if (addons.alphabetColor) params.set('alphaColor', addons.alphabetColor);
  }
  if (addons.caramel) params.set('caramel', '1');
  if (addons.ganache) params.set('ganache', '1');

  params.set('total', String(spec.total));

  const compactSummary = (spec.summaryLines || [])
    .map((line) => `${line.label}: ${line.value}`)
    .join(' | ');
  if (compactSummary) {
    params.set('spec', compactSummary.slice(0, 500));
  }

  // Unique token so the Wix handoff page can guard against accidental double-adds on refresh
  params.set('rid', `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`);

  return url.toString();
}
