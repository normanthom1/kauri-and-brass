# Kauri & Brass — prototype progress log

Client-facing ecommerce prototype for a NZ woodturning tools/parts/consumables business.
Resume from here after a context reset.

## Decisions
- **Brand:** Kauri & Brass — Turning Supply Co. (web search found no existing NZ business with this name).
  Kauri = iconic NZ timber, Brass = pen-kit tubes/fittings. Tagline: "Everything between the blank and the finished piece."
- **Palette:** walnut #1E1813 / #2B221B, brass #C8963F (accent, dark text on it), brass-ink #8A6020 (links), cream #FBF8F3 bg,
  sand #E6DCCB borders, kawakawa green #2F5D4A (shipping/success), rimu red #A23A22 (sale/errors).
- **Type:** Fraunces (display serif) + IBM Plex Sans (UI) + IBM Plex Mono (SKUs/specs). Google Fonts.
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
- Test scripts used during the build lived in the session scratchpad (flow.py / shots.py, Playwright Python); re-create if needed.
- Git Bash mangles `#/route` args → prefix commands with `MSYS_NO_PATHCONV=1`.

## Outstanding / next steps
- Re-check the product range against penkitsmall.com with the Chrome extension connected (couldn't access in this session).
- Replace generated product illustrations with real photography.
- Live integrations: Airtable catalogue sync, Stripe Checkout + webhook, invoicing (Stripe Invoicing/Xero), shipping label tool.
- Placeholder contact details (0800 number, email domain, Tauranga pickup) need confirming with the client.
