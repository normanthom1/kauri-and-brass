# Kauri & Brass: data model

The live store's PostgreSQL schema, defined as Django models. An interactive diagram of it is on the site at `#/data-model` (`assets/js/er.js`). The diagram is copied by hand from this document, so change both together.

21 store tables plus Django's built-in users, in five groups:

| Group | Tables |
|---|---|
| Catalogue | categories, subcategories, products, product_links, product_images, filters, filter_values, skus |
| Stock | stock_movements |
| Shipping and settings | countries, shipping_services, freight_bands, store_settings, bulk_tiers |
| Sales | customers, orders, order_lines, shipments, shipment_lines, refunds, restock_plans |
| Built into Django | users (plus groups, permissions, admin history and content pages, which need no design) |

## 1. Design rules

1. **Units are fixed.** Money is integer cents (`*_cents`, NZD), weight is integer grams (`*_g`), percentages are `numeric(5,2)`, and times are `timestamptz` stored in UTC and shown in Pacific/Auckland. Business dates (invoice date, dispatch day, restock due) use NZ time.
2. **Surrogate keys, unique natural keys.** Every table has a `bigint` identity primary key, except `countries` (keyed by ISO code). Natural keys (SKU codes, slugs, order numbers, Stripe IDs) are unique constraints, never primary keys, so a mistake in one can be corrected without rewriting links.
3. **The database enforces integrity.** Foreign keys, unique constraints and check constraints, not application code alone. Sales rows point at catalogue rows with `PROTECT`, so a SKU with sales can't be deleted, only made inactive. Rows a parent owns outright (images, links, freight bands, filter values, shipment lines) cascade.
4. **Stock is a ledger.** `stock_movements` is append-only. `skus.on_hand` is a cached balance, changed only inside the transaction that inserts a movement, with the SKU row locked (section 5).
5. **Orders are snapshots.** An order copies the names, address, tax treatment, prices, weights and account codes at the moment of sale. Nothing on an order looks up a live price.
6. **Store a fact once; derive the rest.** Shipped quantities, fulfilment status, refund state, "from" prices and customer totals are calculated when read (section 6). The exception is the order's totals, which are a deliberate snapshot of what was sent to Stripe.
7. **External IDs sit on the record they mirror,** one column each, named `stripe_<object>_id` or `xero_<object>_id`, unique where the mapping is one-to-one.
8. **Choices are checked text.** Status and type columns are `text` limited to a fixed list (Django `choices` plus a check constraint), so values stay clean in reports.
9. **Who changed what is recorded** by the admin's history on every record, and by `created_by_id` on stock movements.

## 2. Who writes what

```mermaid
flowchart LR
  Owner(["Owner"]) -->|"admin: catalogue, stock, dispatch, settings"| App["Django app"]
  Cust(["Customer"]) -->|"shop, cart, account"| App
  App <--> DB[("PostgreSQL")]
  App -->|"Checkout Session"| Stripe
  Stripe -->|"webhooks: paid, refunded, disputed"| App
  Jobs["Scheduled jobs"] <--> DB
  Jobs <-->|"contacts, invoices, payments, credit notes; paid check"| Xero
  Stripe -->|"bank feed: charges, fees, payouts"| Xero
```

| Data | Written by | Copied to |
|---|---|---|
| Catalogue, prices, weights, part links, photos, settings | The owner, in the admin | Stripe line items and Xero lines, as snapshots |
| Stock movements | The owner (deliveries, stocktakes, damage, returns) and the store (sales, cancellations) | `skus.on_hand` |
| Customers | The store at checkout; the owner edits type, terms and notes | Stripe Customer, Xero Contact |
| Orders and order lines | The store only | Stripe (payment only), Xero invoice |
| Payment state | Stripe webhooks for card orders; the Xero check for bank-transfer orders | `orders.payment_status` |
| Shipments and shipment lines | The owner, or a label tool | Tracking email |
| Refunds | Stripe webhooks | Xero credit note |
| GST, fees, payouts, bank, cost of goods | Xero | none |

## 3. Entity relationships

