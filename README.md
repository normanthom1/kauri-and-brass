# Kauri & Brass: woodturning supplies store prototype

A clickable, front-end-only ecommerce prototype for a New Zealand business selling woodturning tools, parts and consumables. It shows a proposed brand, catalogue structure and buying experience. It is not a working shop: products, prices and stock are samples, and no payments or personal details are processed.

**Live:** https://normanthom1.github.io/kauri-and-brass/

## What's in it

- **Brand:** Kauri & Brass, Turning Supply Co. The logo is a turned spindle in brass on a walnut disc. The palette is walnut, brass and cream, with kawakawa green for shipping and success messages and rimu red for errors. Type is Fraunces with IBM Plex Sans and IBM Plex Mono.
- **Catalogue:** 135 sample products (248 SKUs) across 9 categories, tagged by kit, tube size, plating and fit.
- **Discovery:**
  - Mega menu.
  - Search with suggestions and synonyms ("glue" finds CA).
  - Faceted filters that show a count for each option.
  - Grid view and a list view with quick add.
- **Product pages:** plating swatches, tier pricing table, and "Complete the kit" (matching bushings, drill and mandrel added in one tap). Consumables have a restock option.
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
```

Run locally: `npm start` (Python static server on :8080), then open http://localhost:8080. Run the check with `npm test`.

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
