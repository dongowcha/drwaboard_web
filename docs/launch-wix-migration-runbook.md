# Twenty Nine Cake Studio — Launch & Wix Migration Runbook

**Owner:** Launch & Wix Migration Operations  
**Scope:** Production launch of the interactive Burn Away Cake Draw Board (`https://studio.twentyninecake.com`) integrated with the Classic Wix Editor store (`https://www.twentyninecake.com`) via the Wix eCommerce Catalog Service Plugin (`ecom-catalog`).  
**Baseline Codebase:** `dongowcha/drwaboard_web` (`main`, commit `b8cd64c`)  
**Status:** Pre-Launch Ready (Awaiting Wix Publish #1 → `appId` Wiring → Publish #2 → E2E QA Sign-off)

---

## 1. Executive Summary & Architecture Overview

Twenty Nine Cake Studio operates with a clean separation of concerns:
1. **Interactive Draw Board (`https://studio.twentyninecake.com`)**: Vite + React + Tailwind SPA hosted on Vercel (`drwaboard-web-1ykg`). Shoppers design their Burn Away Cake in EN / 繁體中文 / 简体中文 and click **Add to Cart**.
2. **Sole-Item Wix Payment Handoff (`https://www.twentyninecake.com/add-custom-cake`)**: The Draw Board redirects standalone shoppers with compact pricing query parameters and a unique `rid` (`Order Ref`). The Wix page calls backend web method `addCustomCakeToCart`, which invokes the `ecom-catalog` Service Plugin (`custom-burnaway-cake`) to **recompute the HKD total server-side** and insert **ONE sole dynamically-priced physical line item** into the native Wix Cart — no Wix Stores products, variants, or add-on SKUs required.
3. **External Order System**: Detailed design specifications (flavour, piping zones, hex colours, calendar/message/photo artwork) live in the studio's separate external order system; Wix acts strictly as the **payment & checkout platform**, tied back via `rid` / `Order Ref`.

```text
[studio.twentyninecake.com] (Vercel SPA)
        │  window.location.href = /add-custom-cake?v=2&lang=...&rid=BA-...&shape=...&size=...
        ▼
[www.twentyninecake.com/add-custom-cake] (wix/add-custom-cake.velo.js)
        │  session duplicate-rid guard -> addCustomCakeToCart(params)
        ▼
[Backend: customCakeCart.web.js] (currentCart.addToCurrentCart)
        │  catalogReference: { appId: CUSTOM_CATALOG_APP_ID, catalogItemId: orderRef, options }
        ▼
[SPI: ecom-catalog/custom-burnaway-cake] (getCatalogItems -> computeVerifiedTotal)
        │  returns 1 sole PHYSICAL line item in HKD with Order Ref = rid
        ▼
[www.twentyninecake.com/cart-page] -> Wix Checkout -> Payment Confirmation (Order Ref = rid)
```

---

## 2. Full Code & Pricing Parity Audit

Audited files:
- Frontend: `src/utils/wixHandoff.js`, `src/constants/cakeOptions.js`, `src/utils/colorAndFormat.js`, `src/BurnAwayBoard.jsx`, `src/components/StepsAccordion.jsx`, `src/components/SwatchSidebar.jsx`, `src/components/AddonsSection.jsx` (legacy unused)
- Wix: `wix/add-custom-cake.velo.js`, `wix/backend/customCakeCart.web.js`, `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js`, `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake-config.js`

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
| Fondant Alphabet Letters | `letterCount * 12` (`colorAndFormat.js:387`), whitespace stripped via `.replace(/\s+/g, '')`, UI `maxLength={24}` (`SwatchSidebar.jsx:477`) | `ALPHABET_LETTER_PRICE = 12`, `alphaQty` clamped `0..24` (`custom-burnaway-cake.js:38`) | Exact |
| Salty Caramel Sauce | `+20` (`colorAndFormat.js:402`) | `CARAMEL_PRICE = 20` | Exact |
| Chocolate Ganache | `+20` (`colorAndFormat.js:407`) | `GANACHE_PRICE = 20` | Exact |
| *Fondant Plaque (Legacy Inactive)* | `+50` still exists in `calculateCakePricing()` (`colorAndFormat.js:371-382`) and unused `AddonsSection.jsx`, but `plaque` defaults `false` and has no toggle in `StepsAccordion.jsx` / `SwatchSidebar.jsx` | **Not implemented** in `wixHandoff.js` or SPI | Latent mismatch — keep disabled (see §7, Finding #7) |

### 2.3 Query Parameter Contract Parity

| Query Param | Emitted by `src/utils/wixHandoff.js` | Read by `wix/add-custom-cake.velo.js` | Passed by `customCakeCart.web.js` | Consumed by `custom-burnaway-cake.js` | Notes |
|---|---|---|---|---|---|
| `v` | `'2'` | Not read | — | — | Informational schema version. |
| `lang` | `'en' \| 'zh-HK' \| 'zh-CN'` | `STATUS_MESSAGES[q.lang] \|\| STATUS_MESSAGES.en` | Not forwarded | Not used | Handoff status text localizes cleanly across all 3 locales; Wix Cart item title stays English (`Custom Burn Away Cake (Round 6")`). |
| `rid` | `spec.orderRef \|\| BA-<ts36>-<4char>` | `safeDecodeParam(q.rid) \|\| BA-<ts36>` | `catalogItemId: orderRef` + `options.orderRef` (verified present in returned cart) | `physicalProperties.sku: orderRef.slice(0, 40)`, `descriptionLines["Order Ref"]` | Primary correlation key; validated in `addCustomCakeToCart`. |
| `shape` | `'round' \| 'heart'` | Required (`!shape` redirects to Draw Board) | `'heart' ? 'heart' : 'round'` | `'heart' ? 'heart' : 'round'` | Exact match. |
| `size` | `'4"' \| '5"' \| '6"' \| '8"'` (URL-encoded `%22`) | Required (`safeDecodeParam(q.size)`) | Normalized (`'4'` / `'4"'` → `'4"'`, fallback `'6"'`) | Normalized (`'4'` / `'4"'` → `'4"'`, fallback `'6"'`) | Fixed (Finding #5): resilient to `%22` stripping & mismatched display labels. |
| `extraColors` | Set when `extraColorCount > 0` | `q.extraColors \|\| '0'` | Non-negative int string | Clamped `0..10` × `20` | Exact match. |
| `flower` | `'single'` or `'double'` when `addons.flower` | `q.flower \|\| ''` | `'double' \| 'single' \| ''` | `90` / `60` / `0` | Exact match. |
| `bow` | `'1'` when `addons.bow` | `q.bow === '1'` (bool) | `'1' \| '0'` | `+40` if `'1'` or `true` | Exact match. |
| `alphaQty` | Set when `addons.alphabetLetters > 0` | `q.alphaQty \|\| '0'` | Non-negative int string | Clamped `0..24` × `12` | Exact match. |
| `caramel` | `'1'` when `addons.caramel` | `q.caramel === '1'` (bool) | `'1' \| '0'` | `+20` if `'1'` or `true` | Exact match. |
| `ganache` | `'1'` when `addons.ganache` | `q.ganache === '1'` (bool) | `'1' \| '0'` | `+20` if `'1'` or `true` | Exact match. |
| `total` | `String(spec.total)` | Ignored | Ignored | Recomputed server-side | Good anti-tampering security; client cannot spoof cart price. |

### 2.4 Edge-Case Verification Summary

- **Heart Sizes**: `BurnAwayBoard.jsx:524-529` resets `size` to `SIZES.heart[0].id` (`6"`) whenever switching from Round `4"` or `5"` to Heart. SPI `BASE_PRICES.heart` has `'6"': 698` and `'8"': 938`, with fallback `sizeTable['6"']` (`698`).
- **Alphabet Whitespace Stripping**: Default `HAPPY BDAY` strips whitespace via `.replace(/\s+/g, '')` → `9` letters × `HK$12` = `HK$108`. Empty or whitespace-only text yields `letterCount = 0`, omits `alphaQty`, and charges `HK$0`. Max UI input is `maxLength={24}`, matching SPI `Math.min(24, ...)`.
- **Single vs Double Flowers**: Toggle defaults to `'single'` (+HK$60) when checked and switches cleanly to `'double'` (+HK$90). Unchecking `addons.flower` omits `flower` param (+HK$0).
- **Duplicate `rid` Protection**: `add-custom-cake.velo.js:71-75` checks `session.getItem('twentynine_last_rid') === orderRef` before calling `addCustomCakeToCart`, and writes `twentynine_last_rid` after success (line 92). Refreshing `/add-custom-cake` or navigating Back from `/cart-page` within the same tab redirects straight to `/cart-page` without duplicating the item.
- **Currency / HKD Formatting**: Frontend formats integer HKD (`HK$738`, `HK$1,228`). SPI returns `price: String(verifiedTotal)` (integer string without currency symbol). Wix eCommerce applies the **Wix site's configured Store Currency**, which **must be verified as HKD** before launch.

---

## 3. Vercel Deployment & Domain / HTTPS Readiness

> **Environment Note:** Vercel MCP tools were not exposed in this worker session and the sandboxed terminal has no external DNS/network access, so live HTTP/deployment checks must be confirmed directly by the launch operator using the commands below before Wix Publish #2.

### Known Verified Baseline
- **Vercel Project:** `drwaboard-web-1ykg` (`prj_VDV8031UOH3TdszqwJAU1HZ2vMCQ`)
- **Vercel Team:** `team_fxNsaAE4caiZPzRHT46FuASK`
- **Production Branch & Commit:** `dongowcha/drwaboard_web` → `main` (`b8cd64c` — *"Switch Wix cart handoff to sole-item eCommerce Catalog Service Plugin"*)
- **Custom Domain:** `https://studio.twentyninecake.com`
- **DNS (GoDaddy):** `CNAME studio -> a7c1559b54465603.vercel-dns-017.com.` (previously verified `misconfigured: false`)
- **SPA Routing:** `vercel.json` rewrites `/(.*)` → `/index.html`; `vite.config.js` sets `base: '/'`.

### Pre-Launch Vercel & HTTPS Verification Checklist (Run Before Wix Publish #2)

1. **Confirm Production Deployment Matches `b8cd64c`**:
   - In Vercel Dashboard → Project `drwaboard-web-1ykg` → **Deployments**, verify the **Production** deployment is **Ready**, built from commit `b8cd64c` (or newer approved commit) on `main`.
2. **Confirm Environment Variables Have No Stale Overrides**:
   - In Vercel Dashboard → **Settings → Environment Variables**, confirm `VITE_WIX_STORE_URL` and `VITE_WIX_CART_URL` are either **unset** (falling back cleanly to `https://www.twentyninecake.com` and `https://www.twentyninecake.com/add-custom-cake`) or explicitly set to those exact production URLs.
3. **Verify DNS, TLS Certificate & HTTP 200 (run from an internet-connected terminal)**:
   ```powershell
   # 1. Verify CNAME resolution
   nslookup -type=CNAME studio.twentyninecake.com

   # 2. Verify HTTPS 200, valid TLS cert, and security/cache headers
   curl.exe -I https://studio.twentyninecake.com

   # 3. Verify HTTP -> HTTPS redirect
   curl.exe -I http://studio.twentyninecake.com

   # 4. Verify Vercel deployment via CLI (optional, if logged in)
   vercel ls drwaboard-web-1ykg --scope team_fxNsaAE4caiZPzRHT46FuASK
   ```
   **Pass Criteria:** `http://` returns `308 Permanent Redirect` to `https://studio.twentyninecake.com`; `https://` returns `HTTP/2 200` with a valid non-expired TLS certificate for `studio.twentyninecake.com`; page renders the Draw Board with 0 console errors.

---

## 4. Exact Wix Migration & Go-Live Checklist

All code files (`custom-burnaway-cake.js`, `custom-burnaway-cake-config.js`, `customCakeCart.web.js`, and `/add-custom-cake` page with `#statusText` hidden from menu) are already saved in the Classic Wix Editor (`TwentyNineCake`) with 0 syntax errors. Follow these steps **in exact order**:

### Phase A — Sync Updated Wix Code & Pre-Flight Checks in Classic Editor
- [ ] **A0. Sync the 3 Updated Wix Files into Classic Wix Editor (`TwentyNineCake`)**:
  1. `Service Plugins → ecom-catalog → custom-burnaway-cake → custom-burnaway-cake.js` ← paste updated `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` *(fixes `physicalProperties: { sku, shippable: true }`, `quantityAvailable: 1`, flat/wrapped `catalogReferences` handling, `size` normalization, and Site Events `console.info` log)*.
  2. `Backend → customCakeCart.web.js` ← paste updated `wix/backend/customCakeCart.web.js` *(adds UUID guard for `CUSTOM_CATALOG_APP_ID`, normalizes `size`, and verifies `orderRef` is present in the returned cart `lineItems`)*.
  3. `/add-custom-cake` page code ← paste updated `wix/add-custom-cake.velo.js` *(fixes broken `wixEcomFrontend.cart?.refreshCart?.()` → `wixEcomFrontend.refreshCart()`, uses `wixEcomFrontend.navigateToCartPage()` with `/cart-page` fallback, and safely decodes query params)*.
- [ ] **A1. Verify Store Currency = HKD**: Wix Dashboard → **Settings → Language & Region** → confirm Currency is **HKD (HK$)** and payment providers (Stripe / Wix Payments / PayMe / FPS / Apple Pay) settle in HKD.
- [ ] **A2. Verify Cart Page Slug (Fallback `/cart-page`)**: Updated `wix/add-custom-cake.velo.js` now uses `wixEcomFrontend.navigateToCartPage()` natively and falls back to `WIX_CART_PAGE_PATH` (`/cart-page`). Confirm the Cart Page exists in **Pages & Menu → Store Pages**.
- [ ] **A3. Verify `/add-custom-cake` Page Settings**: Confirm page slug is `/add-custom-cake`, **Hidden from Site Menu** is ON, SEO indexing is disabled (*"Let search engines index this page"* = OFF so Google does not index the redirector), and a Text element with ID `#statusText` exists on the canvas.
- [ ] **A4. Confirm Shipping / Local Pickup Rules**: In Wix Dashboard → **Settings → Shipping & Fulfillment**, confirm Hong Kong delivery and/or studio pickup rules apply to physical items (`itemType.preset = 'PHYSICAL'`), including items without an explicit weight.

### Phase B — Publish #1 & Capture `CUSTOM_CATALOG_APP_ID`
- [ ] **B1. Open Site Events Monitor**: In a separate browser tab, open **Wix Dashboard → Developer Tools → Logs → Site Events** (leave the live event stream open).
- [ ] **B2. Execute Publish #1**: In Classic Wix Editor (`TwentyNineCake`), click **Publish**. Wait for the "Congratulations, your site is published!" confirmation. This registers the `ecom-catalog` Service Plugin (`custom-burnaway-cake`) with Wix eCommerce.
- [ ] **B3. Grab the Plugin `appId` (UUID)**:
  - Check the **Site Events** live log stream for the `ecom-catalog` / `custom-burnaway-cake` plugin registration/info payload and copy the 36-character UUID `appId` (format: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`).
  - *Fallback if Site Events is quiet immediately after Publish #1:* Check **Developer Tools → Logs** (filter by `ecom-catalog` or `custom-burnaway-cake`), or trigger a test preview/event in Wix Editor Dev Mode and inspect the `catalogReference.appId` / plugin deployment event in Site Events.
  - Record the production UUID securely in the studio ops vault (and confirm it is NOT still `'YOUR_ECOM_CATALOG_PLUGIN_APP_ID'`).

### Phase C — Wire `appId` & Execute Publish #2
- [ ] **C1. Paste `appId` into `Backend → customCakeCart.web.js`**:
  - Replace line 16:
    ```js
    const CUSTOM_CATALOG_APP_ID = '<PASTE_36_CHAR_UUID_HERE>';
    ```
  - Double-check there are no leading/trailing spaces, no missing quotes, and **0 syntax errors** in the Editor's bottom Code panel.
- [ ] **C2. Optional Pre-Publish #2 Hardening (Recommended — see §7)**:
  - If the director approves minor Wix-side edits before Publish #2, consider adding `physicalProperties: { sku: orderRef, shippable: true }` and `quantityAvailable: 1` inside `custom-burnaway-cake.js` so SKU populates cleanly in Wix Order exports and shoppers cannot duplicate quantity `2` under one `rid`.
- [ ] **C3. Execute Publish #2**: Click **Publish** in Classic Wix Editor (`TwentyNineCake`).

### Phase D — Live Smoke Test (Before Exposing Public Nav Link)
- [ ] **D1. Direct URL Smoke Test**: Open an incognito window and navigate to:
  ```text
  https://www.twentyninecake.com/add-custom-cake?v=2&lang=en&rid=BA-SMOKE-0001&shape=round&size=6%22&total=738
  ```
  **Expected:** `#statusText` shows *"Adding your custom Burn Away Cake to your cart…"* → *"Added! Opening your cart…"* → redirects to `/cart-page` showing **1 sole item**: `Custom Burn Away Cake (Round 6")`, `Order Ref: BA-SMOKE-0001`, price **HK$738.00**.
- [ ] **D2. Duplicate `rid` Guard Smoke Test**: Press Browser **Back** (or re-open the exact same URL in the same tab). Confirm it immediately redirects to `/cart-page` with quantity still **1** (no duplicate item).
- [ ] **D3. Full Draw Board → Wix Cart Smoke Test**: Visit `https://studio.twentyninecake.com`, configure a cake with add-ons, click **Add to Cart**, confirm exact HKD total match in Wix Cart, proceed to Checkout screen to confirm delivery/pickup + HKD payment methods render cleanly.
- [ ] **D4. Complete End-to-End QA Matrix (§5)** on desktop + mobile + in-app browsers.

### Phase E — Public Navigation Go-Live
- [ ] **E1. Add Navigation Link to Draw Board**: In Classic Wix Editor (`TwentyNineCake`), add/update the primary site navigation link / homepage hero CTA **"Design Burn Away Cake"** (or **"Custom Burn Away Cake"**) pointing directly to:
  ```text
  https://studio.twentyninecake.com
  ```
  - **CRITICAL:** Link as a **normal page navigation** (same tab or new tab) — do **NOT** embed `studio.twentyninecake.com` inside a Wix HTML iframe (an iframe triggers Option 1 `postMessage` mode in `BurnAwayBoard.jsx:898-915`, which will time out after 12 seconds without a custom Wix iframe listener).
- [ ] **E2. Execute Publish #3 (Nav Link Go-Live)**: Click **Publish** in Classic Wix Editor.
- [ ] **E3. Verify Round-Trip Navigation**: Visit `https://www.twentyninecake.com` → click new Draw Board nav link → lands on `https://studio.twentyninecake.com` → click top-left **Store** (`←`) button → returns to `https://www.twentyninecake.com`.

---

## 5. End-to-End QA Test Matrix

Run every test case below before opening public traffic or launching paid ads (Meta / Google). Record Pass/Fail and screenshots for each row.

### 5.1 Environment & Browser Coverage

| Env ID | Device / Browser | Focus Areas |
|---|---|---|
| `ENV-1` | Desktop Chrome / Safari / Edge (macOS & Windows) | Full 3-column Draw Board, header itemized total, handoff redirect, Wix Cart & Checkout |
| `ENV-2` | iOS Safari (iPhone, normal + Private Browsing) | Touch painting, `%22` size encoding, `sessionStorage` `rid` guard, **Browser Back bfcache test**, Apple Pay / Checkout |
| `ENV-3` | Android Chrome | Touch painting, `%22` size encoding, redirects, bfcache Back button behavior |
| `ENV-4` | Instagram In-App Browser (iOS & Android) | Critical for Meta Ads! Test full redirect `studio.twentyninecake.com` → `www.twentyninecake.com/add-custom-cake` → `/cart-page` → payment screen; verify cookies/session persist across subdomains |
| `ENV-5` | WhatsApp In-App Browser (iOS & Android) | Tap shared `https://studio.twentyninecake.com` link inside WhatsApp; test full add-to-cart flow and verify `%22` is not stripped |

### 5.2 Functional & Pricing Test Cases

| Case ID | Scenario | Exact Configuration | Expected Draw Board Total | Expected Wix Cart Verification | Envs |
|---|---|---|---|---|---|
| `QA-01` | Base Round 4" (Min Price) | Round `4"`, Style A Single, no add-ons (`en`) | **HK$518** | 1 sole item: `Custom Burn Away Cake (Round 4")`, `Order Ref: BA-...`, **HK$518** | `ENV-1..5` |
| `QA-02` | Base Round 5" & 8" (Max Base) | Test Round `5"` (**HK$628**) and Round `8"` (**HK$1,228**) | **HK$628** / **HK$1,228** | Exact match — verifies `%22` size encoding does NOT silently fall back to `6"` (`HK$738`) | `ENV-1,2,4,5` |
| `QA-03` | Heart Shape Size Switch & Pricing | Select Round `4"`, switch to Heart (auto-resets to `6"` **HK$698**); then test Heart `8"` (**HK$938**) | **HK$698** / **HK$938** | `Custom Burn Away Cake (Heart 6")` **HK$698**; `Heart 8"` **HK$938** | `ENV-1,2` |
| `QA-04` | Multi-Color Extra Colours | Round `6"` (`738`), Style A Multi, paint 3 distinct non-white zones (`2` extra × `20` = `+40`) | **HK$778** | `extraColors=2` → **HK$778** | `ENV-1,3` |
| `QA-05` | Single vs Double Flowers | Heart `6"` (`698`) + Single Flower (`+60` = **HK$758**); toggle to Double Flower (`+90` = **HK$788**) | **HK$758** / **HK$788** | `flower=single` (**HK$758**) and `flower=double` (**HK$788**) | `ENV-1,2` |
| `QA-06` | Alphabet Whitespace Stripping | Round `6"` (`738`) + Alphabet `"  HAPPY   BDAY  "` (9 non-space chars × `12` = `+108`) | **HK$846** | `alphaQty=9` → **HK$846**. Also test `"   "` (spaces only) → `alphaQty` omitted → **HK$738** | `ENV-1,2` |
| `QA-07` | Full Kitchen-Sink Add-Ons | Round `8"` (`1228`) + Style A Multi 4 non-white colours (`+60`) + Double Flowers (`+90`) + Satin Bow (`+40`) + Alphabet `"TWENTY NINE"` (10 chars = `+120`) + Caramel (`+20`) + Ganache (`+20`) | **HK$1,578** | `1228+60+90+40+120+20+20` = **HK$1,578** in Wix Cart (1 sole item) | `ENV-1,2,4` |
| `QA-08` | Localization (`EN` / `繁體` / `简体`) | Switch Draw Board to `繁體` (`zh-HK`), click Add to Cart; repeat for `简体` (`zh-CN`) | Matches config | `/add-custom-cake` displays localized `#statusText` (`正在將你的客製燃燒蛋糕加入購物車…` / `正在将你的定制燃烧蛋糕加入购物车…`), then opens `/cart-page` | `ENV-1,2,4` |
| `QA-09` | Sole-Item Cart Checkout | Empty Wix cart → add 1 custom Burn Away Cake → proceed to Checkout | Matches config | 1 line item; HKD subtotal accurate; Hong Kong delivery/pickup options load with no errors; test order completes cleanly | `ENV-1,2,4` |
| `QA-10` | Mixed Cart (Standard + Custom) | Add Standard Cake on `twentyninecake.com` (e.g., `"Daisy"` HK$338) → navigate to `studio.twentyninecake.com` → add Round `6"` (`HK$738`) | **HK$738** custom | Wix Cart preserves BOTH items: `"Daisy"` (HK$338) + `Custom Burn Away Cake (Round 6")` (HK$738) = **HK$1,076** | `ENV-1,2,4` |
| `QA-11` | Two Different Custom Cakes in Same Cart | Add Round `6"` (`rid` #1), return to Draw Board, design Heart `8"` (`rid` #2), click Add to Cart | **HK$738** + **HK$938** | Cart shows **2 separate custom line items** with distinct `Order Ref` values; subtotal **HK$1,676** | `ENV-1,2` |
| `QA-12` | Duplicate `rid` & Back-Button Guard | After `QA-01`, hit Browser Back to `/add-custom-cake?...` and refresh `/add-custom-cake?...`; also test Browser Back all the way to `studio.twentyninecake.com` | — | `/add-custom-cake` redirects to `/cart-page` without duplicating item. **Check on iOS/Android** whether Draw Board's "Add to Cart" button is stuck disabled via bfcache (see Finding #3) | `ENV-1,2,3` |
| `QA-13` | Price Tampering Security Check | Manually open `/add-custom-cake?v=2&lang=en&rid=BA-SEC-01&shape=round&size=8%22&total=1` | Client tampered `1` | Wix Cart ignores `total=1` and charges verified **HK$1,228** | `ENV-1` |
| `QA-14` | Missing Params Redirect | Open `https://www.twentyninecake.com/add-custom-cake` (no query params) | — | Shows *"No custom cake found…"* and redirects cleanly to `https://studio.twentyninecake.com` | `ENV-1,2` |

---

## 6. External Order-System Sync Guide (`rid` / `Order Ref`)

### 6.1 How `rid` Flows Through Wix

1. **Generation (`src/utils/wixHandoff.js:16-18`)**:
   - Format: `BA-<Date.now().toString(36).toUpperCase()>-<4-char-random>` (e.g., `BA-M5K9X2P-7F3Q`), unless `spec.orderRef` is supplied.
2. **Wix Cart Handoff (`wix/add-custom-cake.velo.js:68,81`)**:
   - Reads `q.rid` → passes as `orderRef` to `addCustomCakeToCart`.
3. **Wix Cart Reference (`wix/backend/customCakeCart.web.js:25-27`)**:
   - Stored as **both** `catalogReference.catalogItemId = orderRef` and `catalogReference.options.orderRef = orderRef`.
4. **Wix eCommerce SPI (`custom-burnaway-cake.js:54,67-73`)**:
   - Rendered visibly to customers and staff via `descriptionLines`: **`Order Ref: BA-M5K9X2P-7F3Q`**.
   - Returned in `catalogReference.catalogItemId` on every Wix Cart, Checkout, and Order object.
5. **Where Ops / Webhooks Read `rid` After Payment**:
   - **Wix Dashboard → Sales → Orders → Order Details**: Displayed directly under the line item as `Order Ref: BA-...`.
   - **Customer & Store Owner Order Confirmation Emails**: Included in the line-item summary under `Order Ref`.
   - **Wix eCommerce Orders API / Velo Backend Events (`wixEcomOrders_onOrderApproved` / `wixEcomOrders_onOrderPaid`) / Wix Automations Webhook**:
     - `event.entity.lineItems[i].catalogReference.catalogItemId` → `"BA-M5K9X2P-7F3Q"` *(most reliable programmatic key)*
     - `event.entity.lineItems[i].descriptionLines[0].plainText.original` → `"BA-M5K9X2P-7F3Q"`
     - `event.entity.lineItems[i].catalogReference.options` → `{ orderRef, shape, size, extraColors, flower, bow, alphaQty, caramel, ganache }`

### 6.2 CRITICAL ARCHITECTURE GAP — Current Sync Reality & Action Plan

> **Important Pre-Launch Finding:** Today, `src/BurnAwayBoard.jsx` (`handleAddToWixCart`, lines 828–896) does **not** set `spec.orderRef`, does **not** read an inbound `?rid=` URL parameter, does **not** display `rid` to the customer before redirecting, and does **not** POST the full cake design (`flavour`, `pipingStyle`, zone colours, top calendar/message/photo, reveal message/photo, flower/bow/alphabet colours & text) to the external order system! Because `wixHandoff.js` intentionally sends **pricing parameters only**, Wix payment confirmations will contain `Order Ref: BA-...`, shape, size, and paid HKD total — **not** the visual artwork or flavour.

Choose and finalize **one** of the two operating models before scaling paid traffic:

| Model | How It Works | When to Use |
|---|---|---|
| **Option A — Automated Sync (Recommended Before Paid Ads)** | 1. Either pass an external order ID into the Draw Board (`studio.twentyninecake.com/?rid=EXT-12345`) and wire `BurnAwayBoard.jsx` to pass it as `spec.orderRef`, **OR** have `BurnAwayBoard.jsx` generate `rid` once and `POST` `{ rid, spec, pngPreview }` to the external order system API right before `window.location.href = handoffUrl`.<br>2. Configure a Wix Automation or Velo `events.js` listener (`wixEcomOrders_onOrderPaid`) to POST `{ wixOrderNumber, rid: lineItem.catalogReference.catalogItemId, paidAmountHKD, buyerEmail, buyerPhone, paymentStatus }` to the external order system webhook.<br>3. External order system matches on `rid` and flips the design record from `DRAFT` → `PAID / IN PRODUCTION`. | Best for zero manual reconciliation and Meta/Google Ads scale. |
| **Option B — Interim Day-1 Manual Reconciliation** | 1. Customer submits/saves their design specs in the external order system (or via WhatsApp using the existing `buildWhatsAppSummary` / `exportPngSpec` helpers if re-exposed).<br>2. Customer pays via Wix Cart and receives `Order Ref: BA-...` + Wix Order `#` in their email.<br>3. Studio staff match paid Wix orders to external order records via customer **phone/email + Order Ref + Shape/Size + HKD Total** before baking. | Acceptable ONLY for soft launch with low daily volume and clear customer instructions on the Wix Checkout / Thank-You page. |

### 6.3 Recommended Wix Webhook Reconciliation Payload (Option A)

When wiring `wixEcomOrders_onOrderPaid` (in Wix Backend `events.js`) or Wix Automations → Send Webhook:
- **Match Key:** `lineItem.catalogReference.catalogItemId` (equals `rid`, e.g., `BA-M5K9X2P-7F3Q`)
- **Cross-Check Fields:**
  - `lineItem.price.amount` (must equal expected HKD total in external order system)
  - `lineItem.quantity` (alert ops if `> 1`, since `quantityAvailable` is currently unset)
  - `order.buyerInfo.email` & `order.billingInfo.contactDetails.phone`
  - `order.paymentStatus === 'PAID'`

---

## 7. Audit Findings, Risks & Recommended Fixes Before Go-Live

| # | Severity | Area & File | Finding / Risk | Recommended Action |
|---|---|---|---|---|
| **1** | **P0 (Blocker)** | `wix/backend/customCakeCart.web.js:17` | `CUSTOM_CATALOG_APP_ID` is still placeholder `'YOUR_ECOM_CATALOG_PLUGIN_APP_ID'` until Wix Publish #1 → Site Events → Publish #2. Now guarded by explicit UUID validation + post-add `lineItems` check so misconfiguration surfaces clearly instead of redirecting to an empty cart. | Execute §4 Phase A0 + Phase B (sync 3 Wix files → Publish #1 → grab UUID from Site Events → paste into `customCakeCart.web.js` → Publish #2) and verify `QA-01`. |
| **2** | **P1 (High)** | External Order Sync (`src/BurnAwayBoard.jsx` & `src/utils/wixHandoff.js`) | `rid` is randomly generated at redirect time and never persisted, displayed, or sent to the external order system; Wix only receives pricing params, not flavour/colours/photos/text. | Confirm Option A (pre-redirect POST or inbound `?rid=`) vs Option B (manual ops matching with Thank-You page instructions) **before** launching ads. |
| **3** | **P1 (Fixed Locally)** | `src/BurnAwayBoard.jsx` (`pageshow` bfcache) | Previously `isAddingToCart` could remain stuck `true` when navigating Back from Wix via mobile bfcache. | **FIXED in `src/BurnAwayBoard.jsx`**: added `pageshow` (`event.persisted`) listener resetting `isAddingToCart` and clearing pending cart timeout. Verify on deployment in `QA-12`. |
| **4** | **P1 (Fixed Locally)** | `wix/add-custom-cake.velo.js` & `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` | Previously: (a) `wixEcomFrontend.cart?.refreshCart?.()` was invalid (official API is `wixEcomFrontend.refreshCart()`), so cart UI never refreshed; (b) `custom-burnaway-cake.js` put `sku` at top-level `data.sku` instead of `data.physicalProperties.sku`, omitted `shippable: true` and `quantityAvailable: 1`, and assumed only nested `ref.catalogReference`. | **FIXED in `wix/**`**: switched to `wixEcomFrontend.refreshCart()` + `wixEcomFrontend.navigateToCartPage()`, moved `sku` into `physicalProperties: { sku: orderRef.slice(0, 40), shippable: true }`, added `quantityAvailable: 1`, and handled both wrapped & flat `catalogReferences`. Sync into Classic Wix Editor (Phase A0). |
| **5** | **P2 (Fixed Locally)** | `size` query param (`wix/add-custom-cake.velo.js`, `customCakeCart.web.js`, `custom-burnaway-cake.js`) | Previously, stripping `%22`/`"` from `size` (e.g. `8` instead of `8"`) caused silent fallback to `6"` (`HK$738`/`HK$698`) and mismatched `productName`. | **FIXED in `wix/**`**: `safeDecodeParam` + `normalizeSize(shape, rawSize)` accept both `8` and `8"` and use the validated size for both price and `productName.original`. Still verify `4"`, `5"`, `8"` in `QA-02`. |
| **6** | **P2 (Medium)** | `wix/add-custom-cake.velo.js` | If `addCustomCakeToCart` fails, `#statusText` shows error text with no recovery button back to `studio.twentyninecake.com` and no Retry action. | Add a hidden "Back to Draw Board" / Retry button on `/add-custom-cake` revealed in the `catch` block if desired. |
| **7** | **P3 (Low)** | `src/utils/colorAndFormat.js:371-382` & `src/components/AddonsSection.jsx` | Legacy `addons.plaque` (+HK$50) remains in `calculateCakePricing()` and unused `AddonsSection.jsx`, but is NOT wired into `wixHandoff.js` or Wix SPI. Currently unreachable in active desktop UI (`StepsAccordion.jsx`). | Ensure no future UI/mobile draft exposes `plaque` unless `plaque=1` (+HK$50) is added to `wixHandoff.js`, `add-custom-cake.velo.js`, `customCakeCart.web.js`, and `custom-burnaway-cake.js`. |
| **8** | **P3 (Low)** | `src/BurnAwayBoard.jsx:139-141` (`noSideSwag`) | In Style A Multi, if a user paints Side Swags a unique colour and later checks **"No side swag"**, the hidden swag colour still counts in `extraColorCount` (+HK$20). Frontend & Wix stay aligned on price, so no cart discrepancy, just minor UX surprise. | Optional future cleanup: ignore `swags` zone in `getDistinctTintedColors` when `addons.noSideSwag` is `true`. |
| **9** | **P1 (Fixed Locally)** | `src/BurnAwayBoard.jsx` (Iframe Embed Fallback) | Previously, if `studio.twentyninecake.com` was embedded inside a Wix desktop HTML iframe without a Velo `onMessage` listener, clicking Add to Cart hung 12s and timed out with zero cart addition. | **FIXED in `src/BurnAwayBoard.jsx`**: sends `handoffUrl` in `postMessage`, tracks parent bridge readiness, and automatically falls back to `/add-custom-cake` redirect after 1.5s if no Wix parent listener responds. Still prefer direct nav link over iframe (Phase E1). |

---

## 8. Rollback, Incident Response & Post-Launch Monitoring Plan

### 8.1 Instant Rollback Procedures

| Failure Layer | Trigger Symptom | Immediate Rollback (< 5 minutes) |
|---|---|---|
| **Wix Navigation / Handoff Broken** | `/add-custom-cake` shows error, 404 on `/cart-page`, wrong price in Wix Cart, or checkout shipping error | 1. In Classic Wix Editor (`TwentyNineCake`), **hide or remove** the nav link to `studio.twentyninecake.com` and **Publish** immediately.<br>2. Temporarily point Burn Away Cake CTA to WhatsApp / existing enquiry form while inspecting Wix **Site Events** logs. |
| **Wix Code Regression** | Broken `customCakeCart.web.js` or `ecom-catalog` SPI after a future edit | In Wix Dashboard → **Site History**, restore the last known-good published site version (or revert `customCakeCart.web.js` / `custom-burnaway-cake.js` to the git-tracked baseline in `wix/` and re-Publish). |
| **Vercel Draw Board Regression** | `studio.twentyninecake.com` blank screen, JS crash, or broken handoff URL after a future deploy | In Vercel Dashboard → Project `drwaboard-web-1ykg` → **Deployments** → click `⋯` on the last verified deployment (`b8cd64c`) → **Instant Rollback** (takes < 15 seconds, zero rebuild needed). |
| **Paid Ads Protection** | Checkout broken for > 15 minutes while Meta/Google ads are active | Immediately **Pause** Meta Ads and Google Ads campaigns pointing to `studio.twentyninecake.com` so daily HK$60 budget is not wasted on dead checkout clicks. |

### 8.2 Incident Triage Playbook

| Symptom | First Place to Check | Root Cause & Fix |
|---|---|---|
| `#statusText` shows error on `/add-custom-cake` | Wix Dashboard → **Developer Tools → Logs → Site Events** | 1. `CUSTOM_CATALOG_APP_ID` still placeholder or wrong UUID → verify UUID & Publish #2.<br>2. `getCatalogItems` threw runtime error → inspect stack trace in Site Events. |
| Cart adds item, then 404 page | Browser URL bar after redirect | Wix Cart page slug is not `/cart-page` → update `WIX_CART_PAGE_PATH` in `add-custom-cake.velo.js`. |
| Cart shows wrong currency (e.g., USD $738 instead of HK$738) | Wix Dashboard → **Settings → Language & Region** | Switch Store Currency to **HKD** immediately and audit any affected test/live orders. |
| Cart price does not match Draw Board total | Compare URL params on `/add-custom-cake?...` vs Wix Cart | Check whether `%22` in `size` was stripped (forcing fallback to `6"`), or whether a new frontend add-on (e.g., `plaque`) was enabled without updating SPI. |
| "Add to Cart" button stuck on `"Adding…"` | Reproduce on mobile Safari/Chrome via Back button | bfcache state retention (Finding #3); instruct user to refresh or deploy `pageshow` reset fix. |
| Customer paid on Wix, design missing in external system | Wix Order Details → `Order Ref` (`BA-...`) + Buyer Email/Phone | Look up customer via phone/email in external system or contact customer immediately via WhatsApp referencing their Wix Order `#` and `Order Ref`. |

### 8.3 Post-Launch Monitoring Plan

#### First 48 Hours (High-Touch Launch Window)
- **Wix Site Events / Logs**: Check 3× daily (morning, afternoon, evening HKT) for any `ERROR` logs from `customCakeCart.web.js`, `custom-burnaway-cake.js`, or `/add-custom-cake`.
- **First 5 Real Orders Audit**: For each of the first 5 live Burn Away Cake orders, manually verify:
  1. Paid Wix HKD amount matches the cake size + add-ons.
  2. `Order Ref` (`BA-...`) appears cleanly on the Wix Order and confirmation email.
  3. External order system record is cleanly linked with 0 missing flavour/artwork details.
  4. Shipping / pickup details and delivery date were captured cleanly at checkout.
- **Vercel Logs & Analytics**: Monitor `drwaboard-web-1ykg` for 4xx/5xx spikes or build errors.

#### Ongoing Weekly Ops Cadence
- **Weekly Price-Parity Check**: Whenever bakery pricing changes (sizes, flowers, bow, alphabet, sauces), update **both** `src/constants/cakeOptions.js` / `src/utils/colorAndFormat.js` **and** `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` in the same release window, then re-run `QA-01` and `QA-07`.
- **Funnel Drop-Off Review**: Compare Draw Board visits (`studio.twentyninecake.com`) → `/add-custom-cake` landings → Wix Cart views → Completed HKD Purchases (paired with cross-domain GA4 / Meta Pixel tracking in `docs/ad-strategy-hkd60.md`). If `/add-custom-cake` landings are high but Cart completions drop > 30%, inspect Instagram/WhatsApp in-app browser behavior first.
