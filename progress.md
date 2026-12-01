# Kauri & Brass — prototype progress log

Client-facing ecommerce prototype for a NZ woodturning tools/parts/consumables business.
Resume from here after a context reset.

## Architecture decision and data model v2 (2026-12-01)
- **Airtable is being removed.** Live store = one Django 5.2 LTS app + PostgreSQL + Django admin on DigitalOcean Sydney, Stripe Checkout, one Xero invoice per order via a 15-minute job. Full proposal: `docs/architecture.md` (no history of earlier iterations kept in it, by request).
- **Data model v2** (`docs/data-model.md`, `assets/js/er.js`): 21 PostgreSQL tables + Django users; 24 diagram cards, 40 links (28 internal). Key changes from the Airtable-era model: stock ledger (`stock_movements`, sales included, `skus.on_hand` cached under row lock); `product_links` (kind needs/spares) instead of two self-links; `filters` / `filter_values` instead of 15 facet columns ("Fits kit" derived from links); `shipment_lines` with qty instead of a bare M2M + `qty_shipped`; typed `store_settings` + `bulk_tiers` instead of key/value; integer cents and grams everywhere; snapshots of tax treatment and Xero account on orders/lines; derived values (shipped qty, fulfilment, refund state, totals) never stored.
- Page copy updated (data-model intro, order confirmation, prototype page "Path to a live store", quick order, restock). Prototype stock tooling (`stock.csv`, `scripts/airtable-stock.mjs`) left in place for the demo.

## Data model (2026-11-30)
- `docs/data-model.md`: Airtable as system of record (15 tables), one Xero invoice per order, Airtable owns stock (calculated On hand, no stored count), reminder-email restocks. `scripts/airtable-stock.mjs` reads the SKUs table (On hand, Active only).
- Interactive ER diagram at `#/data-model` (`assets/js/er.js`, lazy-loaded): 18 cards (15 tables + Website, Stripe, Xero), 34 crow's-foot links, select/trace, link-field jump, search, all-fields and integrations toggles, pan/zoom/pinch, deep links `?t=<table>`. The model is hand-copied in er.js: keep it in step with the doc.
- Validation: `tests/flow.py` 102/102.

## Client feedback round 1 (2026-11-30)
Client approved layouts and flows ("pretty much what I had in mind"). Details (products, prices, copy) are theirs to supply. Corrections applied:
- **Freight scales with weight, never free.** Removed the $100/$250 free-shipping thresholds, progress bar and bulky surcharge. Each row has `w` (grams; variants `[label, Δprice, weight×]`), cart = Σ weight + `PACKING_G` 150 g → weight band per zone/service (`SHIPPING`, `freight()` in data.js). Bulky items carry cubic weight. Shipping page rate card is generated from the same table.
- **No change-of-mind returns.** Returns copy is now faulty/damaged/wrong only; the CGA line stays (required).
- **Ships next working day.** The 2pm same-day countdown is replaced by `shipDay()` (weekends skipped, public holidays not). NZ consolidated to one tracked courier + rural + pickup.
- **Linking bushings, spare tubes, drills, instructions** (the client called this the key thing good sites get right): explicit `spares` + `doc` fields beside `needs`; PDP "Spares, refills & instructions" box with quick add, and the reverse "Fits these kits" on every part, both from the same links.
- **Stock + backorder**: per-SKU `assets/stock.csv` (sku, qty, backorder, eta), loaded on boot (`applyStock`). Cart caps at shelf qty unless backorderable; sold-out shows disabled; backorder lines flagged; stale carts trimmed (`fitCart`). All adds route through `addToCart`/`addMany`. Daily path: upload CSV via GitHub, or the deploy workflow pulls from Airtable (`scripts/airtable-stock.mjs`, token as secret). `npm test` blocks deploys with missing/unknown SKUs.
- **Not done (needed approval):** an hourly `schedule` trigger on the deploy workflow was blocked by the permission classifier; Airtable sync currently runs on push or manual "Run workflow".
- **Open questions for client:** dispatch-vs-delivery meaning of "next day"; courier rates/weights; split-shipment freight for backorders; whether pickup exists; which SKUs allow backorder.
- **Validation:** `npm test` ok; `tests/flow.py` 94/94 at 1440 and 390 (now self-serving via Playwright routing, no server needed).

## Redesign v2 (2026-11-30): "workshop catalogue"
Full visual and UX redesign of the front end. The catalogue data, pricing logic, cart, checkout and quick order are unchanged.
- **Why:** v1 worked but looked templated. It had four stacked header bars, nine homepage sections of equal weight, a "Welcome back" block shown to first-time visitors, busy cards and photos buried low on the page. The mobile homepage was 10.7k px tall.
- **Type:** Besley (Clarendon slab, display, latin-ext for macrons) + Archivo (UI; `font-stretch: 80%` for stamped labels) + IBM Plex Mono (SKUs). Lining numerals forced because Besley defaults to old-style.
- **Palette:** paper #f2ede4 / #e9e2d5, ink #1b1611, night #16120e, brass #c08c31 (fills, dark text) / brass-ink #835a13 (text), kawakawa #24473a, rimu #9a3a22. All text pairs checked at 4.5:1 or better.
- **Chrome:** one announcement bar (shipping + prototype stamp + currency) and a sticky header with Shop (mega menu grouped Make / Tools / Finish), Pen kits, Blanks, Start here and Reorder. The mobile tab bar is gone; mobile has menu, search toggle and cart.
- **Homepage:** hero with a shoppable tag, a promise strip, the range index, a "Start here" starter-set section (dark), the kit finder, best sellers, matched parts ("Add all four"), the gallery, bulk pricing + your usuals, and shipping. On mobile: 4 best sellers, and the gallery and kit finder become swipe rows.
- **Product page:** category kicker, tier table moved next to the buy button, open description and specs instead of accordions, sticky buy bar (scroll-based).
- **Files:** index.html, assets/css/styles.css (rewritten), assets/js/app.js (home, card, product page, chrome/nav, about, prototype views; `DEPTS`, `SETUP`, `toggleSearch`, `watchBuy`, `data-add-set`), README.md, tests/flow.py (new), package.json (`test:flow`).
- **Validation:** `npm test` ok; `tests/flow.py` 79/79 at 1440 and 390, no console errors, no horizontal overflow on 18 routes.

