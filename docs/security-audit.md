# Twenty Nine Cake Studio — Security Audit & Hardening Report

**Auditor Role:** Security Engineer (`security-eng`)  
**Scope:** `dongowcha/drwaboard_web` — Interactive Burn Away Cake Draw Board (`https://studio.twentyninecake.com`, Vite + React 18 + Tailwind SPA on Vercel) and its Wix integration (`https://www.twentyninecake.com/burnawayboard`, `/add-custom-cake`, Wix eCommerce SPI, and Wix CMS design persistence).  
**Status:** Wave 1 Core Security Hardening Implemented (`src/utils/security.js`, `src/utils/svgPiping.jsx`, `src/main.jsx`, `vercel.json`, `docs/security-audit.md`), plus Wave 2 / Wix-side remediation plan.

---

## 1. Executive Summary

The Burn Away Cake Draw Board renders live interactive SVG cake previews (`dangerouslySetInnerHTML`), processes user-uploaded photos (`FileReader.readAsDataURL`), communicates with a parent Wix storefront via `window.postMessage`, and hands off checkout state to Wix eCommerce (`/add-custom-cake`).

Wave 1 hardening eliminated direct SVG/HTML injection sinks in the rendering and error-handling layers, established a shared validation & origin-checking contract (`src/utils/security.js`), and locked down HTTP security headers and iframe framing origins in `vercel.json`. Remaining cross-file call-site wiring (`BurnAwayBoard.jsx`, `wixHandoff.js`, `SwatchSidebar.jsx`, and `wix/*` validation) is documented for Wave 2 integration using Contract A exports.

---

## 2. Security Findings & Mitigations

### 2.1 High — SVG Attribute, Font, Image URI & Text Injection (`src/utils/svgPiping.jsx`, `src/components/CakeViewer.jsx`)

- **Finding:**
  - `CakeViewer.jsx` (`lines 479–510`) and `BorderStyleThumbnail` (`src/utils/svgPiping.jsx`) inject SVG strings produced by `buildTopViewInnerSvg` and `buildSideViewInnerSvg` directly into the DOM via `dangerouslySetInnerHTML`.
  - Previously, `src/utils/svgPiping.jsx` interpolated dynamic hex colors (`zones.*`, `calendar.color`, `calendar.heartColor`, `topMsg.color`, `revealMsg.color`, `addons.flowerColor1/2`, `addons.bowColor`, `addons.alphabetColor`, `BorderStyleThumbnail` `color`), font family names (`calendar.font`, `topMsg.font`, `revealMsg.font`), `data:` image URLs (`state.topImage`, `state.revealImage`), numeric inputs (`burnPct`, `size`, `year`, `month`, `day`), and `data-zone` identifiers directly into SVG template strings without validation.
  - A crafted `data:image/svg+xml` URI (which can embed `<script>` or event handlers inside SVG `<image>` or serialized SVG blobs), `javascript:` URI, CSS/attribute quote breakout (`" onload="alert(1)`), or malformed font string could cause XSS or broken rendering.
- **Mitigation Implemented (Wave 1):**
  - Created [`src/utils/security.js`](../src/utils/security.js) exporting strict Contract A validators (`sanitizeHexColor`, `sanitizeFontName`, `sanitizeImageDataUrl`, `validateUploadedImageFile`, `sanitizeOrderRef`, `escapeHtml`, `ALLOWED_WIX_ORIGINS`, `isTrustedWixOrigin`, `getPreferredParentOrigin`).
  - Hardened [`src/utils/svgPiping.jsx`](../src/utils/svgPiping.jsx):
    - Every color value interpolated into `fill`, `stroke`, `stop-color`, or passed to `shadeHex` / `tintWithWhite` / `getPaleBaseColor` is normalized via `sanitizeHexColor(..., fallback)` (`#RGB` expanded to uppercase `#RRGGBB`; all non-hex strings rejected).
    - Every dynamic `font-family` passes through `sanitizeFontName(...)` against the exact 9-font allowlist (`Great Vibes`, `Dancing Script`, `Playfair Display`, `Pacifico`, `Sacramento`, `Caveat`, `Fredoka`, `Quicksand`, `DM Sans`) and is wrapped with `escapeXml`.
    - `state.topImage` and `state.revealImage` are validated with `sanitizeImageDataUrl(...)` (raster-only `/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i`, max `15_000_000` chars; rejects `image/svg+xml`, `text/html`, `javascript:`, HTTP(S) URLs, and whitespace/control characters). When `null`, `<image>` is omitted and safe text/placeholder fallback renders instead.
    - Calendar dates, `burnPct`, scale factors, and text font sizes are parsed as bounded numbers, and all text and `data-zone` attribute values pass through `escapeXml`.
    - All SVG geometry, gradients, masks, and interactive `.paint-zone[data-zone="..."]` classes are preserved identically.

