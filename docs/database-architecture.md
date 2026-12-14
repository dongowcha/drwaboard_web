# Twenty Nine Cake Studio — Custom Cake Database Architecture (`CustomCakeDesigns`)

**Owner:** Application Database & Wix Backend Ops  
**Collection ID:** `CustomCakeDesigns` (Wix CMS / Wix Data)  
**Backend Modules:** [`customCakeDb.web.js`](../wix/backend/customCakeDb.web.js), [`events.js`](../wix/backend/events.js)  
**Related Runbook:** [`launch-wix-migration-runbook.md`](./launch-wix-migration-runbook.md) §6

---

## 1. Purpose & End-to-End Data Flow

As documented in [`launch-wix-migration-runbook.md`](./launch-wix-migration-runbook.md) §6.2, the Wix `ecom-catalog` Service Plugin (`custom-burnaway-cake`) intentionally transmits **pricing parameters only** (`shape`, `size`, `extraColors`, `flower`, `bow`, `alphaQty`, `caramel`, `ganache`) so cart totals are verified server-side in HKD without hitting URL/option limits.

The `CustomCakeDesigns` Wix CMS collection closes the specification gap by persisting the full cake customization (flavour, piping style, zone hex colours, top wafer calendar/message/photo metadata, hidden reveal message/photo metadata, add-on colours/text) keyed by `orderRef` (`BA-...`), and automatically reconciling Wix Checkout payment & buyer details when the shopper pays.

```text
[Draw Board SPA: studio.twentyninecake.com]
   │  Generates deterministic orderRef (BA-...) + builds full design spec
   ▼
[Wix Page Bridge / Handoff] (burnawayboard.velo.js / add-custom-cake.velo.js)
   │  Calls addCustomCakeToCart(spec)
   ▼
[Backend: customCakeCart.web.js]
   │  1. Idempotent check against currentCart + adds sole item via ecom-catalog SPI
   │  2. Calls saveCustomCakeDesignSafe(orderRef, spec)  [non-blocking try/catch]
   ▼
[Backend: customCakeDb.web.js] ──(suppressAuth: true)──▶ [Wix CMS: CustomCakeDesigns (status: IN_CART)]
                                                              ▲
[Wix Checkout Completed]                                      │
   │  Fires wixEcomOrders_onOrderApproved / onOrderPaid / onOrderCanceled
   ▼                                                          │
[Backend: events.js] ──▶ markDesignStatusByOrderRef(orderRef) ┘
   Updates status -> PAID (or CANCELLED), sets wixOrderId, wixOrderNumber,
   paidAmountHkd, paidCurrency, buyerEmail, buyerPhone, paidAt, clears expiresAt.
```

### Graceful Degradation Guarantee
`saveCustomCakeDesignSafe` and `markDesignStatusByOrderRef` wrap every `wixData` call in `try/catch`. If `CustomCakeDesigns` has not yet been created in Wix Editor, `customCakeDb.web.js` logs a structured `console.warn` to Wix Site Events and returns `{ saved: false, skipped: true }` **without ever throwing or blocking Wix Cart checkout**.

---

## 2. `CustomCakeDesigns` Collection Schema

**Exact Collection ID:** `CustomCakeDesigns` (case-sensitive in Wix Velo).

