// Interactive ER diagram of the live-store data model, mounted by the #/data-model route.
// ponytail: the model is copied by hand from docs/data-model.md; change both together.

const GROUPS = { cat: ['Catalogue', '#c08c31'], stock: ['Stock', '#a06d10'], sales: ['Sales', '#2a5a45'], ship: ['Shipping & config', '#7a6650'], site: ['Website', '#4a5d73'], stripe: ['Stripe', '#5b57d1'], xero: ['Xero', '#0e7c86'] };
const EXT = new Set(['site', 'stripe', 'xero']);

// Fields: [name, type, flags, note]. Flags: pk primary field · uk unique (enforced in code) · fk link · inv:<table> inverse link ·
// calc formula/rollup/lookup · fn written only by functions · stripe / xero / site integration · obj external object.
const TABLES = [
  { id: 'categories', g: 'cat', name: 'Categories', one: 'category', d: 'The nine shop categories, grouped into Make, Tools and Finish for the menu.', f: [
    ['Name', 'Single line text', 'pk', '"Pen Kits"'], ['Slug', 'Single line text', 'uk', 'URL segment, e.g. pen-kits. Set once, never changed.'],
    ['Nav label', 'Single line text', '', 'Optional short name, e.g. "Blanks"'], ['Department', 'Single select', '', 'Make / Tools / Finish'],
    ['Blurb', 'Long text'], ['Image', 'Attachment', '', 'Category banner'], ['Sort', 'Number'],
    ['Xero sales account', 'Single line text', 'xero', 'Revenue account code for this category\'s lines, e.g. 200. Splits sales by category in the P&L.'],
    ['Subcategories', 'Link', 'inv:subcategories', 'Inverse of Subcategories.Category'] ] },
  { id: 'subcategories', g: 'cat', name: 'Subcategories', one: 'subcategory', d: 'Groups within a category, e.g. Twist ballpoints.', f: [
    ['Label', 'Formula', 'pk calc', '{Category name} & " › " & {Name}, because names repeat across categories'], ['Name', 'Single line text', '', '"Twist ballpoints"'],
    ['Slug', 'Single line text', 'uk', 'Unique within its category, e.g. twist'], ['Category', 'Link', 'fk', 'Exactly one'], ['Sort', 'Number'],
    ['Products', 'Link', 'inv:products', 'Inverse of Products.Subcategory'] ] },
  { id: 'products', g: 'cat', name: 'Products', one: 'product', d: 'One row per product page: the copy, the filters, and the part links behind Complete the kit, Spares and Fits these kits.', f: [
    ['Name', 'Single line text', 'pk', '"Slimline Twist Pen Kit"'], ['Product code', 'Single line text', 'uk', 'e.g. PK-SLM; the prefix of its SKUs'],
    ['Slug', 'Single line text', 'uk', 'URL /p/<slug>. Set once.'], ['Subcategory', 'Link', 'fk', 'Exactly one; category via lookup'],
    ['Category', 'Lookup', 'calc', 'From Subcategory'], ['Description', 'Long text'], ['Specs', 'Long text', '', 'One "Label: value" per line'],
    ['Option name', 'Single select', '', 'Plating / Pack / Grit / Ink / Size …; blank for single-SKU products'],
    ['Facets ×15', 'Single select', '', 'One field per filter: Mechanism, Tube size, Refill, Fits kit, Drill size, Morse taper, Origin, Material, Type, Viscosity, Steel, Backing, Width, Fixing, Pack'],
    ['Badge', 'Single select', '', 'Best seller, New, Value pack, Starter …'],
    ['Needs', 'Link', 'fk', 'Parts needed to make it: bushings, drill, mandrel ("Complete the kit")'],
    ['Spares', 'Link', 'fk', 'Replacement tubes, refills, mechanisms, clips, inserts'],
    ['Instructions', 'Attachment', '', 'Assembly PDF. The build copies it, because Airtable file links expire.'], ['Images', 'Attachment', '', 'First image is the main one'],
    ['Restock eligible', 'Checkbox', '', 'Consumable: offers "Restock every N weeks"'], ['Active', 'Checkbox', '', 'Published on the site'], ['Sort', 'Number', '', 'Featured order'],
    ['SKUs', 'Link', 'inv:skus', 'Inverse of SKUs.Product'], ['From price', 'Rollup', 'calc', 'MIN(SKUs.Price)'] ] },
  { id: 'skus', g: 'cat', name: 'SKUs', one: 'SKU', d: 'One row per sellable variant. Price, weight and stock live here; On hand is calculated, never typed in.', f: [
    ['SKU', 'Single line text', 'pk uk', 'e.g. KB-PK-SLM-CHR. The join key for quick order, stock.csv, Stripe metadata and Xero line text. Never reused.'],
    ['Product', 'Link', 'fk', 'Exactly one'], ['Option', 'Single line text', '', '"Chrome"; "Standard" for single-SKU products'],
    ['Price', 'Currency', '', 'NZD incl. GST, absolute'], ['Weight g', 'Number', '', 'Packed shipping weight per unit; cubic weight for big, light items'],
    ['Unit cost', 'Currency', '', 'Optional, ex GST, for margin and cost of goods'], ['Opening stock', 'Number', '', 'Count as at Opening date'], ['Opening date', 'Date'],
    ['Adjusted', 'Rollup', 'calc', 'SUM(Stock Adjustments.Qty change), unarchived rows only'], ['Sold', 'Rollup', 'calc', 'SUM(Order Lines.Qty committed), unarchived rows only'],
    ['On hand', 'Formula', 'calc site', 'Opening stock + Adjusted − Sold. Negative means oversold. Exported to stock.csv.'],
    ['Backorder', 'Checkbox', '', 'Can be ordered at zero stock'], ['ETA', 'Single line text', '', '"mid-January", shown on backorder'], ['Active', 'Checkbox'],
    ['Sort', 'Number', '', 'Option order on the product page'], ['Stock Adjustments', 'Link', 'inv:stockadj', 'Inverse'], ['Order Lines', 'Link', 'inv:lines', 'Inverse'],
    ['Restock Plans', 'Link', 'inv:restock', 'Inverse'] ] },
  { id: 'stockadj', g: 'stock', name: 'Stock Adjustments', one: 'stock adjustment', d: 'Every stock change that isn\'t a sale: deliveries, stocktakes, damage, returns. The order line is the record of a sale.', f: [
    ['ID', 'Autonumber', 'pk'], ['SKU', 'Link', 'fk'], ['Qty change', 'Number', '', 'Signed: +24 received, −1 damaged'],
    ['Reason', 'Single select', '', 'Received, Stocktake correction, Damaged / lost, Returned to stock, Write-off'],
    ['Reference', 'Single line text', '', 'Supplier invoice, refund ID …'], ['Note', 'Long text'], ['Created', 'Created time'], ['Created by', 'Created by'],
    ['Archived', 'Checkbox', '', 'Set by the year-end roll-forward'] ] },
  { id: 'lines', g: 'sales', name: 'Order Lines', one: 'order line', d: 'One row per SKU per order. Committed lines count against stock; quantities shipped and cancelled drive fulfilment.', f: [
    ['Line', 'Formula', 'pk calc', '{Order number} & " · " & {SKU code}'],
    ['Line key', 'Single line text', 'fn uk stripe', '<checkout session ID>:<SKU>[:restock]. The upsert key, so a re-delivered webhook can\'t duplicate lines.'],
    ['Order', 'Link', 'fk'], ['SKU', 'Link', 'fk', 'Drives the stock rollup'], ['SKU code · Description', 'Single line text', '', 'Snapshot'], ['Qty', 'Number'],
    ['Unit list price', 'Currency', '', 'Snapshot of SKUs.Price'], ['Discount · reason', 'Percent', '', 'Bulk 5+, Bulk 10+, Restock'],
    ['Unit price', 'Currency', '', 'Charged per unit: incl. GST for NZ, GST-exclusive for exports. The same cents go to Stripe and Xero.'],
    ['Line total', 'Formula', 'calc', 'Qty × Unit price'], ['Weight g', 'Number', '', 'Snapshot per unit'],
    ['Sales account', 'Lookup', 'calc', 'SKU → Product → Category → Xero sales account'],
    ['Committed', 'Checkbox', 'fn', 'Ticked when paid (card) or placed (invoice orders)'],
    ['Qty committed', 'Formula', 'calc', 'IF(Committed, Qty − Qty cancelled, 0); summed by SKUs.Sold'],
    ['Qty backordered', 'Number', 'fn', 'Units beyond stock at order time'], ['Qty shipped · cancelled', 'Number', '', 'Shipped at dispatch; cancelled releases stock'],
    ['Shipments', 'Link', 'inv:shipments', 'Inverse of Shipments.Lines'], ['Restock plan', 'Link', 'fk', 'The line that started a plan, or a reorder from one'],
    ['Archived', 'Checkbox', '', 'Year-end'] ] },
  { id: 'restock', g: 'sales', name: 'Restock Plans', one: 'restock plan', d: 'A customer\'s "restock every N weeks" choice. A daily job emails a one-click reorder link with 5% off.', f: [
    ['Plan', 'Formula', 'pk calc', 'Customer + SKU'], ['Customer', 'Link', 'fk'], ['SKU', 'Link', 'fk', 'Product must be Restock eligible'], ['Qty', 'Number'],
    ['Every weeks', 'Number', '', '4 / 6 / 8 / 12 / 16'], ['Next due', 'Date', '', 'Last order date + interval'], ['Status', 'Single select', '', 'Active, Paused, Cancelled'],
    ['Last reminded', 'Date', 'fn'], ['Order Lines', 'Link', 'inv:lines', 'Inverse of Order Lines.Restock plan'] ] },
  { id: 'orders', g: 'sales', name: 'Orders', one: 'order', d: 'Written only by functions; the owner works them through views. A snapshot of names, prices, weights and address at the time of sale.', f: [
    ['Order number', 'Formula', 'pk calc', '"KB-" & ({Autonumber} + 10000)'], ['Customer', 'Link', 'fk'],
    ['Contact snapshot', 'Single line text', '', 'Email, name, company and phone at the time of order'],
    ['Ship-to address', 'Single line text', '', 'Snapshot: line 1, line 2, suburb, city, postcode'], ['Ship country', 'Link', 'fk'], ['Zone', 'Lookup', 'calc', 'From Ship country'],
    ['Rural', 'Checkbox', '', 'Rural surcharge applied'], ['Shipping service', 'Link', 'fk'], ['Packed weight g', 'Number', '', 'Snapshot'],
    ['Freight', 'Currency', '', 'Snapshot of freight charged'], ['Items total', 'Rollup', 'calc', 'SUM(Order Lines.Line total)'], ['Order total', 'Formula', 'calc', 'Items total + Freight'],
    ['Amount charged', 'Currency', 'fn', 'From Stripe amount_total, or the Xero total for invoice orders'], ['Totals match', 'Formula', 'calc', 'False means a bug'],
    ['GST', 'Currency', 'fn', 'From the Xero invoice TotalTax, so it always equals the books'], ['Savings', 'Rollup', 'calc', 'Bulk and restock discounts'],
    ['Payment method', 'Single select', '', 'Card, Apple / Google Pay, Afterpay, Bank transfer'],
    ['Payment status', 'Single select', '', 'Awaiting payment, Paid, Partially refunded, Refunded, Disputed, Cancelled'],
    ['Fulfilment status', 'Formula', 'calc', 'Unfulfilled / Partially shipped / Shipped / Cancelled, from line quantities'],
    ['Qty ordered · shipped · cancelled', 'Rollup', 'calc', 'Feed Fulfilment status'], ['Placed at · Paid at', 'Date (with time)'], ['Customer note · Internal notes', 'Long text'],
    ['Stripe checkout session ID', 'Single line text', 'fn uk stripe', 'cs_…; the upsert key for card orders'],
    ['Stripe payment intent ID', 'Single line text', 'fn stripe', 'pi_…; needed for refunds and disputes'],
    ['Xero invoice ID', 'Single line text', 'fn xero', 'Plus the Xero invoice number'], ['Xero sync', 'Single select', 'fn', 'Pending, Synced, Error; plus error text and synced at'],
    ['Order Lines', 'Link', 'inv:lines', 'Inverse'], ['Shipments', 'Link', 'inv:shipments', 'Inverse'], ['Refunds', 'Link', 'inv:refunds', 'Inverse'], ['Archived', 'Checkbox', '', 'Year-end'] ] },
  { id: 'shipments', g: 'sales', name: 'Shipments', one: 'shipment', d: 'One per parcel. An order can have several, for example when backorders follow later.', f: [
    ['Shipment', 'Autonumber', 'pk'], ['Order', 'Link', 'fk'], ['Lines', 'Link', 'fk', 'What\'s in the box'], ['Carrier', 'Single select', '', 'NZ Couriers, NZ Post …'],
    ['Tracking number', 'Single line text'], ['Tracking URL', 'Formula', 'calc', 'From carrier + number'], ['Parcel weight g', 'Number', '', 'Actual weight'],
    ['Courier cost', 'Currency', '', 'Optional, ex GST'], ['Status', 'Single select', '', 'Packed, Dispatched, Delivered'],
    ['Dispatched at', 'Date (with time)', '', 'Triggers the tracking email'] ] },
  { id: 'refunds', g: 'sales', name: 'Refunds', one: 'refund', d: 'Faults, damage, wrong items and cancellations only. Card refunds are made in Stripe and arrive by webhook.', f: [
    ['Refund', 'Autonumber', 'pk'], ['Order', 'Link', 'fk'], ['Stripe refund ID', 'Single line text', 'fn uk stripe', 're_…; the upsert key'], ['Amount', 'Currency'],
    ['Reason', 'Single select', '', 'Faulty, Damaged in transit, Wrong item, Not supplied / cancelled, Other'], ['Lines', 'Link', 'fk', 'Optional, for reporting'],
    ['Status', 'Single select', '', 'Pending, Succeeded, Failed'], ['Created at', 'Date (with time)'],
    ['Xero credit note ID', 'Single line text', 'fn xero', 'Plus sync status and error'] ] },
  { id: 'customers', g: 'sales', name: 'Customers', one: 'customer', d: 'One row per buyer, keyed by email. Upserted at checkout and mirrored to a Stripe Customer and a Xero Contact.', f: [
    ['Email', 'Email', 'pk uk', 'Lower-cased; the upsert key'], ['First / last name', 'Single line text'], ['Company / club', 'Single line text'], ['Phone', 'Phone'],
    ['Type', 'Single select', '', 'Retail, Trade, Club, School'], ['Invoice allowed', 'Checkbox', '', 'May pay by bank transfer on invoice'],
    ['Terms days', 'Number', '', 'Xero due-date offset for invoice orders'], ['Default address', 'Single line text', '', 'Line 1, line 2, suburb, city, postcode'],
    ['Country', 'Link', 'fk'], ['Marketing consent', 'Checkbox', '', 'Opt-in at checkout, with consent date'],
    ['Stripe customer ID', 'Single line text', 'fn stripe', 'cus_…'], ['Xero contact ID', 'Single line text', 'fn xero', 'GUID'], ['Notes', 'Long text'],
    ['Orders', 'Link', 'inv:orders', 'Inverse'], ['Restock Plans', 'Link', 'inv:restock', 'Inverse'],
    ['Order count · Lifetime spend · Last order', 'Rollup', 'calc', 'Over paid orders'] ] },
  { id: 'countries', g: 'ship', name: 'Countries', one: 'country', d: 'Where the store ships, and whether a sale is domestic (15% GST) or export (zero-rated).', f: [
    ['Code', 'Single line text', 'pk', 'ISO 3166-1 alpha-2, e.g. NZ'], ['Name', 'Single line text'], ['Zone', 'Single select', '', 'NZ / AU / INT'],
    ['Active', 'Checkbox', '', 'Offered at checkout'] ] },
  { id: 'services', g: 'ship', name: 'Shipping Services', one: 'shipping service', d: 'Courier services per zone. Freight comes from their weight bands.', f: [
    ['Name', 'Single line text', 'pk', '"Tracked courier"'], ['Code', 'Single line text', 'uk', 'Stable ID used by the site and orders, e.g. nz-cour'],
    ['Zone', 'Single select', '', 'NZ / AU / INT'], ['ETA', 'Single line text'], ['Per extra kg', 'Currency', '', 'Per kg (or part) above the top band'],
    ['Pickup', 'Checkbox', '', 'No freight charge'], ['Active', 'Checkbox'], ['Sort', 'Number'], ['Freight Bands', 'Link', 'inv:bands', 'Inverse'] ] },
  { id: 'bands', g: 'ship', name: 'Freight Bands', one: 'freight band', d: 'Weight bands per service. Freight is the first band at or above the packed weight, plus per extra kg, plus the rural surcharge.', f: [
    ['Band', 'Formula', 'pk calc', '{Service name} & " ≤ " & {Max kg} & " kg"'], ['Service', 'Link', 'fk'], ['Max kg', 'Number', '', 'Upper bound, inclusive'],
    ['Price', 'Currency', '', 'NZD; incl. GST for NZ services'] ] },
  { id: 'settings', g: 'ship', name: 'Settings', one: 'setting', d: 'Key/value config the owner can change without a deploy: bulk tiers, restock discount, low-stock threshold, packing allowance, rural surcharge, Xero codes.', f: [
    ['Key', 'Single line text', 'pk', 'e.g. bulk_tier_1_min'], ['Value', 'Single line text', 'xero', 'Parsed by code. The xero_* keys hold account codes and tax types.'], ['Notes', 'Long text'] ] },
  { id: 'site', g: 'site', name: 'Website', one: 'website', d: 'The static store. Catalogue and stock are generated from Airtable at deploy time; serverless functions handle checkout and webhooks.', f: [
    ['Catalogue JSON', 'build', 'obj', 'Built from Categories, Subcategories, Products, SKUs, Countries, Shipping Services, Freight Bands and Settings. Images and PDFs are downloaded, because Airtable file links expire.'],
    ['stock.csv', 'CSV', 'obj', 'SKU, On hand, Backorder, ETA via scripts/airtable-stock.mjs. A missing or unknown SKU fails the deploy.'] ] },
  { id: 'stripe', g: 'stripe', name: 'Stripe', one: 'Stripe object', d: 'Payments. Checkout Sessions are built server-side from live Airtable prices; webhooks write orders and refunds back.', f: [
    ['Customer', 'cus_…', 'obj', 'Created by Checkout (customer_creation: always). The ID is saved on Customers.'],
    ['Checkout Session', 'cs_…', 'obj', 'Line items carry SKU metadata and one fixed shipping rate. Its ID is the upsert key for Orders and Order Lines.'],
    ['PaymentIntent', 'pi_…', 'obj', 'The payment. Its metadata gets the order number; used for refunds and disputes.'],
    ['Refund', 're_…', 'obj', 'Made in the Stripe dashboard; the webhook upserts Refunds.'],
    ['Payouts & fees', 'po_…', 'obj', 'Not synced by code: arrives in Xero through the Stripe bank feed.'] ] },
  { id: 'xero', g: 'xero', name: 'Xero', one: 'Xero object', d: 'Accounting. One invoice per order, payments into a Stripe clearing account, credit notes for refunds. Fees and payouts arrive through the Stripe bank feed.', f: [
    ['Contact', 'ContactID', 'obj', 'Found by email or created. Contact names must be unique in Xero.'],
    ['Invoice', 'ACCREC', 'obj', 'One per order; number = order number; Inclusive amounts; AUTHORISED. Lines use category account codes; freight has its own line.'],
    ['Payment', 'Payment', 'obj', 'Card orders: the full amount into the Stripe clearing account, reference = PaymentIntent ID.'],
    ['Credit note', 'ACCRECCREDIT', 'obj', 'One per refund, allocated to the invoice.'],
    ['Accounts & tax rates', 'Codes', 'obj', 'Sales account per category; freight and clearing accounts and tax types (OUTPUT2 / ZERORATED) from Settings.'],
    ['Stripe clearing account', 'Bank feed', 'obj', 'Charges match the payments above, a bank rule codes the fees, payouts transfer to the main bank account.'] ] },
];
const BY = Object.fromEntries(TABLES.map(t => [t.id, t]));
// Columns, left to right, ordered to keep connectors short.
const COLS = [['categories', 'subcategories', 'products'], ['site', 'skus', 'stockadj'], ['lines', 'restock'], ['orders', 'shipments', 'refunds'], ['customers', 'stripe', 'xero'], ['countries', 'services', 'bands', 'settings']];