### 2.2 Medium — DOM XSS Sink in Global Error Handler (`src/main.jsx`)

- **Finding:**
  - `src/main.jsx` (`lines 41–46`) previously assigned `root.innerHTML = \`<pre ...>Runtime Error: ${e.message}\n${e.filename}:${e.lineno}</pre>\`` in the global `window.addEventListener('error', ...)` fallback. If an error message or script filename contained `<img onerror=...>` or HTML markup before React mounted, it would execute in the DOM.
- **Mitigation Implemented (Wave 1):**
  - Replaced `root.innerHTML` reading/writing in [`src/main.jsx`](../src/main.jsx) with safe DOM APIs: `document.createElement('pre')`, explicit `.style` properties, `.textContent` assignment for `e.message` and `e.filename:e.lineno`, and `root.replaceChildren(pre)`.

### 2.3 High — Missing CSP, Clickjacking Frame Controls & Browser Security Headers (`vercel.json`)

- **Finding:**
  - `vercel.json` previously contained only the SPA rewrite rule (`/(.*) -> /index.html`) with no `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`. Any third-party site could frame `https://studio.twentyninecake.com` for clickjacking, MIME sniffing was unguarded, and script/style/object origins were unrestricted.
- **Mitigation Implemented (Wave 1):**
  - Updated [`vercel.json`](../vercel.json) with a `headers` block on `/(.*)` alongside the preserved SPA rewrite (detailed in Section 3 below).
  - Verified `index.html` and the production `vite build` output (`dist/index.html`) emit only external module scripts (`/assets/index-*.js`) and stylesheets (`/assets/index-*.css`) with **zero inline `<script>` tags**, ensuring `script-src 'self'` works without `'unsafe-inline'`.

### 2.4 High — Wildcard `postMessage` & Unauthenticated Parent Message Listener (`src/BurnAwayBoard.jsx` — Wave 2 Integration)

- **Finding:**
  - `src/BurnAwayBoard.jsx` (`lines 180, 183, 931, 933`) sends `TWENTYNINE_BOARD_READY` and `TWENTYNINE_ADD_CUSTOM_CAKE` (containing `spec` and `handoffUrl` with `rid`) using `targetOrigin = '*'`.
  - `src/BurnAwayBoard.jsx` (`lines 203–226`, `onWixMessage`) handles `TWENTYNINE_WIX_BRIDGE_READY` and `TWENTYNINE_ADD_CUSTOM_CAKE_RESULT` without checking `event.origin`. Any cross-origin page or sibling frame could spoof `"Custom cake added to your Wix Cart!"` or arbitrary `data.error` toast messages, or flip `parentBridgeReadyRef.current = true` to disrupt fallback navigation.
- **Mitigation Prepared (Contract A in `src/utils/security.js` / Wave 2 Action):**
  - Wave 2 (`BurnAwayBoard.jsx`) should:
    1. Reject any `message` event where `!isTrustedWixOrigin(event.origin)` (and verify `event.source === window.parent || event.source === window.top`).
    2. Track the verified parent origin (defaulting via `getPreferredParentOrigin()`) and pass that exact origin—never `'*'`—to `window.parent.postMessage(...)` and `window.top.postMessage(...)`.
    3. Validate `handoffUrl` origin via `isTrustedWixOrigin(new URL(handoffUrl).origin)` before assigning `window.top.location.href` or `window.location.href`.

