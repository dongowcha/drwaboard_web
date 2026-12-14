# Twenty Nine Cake Studio — Launch & Wix Migration Runbook

**Owner:** Launch & Wix Migration Operations  
**Scope:** Production launch of the interactive Burn Away Cake Draw Board (`https://studio.twentyninecake.com`) integrated with the Classic Wix Editor / Wix Studio store (`https://www.twentyninecake.com`) via the embedded `/burnawayboard` page, the `/add-custom-cake` handoff page, the Wix eCommerce Catalog Service Plugin (`ecom-catalog`), and the `CustomCakeDesigns` CMS sync pipeline.  
**Baseline Codebase:** `dongowcha/drwaboard_web` (`main`)  
**Status:** Release-Hardened (Ready for Wix File Sync → `CustomCakeDesigns` CMS Setup → Publish #1 → `appId` Wiring → Publish #2 → E2E QA Sign-off)

---

## 1. Executive Summary & Architecture Overview

Twenty Nine Cake Studio operates with a clean, dual-entry architecture that supports **both** embedded Wix shopping and direct paid-ad / social-link landings without duplicating cart items:

1. **Interactive Draw Board (`https://studio.twentyninecake.com`)**: Vite + React 18 + Tailwind SPA hosted on Vercel (`drwaboard-web-1ykg`). Shoppers design their Burn Away Cake in EN / 繁體中文 / 简体中文, preview the burn reveal, share a 4:5 preview card / `?d=` link, and click **Add to Cart**.
2. **Primary Embedded Wix Page (`https://www.twentyninecake.com/burnawayboard` — `wix/burnawayboard.velo.js`)**:
   - **Important Route Note:** `https://www.twentyninecake.com/burnaway` returns **HTTP 404**. The active live Wix page is **`/burnawayboard`**, which embeds `https://studio.twentyninecake.com` inside an HTML iframe element (`#html1` / DOM `comp-mwge0xnt`) configured with `allow="web-share; clipboard-write"`.
   - Uses a version-2 `postMessage` bridge (`TWENTYNINE_WIX_BRIDGE_READY`, `TWENTYNINE_BOARD_READY`, `TWENTYNINE_LOAD_SHARED_DESIGN`, `TWENTYNINE_ADD_CUSTOM_CAKE`, `TWENTYNINE_ADD_CUSTOM_CAKE_ACK`, `TWENTYNINE_ADD_CUSTOM_CAKE_RESULT`).
   - Immediately sends `TWENTYNINE_ADD_CUSTOM_CAKE_ACK` to suppress client fallback redirects, deduplicates in-flight and session `orderRef`s, calls `addCustomCakeToCart`, and opens the native **Wix Side Cart** (`wixEcomFrontend.openSideCart()`) in place.
3. **Standalone / Fallback Cart Handoff (`https://www.twentyninecake.com/add-custom-cake` — `wix/add-custom-cake.velo.js`)**:
   - Used when shoppers visit `https://studio.twentyninecake.com` directly (e.g. from Instagram/WhatsApp links or Meta/Google ads) or if the parent bridge does not respond.
   - Guarded by in-memory `inFlightOrderRefs`, pre-await `twentynine_pending_rid` (30s TTL), bounded `twentynine_added_rids` (last 20), and optional `#retryBtn` / `#backBtn` recovery elements pointing back to `/burnawayboard`.
4. **Server-Side Cart Idempotency & Sole-Item Pricing (`wix/backend/customCakeCart.web.js` + `custom-burnaway-cake.js`)**:
   - `addCustomCakeToCart` accepts both flat query params and nested `spec` payloads, checks `currentCart.getCurrentCart()` via `findExistingOrderRefItem(cart, orderRef)` before calling `addToCurrentCart`, and returns `{ ok: true, duplicate: true, orderRef, cart }` if that `orderRef` is already in the cart.
   - The `ecom-catalog` Service Plugin (`custom-burnaway-cake`) **recomputes the HKD total server-side** and inserts **ONE sole dynamically-priced physical line item** (`Order Ref: BA-...`).
5. **Wix CMS Design Sync & Order Lifecycle (`wix/backend/customCakeDb.web.js` + `wix/backend/events.js`)**:
   - `saveCustomCakeDesignSafe` persists structured design specs (flavour, piping style, zone colours, top/reveal metadata without raw base64 photos, add-ons, localized summary) into the **`CustomCakeDesigns`** Wix CMS collection (`IN_CART`) in a non-blocking `try/catch` block.
   - `events.js` (`wixEcomOrders_onOrderApproved`, `wixEcomOrders_onOrderPaid`, `wixEcomOrders_onOrderCanceled`) reconciles paid Wix orders back to `CustomCakeDesigns` (`PAID` / `CANCELLED`, buyer contact, order number, and paid HKD total).

```text
Entry A (Embedded): [www.twentyninecake.com/burnawayboard] (#html1 allow="web-share; clipboard-write")
        │  postMessage v2: TWENTYNINE_WIX_BRIDGE_READY <-> TWENTYNINE_BOARD_READY
        │  ?d= shared design forwarded via TWENTYNINE_LOAD_SHARED_DESIGN
        │  TWENTYNINE_ADD_CUSTOM_CAKE (single orderRef) -> immediate ACK (suppresses fallback)
        ▼
Entry B (Standalone): [studio.twentyninecake.com] ──redirect──▶ [/add-custom-cake?v=2&rid=BA-...&...]
                                                                  (inFlightOrderRefs + twentynine_pending_rid 30s TTL)
        │
        ▼ (Both entries converge on backend)
[Backend: customCakeCart.web.js] -> normalizeCartInput()
        ├── currentCart.getCurrentCart() -> findExistingOrderRefItem() -> { ok: true, duplicate: true }
        └── currentCart.addToCurrentCart({ catalogItemId: orderRef, options })
                │
                ├──▶ [SPI: ecom-catalog/custom-burnaway-cake] (computeVerifiedTotal HKD, Order Ref + optional Summary)
                └──▶ [CMS: customCakeDb.web.js -> CustomCakeDesigns] (non-blocking IN_CART upsert)
                        ▲
[Wix Checkout & Payment] ──▶ [Backend: events.js] (onOrderApproved / onOrderPaid / onOrderCanceled -> PAID / CANCELLED)
```

---

## 2. Full Code & Pricing Parity Audit

Audited files:
- **Frontend:** `src/utils/wixHandoff.js`, `src/utils/security.js`, `src/utils/shareHelpers.js`, `src/constants/cakeOptions.js`, `src/utils/colorAndFormat.js`, `src/BurnAwayBoard.jsx`, `src/components/StepsAccordion.jsx`, `src/components/SwatchSidebar.jsx`, `src/components/AddonsSection.jsx` (legacy unused)
- **Wix Pages:** `wix/burnawayboard.velo.js`, `wix/add-custom-cake.velo.js`
- **Wix Backend & SPI:** `wix/backend/customCakeCart.web.js`, `wix/backend/customCakeDb.web.js`, `wix/backend/events.js`, `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js`, `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake-config.js`

### 2.1 Base Prices Parity (100% Aligned)

| Shape | Size (`id`) | Servings | Frontend (`src/constants/cakeOptions.js`) | Wix SPI (`custom-burnaway-cake.js`) | Match |
|---|---|---|---|---|---|
| `round` | `4"` | serves 1–3 | `HK$518` | `518` | Exact |
| `round` | `5"` | serves 4–8 | `HK$628` | `628` | Exact |
| `round` | `6"` | serves 8–12 | `HK$738` | `738` | Exact |
| `round` | `8"` | serves 12–20 | `HK$1,228` | `1228` | Exact |
| `heart` | `6"` | serves 6–10 | `HK$698` | `698` | Exact |
| `heart` | `8"` | serves 10–14 | `HK$938` | `938` | Exact |

### 2.2 Add-On Prices Parity (100% Aligned for Active UI Add-Ons)

| Add-On | Frontend Logic (`cakeOptions.js` / `colorAndFormat.js`) | Wix SPI (`custom-burnaway-cake.js`) | Match |
|---|---|---|---|
| Extra Buttercream Colour (Multi-Color) | `STYLE_A_EXTRA_COLOR_PRICE = 20` per extra non-white zone colour (`Math.max(0, tintedColors.length - 1)` in Style A Multi & Heart Multi; 6 total zones → max `5` extra) | `EXTRA_COLOR_PRICE = 20`, clamped `0..10` | Exact |
| Fresh Flowers — Single Color | `FLOWER_SINGLE_PRICE = 60` (`+HK$60`) | `FLOWER_SINGLE_PRICE = 60` | Exact |
| Fresh Flowers — Double Color | `FLOWER_DOUBLE_PRICE = 90` (`+HK$90`) | `FLOWER_DOUBLE_PRICE = 90` | Exact |
| Satin Ribbon Bow | `+40` (`colorAndFormat.js:366`) | `BOW_PRICE = 40` | Exact |
| Fondant Alphabet Letters | `letterCount * 12` (`colorAndFormat.js:387`), whitespace stripped via `.replace(/\s+/g, '')`, UI `maxLength={24}` (`SwatchSidebar.jsx:477`) | `ALPHABET_LETTER_PRICE = 12`, `alphaQty` clamped `0..24` | Exact |
| Salty Caramel Sauce | `+20` (`colorAndFormat.js:402`) | `CARAMEL_PRICE = 20` | Exact |
| Chocolate Ganache | `+20` (`colorAndFormat.js:407`) | `GANACHE_PRICE = 20` | Exact |
| *Fondant Plaque (Legacy Inactive)* | `+50` still exists in `calculateCakePricing()` (`colorAndFormat.js:371-382`) and unused `AddonsSection.jsx`, but `plaque` defaults `false` and has no toggle in `StepsAccordion.jsx` / `SwatchSidebar.jsx` | **Not implemented** in `wixHandoff.js` or SPI | Latent mismatch — keep disabled (see §7, Finding #7) |

### 2.3 Query Parameter & v2 Bridge Contract Parity

| Field / Param | Emitted by `src/utils/wixHandoff.js` | Consumed by Wix Pages (`burnawayboard.velo.js` / `add-custom-cake.velo.js`) | Normalized by `customCakeCart.web.js` | Consumed by `custom-burnaway-cake.js` | Notes |
|---|---|---|---|---|---|
| `v` / `version` | `'2'` (URL) / `2` (bridge payload) | Version-2 handshake & ACK protocol | — | — | Ensures single `orderRef` across bridge & fallback URL. |
| `requestId` | `req-<ts36>-<6char>` | Echoed in `TWENTYNINE_ADD_CUSTOM_CAKE_ACK` & `RESULT` | — | — | Correlates async iframe responses. |
| `lang` | `'en' \| 'zh-HK' \| 'zh-CN'` | Localized status in `/add-custom-cake` | Forwarded to `CustomCakeDesigns.lang` | — | Cart item title remains English (`Custom Burn Away Cake (Round 6")`). |
| `rid` / `orderRef` | `BA-<ts36>-<6char>` (reused per `computeDesignFingerprint`) | Validated against `/^BA-[A-Z0-9-]{4,36}$/i`; deduped in-flight + session | `catalogItemId: orderRef`, `options.orderRef`, server `getCurrentCart()` dedupe | Sanitized `physicalProperties.sku`, `descriptionLines["Order Ref"]` | Identical across `payload.orderRef`, `payload.spec.orderRef`, and `handoffUrl` `rid`. |
| `shape` | `'round' \| 'heart'` | Validated required | `'heart' ? 'heart' : 'round'` | `normalizeShape()` | Exact match. |
| `size` | `'4"' \| '5"' \| '6"' \| '8"'` | `safeDecodeParam(q.size)` | `normalizeSize(shape, rawSize)` | `normalizeSize(shape, rawSize)` | Resilient to `%22` stripping & quote variations. |
| `extraColors` / `extraColorCount` | Set if `> 0` | Passed flat or in `spec` | Clamped int `0..10` | Clamped `0..10` × `20` | Accepts both flat & nested `spec` keys. |
| `flower` | `'single' \| 'double'` | Passed flat or in `spec.addons` | `'double' \| 'single' \| ''` | `90` / `60` / `0` | Accepts both flat string and `addons.flower` + `flowerColorMode`. |
| `bow` | `'1'` when enabled | Passed flat or in `spec.addons` | `'1' \| '0'` | `+40` | Exact match. |
| `alphaQty` / `alphabetLetters` | Set when `> 0` | Passed flat or in `spec.addons` | Clamped int `0..24` | Clamped `0..24` × `12` | Whitespace stripped on client before counting. |
| `caramel` | `'1'` when enabled | Passed flat or in `spec.addons` | `'1' \| '0'` | `+20` | Exact match. |
| `ganache` | `'1'` when enabled | Passed flat or in `spec.addons` | `'1' \| '0'` | `+20` | Exact match. |
| `summary` (optional) | `spec.summaryLines` / flavour metadata | Forwarded via `spec` | Short safe `options.summary` (`<= 120` chars) if present | Optional `descriptionLines["Summary"]` | Sanitized against control chars & `<`/`>`. |
| `total` | `String(spec.total)` | Ignored for pricing | Recomputed for CMS audit | Recomputed server-side (`computeVerifiedTotal`) | Anti-tampering: client cannot spoof cart price. |

### 2.4 Edge-Case & Idempotency Verification Summary

- **Design Fingerprinting & `orderRef` Reuse (`wixHandoff.js`)**: `computeDesignFingerprint(spec)` produces a deterministic canonical string over `shape`, `size`, `flavourId`, `pipingStyle`, `extraColorCount`, `addons`, and `summaryLines` (sorted keys/values). Retrying or double-tapping an unchanged design reuses the exact same `orderRef`, while changing any design option mints a fresh `orderRef`.
- **Pre-Await In-Flight + Session Deduplication (`burnawayboard.velo.js` & `add-custom-cake.velo.js`)**: Both Velo pages maintain an in-memory `inFlightOrderRefs` `Set`, write `twentynine_pending_rid` (with a 30-second timestamp TTL) **before** `await addCustomCakeToCart(...)`, and track the last 20 completed `orderRef`s in `twentynine_added_rids` (while preserving `twentynine_last_rid` compatibility).
- **Server-Side Cart Idempotency (`customCakeCart.web.js`)**: Calls `currentCart.getCurrentCart()` (ignoring empty-cart errors) and `findExistingOrderRefItem(cart, orderRef)` before calling `currentCart.addToCurrentCart(...)`. If already present, returns `{ ok: true, duplicate: true, orderRef, cart }` without creating a duplicate item.
- **No-Dead-End Recovery (`add-custom-cake.velo.js`)**: Optional `#retryBtn` and `#backBtn` elements are hidden on load and shown in the `catch` block if an error occurs, allowing instant retry or return to `https://www.twentyninecake.com/burnawayboard`.
- **Heart Sizes & Alphabet Whitespace**: Heart auto-resets `4"`/`5"` to `6"` (`HK$698`); `8"` is `HK$938`. Alphabet strips whitespace via `.replace(/\s+/g, '')` (`maxLength={24}`), matching SPI `0..24`.
- **Currency / HKD Formatting**: SPI returns integer string `price: String(verifiedTotal)`. Wix Store Currency **must be verified as HKD**.

---

## 3. Vercel Deployment & Domain / HTTPS Readiness

> **Environment Note:** Live DNS/HTTP/Vercel checks must be confirmed directly by the launch operator from an internet-connected terminal before Wix Publish #2.

### Known Verified Baseline
- **Vercel Project:** `drwaboard-web-1ykg` (`prj_VDV8031UOH3TdszqwJAU1HZ2vMCQ`)
- **Vercel Team:** `team_fxNsaAE4caiZPzRHT46FuASK`
- **Production Branch & Commit:** `dongowcha/drwaboard_web` → `main`
- **Custom Domain:** `https://studio.twentyninecake.com`
- **DNS (GoDaddy):** `CNAME studio -> a7c1559b54465603.vercel-dns-017.com.`
- **SPA Routing & Framing Headers (`vercel.json`):** Rewrites `/(.*)` → `/index.html`, and sets security headers including `Content-Security-Policy` `frame-ancestors 'self' https://www.twentyninecake.com https://twentyninecake.com https://*.wix.com https://*.wixsite.com https://*.wixstudio.com https://*.filesusr.com` so `/burnawayboard` embeds cleanly.

### Pre-Launch Vercel & HTTPS Verification Checklist (Run Before Wix Publish #2)

1. **Confirm Production Deployment Matches Latest Approved `main` Commit**:
   - In Vercel Dashboard → Project `drwaboard-web-1ykg` → **Deployments**, verify the **Production** deployment is **Ready**.
2. **Confirm Environment Variables Have No Stale Overrides**:
   - In Vercel Dashboard → **Settings → Environment Variables**, confirm `VITE_WIX_STORE_URL`, `VITE_WIX_CART_URL`, and `VITE_WIX_BURNAWAY_URL` are either **unset** (falling back cleanly to `https://www.twentyninecake.com`, `https://www.twentyninecake.com/add-custom-cake`, and `https://www.twentyninecake.com/burnawayboard`) or explicitly set to those exact production URLs.
3. **Verify DNS, TLS Certificate & HTTP 200**:
   ```powershell
   nslookup -type=CNAME studio.twentyninecake.com
   curl.exe -I https://studio.twentyninecake.com
   curl.exe -I http://studio.twentyninecake.com
   vercel ls drwaboard-web-1ykg --scope team_fxNsaAE4caiZPzRHT46FuASK
   ```
   **Pass Criteria:** `http://` redirects `308` to `https://studio.twentyninecake.com`; `https://` returns `HTTP/2 200` with valid TLS and CSP `frame-ancestors` header; page renders with 0 console errors.

---

## 4. Exact Wix Migration & Go-Live Checklist

Follow these steps **in exact order** in Classic Wix Editor / Wix Studio (`TwentyNineCake`):

### Phase A — Sync Wix Files, CMS Collection & Page Settings
- [ ] **A0. Sync All 6 Wix Code Files**:
  1. `Service Plugins → ecom-catalog → custom-burnaway-cake → custom-burnaway-cake.js` ← paste `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` (and ensure `custom-burnaway-cake-config.js` matches).
  2. `Backend → customCakeDb.web.js` ← paste `wix/backend/customCakeDb.web.js` *(idempotent `CustomCakeDesigns` CMS persistence & admin queries)*.
  3. `Backend → events.js` ← paste `wix/backend/events.js` *(`wixEcomOrders_onOrderApproved`, `wixEcomOrders_onOrderPaid`, `wixEcomOrders_onOrderCanceled`)*.
  4. `Backend → customCakeCart.web.js` ← paste `wix/backend/customCakeCart.web.js` *(server-side `getCurrentCart()` idempotency, nested/flat normalization, non-blocking `saveCustomCakeDesignSafe` sync, UUID guard)*.
  5. `/burnawayboard` page code ← paste `wix/burnawayboard.velo.js` *(v2 bridge handshake, strict origin validation, `?d=` forwarding, `ACK` suppression, side cart open)*.
  6. `/add-custom-cake` page code ← paste `wix/add-custom-cake.velo.js` *(fallback redirector with pre-await pending lock, bounded 20-item added history, `#retryBtn`/`#backBtn` recovery, `/burnawayboard` return URL)*.
- [ ] **A1. Create `CustomCakeDesigns` CMS Collection**:
  - Follow `docs/database-architecture.md` to create the `CustomCakeDesigns` collection in Wix Editor CMS with Admin-only permissions (backend uses `{ suppressAuth: true }`) and unique/indexed `orderRef`.
- [ ] **A2. Configure `/burnawayboard` Iframe & Route**:
  - Confirm the active Wix page slug is **`/burnawayboard`** (and optionally add a 301 redirect in **Wix SEO Tools → URL Redirect Manager** from `/burnaway` → `/burnawayboard` since `/burnaway` currently returns 404).
  - Verify the HTML Embed / Site element ID is **`html1`** (matching `HTML_EMBED_ID = '#html1'` in `wix/burnawayboard.velo.js`) and Website Address is `https://studio.twentyninecake.com`.
  - Ensure the iframe permissions / attributes include **`allow="web-share; clipboard-write"`** so mobile Web Share and Copy Link / Copy Summary work seamlessly inside the Wix embed.
- [ ] **A3. Verify Store Currency = HKD & Cart Page Slug (`/cart-page`)**:
  - Wix Dashboard → **Settings → Language & Region** → Currency = **HKD (HK$)**.
  - Confirm Cart Page exists in **Pages & Menu → Store Pages** (fallback path `/cart-page`).
- [ ] **A4. Verify `/add-custom-cake` Page Settings**:
  - Slug = `/add-custom-cake`, **Hidden from Site Menu** = ON, SEO indexing = OFF.
  - Canvas has `#statusText` (required) plus optional hidden-on-load `#retryBtn` ("Try Again") and `#backBtn` ("Back to Draw Board").
- [ ] **A5. Confirm Shipping / Local Pickup Rules**:
  - Wix Dashboard → **Settings → Shipping & Fulfillment** → HK delivery & studio pickup apply to `PHYSICAL` items without explicit weight.

### Phase B — Publish #1 & Capture `CUSTOM_CATALOG_APP_ID`
- [ ] **B1. Open Site Events Monitor**: **Wix Dashboard → Developer Tools → Logs → Site Events**.
- [ ] **B2. Execute Publish #1**: Click **Publish** in Wix Editor (`TwentyNineCake`) to register the `ecom-catalog` Service Plugin (`custom-burnaway-cake`).
- [ ] **B3. Grab the Plugin `appId` (36-char UUID)**:
  - Copy the 36-char UUID from Site Events / Logs for `custom-burnaway-cake`.
  - Record the UUID securely in the studio ops vault.

### Phase C — Wire `appId` & Execute Publish #2
- [ ] **C1. Paste `appId` into `Backend → customCakeCart.web.js`**:
  ```js
  const CUSTOM_CATALOG_APP_ID = '<PASTE_36_CHAR_UUID_HERE>';
  ```
  Verify 0 syntax errors in the Wix Code panel.
- [ ] **C2. Execute Publish #2**: Click **Publish** in Wix Editor (`TwentyNineCake`).

### Phase D — Live Smoke Test (Before Exposing Public Nav Link)
- [ ] **D1. Embedded `/burnawayboard` Smoke Test**: Visit `https://www.twentyninecake.com/burnawayboard` in incognito, design a cake, click **Add to Cart**.
  - **Expected:** Wix Side Cart opens in-place (no full-page redirect away from `/burnawayboard`), displaying **1 sole item** `Custom Burn Away Cake (...)`, `Order Ref: BA-...`, exact HKD total, and a new `IN_CART` record in `CustomCakeDesigns`.
- [ ] **D2. Direct `/add-custom-cake` Smoke Test**: Navigate to:
  ```text
  https://www.twentyninecake.com/add-custom-cake?v=2&lang=en&rid=BA-SMOKE-0001&shape=round&size=6%22&total=738
  ```
  - **Expected:** `#statusText` transitions cleanly → opens `/cart-page` showing **1 sole item** `Custom Burn Away Cake (Round 6")`, `Order Ref: BA-SMOKE-0001`, **HK$738.00**.
- [ ] **D3. Duplicate `rid` Guard Smoke Test**: Re-open the exact `BA-SMOKE-0001` URL or click **Add to Cart** twice in `/burnawayboard` without changing the design → verify quantity remains **1** (`duplicate: true`).
- [ ] **D4. Complete End-to-End QA Matrix (§5)** across desktop, mobile, and in-app browsers.

### Phase E — Public Navigation & Paid Traffic Go-Live
- [ ] **E1. Expose `/burnawayboard` in Primary Wix Navigation**:
  - Point the store's main navigation / hero CTA **"Design Burn Away Cake"** to **`https://www.twentyninecake.com/burnawayboard`** (now backed by `wix/burnawayboard.velo.js`).
  - Set up a 301 redirect from `/burnaway` → `/burnawayboard` in Wix SEO URL Redirect Manager to prevent any legacy `/burnaway` 404s.
  - For paid ads (Meta / Google) or direct WhatsApp links where standalone speed matters, `https://studio.twentyninecake.com` remains fully supported via `/add-custom-cake`.
- [ ] **E2. Verify Round-Trip Navigation**: Visit `https://www.twentyninecake.com` → click **Design Burn Away Cake** → `/burnawayboard` renders cleanly → top-left **Store** (`←`) button navigates back to `https://www.twentyninecake.com`.

---

## 5. End-to-End QA Test Matrix

Run every test case below before opening public traffic or launching paid ads (Meta / Google). Record Pass/Fail and screenshots for each row.

### 5.1 Environment & Browser Coverage

| Env ID | Device / Browser | Focus Areas |
|---|---|---|
| `ENV-1` | Desktop Chrome / Safari / Edge (macOS & Windows) | `/burnawayboard` iframe bridge + side cart, `/add-custom-cake` standalone redirect, header total, Wix Checkout |
| `ENV-2` | iOS Safari (iPhone, normal + Private Browsing) | Touch painting, `%22` size encoding, `sessionStorage` pending/added guards, **Browser Back bfcache test**, native Web Share inside `/burnawayboard`, Apple Pay |
| `ENV-3` | Android Chrome | Touch painting, `%22` size encoding, native share sheet PNG attachment, bfcache Back button behavior |
| `ENV-4` | Instagram In-App Browser (iOS & Android) | Full flow on both `/burnawayboard` and standalone `studio.twentyninecake.com` → `/add-custom-cake` → `/cart-page`; clipboard/download share fallback |
| `ENV-5` | WhatsApp In-App Browser (iOS & Android) | Tap shared `?d=` link into `/burnawayboard?d=...` and `studio.twentyninecake.com/?d=...`; verify design restores and `%22` is preserved |

### 5.2 Functional, Pricing, Idempotency & DB Test Cases

| Case ID | Scenario | Exact Configuration / Action | Expected Draw Board / Bridge Behavior | Expected Wix Cart & CMS Verification | Envs |
|---|---|---|---|---|---|
| `QA-01` | Base Round 4" (Min Price) | Round `4"`, Style A Single, no add-ons (`en`) | **HK$518** | 1 sole item: `Custom Burn Away Cake (Round 4")`, `Order Ref: BA-...`, **HK$518** | `ENV-1..5` |
| `QA-02` | Base Round 5" & 8" (Max Base) | Test Round `5"` (**HK$628**) and Round `8"` (**HK$1,228**) | **HK$628** / **HK$1,228** | Exact match — verifies `%22` size encoding does NOT fall back to `6"` (`HK$738`) | `ENV-1,2,4,5` |
| `QA-03` | Heart Shape Size Switch & Pricing | Select Round `4"`, switch to Heart (auto-resets to `6"` **HK$698**); then test Heart `8"` (**HK$938**) | **HK$698** / **HK$938** | `Custom Burn Away Cake (Heart 6")` **HK$698**; `Heart 8"` **HK$938** | `ENV-1,2` |
| `QA-04` | Multi-Color Extra Colours | Round `6"` (`738`), Style A Multi, paint 3 distinct non-white zones (`2` extra × `20` = `+40`) | **HK$778** | `extraColors=2` → **HK$778** | `ENV-1,3` |
| `QA-05` | Single vs Double Flowers | Heart `6"` (`698`) + Single Flower (`+60` = **HK$758**); toggle to Double Flower (`+90` = **HK$788**) | **HK$758** / **HK$788** | `flower=single` (**HK$758**) and `flower=double` (**HK$788**) | `ENV-1,2` |
| `QA-06` | Alphabet Whitespace Stripping | Round `6"` (`738`) + Alphabet `"  HAPPY   BDAY  "` (9 non-space chars × `12` = `+108`); also `"   "` | **HK$846** / **HK$738** | `alphaQty=9` → **HK$846**; `"   "` omits `alphaQty` → **HK$738** | `ENV-1,2` |
| `QA-07` | Full Kitchen-Sink Add-Ons | Round `8"` (`1228`) + Style A Multi 4 non-white colours (`+60`) + Double Flowers (`+90`) + Satin Bow (`+40`) + Alphabet `"TWENTY NINE"` (`+120`) + Caramel (`+20`) + Ganache (`+20`) | **HK$1,578** | **HK$1,578** in Wix Cart (1 sole item) | `ENV-1,2,4` |
| `QA-08` | Localization (`EN` / `繁體` / `简体`) | Switch Draw Board to `繁體` (`zh-HK`), click Add to Cart; repeat for `简体` (`zh-CN`) | Localized toasts & UI | `/add-custom-cake` displays localized `#statusText`; `CustomCakeDesigns.lang` records `zh-HK`/`zh-CN` | `ENV-1,2,4` |
| `QA-09` | Sole-Item Cart Checkout & DB Paid Sync | Empty Wix cart → add 1 custom cake → complete test order | Matches config | `CustomCakeDesigns` row transitions `IN_CART` → `PAID` with `wixOrderId`, `wixOrderNumber`, `paidAmountHkd`, `buyerEmail`, `buyerPhone` | `ENV-1,2,4` |
| `QA-10` | Mixed Cart (Standard + Custom) | Add Standard Cake on `twentyninecake.com` → add Round `6"` (`HK$738`) | **HK$738** custom | Wix Cart preserves BOTH items with accurate combined subtotal | `ENV-1,2,4` |
| `QA-11` | Two Different Custom Cakes in Cart | Add Round `6"` (`rid` #1), modify design (e.g. Heart `8"`, `rid` #2), click Add to Cart | New `orderRef` minted on design change | Cart shows **2 separate custom line items** with distinct `Order Ref` values; 2 rows in `CustomCakeDesigns` | `ENV-1,2` |
| `QA-12` | Embedded `/burnawayboard` Bridge & No-Double-Add Idempotency | On `/burnawayboard`, click **Add to Cart** (verify `ACK` suppresses fallback); close side cart and click **Add to Cart** again on unchanged design; also test rapid refresh on `/add-custom-cake` | Unchanged design reuses `orderRef` via `computeDesignFingerprint`; no 1500ms redirect race | Side Cart opens cleanly; second add returns `duplicate: true` via `getCurrentCart()` + session guards; quantity stays **1** | `ENV-1,2,3` |
| `QA-13` | Shared Design Link (`?d=`) via `/burnawayboard` | Open `https://www.twentyninecake.com/burnawayboard?d=<encoded>` and tampered `?d=bad` | `TWENTYNINE_LOAD_SHARED_DESIGN` restores valid design; tampered payload rejected safely | Re-adding restored design computes exact server HKD price | `ENV-1,2,5` |
| `QA-14` | Share Modal Permissions Inside Wix Iframe | Open Share modal inside `/burnawayboard` (`allow="web-share; clipboard-write"`) | Preview PNG renders; Copy Link / WhatsApp / IG / System Sheet work without SecurityError dead-end | Fallback download + copy toast succeeds if OS blocks native sheet | `ENV-2,3,4` |
| `QA-15` | Price Tampering Security Check | Manually open `/add-custom-cake?v=2&lang=en&rid=BA-SEC-01&shape=round&size=8%22&total=1` | Client tampered `total=1` | Wix Cart ignores `total=1` and charges verified **HK$1,228** | `ENV-1` |
| `QA-16` | Error Recovery & Missing Params Redirect | 1) Open `/add-custom-cake` with no params<br>2) Temporarily simulate backend error on `/add-custom-cake` | Missing params redirects to `/burnawayboard`; error reveals `#retryBtn` & `#backBtn` | `#backBtn` returns cleanly to `https://www.twentyninecake.com/burnawayboard` | `ENV-1,2` |
| `QA-17` | `/burnaway` 404 Check | Visit `https://www.twentyninecake.com/burnaway` | — | Redirects `301` to `/burnawayboard` (once redirect configured) instead of 404 | `ENV-1` |

---

## 6. `CustomCakeDesigns` CMS & Order-System Sync Guide (`rid` / `Order Ref`)

### 6.1 How `rid` (`Order Ref`) Flows End-to-End

1. **Deterministic Generation & Reuse (`src/utils/wixHandoff.js`)**:
   - Format: `BA-<ts36>-<6-char-random>` (e.g., `BA-M5K9X2P-7F3Q9A`), validated by `/^BA-[A-Z0-9-]{4,36}$/i`.
   - `BurnAwayBoard.jsx` pairs `orderRef` with `computeDesignFingerprint(spec)` so retries or double-taps on the exact same cake reuse the same `orderRef`, while editing the cake issues a new `orderRef`.
2. **Wix Bridge / Handoff (`wix/burnawayboard.velo.js` & `wix/add-custom-cake.velo.js`)**:
   - Enforces single `orderRef` across `payload.orderRef`, `payload.spec.orderRef`, and `handoffUrl` `rid`.
   - Guards concurrent requests with `inFlightOrderRefs` + `twentynine_pending_rid` (30s TTL) + bounded `twentynine_added_rids` (last 20).
3. **Wix Cart & Idempotency (`wix/backend/customCakeCart.web.js`)**:
   - Checks `currentCart.getCurrentCart()` for an existing item matching `orderRef` (`catalogItemId` or `options.orderRef`) before adding.
   - Calls `saveCustomCakeDesignSafe(orderRef, designPayload)` (non-blocking `try/catch`) to upsert the full structured cake specification into **`CustomCakeDesigns`** with `status = 'IN_CART'`.
4. **Wix eCommerce SPI (`wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js`)**:
   - Sanitizes `orderRef` and renders `Order Ref: BA-...` (plus optional sanitized `Summary` line if supplied) in `descriptionLines`, and sets `physicalProperties.sku` + `quantityAvailable: 1`.
5. **Order Lifecycle Reconciliation (`wix/backend/events.js`)**:
   - `wixEcomOrders_onOrderApproved`: marks `CustomCakeDesigns` as `PAID` (if `paymentStatus === 'PAID'`) or `IN_CART`.
   - `wixEcomOrders_onOrderPaid`: marks `CustomCakeDesigns` as `PAID` and records `wixOrderId`, `wixOrderNumber`, `paidAmountHkd`, `paidCurrency`, `buyerEmail`, `buyerPhone`, and `paidAt`.
   - `wixEcomOrders_onOrderCanceled`: marks unpaid/pending designs as `CANCELLED` (while protecting already-completed production rows per `customCakeDb.web.js` rules).

### 6.2 Design Spec Storage & Photo Handling (See `docs/database-architecture.md`)

- Full structured design specs (`flavour`, `pipingStyle`, `zonesJson`, `topDesignJson`, `revealDesignJson`, `addonsJson`, `summaryText`, `totalHkd`) are persisted in the Wix CMS **`CustomCakeDesigns`** collection and readable via Admin-only web methods (`getDesignByOrderRef`, `listRecentDesigns`) in `wix/backend/customCakeDb.web.js`.
- **Important Photo Constraint:** Multi-MB base64 `topImage` / `revealImage` data URLs are deliberately **not** stored in Wix Data text fields (which cap items at ~500 KB). `CustomCakeDesigns` stores `{ hasPhoto: true, fileName }` metadata; customers upload/confirm high-res edible photos via WhatsApp/Order Ref or a future Phase 2 Wix Media Manager pre-signed upload endpoint (documented in `docs/database-architecture.md`).

### 6.3 External Webhook Cross-Check Fields (Optional Phase 2 Integration)

If forwarding `wixEcomOrders_onOrderPaid` to an external bakery production webhook:
- **Match Key:** `lineItem.catalogReference.catalogItemId` (equals `orderRef`, e.g., `BA-M5K9X2P-7F3Q9A`)
- **Cross-Check Fields:** `lineItem.price.amount` (verified HKD total), `lineItem.quantity` (flag if `> 1`), `order.buyerInfo.email`, `order.billingInfo.contactDetails.phone`, and `order.paymentStatus === 'PAID'`.

---

## 7. Audit Findings, Risks & Mitigations

| # | Severity | Area & File | Finding / Status | Action |
|---|---|---|---|---|
| **1** | **P0 (Pre-Launch Step)** | `wix/backend/customCakeCart.web.js` | `CUSTOM_CATALOG_APP_ID` stays `'YOUR_ECOM_CATALOG_PLUGIN_APP_ID'` until Wix Publish #1 → Site Events → Publish #2. Guarded by strict `UUID_REGEX` validation. | Execute §4 Phase A0 → Phase B → Phase C (`Publish #1` → paste UUID → `Publish #2`). |
| **2** | **P1 (Fixed)** | `src/utils/wixHandoff.js`, `BurnAwayBoard.jsx`, `customCakeDb.web.js`, `events.js` | Previously `spec.orderRef` was unset before `postMessage` and full design specs weren't persisted in Wix. | **FIXED:** Added `generateOrderRef`, `computeDesignFingerprint`, `buildCartBridgePayload`, `CustomCakeDesigns` CMS upsert (`saveCustomCakeDesignSafe`), and `events.js` order lifecycle reconciliation. |
| **3** | **P1 (Fixed)** | `src/BurnAwayBoard.jsx` (`pageshow` bfcache) | `isAddingToCart` could remain stuck `true` when navigating Back via mobile bfcache. | **FIXED:** `pageshow` (`event.persisted`) listener resets `isAddingToCart` and clears timers. Verify in `QA-12`. |
| **4** | **P1 (Fixed)** | `wix/burnawayboard.velo.js`, `wix/add-custom-cake.velo.js`, `customCakeCart.web.js` | Previously `/burnawayboard` had no Velo page code, `/burnaway` 404'd, `BurnAwayBoard.jsx` posted to both `parent` and `top` with a 1500ms fallback race, and `customCakeCart.web.js` lacked server-side duplicate checks. | **FIXED:** Created `wix/burnawayboard.velo.js` (`ACK` + side cart + `?d=` forwarding), added server-side `getCurrentCart()` idempotency, added pre-await `inFlightOrderRefs` + `twentynine_pending_rid` + bounded `twentynine_added_rids` (20). |
| **5** | **P2 (Fixed)** | `size` normalization (`wix/**`) | Stripping `%22`/`"` from `size` previously fell back silently to `6"`. | **FIXED:** `safeDecodeParam` + `normalizeSize(shape, rawSize)` accept `8` and `8"` consistently. Verify in `QA-02`. |
| **6** | **P2 (Fixed)** | `wix/add-custom-cake.velo.js` | Failed cart adds left shoppers on a dead-end error message. | **FIXED:** Added optional `#retryBtn` and `#backBtn` (pointing to `/burnawayboard`) revealed in `catch`. |
| **7** | **P3 (Low)** | `src/utils/colorAndFormat.js` & `AddonsSection.jsx` | Legacy `addons.plaque` (+HK$50) remains in `calculateCakePricing()` and unused `AddonsSection.jsx`, unreachable in active UI. | Keep disabled unless `plaque=1` (+HK$50) is added across `wixHandoff.js`, Wix Velo, and SPI. |
| **8** | **P3 (Low)** | `src/utils/colorAndFormat.js` (`noSideSwag`) | In Style A Multi / Heart Multi, checking **"No side swag"** should ignore hidden `swags` zone color in `extraColorCount`. | Handled in Wave 2 frontend alignment (`getDistinctTintedColors`); SPI matches `extraColors` count directly. |

---

## 8. Rollback, Incident Response & Post-Launch Monitoring Plan

### 8.1 Instant Rollback Procedures

| Failure Layer | Trigger Symptom | Immediate Rollback (< 5 minutes) |
|---|---|---|
| **Wix Navigation / Handoff Broken** | `/burnawayboard` or `/add-custom-cake` shows error, 404 on `/cart-page`, wrong price in Wix Cart, or checkout shipping error | 1. In Wix Editor (`TwentyNineCake`), **hide** `/burnawayboard` nav link and **Publish**.<br>2. Temporarily point Burn Away Cake CTA to WhatsApp enquiry while inspecting **Site Events** logs. |
| **Wix Code Regression** | Broken `customCakeCart.web.js`, `customCakeDb.web.js`, `events.js`, or `ecom-catalog` SPI | In Wix Dashboard → **Site History**, restore last known-good published site version (or re-paste verified files from `wix/`). |
| **Vercel Draw Board Regression** | `studio.twentyninecake.com` blank screen, JS crash, or broken handoff | In Vercel Dashboard → `drwaboard-web-1ykg` → **Deployments** → **Instant Rollback** (< 15 seconds). |
| **Paid Ads Protection** | Checkout broken > 15 minutes during active ads | **Pause** Meta Ads and Google Ads campaigns immediately. |

### 8.2 Incident Triage Playbook

| Symptom | First Place to Check | Root Cause & Fix |
|---|---|---|
| Cart error on `/burnawayboard` or `/add-custom-cake` | Wix Dashboard → **Developer Tools → Logs → Site Events** | 1. `CUSTOM_CATALOG_APP_ID` still placeholder or wrong UUID → verify UUID & Publish #2.<br>2. `getCatalogItems` threw error → inspect stack trace in Site Events. |
| Cart adds item, then 404 page | Browser URL bar after redirect | Wix Cart page slug differs from `/cart-page` → update `WIX_CART_PAGE_PATH` in `burnawayboard.velo.js` and `add-custom-cake.velo.js`. |
| Cart shows wrong currency (e.g., USD instead of HK$) | Wix Dashboard → **Settings → Language & Region** | Switch Store Currency to **HKD** immediately. |
| `CustomCakeDesigns` rows missing | Wix CMS → `CustomCakeDesigns` + Site Events `[customCakeDb]` logs | Create `CustomCakeDesigns` collection per `docs/database-architecture.md` (checkout stays unaffected because DB writes are non-blocking). |
| Share button blocked inside `/burnawayboard` | Browser console (`NotAllowedError` / `SecurityError`) | Add `allow="web-share; clipboard-write"` to `#html1` iframe wrapper; Share modal automatically falls back to file download + clipboard copy. |
| `/burnaway` returns 404 | Browser address bar | Add 301 redirect `/burnaway` → `/burnawayboard` in Wix SEO URL Redirect Manager. |

### 8.3 Post-Launch Monitoring Plan

#### First 48 Hours (High-Touch Launch Window)
- **Wix Site Events / Logs**: Check 3× daily (morning, afternoon, evening HKT) for `ERROR` or `WARN` logs from `customCakeCart.web.js`, `customCakeDb.web.js`, `events.js`, `custom-burnaway-cake.js`, `/burnawayboard`, or `/add-custom-cake`.
- **First 5 Real Orders Audit**: For each of the first 5 live Burn Away Cake orders, verify:
  1. Paid Wix HKD amount matches cake size + add-ons.
  2. `Order Ref` (`BA-...`) appears cleanly on the Wix Order and confirmation email.
  3. Matching `CustomCakeDesigns` record exists with `status = 'PAID'`, `wixOrderNumber`, and complete flavour/piping/layer specs.
  4. Shipping / pickup details and delivery date were captured cleanly at checkout.
- **Vercel Logs & Analytics**: Monitor `drwaboard-web-1ykg` for 4xx/5xx spikes or build errors.

#### Ongoing Weekly Ops Cadence
- **Weekly Price-Parity Check**: Whenever bakery pricing changes, update **both** `src/constants/cakeOptions.js` / `src/utils/colorAndFormat.js` **and** `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` (+ `BASE_PRICES` in `customCakeCart.web.js`) in the same release window, and re-run `npm test`.
- **Funnel Drop-Off Review**: Compare `/burnawayboard` & `studio.twentyninecake.com` sessions → `AddToCart` events → `CustomCakeDesigns` `IN_CART` vs `PAID` conversion rate (paired with `docs/ad-strategy-hkd60.md`).
