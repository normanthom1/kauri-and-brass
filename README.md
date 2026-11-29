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
- **Product pages:** a sticky buy bar once the main button scrolls away, plating swatches, a "Buy more, pay less" tier table, and "Complete the kit" (matching bushings, drill and mandrel added in one tap). Consumables have a restock option.
- **Repeat purchase:**
  - "Your usuals" built from order history.
  - Reorder all on any past order.
  - Quick order by SKU or by pasting a list.
  - Automatic 5+/10+ bulk tiers.
  - Saved items.
- **Shipping:** NZ, Australia and worldwide rates, a free-shipping progress bar, GST removed for exports, a bulky-item surcharge, and a same-day dispatch countdown.
- **Checkout:** a three-step illustrative flow with Stripe-style card fields, Apple Pay/Google Pay, Afterpay and bank transfer on invoice. The confirmation page explains what Stripe, Airtable and invoicing would do behind the scenes in the live store.

## Stack

Plain HTML, CSS and ES modules with no build step and no dependencies. Routing is hash-based, so deep links work on GitHub Pages. The cart, saved items and prototype orders are kept in `localStorage`, and no personal data is stored.

```
index.html             shell: header, nav, footer, drawers
assets/css/styles.css  design tokens + components
assets/js/data.js      catalogue, shipping, tiers (shaped like a flat Airtable table)
assets/js/art.js       generated SVG product illustrations
assets/js/app.js       router, views, cart, search, checkout
assets/img/            lifestyle photos (WebP, credited on the About page)
tests/data.test.mjs    catalogue integrity check (unique SKUs, valid references, art renders)
tests/flow.py          browser flow checks, desktop + mobile (Playwright for Python)
```

Run locally: `npm start` (Python static server on :8080), then open http://localhost:8080. `npm test` runs the catalogue integrity check. With the server running, `npm run test:flow` runs 79 browser checks with Playwright for Python at 1440px and 390px: navigation, search, filters, the product page, cart, checkout, reorder and quick order.

Deploys on push to `main` via `.github/workflows/deploy.yml`.

## Path to a live store

| Area | Proposed |
|---|---|
| Catalogue & stock | Existing Airtable base → JSON at build time or a small serverless proxy |
| Payments | Existing Stripe account: Checkout or Payment Element (cards, Apple/Google Pay, Afterpay) |
| Orders | Stripe webhook → Airtable Orders, stock decrement |
| Invoices | Stripe Invoicing or Xero instead of the Excel templates |
| Shipping | NZ Post / NZ Couriers label tool for live rates and tracking |

## Credits

Lifestyle photos are openly licensed (CC BY 2.0, CC BY-SA 3.0, public domain). Full credits are on the site's About page and in `assets/js/data.js` (`PHOTOS`). Product images are generated illustrations, not supplier photography.