### 2.5 Medium — Unvalidated Image Upload Size & MIME Type (`src/BurnAwayBoard.jsx`, `src/components/SwatchSidebar.jsx` — Wave 2 Integration)

- **Finding:**
  - `SwatchSidebar.jsx` (`lines 806, 955`) uses `accept="image/*"` (which permits `image/svg+xml` in file pickers), and `BurnAwayBoard.jsx` (`handlePhotoUpload`, `lines 708–722`) passes any `File` directly to `FileReader.readAsDataURL(file)` with no file size or MIME check, enabling memory exhaustion / tab DoS on huge files and SVG upload attempts.
- **Mitigation Prepared (Contract A + Wave 1 Defense / Wave 2 Action):**
  - Wave 1 (`svgPiping.jsx`) already blocks any non-raster `data:` URL at render time via `sanitizeImageDataUrl`.
  - Wave 2 should call `validateUploadedImageFile(file, 10 * 1024 * 1024)` before calling `FileReader.readAsDataURL`, check `sanitizeImageDataUrl(reader.result)` in `reader.onload`, display localized validation error toasts on rejection, and narrow `<input accept="image/jpeg,image/png,image/webp,image/gif" />` in `SwatchSidebar.jsx`.

### 2.6 Medium — Open-Redirect Guard & `rid` Validation on Cart Handoff (`src/utils/wixHandoff.js`, `wix/add-custom-cake.velo.js`, `wix/backend/customCakeCart.web.js`)

- **Finding:**
  - **Strong existing control:** `wix/backend/spi/ecom-catalog/custom-burnaway-cake/custom-burnaway-cake.js` recomputes the HKD total strictly server-side from shape, size, and clamped add-ons (`extraColors` `0..10`, `alphaQty` `0..24`), completely ignoring the client-supplied `total` query parameter.
  - **Gaps:**
    - `wixHandoff.js` (`buildWixCartHandoffUrl`) trusts `VITE_WIX_CART_URL` / `baseUrl` without verifying `https:` or a trusted Wix origin, and does not sanitize `spec.orderRef`.
    - `wix/backend/customCakeCart.web.js` (`line 42`) and `wix/add-custom-cake.velo.js` (`line 93`) accept arbitrary `orderRef` / `q.rid` strings without enforcing `/^BA-[A-Z0-9-]{4,36}$/i`.
    - `wix/add-custom-cake.velo.js` (`line 131`) interpolates raw `err?.message` into `#statusText`, which can expose internal configuration/appId hints to end users on backend failure.
- **Recommended Action (Wave 2 / Wix Sync):**
  - Use `sanitizeOrderRef` in `wixHandoff.js` and validate `baseUrl` origin with `isTrustedWixOrigin` (falling back to `https://www.twentyninecake.com/add-custom-cake`).
  - Enforce `/^BA-[A-Z0-9-]{4,36}$/i` in `customCakeCart.web.js` before calling `currentCart.addToCurrentCart` and `saveCustomCakeDesignSafe` (Contract B already rejects invalid `orderRef` inside `saveCustomCakeDesignSafe`).
  - Log full errors server-side in Wix Site Events while showing only generic localized `msg.error` to shoppers in `add-custom-cake.velo.js`.

---

## 3. HTTP Security Headers & CSP (`vercel.json`)

`vercel.json` configures the following response headers on `/(.*)` while preserving the SPA rewrite `{ "source": "/(.*)", "destination": "/index.html" }`:

| Header | Value | Security Purpose |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Prevents browsers from MIME-sniffing JS/CSS/image responses into executable types. |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Sends only origin on cross-origin requests (e.g., to Google Fonts or Wix handoff), avoiding leakage of query parameters (`?rid=`). |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Explicitly disables unused hardware sensors inside the SPA and embedded iframe. |
| `Content-Security-Policy` | See directives below | Restricts script execution, network exfiltration, object embeds, form targets, and allowed framing ancestors. |