| Field Key | Display Name (Suggested) | Wix CMS Field Type | Indexed / Unique | Required / Default | Constraints & Format |
|---|---|---|---|---|---|
| `orderRef` | Order Ref | **Text** | **Unique Index** | Required | Uppercase `/^BA-[A-Z0-9-]{4,36}$/i`, e.g. `BA-M5K9X2P-7F3Q1A` |
| `status` | Design Status | **Text** | **Index** | Required (`IN_CART`) | Enum: `DRAFT`, `IN_CART`, `PAID`, `IN_PRODUCTION`, `COMPLETED`, `CANCELLED` |
| `shape` | Cake Shape | **Text** | — | Required (`round`) | `'round'` or `'heart'` |
| `size` | Cake Size | **Text** | — | Required (`6"`) | Round: `'4"'`, `'5"'`, `'6"'`, `'8"'`; Heart: `'6"'`, `'8"'` |
| `flavourId` | Flavour ID | **Text** | — | Optional (`''`) | Max 64 chars (`'earl-grey'`, `'truffle-raspberry'`, `'cookie-cream'`) |
| `flavour` | Flavour Name | **Text** | — | Optional (`''`) | Max 200 chars (localized or English display name) |
| `pipingStyle` | Piping Style | **Text** | — | Optional (`''`) | Max 120 chars (e.g. `'Style A — Single Color'`) |
| `totalHkd` | Estimated Total (HKD) | **Number** | — | Default `0` | Finite non-negative integer/number in HKD |
| `extraColorCount` | Extra Colours Count | **Number** | — | Default `0` | Clamped integer `0..10` |
| `zonesJson` | Piping Zones JSON | **Text** | — | Default `'{}'` | Valid JSON string <= 16,000 chars (`{ base, crown, middle, rim, bottom, swags }`) |
| `topDesignJson` | Top Wafer Design JSON | **Text** | — | Default `'{}'` | Valid JSON string <= 16,000 chars (calendar/message/photo **metadata only**) |
| `revealDesignJson` | Reveal Layer JSON | **Text** | — | Default `'{}'` | Valid JSON string <= 16,000 chars (reveal message/photo **metadata only**) |
| `addonsJson` | Add-ons JSON | **Text** | — | Default `'{}'` | Valid JSON string <= 16,000 chars (flowers, bow, alphabet text/colour, sauces) |
| `summaryText` | Baker Summary | **Text** | — | Default `''` | Human-readable spec summary capped `<= 4000` chars |
| `lang` | Language | **Text** | — | Default `'en'` | `'en'`, `'zh-HK'`, or `'zh-CN'` |
| `wixOrderId` | Wix Order ID | **Text** | — | Optional (`''`) | Wix eCommerce Order `_id` (UUID), max 128 chars |
| `wixOrderNumber` | Wix Order Number | **Text** | **Index** | Optional (`''`) | Customer-facing order number (e.g. `'10042'`), max 64 chars |
| `paidAmountHkd` | Paid Amount (HKD) | **Number** | — | Optional (`null`) | Verified line-item amount from Wix Order event |
| `paidCurrency` | Paid Currency | **Text** | — | Optional (`''`) | ISO currency code (expected `'HKD'`), max 16 chars |
| `buyerEmail` | Buyer Email (PII) | **Text** | — | Optional (`''`) | Max 254 chars; populated by `events.js` on checkout |
| `buyerPhone` | Buyer Phone (PII) | **Text** | — | Optional (`''`) | Max 64 chars; populated by `events.js` on checkout |
| `paidAt` | Paid At | **Date and Time** | — | Optional (`null`) | Timestamp when order reached `PAID` |
| `createdAt` | Created At | **Date and Time** | — | Required | JS `Date` set on first insert |
| `updatedAt` | Updated At | **Date and Time** | **Index** | Required | JS `Date` updated on every upsert / reconciliation |
| `expiresAt` | Draft Expires At | **Date and Time** | **Index** | Nullable | `now + 30 days` for `DRAFT`/`IN_CART`; `null` for `PAID`/`IN_PRODUCTION`/`COMPLETED` |

> **System Fields:** Wix CMS automatically creates `_id`, `_createdDate`, `_updatedDate`, and `_owner`. Do **not** manually create fields starting with `_`. `customCakeDb.web.js` preserves `existing._id` on `wixData.update(...)`.

---

## 3. Collection Permissions & Backend Security Model

**Required CMS Permission Preset:** **Custom Use → Site Content / Admin Only**

| Operation | Allowed Role | Rationale |
|---|---|---|
| **Read** | **Admin** | Prevents public visitors from scraping other customers' custom messages, dates, photos, or PII (`buyerEmail`, `buyerPhone`). |
| **Create** | **Admin** | Prevents anonymous clients from flooding CMS storage or forging fake `PAID` design records. |
| **Update** | **Admin** | Prevents tampering with `status`, `totalHkd`, or `orderRef`. |
| **Delete** | **Admin** | Prevents unauthorized deletion of baker production records or financial audit trails. |