// [from table, from field (null = whole table), to table, to field (null = its header), from end, to end].
// An end is how many rows of that table relate to one row of the other: 1 exactly one · 01 zero or one · n zero or more · 1n one or more.
const EDGES = [
  ['subcategories', 'Category', 'categories', null, 'n', '1'], ['products', 'Subcategory', 'subcategories', null, 'n', '1'],
  ['products', 'Needs', 'products', null, 'n', 'n'], ['products', 'Spares', 'products', null, 'n', 'n'],
  ['skus', 'Product', 'products', null, '1n', '1'], ['stockadj', 'SKU', 'skus', null, 'n', '1'],
  ['lines', 'SKU', 'skus', null, 'n', '1'], ['lines', 'Order', 'orders', null, '1n', '1'], ['lines', 'Restock plan', 'restock', null, '1n', '01'],
  ['restock', 'Customer', 'customers', null, 'n', '1'], ['restock', 'SKU', 'skus', null, 'n', '1'],
  ['orders', 'Customer', 'customers', null, 'n', '1'], ['orders', 'Ship country', 'countries', null, 'n', '1'], ['orders', 'Shipping service', 'services', null, 'n', '1'],
  ['customers', 'Country', 'countries', null, 'n', '01'], ['shipments', 'Order', 'orders', null, 'n', '1'], ['shipments', 'Lines', 'lines', null, 'n', '1n'],
  ['refunds', 'Order', 'orders', null, 'n', '1'], ['refunds', 'Lines', 'lines', null, 'n', 'n'], ['bands', 'Service', 'services', null, '1n', '1'],
  ['products', null, 'site', 'Catalogue JSON', 'n', '1'], ['skus', 'On hand', 'site', 'stock.csv', 'n', '1'],
  ['customers', 'Stripe customer ID', 'stripe', 'Customer', '01', '01'], ['orders', 'Stripe checkout session ID', 'stripe', 'Checkout Session', '01', '01'],
  ['orders', 'Stripe payment intent ID', 'stripe', 'PaymentIntent', '01', '01'], ['lines', 'Line key', 'stripe', 'Checkout Session', 'n', '1'],
  ['refunds', 'Stripe refund ID', 'stripe', 'Refund', '01', '01'], ['customers', 'Xero contact ID', 'xero', 'Contact', '01', '1'],
  ['orders', 'Xero invoice ID', 'xero', 'Invoice', '01', '1'], ['refunds', 'Xero credit note ID', 'xero', 'Credit note', '01', '1'],
  ['categories', 'Xero sales account', 'xero', 'Accounts & tax rates', 'n', '1'], ['settings', 'Value', 'xero', 'Accounts & tax rates', 'n', '1'],
  ['stripe', 'PaymentIntent', 'xero', 'Payment', '1', '01'], ['stripe', 'Payouts & fees', 'xero', 'Stripe clearing account', 'n', '1'],
].map(([from, ff, to, tf, fe, te]) => {
  const idx = (t, n) => { if (n == null) return null; const i = BY[t].f.findIndex(r => r[0] === n); if (i < 0) throw new Error(`ER model: ${t}.${n} not found`); return i; };
  const ext = EXT.has(BY[from].g) || EXT.has(BY[to].g);
  return { from, ff, to, tf, fe, te, fi: idx(from, ff), ti: idx(to, tf), ext, c: ext ? GROUPS[EXT.has(BY[to].g) ? BY[to].g : BY[from].g][1] : '' };
});