### Exact CSP Directives

```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com data:;
img-src 'self' data: blob:;
connect-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self' https://www.twentyninecake.com https://twentyninecake.com;
frame-ancestors 'self' https://www.twentyninecake.com https://twentyninecake.com https://*.wix.com https://*.wixsite.com https://*.wixstudio.com https://*.filesusr.com
```

**Design Notes:**
- `X-Frame-Options` is intentionally **not** set (`SAMEORIGIN` would block Wix framing, and `ALLOW-FROM` is deprecated). Framing is governed by `frame-ancestors`.
- `style-src` retains `'unsafe-inline'` solely for React's component `<style>` block in `BurnAwayBoard.jsx` (`line 1007`) and inline swatch `style={{ background }}` attributes.
- `img-src 'self' data: blob:` supports base64 photo previews (`data:`) and `exportHelpers.js` SVG-to-Canvas PNG export (`blob:` via `URL.createObjectURL`).
- If legacy Wix Editor X preview domains (`*.editorx.io`) are used to embed the board during editing, add `https://*.editorx.io` to `frame-ancestors` (already permitted in `isTrustedWixOrigin`).
- If Wave 2 adds an external order-sync `fetch()` endpoint from the browser, explicitly append that single HTTPS origin to `connect-src` rather than relaxing it to `*`.

---

## 4. Recommended Wix-Side Security Settings

### 4.1 Iframe `sandbox` & `allow` Policy (Wix Embed on `/burnawayboard`)

Where `https://studio.twentyninecake.com` is embedded inside a Wix page (preferring direct navigation when possible, per `docs/launch-wix-migration-runbook.md` §4 E1):

- **Recommended `sandbox` attributes (if using custom HTML/iframe element):**
  ```html
  sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-top-navigation-by-user-activation"
  ```
  - Use `allow-top-navigation-by-user-activation` (never bare `allow-top-navigation`) so top-window handoff redirects occur only from shopper clicks.
  - Omit `allow-modals` unless browser `alert`/`confirm` prompts are strictly needed.
- **Recommended `allow` policy:**
  - Leave `camera`, `microphone`, and `geolocation` disabled (`camera 'none'; microphone 'none'; geolocation 'none'`), matching `Permissions-Policy`.
  - Grant `clipboard-write` only if the WhatsApp summary copy button is exposed inside the iframe.
- **Wix Parent Velo `onMessage` Validation:**
  - Always verify `event.origin === 'https://studio.twentyninecake.com'` before processing `TWENTYNINE_ADD_CUSTOM_CAKE` or saving design payloads.
  - Always pass `'https://studio.twentyninecake.com'` as the `targetOrigin` when calling `htmlComponent.postMessage(...)` (never `'*'`).

### 4.2 Wix Backend Permissions & Collection Access Control

1. **`wix/backend/customCakeCart.web.js`**:
   - `addCustomCakeToCart` uses `Permissions.Anyone` so guest visitors can add custom cakes to their anonymous Wix Cart before checkout.
   - Because it is publicly callable, it must **never** accept client prices (`total` is ignored; `ecom-catalog` SPI recomputes HKD pricing server-side), must validate `orderRef` with `/^BA-[A-Z0-9-]{4,36}$/i`, and must clamp/sanitize all numeric and enum options before calling `currentCart.addToCurrentCart` or persisting to CMS.
2. **`wix/backend/customCakeDb.web.js` (Contract B)**:
   - Keep `saveCustomCakeDesignSafe` and `markDesignStatusByOrderRef` as **internal backend functions** (not wrapped in `webMethod`), so browsers cannot directly tamper with design status (`PAID`, `IN_PRODUCTION`, `COMPLETED`) or overwrite arbitrary `orderRef` rows.
   - Wrap read/list methods (`getDesignByOrderRef`, `listRecentDesigns`) in `webMethod(Permissions.Admin, ...)` only.