```mermaid
erDiagram
  CATEGORIES ||--o{ SUBCATEGORIES : contains
  SUBCATEGORIES ||--o{ PRODUCTS : groups
  PRODUCTS ||--|{ SKUS : "sold as"
  PRODUCTS ||--o{ PRODUCT_IMAGES : shows
  SKUS |o--o{ PRODUCT_IMAGES : "pictured in"
  PRODUCTS ||--o{ PRODUCT_LINKS : "kit of"
  PRODUCTS ||--o{ PRODUCT_LINKS : "part in"
  FILTERS ||--|{ FILTER_VALUES : offers
  PRODUCTS }o--o{ FILTER_VALUES : "tagged with"
  SKUS ||--o{ STOCK_MOVEMENTS : "moved by"
  ORDER_LINES |o--o{ STOCK_MOVEMENTS : commits
  REFUNDS |o--o{ STOCK_MOVEMENTS : returns
  USERS |o--o{ STOCK_MOVEMENTS : records
  USERS |o--o| CUSTOMERS : "signs in as"
  COUNTRIES |o--o{ CUSTOMERS : "based in"
  CUSTOMERS ||--o{ ORDERS : places
  COUNTRIES ||--o{ ORDERS : "ships to"
  SHIPPING_SERVICES ||--o{ ORDERS : "delivered by"
  SHIPPING_SERVICES ||--o{ FREIGHT_BANDS : "priced by"
  ORDERS ||--|{ ORDER_LINES : contains
  SKUS ||--o{ ORDER_LINES : "sold on"
  ORDERS ||--o{ SHIPMENTS : "sent in"
  SHIPMENTS ||--|{ SHIPMENT_LINES : packs
  ORDER_LINES ||--o{ SHIPMENT_LINES : "shipped as"
  ORDERS ||--o{ REFUNDS : "refunded by"
  CUSTOMERS ||--o{ RESTOCK_PLANS : has
  SKUS ||--o{ RESTOCK_PLANS : for
  RESTOCK_PLANS |o--|{ ORDER_LINES : "reordered as"
```

`store_settings` and `bulk_tiers` stand alone.

## 4. Tables

Types are PostgreSQL types. `choice` is `text` limited to the listed values. `file` is a path to a file in object storage. Every table has `id bigint` as its primary key unless shown otherwise; it isn't repeated below.

### Catalogue

**categories**: the nine shop categories.

| Column | Type | Rules and notes |
|---|---|---|
| name | text | "Pen Kits" |
| slug | text | Unique. URL segment, `pen-kits`. Set once, never changed. |
| nav_label | text | Optional short menu name ("Blanks") |
| department | choice | make, tools, finish (menu grouping) |
| blurb | text | |
| image | file | Category banner |
| sort | integer | |
| xero_sales_account | text | Revenue account code, e.g. `200`. Copied onto each order line, so the P&L splits sales by category. |

**subcategories**

| Column | Type | Rules and notes |
|---|---|---|
| category_id | bigint → categories | Required |
| name | text | "Twist ballpoints" |
| slug | text | Unique with `category_id`, e.g. `twist` |
| sort | integer | |

**products**: one row per product page.

| Column | Type | Rules and notes |
|---|---|---|
| subcategory_id | bigint → subcategories | Required. The category comes through it. |
| code | text | Unique, e.g. `PK-SLM`; the prefix of its SKU codes |
| name | text | "Slimline Twist Pen Kit" |
| slug | text | Unique. URL `/p/<slug>`. Set once. |
| description | text | |
| specs | text | One `Label: value` per line ("Finished length: ~135mm") |
| option_label | text | What the SKUs vary by: Plating, Pack, Grit, Ink, Size … Blank for single-SKU products. |
| badge | choice | best_seller, new, value_pack, starter, restock_favourite, nz_native, kiwi_favourite; or blank |
| filter_values | many-to-many → filter_values | Through a join table (`product_id`, `filter_value_id`, unique together) |
| instructions_pdf | file | Assembly PDF. Also offered on every part linked to the kit. |
| restock_eligible | boolean | Consumable: offers "Restock every N weeks" |
| active | boolean | Shown on the website |
| sort | integer | Featured order |
| created_at, updated_at | timestamptz | |

**product_links**: the part links behind "Complete the kit", "Spares, refills & instructions" and "Fits these kits".

| Column | Type | Rules and notes |
|---|---|---|
| product_id | bigint → products | The kit. Cascades. |
| part_id | bigint → products | The linked part. Check: `part_id <> product_id`. |
| kind | choice | `needs` (bushings, drill, mandrel) or `spares` (tubes, refills, mechanisms, clips). Unique with `product_id` and `part_id`. |
| sort | integer | Order shown on the kit |

