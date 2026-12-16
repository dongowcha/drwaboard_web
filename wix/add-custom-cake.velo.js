/**
 * Twenty Nine Cake Studio — Wix Cart Handoff Page (/add-custom-cake)
 *
 * Adds the custom cake as ONE SOLE ITEM into the native Wix Cart via the
 * `ecom-catalog` Service Plugin (no Wix Stores products or add-on items needed).
 *
 * SETUP IN WIX STUDIO / CLASSIC WIX EDITOR:
 * 1. In Wix Studio -> Code -> Service Plugins -> eCommerce Catalog, create a
 *    plugin named `custom-burnaway-cake` and paste:
 *    - wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js
 *    - wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake-config.js
 * 2. Create `/src/backend/customCakeDb.web.js` from `wix/backend/customCakeDb.web.js`
 *    and `/src/backend/events.js` from `wix/backend/events.js`.
 * 3. Create `/src/backend/customCakeCart.web.js` from `wix/backend/customCakeCart.web.js`
 *    and paste your Service Plugin's App ID into `CUSTOM_CATALOG_APP_ID`.
 * 4. Create a blank page at `/add-custom-cake` (hidden from main nav & SEO),
 *    add a Text element with ID `statusText` (plus optional `#retryBtn` and
 *    `#backBtn` buttons hidden on load for error recovery), and paste this file
 *    into its page code.
 * 5. Publish your Wix site.
 */

import wixLocationFrontend from 'wix-location-frontend';
import { session } from 'wix-storage-frontend';
import wixEcomFrontend from 'wix-ecom-frontend';
import { addCustomCakeToCart, checkOrderRefInCart } from 'backend/customCakeCart.web';

const DRAWBOARD_URL = 'https://www.twentyninecake.com/burnawayboard';
const WIX_CART_PAGE_PATH = '/cart-page';

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;
const SESSION_LAST_RID_KEY = 'twentynine_last_rid';
const SESSION_ADDED_RIDS_KEY = 'twentynine_added_rids';
const SESSION_PENDING_RID_KEY = 'twentynine_pending_rid';
const MAX_ADDED_RIDS = 20;
const PENDING_TTL_MS = 30 * 1000;

const inFlightOrderRefs = new Set();

const STATUS_MESSAGES = {
  en: {
    adding: 'Adding your custom Burn Away Cake to your cart…',
    done: 'Added! Opening your cart…',
    empty: 'No custom cake found. Redirecting to the Cake Draw Board…',
    error:
      'We could not confirm adding your custom cake automatically. Please check your cart first (it may already be added) or try again.',
  },
  'zh-HK': {
    adding: '正在將你的客製燃燒蛋糕加入購物車…',
    done: '已加入購物車！正在前往結帳…',
    empty: '未找到客製蛋糕資料，正在返回繪圖板…',
    error: '未能自動確認加入狀態，你的客製蛋糕可能已經在購物車內，請先查看購物車或重試。',
  },
  'zh-CN': {
    adding: '正在将你的定制燃烧蛋糕加入购物车…',
    done: '已加入购物车！正在前往结账…',
    empty: '未找到定制蛋糕信息，正在返回绘图板…',
    error: '未能自动确认加入状态，你的定制蛋糕可能已经在购物车内，请先查看购物车或重试。',
  },
};

function isAddCartSuccessResponse(result) {
  if (!result || typeof result !== 'object') return false;
  if (result.ok === true) return true;
  if (result.ok === false) return false;
  return Boolean(result.cart || Array.isArray(result.lineItems));
}

async function isOrderRefAlreadyInCart(orderRef) {
  if (typeof checkOrderRefInCart !== 'function' || !orderRef) return false;
  try {
    const res = await checkOrderRefInCart(orderRef);
    return Boolean(res?.inCart);
  } catch {
    return false;
  }
}

function setStatus(text) {
  try {
    if ($w('#statusText')) {
      $w('#statusText').text = text;
    }
  } catch {
    // Ignore if element is missing
  }
}