3. **Wix CMS `CustomCakeDesigns` Collection Permissions**:
   - Set **Read, Create, Update, and Delete** permissions to **Admin only** (Site Content Admin). Backend modules access the collection using `{ suppressAuth: true }` strictly after server-side validation. Never expose `CustomCakeDesigns` read access to `Anyone` or `Site Member`, which would allow IDOR/enumeration of customer messages, order refs, emails, and phone numbers.
4. **Wix eCommerce Orders Events (`wix/backend/events.js`)**:
   - Trigger status transitions (`PAID`, `CANCELLED`) exclusively from trusted Wix backend lifecycle events (`wixEcomOrders_onOrderPaid`, `wixEcomOrders_onOrderApproved`, `wixEcomOrders_onOrderCanceled`), never from client-side `/thank-you` page scripts.

### 4.3 Hong Kong PDPO (Cap. 486) Data Privacy & PII Hygiene

Under Hong Kong's **Personal Data (Privacy) Ordinance (PDPO)** Data Protection Principles (DPP1–DPP4):

1. **Data Minimization & Collection (DPP1):**
   - **Never store raw base64 customer photos** (`topImage`, `revealImage`) inside Wix Data CMS records, URL query parameters, or browser `localStorage`—uploaded portraits/personal photos constitute personal data and exceed Wix Data's 500 KB item limit. Persist only boolean metadata (`hasPhoto: true/false`) in `CustomCakeDesigns`, or use short-lived private media storage purged after cake delivery.
   - **Never include PII in URL query strings** (`/add-custom-cake?v=2&lang=...&rid=BA-...&shape=...&size=...`): query parameters appear in browser history, server logs, and HTTP `Referer` headers. Keep `buyerEmail` and `buyerPhone` strictly inside Wix Checkout and Admin-protected `CustomCakeDesigns` fields populated by backend `wixEcomOrders_onOrderPaid` events.
   - Do not send customer custom messages, names, or `rid` values containing personal info to third-party ad pixels (Meta Pixel / GA4).
2. **Retention & Accuracy (DPP2):**
   - Enforce a **30-day TTL (`expiresAt`)** on unpaid `DRAFT` / `IN_CART` `CustomCakeDesigns` records and schedule periodic purge of expired unpaid carts.
   - Retain `PAID` / `COMPLETED` order records only for bakery production and Hong Kong statutory accounting/tax retention requirements (7 years for transaction/financial records; scrub personal photo assets once order fulfillment is complete).
3. **Access Control & Security Safeguards (DPP4):**
   - Restrict `buyerEmail` and `buyerPhone` queries strictly to `Permissions.Admin` backend methods and Wix Dashboard Staff with bakery-ops roles.
   - Keep `console.info` / `console.warn` logs in `customCakeCart.web.js`, `custom-burnaway-cake.js`, and `events.js` free of `buyerEmail`, `buyerPhone`, and full custom message text—log only `orderRef`, `wixOrderNumber`, and status codes.
   - Enforce HTTPS end-to-end across `studio.twentyninecake.com` (Vercel TLS) and `www.twentyninecake.com` (Wix TLS).

---

## 5. Verification Checklist (Wave 1)

| Check | Command / Target | Expected Result |
|---|---|---|
| Contract A exports & edge-case tests | Node ESM test against `src/utils/security.js` | All 9 exports verified across valid, spoofed, oversized, SVG-XSS, malformed hex, invalid font, and Node/no-DOM environments. |
| SVG hardening & regression check | Node/Vite transform test on `src/utils/svgPiping.jsx` | Malicious colors, fonts, `image/svg+xml` data URLs, `javascript:` URIs, and `<script>` strings are neutralized/escaped; valid `paint-zone` / `data-zone` classes and geometry intact. |
| Production build & CSP check | `npm run build` & inspect `dist/index.html` | Build succeeds with zero errors; `dist/index.html` contains zero inline scripts. |
| Header & rewrite validation | Parse `vercel.json` | Preserves `/(.*) -> /index.html` rewrite and includes all required security headers and CSP directives. |