Each link is entered once, on the kit. A part's "Fits these kits" reads the same rows in reverse (`WHERE part_id = ?`), so the two directions can't drift apart.

**product_images**

| Column | Type | Rules and notes |
|---|---|---|
| product_id | bigint → products | Cascades |
| sku_id | bigint → skus | Optional: the variant the photo shows, so choosing a plating shows that finish. Must belong to the same product. |
| image | file | Web-sized copies are made on upload |
| alt_text | text | Required |
| sort | integer | The first is the main image |

**filters**: the shop filters (Mechanism, Tube size, Refill, Drill size, Morse taper, Origin, Material, Type, Viscosity, Steel, Backing, Width, Fixing, Pack …).

| Column | Type | Rules and notes |
|---|---|---|
| name | text | Unique, "Tube size" |
| sort | integer | |

**filter_values**

| Column | Type | Rules and notes |
|---|---|---|
| filter_id | bigint → filters | Cascades |
| value | text | Unique with `filter_id`, "7mm" |
| sort | integer | |

There's no "Fits kit" filter to maintain: it's generated from `product_links`.

**skus**: one row per sellable variant. Price, weight and stock live here.

| Column | Type | Rules and notes |
|---|---|---|
| product_id | bigint → products | Required |
| code | text | Unique, e.g. `KB-PK-SLM-CHR`. The join key for quick order, Stripe line metadata and Xero line text. Never reused. |
| option | text | "Chrome"; "Standard" when the product has one SKU. Unique with `product_id`. |
| price_cents | integer | NZD incl. GST, absolute (not a difference from another SKU). Check: `>= 0`. |
| weight_g | integer | Packed shipping weight per unit; cubic (volumetric) weight for big, light items. Check: `> 0`. |
| unit_cost_cents | integer | Optional, ex GST, for margin reports |
| on_hand | integer | Available to sell. Written only by the ledger (section 5); read-only in the admin. Negative means oversold. |
| backorder | boolean | Can be ordered at zero stock |
| backorder_eta | text | "mid-January", shown while on backorder |
| active | boolean | |
| sort | integer | Option order on the product page |

### Stock

**stock_movements**: the stock ledger. Rows are never updated or deleted; a mistake is corrected by another row.

| Column | Type | Rules and notes |
|---|---|---|
| sku_id | bigint → skus | `PROTECT` |
| qty_change | integer | Signed. Check: `<> 0`. |
| reason | choice | opening, received, sale, cancelled, returned, stocktake, damaged, write_off |
| balance_after | integer | `on_hand` after this row, so the ledger reads as a stock card |
| order_line_id | bigint → order_lines | Required when reason is sale or cancelled, otherwise blank (check constraint) |
| refund_id | bigint → refunds | Set on returned rows |
| reference | text | Supplier invoice number, stocktake date … |
| note | text | |
| created_at | timestamptz | |
| created_by_id | bigint → users | Who recorded it; blank for rows the store writes |

### Shipping and settings

**countries**

| Column | Type | Rules and notes |
|---|---|---|
| code | char(2) | **Primary key.** ISO 3166-1 alpha-2, e.g. `NZ` |
| name | text | |
| zone | choice | nz, au, intl. `nz` is domestic (15% GST); `au` and `intl` are exports (zero-rated). |
| active | boolean | Offered at checkout |

**shipping_services**

| Column | Type | Rules and notes |
|---|---|---|
| code | text | Unique, stable ID used by the site and on orders, e.g. `nz-courier` |
| name | text | "Tracked courier" |
| zone | choice | nz, au, intl |
| eta_text | text | "Overnight to most addresses" |
| per_extra_kg_cents | integer | Charged per kg (or part) above the top band |
| pickup | boolean | No freight charge, and no bands |
| active, sort | boolean, integer | |

**freight_bands**

| Column | Type | Rules and notes |
|---|---|---|
| service_id | bigint → shipping_services | Cascades |
| max_weight_g | integer | Upper bound in grams, inclusive. Unique with `service_id`. |
| price_cents | integer | Incl. GST for NZ services |

Freight = the first band with `max_weight_g >= packed weight`, plus `per_extra_kg_cents` for each kg (or part) above the top band, plus `rural_surcharge_cents` when it applies. Packed weight = Σ(`weight_g` × qty) + `packing_allowance_g`. **There is no free-shipping rule anywhere.** Rural delivery is a surcharge on an address, not a separate service.

