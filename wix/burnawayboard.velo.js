/**
 * Twenty Nine Cake Studio — Embedded Draw Board Wix Page (/burnawayboard)
 *
 * Bridges the embedded Draw Board iframe (`https://studio.twentyninecake.com`)
 * with Wix Backend `addCustomCakeToCart` and the native Wix Side Cart over
 * the version-2 `postMessage` protocol.
 *
 * SETUP IN WIX STUDIO / CLASSIC WIX EDITOR:
 * 1. Create or open the `/burnawayboard` page on `https://www.twentyninecake.com`.
 * 2. Add an HTML Embed / HTML Iframe element (`Embed a Site`) on the page and
 *    set its Wix element ID to `html1` (or update `HTML_EMBED_ID` below).
 * 3. Set the iframe Website Address (src) to:
 *      https://studio.twentyninecake.com
 * 4. Configure the iframe permissions / attributes in Wix (or custom embed wrapper)
 *    to include:
 *      allow="web-share; clipboard-write"
 *    Recommended sizing: 100% width, min-height 860px on desktop / full viewport on mobile.
 * 5. Ensure backend files are synced and published:
 *    - `backend/customCakeDb.web.js`
 *    - `backend/events.js`
 *    - `backend/customCakeCart.web.js` (with your `CUSTOM_CATALOG_APP_ID` UUID)
 *    - `Service Plugins -> ecom-catalog -> custom-burnaway-cake`
 * 6. Paste this entire file into the `/burnawayboard` page code and Publish.
 */

import wixLocationFrontend from 'wix-location-frontend';
import wixEcomFrontend from 'wix-ecom-frontend';
import wixWindowFrontend from 'wix-window-frontend';
import { session } from 'wix-storage-frontend';
import { addCustomCakeToCart, checkOrderRefInCart } from 'backend/customCakeCart.web';

const HTML_EMBED_ID = '#html1';
const WIX_CART_PAGE_PATH = '/cart-page';
const ALLOWED_STUDIO_ORIGINS = new Set(['https://studio.twentyninecake.com']);

const ORDER_REF_REGEX = /^BA-[A-Z0-9-]{4,36}$/i;
const SESSION_LAST_RID_KEY = 'twentynine_last_rid';
const SESSION_ADDED_RIDS_KEY = 'twentynine_added_rids';
const SESSION_PENDING_RID_KEY = 'twentynine_pending_rid';
const MAX_ADDED_RIDS = 20;
const PENDING_TTL_MS = 30 * 1000;

const inFlightOrderRefs = new Set();

function isAllowedStudioOrigin(rawOrigin) {
  if (!rawOrigin) return false;
  const normalized = String(rawOrigin).trim().replace(/\/+$/, '').toLowerCase();
  return ALLOWED_STUDIO_ORIGINS.has(normalized);
}

function sanitizeOrderRef(raw) {
  const trimmed = String(raw || '').trim();
  if (!ORDER_REF_REGEX.test(trimmed)) return null;
  return trimmed.toUpperCase();
}

function isAddCartSuccessResponse(result) {
  if (!result || typeof result !== 'object') return false;
  if (result.ok === true) return true;
  if (result.ok === false) return false;
  // Backwards-compatible check for legacy backend returning raw `{ cart }` / `{ lineItems }`
  return Boolean(result.cart || Array.isArray(result.lineItems));
}

