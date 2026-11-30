# Kauri & Brass: data model

The data model for the live store, with Stripe, Airtable and Xero integrated. An interactive diagram of it is on the site at `#/data-model` (`assets/js/er.js`); update both when the model changes. Decisions it is built on:

| Decision | Choice |
|---|---|
| System of record | **Airtable** (the client's existing base). Serverless functions handle Stripe and Xero. |
| Payments | **Stripe Checkout**: cards, Apple/Google Pay, Afterpay. Bank transfer on invoice for trade customers. |
| Accounting | **One Xero invoice per order.** Card payments are applied to a Stripe clearing account. Fees and payouts arrive through Xero's Stripe bank feed. |
| Stock | **Airtable owns the count.** Xero items stay untracked. |
| Restock | **Reminder emails** with a 5% reorder discount, not auto-charging subscriptions. |

## 1. Who writes what

```mermaid
flowchart LR
  Owner(["Owner"]) -->|"catalogue, stock adjustments, dispatch"| AT[("Airtable")]
  AT -->|"build: catalogue JSON + stock.csv"| Site["Static site"]
  Site -->|"cart"| Fn["Serverless functions"]
  Fn -->|"live prices + stock check"| AT
  Fn -->|"Checkout Session"| Stripe
  Stripe -->|"webhooks: paid, refunded, disputed"| Fn
  Fn -->|"customers, orders, lines, refunds"| AT
  Fn -->|"contacts, invoices, payments, credit notes"| Xero
  Xero -->|"webhook: bank-transfer invoice paid"| Fn
  Stripe -->|"bank feed: charges, fees, payouts"| Xero
```

| Data | Owned (written) by | Copied to |
|---|---|---|
| Catalogue, prices, weights, part links | Airtable, by the owner | Site build; Stripe line items and Xero lines as snapshots |
| Stock on hand | Airtable, as a formula (never typed in) | `assets/stock.csv` for the site |
| Customers | Airtable, upserted by checkout and editable by the owner | Stripe Customer, Xero Contact |
| Orders and lines | Airtable, written by functions only | Stripe (payment only), Xero invoice |
| Payment state | Stripe for card orders, Xero for bank-transfer orders | `Orders.Payment status` |
| Shipments | Airtable, by the owner or a label tool | Customer emails |
| GST, fees, payouts, bank, cost of goods | Xero | none |

GitHub Pages can't run functions, so the store moves to a host that serves static files plus functions (Cloudflare Pages, Netlify or Vercel). The site itself stays front-end only.

## 2. Conventions

- **Names are for the owner; code uses field IDs.** Functions read and write with Airtable field IDs (`returnFieldsByFieldId=true`), so the owner can rename a field without breaking an integration.
- **Airtable enforces no unique keys.** Every key marked *unique* below is protected in code: webhook writes use upsert (`performUpsert.fieldsToMergeOn`) on that field, and the build fails on duplicates (as `npm test` already does for SKUs).
- **Orders are snapshots.** An order copies names, prices, weights and the address at the moment of sale. Nothing on an order looks up a live price.
- **Money:** Airtable currency fields in NZD with 2 decimal places. Code works in integer cents. Unit prices are rounded once, per unit, and the **same cents go to Stripe and to Xero**, so the Stripe charge and the Xero invoice total always match.
- **GST:** NZ prices include 15% GST. For export orders the unit price is the GST-exclusive amount (price × 20/23, rounded per unit) and the line is zero-rated.
- **External IDs** sit on the record they mirror, one field each, named `<System> <object> ID`.
- **Computed fields** (formula, rollup, lookup) are never written by code. **Function-owned fields** are marked *fn* and should be hidden from the owner's views or locked.
- **Times** are stored in UTC and shown in Pacific/Auckland. Business dates (invoice date, dispatch day) use NZ time.

## 3. Entity relationships

```mermaid
erDiagram
  CATEGORIES ||--o{ SUBCATEGORIES : contains
  SUBCATEGORIES ||--o{ PRODUCTS : groups
  PRODUCTS ||--|{ SKUS : "sold as"
  PRODUCTS }o--o{ PRODUCTS : "needs / spares"
  SKUS ||--o{ STOCK_ADJUSTMENTS : "adjusted by"
  SKUS ||--o{ ORDER_LINES : "sold on"
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_LINES : contains
  ORDERS ||--o{ SHIPMENTS : "sent in"
  SHIPMENTS }o--o{ ORDER_LINES : carries
  ORDERS ||--o{ REFUNDS : "refunded by"
  COUNTRIES ||--o{ ORDERS : "ships to"
  SHIPPING_SERVICES ||--|{ FREIGHT_BANDS : "priced by"
  SHIPPING_SERVICES ||--o{ ORDERS : "delivered by"
  CUSTOMERS ||--o{ RESTOCK_PLANS : has
  SKUS ||--o{ RESTOCK_PLANS : for
  RESTOCK_PLANS ||--o{ ORDER_LINES : "reordered as"
```

Fifteen tables in four groups: **catalogue** (Categories, Subcategories, Products, SKUs), **stock** (Stock Adjustments), **shipping and config** (Countries, Shipping Services, Freight Bands, Settings) and **sales** (Customers, Orders, Order Lines, Shipments, Refunds, Restock Plans).

## 4. Tables

Types are Airtable field types. **PK** is the primary field. *fn* means only functions write it.

### Catalogue

**Categories**: the nine shop categories.

| Field | Type | Notes |
|---|---|---|
| Name **PK** | Single line text | "Pen Kits" |
| Slug | Single line text | *unique*, URL segment `pen-kits`. Set once and never changed. |
| Nav label | Single line text | Optional short name ("Blanks") |
| Department | Single select | Make / Tools / Finish (mega menu grouping) |
| Blurb | Long text | |
| Image | Attachment | Category banner |
| Sort | Number | |
| Xero sales account | Single line text | Revenue account code for this category's lines, e.g. `200`. Splits sales by category in the P&L. |
| Subcategories | Link → Subcategories | Inverse |

**Subcategories**

| Field | Type | Notes |
|---|---|---|
| Label **PK** | Formula | `{Category name} & " › " & {Name}`, because names repeat across categories |
| Name | Single line text | "Twist ballpoints" |
| Slug | Single line text | *unique within category*, e.g. `twist` |
| Category | Link → Categories | Exactly one |
| Sort | Number | |

**Products**: one row per product page.

| Field | Type | Notes |
|---|---|---|
| Name **PK** | Single line text | "Slimline Twist Pen Kit" |
| Product code | Single line text | *unique*, e.g. `PK-SLM`; the prefix of its SKUs |
| Slug | Single line text | *unique*, URL `/p/<slug>`. Set once. |
| Subcategory | Link → Subcategories | Exactly one; category via lookup |
| Description | Long text | |
| Specs | Long text | One `Label: value` per line ("Finished length: ~135mm") |
| Option name | Single select | Plating / Pack / Grit / Ink / Size / Profile … (blank for single-SKU products) |
| Facets | Single selects | One field per filter: Mechanism, Tube size, Refill, Fits kit, Drill size, Morse taper, Origin, Material, Type, Viscosity, Steel, Backing, Width, Fixing, Pack. Single selects keep values consistent, so the filters stay clean. |
| Badge | Single select | Best seller, New, Value pack, Starter, Restock favourite, NZ native, Kiwi favourite |
| **Needs** | Link → Products | Parts needed to make it: bushings, drill, mandrel ("Complete the kit") |
| **Spares** | Link → Products | Replacement tubes, refills, mechanisms, clips, inserts |
| **Instructions** | Attachment | Assembly PDF |
| Images | Attachment | First image is the main one |
| Restock eligible | Checkbox | Consumable: offers "Restock every N weeks" |
| Active | Checkbox | Published on the site |
| Sort | Number | Featured order |
| SKUs | Link → SKUs | Inverse |
| From price | Rollup | `MIN(SKUs.Price)` |

*Needs* and *Spares* link the table to itself, one way. The site computes the reverse ("Fits these kits" / "Used with") from the same links, so each link is entered once, on the kit.

**Airtable attachment URLs expire after a few hours.** The site build must download images and PDFs and serve its own copies, never hot-link them.

**SKUs**: one row per sellable variant. This is where price, weight and stock live.

| Field | Type | Notes |
|---|---|---|
| SKU **PK** | Single line text | *unique*, e.g. `KB-PK-SLM-CHR`. The join key for quick order, `stock.csv`, Stripe metadata and Xero line text. Never reuse a SKU. |
| Product | Link → Products | Exactly one |
| Option | Single line text | "Chrome"; "Standard" when the product has one SKU |
| Price | Currency | NZD incl. GST, absolute (not a delta) |
| Weight g | Number (integer) | Packed shipping weight per unit. Use the cubic (volumetric) weight for big, light items. |
| Unit cost | Currency | Optional, NZD ex GST; for margin reports and a cost-of-goods journal |
| Opening stock | Number | Count as at *Opening date* (stocktake or year-end roll-forward) |
| Opening date | Date | |
| Adjusted | Rollup | `SUM(Stock Adjustments.Qty change)`, only where *Archived* is unticked |
| Sold | Rollup | `SUM(Order Lines.Qty committed)`, only where *Archived* is unticked |
| **On hand** | Formula | `{Opening stock} + {Adjusted} - {Sold}`. Can go negative, which means oversold. |
| Backorder | Checkbox | Can be ordered at zero stock |
| ETA | Single line text | "mid-January", shown when on backorder |
| Active | Checkbox | |
| Sort | Number | Option order on the product page |

On hand is calculated, never typed in. Airtable has no transactions, so a stored count that two webhooks read and rewrite at the same time can lose a sale. Rollups have no such race. To correct stock, the owner adds a Stock Adjustment row.

### Stock

**Stock Adjustments**: every stock change that isn't a sale.

| Field | Type | Notes |
|---|---|---|
| ID **PK** | Autonumber | |
| SKU | Link → SKUs | |
| Qty change | Number | Signed: +24 received, −1 damaged |
| Reason | Single select | Received, Stocktake correction, Damaged / lost, Returned to stock, Write-off |
| Reference | Single line text | Supplier invoice no., refund ID … |
| Note | Long text | |
| Created / Created by | Created time / Created by | Audit |
| Archived | Checkbox | Set by the year-end roll-forward |

Sales don't get a row here. The order line is the sale's record, so the log doesn't double in size.

### Shipping and config

**Countries**

| Field | Type | Notes |
|---|---|---|
| Code **PK** | Single line text | ISO 3166-1 alpha-2, e.g. `NZ` |
| Name | Single line text | |
| Zone | Single select | NZ / AU / INT. NZ is domestic (15% GST); AU and INT are export (zero-rated). |
| Active | Checkbox | Offered at checkout |

**Shipping Services**

| Field | Type | Notes |
|---|---|---|
| Name **PK** | Single line text | "Tracked courier" |
| Code | Single line text | *unique*, stable ID used by the site and orders, e.g. `nz-cour` |
| Zone | Single select | NZ / AU / INT |
| ETA | Single line text | "Overnight to most addresses" |
| Per extra kg | Currency | Charged per kg (or part) above the top band |
| Pickup | Checkbox | No freight charge |
| Active, Sort | Checkbox, Number | |
| Freight Bands | Link → Freight Bands | Inverse |

**Freight Bands**

| Field | Type | Notes |
|---|---|---|
| Band **PK** | Formula | `{Service name} & " ≤ " & {Max kg} & " kg"` |
| Service | Link → Shipping Services | |
| Max kg | Number (2 dp) | Upper bound of the band, inclusive |
| Price | Currency | NZD; incl. GST for NZ services |

Freight = the first band with `Max kg ≥ packed weight`, plus `Per extra kg` above the top band, plus the rural surcharge when it applies. Packed weight = Σ(SKU weight × qty) + the packing allowance. **There is no free-shipping rule anywhere.** Rural delivery is a per-parcel surcharge on an address, not a separate service. The site can still present it as a choice.

**Settings**: key/value config the owner can change without a deploy.

| Field | Type | Notes |
|---|---|---|
| Key **PK** | Single line text | |
| Value | Single line text | Parsed by code |
| Notes | Long text | What it does |

Keys:
- **Pricing:** `bulk_tier_1_min` = 5, `bulk_tier_1_off` = 0.08, `bulk_tier_2_min` = 10, `bulk_tier_2_off` = 0.15, `restock_discount` = 0.05, `gst_rate` = 0.15
- **Stock and freight:** `low_stock_threshold` = 5, `packing_allowance_g` = 150, `rural_surcharge` = 5.50
- **Xero and orders:** `xero_freight_account`, `xero_stripe_clearing_account`, `xero_tax_domestic` = `OUTPUT2`, `xero_tax_export` = `ZERORATED` (confirm both with `GET /TaxRates` on the org), `invoice_terms_days`, `order_number_offset` = 10000

### Sales

**Customers**

| Field | Type | Notes |
|---|---|---|
| Email **PK** | Email | *unique*, lower-cased; upsert key |
| First name, Last name | Single line text | |
| Company / club | Single line text | |
| Phone | Phone | |
| Type | Single select | Retail, Trade, Club, School |
| Invoice allowed | Checkbox | May pay by bank transfer on invoice |
| Terms days | Number | Xero due date offset for invoice orders |
| Address line 1, line 2, Suburb, City, Postcode | Single line text | Default address, used to prefill checkout |
| Country | Link → Countries | |
| Marketing consent | Checkbox | Opt-in at checkout (Unsolicited Electronic Messages Act) |
| Consent date | Date | |
| Stripe customer ID | Single line text | *fn*, `cus_…` |
| Xero contact ID | Single line text | *fn*, GUID |
| Notes | Long text | |
| Orders, Restock Plans | Links | Inverse |
| Order count, Lifetime spend, Last order | Count, Rollup, Rollup | Over paid orders |

Sign-in for "My Workshop" (history, usuals, reorder) uses an emailed magic link holding a short-lived signed token, so no sessions table is needed. "Your usuals" is derived from Order Lines. Saved items stay in the browser.

**Orders**: written only by functions. The owner works them through views.

| Field | Type | Notes |
|---|---|---|
| Order number **PK** | Formula | `"KB-" & ({Autonumber} + 10000)` |
| Autonumber | Autonumber | Hidden |
| Customer | Link → Customers | |
| Email, First name, Last name, Company, Phone | Text fields | Snapshot |
| Ship line 1, line 2, Suburb, City, Postcode | Single line text | Snapshot |
| Ship country | Link → Countries | |
| Zone | Lookup | From Ship country |
| Rural | Checkbox | Rural surcharge applied |
| Shipping service | Link → Shipping Services | |
| Packed weight g | Number | Snapshot |
| Freight | Currency | Snapshot of freight charged |
| Items total | Rollup | `SUM(Order Lines.Line total)` |
| Order total | Formula | `{Items total} + {Freight}` |
| Amount charged | Currency | *fn*, from Stripe `amount_total`, or the Xero total for invoice orders |
| Totals match | Formula | `ABS({Order total} - {Amount charged}) < 0.005`; a false value is a bug |
| GST | Currency | *fn*, from the Xero invoice `TotalTax`, so it always equals the books |
| Savings | Rollup | Bulk and restock discounts |
| Payment method | Single select | Card, Apple / Google Pay, Afterpay, Bank transfer |
| Payment status | Single select | Awaiting payment, Paid, Partially refunded, Refunded, Disputed, Cancelled |
| Fulfilment status | Formula | From line rollups: Unfulfilled / Partially shipped / Shipped / Cancelled |
| Qty ordered, Qty shipped, Qty cancelled | Rollups | Over Order Lines; feed the formula above |
| Placed at, Paid at | Date (with time) | |
| Customer note | Long text | From checkout |
| Internal notes | Long text | |
| Stripe checkout session ID | Single line text | *fn*, *unique*, `cs_…`; the **upsert key** for card orders |
| Stripe payment intent ID | Single line text | *fn*, `pi_…`; needed for refunds and disputes |
| Xero invoice ID, Xero invoice number | Single line text | *fn* |
| Xero sync | Single select | *fn*: Pending, Synced, Error |
| Xero error, Xero synced at | Long text, Date | *fn* |
| Order Lines, Shipments, Refunds | Links | Inverse |
| Archived | Checkbox | Year-end |

Payment and fulfilment are separate statuses, so "paid but half shipped" never needs its own state.

**Order Lines**

| Field | Type | Notes |
|---|---|---|
| Line **PK** | Formula | `{Order number} & " · " & {SKU code}` |
| Line key | Single line text | *fn*, *unique*: `<checkout session ID>:<SKU>[:restock]`; the **upsert key**, so a re-delivered webhook can't duplicate lines |
| Order | Link → Orders | |
| SKU | Link → SKUs | Drives the stock rollup |
| SKU code, Description | Single line text | Snapshot ("Slimline Twist Pen Kit, Chrome") |
| Qty | Number | |
| Unit list price | Currency | Snapshot of `SKUs.Price` |
| Discount | Percent | Combined bulk / restock discount |
| Discount reason | Multiple select | Bulk 5+, Bulk 10+, Restock |
| Unit price | Currency | Charged per unit. Incl. GST for NZ, GST-exclusive for exports. Rounded once (see Conventions). |
| Line total | Formula | `{Qty} * {Unit price}` |
| Weight g | Number | Snapshot per unit |
| Sales account | Lookup | SKU → Product → Category → Xero sales account |
| Committed | Checkbox | *fn*: ticked when the order is paid (card) or placed (invoice orders) |
| Qty committed | Formula | `IF({Committed}, {Qty} - {Qty cancelled}, 0)`, summed by `SKUs.Sold` |
| Qty backordered | Number | *fn*: units beyond stock on hand at order time |
| Qty shipped | Number | Updated at dispatch |
| Qty cancelled | Number | Releases stock automatically |
| Shipments | Link → Shipments | |
| Restock plan | Link → Restock Plans | Line created by, or starting, a plan |
| Archived | Checkbox | Year-end |

**Shipments**: one per parcel. An order can have several, for example when backorders follow later.

| Field | Type | Notes |
|---|---|---|
| Shipment **PK** | Autonumber or formula | |
| Order | Link → Orders | |
| Lines | Link → Order Lines | What's in the box |
| Carrier | Single select | NZ Couriers, NZ Post, … |
| Tracking number | Single line text | |
| Tracking URL | Formula | From carrier + number |
| Parcel weight g | Number | Actual weight |
| Courier cost | Currency | Optional, ex GST, for freight-margin checks |
| Status | Single select | Packed, Dispatched, Delivered |
| Dispatched at | Date (with time) | Triggers the tracking email |

Partial quantities are tracked by `Order Lines.Qty shipped`, so there's no per-line shipment table. That table is worth adding only if you need to know exactly which parcel carried which units.

**Refunds**: faults, damage, wrong items and cancellations only (no change-of-mind returns).

| Field | Type | Notes |
|---|---|---|
| Refund **PK** | Autonumber or formula | |
| Order | Link → Orders | |
| Stripe refund ID | Single line text | *fn*, *unique*, `re_…`; upsert key (blank for bank-transfer refunds) |
| Amount | Currency | |
| Reason | Single select | Faulty, Damaged in transit, Wrong item, Not supplied / cancelled, Other |
| Lines | Link → Order Lines | Optional, for reporting |
| Status | Single select | Pending, Succeeded, Failed |
| Created at | Date (with time) | |
| Xero credit note ID | Single line text | *fn* |
| Xero sync, Xero error | Single select, Long text | *fn* |

If refunded goods go back on the shelf, add a Stock Adjustment ("Returned to stock", reference = refund).

**Restock Plans**

| Field | Type | Notes |
|---|---|---|
| Plan **PK** | Formula | Customer + SKU |
| Customer | Link → Customers | |
| SKU | Link → SKUs | Product must be *Restock eligible* |
| Qty | Number | |
| Every weeks | Number | 4 / 6 / 8 / 12 / 16 |
| Next due | Date | Last order date + interval |
| Status | Single select | Active, Paused, Cancelled |
| Last reminded | Date | *fn* |
| Order Lines | Link → Order Lines | Inverse: the line that started it and the reorders |

## 5. Flows

**Publish the catalogue.** The site build reads Categories, Subcategories, Products, SKUs, Countries, Shipping Services, Freight Bands and Settings (active rows only). It writes the catalogue JSON that replaces `assets/js/data.js` and downloads attachments. `scripts/airtable-stock.mjs` writes `assets/stock.csv` from `SKUs` (SKU, On hand, Backorder, ETA). The build fails on duplicate SKUs or slugs, broken links, or missing weights or prices.

**Card checkout (Stripe Checkout).**
1. The browser sends `{sku, qty, restock weeks?}[]`, country, service code and the rural flag to `create-checkout`.
2. The function re-reads those SKUs live from Airtable. It recomputes prices, discounts, packed weight and freight server-side and never trusts browser prices. It rejects quantities above `On hand` unless *Backorder* is ticked.
3. It creates the Checkout Session:
   - Each line uses `price_data` with the unit amount in cents and `product_data.metadata = {sku, list_price, discount_reason, restock_weeks}`. Session metadata has a 500-character value limit, so the cart doesn't go there.
   - One `shipping_options` fixed amount for the chosen service.
   - `shipping_address_collection.allowed_countries = [country]`, so freight and GST can't change after pricing.
   - `customer_creation: 'always'`, or `customer` when the customer already has a Stripe ID.
4. `checkout.session.completed` with `payment_status = paid` triggers `stripe-webhook`. The function then:
   - upserts the Customer on Email (saving the Stripe customer ID)
   - upserts the Order on the checkout session ID
   - reads the lines with `listLineItems` (`expand[]=data.price.product`), upserts Order Lines on Line key and ticks Committed
   - creates Restock Plans for restock lines
   - writes the order number back to the PaymentIntent metadata, and runs the Xero sync

   If `payment_status` is `unpaid` (an asynchronous method), it creates the order as *Awaiting payment* and commits on `checkout.session.async_payment_succeeded`.
5. The success page polls `order-status?session=cs_…` until the order exists, then shows the order number.

Checkout needs no stock reservation at this volume. Two people buying the last unit together results in On hand −1, which shows in the *Oversold* view and is handled as a backorder.

**Xero sync** (per order: idempotent, retried by a scheduled function every 15 minutes while *Pending* or *Error*):
1. **Contact:** use `Xero contact ID`, or find one by email, or create one. Contact names must be unique in Xero, so on a clash append the email. Save the ContactID.
2. **Invoice:** `ACCREC`, `InvoiceNumber` = `Reference` = order number, `Status: AUTHORISED`, `LineAmountTypes: Inclusive`.
   - One line per order line: description = Description + SKU, `UnitAmount` = Unit price, `AccountCode` = Sales account, `TaxType` = domestic or export.
   - One freight line on `xero_freight_account`.
   - Send `Idempotency-Key: <order number>`, and skip the step if `Xero invoice ID` is already set.
   - Save the InvoiceID, number and `TotalTax` → `GST`.
3. **Payment** (card orders): `PUT /Payments` for the full amount to `xero_stripe_clearing_account`, dated when paid, reference = PaymentIntent ID.
4. **Fees and payouts:** no code. Xero's Stripe bank feed brings charges, fees and payouts into the clearing account. A bank rule codes the fees, and the owner matches charges to the payments above. Payouts reconcile as transfers to the main bank account.

**Bank transfer (trade, club, school).** Only signed-in customers with *Invoice allowed* get this option.
1. `place-invoice-order` creates the Order (*Awaiting payment*) with Committed lines, so stock is held.
2. It creates the Xero invoice due in `Terms days` and emails it through Xero's email-invoice endpoint.
3. The owner reconciles the deposit in Xero. Xero's invoice webhook triggers `xero-webhook`, which sets the order *Paid*, and it moves into the *To pack* view.
4. Unpaid and cancelled: set `Qty cancelled` = `Qty` (stock returns) and void the Xero invoice.

**Dispatch and backorders.** The owner (or a label tool) creates a Shipment, links the lines, adds tracking and sets `Qty shipped`. Lines with `Qty shipped < Qty − Qty cancelled` stay in the *Backorders to fill* view until the next shipment.

**Refund.**
1. The refund is made in the Stripe dashboard. `charge.refunded` / `refund.updated` triggers an upsert of the Refund on the Stripe refund ID and updates the order's Payment status.
2. The Xero sync creates an `ACCRECCREDIT` credit note with the order's tax type, allocates it to the invoice, and records the refund payment from the clearing account.
3. `charge.dispute.created` sets *Disputed* and notifies the owner; disputes are handled manually.

**Restock reminder.** A daily function finds Active plans with `Next due ≤ today`. It emails a one-click reorder link (signed token: plan + SKU + qty) and sets `Last reminded`. Orders from that link carry the 5% Restock discount and move `Next due` on.

**Stock corrections and year-end.** Every correction is a Stock Adjustment row. At year-end, or before the base nears its record limit, a script runs the roll-forward:
1. Set each SKU's Opening stock = On hand and Opening date = today.
2. Tick Archived on all order lines, orders and adjustments up to that date. On hand doesn't move, because the rollups skip archived rows.
3. Duplicate the base as a read-only archive, then delete the archived rows from the live base. Xero keeps the financial record permanently.

## 6. Owner views

| Table | View | Filter |
|---|---|---|
| Orders | To pack | Payment status = Paid, Fulfilment ≠ Shipped / Cancelled |
| Orders | Awaiting payment | Payment status = Awaiting payment |
| Orders | Xero problems | Xero sync = Error, or Totals match = false |
| Order Lines | Backorders to fill | Committed, Qty shipped < Qty − Qty cancelled |
| SKUs | Oversold | On hand < 0 |
| SKUs | Low stock | 0 ≤ On hand ≤ low_stock_threshold, Active |
| Restock Plans | Due this week | Active, Next due ≤ today + 7 |

## 7. Limits and safeguards

- **API rate limit:** Airtable allows 5 requests per second per base. Batch writes 10 records per request. Cache catalogue reads in the checkout function for about 60 seconds.
- **Record limits:** about 50,000 records per base on Team, 125,000 on Business. At around 10 orders a day the sales tables grow by roughly 30,000 records a year, so plan an annual roll-forward and archive (section 5).
- **Tokens:**
  - Airtable: separate personal access tokens, read-only for the build and read/write for functions, scoped to this base only.
  - Xero: use a **Custom Connection** (client credentials, a small monthly fee), so no OAuth refresh token has to be stored.
  - Stripe: verify the signature on every webhook.
  - Tokens never reach the browser.
- **Privacy (Privacy Act 2020):** customer data lives in Airtable, which hosts it in the US. Say so in the privacy policy, and limit who can access the base.

## 8. From the prototype

| Prototype (`assets/js/data.js`) | Model |
|---|---|
| `CATEGORIES` with `subs` | Categories + Subcategories |
| `p(cat, sub, code, name, price, opts)` | Products row, `code` → Product code |
| `v: [[label, Δprice, weight×]]` | One SKUs row each, with absolute Price and Weight g |
| `w` | `SKUs.Weight g` (× variant multiplier) |
| `f` facets / `s` specs | Facet single selects / Specs |
| `needs` / `spares` / `doc` | Needs / Spares links, Instructions attachment |
| `badge`, `rc` | Badge, Restock eligible |
| `a` (generated art) | Dropped; replaced by Images |
| `assets/stock.csv` | `SKUs` On hand, Backorder, ETA (exported by `scripts/airtable-stock.mjs`) |
| `SHIPPING`, `PACKING_G` | Shipping Services + Freight Bands; rural option → `rural_surcharge` |
| `TIERS`, `LOW_STOCK`, restock 5% | Settings |
| `DEMO_ORDERS`, localStorage orders | Orders + Order Lines |

## 9. Open questions

These confirm assumptions; the model works as drawn until they're answered.

1. **Packs and sets** (10-packs, the Starter Set): are they pre-packed with their own stock (assumed), or put together from component stock at dispatch? If the latter, add a *Components* table and commit component quantities.
2. **Backorder freight:** is the second parcel free to the customer (assumed: freight is charged once, on the order)?
3. **Trade pricing:** do trade, club or school customers get different prices, or only invoice terms (assumed)? Different prices would need a price-list table.
4. **Label tool:** will a label tool (e.g. Starshipit) create shipments and push tracking? It would write the Shipments table.
5. **Existing Xero setup:** which revenue, freight and clearing account codes should be used, and are there existing item codes to keep?
6. **Airtable plan:** Team or Business? This sets the archive cadence.