### How Backend Access Works Safely
1. **Internal Backend Helpers (`saveCustomCakeDesignSafe`, `markDesignStatusByOrderRef`)**:
   - Exported as **plain async functions** (NOT `webMethod(...)`) in `wix/backend/customCakeDb.web.js`.
   - Only callable from server-side Wix backend modules (`customCakeCart.web.js` and `events.js`).
   - Pass `{ suppressAuth: true }` to `wixData` **after** strict regex validation (`/^BA-[A-Z0-9-]{4,36}$/i`), field clamping, and base64 stripping.
2. **Admin Query Web Methods (`getDesignByOrderRef`, `listRecentDesigns`)**:
   - Wrapped with `webMethod(Permissions.Admin, ...)` so only authenticated Wix Site Admins / Dashboard apps can invoke them.
   - `listRecentDesigns` clamps `limit` strictly to `1..100`.

---

## 4. Step-by-Step Setup in Classic Wix Editor / Wix Studio CMS

### Step 1: Enable CMS & Dev Mode
1. Open the `TwentyNineCake` site in **Classic Wix Editor** (or **Wix Studio**).
2. Turn on **Dev Mode** in the top menu bar (`Dev Mode → Turn on Dev Mode`).
3. Ensure **CMS** (Content Manager) is added to the site (Left sidebar → **CMS** icon → **Add to Site** if not already installed).

### Step 2: Create the `CustomCakeDesigns` Collection
1. Open **CMS → Collections → Create Collection** (choose **Start from Scratch**).
2. Set Collection Name / **Collection ID** to **`CustomCakeDesigns`** (verify the underlying Collection ID in **Settings → Collection ID** is literally `CustomCakeDesigns`, not `CustomCakeDesigns1`).
3. Set **Permissions** to **Custom**:
   - Who can read content? **Admin**
   - Who can create content? **Admin**
   - Who can update content? **Admin**
   - Who can delete content? **Admin**
4. Add every field from Section 2 above using the exact **Field Key** (camelCase) and **Field Type** (`Text`, `Number`, `Date and Time`).
   - Note: In Wix CMS, the primary `Title` field can either be renamed/kept or ignored, as long as `orderRef` is added with Field Key `orderRef`. If Wix requires a primary text column, you may rename the default `title` column display name to `Order Ref` or keep `title` unused and add `orderRef` cleanly — **verify the Field Key is `orderRef`**.

### Step 3: Create Indexes
1. Open **CMS → `CustomCakeDesigns` → More Actions → Manage Indexes** (or Collection Settings → Indexes).
2. Add a **Unique Index** on `orderRef` (Ascending). This enforces database-level uniqueness alongside the application-level upsert query.
3. Add **Regular Indexes** on:
   - `status` (Ascending)
   - `updatedAt` (Descending)
   - `expiresAt` (Ascending)
   - `wixOrderNumber` (Ascending)

### Step 4: Deploy Backend Code
1. In Wix Editor **Code Files (Public & Backend)** sidebar:
   - Create `Backend/customCakeDb.web.js` and paste [`wix/backend/customCakeDb.web.js`](../wix/backend/customCakeDb.web.js).
   - Create or update `Backend/events.js` and paste [`wix/backend/events.js`](../wix/backend/events.js).
   - Confirm `Backend/customCakeCart.web.js` imports `{ saveCustomCakeDesignSafe } from 'backend/customCakeDb.web'` and passes design specs on cart addition.
2. Verify **0 syntax errors** in the Editor's bottom code panel and **Publish** the site.

### Step 5: Smoke-Test Persistence & Order Events
1. Add a test Burn Away Cake via `https://www.twentyninecake.com/burnawayboard` or `/add-custom-cake`.
2. Open **Wix Dashboard → CMS → `CustomCakeDesigns`** and confirm a new row appears with `status: "IN_CART"`, `orderRef: "BA-..."`, `expiresAt` set ~30 days ahead, and clean JSON fields.
3. Complete a HK$0/test order (or Wix test coupon order) in Wix Checkout.
4. Check **Wix Dashboard → Developer Tools → Logs → Site Events** for `[events:onOrderPaid] Reconciled custom cake order` and verify the `CustomCakeDesigns` row flipped to `status: "PAID"`, `wixOrderNumber` is populated, and `expiresAt` is cleared (`null`).