function toggleElement(selector, visible) {
  try {
    const el = $w(selector);
    if (!el) return;
    if (visible && typeof el.show === 'function') {
      el.show();
    } else if (!visible && typeof el.hide === 'function') {
      el.hide();
    }
  } catch {
    // Optional recovery element not present on page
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

function sanitizeOrderRef(raw) {
  const trimmed = String(raw || '').trim();
  if (!ORDER_REF_REGEX.test(trimmed)) return null;
  return trimmed.toUpperCase();
}

function getAddedOrderRefs() {
  try {
    const raw = session.getItem(SESSION_ADDED_RIDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function hasAddedOrderRef(orderRef) {
  try {
    if (session.getItem(SESSION_LAST_RID_KEY) === orderRef) return true;
  } catch {
    // Ignore storage errors
  }
  return getAddedOrderRefs().includes(orderRef);
}

function recordAddedOrderRef(orderRef) {
  try {
    session.setItem(SESSION_LAST_RID_KEY, orderRef);
    const updated = [...getAddedOrderRefs().filter((item) => item !== orderRef), orderRef].slice(
      -MAX_ADDED_RIDS
    );
    session.setItem(SESSION_ADDED_RIDS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function hasFreshSessionPending(orderRef) {
  try {
    const raw = session.getItem(SESSION_PENDING_RID_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.rid !== orderRef) return false;
    const age = Date.now() - Number(parsed.ts);
    return Number.isFinite(age) && age >= 0 && age < PENDING_TTL_MS;
  } catch {
    return false;
  }
}

function markPendingOrderRef(orderRef) {
  inFlightOrderRefs.add(orderRef);
  try {
    session.setItem(
      SESSION_PENDING_RID_KEY,
      JSON.stringify({ rid: orderRef, ts: Date.now() })
    );
  } catch {
    // Ignore storage errors
  }
}

function clearPendingOrderRef(orderRef) {
  inFlightOrderRefs.delete(orderRef);
  try {
    const raw = session.getItem(SESSION_PENDING_RID_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.rid === orderRef) {
      session.removeItem(SESSION_PENDING_RID_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

async function openWixCartPage() {
  try {
    if (typeof wixEcomFrontend.refreshCart === 'function') {
      await wixEcomFrontend.refreshCart();
    }
  } catch (refreshErr) {
    console.warn('wixEcomFrontend.refreshCart warning:', refreshErr);
  }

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

  toggleElement('#cartBtn', false);
  toggleElement('#retryBtn', false);
  toggleElement('#backBtn', false);

  const shape = safeDecodeParam(q.shape);
  const size = safeDecodeParam(q.size);

  if (!shape || !size) {
    setStatus(msg.empty);
    wixLocationFrontend.to(DRAWBOARD_URL);
    return;
  }

  const orderRef =
    sanitizeOrderRef(safeDecodeParam(q.rid)) ||
    `BA-${Date.now().toString(36).toUpperCase()}-HND0`;

  let recoveryWired = false;

  const wireRecoveryActions = () => {
    if (recoveryWired) return;
    recoveryWired = true;

    try {
      const cartBtn = $w('#cartBtn');
      if (cartBtn && typeof cartBtn.onClick === 'function') {
        cartBtn.onClick(() => {
          openWixCartPage();
        });
      }
    } catch {
      // Optional #cartBtn not present
    }

    try {
      const retryBtn = $w('#retryBtn');
      if (retryBtn && typeof retryBtn.onClick === 'function') {
        retryBtn.onClick(() => {
          runAddToCart();
        });
      }
    } catch {
      // Optional #retryBtn not present
    }

    try {
      const backBtn = $w('#backBtn');
      if (backBtn && typeof backBtn.onClick === 'function') {
        backBtn.onClick(() => {
          wixLocationFrontend.to(DRAWBOARD_URL);
        });
      }
    } catch {
      // Optional #backBtn not present
    }
  };

  const runAddToCart = async () => {
    if (inFlightOrderRefs.has(orderRef)) {
      return;
    }

    toggleElement('#cartBtn', false);
    toggleElement('#retryBtn', false);
    toggleElement('#backBtn', false);

    // Guard against duplicate add if shopper refreshes or clicks Back
    if (hasAddedOrderRef(orderRef)) {
      setStatus(msg.done);
      await openWixCartPage();
      return;
    }

    setStatus(msg.adding);

    // If a sibling refresh occurred within the last 30s while in flight, yield briefly
    // so the earlier request can finish before server-side idempotency checks the cart.
    if (hasFreshSessionPending(orderRef)) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      if (hasAddedOrderRef(orderRef)) {
        setStatus(msg.done);
        await openWixCartPage();
        return;
      }
    }

    // Set both in-memory and session pending markers BEFORE awaiting backend call
    markPendingOrderRef(orderRef);

    try {
      const result = await addCustomCakeToCart({
        orderRef,
        shape,
        size,
        extraColors: q.extraColors || '0',
        flower: q.flower || '',
        bow: q.bow === '1',
        alphaQty: q.alphaQty || '0',
        caramel: q.caramel === '1',
        ganache: q.ganache === '1',
        flavourId: q.flavour || '',
        extras: q.extras || '',
        lang: q.lang || 'en',
      });

      if (!isAddCartSuccessResponse(result)) {
        const verifiedInCart = await isOrderRefAlreadyInCart(orderRef);
        if (!verifiedInCart) {
          throw new Error('Could not confirm adding custom cake to cart.');
        }
      }

      recordAddedOrderRef(orderRef);
      clearPendingOrderRef(orderRef);

      setStatus(msg.done);
      await openWixCartPage();
    } catch (err) {
      clearPendingOrderRef(orderRef);

      // Verify cart state before showing any error — if the item IS in the cart, proceed cleanly
      if (await isOrderRefAlreadyInCart(orderRef)) {
        recordAddedOrderRef(orderRef);
        setStatus(msg.done);
        await openWixCartPage();
        return;
      }

      console.error('Twenty Nine sole-item cart handoff failed:', err);
      setStatus(msg.error);
      wireRecoveryActions();
      toggleElement('#cartBtn', true);
      toggleElement('#retryBtn', true);
      toggleElement('#backBtn', true);
    }
  };

  await runAddToCart();
});