## Decisions (v1)
- **Brand:** Kauri & Brass — Turning Supply Co. (web search found no existing NZ business with this name).
  Kauri = iconic NZ timber, Brass = pen-kit tubes/fittings. Tagline: "Everything between the blank and the finished piece."
- **Palette:** walnut #1E1813 / #2B221B, brass #C8963F (accent, dark text on it), brass-ink #8A6020 (links), cream #FBF8F3 bg,
  sand #E6DCCB borders, kawakawa green #2F5D4A (shipping/success), rimu red #A23A22 (sale/errors).
- **Type (v1, superseded):** Fraunces + IBM Plex Sans + IBM Plex Mono.
- **Stack:** zero-build vanilla HTML/CSS/ES modules, hash router (works on GitHub Pages with no 404 hacks),
  localStorage for cart/saved/orders (no PII stored). Deployed via GitHub Actions Pages workflow (same pattern as user's other client prototypes).
- **Product imagery:** generated SVG product illustrations (`assets/js/art.js`) — consistent, honest (no copied supplier photos).
  Lifestyle photos: openly licensed (CC BY / CC BY-SA / public domain) from Flickr/Wikimedia via Openverse; credited on About page.
- **Prices:** illustrative NZD incl. GST; GST removed at checkout for international delivery. Site-wide "prototype" notice.
- **Repeat purchase:** quantity tier pricing (5+ / 10+), "Your usuals" + reorder from order history, Quick Order by SKU/paste list,
  "Complete the kit" bundles on pen kits, restock reminders on consumables, saved list.
- **No reviews/ratings** — would be fabricated. No real payment or customer data; checkout is illustrative.

## Research notes
- Chrome extension tools were NOT available in this session → could not use the logged-in supplier session.
- penkitsmall.com public fetch hit an Alibaba Cloud WAF interstitial; an automated headless bypass was denied (correctly) → catalogue
  built from standard industry pen-kit/woodturning ranges instead. **Outstanding:** re-check product range against supplier with Chrome.
- pennstateind.com 403; turnerswarehouse.com partly rate-limited. Takeaways used: clear kit/tool/blank separation,
  mix-and-match quantity discounts, visible free-shipping threshold, contact + hours in footer, avoid sprawling duplicated nav (TW weakness),
  avoid deep unfiltered category trees (Classic Nib weakness) → faceted filtering instead.

## Status
- [x] Research (partial, see above)
- [x] Brand + design system
- [x] Images processed → `assets/img/*.webp`
- [x] Build site: index.html, assets/css/styles.css, assets/js/{data,art,app}.js (135 products / 248 SKUs)
- [x] `npm test` catalogue integrity check (tests/data.test.mjs); SKU uniqueness also asserted at import
- [x] Playwright flow tests, desktop 1440 + mobile 390: 36/36 checks pass (local and live), no console errors, no horizontal overflow
      (search suggest, facet filter, mobile filter sheet, list-view add, variant/qty/tiers, complete-the-kit,
      cart + AU GST removal, checkout validation → order → confirmation, reorder, quick-order paste/SKU, drawer, menu, mega menu)
- [x] GitHub repo `normanthom1/kauri-and-brass` + Pages via Actions workflow (.github/workflows/deploy.yml)
- [x] Live: https://normanthom1.github.io/kauri-and-brass/ (flow suite re-run against live: all pass)

## Notes for next session
- Local dev: `python -m http.server 8931` (port 8765 is the user's Job Finder app, don't use it).
- Browser flow checks live in `tests/flow.py`: `python tests/flow.py` serves the repo itself (no server); `BASE=<url>` tests a running/deployed copy.
- Git Bash mangles `#/route` args → prefix commands with `MSYS_NO_PATHCONV=1`.

## Outstanding / next steps
- Real product photography would lift the v2 cards most; the layout already gives images square, generous frames.
- Lifestyle photos are CC-licensed community shots, not NZ-specific. Commission or source NZ workshop photography for the hero and "Start here".
- Re-check the product range against penkitsmall.com with the Chrome extension connected (couldn't access in this session).
- Replace generated product illustrations with real photography.
- Live integrations: Airtable catalogue sync, Stripe Checkout + webhook, invoicing (Stripe Invoicing/Xero), shipping label tool.
- Placeholder contact details (0800 number, email domain, Tauranga pickup) need confirming with the client.