---

## 5. Status Lifecycle & Reconciliation Rules

```text
  [DRAFT] ──▶ [IN_CART] ──(wixEcomOrders_onOrderPaid / Paid onOrderApproved)──▶ [PAID]
                 │                                                                 │
                 │ (wixEcomOrders_onOrderCanceled)                                 ▼
                 └──────────────────────────▶ [CANCELLED] ◀──(Refund/Cancel)── [IN_PRODUCTION]
                                                                                   │
                                                                                   ▼
                                                                              [COMPLETED]
```

- **Monotonic Protection (`resolveNextStatus`)**:
  - `saveCustomCakeDesignSafe` defaults to `IN_CART` and will **never** downgrade `PAID`, `IN_PRODUCTION`, or `COMPLETED` back to `DRAFT` or `IN_CART` (even if a customer replays an old `/add-custom-cake?rid=...` link or refreshes the handoff page).
  - Out-of-order Wix webhooks (`onOrderApproved` arriving after `onOrderPaid`) will never revert `PAID` to `IN_CART`.
- **Reconciliation Stubs (`markDesignStatusByOrderRef`)**:
  - If a shopper completes checkout for a `BA-...` item whose initial `saveCustomCakeDesignSafe` write failed or bypassed the web module, `events.js` calls `markDesignStatusByOrderRef`, which inserts a minimal reconciliation stub containing `orderRef`, `status: 'PAID'`, `shape`, `size`, `addonsJson` (from `catalogReference.options`), `wixOrderId`, `wixOrderNumber`, `paidAmountHkd`, `buyerEmail`, and `buyerPhone` so no paid order is ever invisible.

---

## 6. Draft TTL & Automated Cleanup Strategy

- **30-Day Expiry for Unpaid Designs:** Whenever `saveCustomCakeDesignSafe` writes a record with status `DRAFT` or `IN_CART`, `expiresAt` is set to `now + 30 days` (`2,592,000,000 ms`).
- **Indefinite Retention for Paid / Production Orders:** As soon as `markDesignStatusByOrderRef` transitions a row to `PAID`, `IN_PRODUCTION`, or `COMPLETED`, `expiresAt` is explicitly cleared to `null`.
- **Automated Wix Scheduled Job (Recommended):**
  1. Create `Backend/cleanupExpiredDesigns.js` in Wix Backend:
     ```js
     import wixData from 'wix-data';
     import { COLLECTION_NAME, DESIGN_STATUSES } from 'backend/customCakeDb.web';

     export async function purgeExpiredCustomCakeDrafts() {
       const now = new Date();
       const res = await wixData
         .query(COLLECTION_NAME)
         .hasSome('status', [DESIGN_STATUSES.DRAFT, DESIGN_STATUSES.IN_CART])
         .lt('expiresAt', now)
         .limit(100)
         .find({ suppressAuth: true });

       const ids = (res?.items || []).map((item) => item._id).filter(Boolean);
       if (ids.length === 0) return { deleted: 0 };

       await wixData.bulkRemove(COLLECTION_NAME, ids, { suppressAuth: true });
       console.info('[cleanupExpiredDesigns] Purged expired unpaid drafts', { count: ids.length });
       return { deleted: ids.length };
     }
     ```
  2. Register a daily cron in `Backend/jobs.config`:
     ```json
     {
       "jobs": [
         {
           "functionLocation": "/cleanupExpiredDesigns.js",
           "functionName": "purgeExpiredCustomCakeDrafts",
           "description": "Purge unpaid CustomCakeDesigns drafts past 30-day TTL",
           "executionConfig": { "time": "03:30" }
         }
       ]
     }
     ```
     *(Times in `jobs.config` are UTC; `03:30 UTC` = `11:30 HKT` off-peak or `19:30 UTC` = `03:30 HKT` overnight).*

---

## 7. Photo Upload Storage Guidance (No Raw Base64 in Wix Data)

