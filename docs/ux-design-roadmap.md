# Twenty Nine Cake Studio — UX, Design & Share Experience Roadmap

**Owner:** UX, Design & Share Preview Engineering  
**Scope:** Visual polish, social sharing & preview export (`SharePreviewModal`, `shareHelpers`), spec accuracy (`exportHelpers`), responsive accessibility (`StepsAccordion`, `StudioHeader`, `CakeViewer`), and Wix `/burnawayboard` embed ergonomics for `dongowcha/drwaboard_web`.

---

## 1. Shipped UX & Design Improvements (Wave 1)

### 1.1 Social Share Card & Deep-Link System (`src/utils/shareHelpers.js`, `src/components/SharePreviewModal.jsx`)
- **4:5 Editorial Studio Preview PNG (`1080 × 1350`)**:
  - Generates a high-resolution portrait card tailored for Instagram Feed/Stories and WhatsApp previews (`renderSharePreviewPng`).
  - Displays the warm editorial header (`Twenty Nine Cake Studio — Burn Away Cake`), side-by-side **Top View** and **Side Elevation** (with optional freehand `sketchCanvas` overlay), a subtle `🔥 Burn Preview` badge when `burnPct > 0`, key specs (**Shape & Size**, **Flavour**, **Piping Style**, palette swatch dots, **Add-ons**, **Estimated HKD Total**), and the `twentyninecake.com` footer watermark.
  - Wraps webfont loading (`document.fonts.load` + `buildEmbeddedFontCss`) in `try/catch` so export continues cleanly even offline or on restricted mobile networks.
- **Compact Shareable Design URLs (`?d=...`)**:
  - `encodeDesignToShareParam(state, lang)` serializes design configuration (`v: 1`, `lang`, shape, size, flavour, piping preset, border nozzles, all 6 zone colours, top/reveal modes, calendar/message typography, burn preview %, and add-ons) into URL-safe Base64 (`+`→`-`, `/`→`_`, unpadded `=`) with full UTF-8/CJK support (`TextEncoder`/`TextDecoder` + fallback).
  - **Binary Photo Exclusion:** Uploaded `topImage` and `revealImage` base64 payloads stay strictly on the user's device and are never serialized into `?d=` URLs, keeping URLs compact (~1,000 chars) and fast across WhatsApp/IG/iMessage.
  - **Strict Validation & XSS Protection:** `decodeDesignFromShareParam(paramStr)` checks `v === 1`, validates enum values (`shape`, shape-compatible `size`, `flavour`, `pipingStyle`, `topMode`, `revealMode`), clamps numbers, bounds text lengths, strips control chars, and passes every colour/font through `sanitizeHexColor` and `sanitizeFontName` from `src/utils/security.js`.
  - **Context-Aware Share URL (`buildShareDesignUrl`):** Uses explicit `baseUrl` if passed, `https://www.twentyninecake.com/burnawayboard?d=...` when embedded inside the Wix iframe (`window.parent !== window`), `window.location.origin + window.location.pathname` when standalone on HTTP/HTTPS, and `https://studio.twentyninecake.com` as a safe fallback in Node/non-HTTP contexts.
- **Accessible Multi-Channel Share Modal (`SharePreviewModal.jsx`)**:
  - `role="dialog"`, `aria-modal="true"`, Escape key & backdrop-click dismissal, focus restoration on close, `min-h-[44px]` touch targets, `focus-visible` terracotta rings, loading skeleton, error retry fallback, and automatic object URL revocation on close/unmount.
  - **iOS / Android System Share Sheet:** Shares the actual 4:5 PNG `File` + localized caption + URL via `navigator.share`, with graceful handling for `AbortError` (cancelled) and `NotAllowedError`/`SecurityError` (iframe-blocked fallback).
  - **WhatsApp:** Opens `https://wa.me/?text=...` with localized `en` / `zh-HK` / `zh-CN` copy + a dedicated 1-click **"Save PNG to attach in WhatsApp"** button.
  - **Instagram:** Triggers native file share when `navigator.canShare({ files })` is available on mobile; on desktop or restricted iframes, automatically saves the 4:5 PNG, copies the caption via `copyTextReliable`, and reveals a 2-step guide + **"Open Instagram"** link.
  - **Utilities:** Dedicated buttons for **Save Preview Image (PNG)**, **Download Full Baker's Spec (PNG)** (`1400 × 1520`), **Copy Share Link**, and **Copy Text Summary**.

### 1.2 Export Spec Parity Fixes (`src/utils/exportHelpers.js`)
- Fixed hardcoded `+HK$60` flower pricing in `buildWhatsAppSummary` and `exportPngSpec` to honour `state.addons.flowerColorMode === 'double'` (`FLOWER_DOUBLE_PRICE = 90` vs `FLOWER_SINGLE_PRICE = 60`) and display actual selected `flowerColor1` / `flowerColor2` labels and swatches.
- Added full support for `state.addons?.noBurnawayLayer` (explicitly noting `"No Burnaway Layer"` in the top wafer section rather than printing hidden top calendar/message details) and `state.addons?.noSideSwag` (displaying `"None (No side swag selected)"` in piping specs).
- Wrapped PNG spec font preloading in `try/catch` for offline resilience.

