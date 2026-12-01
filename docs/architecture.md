# Kauri & Brass online store: proposed architecture

**Prepared for:** Kauri & Brass · **Date:** 1 December 2026 · **Status:** proposal for discussion

**Read alongside:**
- **Clickable prototype:** https://normanthom1.github.io/kauri-and-brass/
- **Interactive data model:** https://normanthom1.github.io/kauri-and-brass/#/data-model
- **Field-by-field model:** [`docs/data-model.md`](data-model.md)

Prices were checked on 1 December 2026. US dollar prices are converted at **US$1 ≈ NZ$1.80**, the rate in November 2026.[^fx] Hosting and subscription prices exclude GST. Sources are listed at the end.

## Contents

1. [Recommendation](#1-recommendation)
2. [What the store has to do](#2-what-the-store-has-to-do)
3. [Architecture at a glance](#3-architecture-at-a-glance)
4. [Running the store yourself](#4-running-the-store-yourself)
5. [Integrations and hosting](#5-integrations-and-hosting)
6. [Data model](#6-data-model)
7. [How the main flows work](#7-how-the-main-flows-work)
8. [Operations, support and maintenance](#8-operations-support-and-maintenance)
9. [Security, privacy and compliance](#9-security-privacy-and-compliance)
10. [Running costs](#10-running-costs)
11. [Options considered](#11-options-considered)
12. [Moving from the prototype and Airtable](#12-moving-from-the-prototype-and-airtable)
13. [Risks and trade-offs](#13-risks-and-trade-offs)
14. [Delivery plan](#14-delivery-plan)
15. [Decisions needed from you](#15-decisions-needed-from-you)
16. [Using AI to save you time](#16-using-ai-to-save-you-time)

---

## 1. Recommendation

**Build the store as a single Django application with a PostgreSQL database, hosted on DigitalOcean in Sydney. Keep Stripe for payments and Xero for the books. Move your Airtable data across and cancel Airtable after launch.**

In plain terms:
- **One website does everything:** shop pages, cart, checkout, customer accounts and your back office.
- **Your back office is the Django admin.** It's a private, two-factor-protected set of screens on your own domain. There you add products, upload photos, change prices, record stock and work through orders.
- **Stripe** takes payment on its own secure page.
- **Xero** gets one invoice per order automatically.

**Why this approach:**
1. **One system, not several.** The shop, the back office and the data are one application with its own database. Stripe and Xero are the only outside services it relies on, so there's little glue between systems to break.
2. **Cheaper to run.** Replacing Airtable saves about NZ$100 a month, and the whole platform costs about **NZ$70 a month** in fixed costs (section 10).
3. **Stock you can trust.** A real database handles two orders at the same moment correctly, records every stock change, and keeps years of orders without archiving.
4. **You stay in control.** Products, SKUs, prices, stock, descriptions, photos, instruction PDFs, part links, freight rates and settings are yours to change. There's no code change and no rebuild: a change is live when you press Save.
5. **No lock-in.** The software is open source with no licence fees. Your data sits in a standard database that you can export at any time, and the code is in your GitHub account. Any Django developer can take it over, and it can move to another host in a day.
6. **It suits how it will be built and maintained.** That's one part-time developer working with AI coding tools. Django is mature, conventional and very well documented, which is the kind of codebase those tools read and change reliably (section 11.5).

The recommendation is **standard Django, not the Django Oscar e-commerce framework** (section 11.3).

### What you will own

| | Where it lives |
|---|---|
| Website code | A GitHub repository owned by the business. Django and the add-ons are open source (BSD and MIT licences), so there are no licence fees. |
| Store data | A PostgreSQL database in the business's DigitalOcean account: products, stock, customers and orders. You can export any list to a spreadsheet from the admin, and a full copy is saved every night. |
| Photos and PDFs | File storage in the same DigitalOcean account |
| Payments | Your Stripe account, as now |
| Accounts | Your Xero organisation, as now |
| Domain and email sending | Registered to the business |

The developer is an invited collaborator on each account, so nothing depends on one person's login.

### What you will pay for

- **Fixed:** about **NZ$70 a month**. That's hosting (about NZ$55), the Xero connection (NZ$10) and the domain (about NZ$4). Email is free at your volumes.
- **Per order:** Stripe's fees, the same as you'd pay under any option. For example, 2.65% + NZ$0.30 on a New Zealand card.
- **Optional:** a courier label tool, a paid email plan if volume grows, and the AI workflows (about NZ$35–70 a month).
- **Development** is quoted separately.

Section 10 has the detail.

### How you will manage it

You work in one place, the admin, which runs in any browser, including on a phone:

| Task | Where |
|---|---|
| Add or change products, SKUs, prices, photos, PDFs and part links | Admin |
| Record deliveries, stocktakes and backorder dates | Admin |
| Pack and dispatch orders (customers get tracking emails automatically) | Admin, plus a label tool if you use one |
| Change freight bands, bulk tiers, discounts and other settings | Admin |
| Refund an order | Stripe dashboard (the store and Xero update themselves) |
| Reconcile and report | Xero, as now |

Section 4 shows what's built in and what needs building.

## 2. What the store has to do

From your feedback on the prototype and how the business runs today:

- **Link parts properly.** Each kit lists the bushings, drill bit, mandrel, spare tubes, refills and instructions it needs, and every part lists the kits it fits. A link is entered once and shows in both places.
- **Charge freight by weight, every time.** There's no free-shipping threshold, and big, light items use their cubic weight.
- **No change-of-mind returns.** Faulty, damaged or wrong items are put right, as the Consumer Guarantees Act requires.
- **Ship the next working day.**
- **Never sell stock you don't have,** but allow backorders on lines you choose, showing a due date.
- **Keep Stripe and Xero,** and replace manual Excel invoicing.
- **Serve repeat and trade buyers:** usuals, one-tap reorder, quick order by SKU or a pasted list, automatic bulk pricing, and pay-on-invoice for clubs and schools.
- **Get GST right:** 15% on New Zealand sales, zero-rated for exports.
- **Routine changes are yours to make,** without a developer.
- **Suit a part-time business:** low monthly costs and little upkeep.

**Not in scope for launch** (all can be added later): product reviews, gift cards, charging in foreign currencies (prices can display in AUD/USD, but checkout charges NZD), and marketplace channels.

## 3. Architecture at a glance

```mermaid
flowchart LR
  C(["Customer"]) -->|"browse, cart, account"| APP
  O(["You"]) -->|"admin: products, stock, orders"| APP
  subgraph DO["DigitalOcean, Sydney"]
    APP["Django app<br/>shop pages, admin, Stripe webhooks"]
    JOBS["Scheduled jobs<br/>Xero sync, reminders, digest, backups"]
    DB[("PostgreSQL<br/>system of record")]
    FILES[("File storage<br/>photos, PDFs, nightly exports")]
  end
  APP <--> DB
  JOBS <--> DB
  APP --> FILES
  JOBS --> FILES
  APP -->|"Checkout Session"| S["Stripe"]
  C -->|"pays on Stripe's page"| S
  S -->|"webhooks: paid, refunded, disputed"| APP
  JOBS -->|"contacts, invoices, payments, credit notes"| X["Xero"]
  S -->|"bank feed: charges, fees, payouts"| X
  APP -->|"dispatch, backorder, account emails"| E["Email service"]
  JOBS -->|"restock reminders, digest, alerts"| E
```

| Component | What it does | Where it runs |
|---|---|---|
| Django app | Shop pages, cart and checkout, customer accounts ("My Workshop"), the admin, and Stripe's notifications | DigitalOcean App Platform, Sydney: one small container |
| Database | All store data | DigitalOcean Managed PostgreSQL, Sydney, with daily backups |
| Scheduled jobs | Every 15 minutes: send new orders to Xero and check for paid invoices. Daily: restock reminders, the morning digest, cross-checks against Stripe and the stock ledger, and a database export. | The same code, run on a timer by App Platform |
| File storage | Product photos, instruction PDFs and the nightly exports | DigitalOcean Spaces, with its built-in content delivery network |
| Stripe | Hosted checkout, payments, refunds, receipts, fraud screening | Stripe |
| Xero | Contacts, invoices, payments, credit notes, GST, bank reconciliation | Xero |
| Email service | Dispatch and tracking, backorder updates, restock reminders, password resets, alerts | Resend (or Postmark) |
| Label tool (optional) | Courier labels and tracking numbers | e.g. Starshipit |
| GitHub | Source code, automated tests, change history | GitHub |

**Technology stack**

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Python 3.13 and Django 5.2 LTS** | Long-term support release with security fixes until April 2028. Moves to Django 6.2 LTS (due April 2027, supported until April 2030) during 2027.[^django] |
| Database | **PostgreSQL**, managed by DigitalOcean | |
| Back office | **Django admin**, built in | Section 4 |
| Pages | **Django templates** made from the prototype's HTML and CSS. The prototype's small JavaScript pieces (cart, search and filters, quick order, freight estimate) are reused. | No separate front-end app and no JavaScript build step |
| Payments | Stripe Checkout through Stripe's official Python library[^libs] | |
| Accounting | Xero API through a Custom Connection, using plain web requests | The few Xero calls needed don't justify a larger library |
| Add-ons | `whitenoise` (static files), `Pillow` (image resizing), `django-storages` (file storage), `django-import-export` (spreadsheet import and export), `django-otp` (two-factor sign-in), `gunicorn`, `psycopg` | All open source and long established[^libs] |
| Tests | `pytest-django`, plus the prototype's Playwright browser checks | |
| Deliberately left out | Task queues (Celery, Redis), a separate front end (React or Next.js), an API layer (REST or GraphQL), a content management system (Wagtail), an e-commerce framework (Oscar), a search server | None is needed at this size. Each can be added later if a real need appears. |

**Prototype versus production.** The prototype is a single-page app with `#/` addresses so it can run on GitHub Pages. In production each product and category is a real page (for example `/p/slimline-twist-pen-kit/`). Each page has its own title, description and structured product data (price, availability), and a sitemap lists them all, so search engines index the catalogue properly. The design carries over unchanged.

## 4. Running the store yourself

The Django admin is the back office. It's a set of list and edit screens:
- **Lists** have search, filters and sortable columns.
- **Edit forms** check what you type before saving.
- Every record keeps a **history** of who changed what and when.
- It works in any browser, including on a tablet or phone.

You get your own login, and helpers can have their own with limited permissions at no extra cost.

### 4.1 What you can do without a developer

| Task | How it works |
|---|---|
| **Add a product** | Products → Add. Fill in the name, category, description and specs, then add its SKUs (option, price, weight, backorder) in the table at the foot of the page. Upload photos and the instructions PDF, pick its filter values and tick *Active* when it's ready to go live. |
| **Change prices** | Edit prices directly in the SKU list. For many at once, export the list to a spreadsheet, change it and import it back. You see a preview of every change before it's applied. |
| **Photos** | Upload on the product page, set the order and alt text. Photos are resized for the web automatically. |
| **Instruction PDFs** | Upload on the product page. They're linked from the product and from every spare part that fits it. |
| **Part links** | On a kit, add a row for each linked part: type to find the part, and mark it *Needs* or *Spares*. The parts show "Fits these kits" on the website automatically. |
| **Filters and badges** | Add filter values (tube size, plating and so on) or new filters, and pick a badge from the list |
| **Receive stock** | Add a stock movement: SKU, quantity, "Received" and the supplier invoice number. For a large delivery, import a spreadsheet. |
| **Stocktake** | Enter the counted figures on the stocktake screen. The store records the differences as corrections. |
| **Backorders** | Tick *Backorder* and set a due date on a SKU. The *Backorders to fill* list shows which orders are waiting. |
| **Pack and dispatch** | Open the *To pack* list and print the packing slip. Then add a shipment with its tracking number, and the customer gets the tracking email. |
| **Freight rates** | Edit a shipping service's weight bands on one page |
| **Settings** | One *Store settings* page holds the bulk tiers, restock discount, packing allowance, rural surcharge, low-stock level, invoice terms and Xero account codes |
| **Customers** | Set trade, club or school type, invoice terms and restock plans |
| **Content pages** | Edit About, Shipping, Returns and similar pages |
| **Undo a mistake** | Each record's history shows earlier values. A SKU that has ever sold can't be deleted, only made inactive. |

**These still need a developer:**
- new fields the website should show
- new features (gift cards, for example)
- changes to payment methods or to how Stripe and Xero are connected
- design changes

### 4.2 What Django provides and what is built

| Need | Built into Django | Established add-on | Custom work |
|---|---|---|---|
| Edit categories, products and SKUs, with SKUs on the product page | Yes: forms and inline tables | | Configuration only |
| Lists with search, filters, sorting and history | Yes | | Configuration only |
| Edit prices in the list | Yes | | Configuration only |
| Bulk actions (activate, deactivate) | Yes | | Small: a "raise prices by %" action |
| Spreadsheet export and import with preview | | `django-import-export` | Configuration only |
| Photo and PDF upload | Yes: file fields | `django-storages`, `Pillow` | Small: web-sized copies, thumbnails in lists |
| Part links with search-as-you-type | Yes: an inline table with autocomplete | | Small: "Fits these kits" on the website |
| Filters and filter values | | | Small: two tables |
| Stock ledger, *Oversold* and *Low stock* lists | Lists and filters, yes | | Medium: the ledger and locking rules (section 6), and the stocktake screen |
| Order lists: *To pack*, *Awaiting payment*, *Xero problems*, *Backorders to fill* | Yes: filtered lists | | Small |
| Packing slip and pick list | | | Small: printable pages |
| Dispatch with tracking email | The shipment form, yes | | Small: send the email on dispatch |
| Store settings page | Yes | | Small: a single-row settings table |
| Staff logins, permissions, change history | Yes | | None |
| Two-factor sign-in | | `django-otp` | Small |
| A home page with today's counts (to pack, oversold, Xero problems) | | | Small |
| Content pages (About, Shipping, Returns) | Yes: "flat pages" | | Configuration only |

Most of the back office is configuration of what Django already has.[^django-admin] The custom parts are small and conventional. The larger pieces of the project are elsewhere: the storefront (from the prototype), checkout, the stock rules and the Xero link. Every option needs those.

**An honest note on the look.** The Django admin is plain and functional, not as polished as Shopify's. If you find it hard going, a modern theme called Unfold (MIT licence, free) can be added in a day or two without changing how anything works.[^libs] We'll decide after you've used the admin with your own products in the first build stage.

## 5. Integrations and hosting

### 5.1 Stripe: payments

**Stripe Checkout** is Stripe's hosted payment page. It takes cards, Apple Pay, Google Pay and Afterpay. Card details go straight to Stripe, so the store qualifies for the simplest card-security self-assessment (PCI DSS SAQ A).

**Prices can't be tampered with.**
1. The browser sends only SKUs, quantities, the delivery country and the shipping service.
2. The store re-reads prices, bulk tiers, weights and stock from the database and works out freight.
3. It builds the Stripe session from those numbers, so editing a price in the browser achieves nothing.
4. Checkout only accepts addresses in the country chosen in the cart, so freight and GST can't change after pricing.

**Orders are built from what Stripe charged.** Each Stripe line carries its SKU, and the order is written from the paid session.

**Webhooks** are Stripe's notifications to the store. Each one's signature is checked, and each is processed so that a repeat does nothing:

| Event | What happens |
|---|---|
| `checkout.session.completed` | Create the order and commit its stock |
| `checkout.session.async_payment_succeeded` / `_failed` | Handle delayed payment methods |
| `charge.refunded` / `refund.updated` | Record the refund |
| `charge.dispute.created` | Flag the order and alert you |

Stripe retries a failed notification for up to three days. A daily job also checks that every paid checkout has an order.

**Included with Stripe, no extra build:** email receipts, promotion codes (if you want discount codes), recovery links for abandoned checkouts (with the customer's consent), Radar fraud screening, and refunds from the Stripe dashboard.

**IDs kept on store records:** Customer (`cus_…`), Checkout Session (`cs_…`, the matching key for orders), PaymentIntent (`pi_…`) and Refund (`re_…`).

**Afterpay is expensive.** Through Stripe it costs 6% + NZ$0.30 per order, against 2.65% + NZ$0.30 for a New Zealand card.[^stripe] Whether to offer it is a decision for you (section 15).

### 5.2 Xero: accounting

**Connection.** A Xero Custom Connection: a server-to-server link with no logins that expire. Xero lists it at NZ$10 a month ex GST.[^xero] Xero changed its general API pricing in March 2026, so confirm the price when the connection is set up.

**For every order**, the 15-minute job:
1. **Finds or creates the contact,** by email, and saves its ID on the customer.
2. **Creates the sales invoice:**
   - The invoice number is the order number.
   - Each item is a line at the price actually charged, coded to the sales account for its category, so your profit and loss shows sales by category.
   - Freight is its own line, coded to freight income.
   - Lines use GST on Income (15%) for New Zealand and zero-rated for exports, with amounts GST-inclusive.
3. **Records the payment** (card orders) into a "Stripe" clearing bank account in Xero.

**Refunds** become a credit note allocated to the invoice, plus a refund payment from the clearing account.

**Fees and payouts** need no custom code. Xero's Stripe bank feed brings Stripe charges, fees and payouts into the clearing account:
- Charges match the payments created above.
- A bank rule codes the fees.
- Each payout reconciles as a transfer to your main bank account.

**Bank transfer on invoice** (trade customers, clubs, schools):
1. The invoice is created on your terms within 15 minutes of the order, and Xero emails it.
2. You reconcile the deposit in Xero as usual.
3. The next job run sees the invoice is paid, and the order moves to *To pack*.

**Reliability.**
- Every order shows its Xero status.
- Failures retry every 15 minutes, appear in the *Xero problems* list and email an alert.
- Each order is sent with a unique key, so a retry can't post it twice.
- Xero's limit of 60 calls a minute is far above this volume.

**GST.** Xero calculates GST from the lines, and the order's GST figure is copied back from Xero, so the store and the books always agree. Account codes and tax types are on the *Store settings* page, to confirm with your accountant.

**Xero doesn't have to hold up launch.** If the rest is ready first, the store can open with card payments while the Xero link is finished. In the meantime, card sales go into Xero as they would today, and trade invoices are done the current way.

### 5.3 Hosting

**DigitalOcean, all in the Sydney region:**[^do-regions]
- **App Platform** runs the application and the scheduled jobs.[^do-app] It deploys automatically when a tested change reaches GitHub, can roll back to the previous release, and looks after the server's operating system and security certificates.
- **Managed PostgreSQL** is the database, with daily backups and point-in-time recovery.[^do-db] Confirm the recovery window when it's set up.
- **Spaces** is file storage for photos, PDFs and exports. It includes a content delivery network, so images load quickly anywhere.[^do-spaces]

**Why DigitalOcean in Sydney:**
- **Closest region.** Sydney is DigitalOcean's nearest region to New Zealand.
- **One provider, one bill,** with no servers to patch.
- **Portable.** The app is packaged as a standard container, so it can move to another host (Render, Fly.io or a plain server) without code changes.

**The cheaper alternative** is Render's Singapore region with Cloudflare R2 for files.[^render] It works out about NZ$30 a month cheaper, but there are two catches:
- Singapore is roughly four times as far from Auckland as Sydney, so every page takes longer to arrive.
- Files would sit with a second provider.

The saving isn't worth those for a New Zealand store.

**Not needed:** a separate content delivery network in front of the app, a cache server or a task queue.

### 5.4 Email

| Email | Sent by |
|---|---|
| Payment receipt | Stripe |
| Invoice | Xero |
| Dispatch with tracking | The store |
| Backorder updates | The store |
| Restock reminders | The store |
| Account emails (password reset) | The store |
| Morning digest and alerts (to you) | The store |

The store sends through a transactional email service using Django's standard email settings, so the provider can be swapped by changing a setting:
- **Resend's free plan** (3,000 emails a month, at most 100 a day) covers expected volumes.[^email]
- **Postmark** (US$15 a month for 10,000) is the step up if volume grows or delivery needs improving.

Mail is sent from your domain, set up with SPF, DKIM and DMARC so it lands in inboxes rather than spam.

### 5.5 Shipping labels and freight rates

A label tool is optional; Starshipit is common in New Zealand. It can create shipment records with tracking numbers automatically. Without one, you type the tracking number into the shipment.

Freight rates are weight bands in the admin, updated when your courier's rates change. Live courier-rate APIs aren't worth the complexity at this size.

### 5.6 What happens where

| Event | Store (database and admin) | Stripe | Xero | Email |
|---|---|---|---|---|
| You change a product or price | You edit; live on save | | | |
| A stock delivery arrives | You add a "Received" movement | | Supplier bill entered as now | |
| Card order paid | Customer, order and lines written; stock committed | Session paid | Contact, invoice, payment (within 15 min) | Stripe receipt |
| Bank-transfer order placed | Order written; stock committed | | Invoice created; Xero emails it | |
| Deposit reconciled | Order becomes Paid | | You reconcile | |
| Dispatch | Shipment with tracking | | | Tracking email |
| Refund | Refund recorded | You refund in Stripe | Credit note and refund payment | |
| Stripe payout | | Payout sent | Bank feed reconciles | |

## 6. Data model

The store's data lives in **21 PostgreSQL tables, plus Django's built-in user accounts**. The [interactive diagram](https://normanthom1.github.io/kauri-and-brass/#/data-model) lets you select any table to trace its links, and [`docs/data-model.md`](data-model.md) defines every column, constraint and flow.

| Group | Tables | Holds |
|---|---|---|
| Catalogue | Categories, Subcategories, Products, Product links, Product images, Filters, Filter values, SKUs | Everything on the website. Price, weight and stock live on each SKU. |
| Stock | Stock movements | Every change in stock: opening counts, deliveries, sales, cancellations, returns, stocktake corrections, damage |
| Shipping and settings | Countries, Shipping services, Freight bands, Store settings, Bulk tiers | Zones and GST treatment, freight bands, discounts, thresholds, Xero account codes |
| Sales | Customers, Orders, Order lines, Shipments, Shipment lines, Refunds, Restock plans | Written by the store; you work them through admin lists |
| Built into Django | Users | Your admin login, helpers' logins and customers' logins |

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

*Store settings* and *Bulk tiers* stand alone.

**The rules the model is built on:**

1. **One link, both directions.** Each part link is one row in *Product links*: the kit, the part, and whether the part is *Needed* (bushings, drill, mandrel) or a *Spare* (tubes, refills, mechanisms). The kit shows "Complete the kit" and its spares, and the part shows "Fits these kits", from the same row. The website's "Fits kit" filter comes from the same links, so nothing is entered twice.
2. **Stock is a ledger.** Every change is a stock movement, sales included, and movements are never edited. A SKU's *On hand* figure changes only in the same database transaction as the movement, with the SKU locked while it's checked. If two customers pay for the last unit at the same moment, the orders are handled one after the other: the second becomes a backorder and is flagged. A daily check confirms every SKU still matches its ledger.
3. **Orders are snapshots.** An order copies the names, address, GST treatment, prices, weights and Xero account codes at the moment of sale. Later changes never alter past orders.
4. **The same cents go everywhere.** Money is stored as whole cents and rounded once. The identical figures go to Stripe and Xero, so the charge and the invoice always match, and any order where they don't is flagged.
5. **Each fact is stored once.** Shipped quantities, fulfilment and refund status, "from" prices and customer totals are worked out from the underlying rows when needed, so they can't drift out of step.
6. **Every outside record is traceable.** Customers, orders and refunds store their Stripe and Xero IDs, so any record can be found from either side.
7. **Payment and fulfilment are separate.** "Paid but half shipped" or "shipped but awaiting a bank transfer" needs no special case, and each parcel records exactly what it carried.
8. **The database enforces the basics.** SKUs and web addresses are unique, and every SKU has a price and weight. Links must point at real records, and a SKU with sales can't be deleted. Mistakes are caught when you press Save.

**Your existing data.** Your current Airtable data is exported and imported by a script. The import runs repeatedly during the build so you can check it, then once more at switch-over, when the stocktake count becomes each SKU's opening stock. The 135 products in the prototype are samples only.

## 7. How the main flows work

### Card order

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant W as Store (Django)
  participant D as Database
  participant S as Stripe
  participant J as Scheduled job
  participant X as Xero
  C->>W: Checkout: SKUs, quantities, country, service
  W->>D: Read live prices, weights, stock
  W->>S: Create Checkout Session (lines + freight)
  S-->>C: Hosted payment page
  C->>S: Pays
  S->>W: Webhook: checkout.session.completed
  W->>D: One transaction: customer, order, lines, stock movements
  S-->>C: Return to the store's thank-you page
  W-->>C: Order number and summary
  J->>D: Find orders not yet in Xero (every 15 min)
  J->>X: Contact, invoice, payment
  J->>D: Save Xero IDs and GST
```

**If the customer returns before Stripe's notification arrives,** the thank-you page waits a moment for the order.

**If the store or its database is down,** the shop is unavailable and no payments are taken. Stripe keeps retrying the notifications for paid orders, and they're written once the store is back.

### Bank transfer on invoice

1. Only signed-in trade, club or school customers with invoice terms see this option.
2. The order is written with its stock committed, and within 15 minutes Xero emails the invoice.
3. When you reconcile the deposit in Xero, the order becomes Paid and moves to *To pack*.
4. If an invoice is never paid, cancelling the order lines releases the stock, and the Xero invoice is voided.

### Dispatch and backorders

1. You pack from the *To pack* list and add a shipment with its tracking number (or the label tool does it).
2. The customer gets a tracking email.
3. Lines not yet fully shipped stay in *Backorders to fill*. When stock arrives, the morning digest tells you which orders can now be completed.

### Refunds

Refunds are only for faults, damage, wrong items or cancellations.
1. You refund in the Stripe dashboard. The store records the refund, and Xero gets a credit note and refund payment automatically.
2. If the goods go back on the shelf, you add a "Returned to stock" movement.

### Restock reminders

1. A customer who chose "Restock every N weeks" gets an email shortly before it's due.
2. The email has a one-click reorder link with the 5% discount.
3. Ordering from it moves the next due date on.

### Stock deliveries and stocktakes

- **Delivery:** one "Received" movement per SKU, a spreadsheet import, or approve the drafted ones from a supplier invoice (section 16).
- **Stocktake:** enter the counts on the stocktake screen. The differences are recorded as corrections, and the website updates straight away.

## 8. Operations, support and maintenance

### Your routine

| When | Task | Where | Effort |
|---|---|---|---|
| Daily | Pack and dispatch | Admin *To pack* list (plus label tool) | As now |
| Daily | Check the morning email: orders to pack, oversold SKUs, Xero problems, backorders now fillable | Email and admin | 2–5 minutes |
| As stock arrives | Record deliveries | Admin, or approve AI-drafted movements | Minutes |
| Weekly | Reconcile the Stripe feed and bank | Xero | Mostly one-click matching |
| Monthly | Review low stock and reorders; update backorder dates | Admin lists | 15–30 minutes |
| When courier rates change | Update freight bands | Admin | Minutes |
| Yearly | Stocktake | Admin stocktake screen | As long as the count takes |

There's no yearly archive.

### The developer's routine

It's a real, ongoing cost to plan for.

| When | Task | Effort |
|---|---|---|
| Monthly | Apply security updates to Django and the add-ons. Update requests arrive automatically, and the tests run on each one. | 1–2 hours |
| Quarterly | Test-restore a backup; review error reports | About 1 hour |
| Every two to three years | Move to the next long-term-support version of Django (next: 5.2 to 6.2, during 2027) | 1–3 days |
| As needed | New features and changes | Quoted |

That's roughly **2–4 hours a month** of routine upkeep, best covered by a small support arrangement (section 15).

### Monitoring and alerts

- **Immediate email to you and the developer** when:
  - the store hits an error (Django emails a report)
  - a Stripe notification can't be processed
  - a Xero sync still fails after retries
  - an order's charge and invoice disagree
  - the daily checks find a paid checkout without an order, or a SKU whose stock doesn't match its ledger
- **Morning digest** with the day's work and anything needing attention.
- **DigitalOcean alerts** if a deploy fails or the app restarts, plus an uptime check on the shop and checkout.
- Stripe's and Xero's own dashboards show their side.

### Backups and recovery

- The managed database keeps **daily backups with point-in-time recovery**.
- A **nightly export** of the whole database goes to file storage and is kept for 30 days.
- Any list can be **exported to a spreadsheet** from the admin.
- **Stripe and Xero** are independent records of every payment and invoice. In the worst case, orders can be rebuilt from them.
- **Code and release history** live on GitHub, and App Platform can roll back to the previous release.

### Ownership

Every account is in the business's name: domain, DigitalOcean, Stripe, Xero, GitHub and the email service. The developer is an invited collaborator.

### How a change ships

1. The change is made on a branch.
2. Automated tests run on GitHub.
3. You review larger changes on a temporary staging copy, which uses Stripe test mode and Xero's demo company and costs a few dollars for the days it runs.
4. The change is merged and deploys automatically. Database changes are made in a backwards-compatible way, so the code can be rolled back.

### Keeping the code maintainable

The codebase is set up so that the developer, AI coding tools and any future developer can work on it safely:
- **Standard Django layout,** with one app per area: catalogue, stock, shipping, orders, accounts and integrations.
- **Business rules in plain, named functions** rather than hidden behind automatic triggers. For example, stock changes only through one "record stock movement" function.
- **A conventions file in the repository** (`CLAUDE.md`). It states the rules: money in cents, orders as snapshots, stock only through the ledger, and how to run the tests. AI tools and new developers read it first.
- **Automated tests** for money, freight, GST, stock, Stripe notifications and Xero invoices, plus the prototype's 100-plus browser checks.
- **Automatic formatting and linting,** and automatic dependency-update requests.

### Growth

The design has plenty of headroom for this business. Signs it needs more:
- **Sustained growth well past 50–100 orders a day:** a larger app container or database. That's a settings change costing about US$12–30 a month more.
- **Thousands of products:** move search from the browser to PostgreSQL's built-in full-text search.

**Easy additions later:** discount codes (built into Stripe), abandoned-checkout emails, product reviews (a third-party widget), live courier rates, charging in other currencies, wholesale price lists, and holding stock during checkout.

## 9. Security, privacy and compliance

- **Payments:** Stripe-hosted, so the store never handles card numbers (PCI DSS SAQ A).
- **The admin:**
  - two-factor sign-in
  - staff permissions limited to what each person needs
  - admin screens at a non-obvious address
- **The application:**
  - Django's built-in protections against the common web attacks (cross-site request forgery, cross-site scripting, SQL injection and clickjacking)[^django-security]
  - HTTPS only
  - Django's deployment safety check run on every release
  - monthly security updates
- **Secrets:** Stripe, Xero and email credentials are stored as encrypted settings on App Platform, never in the code. Every Stripe notification is signature-checked.
- **Privacy Act 2020:**
  - Customer data is held overseas: the store's database in Australia, plus Stripe, Xero and the email service. The privacy policy will say so.
  - The store collects only what an order needs.
  - Orders are kept for seven years, as tax record-keeping rules require.
- **Marketing email:** only with opt-in consent, recorded on the customer with its date (Unsolicited Electronic Messages Act 2007).
- **Consumer law:**
  - faulty-goods remedies under the Consumer Guarantees Act are unaffected
  - no change-of-mind returns is lawful when clearly stated before purchase
  - prices are shown including GST
- **GST:** Xero invoices carry the required taxable supply information. Confirm the tax types and account codes with your accountant before launch.

## 10. Running costs

All figures are indicative, and hosting and subscription prices exclude GST. Check current pricing before committing. US dollars are converted at US$1 ≈ NZ$1.80.

### 10.1 Fixed monthly costs

| Item | Plan | US$ a month | NZ$ a month |
|---|---|---|---|
| Application hosting | DigitalOcean App Platform, 1 vCPU, 1 GiB, Sydney[^do-app] | 10 | 18 |
| Database | DigitalOcean Managed PostgreSQL, 1 GiB, Sydney, with backups[^do-db] | 15 | 27 |
| File storage | DigitalOcean Spaces: 250 GiB storage and 1 TiB transfer, with CDN[^do-spaces] | 5 | 9 |
| Scheduled jobs | Billed by the second while running | under 1 | 1 |
| **Hosting subtotal** | | **about 31** | **about 55** |
| Xero Custom Connection | Listed by Xero in NZ$[^xero] | | 10 |
| Email | Resend free plan[^email] | 0 | 0 |
| Domain | `.co.nz`, about NZ$30–50 a year | | 4 |
| **Total** | | | **about NZ$70** |

Cancelling Airtable (about NZ$100 a month) more than covers the whole platform.

### 10.2 Transaction fees (Stripe)

| Payment | Fee[^stripe] |
|---|---|
| New Zealand card | 2.65% + NZ$0.30 |
| International card | 3.5% + NZ$0.30, plus 2% if currency conversion is needed |
| Afterpay | 6% + NZ$0.30 |
| Dispute | NZ$25 each |

For example, an NZ$80 order paid by New Zealand card costs NZ$2.42 in fees, and NZ$5.10 by Afterpay. Stripe charges no monthly fee. These fees are the same under every option except Shopify Payments.

### 10.3 Optional costs

| Item | Cost | When |
|---|---|---|
| Paid email plan | Postmark US$15 (about NZ$27) or Resend Pro US$20 (about NZ$36) a month[^email] | Over 100 emails a day, or if deliverability needs it |
| Label tool | Priced by volume | If you choose one |
| AI workflows | About US$20–40 (NZ$36–72) a month | Section 16 |
| Larger container or database | About US$12–30 a month more | Only if traffic grows a lot |
| Temporary staging copy | A few dollars for the days it runs | Pre-launch testing and larger changes |
| Admin theme (Unfold) | Free | If the standard admin is hard going |

### 10.4 Compared with the alternatives

These are fixed monthly costs, excluding transaction fees and development.

| Option | Fixed monthly | Notes |
|---|---|---|
| **Recommended: Django and PostgreSQL** | **about NZ$70** | |
| Django Oscar | about NZ$70–100 | Same hosting; may need a larger container |
| Headless platform (Saleor, Medusa) | about NZ$100–250 | Separate storefront hosting plus queue and cache services, or the vendor's cloud plan |
| Shopify Basic (ruled out by you) | NZ$59–65, plus apps and a Xero connector (about NZ$13) | A 2% fee on every sale on Basic if you keep Stripe instead of Shopify Payments[^shopify] |

**An honest comparison with Shopify.** The fixed cost here is close to Shopify Basic's subscription. The case for building your own isn't the monthly bill. It's:
- owning the system and its data
- having no platform to be locked into
- doing the specific things you need (part links, weight bands, quick order, trade invoicing) natively rather than through apps

The cost of that is development time and an ongoing developer relationship (section 13).

## 11. Options considered

### 11.1 The options

- **A. Recommended:** Django with PostgreSQL and the Django admin, plus Stripe and Xero.
- **B. Django Oscar:** the Oscar e-commerce framework on Django and PostgreSQL, plus Stripe and Xero.
- **C. Headless commerce platform:** Saleor (Python, GraphQL) or Medusa (Node.js), with a separate storefront app.
- **Ruled out by you:** Shopify, because of its long-term subscription costs, platform lock-in and customisation limits.
- **Not recommended:**
  - WooCommerce: WordPress and plugin upkeep, in a different language from the developer's
  - a no-code stack: fragile automations and per-task fees

### 11.2 How they compare

| | **A. Django (recommended)** | B. Django Oscar | C. Headless platform |
|---|---|---|---|
| Initial development | **Medium** | Medium to high: learning Oscar, then reshaping it to fit | High: an API, its dashboard and a separate storefront |
| Fixed monthly cost | **About NZ$70** | About NZ$70–100 | About NZ$100–250 |
| Ongoing maintenance | **Low to medium:** one app, framework updates | Medium: Oscar's upgrades must keep pace with Django's | High |
| Your independence for routine changes | **High (Django admin)** | High (Oscar's dashboard) | High (vendor dashboard) |
| Flexibility | **High** | Medium: changes go through Oscar's override system | High, but heavy |
| Lock-in | **Low** | Low, but tied to Oscar's data model | Low to medium |
| Fit with AI-assisted development | **Excellent** | Fair | Fair to poor |

All three keep stock correct with database transactions, and all scale far beyond this business's needs.

### 11.3 Standard Django or Django Oscar?

Django Oscar is a mature, BSD-licensed e-commerce framework. Its latest release, 4.2.1 (September 2026), supports Django 4.2, 5.2 and 6.0.[^oscar] It provides:
- a catalogue with product types, attributes and parent/child variants
- partners and stock records
- baskets and a checkout pipeline
- an offers and vouchers engine
- order management and customer accounts
- weight-based shipping bands
- its own staff dashboard, separate from the Django admin

Against this store's requirements:

| Requirement | Oscar | Standard Django |
|---|---|---|
| Products and variants | Yes, in a more general form than needed | Simple models, small |
| Weight-band freight | Yes | Small |
| Bulk tiers (5+, 10+) | Through the offers engine: powerful, but complex for two tiers | A short function |
| Needs and Spares, both directions | Partly: "recommended products" works one way | Built-in many-to-many links |
| Backorders with due dates | Partly, through availability rules written in code | Small |
| Quick order by SKU or pasted list | No | From the prototype |
| Stripe Checkout | No: write it | Write it |
| Xero | No: write it | Write it |
| Trade invoice terms | No: write it | Write it |
| Restock reminders | No: write it | Write it |
| GST inclusive, zero-rated exports | Write a tax "strategy" class | Write it |
| Back office | Oscar dashboard, customised by overriding it | Django admin, configured |
| Storefront | Oscar's templates, restyled to match the prototype | The prototype's templates directly |

**Verdict: standard Django.** Oscar's strengths are aimed at larger, more varied shops: several suppliers' stock records, flexible attributes, a promotions engine and a generic checkout. Most of what makes this store distinctive isn't in Oscar. Adding it means working through Oscar's customisation system, which works by "forking" its apps and overriding classes that are loaded indirectly.[^oscar] That's harder for people and AI tools to follow than plain Django models and views.

Upgrades also wait on Oscar. Django 6.1 came out in August 2026, but Oscar's latest release doesn't yet list it as supported. This store needs 21 tables, and they're already designed, so building them directly is less work than adapting Oscar's much larger general-purpose schema.

### 11.4 Other alternatives

- **Saleor** is Python-based but "headless": a GraphQL API with a React dashboard and a separate storefront. It needs background workers and a cache service. That's three things to host and maintain where Django needs one.
- **Medusa** is a capable headless platform with a good admin. But it's in Node.js rather than the developer's Python, and it also needs a separate storefront.
- **Wagtail** (a content management system on Django) suits content-heavy sites. This store has a handful of content pages, which Django's built-in flat pages cover.
- **Shopify** was ruled out by you. For reference, Basic is NZ$59 a month billed yearly or NZ$65 monthly, with a 2% fee on Basic when using Stripe instead of Shopify Payments.[^shopify]
- **WooCommerce and no-code stacks** aren't recommended, for the reasons in 11.1.

### 11.5 AI-assisted development

The store will be built and maintained mostly with Claude Code. That favours established frameworks, predictable conventions, good documentation and a codebase that can be tested quickly on one machine.

| | Django | Oscar | Headless platform |
|---|---|---|---|
| Conventions | Strong and stable for over 20 years: models, admin, views, templates, migrations | Django's, plus Oscar's own layer of indirection | The platform's own, across several codebases |
| Documentation and examples | Among the most extensive of any web framework | Good, much smaller | Good, smaller |
| Testing on one machine | The whole store, including a real database | The whole store | Several services to run |
| How reliably AI tools change it | High: conventional code is what these tools handle best | Medium: overrides are easy to get subtly wrong | Medium |

**Practices that keep AI-assisted work safe here:**
- the conventions file (section 8)
- tests for every money and stock rule
- small changes, each reviewed by the developer before it's merged
- automated checks on every change

### 11.6 When another option would be better

- **If a long-term developer relationship isn't possible,** a hosted platform would be safer, despite its costs and limits. Your data can be exported from this design if that day comes.
- **If the range grows to thousands of products across several suppliers or warehouses,** revisit Oscar.
- **If you later want a mobile app or several storefronts,** add an API to this Django app. It's an addition, not a rewrite.

## 12. Moving from the prototype and Airtable

| From | What happens to it |
|---|---|
| Prototype design: HTML, CSS, fonts, photos | **Kept.** It becomes the Django templates and static files. |
| Prototype JavaScript: cart, search and filters, quick order, freight estimate, swatches | **Kept.** It reads the catalogue from the store instead of `data.js`. Freight shown in the cart is an estimate; the store recalculates it at checkout. |
| `assets/js/data.js` sample catalogue | **Replaced** by the database. The samples can seed the staging copy. |
| `assets/js/art.js` generated illustrations | **Dropped** once real photos exist. Until then they can serve as placeholders. |
| `assets/stock.csv` and `scripts/airtable-stock.mjs` | **Dropped.** Stock lives in the database. |
| `tests/data.test.mjs` | **Replaced** by database rules and Python tests |
| `tests/flow.py` (100-plus browser checks) | **Kept**, pointed at the Django app |
| GitHub Pages deploy workflow | **Replaced** by GitHub test runs and DigitalOcean deploys |
| Your Airtable base | **Imported.** Keep it read-only for a month after launch, save a final export, then cancel. |

**Switch-over:**
1. Pause catalogue edits in Airtable for a day.
2. Run the final import.
3. Take a stocktake count as the opening stock.
4. Go live.

## 13. Risks and trade-offs

| Risk | Likelihood | Impact | Handling |
|---|---|---|---|
| The one part-time developer becomes unavailable | Medium | High | Standard Django, a conventions file, tests and accounts in your name. Django is widely used, so another developer can pick it up. As a last resort, the data exports to another platform. |
| The build takes longer than planned | Medium | Medium | Staged plan. The catalogue admin comes first so you can load data in parallel, and Xero can follow launch. |
| Security updates are missed | Low to medium | High | Automatic update requests, a monthly routine, and DigitalOcean patches the servers and database |
| Two customers buy the last unit at once | Low | Low | Database locking; the second becomes a backorder and is flagged |
| A Stripe notification is missed | Low | Medium | Stripe retries for three days; a daily check matches every paid checkout to an order |
| Xero rejects a request or times out | Medium | Low | Retries every 15 minutes, a *Xero problems* list and an email alert; orders aren't held up |
| The store or database is down | Low | Medium | Managed services with monitoring and alerts. Payments aren't lost: Stripe retries its notifications. |
| An accidental edit or deletion | Medium | Low | Checks on save, sold SKUs can't be deleted, record history, point-in-time recovery |
| The admin feels too technical | Medium | Medium | A walkthrough and short guide, custom screens for frequent tasks, and the theme option |
| AI-written code has a defect | Medium | Medium | Tests, developer review of every change, small changes, automated checks |
| A provider changes prices or its service | Low | Low | Standard container, standard database, each service replaceable |
| A GST or accounting setup error | Low | High | Codes and tax types confirmed with your accountant; tested against Xero's demo company before launch |

**The honest trade-offs:**
- **A developer is needed beyond routine changes.** Catalogue, price, stock, freight and settings changes are yours.
- **Upkeep is concentrated in one place.** The developer is responsible for security updates and an occasional framework upgrade: about 2–4 hours a month, plus a few days every two to three years.
- **The Django admin is plainer** than Shopify's or Airtable's screens. A few custom screens make the frequent tasks easy.
- **One app means one point of failure.** If it's down, the shop and the admin are down together. Managed hosting makes this rare, and payments in flight aren't lost.
- **Some extras Shopify includes are built or bought separately:** reviews, gift cards and loyalty schemes.
- **The fixed cost is similar to Shopify Basic.** The savings are no app fees, no plan upgrades and no platform fee on sales, plus ownership of the system.
- **The build is a real effort:** roughly 155–215 hours of part-time development before the store is complete (section 14).

## 14. Delivery plan

Hours are indicative for one part-time developer working with AI tools. Stages 0–6 total roughly **155–215 hours**: about **4–6 months** at 8–10 hours a week.

| Stage | What's done | What you can do | Indicative hours |
|---|---|---|---|
| **0. Decisions and accounts** | Settle section 15. Set up DigitalOcean, GitHub, email and domain in the business's name. | Answer the questions | 5 |
| **1. Foundation and catalogue admin** | Project setup, the data model, the admin, photo and PDF uploads, spreadsheet import and export, and the import from Airtable. Deployed to DigitalOcean with only the admin switched on. | Check imported data; add weights, part links, photos and PDFs. Try the admin and decide on the theme. | 35–45 |
| **2. Storefront** | Templates from the prototype; product, category, search and filter pages; cart and quick order; sitemap and structured data; content pages | Review on the staging copy | 35–50 |
| **3. Checkout and orders** | Stripe Checkout and notifications, the stock ledger, customer accounts and "My Workshop", order lists, dispatch and tracking emails, refunds | Test orders in Stripe test mode | 35–45 |
| **4. Soft launch** | End-to-end testing, then real card orders with a handful of customers, then switch over fully | Pack real orders | 10–15 |
| **5. Xero** | Custom Connection, contacts, invoices, payments, credit notes, the bank-transfer invoice flow. Stripe bank feed and bank rules set up with your accountant. | Agree account codes with your accountant | 20–30 |
| **6. Operations** | Restock reminders, the morning digest, the stocktake screen, pick list, daily Stripe and stock checks, backups and alerts | Start the routine in section 8 | 15–25 |
| **7. AI workflows** | Introduced one at a time once the store is running (section 16) | Trial each for a month | Per workflow |

Stage 5 can come before stage 4 if you'd rather launch with Xero in place.

## 15. Decisions needed from you

1. **"Shipping is always next day":** does that mean you *send* orders the next working day, or customers *receive* them the next day? The design currently assumes next-day dispatch by overnight courier.
2. **Courier and rates:** which courier, and its weight bands and rural surcharge. The figures in the prototype are placeholders.
3. **Product weights:** packed weights per SKU, and cubic weights for big, light items.
4. **Backorders:** which lines can be backordered, and is freight charged once per order when backorders ship separately? (The design assumes once.)
5. **Packs and sets** (10-packs, the Starter Set): are they pre-packed with their own stock (assumed), or made up from individual parts at dispatch?
6. **Trade customers:** invoice terms only (assumed), or also different prices?
7. **Workshop pickup:** is it offered?
8. **Label tool:** will you use one (e.g. Starshipit)?
9. **Afterpay:** keep it? Through Stripe it costs 6% + NZ$0.30 per order, more than twice a New Zealand card.
10. **Xero setup:** sales accounts per category, freight income account, tax types, and existing item codes, ideally decided with your accountant.
11. **Volumes:** typical and peak (Christmas) orders per day, to size the email plan and check the hosting size.
12. **Hosting region:** Sydney (recommended), or Singapore to save about NZ$30 a month.
13. **Admin trial:** a few hours in stage 1 to use the admin with your own products. This decides whether to add the modern theme and which tasks get custom screens.
14. **Ongoing support:** how updates and changes are handled after launch, for example a small monthly retainer covering the routine in section 8.
15. **Airtable:** the date to stop editing it and, a month after launch, to cancel it.

## 16. Using AI to save you time

Most of the remaining manual work in a store like this is reading and typing:
- turning supplier information into listings
- entering stock deliveries
- answering "will this fit?" and "where's my order?" emails
- deciding what to reorder

AI is good at drafting all of these. The architecture already has the pieces it needs: structured data in the database, events from Stripe and Xero, and scheduled jobs.

### 16.1 Ground rules

- **AI drafts; you decide.** Nothing customer-facing or financial happens without your approval: no emails sent, no refunds made, no prices or stock changed directly.
- **One review queue.** Drafts land in an *AI drafts* list in the admin. Each shows what it proposes, which record it would change, the source it used, and its status. Approving a draft applies it through the same checks as a manual change. This is the only addition to the data model.
- **Least access.** Each task gets only the data it needs, for example an order's status and tracking, not the whole customer record.
- **Your data stays yours.** Under Anthropic's commercial terms, data sent through the Claude API isn't used to train its models.
- **Explainable.** Every draft records what it was based on (the supplier PDF, the order, the sales figures), so you can see why it suggested something.

### 16.2 Workflows

Listed in order of likely time saved.

| # | Workflow | Trigger | What the AI does | What you do | Estimated saving* |
|---|---|---|---|---|---|
| 1 | **Customer email drafts** | A new email in the shop inbox | Sorts it (order status, fit question, fault claim, trade enquiry, other) and drafts a reply from real data: the order and its tracking, or the catalogue's part links ("the Bolt Action kit needs the 4-piece bolt-action bushings and a 9.5mm drill"). For a fault claim, it also drafts the refund or replacement record with the photos attached. | Edit if needed, then send | ~15 emails/day × 3 min ≈ **15 h/month** |
| 2 | **Product listings from supplier information** | You drop a supplier PDF, web link or photos into a "New product draft" form in the admin | Drafts the product and its SKUs: name, description in your house style, specs, filter values, an estimated weight, and **suggested Needs and Spares links**, matched on tube size, refill type and drill size against your catalogue. Attaches the instructions PDF. | Check, adjust, approve | ~20 products/month × 15 min ≈ **5 h/month** |
| 3 | **Morning brief** | 7am on working days | One email covering: orders to pack, with a pick list in shelf order; backorders that can now be filled; oversold SKUs; low stock with weeks of cover; Xero problems; and today's restock reminders. | Read it with your coffee | ~10 min/day ≈ **3 h/month** |
| 4 | **Supplier invoices to stock** | A supplier invoice PDF emailed to a stock-in address | Reads the lines and matches supplier codes to your SKUs (learning the mapping as it goes). Drafts "Received" stock movements, and flags unmatched lines and cost changes. | Confirm | ~8 deliveries × 15 min ≈ **2 h/month** |
| 5 | **Reorder suggestions** | Weekly | Works out a suggested order per supplier from the sales rate, lead time, stock on hand and backorders, and drafts it in the supplier's order format or email. | Adjust and send | ≈ **1–2 h/month** |
| 6 | **Catalogue quality check** | Nightly | Flags missing images or spares links; filter values that don't match the rest of the range; kits whose links look wrong (a tube-size mismatch, say); and descriptions that contradict the specs. | Fix or dismiss | Prevents errors rather than saving typing |
| 7 | **Newsletter and copy** | When you ask | Drafts the "Shavings" newsletter from new arrivals and back-in-stock lines, plus search descriptions and image alt text. | Edit | ≈ **2 h/month** |
| 8 | **Ask your business** | Any time | In the Claude app, connected read-only to your store data, you can ask things like "Which kits did clubs buy most this year?", "Draft a quote for 30 slimline kits for a school", or "Who buys CA glue every two months but hasn't ordered in four?" | Ask | Ad hoc |
| 9 | **Fit assistant on the website** (later) | A customer asks, e.g. "I have a 7mm mandrel and slimline bushings. What can I make?" | Answers only from the catalogue's part links, with add-to-cart buttons. Helpful for first-time turners. | Nothing day to day | Fewer pre-sale emails |

\* Estimates are illustrative, based on assumed volumes. In total that's **about 30 hours a month** at those volumes. The first month of use would measure the real figures, and any workflow that isn't earning its keep would be switched off.

### 16.3 How it fits the architecture

- **Same building blocks.** The workflows run as scheduled jobs and admin actions in the same Django app, using Anthropic's official Python library, with the same alerting.
- **Exact data, not free text.** Drafts come back as structured output and pass through the same form checks as the admin, so there's no guesswork turning prose into records.
- **Cheaper bulk work.** The large catalogue context is cached between requests. Nightly bulk jobs such as the quality check use the Batch API at half price.
- **Email triggers** use a forwarding address or a connection to the shop mailbox.
- **Ad-hoc questions** (workflow 8) use the Claude app with connectors:
  - Gmail and Google Drive are available directly.
  - Stripe and Xero publish their own connectors (MCP servers).
  - Store data connects through a read-only database login, so the connection can look but never change anything.
- **Models:**
  - Claude Opus 5.5 is the default, for anything needing judgment: listings, replies, reorder reasoning.
  - Claude Haiku 5.5 is an option for high-volume simple sorting, such as tagging incoming email, if cost matters. It would be tested on real examples first.

### 16.4 What it costs

Claude API pricing is per million tokens (roughly 750,000 words):[^claude]

| Model | Input | Output |
|---|---|---|
| Claude Opus 5.5 | US$4 | US$20 |
| Claude Sonnet 5.5 | US$2 | US$10 |
| Claude Haiku 5.5 | US$0.10 | US$0.50 |

Typical tasks on Claude Opus 5.5:

| Task | Approximate size | Cost each |
|---|---|---|
| Customer email draft | 8,000 tokens in, 600 out | ~US$0.04 |
| Product listing draft (supplier PDF + catalogue context) | 30,000 in, 3,000 out | ~US$0.18 |
| Supplier invoice to stock movements | 10,000 in, 2,000 out | ~US$0.08 |
| Morning brief | 20,000 in, 1,500 out | ~US$0.11 |

At the volumes in 16.2 that comes to **about US$20–40 (NZ$36–72) a month**, against about 30 hours of saved time. Caching and the Batch API bring it down further.

### 16.5 Where to start

1. **At or just after launch:**
   - the morning brief (read-only, no risk)
   - customer email drafts (the biggest saving)
   - product listing drafts (the biggest data-entry saving, and it keeps the part links complete)
2. **After a month or two:** supplier invoices to stock, reorder suggestions and the nightly catalogue check.
3. **Later:** "ask your business" and the website fit assistant.

Each workflow can be trialled for a month and kept only if it saves real time.

---

## Sources

Checked 1 December 2026. Prices change, so re-check before committing.

[^fx]: Exchange rate: about US$0.55 per NZ$1 through November 2026. [XE NZD/USD chart](https://www.xe.com/currencycharts/?from=NZD&to=USD).
[^django]: Django supported versions and dates: [djangoproject.com/download](https://www.djangoproject.com/download/); [Django 6.1 released](https://www.djangoproject.com/weblog/2026/aug/05/django-61-released/) (August 2026); [annual release cycle from 2028](https://www.djangoproject.com/weblog/2026/aug/10/annual-release-cycle/).
[^django-admin]: [The Django admin site](https://docs.djangoproject.com/en/5.2/ref/contrib/admin/): inline editing, list editing, autocomplete fields, actions, filters, permissions and history.
[^django-security]: [Security in Django](https://docs.djangoproject.com/en/5.2/topics/security/).
[^libs]: Add-on libraries on PyPI: [django-import-export](https://pypi.org/project/django-import-export/) (BSD, 4.4.6, November 2026); [django-storages](https://pypi.org/project/django-storages/) (BSD); [stripe](https://pypi.org/project/stripe/) (MIT, 17.1.0, November 2026); [django-unfold](https://pypi.org/project/django-unfold/) (MIT, 0.111.0, November 2026, supports Django 5.2 to 6.1).
[^oscar]: [django-oscar on PyPI](https://pypi.org/project/django-oscar/) (4.2.1, 29 September 2026, BSD licence, declares Django 4.2, 5.2 and 6.0); [Customising Oscar](https://django-oscar.readthedocs.io/en/latest/topics/customisation.html) (forking apps and overriding dynamically loaded classes).
[^do-app]: [App Platform pricing](https://docs.digitalocean.com/products/app-platform/details/pricing/) (1 GiB fixed container US$10 a month; jobs billed only while running) and [cron jobs](https://docs.digitalocean.com/products/app-platform/how-to/manage-jobs/).
[^do-db]: [Managed database pricing](https://www.digitalocean.com/pricing/managed-databases) (1 GiB PostgreSQL from about US$15 a month) and [Managed Databases](https://docs.digitalocean.com/products/databases/) (daily backups with point-in-time recovery).
[^do-spaces]: [Spaces pricing](https://www.digitalocean.com/pricing/spaces-object-storage) (US$5 a month for 250 GiB and 1 TiB transfer).
[^do-regions]: [DigitalOcean regional availability](https://docs.digitalocean.com/platform/regional-availability/) (App Platform, Managed PostgreSQL and Spaces in Sydney, SYD1).
[^render]: [Render pricing](https://render.com/pricing) (512 MB service US$7, 256 MB PostgreSQL US$6 a month; Singapore region) and [Cloudflare R2 pricing](https://developers.cloudflare.com/r2/pricing/) (10 GB a month free, no transfer fees).
[^stripe]: [Stripe NZ pricing](https://stripe.com/nz/pricing) and [local payment methods](https://stripe.com/nz/pricing/local-payment-methods) (Afterpay 6% + NZ$0.30).
[^xero]: [Xero custom connections](https://developer.xero.com/custom-development) (NZ$10 a month ex GST per connection).
[^email]: [Resend pricing](https://resend.com/pricing) (free: 3,000 emails a month, 100 a day; Pro US$20) and [Postmark pricing](https://postmarkapp.com/pricing) (Basic US$15 a month for 10,000 emails).
[^shopify]: [Shopify NZ pricing](https://www.shopify.co.nz/pricing) (Basic NZ$59 a month billed yearly, NZ$65 monthly; 2% third-party payment fee on Basic).
[^claude]: [Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing).