### Why Base64 Photos Are Blocked in `CustomCakeDesigns`
- User-uploaded edible topper / reveal photos encoded as `data:image/png;base64,...` or JPEG data URLs routinely span **1 MB to 10+ MB**.
- **Wix Data imposes a strict 500 KB maximum item size limit** (and text-index overhead). Writing a raw base64 data URL into `topDesignJson` or `revealDesignJson` would immediately throw `WDE0009` / item-size limit errors and risk breaking cart handoffs.
- Therefore, `customCakeDb.web.js` explicitly strips any `topImage`, `revealImage`, `imageDataUrl`, `dataUrl`, or `data:...;base64,...` payload and persists **metadata only**:
  ```json
  {
    "mode": "photo",
    "noBurnawayLayer": false,
    "hasPhoto": true,
    "fileName": "anniversary-photo.jpg"
  }
  ```

### Phase 2 Blueprint: Wix Media Manager Direct Upload
When the studio upgrades from WhatsApp/PNG spec photo delivery to fully automated cloud photo storage:
1. Add a backend web method `uploadCustomCakePhoto.web.js` (`Permissions.Anyone`, rate-limited & MIME/size-validated `<= 10 MB` for `image/jpeg | image/png | image/webp`) calling `mediaManager.getUploadUrl('/custom-cake-uploads/' + yyyyMm, { mediaOptions: { mimeType, mediaType: 'image' }, metadataOptions: { isPrivate: false, context: { orderRef } } })` (or `mediaManager.upload(...)` from `wix-media-backend`).
2. Store only `{ hasPhoto: true, fileName, photoFileUrl, photoMediaId }` (never raw base64) inside `topDesignJson` / `revealDesignJson`.
3. Update `purgeExpiredCustomCakeDrafts` to also delete unused Media Manager files associated with expired `IN_CART` drafts so media quota stays clean.

---

## 8. CSV Backup & Baker Production Export Workflow

1. **Daily / Pre-Bake Production Check:**
   - Open **Wix Dashboard → CMS → `CustomCakeDesigns`**.
   - Filter view by `status = PAID` or `status = IN_PRODUCTION` (sorted by `paidAt` / `updatedAt` descending).
   - Match `wixOrderNumber` and `orderRef` (`BA-...`) against **Wix Sales → Orders**, copy `summaryText`, and inspect `zonesJson` / `topDesignJson` / `revealDesignJson` / `addonsJson` for exact hex codes, fonts, and wording.
2. **Monthly CSV Backup:**
   - In **CMS → `CustomCakeDesigns` → More Actions → Export to CSV**, download the full table (or filtered `PAID`/`COMPLETED` view) at the end of each month and archive to the studio's encrypted Google Drive / backup storage.
   - **Chinese Character Encoding Tip (`zh-HK` / `zh-CN`):** Wix exports UTF-8 CSVs. When opening on macOS/Windows Microsoft Excel, import via **Data → From Text/CSV → File Origin: `65001: Unicode (UTF-8)`** so Traditional/Simplified Chinese cake wording renders cleanly without mojibake.
3. **Programmatic Admin Export:**
   - Authorized admin tools or a future Wix Dashboard Page can call `listRecentDesigns({ limit: 100, status: 'PAID' })` or `getDesignByOrderRef('BA-...')` (both gated by `Permissions.Admin`).

---

## 9. Hong Kong PDPO (Cap. 486) PII Retention & Privacy Rules

Under Hong Kong's **Personal Data (Privacy) Ordinance (PDPO)**:

1. **PII Inventory in `CustomCakeDesigns`:**
   - Direct identifiers: `buyerEmail`, `buyerPhone`.
   - Potentially personal content: custom names, special dates on calendars, personal messages, and uploaded customer photos (Phase 2).
2. **Data Protection Principle 1 (Purpose & Minimization):**
   - Collect only what is required to bake and reconcile the custom cake order (`orderRef`, cake specification, and buyer contact info for order clarification/delivery).
   - `events.js` **must never log raw `buyerEmail` or `buyerPhone` to `console.info` Site Events logs** — it logs boolean flags (`hasBuyerEmail`, `hasBuyerPhone`) instead.