**store_settings**: one row of typed settings the owner changes in the admin.

| Column | Type | Rules and notes |
|---|---|---|
| id | integer | Always 1 (check constraint), so there's only ever one row |
| packing_allowance_g | integer | e.g. 150 |
| rural_surcharge_cents | integer | e.g. 550 |
| low_stock_threshold | integer | "Only N left" and the low-stock list, e.g. 5 |
| restock_discount_pct | numeric(5,2) | e.g. 5.00 |
| default_terms_days | integer | Invoice terms for trade orders |
| xero_freight_account, xero_clearing_account | text | Xero account codes |
| xero_tax_domestic, xero_tax_export | text | `OUTPUT2` and `ZERORATED`; confirm with `GET /TaxRates` on the organisation and with the accountant |

**bulk_tiers**: automatic quantity discounts.

| Column | Type | Rules and notes |
|---|---|---|
| min_qty | integer | Unique. Units of one product, mixing its variants, e.g. 5 and 10. |
| discount_pct | numeric(5,2) | e.g. 8.00 and 15.00 |

### Sales

**customers**: one row per buyer, with or without a login.

| Column | Type | Rules and notes |
|---|---|---|
| email | text | Unique ignoring case (unique index on `lower(email)`) |
| user_id | bigint → users | Optional, unique. Set when the customer creates a login for My Workshop. |
| first_name, last_name, company, phone | text | |
| type | choice | retail, trade, club, school |
| invoice_allowed | boolean | May pay by bank transfer on invoice |
| terms_days | integer | Optional; overrides `default_terms_days` |
| address_line1, address_line2, suburb, city, postcode | text | Default address, used to prefill checkout |
| country_code | char(2) → countries | Optional |
| marketing_consent_at | timestamptz | When they opted in at checkout; blank means no consent (Unsolicited Electronic Messages Act) |
| stripe_customer_id | text | Unique, `cus_…`. Written by the store. |
| xero_contact_id | uuid | Unique. Written by the store. |
| notes | text | |
| created_at | timestamptz | |

"Your usuals" is derived from order lines. Saved items stay in the browser.

**orders**: written only by the store. The owner works them through admin lists.

| Column | Type | Rules and notes |
|---|---|---|
| number | bigint | Unique. From a sequence starting at 10001. Shown as `KB-10001`; also the Xero invoice number. |
| customer_id | bigint → customers | `PROTECT` |
| email, first_name, last_name, company, phone | text | Snapshot |
| ship_line1, ship_line2, ship_suburb, ship_city, ship_postcode | text | Snapshot |
| ship_country_code | char(2) → countries | `PROTECT` |
| tax_treatment | choice | gst_15 or zero_rated. Snapshot of the country's zone at the time of sale. |
| shipping_service_id | bigint → shipping_services | `PROTECT` |
| shipping_service_name | text | Snapshot |
| rural | boolean | Rural surcharge applied |
| packed_weight_g | integer | Snapshot |
| items_cents, freight_cents, total_cents | integer | Snapshot of what was sent to Stripe. Check: `total_cents = items_cents + freight_cents`. |
| amount_charged_cents | integer | From Stripe `amount_total`, or the Xero total for invoice orders. A difference from `total_cents` is flagged. |
| gst_cents | integer | From the Xero invoice `TotalTax`, so it always equals the books |
| payment_method | choice | card, wallet, afterpay, bank_transfer |
| payment_status | choice | awaiting, paid, failed, cancelled. Refund state is derived from refunds. |
| disputed_at | timestamptz | Set by `charge.dispute.created` |
| invoice_due_date | date | Bank-transfer orders |
| placed_at, paid_at | timestamptz | |
| customer_note, internal_note | text | |
| stripe_checkout_session_id | text | Unique, `cs_…`. Makes the payment webhook safe to repeat. |
| stripe_payment_intent_id | text | `pi_…`; needed for refunds and disputes |
| xero_invoice_id | uuid | |
| xero_status | choice | pending, synced, error |
| xero_error, xero_synced_at | text, timestamptz | |

**order_lines**

