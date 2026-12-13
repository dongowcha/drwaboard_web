/**
 * Twenty Nine Cake Studio — Wix Cart Handoff Page (/add-custom-cake)
 *
 * SETUP IN WIX EDITOR:
 * 1. Create a new blank page with URL slug: /add-custom-cake
 *    (Hide it from your site's top menu so customers only arrive from the Draw Board.)
 * 2. Add one Text element centered on the page and set its Velo ID to: statusText
 * 3. Turn on Dev Mode and paste this entire file into the page's Velo code panel.
 * 4. Replace the Product IDs & Variant IDs below with your real Wix Stores IDs.
 * 5. Point your subdomain (e.g. studio.twentyninecake.com) to your Vercel project
 *    and link your Wix "Design Your Cake" button straight to https://studio.twentyninecake.com
 */

import wixLocationFrontend from 'wix-location-frontend';
import { session } from 'wix-storage-frontend';
import { currentCart } from 'wix-ecom-frontend';

const WIX_STORES_APP_ID = '215238eb-22a5-4c36-9e7b-e7c08025e04e';
const DRAWBOARD_URL = 'https://studio.twentyninecake.com'; // Update to your Vercel subdomain
const WIX_CART_PAGE_PATH = '/cart-page'; // Standard Wix Stores cart page slug

// 1. Replace with your Wix Stores Base Burn Away Cake Product ID & Variant IDs
const BASE_CAKE_PRODUCT_ID = 'YOUR_BASE_CAKE_PRODUCT_ID';
const BASE_VARIANTS = {
  'round_4"': 'VARIANT_ID_ROUND_4',
  'round_5"': 'VARIANT_ID_ROUND_5',
  'round_6"': 'VARIANT_ID_ROUND_6',
  'round_8"': 'VARIANT_ID_ROUND_8',
  'heart_6"': 'VARIANT_ID_HEART_6',
  'heart_8"': 'VARIANT_ID_HEART_8',
};

// 2. Replace with your Wix Stores Add-on Product IDs
const ADDON_PRODUCT_IDS = {
  extraColor: 'PRODUCT_ID_EXTRA_COLOR_20',       // HK$20 each
  flowerSingle: 'PRODUCT_ID_FLOWER_SINGLE_60',   // HK$60
  flowerDouble: 'PRODUCT_ID_FLOWER_DOUBLE_90',   // HK$90
  bow: 'PRODUCT_ID_BOW_40',                      // HK$40
  alphabetLetter: 'PRODUCT_ID_ALPHABET_12',      // HK$12 per letter
  caramel: 'PRODUCT_ID_CARAMEL_20',              // HK$20
  ganache: 'PRODUCT_ID_GANACHE_20',              // HK$20
};

// Custom text field title configured on your Base Cake product in Wix Stores
const DESIGN_SPEC_FIELD_TITLE = 'Design Spec';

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

$w.onReady(async () => {
  const q = wixLocationFrontend.query || {};
  const msg = STATUS_MESSAGES[q.lang] || STATUS_MESSAGES.en;

  if (!q.shape || !q.size) {
    setStatus(msg.empty);
    wixLocationFrontend.to(DRAWBOARD_URL);
    return;
  }

  // Guard against duplicate add if shopper refreshes or clicks Back
  if (q.rid && session.getItem('twentynine_last_rid') === q.rid) {
    setStatus(msg.done);
    wixLocationFrontend.to(WIX_CART_PAGE_PATH);
    return;
  }

  setStatus(msg.adding);

  try {
    const variantKey = `${q.shape}_${q.size}`;
    const variantId = BASE_VARIANTS[variantKey];
    if (!variantId) {
      throw new Error(`Missing Wix variant ID for ${variantKey}`);
    }

    const lineItems = [
      {
        catalogReference: {
          appId: WIX_STORES_APP_ID,
          catalogItemId: BASE_CAKE_PRODUCT_ID,
          options: {
            variantId,
            customTextFields: {
              [DESIGN_SPEC_FIELD_TITLE]: String(q.spec || `${q.shape} ${q.size}`).slice(0, 500),
            },
          },
        },
        quantity: 1,
      },
    ];

    const pushAddon = (productId, quantity = 1) => {
      const qty = Math.max(0, Math.floor(Number(quantity) || 0));
      if (!productId || qty <= 0) return;
      lineItems.push({
        catalogReference: {
          appId: WIX_STORES_APP_ID,
          catalogItemId: productId,
        },
        quantity: qty,
      });
    };

    const extraColors = Number(q.extraColors || 0);
    if (extraColors > 0) {
      pushAddon(ADDON_PRODUCT_IDS.extraColor, extraColors);
    }

    if (q.flower === 'double') {
      pushAddon(ADDON_PRODUCT_IDS.flowerDouble, 1);
    } else if (q.flower === 'single') {
      pushAddon(ADDON_PRODUCT_IDS.flowerSingle, 1);
    }

    if (q.bow === '1') {
      pushAddon(ADDON_PRODUCT_IDS.bow, 1);
    }

    const alphaQty = Number(q.alphaQty || 0);
    if (alphaQty > 0) {
      pushAddon(ADDON_PRODUCT_IDS.alphabetLetter, alphaQty);
    }

    if (q.caramel === '1') {
      pushAddon(ADDON_PRODUCT_IDS.caramel, 1);
    }

    if (q.ganache === '1') {
      pushAddon(ADDON_PRODUCT_IDS.ganache, 1);
    }

    await currentCart.addToCurrentCart({ lineItems });

    if (q.rid) {
      session.setItem('twentynine_last_rid', q.rid);
    }

    setStatus(msg.done);
    wixLocationFrontend.to(WIX_CART_PAGE_PATH);
  } catch (err) {
    console.error('Twenty Nine cart handoff failed:', err);
    setStatus(`${msg.error} (${err?.message || 'Error'})`);
  }
});
