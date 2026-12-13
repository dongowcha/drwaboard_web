/**
 * Wix Studio Web Module
 * File path in Wix Studio IDE:
 *   /src/backend/customCakeCart.web.js
 *
 * Adds ONE sole custom Burn Away Cake line item into the visitor's native
 * Wix Cart using your `ecom-catalog` Service Plugin.
 *
 * NOTE: After adding & publishing the `ecom-catalog` service plugin in Wix Studio,
 * copy your plugin's App ID (UUID) from Wix Studio / Logs and paste it below.
 */
import { Permissions, webMethod } from 'wix-web-module';
import { currentCart } from 'wix-ecom-backend';

// Replace with your `ecom-catalog` Service Plugin App ID (UUID)
const CUSTOM_CATALOG_APP_ID = 'YOUR_ECOM_CATALOG_PLUGIN_APP_ID';

export const addCustomCakeToCart = webMethod(Permissions.Anyone, async (params = {}) => {
  const orderRef = String(params.orderRef || `BA-${Date.now().toString(36).toUpperCase()}`);

  const lineItems = [
    {
      catalogReference: {
        appId: CUSTOM_CATALOG_APP_ID,
        catalogItemId: orderRef,
        options: {
          orderRef,
          shape: params.shape === 'heart' ? 'heart' : 'round',
          size: String(params.size || '6"'),
          extraColors: String(Math.max(0, Math.floor(Number(params.extraColors) || 0))),
          flower: params.flower === 'double' ? 'double' : params.flower === 'single' ? 'single' : '',
          bow: params.bow ? '1' : '0',
          alphaQty: String(Math.max(0, Math.floor(Number(params.alphaQty) || 0))),
          caramel: params.caramel ? '1' : '0',
          ganache: params.ganache ? '1' : '0',
        },
      },
      quantity: 1,
    },
  ];

  return currentCart.addToCurrentCart({ lineItems });
});
