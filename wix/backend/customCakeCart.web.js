/**
 * Wix Web Module
 * File path in Wix Editor / Wix Studio IDE:
 *   Backend -> customCakeCart.web.js
 *
 * Adds ONE sole custom Burn Away Cake line item into the visitor's native
 * Wix Cart using your `ecom-catalog` Service Plugin.
 *
 * NOTE: After adding & publishing (Publish #1) the `ecom-catalog` service plugin,
 * copy your plugin's App ID (36-char UUID) from Wix Site Events / Logs, paste it
 * into `CUSTOM_CATALOG_APP_ID` below, and Publish again (Publish #2).
 */
import { Permissions, webMethod } from 'wix-web-module';
import { currentCart } from 'wix-ecom-backend';

// Replace with your `ecom-catalog` Service Plugin App ID (36-char UUID)
const CUSTOM_CATALOG_APP_ID = 'YOUR_ECOM_CATALOG_PLUGIN_APP_ID';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_SIZES = {
  round: new Set(['4"', '5"', '6"', '8"']),
  heart: new Set(['6"', '8"']),
};

function normalizeSize(shape, rawSize) {
  const cleaned = String(rawSize || '')
    .trim()
    .replace(/[″”"']/g, '');
  const candidate = `${cleaned}"`;
  return VALID_SIZES[shape].has(candidate) ? candidate : '6"';
}

export const addCustomCakeToCart = webMethod(Permissions.Anyone, async (params = {}) => {
  const appId = String(CUSTOM_CATALOG_APP_ID || '').trim();
  if (!UUID_REGEX.test(appId)) {
    const errMsg =
      'CUSTOM_CATALOG_APP_ID is not configured with a valid Service Plugin UUID. Run Publish #1, copy the ecom-catalog appId from Wix Site Events, paste it into Backend/customCakeCart.web.js, and Publish #2.';
    console.error('[customCakeCart] Misconfigured appId:', appId);
    throw new Error(errMsg);
  }

  const orderRef = String(params.orderRef || `BA-${Date.now().toString(36).toUpperCase()}`).trim();
  const shape = params.shape === 'heart' ? 'heart' : 'round';
  const size = normalizeSize(shape, params.size);

  const lineItems = [
    {
      catalogReference: {
        appId,
        catalogItemId: orderRef,
        options: {
          orderRef,
          shape,
          size,
          extraColors: String(Math.max(0, Math.min(10, Math.floor(Number(params.extraColors) || 0)))),
          flower: params.flower === 'double' ? 'double' : params.flower === 'single' ? 'single' : '',
          bow: params.bow === true || params.bow === '1' ? '1' : '0',
          alphaQty: String(Math.max(0, Math.min(24, Math.floor(Number(params.alphaQty) || 0)))),
          caramel: params.caramel === true || params.caramel === '1' ? '1' : '0',
          ganache: params.ganache === true || params.ganache === '1' ? '1' : '0',
        },
      },
      quantity: 1,
    },
  ];

  const updatedCart = await currentCart.addToCurrentCart({ lineItems });
  const returnedItems = updatedCart?.lineItems || updatedCart?.cart?.lineItems || [];
  const addedItem = returnedItems.find(
    (item) => item?.catalogReference?.catalogItemId === orderRef
  );

  if (!addedItem) {
    console.error('[customCakeCart] addToCurrentCart returned without matching custom cake item', {
      appId,
      orderRef,
      returnedCount: returnedItems.length,
    });
    throw new Error(
      'Custom cake was not returned by the ecom-catalog Service Plugin. Verify CUSTOM_CATALOG_APP_ID matches your published custom-burnaway-cake plugin in Wix Site Events.'
    );
  }

  return updatedCart;
});