### 1.3 Studio Layout, Readability & Accessibility (`StepsAccordion.jsx`, `StudioHeader.jsx`, `CakeViewer.jsx`)
- **Step Accordion Title Readability (`StepsAccordion.jsx`):** Removed tight `truncate` clipping on step `<h2>` headings (`Step 3. Piping Layers & Colours`, `Step 4. Burn Away Top & Reveal`) that caused `"C..."` / `"Re..."` truncation on `1280px–1500px` desktop widths; refined typography (`text-sm xl:text-[14.5px] leading-snug`), compact summary pills, `min-h-[44px]` headers, and `focus-visible` rings across all controls.
- **Viewer Share Trigger (`CakeViewer.jsx`):** Added optional `onOpenShare` prop rendering an unobtrusive `Share2` button beside the `Dual / Top / Side` switcher (icon-only compact pill on mobile `< 640px`, icon + label on desktop) plus `focus-visible` focus rings on zoom, burn, and tap-zone buttons.
- **Header Polish (`StudioHeader.jsx`):** Standardized `min-h-[40px]` mobile touch targets, responsive spacing, `focus-visible` rings, and a viewport-clamped price breakdown popover (`w-[min(19.5rem,calc(100vw-1.5rem))]`) so it never clips on `320px–375px` screens.

---

## 2. Wix `/burnawayboard` Iframe & Permissions-Policy Guide

When embedding `https://studio.twentyninecake.com` inside the Wix page `https://www.twentyninecake.com/burnawayboard` (`#html1`):

### 2.1 Required Iframe Permissions (`allow` Attribute)
To enable one-tap native Web Share (`navigator.share` with 4:5 PNG files on iOS/Android) and reliable Clipboard writes inside the cross-origin iframe, configure the Wix HTML Component / Custom Element with:

```html
<iframe
  id="twentynine-studio"
  src="https://studio.twentyninecake.com"
  allow="web-share; clipboard-write"
  referrerpolicy="strict-origin-when-cross-origin"
  loading="eager"
></iframe>
```

- **Important:** Do **not** set restrictive `sandbox` flags without `allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads`, otherwise WhatsApp links (`wa.me`), Instagram links, and PNG downloads will be blocked.
- **Fallback Behaviour:** Even if Wix's container environment blocks `web-share` or `clipboard-write`, `SharePreviewModal` automatically falls back to `document.execCommand('copy')` + direct Blob download + WhatsApp URL navigation.

### 2.2 Recommended Embed Heights & Viewport Sizing
Because the Draw Board switches between a 3-column fixed-viewport workspace (`xl:h-dvh xl:overflow-hidden` at `>= 1280px`) and a vertical scroll layout on tablet/mobile (`< 1280px`):

| Breakpoint | Recommended Wix Section / HTML Frame Height | UX Rationale |
|---|---|---|
| **Desktop (`>= 1280px`)** | `height: 92vh; min-height: 820px; max-height: 980px;` (full-width strip, `0px` side padding) | Gives all 3 columns (`StepsAccordion`, `CakeViewer`, `SwatchSidebar`) + bottom cart footer room to breathe without double scrollbars. |
| **Tablet (`768px – 1279px`)** | `min-height: 1080px;` | Accommodates stacked Viewer + Accordions + Swatch panel cleanly. |
| **Mobile (`< 768px`)** | `min-height: 1180px;` (or Wix full-height mobile container) | Keeps Viewer (`320px+`), Burn slider, Step controls, Swatches, and sticky `Add to Cart` bar comfortable on iPhone / Android without cramped inner scrolling. |

---

## 3. Wave 2 Integration Checklist

When wiring `SharePreviewModal` and share link hydration into `src/BurnAwayBoard.jsx` and `src/i18n/translations.js`:
1. On mount, parse `window.location.search` for `?d=...` using `decodeDesignFromShareParam(param)` and hydrate `state` + `lang`.
2. Listen for `{ type: 'TWENTYNINE_LOAD_SHARED_DESIGN', d }` from `wix/burnawayboard.velo.js` (checking `isTrustedWixOrigin(event.origin)`) and apply `decodeDesignFromShareParam(data.d)`.
3. Pass `onOpenShare={() => setShareModalOpen(true)}` to `<CakeViewer />`.
4. Render `<SharePreviewModal open={shareModalOpen} onClose={() => setShareModalOpen(false)} state={renderState} pricing={pricing} shapeTitle={shapeTitle} styleLabel={styleLabel} activeFlavour={activeFlavour} topSvgInner={topSvgInner} sideSvgInner={sideSvgInner} sketchCanvas={canvasRef.current} strokes={strokesRef.current} onDownloadFullSpec={handleDownloadPng} onCopyFullSpec={handleCopySpec} onToast={pushToast} lang={lang} />`.
5. Add all `share*` and `toastShare*` localization keys to `src/i18n/translations.js` (`en`, `zh-HK`, `zh-CN`) so `SharePreviewModal` and `CakeViewer` read exclusively from the central dictionary.

---

## 4. Future UI Roadmap

1. **Curated Design Presets ("Studio Picks"):** Add 4–6 one-tap starter templates (e.g., *Blush Calendar Classic*, *Midnight Bow Lambeth*, *Pistachio Floral Heart*, *Ivory Minimalist*) above Step 1 to reduce blank-canvas hesitation for first-time shoppers.
2. **Mobile Bottom-Sheet Swatch & Tool Drawer (`< 768px`):** Pin the live `CakeViewer` at the top on mobile viewports and house Steps/Swatches inside a swipeable bottom sheet so users see every colour tap update in real time without scrolling up and down.
3. **Undo / Redo History Stack:** Track zone colour edits and freehand sketch strokes (`strokesRef`) with `Ctrl/Cmd+Z` and toolbar Undo/Redo buttons.
4. **Interactive Photo Crop, Zoom & Pan for Step 4:** Allow shoppers uploading top wafer or hidden reveal photos to pinch/drag-position and rotate their photo inside the round/heart piping mask before exporting.
5. **Local Draft Auto-Save ("Resume Last Cake"):** Persist non-binary design state via `encodeDesignToShareParam` to `localStorage` (with a subtle *"Resume previous draft"* banner) so accidental refreshes never lose custom typography or piping colours.