3. **Data Protection Principle 2 (Retention Limitation):**
   - **Abandoned / Unpaid Drafts (`DRAFT`, `IN_CART`):** Auto-deleted after **30 days** via `expiresAt` cleanup job (no PII is even collected until checkout).
   - **Completed / Cancelled Orders (`COMPLETED`, `CANCELLED`):** Retain financial reconciliation records (`orderRef`, `wixOrderNumber`, `paidAmountHkd`) for statutory Hong Kong Inland Revenue bookkeeping (up to 7 years), while **anonymizing PII (`buyerEmail = ''`, `buyerPhone = ''`)** on `CustomCakeDesigns` records older than **90–180 days post-delivery** (unless an active dispute exists), since Wix Orders already serves as the primary eCommerce ledger.
4. **Data Protection Principle 4 (Security):**
   - `CustomCakeDesigns` is locked to **Admin-only** CMS permissions; public web users cannot query rows even if they guess an `orderRef`.
5. **Data Protection Principle 6 (Access & Correction / Erasure Requests):**
   - If a customer requests deletion or correction under PDPO, locate their rows by `buyerEmail` or `orderRef` (`BA-...`) in CMS / via `getDesignByOrderRef`, update or scrub personal text/contact fields within the 40-day statutory PDPO response window (target: within 7 business days).

---

## 10. External Order-System Webhook Sync Blueprint

When Twenty Nine Cake Studio connects an external bakery OMS, Notion database, or Google Sheets automation (Option A in [`launch-wix-migration-runbook.md`](./launch-wix-migration-runbook.md) §6.2–6.3):

1. **Store Webhook Secret in Wix Secrets Manager:**
   - Save `EXTERNAL_OMS_WEBHOOK_URL` and `EXTERNAL_OMS_HMAC_SECRET` in **Wix Dashboard → Developer Tools → Secrets Manager** (never hardcode keys in `events.js` or `customCakeDb.web.js`).
2. **Dispatch Signed Webhook from `wix/backend/events.js`:**
   - Inside `processOrderEvent` (after `markDesignStatusByOrderRef` resolves) or via a dedicated helper `notifyExternalOmsSafe(orderRef, designDoc, eventPayload)`:
     - Fetch `getDesignByOrderRef`-equivalent record (using `wixData.query(COLLECTION_NAME).eq('orderRef', orderRef)...` with `{ suppressAuth: true }`) so the webhook includes **both** the payment data AND the full cake specification (`flavour`, `zonesJson`, `topDesignJson`, `revealDesignJson`, `addonsJson`, `summaryText`).
     - Sign the raw JSON body with HMAC-SHA256 (`X-TwentyNine-Signature: sha256=<hex>`) and include `X-TwentyNine-Event: order.paid` and `Idempotency-Key: <orderRef>:<status>`.
     - Use `wix-fetch` (`fetch(url, { method: 'POST', headers: ..., body })`) with a short timeout/non-blocking `try/catch` so external OMS downtime never crashes Wix's order event listener.
3. **Recommended Webhook JSON Payload:**
   ```json
   {
     "event": "order.paid",
     "timestamp": "2026-12-14T02:10:00.000Z",
     "orderRef": "BA-M5K9X2P-7F3Q1A",
     "wixOrderId": "8f1d4e9a-3c2b-4a8e-9b1c-001122334455",
     "wixOrderNumber": "10042",
     "status": "PAID",
     "paidAmountHkd": 846,
     "paidCurrency": "HKD",
     "buyer": {
       "email": "customer@example.com",
       "phone": "+85291234567"
     },
     "design": {
       "shape": "round",
       "size": "6\"",
       "flavourId": "earl-grey",
       "flavour": "Earl Grey",
       "pipingStyle": "Style A — Single Color",
       "extraColorCount": 0,
       "zones": { "base": "#FCEEF2", "crown": "#F7C8D6" },
       "topDesign": { "mode": "calendar", "hasPhoto": false },
       "revealDesign": { "mode": "message", "hasPhoto": false },
       "addons": { "alphabet": true, "alphabetText": "HAPPY BDAY" },
       "summaryText": "Round 6\" | Earl Grey | ..."
     }
   }
   ```
4. **Consumer Idempotency:** The external OMS must treat `orderRef` as its idempotent upsert key and verify `paidAmountHkd === totalHkd` (flagging any variance or `quantity > 1` for baker review).
