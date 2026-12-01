# Kauri & Brass: woodturning supplies store prototype

A clickable, front-end-only ecommerce prototype for a New Zealand business selling woodturning tools, parts and consumables. It shows a proposed brand, catalogue structure and buying experience. It is not a working shop: products, prices and stock are samples, and no payments or personal details are processed.

**Live:** https://normanthom1.github.io/kauri-and-brass/

## What's in it

- **Brand:** Kauri & Brass, Turning Supply Co. The logo is a turned spindle in brass on a walnut disc. The look is a "workshop catalogue": warm paper and walnut ink, with brass kept for key actions such as Add to cart. Pages use hairline rules and a steel-rule tick pattern. Kawakawa green marks shipping and success messages, and rimu red marks errors. Type is Besley (a Clarendon-style slab serif) for display, Archivo for the interface (with a condensed cut for labels) and IBM Plex Mono for SKUs.
- **Homepage:** hero with a shoppable "Shop the finish" tag, then a promise strip, the range grouped into Make / Tools / Finish, and a "Start here" path built around the Pen Turning Starter Set. After that come the pen kit finder, best sellers, a "matched parts" section (kit + bushings + drill + mandrel, added in one tap), the gallery, bulk pricing with your usuals, and shipping.
- **Catalogue:** 135 sample products (248 SKUs) across 9 categories, tagged by kit, tube size, plating and fit.
- **Discovery:**
  - Mega menu grouped into departments, plus a mobile menu with shortcuts to reorder, quick order and saved items.
  - Search with suggestions and synonyms ("glue" finds CA).
  - Faceted filters that show a count for each option.
  - Grid view and a list view with quick add.
- **Product pages:** a sticky buy bar once the main button scrolls away, plating swatches, a "Buy more, pay less" tier table, and "Complete the kit" (matching bushings, drill and mandrel added in one tap). Below the fold, kits list their **spares, refills and instructions** (spare tubes, refills, mechanisms, clips, assembly PDF) with quick add, and every part lists the kits it fits. Both directions come from the same `needs` / `spares` links in the data, so one link shows on both products. Consumables have a restock option.
- **Stock:** per SKU, read from `assets/stock.csv`. Low stock shows "Only N left", and the cart won't take more than is on the shelf. Items marked for backorder can still be ordered and show their due date; everything else shows Sold out and can't be added. A saved cart is trimmed on load if stock has changed since.
- **Repeat purchase:**
  - "Your usuals" built from order history.
  - Reorder all on any past order.
  - Quick order by SKU or by pasting a list.
  - Automatic 5+/10+ bulk tiers.
  - Saved items.
- **Shipping:** freight is always charged by weight, with no free-shipping threshold. Each SKU has a shipping weight, the cart adds them up plus 150 g of packaging, and the total falls into a weight band per zone and service (NZ, Australia, worldwide). Big, light items carry their cubic weight. Orders ship the next working day. GST is removed for exports. The shipping page's rate card is generated from the same table as checkout.
- **Returns:** faulty, damaged or wrong items only. There are no change-of-mind returns, and the Consumer Guarantees Act line stays.
- **Data model:** an interactive ER diagram of the live store's PostgreSQL tables and their Stripe and Xero links at `#/data-model` (footer → Data model). Select a table to trace its links, follow a link field to its table, search fields, toggle all fields or the integrations, pan and zoom. Definitions are in `docs/data-model.md`.
- **Checkout:** a three-step illustrative flow with Stripe-style card fields, Apple Pay/Google Pay, Afterpay and bank transfer on invoice. The confirmation page explains what Stripe, the store database and Xero would do behind the scenes in the live store.

## Stack

Plain HTML, CSS and ES modules with no build step and no dependencies. Routing is hash-based, so deep links work on GitHub Pages. The cart, saved items and prototype orders are kept in `localStorage`, and no personal data is stored.

```
index.html             shell: header, nav, footer, drawers
assets/css/styles.css  design tokens + components
assets/js/data.js      catalogue, weights, links, freight bands, tiers, stock parser
assets/js/art.js       generated SVG product illustrations
assets/js/app.js       router, views, cart, search, checkout
assets/js/er.js        interactive data-model diagram (loaded only on #/data-model)
assets/stock.csv       stock per SKU: sku, qty, backorder, eta
assets/img/            lifestyle photos (WebP, credited on the About page)
scripts/airtable-stock.mjs  pulls stock.csv from Airtable at deploy time
tests/data.test.mjs    catalogue, links, weights, freight and stock-file checks
tests/flow.py          browser flow checks, desktop + mobile (Playwright for Python)
```

Run locally: `npm start` (Python static server on :8080), then open http://localhost:8080. `npm test` runs the data checks. `npm run test:flow` runs 102 browser checks with Playwright for Python at 1440px and 390px. It serves the files itself, so no server is needed. It covers navigation, search, filters, the product page, linked spares, stock limits and backorders, freight by weight, cart, checkout, reorder, quick order and the data-model diagram.

Deploys on push to `main` via `.github/workflows/deploy.yml`.

## Updating stock

The site reads `assets/stock.csv` (columns `sku, qty, backorder, eta`; headers like `SKU, Stock, Back order, Due` also work). Backorder is yes/no per SKU; eta is free text such as "mid-January". A SKU missing from the file shows as Sold out. Either:

1. **Upload a file.** Export those columns from Airtable or Excel as CSV, then in GitHub open `assets/stock.csv` → upload or edit → commit to `main`. The site redeploys in about a minute.
2. **Pull from Airtable.** In the repo settings, add a secret `AIRTABLE_TOKEN` (a personal access token with only `data.records:read` on that base) and a variable `AIRTABLE_BASE` (the `app…` id; optional `AIRTABLE_TABLE`, default `SKUs`). Each deploy then pulls fresh stock first. Field names (SKU, On hand, Backorder, ETA) are set at the top of `scripts/airtable-stock.mjs`. Run the workflow from the Actions tab to refresh on demand, or add a `schedule` trigger to refresh hourly.

Every deploy checks the stock file against the catalogue first. An unknown or missing SKU fails the deploy and the last good version stays live. Stock here is a snapshot for the prototype only. The live store keeps a stock ledger in its database and commits stock when Stripe confirms payment.

## Path to a live store

The full proposal is in [`docs/architecture.md`](docs/architecture.md), and the schema is in [`docs/data-model.md`](docs/data-model.md).

| Area | Proposed |
|---|---|
| Application | One Django app with a PostgreSQL database, on DigitalOcean (Sydney); the Django admin is the back office |
| Catalogue and stock | Edited in the admin; stock is a ledger of movements. The current Airtable base is imported, then retired. |
| Payments | Existing Stripe account: Stripe Checkout (cards, Apple/Google Pay, Afterpay) |
| Orders | Stripe webhook → orders, lines and stock movements in one transaction |
| Invoices | Xero: one invoice per order, replacing the Excel templates |
| Shipping | Courier weight bands in the admin; optional label tool for tracking |

## Credits

Lifestyle photos are openly licensed (CC BY 2.0, CC BY-SA 3.0, public domain). Full credits are on the site's About page and in `assets/js/data.js` (`PHOTOS`). Product images are generated illustrations, not supplier photography.