const KEY = new Set(['pk', 'uk', 'fk', 'stripe', 'xero', 'site', 'obj']); // fields shown on a collapsed card
const BADGE = { pk: ['PK', 'Primary field'], uk: ['UQ', 'Unique, enforced in code'], fk: ['FK', 'Links to another table'], calc: ['ƒ', 'Calculated: formula, rollup or lookup'], fn: ['fn', 'Written only by functions'], stripe: ['S', 'Stripe ID or mapping'], xero: ['X', 'Xero ID or mapping'], site: ['W', 'Published to the website'] };
const SHORT = { 'Single line text': 'text', 'Long text': 'long text', 'Single select': 'select', 'Date (with time)': 'date-time', 'Created time': 'created', 'Created by': 'creator', Autonumber: 'auto #', Attachment: 'file' };
const PHRASE = { 1: 'exactly one', '01': 'zero or one', n: 'zero or more', '1n': 'one or more' };
// Crow's-foot ends, drawn in local space: the card edge is x=0 and the line runs out along +x.
const END = { 1: 'M7 -6V6M11 -6V6', '01': 'M7 -6V6', n: 'M0 -6L11 0M0 6L11 0', '1n': 'M0 -6L11 0M0 6L11 0M14 -6V6' };
const RING = { '01': 14.5, n: 15.5 };

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const flagsOf = fl => (fl || '').split(' ').filter(Boolean);
const glyph = (kind, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="${END[kind]}"/>${RING[kind] ? `<circle class="o" cx="${RING[kind]}" r="3.5"/>` : ''}</g>`;
const endIcon = kind => `<svg class="er-end" viewBox="-2 -9 46 18" width="46" height="18" aria-hidden="true"><g class="er-e"><path d="M0 0H42"/>${glyph(kind, 42, 0, -1)}</g></svg>`;
const badges = fl => fl.filter(f => BADGE[f]).map(f => `<b class="er-b er-b-${f}" title="${BADGE[f][1]}">${BADGE[f][0]}</b>`).join('');
const linkOf = (t, i) => EDGES.find(e => !e.ext && e.from === t && e.fi === i)?.to;
const typeLabel = (t, i) => { const [, type, fl] = t.f[i], to = linkOf(t.id, i), inv = flagsOf(fl).find(f => f.startsWith('inv:'))?.slice(4); return to ? `→ ${BY[to].name}` : inv ? `← ${BY[inv].name}` : SHORT[type] || type.toLowerCase(); };
const linksOf = id => { const ids = new Set([id]), es = new Set(); EDGES.forEach((e, i) => { if (e.from === id || e.to === id) { ids.add(e.from); ids.add(e.to); es.add(i); } }); return [ids, es]; };

function cardHtml(t) {
  let hidden = 0;
  const rows = t.f.map(([n, type, fl, note], i) => {
    const flags = flagsOf(fl), key = flags.some(f => KEY.has(f)), go = linkOf(t.id, i);
    if (!key) hidden++;
    const inner = `${badges(flags)}<span class="er-fn">${esc(n)}</span><span class="er-ft">${esc(typeLabel(t, i))}</span>`;
    return `<li class="er-f${key ? '' : ' er-x'}" data-i="${i}">${go && go !== t.id
      ? `<button type="button" class="er-row" data-go="${go}" title="${esc(n)}: go to ${esc(BY[go].name)}">${inner}</button>`
      : `<span class="er-row" title="${esc(type + (note ? ': ' + note : ''))}">${inner}</span>`}</li>`;
  }).join('');
  return `<article class="er-card${EXT.has(t.g) ? ' ext' : ''}" data-t="${t.id}" style="--g:${GROUPS[t.g][1]}">
    <button type="button" class="er-h" data-sel="${t.id}" aria-pressed="false"><span class="er-k">${esc(GROUPS[t.g][0])}</span><span class="er-n">${esc(t.name)}</span><span class="er-c">${linksOf(t.id)[1].size} links</span></button>
    <ul class="er-fields">${rows}</ul>
    ${hidden ? `<button type="button" class="er-more" data-more aria-expanded="false" data-n="${hidden}">+ ${hidden} more fields</button>` : ''}
  </article>`;
}

function overview() {
  const groups = Object.entries(GROUPS).map(([g, [name, col]]) => ({ name, col, ts: TABLES.filter(t => t.g === g) }));
  return `<p class="kicker">Live store</p><h2 class="er-ph">Data model</h2>
    <p>${TABLES.filter(t => !EXT.has(t.g)).length} Airtable tables, and the Stripe, Xero and website objects they sync with. Select a table to trace its links. Links on a card jump to the table they point to.</p>
    <h3 class="er-sh">How to read it</h3>
    <ul class="er-legend">${Object.keys(PHRASE).map(k => `<li>${endIcon(k)}<span>${PHRASE[k]}</span></li>`).join('')}
      <li><svg class="er-end" viewBox="0 -9 46 18" width="46" height="18" aria-hidden="true"><path d="M0 0H44" stroke="#5b57d1" stroke-width="1.6" stroke-dasharray="5 4"/></svg><span>sync with Stripe, Xero or the website</span></li></ul>
    <p class="er-small">An end describes the table it touches: how many of its rows relate to one row at the other end.</p>
    <ul class="er-legend er-badges">${Object.entries(BADGE).map(([k, [b, t]]) => `<li><b class="er-b er-b-${k}">${b}</b><span>${t}</span></li>`).join('')}</ul>
    <h3 class="er-sh">Tables</h3>
    ${groups.map(g => `<p class="er-gh"><i style="background:${g.col}"></i>${esc(g.name)}</p><ul class="er-tl">${g.ts.map(t => `<li><button type="button" data-go="${t.id}">${esc(t.name)}<small>${linksOf(t.id)[1].size} links</small></button></li>`).join('')}</ul>`).join('')}
    <p class="er-small">Full definitions, flows and limits: <span class="mono">docs/data-model.md</span> in the repository.</p>`;
}

function detail(id) {
  const t = BY[id], ext = EXT.has(t.g);
  const links = EDGES.filter(e => e.from === id || e.to === id).map(e => {
    const out = e.from === id, other = out ? e.to : e.from, mult = out ? e.te : e.fe;
    const otherRow = out ? e.tf : e.ff, ownRow = out ? e.ff : e.tf;
    const per = ext ? ownRow : t.one;
    const via = e.ff ? `${BY[e.from].name}.${e.ff}` : `${BY[e.from].name} (whole table)`;
    return `<li><button type="button" data-go="${other}">${endIcon(mult)}<span><strong>${esc(BY[other].name)}${EXT.has(BY[other].g) && otherRow ? ` · ${esc(otherRow)}` : ''}</strong><small>${PHRASE[mult]} per ${esc(per || t.one)} · ${esc(via)}</small></span></button></li>`;
  }).join('');
  return `<p class="kicker">${esc(GROUPS[t.g][0])}${ext ? ' · external' : ' · Airtable table'}</p><h2 class="er-ph">${esc(t.name)}</h2><p>${esc(t.d)}</p>
    <button type="button" class="er-back" data-sel="">← All tables</button>
    <h3 class="er-sh">Links (${EDGES.filter(e => e.from === id || e.to === id).length})</h3><ul class="er-links">${links}</ul>
    <h3 class="er-sh">${ext ? 'Objects' : 'Fields'} (${t.f.length})</h3>
    <table class="er-ftab"><tbody>${t.f.map(([n, type, fl, note], i) => {
      const lt = typeLabel(t, i), shown = !ext && /^[→←]/.test(lt) ? 'Link ' + lt : type;
      return `<tr><th scope="row">${badges(flagsOf(fl))}<span>${esc(n)}</span></th><td>${esc(shown)}${note ? `<small>${esc(note)}</small>` : ''}</td></tr>`;
    }).join('')}</tbody></table>`;
}

function allLinks() {
  return `<details class="er-list"><summary>All ${EDGES.length} links as a list</summary><div class="er-list-in"><table class="rate-table"><thead><tr><th>From</th><th>Field</th><th>To</th><th>Cardinality</th></tr></thead><tbody>
    ${EDGES.map(e => `<tr><td>${esc(BY[e.from].name)}</td><td>${esc(e.ff || '(whole table)')}</td><td>${esc(BY[e.to].name)}${e.tf ? ` · ${esc(e.tf)}` : ''}</td><td>${PHRASE[e.fe]} : ${PHRASE[e.te]}${e.ext ? ' · sync' : ''}</td></tr>`).join('')}
  </tbody></table></div></details>`;
}

export function mount(root, initial) {
  root.innerHTML = `<div class="er-app">
      <div class="er-stage">
        <div class="er-tools">
          <label class="er-search"><svg class="icon icon-sm" aria-hidden="true"><use href="#i-search"/></svg><span class="sr-only">Find a table or field</span><input type="search" placeholder="Find a table or field" data-er-q></label>
          <button type="button" class="chip er-tog" aria-pressed="false" data-er-all>All fields</button>
          <button type="button" class="chip er-tog on" aria-pressed="true" data-er-ext>Stripe, Xero &amp; website</button>
          <div class="seg er-zoom" role="group" aria-label="Zoom"><button type="button" data-er-z="-1" aria-label="Zoom out">−</button><output data-er-zl aria-live="off">100%</output><button type="button" data-er-z="1" aria-label="Zoom in">+</button><button type="button" data-er-fit aria-label="Fit the whole diagram">Fit</button></div>
        </div>
        <div class="er-vp" tabindex="0" role="region" aria-label="Data model diagram. Drag to pan; Control or Command plus scroll, or pinch, to zoom. Every table and link is also listed in the panel.">
          <div class="er-world"><svg class="er-svg" aria-hidden="true"></svg>${COLS.map(c => `<div class="er-col">${c.map(id => cardHtml(BY[id])).join('')}</div>`).join('')}</div>
          <p class="er-hint" aria-hidden="true">Drag to pan · pinch or Ctrl/⌘ + scroll to zoom</p>
        </div>
      </div>
      <aside class="er-panel" data-er-panel aria-label="Details"></aside>
    </div>
    <p class="sr-only" aria-live="polite" data-er-status></p>
    <div class="wrap">${allLinks()}</div>`;

  const $ = s => root.querySelector(s), vp = $('.er-vp'), world = $('.er-world'), svg = $('.er-svg'), panel = $('[data-er-panel]'), status = $('[data-er-status]'), q = $('[data-er-q]');
  const cards = [...world.querySelectorAll('.er-card')], card = id => world.querySelector(`.er-card[data-t="${id}"]`);
  let k = 1, x = 0, y = 0, sel = null, hov = null;

  // ---- connectors: positions come from layout offsets, so they are independent of pan/zoom
  const pos = el => { let l = 0, t = 0; for (let n = el; n && n !== world; n = n.offsetParent) { l += n.offsetLeft; t += n.offsetTop; } return { l, t, w: el.offsetWidth, h: el.offsetHeight }; };
  const anchor = (id, i) => { const c = card(id), row = i == null ? null : c.querySelector(`[data-i="${i}"]`); return pos(row && row.offsetParent ? row : c.querySelector('.er-h')); };
  function draw() {
    svg.setAttribute('width', world.offsetWidth); svg.setAttribute('height', world.offsetHeight);
    const noExt = world.classList.contains('no-ext');
    svg.innerHTML = EDGES.map((e, i) => {
      if (noExt && e.ext) return '';
      const A = pos(card(e.from)), B = pos(card(e.to)), ra = anchor(e.from, e.fi), rb = anchor(e.to, e.ti);
      const ya = ra.t + ra.h / 2, yb = rb.t + rb.h / 2, ac = A.l + A.w / 2, bc = B.l + B.w / 2;
      const [sa, sb] = Math.abs(ac - bc) < 20 ? [-1, -1] : bc > ac ? [1, -1] : [-1, 1]; // same column: loop out on the left
      const xa = sa > 0 ? A.l + A.w : A.l, xb = sb > 0 ? B.l + B.w : B.l;
      const c = sa === sb ? 34 + Math.min(90, Math.abs(yb - ya) * .22) : Math.max(48, Math.abs(xb - xa) * .45);
      return `<g class="er-e${e.ext ? ' x' : ''}" data-e="${i}"${e.ext ? ` style="--c:${e.c}"` : ''}><path class="ln" d="M${xa} ${ya}C${xa + sa * c} ${ya} ${xb + sb * c} ${yb} ${xb} ${yb}"/>${glyph(e.fe, xa, ya, sa)}${glyph(e.te, xb, yb, sb)}</g>`;
    }).join('');
    light(...lit); // re-apply whatever was highlighted (selection, hover or search) to the new connectors
  }

  // ---- highlight + selection
  let lit = [null];
  function light(ids, es) {
    lit = [ids, es];
    world.classList.toggle('focus', !!ids);
    cards.forEach(c => c.classList.toggle('hl', !!ids && ids.has(c.dataset.t)));
    [...svg.children].forEach(g => { const on = !!es && es.has(+g.dataset.e); g.classList.toggle('hl', on); if (on) svg.appendChild(g); });
  }
  function select(id, { center = false } = {}) {
    sel = BY[id] && !(EXT.has(BY[id].g) && world.classList.contains('no-ext')) ? id : null;
    cards.forEach(c => { const on = c.dataset.t === sel; c.classList.toggle('sel', on); c.querySelector('.er-h').setAttribute('aria-pressed', on); });
    if (sel) light(...linksOf(sel)); else light(null);
    panel.innerHTML = sel ? detail(sel) : overview(); panel.scrollTop = 0;
    status.textContent = sel ? `${BY[sel].name} selected: ${linksOf(sel)[1].size} links` : '';
    history.replaceState(null, '', '#/data-model' + (sel ? '?t=' + sel : ''));
    if (sel && center) centerOn(sel);
  }

  // ---- pan + zoom
  const clampK = v => Math.min(1.6, Math.max(.15, v));
  function apply(anim) {
    world.style.transition = anim ? 'transform .45s var(--ease)' : 'none';
    world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    vp.style.backgroundPosition = `${x}px ${y}px`; vp.style.backgroundSize = `${22 * k}px ${22 * k}px`;
    $('[data-er-zl]').textContent = Math.round(k * 100) + '%';
  }
  function zoomAt(f, cx, cy, anim) { const nk = clampK(k * f); x = cx - (cx - x) * nk / k; y = cy - (cy - y) * nk / k; k = nk; apply(anim); }
  function fit(anim = true) {
    const w = world.offsetWidth, h = world.offsetHeight, W = vp.clientWidth, H = vp.clientHeight;
    k = clampK(Math.min((W - 24) / w, (H - 24) / h, 1)); x = (W - w * k) / 2; y = Math.max(12, (H - h * k) / 2); apply(anim);
  }
  function centerOn(id) {
    const p = pos(card(id)), W = vp.clientWidth, H = vp.clientHeight;
    k = Math.max(k, Math.min(.85, W / (p.w + 80)));
    x = W / 2 - (p.l + p.w / 2) * k;
    y = p.h * k > H - 40 ? 20 - p.t * k : H / 2 - (p.t + p.h / 2) * k;
    apply(true);
  }

  const pts = new Map(); let start = null, dragged = false, pinch = null;
  vp.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { start = { cx: e.clientX, cy: e.clientY, x, y }; dragged = false; }
    if (pts.size === 2) { const [a, b] = [...pts.values()], r = vp.getBoundingClientRect(); pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top, x, y }; dragged = true; }
  });
  vp.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], r = vp.getBoundingClientRect(), mx = (a.x + b.x) / 2 - r.left, my = (a.y + b.y) / 2 - r.top;
      const nk = clampK(pinch.k * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), wx = (pinch.mx - pinch.x) / pinch.k, wy = (pinch.my - pinch.y) / pinch.k;
      k = nk; x = mx - wx * nk; y = my - wy * nk; apply();
    } else if (pts.size === 1 && start) {
      const dx = e.clientX - start.cx, dy = e.clientY - start.cy;
      if (!dragged && Math.hypot(dx, dy) > 5) { dragged = true; vp.setPointerCapture(e.pointerId); vp.classList.add('grabbing'); }
      if (dragged) { x = start.x + dx; y = start.y + dy; apply(); }
    }
  });
  const up = e => {
    pts.delete(e.pointerId); pinch = null;
    if (pts.size === 1) { const [p] = pts.values(); start = { cx: p.x, cy: p.y, x, y }; }
    if (!pts.size) { start = null; vp.classList.remove('grabbing'); }
  };
  vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up);
  vp.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  let hintT;
  vp.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey)) { vp.classList.add('nudge'); clearTimeout(hintT); hintT = setTimeout(() => vp.classList.remove('nudge'), 1400); return; } // plain scroll stays with the page
    e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * .0025), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  vp.addEventListener('keydown', e => {
    const step = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
    if (step && e.target === vp) { e.preventDefault(); x += step[0]; y += step[1]; apply(true); }
    else if (e.key === '+' || e.key === '=') zoomAt(1.25, vp.clientWidth / 2, vp.clientHeight / 2, true);
    else if (e.key === '-') zoomAt(.8, vp.clientWidth / 2, vp.clientHeight / 2, true);
    else if (e.key === '0') fit();
  });
  // Tabbing to an off-screen card would scroll the clipped viewport; keep it at 0 and pan to the card instead.
  vp.addEventListener('focusin', e => {
    requestAnimationFrame(() => { vp.scrollLeft = vp.scrollTop = 0; });
    const c = e.target.closest('.er-card'); if (!c || e.target === vp) return;
    const r = c.getBoundingClientRect(), v = vp.getBoundingClientRect();
    if (r.right < v.left || r.left > v.right || r.top > v.bottom || r.bottom < v.top) centerOn(c.dataset.t);
  });

  // ---- hover (mouse only, when nothing is selected or searched)
  world.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || sel || q.value || pts.size) return;
    const c = e.target.closest('.er-card'); if (c && c.dataset.t !== hov) { hov = c.dataset.t; light(...linksOf(hov)); }
  });
  world.addEventListener('pointerout', e => {
    if (!hov || sel || q.value) return;
    const c = e.relatedTarget?.closest?.('.er-card'); if (c?.dataset.t !== hov) { hov = null; light(null); }
  });

  // ---- search
  function search() {
    const s = q.value.trim().toLowerCase();
    world.querySelectorAll('.er-f.match').forEach(el => el.classList.remove('match'));
    if (!s) { draw(); return sel ? select(sel) : light(null); }
    const ids = new Set(), noExt = world.classList.contains('no-ext');
    for (const t of TABLES) {
      if (noExt && EXT.has(t.g)) continue;
      let hit = t.name.toLowerCase().includes(s);
      t.f.forEach(([n], i) => { if (n.toLowerCase().includes(s)) { hit = true; card(t.id).querySelector(`[data-i="${i}"]`).classList.add('match'); } });
      if (hit) ids.add(t.id);
    }
    draw(); light(ids, new Set());
    status.textContent = `${ids.size} ${ids.size === 1 ? 'table matches' : 'tables match'}`;
    return [...ids];
  }
  q.addEventListener('input', search);
  q.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); const [first] = search() || []; if (first) select(first, { center: true }); }
    if (e.key === 'Escape') { q.value = ''; search(); }
  });

  // ---- clicks
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) { const c = e.target.closest('.er-card'); if (c) select(c.dataset.t); else if (vp.contains(e.target)) select(null); return; }
    const d = b.dataset;
    if (d.sel !== undefined) select(d.sel && d.sel !== sel ? d.sel : null);
    else if (d.go) { if (world.classList.contains('no-ext') && EXT.has(BY[d.go].g)) toggleExt(); select(d.go, { center: true }); }
    else if (d.more !== undefined) { const c = b.closest('.er-card'), open = c.classList.toggle('open'); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Show fewer' : `+ ${d.n} more fields`; draw(); }
    else if (d.erAll !== undefined) { const on = world.classList.toggle('all'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); draw(); }
    else if (d.erExt !== undefined) toggleExt();
    else if (d.erZ) zoomAt(+d.erZ > 0 ? 1.25 : .8, vp.clientWidth / 2, vp.clientHeight / 2, true);
    else if (d.erFit !== undefined) fit();
  });
  function toggleExt() {
    const off = world.classList.toggle('no-ext'), b = $('[data-er-ext]');
    b.classList.toggle('on', !off); b.setAttribute('aria-pressed', !off);
    draw(); if (sel && off && EXT.has(BY[sel].g)) select(null);
  }
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target !== q) select(null); });

  draw(); select(initial); fit(false);
  if (sel) centerOn(sel);
  document.fonts?.ready.then(() => { if (root.isConnected) { draw(); if (!sel) fit(false); } });
}