| Column | Type | Rules and notes |
|---|---|---|
| order_id | bigint → orders | Cascades |
| line_no | integer | Unique with `order_id` |
| sku_id | bigint → skus | `PROTECT` |
| sku_code, description | text | Snapshot ("Slimline Twist Pen Kit, Chrome") |
| qty | integer | Check: `> 0` |
| unit_list_price_cents | integer | Snapshot of `skus.price_cents` |
| unit_price_cents | integer | Charged per unit after discounts: incl. GST for NZ, GST-exclusive for exports. Rounded once, and **the same cents go to Stripe and Xero**. |
| discount_reason | text | bulk 5+, bulk 10+, restock (comma-separated when combined) |
| weight_g | integer | Snapshot per unit |
| sales_account_code | text | Snapshot of the category's Xero sales account |
| committed_at | timestamptz | When stock was taken: card order paid, or invoice order placed |
| qty_backordered | integer | Units beyond stock when committed |
| qty_cancelled | integer | Check: `between 0 and qty`. Each increase writes a cancelled stock movement. |
| restock_plan_id | bigint → restock_plans | The plan this line started, or a reorder from one |

**shipments**: one per parcel. An order can have several, for example when backorders follow later.

| Column | Type | Rules and notes |
|---|---|---|
| order_id | bigint → orders | |
| carrier | choice | nz_couriers, nz_post, … |
| tracking_number | text | The tracking link is built from carrier and number |
| parcel_weight_g | integer | Actual weight |
| courier_cost_cents | integer | Optional, ex GST, for freight-margin checks |
| status | choice | packed, dispatched, delivered |
| dispatched_at | timestamptz | Setting it sends the tracking email |

**shipment_lines**: what went in each parcel.

| Column | Type | Rules and notes |
|---|---|---|
| shipment_id | bigint → shipments | Cascades |
| order_line_id | bigint → order_lines | Unique with `shipment_id` |
| qty | integer | Check: `> 0`. The store refuses more than is left to ship. |

**refunds**: money returned, for faults, damage, wrong items and cancellations only (no change-of-mind returns).

| Column | Type | Rules and notes |
|---|---|---|
| order_id | bigint → orders | |
| amount_cents | integer | Check: `> 0`. The store refuses refunds totalling more than `amount_charged_cents`. |
| reason | choice | faulty, damaged_in_transit, wrong_item, not_supplied, other |
| status | choice | pending, succeeded, failed |
| created_at | timestamptz | |
| stripe_refund_id | text | Unique, `re_…`. Blank for bank-transfer refunds. |
| xero_credit_note_id | uuid | |
| xero_status, xero_error | choice, text | |

Goods that go back on the shelf get a `returned` stock movement pointing at the refund. Money and stock are recorded separately because either can happen without the other.

**restock_plans**

| Column | Type | Rules and notes |
|---|---|---|
| customer_id | bigint → customers | |
| sku_id | bigint → skus | Unique with `customer_id`. The product must be restock eligible. |
| qty | integer | |
| every_weeks | integer | 4, 6, 8, 12 or 16 |
| next_due | date | |
| status | choice | active, paused, cancelled |
| last_reminded_at | timestamptz | |

### Built into Django

**users**: Django's `auth_user`, used for the owner's admin login, helpers' logins (with groups and permissions), and customers' logins for My Workshop. `is_staff` decides who can use the admin. Passwords are stored as hashes.

## 5. Stock ledger

| Reason | Sign | Written when | Links to |
|---|---|---|---|
| opening | + | At switch-over, from the stocktake count | |
| received | + | A delivery is recorded | reference = supplier invoice |
| sale | − | A line is committed: card order paid, or invoice order placed | order line |
| cancelled | + | `qty_cancelled` goes up (unpaid invoice, cancelled backorder) | order line |
| returned | + | Refunded goods go back on the shelf | refund |
| stocktake | ± | The stocktake screen records a difference | |
| damaged, write_off | − | Damaged, lost or written off | |

**Writing a movement.** One function does it, in one transaction:
1. Lock the SKU rows involved, in `id` order (`SELECT … FOR UPDATE`), so two transactions can't deadlock.
2. Insert the movement with `balance_after = on_hand + qty_change`.
3. Set `skus.on_hand = balance_after`.

Two payments for the last unit are therefore handled one after the other. The second still commits, because the customer has paid: its line records `qty_backordered`, `on_hand` goes negative, and the SKU shows in the *Oversold* list.

**Available versus on the shelf.** `on_hand` is stock available to sell, so it drops when an order is paid, not when it's packed. The physical count is `on_hand` plus committed units not yet shipped. The stocktake screen does this sum for you: correction = counted − (`on_hand` + committed, unshipped units).

