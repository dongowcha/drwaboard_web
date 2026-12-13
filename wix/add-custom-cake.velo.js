/**
 * Twenty Nine Cake Studio — Wix Cart Handoff Page (/add-custom-cake)
 *
 * Adds the custom cake as ONE SOLE ITEM into the native Wix Cart via the
 * `ecom-catalog` Service Plugin (no Wix Stores products or add-on items needed).
 *
 * SETUP IN WIX STUDIO:
 * 1. In Wix Studio -> Code -> Service Plugins -> eCommerce Catalog, create a
 *    plugin named `custom-burnaway-cake` and paste:
 *    - wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js
 *    - wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake-config.js
 * 2. Create `/src/backend/customCakeCart.web.js` from `wix/backend/customCakeCart.web.js`
 *    and paste your Service Plugin's App ID into `CUSTOM_CATALOG_APP_ID`.
 * 3. Create a blank page at `/add-custom-cake` (hidden from main nav), add a
 *    Text element with ID `statusText`, and paste this file into its page code.
 * 4. Publish your Wix site.
 */

import wixLocationFrontend from 'wix-location-frontend';
import { session } from 'wix-storage-frontend';
import wixEcomFrontend from 'wix-ecom-frontend';
import { addCustomCakeToCart } from 'backend/customCakeCart.web';

const DRAWBOARD_URL = 'https://studio.twentyninecake.com';
const WIX_CART_PAGE_PATH = '/cart-page';

const STATUS_MESSAGES = {
  en: {
    adding: 'Adding your custom Burn Away Cake to your cart…',
    done: 'Added! Opening your cart…',
    empty: 'No custom cake found. Redirecting to the Cake Draw Board…',
    error: 'Could not add your custom cake to cart. Please try again.',
  },
  'zh-HK': {
    adding: '正在將你的客製燃燒蛋糕加入購物車…',
    done: '已加入購物車！正在前往結帳…',
    empty: '未找到客製蛋糕資料，正在返回繪圖板…',
    error: '未能加入購物車，請返回重試。',
  },
  'zh-CN': {
    adding: '正在将你的定制燃烧蛋糕加入购物车…',
    done: '已加入购物车！正在前往结账…',
    empty: '未找到定制蛋糕信息，正在返回绘图板…',
    error: '未能加入购物车，请返回重试。',
  },
};

function setStatus(text) {
  try {
    if ($w('#statusText')) {
      $w('#statusText').text = text;
    }
  } catch {
    // Ignore if element is missing
  }
}

function safeDecodeParam(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

async function openWixCartPage() {
  try {
    if (typeof wixEcomFrontend.navigateToCartPage === 'function') {
      await wixEcomFrontend.navigateToCartPage();
      return;
    }
  } catch (navErr) {
    console.warn('wixEcomFrontend.navigateToCartPage fallback:', navErr);
  }
  wixLocationFrontend.to(WIX_CART_PAGE_PATH);
}

$w.onReady(async () => {
  const q = wixLocationFrontend.query || {};
  const msg = STATUS_MESSAGES[q.lang] || STATUS_MESSAGES.en;

  const shape = safeDecodeParam(q.shape);
  const size = safeDecodeParam(q.size);

  if (!shape || !size) {
    setStatus(msg.empty);
    wixLocationFrontend.to(DRAWBOARD_URL);
    return;
  }

  const orderRef = safeDecodeParam(q.rid) || `BA-${Date.now().toString(36).toUpperCase()}`;

  // Guard against duplicate add if shopper refreshes or clicks Back
  if (session.getItem('twentynine_last_rid') === orderRef) {
    setStatus(msg.done);
    await openWixCartPage();
    return;
  }

  setStatus(msg.adding);

  try {
    await addCustomCakeToCart({
      orderRef,
      shape,
      size,
      extraColors: q.extraColors || '0',
      flower: q.flower || '',
      bow: q.bow === '1',
      alphaQty: q.alphaQty || '0',
      caramel: q.caramel === '1',
      ganache: q.ganache === '1',
    });

    session.setItem('twentynine_last_rid', orderRef);

    try {
      if (typeof wixEcomFrontend.refreshCart === 'function') {
        await wixEcomFrontend.refreshCart();
      }
    } catch (refreshErr) {
      console.warn('wixEcomFrontend.refreshCart warning:', refreshErr);
    }

    setStatus(msg.done);
    await openWixCartPage();
  } catch (err) {
    console.error('Twenty Nine sole-item cart handoff failed:', err);
    setStatus(`${msg.error} (${err?.message || 'Error'})`);
  }
});