function toFriendlyCartError(err) {
  const raw = String(err?.message || '').trim();
  if (
    !raw ||
    raw.length > 140 ||
    /unable to handle the request|site administrator|monitoring logs|WDE\d{3,5}|ecom-catalog|CUSTOM_CATALOG_APP_ID/i.test(
      raw
    )
  ) {
    return 'Could not confirm adding to cart. Please check your cart or try again.';
  }
  return raw;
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
    // Ignore storage errors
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

function postToStudio(payload) {
  try {
    const embed = $w(HTML_EMBED_ID);
    if (embed && typeof embed.postMessage === 'function') {
      embed.postMessage(payload);
    }
  } catch (err) {
    console.warn('[burnawayboard] Failed to postMessage to iframe:', err);
  }
}

async function refreshAndOpenCart() {
  try {
    if (typeof wixEcomFrontend.refreshCart === 'function') {
      await wixEcomFrontend.refreshCart();
    }
  } catch (refreshErr) {
    console.warn('[burnawayboard] wixEcomFrontend.refreshCart warning:', refreshErr);
  }

  const isMobile = wixWindowFrontend?.formFactor === 'Mobile';

  if (isMobile) {
    try {
      if (typeof wixEcomFrontend.navigateToCartPage === 'function') {
        await wixEcomFrontend.navigateToCartPage();
        return;
      }
    } catch (navErr) {
      console.warn('[burnawayboard] mobile navigateToCartPage fallback:', navErr);
    }
  }

  try {
    if (typeof wixEcomFrontend.openSideCart === 'function') {
      await wixEcomFrontend.openSideCart();
      return;
    }
  } catch (sideCartErr) {
    console.warn('[burnawayboard] wixEcomFrontend.openSideCart fallback:', sideCartErr);
  }

  try {
    if (typeof wixEcomFrontend.navigateToCartPage === 'function') {
      await wixEcomFrontend.navigateToCartPage();
      return;
    }
  } catch (navErr) {
    console.warn('[burnawayboard] wixEcomFrontend.navigateToCartPage fallback:', navErr);
  }

  wixLocationFrontend.to(WIX_CART_PAGE_PATH);
}

$w.onReady(() => {
  const query = wixLocationFrontend.query || {};
  const sharedDesignParam =
    typeof query.d === 'string' && query.d.trim().length > 0 && query.d.trim().length <= 8192
      ? query.d.trim()
      : '';

  const announceReady = () => {
    postToStudio({ type: 'TWENTYNINE_WIX_BRIDGE_READY', version: 2 });
    if (sharedDesignParam) {
      postToStudio({ type: 'TWENTYNINE_LOAD_SHARED_DESIGN', d: sharedDesignParam });
    }
  };

  try {
    $w(HTML_EMBED_ID).onMessage(async (event) => {
      if (!isAllowedStudioOrigin(event?.origin)) {
        return;
      }

      const data = event?.data;
      if (!data || typeof data !== 'object') {
        return;
      }

      if (data.type === 'TWENTYNINE_BOARD_READY') {
        announceReady();
        return;
      }

      if (data.type !== 'TWENTYNINE_ADD_CUSTOM_CAKE') {
        return;
      }

      const requestId = String(data.requestId || '').trim().slice(0, 80);
      const spec = data.spec;
      const orderRef = sanitizeOrderRef(data.orderRef || spec?.orderRef);

      // 1. Validate spec and orderRef
      if (!spec || typeof spec !== 'object' || !spec.shape || !spec.size || !orderRef) {
        postToStudio({
          type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
          requestId,
          orderRef: orderRef || '',
          ok: false,
          error: 'Invalid custom cake specification or order reference.',
        });
        return;
      }

      // 2. Immediately acknowledge receipt so iframe suppresses fallback redirect
      postToStudio({
        type: 'TWENTYNINE_ADD_CUSTOM_CAKE_ACK',
        requestId,
        orderRef,
      });

      // 3. Deduplicate in-flight and already-added orderRefs
      if (inFlightOrderRefs.has(orderRef)) {
        return;
      }

      if (hasAddedOrderRef(orderRef)) {
        await refreshAndOpenCart();
        postToStudio({
          type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
          requestId,
          orderRef,
          ok: true,
          duplicate: true,
        });
        return;
      }

      if (hasFreshSessionPending(orderRef)) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        if (hasAddedOrderRef(orderRef)) {
          await refreshAndOpenCart();
          postToStudio({
            type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
            requestId,
            orderRef,
            ok: true,
            duplicate: true,
          });
          return;
        }
      }

      markPendingOrderRef(orderRef);

      try {
        // 4. Add custom cake via Wix Backend (server-side idempotency + CMS sync)
        const resolvedLang = String(data.lang || spec.lang || 'en');
        const result = await addCustomCakeToCart({
          ...spec,
          orderRef,
          lang: resolvedLang,
        });

        if (!isAddCartSuccessResponse(result)) {
          const verifiedInCart = await isOrderRefAlreadyInCart(orderRef);
          if (!verifiedInCart) {
            throw new Error(result?.error || 'Could not confirm adding to cart.');
          }
        }

        recordAddedOrderRef(orderRef);
        clearPendingOrderRef(orderRef);

        // 5. Refresh and open native Wix Side Cart (or Cart Page on mobile / fallback)
        await refreshAndOpenCart();

        // 6. Confirm success back to Draw Board iframe
        postToStudio({
          type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
          requestId,
          orderRef,
          ok: true,
          duplicate: Boolean(result?.duplicate),
        });
      } catch (err) {
        clearPendingOrderRef(orderRef);

        // Verify cart state before reporting a failure so shoppers never see a false error
        if (await isOrderRefAlreadyInCart(orderRef)) {
          recordAddedOrderRef(orderRef);
          await refreshAndOpenCart();
          postToStudio({
            type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
            requestId,
            orderRef,
            ok: true,
            duplicate: true,
          });
          return;
        }

        console.error('[burnawayboard] addCustomCakeToCart failed:', err);
        postToStudio({
          type: 'TWENTYNINE_ADD_CUSTOM_CAKE_RESULT',
          requestId,
          orderRef,
          ok: false,
          error: toFriendlyCartError(err),
        });
      }
    });
  } catch (err) {
    console.error(`[burnawayboard] Failed to attach onMessage to ${HTML_EMBED_ID}:`, err);
  }

  announceReady();
});