**Checked daily.** The daily job confirms that every SKU's `on_hand` equals the sum of its movements and its latest `balance_after`, and emails an alert if not.

## 6. Derived values

Calculated when read, never stored:

| Value | From |
|---|---|
| A product's category | `subcategories.category_id` |
| "From" price | `MIN(skus.price_cents)` over the product's active SKUs |
| "Fits these kits" on a part | `product_links` where `part_id` is the part |
| "Fits kit" filter | The same links |
| Qty shipped on a line | `SUM(shipment_lines.qty)` |
| Qty still to ship | `qty − qty_cancelled − qty shipped` (counted only once committed) |
| Fulfilment status | From the lines: unfulfilled, partially shipped, shipped or cancelled |
| Refunded amount and state | `SUM(refunds.amount_cents)` where succeeded; partly or fully refunded against `amount_charged_cents` |
| Savings on an order | `SUM((unit_list_price_cents − unit_price_cents) × qty)` |
| Customer order count, lifetime spend, last order | Over the customer's paid orders |
| Low stock, oversold | `skus.on_hand` against `low_stock_threshold` and 0 |
| Tracking link | Carrier URL template plus `tracking_number` |

At this size these are cheap queries. If a list ever gets slow, the fix is an index or a database view, not a stored copy.

## 7. Flows

**Card checkout (Stripe Checkout).**
1. The browser sends `{sku, qty, restock_weeks?}[]`, the country code, the service code and the rural flag to the checkout view.
2. The view reads those SKUs from the database and never trusts browser prices. It works out:
   - bulk tiers per product, counting across variants, and the restock discount
   - unit prices in cents; for exports, `price × 20/23`, rounded per unit
   - packed weight and freight

   It refuses quantities above `on_hand` unless the SKU allows backorder.
3. It creates the Checkout Session:
   - Each line uses `price_data` with the unit amount in cents and `product_data.metadata = {sku, list_price_cents, discount_reason, restock_weeks}`. Session metadata has a 500-character value limit, so the cart doesn't go there.
   - One `shipping_options` fixed amount for the chosen service.
   - `shipping_address_collection.allowed_countries = [country]`, so freight and GST can't change after pricing.
   - `customer` when the customer already has a Stripe ID, otherwise `customer_creation: 'always'`.
4. `checkout.session.completed` with `payment_status = paid` runs one transaction:
   - finds or creates the customer by email and saves the Stripe customer ID
   - inserts the order. The unique `stripe_checkout_session_id` turns a repeated or simultaneous delivery into a no-op.
   - reads the lines with `listLineItems` (`expand[]=data.price.product`) and inserts the order lines
   - commits stock (section 5) and creates restock plans for restock lines
   - sets `payment_status = paid`, `amount_charged_cents` and `xero_status = pending`

   After the transaction, the order number is written to the PaymentIntent metadata.

   If `payment_status` is `unpaid` (a delayed method), the order is created as *awaiting* and commits on `checkout.session.async_payment_succeeded`, or becomes *failed* on `_failed`.
5. The success page asks for the order by session ID until it exists, then shows the order number.

**Xero sync** (scheduled job every 15 minutes, for orders and refunds with `xero_status` pending or error; each step is skipped if already done):
1. **Contact:** use `xero_contact_id`, or find one by email, or create one. Contact names must be unique in Xero, so on a clash append the email. Save the ContactID.
2. **Invoice:** `ACCREC`, `InvoiceNumber` and `Reference` = the order number, `Status: AUTHORISED`, `LineAmountTypes: Inclusive`.
   - One line per order line: description + SKU code, `UnitAmount` = `unit_price_cents`, `AccountCode` = `sales_account_code`, `TaxType` from `tax_treatment` and store settings.
   - One freight line on `xero_freight_account`.
   - Send `Idempotency-Key: <order number>`. Save the InvoiceID and `TotalTax` → `gst_cents`.
3. **Payment** (card orders): `PUT /Payments` for the full amount to `xero_clearing_account`, dated when paid, reference = PaymentIntent ID.
4. **Bank-transfer orders:** the invoice is due on `invoice_due_date` and emailed through Xero's email-invoice endpoint. Each run fetches the awaiting invoices in one call; when Xero shows one as paid, the order becomes *paid*.
5. **Refunds:** an `ACCRECCREDIT` credit note with the order's tax type, allocated to the invoice, plus a refund payment from the clearing account.
6. **Fees and payouts:** no code. Xero's Stripe bank feed brings charges, fees and payouts into the clearing account. A bank rule codes the fees, and payouts reconcile as transfers to the main bank account.

