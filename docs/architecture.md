# Kauri & Brass online store: proposed architecture

**Prepared for:** Kauri & Brass · **Date:** 30 November 2026 · **Status:** proposal for discussion

**Read alongside:**
- **Clickable prototype:** https://normanthom1.github.io/kauri-and-brass/
- **Interactive data model**, with every table and link: https://normanthom1.github.io/kauri-and-brass/#/data-model
- **Field-by-field model:** [`docs/data-model.md`](data-model.md)

The diagrams in this document render on GitHub. If you are reading a copy elsewhere, the interactive data model shows the same structure.

## Contents

1. [Summary](#1-summary)
2. [What the design has to do](#2-what-the-design-has-to-do)
3. [Architecture at a glance](#3-architecture-at-a-glance)
4. [Integrations](#4-integrations)
5. [Data model](#5-data-model)
6. [How the main flows work](#6-how-the-main-flows-work)
7. [Running it day to day](#7-running-it-day-to-day)
8. [Changing and growing it](#8-changing-and-growing-it)
9. [Security, privacy and compliance](#9-security-privacy-and-compliance)
10. [Running costs](#10-running-costs)
11. [Why this approach: alternatives and tradeoffs](#11-why-this-approach-alternatives-and-tradeoffs)
12. [Risks and how they are handled](#12-risks-and-how-they-are-handled)
13. [Delivery plan](#13-delivery-plan)
14. [Decisions needed from you](#14-decisions-needed-from-you)
15. [Using AI to save you time](#15-using-ai-to-save-you-time)

---

## 1. Summary

The store is a fast, pre-built website backed by the tools you already use:
- **Airtable** holds the catalogue, stock, customers and orders.
- **Stripe** takes payment.
- **Xero** keeps the books.

A small set of serverless functions connects them. There's no web server or separate database to look after.

| Area | Decision | Why |
|---|---|---|
| System of record | **Airtable**: your existing base, reorganised into 15 tables | You already manage inventory there, and it doubles as the admin screen |
| Payments | **Stripe Checkout** (Stripe's hosted payment page) | Cards, Apple Pay, Google Pay and Afterpay. Card details never touch our systems, which keeps PCI obligations to the minimum. |
| Accounting | **One Xero invoice per order**, paid into a Stripe clearing account. Fees and payouts arrive through Xero's Stripe bank feed. | GST is correct on every order, there are proper invoices to send, reconciliation is mostly one click, and the Excel templates go away. |
| Stock | **Calculated in Airtable** from an opening count, adjustments and committed sales | Nothing is double-counted, and two orders arriving at once can't corrupt the count |
| Freight | **Always by packed weight**, in bands per zone and service | Your rule. There's no free-shipping threshold. |
| Website | **Pre-built pages on a global CDN**, rebuilt from Airtable whenever the catalogue changes | Speed, search ranking and near-zero hosting cost |
| Repeat buyers | Usuals, reorder, quick order by SKU, bulk tiers, trade invoicing, restock reminders | Most of a supplies business's revenue is repeat orders |

**Day to day:** you edit products, prices, weights, freight bands and stock in Airtable. You pack from an Airtable view, and you reconcile in Xero as you do now, mostly by one-click matching. Orders, invoices, payments, stock counts and customer emails are written automatically.

## 2. What the design has to do

From your feedback on the prototype and how the business runs today:

- **Link parts properly.** Each kit lists the bushings, drill bit, mandrel, spare tubes, refills and instructions it needs, and every part lists the kits it fits. A link is entered once and shows in both places.
- **Charge freight by weight, every time.** There's no free-shipping threshold, and big, light items use their cubic weight.
- **No change-of-mind returns.** Faulty, damaged or wrong items are put right, as the Consumer Guarantees Act requires.
- **Ship the next working day.**
- **Never sell stock you don't have,** but allow backorders on lines you choose, showing a due date.
- **Keep Airtable, Stripe and Xero,** and replace manual Excel invoicing.
- **Serve repeat and trade buyers:** usuals, one-tap reorder, quick order by SKU or a pasted list, automatic bulk pricing, and pay-on-invoice for clubs and schools.
- **Get GST right:** 15% on New Zealand sales, zero-rated for exports.
- **Routine changes are yours to make,** without a developer.

**Not in scope for launch** (all can be added later): product reviews, gift cards, charging in foreign currencies (prices can display in AUD/USD, but checkout charges NZD), and marketplace channels.

## 3. Architecture at a glance

```mermaid
flowchart LR
  C(["Customer"]) --> W
  O(["You"]) -->|"catalogue, stock, dispatch"| A[("Airtable<br/>system of record")]
  subgraph Host["Hosting: Cloudflare"]
    W["Website<br/>pre-built pages on a CDN"]
    F["Functions<br/>checkout, webhooks, sync, scheduled jobs"]
  end
  A -->|"build: catalogue + stock"| W
  W -->|"cart"| F
  F <-->|"live prices and stock, orders"| A
  F -->|"Checkout Session"| S["Stripe"]
  S -->|"webhooks: paid, refunded"| F
  F -->|"contacts, invoices, payments, credit notes"| X["Xero"]
  X -->|"webhook: invoice paid"| F
  S -->|"bank feed: charges, fees, payouts"| X
  F -->|"dispatch, backorder, restock emails"| E["Email service"]
```

| Component | What it does | Where it runs |
|---|---|---|
| Website | Product, category, cart, account and quick-order pages, pre-built from Airtable data | Static files on a CDN (Cloudflare Pages recommended) |
| Functions | `create-checkout`, `stripe-webhook`, `xero-sync`, `xero-webhook`, `place-invoice-order`, `order-status`, plus scheduled jobs (Xero retries, reconciliation, restock reminders, digests) | Serverless, in the same Cloudflare account |
| Airtable | Data store and your admin screens | Your Airtable base |
| Stripe | Hosted checkout, payments, refunds, receipts, fraud screening | Stripe |
| Xero | Contacts, invoices, payments, credit notes, GST, bank reconciliation | Xero |
| Email service | Dispatch and tracking, backorder updates, restock reminders, internal alerts | e.g. Postmark or Amazon SES |
| Label tool (optional) | Courier labels, tracking numbers | e.g. Starshipit |
| GitHub | Source code, automated tests, change history | GitHub |

**Prototype versus production.** The prototype is a single-page app with `#/` addresses so it can run on GitHub Pages. In production each product and category becomes a real pre-built page (for example `/p/slimline-twist-pen-kit/`). Each page has its own title, description and structured product data (price, availability), and a sitemap lists them all, so search engines index the catalogue properly. The design and the cart, account and checkout code carry over.

## 4. Integrations

### 4.1 Airtable: the system of record

**Who reads and writes it.**

| Who | Reads | Writes |
|---|---|---|
| Website build | Catalogue and stock | |
| Checkout function | Live prices, weights and stock | |
| You | Everything | Catalogue, stock adjustments, dispatch |
| Webhook functions | | Customers, orders, order lines, refunds, and the Stripe and Xero ID fields |

**Access.** The Airtable Web API, with tokens scoped to this one base: a read-only token for the build, a read/write token for the functions. Tokens are kept in the hosting provider's secret store and never sent to browsers.

**Built to tolerate edits and retries.**
- Code refers to Airtable fields by their internal ID, not their name, so renaming a field doesn't break anything.
- Webhook writes use Airtable's "upsert", matching on the Stripe ID. A repeated notification therefore updates the existing record instead of creating a duplicate.

**Airtable limits that shaped the design.**

| Limit | Design response |
|---|---|
| 5 API requests per second per base | The checkout function caches catalogue reads for about a minute, and writes are batched 10 records at a time |
| Records per base (about 50,000 on Team, 125,000 on Business) | Old orders are archived once a year (section 8) |
| No database transactions | Stock is calculated rather than stored (section 5) |
| Attachment links expire after a few hours | The build copies images and instruction PDFs onto the website |

**Publishing changes.** When you edit a product, an Airtable automation calls the website's deploy hook, and the change is live within a couple of minutes. Stock is republished on change and at least hourly. Checkout then re-checks live stock before taking payment.

### 4.2 Stripe: payments

**Stripe Checkout** is Stripe's hosted payment page. It covers cards, Apple Pay, Google Pay and Afterpay. Card details go straight to Stripe, so the store qualifies for the simplest PCI DSS self-assessment (SAQ A).

**Prices can't be tampered with.**
1. The browser sends only SKUs, quantities, the delivery country and the shipping service.
2. `create-checkout` re-reads prices, bulk tiers, weights and stock from Airtable and works out freight.
3. It builds the Stripe session from those numbers. Editing a price in the browser achieves nothing.
4. Checkout only accepts addresses in the country chosen in the cart, so freight and GST can't change after pricing.

**Orders are built from what Stripe charged.** Each Stripe line carries its SKU, and the order is written from the paid session.

**Webhooks** are Stripe's notifications, and each one's signature is verified:

| Event | What happens |
|---|---|
| `checkout.session.completed` | Create the order |
| `checkout.session.async_payment_succeeded` / `_failed` | Handle delayed payment methods |
| `charge.refunded` / `refund.updated` | Record the refund |
| `charge.dispute.created` | Flag the order and alert you |

Stripe retries a failed notification for up to three days. A nightly job also checks that every paid checkout has an order.

**Included with Stripe, no extra build:** email receipts, promotion codes (if you want discount codes), recovery links for abandoned checkouts (with the customer's consent), Radar fraud screening, and refunds from the Stripe dashboard.

**IDs kept in Airtable:** Customer (`cus_…`), Checkout Session (`cs_…`, the matching key for orders), PaymentIntent (`pi_…`) and Refund (`re_…`).

### 4.3 Xero: accounting

**Connection.** A Xero Custom Connection: a server-to-server link at about NZ$10/month ex GST, with no logins that expire.

**For every order:**
1. **Contact.** Found by email, or created. Its ID is saved on the customer.
2. **Invoice (sales invoice).**
   - The invoice number is the order number.
   - Each item is a line at the price actually charged, coded to the sales account for its category, so your profit and loss shows sales by category.
   - Freight is its own line, coded to freight income.
   - Lines use GST on Income (15%) for New Zealand and zero-rated for exports, with amounts GST-inclusive.
3. **Payment** (card orders). Applied immediately into a "Stripe" clearing bank account in Xero.

**Refunds** become a credit note allocated to the invoice, plus a refund payment from the clearing account.

**Fees and payouts.** Xero's Stripe bank feed brings Stripe charges, fees and payouts into the clearing account:
- Charges match the payments created above.
- A bank rule codes the fees.
- Each payout reconciles as a transfer to your main bank account.

None of this needs custom code.

**Bank transfer on invoice** (trade customers, clubs, schools):
1. The invoice is created when the order is placed, on your terms, and Xero emails it.
2. You reconcile the deposit in Xero as usual.
3. Xero notifies the store, and the order moves to "To pack".

**Reliability.**
- Every order shows its Xero sync status.
- Failures retry every 15 minutes and appear in a "Xero problems" view.
- Each order is sent with a unique key, so a retry can't post it twice.
- Xero's limit of 60 API calls a minute is far above this volume.

**GST.** Xero calculates GST from the lines, and the order's GST figure is copied back from Xero so the store and the books always agree. Account codes and tax types are settings in Airtable, to confirm with your accountant.

### 4.4 Website, build and hosting

**Hosting.** Cloudflare Pages plus Workers is recommended: CDN, functions, scheduled jobs and secrets in one account. The free tier covers expected traffic (100,000 function calls a day), and the paid tier is US$5/month if it's ever needed. Netlify or Vercel would do the same job.

**Every build validates the data before publishing.** The checks:
- unique SKUs and slugs
- a price and weight on every SKU
- every part link points at a real product
- the stock file covers every SKU

If anything fails, the build stops, the current site stays live, and you get an email saying what to fix.

**Code changes** go through GitHub. Each change runs the automated tests (data checks, plus more than 100 browser checks at desktop and phone size) and produces a preview link before it reaches the live site. Any previous version can be restored.

### 4.5 Email, shipping and other services

**Customer email.**

| Email | Sent by |
|---|---|
| Payment receipt | Stripe |
| Invoice | Xero |
| Dispatch with tracking | Transactional email service |
| Backorder updates | Transactional email service |
| Restock reminders | Transactional email service |

The email service sends from your domain, set up with SPF and DKIM so mail lands in inboxes rather than spam.

**Labels.** A label tool is optional; Starshipit is common in New Zealand. It can create shipment records with tracking numbers automatically. Without one, you type the tracking number into the shipment record.

**Freight rates** are a table of weight bands in Airtable, updated when your courier's rates change. Live courier-rate APIs aren't worth the complexity at this size.

### 4.6 What happens where

| Event | Airtable | Stripe | Xero | Website and email |
|---|---|---|---|---|
| You change a product or price | You edit | | | Rebuilt within minutes |
| A stock delivery arrives | You add a stock adjustment | | Supplier bill entered as now | Stock refreshes |
| Card order paid | Customer, order and lines written; stock committed | Session paid | Contact, invoice, payment | Receipt; order appears in "My Workshop" |
| Bank-transfer order placed | Order written; stock held | | Invoice created and emailed | |
| Deposit reconciled | Order becomes Paid | | You reconcile | |
| Dispatch | Shipment with tracking | | | Tracking email |
| Refund | Refund recorded | You refund in Stripe | Credit note and refund payment | |
| Stripe payout | | Payout sent | Bank feed reconciles | |

## 5. Data model

The model has 15 Airtable tables in four groups, plus the outside objects they sync with. The [interactive diagram](https://normanthom1.github.io/kauri-and-brass/#/data-model) lets you select any table to trace its links, and [`docs/data-model.md`](data-model.md) defines every field.

| Group | Tables | Holds |
|---|---|---|
| Catalogue | Categories, Subcategories, Products, SKUs | Everything on the website. Price, weight and stock live on each SKU. |
| Stock | Stock Adjustments | Every stock movement that isn't a sale: deliveries, stocktake corrections, damage, returns |
| Shipping and config | Countries, Shipping Services, Freight Bands, Settings | Zones and GST treatment, freight bands, bulk tiers, thresholds, Xero account codes |
| Sales | Customers, Orders, Order Lines, Shipments, Refunds, Restock Plans | Written by the functions; you work them through Airtable views |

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

**The rules the model is built on:**

1. **One link, both directions.** A kit's *Needs* (bushings, drill, mandrel) and *Spares* (tubes, refills, mechanisms) are link fields to other products. The website computes "Fits these kits" on every part from the same links, so nothing is entered twice and nothing can drift out of step.
2. **Stock is calculated, never typed in.** *On hand* = opening count + adjustments − committed sales. Two orders arriving in the same second can't overwrite each other's count, and every change has a row explaining it. To correct stock, you add an adjustment.
3. **Orders are snapshots.** An order copies the names, prices, weights and address at the moment of sale. Later price changes never alter past orders.
4. **The same cents go everywhere.** Unit prices are rounded once, and the identical figures go to Stripe and Xero, so the charge and the invoice always match. A check field flags any order where they don't.
5. **Every outside record is traceable.** Customers, orders and refunds store their Stripe and Xero IDs, so any record can be found from either side.
6. **Payment and fulfilment are separate statuses.** "Paid but half shipped" or "shipped but awaiting a bank transfer" needs no special case.

**Your existing base.** The first build step maps your current Airtable fields onto this model and imports them. The 135 products in the prototype are samples only.

## 6. How the main flows work

### Card order

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant W as Website
  participant F as Functions
  participant A as Airtable
  participant S as Stripe
  participant X as Xero
  C->>W: Cart: SKUs, quantities, country, service
  W->>F: create-checkout
  F->>A: Read live prices, weights, stock
  F->>S: Create Checkout Session (lines + freight)
  S-->>C: Hosted payment page
  C->>S: Pays
  S->>F: Webhook: checkout.session.completed
  F->>A: Upsert customer, order, lines (stock committed)
  F->>X: Contact, invoice, payment
  F->>A: Save Xero IDs and GST
  W->>F: Success page asks for the order
  F-->>C: Order number and summary
```

**If Airtable is down at checkout**, the store shows "checkout temporarily unavailable" rather than taking payments it can't check against stock.

**If Airtable is down after a payment**, Stripe keeps retrying the notification, and the order is written once Airtable is back.

### Bank transfer on invoice

1. Only signed-in trade, club or school customers with invoice terms see this option.
2. The order is written with its stock held, and Xero emails the invoice.
3. When you reconcile the deposit in Xero, the order becomes Paid and moves to "To pack".
4. If an invoice is never paid, cancelling the order lines releases the stock, and the Xero invoice is voided.

### Dispatch and backorders

1. You pack from the "To pack" view and create a shipment with its tracking number (or the label tool does it).
2. The customer gets a tracking email.
3. Lines not yet fully shipped stay in "Backorders to fill". When stock for them arrives, the morning digest tells you which orders can now be completed.

### Refunds

Refunds are only for faults, damage, wrong items or cancellations.
1. You refund in the Stripe dashboard. The store records the refund, and Xero gets a credit note and refund payment automatically.
2. If the goods go back on the shelf, you add a "Returned to stock" adjustment.

### Restock reminders

1. A customer who chose "Restock every N weeks" gets an email shortly before it's due.
2. The email has a one-click reorder link with the 5% discount.
3. Ordering from it moves the next due date on.

### Stock deliveries and stocktakes

- **Delivery:** one "Received" adjustment per SKU, or approve the drafted ones from a supplier invoice (section 15).
- **Stocktake:** a correction adjustment for any SKU whose count differs. *On hand* updates instantly, and the website within the hour.

## 7. Running it day to day

| When | Task | Where | Effort |
|---|---|---|---|
| Daily | Pack and dispatch | Airtable "To pack" view (plus label tool) | As now |
| Daily | Check alerts: oversold SKUs, Xero problems, backorders now fillable | Morning email digest, Airtable views | 2–5 minutes |
| As stock arrives | Record deliveries | Airtable (or approve AI-drafted adjustments) | Minutes |
| Weekly | Reconcile the Stripe feed and bank | Xero | Mostly one-click matching |
| Monthly | Review low stock and reorders; update backorder ETAs | Airtable views | 15–30 minutes |
| When courier rates change | Update freight bands | Airtable | Minutes |
| Yearly | Stocktake, roll forward and archive (scripted) | Airtable | Under an hour |

**You can change these yourself:**
- products, SKUs, prices, weights, descriptions, images and instruction PDFs
- part links, badges, categories and filter values
- stock, backorder flags and ETAs
- freight bands, countries, bulk tiers and thresholds
- Xero account codes
- customers' invoice terms and restock plans

**These need a developer:** new fields the website should use, new features (gift cards, for example), changes to payment methods, design changes, and changes to how the integrations behave.

**Monitoring and alerts.**
- **Immediate email** when:
  - a webhook can't be processed
  - a Xero sync still fails after retries
  - a build fails its checks
  - an order's charge and invoice disagree
  - the nightly check finds a paid checkout without an order
- **Morning digest** with the day's work and anything needing attention.
- **Uptime checks** on the website and checkout.
- Stripe's and Xero's own dashboards show their side.

**Backups and recovery.**
- Airtable keeps record revision history and base snapshots.
- A nightly job also exports every table to private storage in your name.
- Stripe and Xero are independent records of every payment and invoice; in the worst case, orders can be rebuilt from them.
- Code and deploy history live on GitHub, and any previous version of the site can be restored in one click.

**Ownership.** Every account is in the business's name: domain, Airtable, Stripe, Xero, hosting, GitHub and the email service. The developer is an invited collaborator, so nothing depends on one person's login.

**Test environment.** A staging copy of the site uses Stripe test mode, a copy of the Airtable base and Xero's demo company. Changes are tested end to end there before they reach live customers.

## 8. Changing and growing it

**How a change ships:**
1. The change is made on a branch.
2. Automated tests run, and a preview site is built.
3. You review the preview.
4. The change is merged and deployed, with a one-click rollback available.

**Expected volume.** At around 10 orders a day the store creates roughly:
- 3,600 orders a year
- 13,000 order lines a year
- plus stock adjustments

That's about 20,000–30,000 records a year, so on Airtable's Team plan the sales tables are archived yearly; on Business, every few years. The archive is a scripted roll-forward:
1. Each SKU's opening stock is set to its current count.
2. Old orders, order lines and adjustments are marked archived, so stock doesn't move.
3. The base is copied to a read-only archive, and the archived rows are removed from the live base.

Xero remains the permanent financial record.

**When to outgrow Airtable as the database.** Signals:
- more than about 50 orders a day, sustained
- several people editing at once
- needing stock held during checkout
- archiving more than once a year

The way forward is to move the same tables into Postgres (for example, Supabase), keeping Airtable as a synced back-office view if you like it. The model was designed for this: unique keys, explicit link tables, and calculated fields that become SQL views. Only the functions' data layer changes; the website, Stripe and Xero don't.

**Easy additions later:** discount codes (built into Stripe), abandoned-checkout emails, product reviews (a third-party widget), live courier rates, charging in other currencies, wholesale price lists, and holding stock during checkout.

## 9. Security, privacy and compliance

- **Payments:** Stripe-hosted, so the store never handles card numbers (PCI DSS SAQ A).
- **Secrets:** Airtable, Stripe, Xero and email credentials live in the hosting provider's encrypted secret store, scoped to the minimum each job needs. Every Stripe and Xero notification is signature-checked.
- **Access:**
  - two-factor sign-in on every account
  - the Airtable base shared only with people who need it
  - views for routine work hide customer details they don't need
- **Privacy Act 2020:** customer data is held by overseas providers (Airtable, Stripe, the host, the email service). The privacy policy will say so. The store collects only what an order needs, and archives follow a stated retention period.
- **Marketing email:** only with opt-in consent, recorded on the customer with its date (Unsolicited Electronic Messages Act 2007).
- **Consumer law:**
  - faulty-goods remedies under the Consumer Guarantees Act are unaffected
  - no change-of-mind returns is lawful when clearly stated before purchase
  - prices are shown including GST
- **GST:** Xero invoices carry the required taxable supply information. Confirm the tax types and account codes with your accountant before launch.

## 10. Running costs

All figures are indicative; check current pricing before deciding.

| Item | Typical cost | Notes |
|---|---|---|
| Airtable | About US$20 per editor per month on Team (annual billing) | You may already pay this. Business (about US$45) adds a higher record limit and admin features. |
| Hosting and functions | US$0–5 per month | Cloudflare's free tier covers expected traffic |
| Stripe | About 2.65% + NZ$0.30 per domestic card; about 3.5–3.7% + NZ$0.30 for international cards; Afterpay higher | No monthly fee. Payment fees are similar under most alternatives. |
| Xero | Your existing plan, plus about NZ$10/month ex GST for the Custom Connection | |
| Email service | US$0–15 per month | Depends on volume |
| Label tool | Optional, priced by volume | |
| Domain | About NZ$30–50 per year | `.co.nz` |
| AI workflows | About US$20–40 per month | At the volumes assumed in section 15 |

**Excluding payment fees, the platform costs roughly NZ$20–80 a month** on top of what you already pay for Airtable and Xero. Development is quoted separately.

**For comparison, Shopify** costs:
- the plan: Basic is about US$29/month on monthly billing; see shopify.co.nz for NZ pricing
- apps for bundles, quick order or trade features, often US$10–50/month each
- a 2% transaction fee on Basic if you keep Stripe instead of switching to Shopify Payments

## 11. Why this approach: alternatives and tradeoffs

### Options considered

- **A. Proposed:** pre-built website + serverless functions + Airtable + Stripe + Xero.
- **B. Shopify:** a hosted platform, with a Xero connector app. Airtable would be retired or kept in sync with an app.
- **C. WooCommerce:** self-hosted WordPress with plugins.
- **D. Custom application with its own database:** for example, Next.js with Postgres/Supabase. Admin screens would have to be built.
- **E. No-code stack:** a website builder (Webflow, Softr) + Airtable + Zapier or Make automations.

### How they compare

| | **A. Proposed** | B. Shopify | C. WooCommerce | D. Custom + Postgres | E. No-code |
|---|---|---|---|---|---|
| Keeps Airtable as your inventory | **Yes, natively** | Sync app, or retire Airtable | Plugin or sync | Optional sync | Yes |
| Kit ↔ parts links in both directions | **Built in** | Metafields plus theme or app work | Plugin or custom code | Built in | Limited |
| Weight-band freight, no threshold | **Built in** | Native | Native or plugin | Built in | Hard |
| Quick order by SKU, usuals, reorder | **Built in** | Apps, or B2B features on higher plans | Plugins | Built in | Hard |
| Trade invoice terms through Xero | **Built in** | Apps, or B2B on higher plans | Plugins | Built in | Fragile |
| Admin screens | **Airtable (already familiar)** | Excellent | Good | Must be built | Airtable |
| Monthly running cost | **Lowest** | Medium (plan + apps + fees) | Medium (hosting, paid plugins) | Medium | Medium to high (per-task fees grow with orders) |
| Upfront build | Medium | Low to medium | Medium | High | Low to medium |
| Ongoing maintenance | **Low (no servers)** | Lowest | High (updates, security patches) | Medium | Medium (fragile automations) |
| Data integrity as volume grows | Good to about 50 orders a day | Excellent | Good | Excellent | Weak |
| Speed and search ranking | **Excellent (pre-built pages)** | Good | Varies | Excellent | Varies |
| Lock-in | **Low**: your data in Airtable, standard code | High: platform data model and themes | Low | Low | Medium |
| Extras included (reviews, gift cards, abandoned-cart emails) | Added as needed | Excellent | Good | Built as needed | Limited |

### Why the proposed approach

1. **It fits how you already work.** You keep Airtable, Stripe and Xero, so there's no new admin system to learn, and no double entry between a store platform and your inventory.
2. **It does the specific things you asked for, natively:** parts linked in both directions, weight-based freight, backorders with due dates, quick order, and trade invoicing. On a platform these become paid apps, theme workarounds or higher plans.
3. **It's the cheapest to run.** Hosting is close to free, there are no per-app fees, and there's no platform transaction fee on top of Stripe.
4. **It's fast and ranks well.** Pre-built pages on a CDN load quickly anywhere, which helps both customers and search engines.
5. **The accounting is clean.** Every order becomes a proper Xero invoice with correct GST, and the Stripe feed makes reconciliation mostly one click.
6. **It doesn't trap you.** Your data is in Airtable and exportable as CSV, the code is standard and in your GitHub account, and every service can be replaced separately. If volume grows, the data model moves to a real database without being redesigned.

### What you give up (the honest tradeoffs)

- **A developer is needed for new features** and for changes to integrations. Routine catalogue, price, stock and freight changes are yours.
- **There are more moving parts than an all-in-one platform:** four services plus the functions. This is handled with alerts, automatic retries, a nightly reconciliation check and well-known providers, but it's more to keep an eye on than Shopify.
- **Airtable isn't a transactional database.** In the seconds between two customers paying for the last unit, both can succeed. The second becomes a backorder and is flagged for you. That's acceptable at this volume, and it's one of the signals for moving to Postgres later.
- **Record limits mean a yearly archive routine** (scripted, under an hour).
- **Extras that Shopify includes** (reviews, gift cards, loyalty) are added one at a time when you want them.
- **Search is the store's own.** It's ideal for a catalogue of hundreds of products. A hosted search service would be worth adding if it grew into the thousands.

### When another option would be better

- **Choose Shopify** if avoiding any dependence on a developer matters more to you than the tailored buying experience and keeping Airtable. You'd accept apps and plan upgrades for the parts linking, quick order and trade features. Shopify Payments would replace Stripe, or you'd pay a 2% fee to keep Stripe. The prototype's design could be rebuilt as a Shopify theme if you went that way.
- **Choose a custom application with Postgres** if you expect volume to grow several times over soon, or need several staff working orders at once. It costs more to build because the admin screens have to be built too.
- **WooCommerce and the no-code stack aren't recommended here.**
  - WooCommerce brings server upkeep and plugin security work for no gain over A.
  - A no-code stack spreads checkout, stock and Xero logic across many automations that are hard to test and debug, and its per-task fees grow with every order.

## 12. Risks and how they are handled

| Risk | Likelihood | Impact | Handling |
|---|---|---|---|
| Two customers buy the last unit at once | Low | Low | Live stock check at checkout; the second sale becomes a backorder and shows in the "Oversold" view |
| Stock on the website is out of date | Medium | Low | Republished on change and hourly; checkout re-checks live stock before payment |
| A Stripe notification is missed | Low | Medium | Stripe retries for three days; a nightly job matches every paid checkout to an order |
| Xero rejects or times out | Medium | Low | Automatic retries every 15 minutes, a "Xero problems" view, and an email alert; orders aren't held up |
| Airtable outage | Low | Medium | Checkout pauses with a message; paid orders are written when Airtable returns |
| An accidental edit breaks catalogue data (a deleted SKU, a missing weight) | Medium | Medium | Build checks stop the deploy and the live site is unaffected; Airtable revision history restores it |
| Base reaches its record limit | Certain over time | Medium | Scripted yearly archive |
| The developer becomes unavailable | Low | High | Accounts in your name, standard technology, documented model, automated tests |
| A provider changes prices or API | Low | Medium | Pinned API versions; each service can be replaced separately; data exportable |
| A GST or accounting setup error | Low | High | Account codes and tax types confirmed with your accountant; tested against Xero's demo company before launch |

## 13. Delivery plan

**0. Decisions and accounts.** Settle the questions in section 14. Set up accounts in the business's name.

**1. Airtable base.**
- Build the 15 tables.
- Map and import your current data.
- Enter weights, part links and opening stock counts.
- Set up your working views.

**2. Website and build.**
- Pre-built pages with real addresses, search data and a sitemap.
- Catalogue and stock published from Airtable.
- Build checks.
- Move hosting to Cloudflare and point the domain.

**3. Checkout and orders.**
- The checkout function and Stripe notifications.
- Writing orders and committing stock.
- Customer emails.
- "My Workshop" order history from Airtable.

**4. Xero.**
- Custom Connection, contacts, invoices, payments and credit notes.
- The Stripe bank feed and bank rules, set up with your accountant.
- The bank-transfer invoice flow.

**5. Operations.**
- Dispatch flow (and the label tool, if used), backorders and refunds.
- Restock reminders, the morning digest and alerts.
- The nightly reconciliation check and backups.

**6. Test and launch.**
- End-to-end testing on staging (Stripe test mode, Xero demo company).
- A handful of real orders as a soft launch.
- Then switch over fully.

**7. AI workflows.** Introduced one at a time once the store is running (section 15).

## 14. Decisions needed from you

1. **"Shipping is always next day":** does that mean you *send* orders the next working day, or customers *receive* them the next day? The design currently assumes next-day dispatch by overnight courier.
2. **Courier and rates:** which courier, and its weight bands and rural surcharge. The figures in the prototype are placeholders.
3. **Product weights:** packed weights per SKU, and cubic weights for big, light items.
4. **Backorders:** which lines can be backordered, and is freight charged once per order when backorders ship separately? (The design assumes once.)
5. **Packs and sets** (10-packs, the Starter Set): are they pre-packed with their own stock (assumed), or made up from individual parts at dispatch?
6. **Trade customers:** invoice terms only (assumed), or also different prices?
7. **Workshop pickup:** is it offered?
8. **Label tool:** will you use one (e.g. Starshipit)?
9. **Xero setup:** sales accounts per category, freight income account, tax types, and existing item codes, ideally decided with your accountant.
10. **Volumes:** typical and peak (Christmas) orders per day, which set the Airtable plan and archive cadence.
11. **Airtable plan:** Team or Business.
12. **Ongoing support:** how changes and support will be handled after launch.

## 15. Using AI to save you time

Most of the remaining manual work in a store like this is reading and typing:
- turning supplier information into listings
- entering stock deliveries
- answering "will this fit?" and "where's my order?" emails
- deciding what to reorder

AI is good at drafting all of these. The architecture already has the pieces it needs: structured data in Airtable, events from Stripe and Xero, and a scheduler.

### 15.1 Ground rules

- **AI drafts; you decide.** Nothing customer-facing or financial happens without your approval: no emails sent, no refunds made, no prices or stock changed directly.
- **One review queue.** Drafts land in an extra Airtable table, *AI Drafts*: what it proposes, which record it would change, the source it used, and its status. Approving a draft applies it through the same code as a manual change, so all the usual checks still run. This is the only addition to the data model.
- **Least access.** Read-only access wherever possible, and only the data a task needs is sent. For example, an order's status and tracking, not the whole customer record.
- **Your data stays yours.** Under Anthropic's commercial terms, data sent through the Claude API isn't used to train its models.
- **Explainable.** Every draft records what it was based on (the supplier PDF, the order, the sales figures), so you can see why it suggested something.

### 15.2 Workflows

Listed in order of likely time saved.

| # | Workflow | Trigger | What the AI does | What you do | Estimated saving* |
|---|---|---|---|---|---|
| 1 | **Customer email drafts** | A new email in the shop inbox | Sorts it (order status, fit question, fault claim, trade enquiry, other) and drafts a reply from real data: the order and its tracking, or the catalogue's part links ("the Bolt Action kit needs the 4-piece bolt-action bushings and a 9.5mm drill"). For a fault claim, it also drafts the refund or replacement record with the photos attached. | Edit if needed, then send | ~15 emails/day × 3 min ≈ **15 h/month** |
| 2 | **Product listings from supplier information** | You drop a supplier PDF, web link or photos into a "New product" form | Drafts the product and its SKUs: name, description in your house style, specs, filter values, an estimated weight, and **suggested Needs and Spares links**, matched on tube size, refill type and drill size against your catalogue. Attaches the instructions PDF. | Check, adjust, approve | ~20 products/month × 15 min ≈ **5 h/month** |
| 3 | **Morning brief** | 7am on working days | One email covering: orders to pack, with a pick list in shelf order; backorders that can now be filled; oversold SKUs; low stock with weeks of cover; Xero or sync problems; and today's restock reminders. | Read it with your coffee | ~10 min/day ≈ **3 h/month** |
| 4 | **Supplier invoices to stock** | A supplier invoice PDF emailed to a stock-in address | Reads the lines and matches supplier codes to your SKUs (learning the mapping as it goes). Drafts "Received" stock adjustments, and flags unmatched lines and cost changes. | Confirm | ~8 deliveries × 15 min ≈ **2 h/month** |
| 5 | **Reorder suggestions** | Weekly | Works out a suggested order per supplier from the sales rate, lead time, stock on hand and backorders, and drafts it in the supplier's order format or email. | Adjust and send | ≈ **1–2 h/month** |
| 6 | **Catalogue quality check** | Nightly | Flags missing weights, images or spares links; filter values that don't match the rest of the range; kits whose links look wrong (a tube-size mismatch, say); and descriptions that contradict the specs. | Fix or dismiss | Prevents errors rather than saving typing |
| 7 | **Newsletter and copy** | When you ask | Drafts the "Shavings" newsletter from new arrivals and back-in-stock lines, plus search descriptions and image alt text. | Edit | ≈ **2 h/month** |
| 8 | **Ask your business** | Any time | In the Claude app, connected read-only to your data, you can ask things like "Which kits did clubs buy most this year?", "Draft a quote for 30 slimline kits for a school", or "Who buys CA glue every two months but hasn't ordered in four?" | Ask | Ad hoc |
| 9 | **Fit assistant on the website** (later) | A customer asks, e.g. "I have a 7mm mandrel and slimline bushings. What can I make?" | Answers only from the catalogue's part links, with add-to-cart buttons. Helpful for first-time turners. | Nothing day to day | Fewer pre-sale emails |

\* Estimates are illustrative, based on assumed volumes. In total that's **about 30 hours a month** at those volumes. The first month of use would measure the real figures, and any workflow that isn't earning its keep would be switched off.

### 15.3 How it fits the architecture

- **Same building blocks.** The workflows run as functions and scheduled jobs on the same hosting as the store, with the same Airtable tokens and the same alerting.
- **Exact data, not free text.** Drafts come back as structured output matching the Airtable fields, so there's no guesswork turning prose into records.
- **Cheaper bulk work.** The large catalogue context is cached between requests, and nightly bulk jobs such as the quality check use the Batch API at half price.
- **Email triggers** use a forwarding address or a connection to the shop mailbox.
- **Ad-hoc questions** (workflow 8) use the Claude app with connectors:
  - Gmail and Google Drive are available directly.
  - Stripe and Xero publish their own connectors (MCP servers).
  - Airtable connects through a read-only connector.
- **Models.**
  - Claude Opus 5.5 is the default, for anything needing judgment: listings, replies, reorder reasoning.
  - Claude Haiku 5.5 is an option for high-volume simple sorting, such as tagging incoming email, if cost matters. It would be tested on real examples first.
- **Airtable AI.** Airtable's own built-in AI fields could also handle simple per-record text. The API route is preferred here because it controls exactly what data is sent and how drafts are reviewed.

### 15.4 What it costs

Claude API pricing is per million tokens (roughly 750,000 words):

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
| Supplier invoice to stock adjustments | 10,000 in, 2,000 out | ~US$0.08 |
| Morning brief | 20,000 in, 1,500 out | ~US$0.11 |

At the volumes in 15.2 that comes to **about US$20–40 a month**, against about 30 hours of saved time. Caching and the Batch API bring it down further.

### 15.5 Where to start

1. **At or just after launch:**
   - the morning brief (read-only, no risk)
   - customer email drafts (the biggest saving)
   - product listing drafts (the biggest data-entry saving, and it keeps the part links complete)
2. **After a month or two:** supplier invoices to stock, reorder suggestions and the nightly catalogue check.
3. **Later:** "ask your business" and the website fit assistant.

Each workflow can be trialled for a month and kept only if it saves real time.