**Bank transfer (trade, club, school).** Only signed-in customers with `invoice_allowed` get this option.
1. The order is created as *awaiting*, its lines are committed (stock is held), and `invoice_due_date` = placed date + terms.
2. The Xero sync creates and emails the invoice.
3. The owner reconciles the deposit in Xero, and the next run marks the order *paid*. It moves into *To pack*.
4. If it's never paid: set `qty_cancelled = qty` on its lines (stock returns through cancelled movements), set `payment_status = cancelled`, and void the Xero invoice.

**Dispatch.** The owner (or a label tool) creates a shipment and its shipment lines with quantities, then adds the tracking number. Setting `dispatched_at` sends the tracking email. Lines with quantity still to ship stay in *Backorders to fill*.

**Refund.**
1. The refund is made in the Stripe dashboard.
2. `charge.refunded` / `refund.updated` upserts the refund on `stripe_refund_id`, and the Xero sync creates the credit note.
3. `charge.dispute.created` sets `disputed_at` and emails the owner. Disputes are handled by hand.

**Restock reminder.** A daily job finds active plans due within three days that haven't been reminded for this cycle. It emails a one-click reorder link (a signed token for plan, SKU and qty) and sets `last_reminded_at`. Orders from that link carry the restock discount and move `next_due` on by `every_weeks`.

## 8. Admin lists

| Table | List | Filter |
|---|---|---|
| orders | To pack | paid, not disputed, with quantity still to ship |
| orders | Awaiting payment | `payment_status = awaiting` |
| orders | Xero problems | `xero_status = error`, or `amount_charged_cents <> total_cents` |
| orders | Disputed | `disputed_at` set |
| order_lines | Backorders to fill | committed, quantity still to ship, SKU now in stock first |
| skus | Oversold | `on_hand < 0` |
| skus | Low stock | `0 <= on_hand <= low_stock_threshold`, active |
| stock_movements | Stock card | One SKU's movements, newest first |
| restock_plans | Due this week | active, `next_due <= today + 7` |

## 9. From the prototype and the current Airtable base

| Prototype (`assets/js/data.js`) | Model |
|---|---|
| `CATEGORIES` with `subs` | categories + subcategories |
| `p(cat, sub, code, name, price, opts)` | products row, `code` → `products.code` |
| `v: [[label, Δprice, weight×]]` | one skus row each, with absolute `price_cents` and `weight_g` |
| `w` | `skus.weight_g` (× variant multiplier) |
| `f` facets | filters + filter_values, except `Fits kit`, which comes from product_links |
| `s` specs | `products.specs` |
| `needs` / `spares` | product_links with kind `needs` / `spares` |
| `doc` | `products.instructions_pdf` |
| `badge`, `rc` | `badge`, `restock_eligible` |
| `a` (generated art) | Dropped; replaced by product_images |
| `assets/stock.csv` | One `opening` stock movement per SKU |
| `SHIPPING`, `PACKING_G` | shipping_services + freight_bands (kg → grams); `packing_allowance_g`; rural option → `rural_surcharge_cents` |
| `TIERS`, `LOW_STOCK`, restock 5% | bulk_tiers, store_settings |
| `DEMO_ORDERS` | orders + order_lines, for the staging copy only |

**The current Airtable base** is imported by a management command that reads a CSV export of each Airtable table and maps its columns onto these tables. It matches on SKU codes and slugs, so it can be re-run as the data is checked. At switch-over, the stocktake count becomes one `opening` movement per SKU.

## 10. Open questions

These confirm assumptions. The model works as drawn until they're answered.

1. **Packs and sets** (10-packs, the Starter Set): are they pre-packed with their own stock (assumed), or made up from parts at dispatch? If the latter, add `sku_components (sku_id, component_sku_id, qty)` and commit stock against the components.
2. **Backorder freight:** is the second parcel free to the customer (assumed: freight is charged once, on the order)?
3. **Trade pricing:** do trade, club or school customers get different prices, or only invoice terms (assumed)? Different prices would add `price_lists` and `price_list_items`, with `customers.price_list_id`.
4. **Label tool:** will a label tool (e.g. Starshipit) create shipments and tracking numbers? It would write shipments and shipment lines.
5. **Xero setup:** which revenue, freight and clearing account codes, and are there existing item codes to keep?
