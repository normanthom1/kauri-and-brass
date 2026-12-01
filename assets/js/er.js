// Interactive ER diagram of the live-store data model, mounted by the #/data-model route.
// ponytail: the model is copied by hand from docs/data-model.md; change both together.

const GROUPS = { cat: ['Catalogue', '#c08c31'], stock: ['Stock', '#a06d10'], sales: ['Sales', '#2a5a45'], ship: ['Shipping & settings', '#7a6650'], auth: ['Built into Django', '#4a5d73'], stripe: ['Stripe', '#5b57d1'], xero: ['Xero', '#0e7c86'] };
const EXT = new Set(['stripe', 'xero']);

// Fields: [column, type, flags, note]. Flags: pk primary key · uk unique (database constraint) · fk foreign key ·
// snap copied at the time of sale · sys written only by the store's code · stripe / xero integration · obj external object.
const TABLES = [
  { id: 'categories', g: 'cat', name: 'Categories', one: 'category', d: 'The nine shop categories, grouped into Make, Tools and Finish for the menu.', f: [
    ['id', 'bigint', 'pk'], ['name', 'text', '', '"Pen Kits"'], ['slug', 'text', 'uk', 'URL segment, e.g. pen-kits. Set once, never changed.'],
    ['nav_label', 'text', '', 'Optional short menu name, e.g. "Blanks"'], ['department', 'choice', '', 'make, tools or finish'],
    ['blurb', 'text'], ['image', 'file', '', 'Category banner'], ['sort', 'integer'],
    ['xero_sales_account', 'text', 'xero', 'Revenue account code, e.g. 200. Copied onto each order line, so the P&L splits sales by category.'] ] },
  { id: 'subcategories', g: 'cat', name: 'Subcategories', one: 'subcategory', d: 'Groups within a category, e.g. Twist ballpoints.', f: [
    ['id', 'bigint', 'pk'], ['category_id', 'bigint', 'fk'], ['name', 'text', '', '"Twist ballpoints"'],
    ['slug', 'text', 'uk', 'Unique within its category, e.g. twist'], ['sort', 'integer'] ] },
  { id: 'products', g: 'cat', name: 'Products', one: 'product', d: 'One row per product page: the copy, filter values and instructions. Price, weight and stock live on its SKUs.', f: [
    ['id', 'bigint', 'pk'], ['subcategory_id', 'bigint', 'fk', 'Exactly one; the category comes through it'],
    ['code', 'text', 'uk', 'e.g. PK-SLM; the prefix of its SKU codes'], ['name', 'text', '', '"Slimline Twist Pen Kit"'],
    ['slug', 'text', 'uk', 'URL /p/<slug>. Set once.'], ['description', 'text'], ['specs', 'text', '', 'One "Label: value" per line'],
    ['option_label', 'text', '', 'What its SKUs vary by: Plating, Pack, Grit …; blank for single-SKU products'],
    ['badge', 'choice', '', 'best seller, new, value pack, starter …'],
    ['filter_values', 'many-to-many', 'fk', 'Values for the shop filters, through a join table. "Fits kit" isn\'t entered here: it comes from product_links.'],
    ['instructions_pdf', 'file', '', 'Assembly PDF; also offered on every part linked to the kit'],
    ['restock_eligible', 'boolean', '', 'Consumable: offers "Restock every N weeks"'], ['active', 'boolean', '', 'Shown on the website'],
    ['sort', 'integer', '', 'Featured order'], ['created_at · updated_at', 'timestamptz'] ] },
  { id: 'product_links', g: 'cat', name: 'Product links', one: 'product link', d: 'The part links behind Complete the kit, Spares and Fits these kits. Each link is one row, entered on the kit; the part reads the same row in reverse.', f: [
    ['id', 'bigint', 'pk'], ['product_id', 'bigint', 'fk', 'The kit'], ['part_id', 'bigint', 'fk', 'The linked part; can\'t be the kit itself'],
    ['kind', 'choice', 'uk', 'needs (bushings, drill, mandrel) or spares (tubes, refills, mechanisms). Unique with product_id and part_id.'],
    ['sort', 'integer', '', 'Order shown on the kit'] ] },
  { id: 'product_images', g: 'cat', name: 'Product images', one: 'product image', d: 'Photos for a product, in order. A photo can belong to one variant, so choosing a plating shows that finish.', f: [
    ['id', 'bigint', 'pk'], ['product_id', 'bigint', 'fk'], ['sku_id', 'bigint', 'fk', 'Optional: the variant this photo shows'],
    ['image', 'file', '', 'Resized for the web on upload'], ['alt_text', 'text', '', 'Required, for screen readers and search'], ['sort', 'integer', '', 'The first is the main image'] ] },
  { id: 'filters', g: 'cat', name: 'Filters', one: 'filter', d: 'The shop filters, e.g. Mechanism, Tube size, Plating. A new one needs no code change.', f: [
    ['id', 'bigint', 'pk'], ['name', 'text', 'uk', '"Tube size"'], ['sort', 'integer'] ] },
  { id: 'filter_values', g: 'cat', name: 'Filter values', one: 'filter value', d: 'The values a filter offers, e.g. 7mm, 8mm and 10.5mm for Tube size.', f: [
    ['id', 'bigint', 'pk'], ['filter_id', 'bigint', 'fk'], ['value', 'text', 'uk', '"7mm"; unique within its filter'], ['sort', 'integer'] ] },
  { id: 'skus', g: 'cat', name: 'SKUs', one: 'SKU', d: 'One row per sellable variant. Price, weight and stock live here; on_hand changes only with a stock movement.', f: [
    ['id', 'bigint', 'pk'], ['product_id', 'bigint', 'fk'],
    ['code', 'text', 'uk', 'e.g. KB-PK-SLM-CHR. The key for quick order, Stripe line metadata and Xero line text. Never reused.'],
    ['option', 'text', 'uk', '"Chrome"; "Standard" for single-SKU products. Unique with product_id.'], ['price_cents', 'integer', '', 'NZD incl. GST, whole cents; 0 or more'],
    ['weight_g', 'integer', '', 'Packed weight per unit; cubic weight for big, light items; more than 0'],
    ['unit_cost_cents', 'integer', '', 'Optional, ex GST, for margins'],
    ['on_hand', 'integer', 'sys', 'Available to sell. Changed in the same transaction as each stock movement, with the row locked. Negative means oversold.'],
    ['backorder', 'boolean', '', 'Can be ordered at zero stock'], ['backorder_eta', 'text', '', '"mid-January", shown while on backorder'],
    ['active', 'boolean'], ['sort', 'integer', '', 'Option order on the product page'] ] },
  { id: 'stock_movements', g: 'stock', name: 'Stock movements', one: 'stock movement', d: 'The stock ledger: one row for every change, sales included. Rows are never edited or deleted; a mistake is corrected with another row.', f: [
    ['id', 'bigint', 'pk'], ['sku_id', 'bigint', 'fk'], ['qty_change', 'integer', '', 'Signed and never 0: +24 received, −3 sold'],
    ['reason', 'choice', '', 'opening, received, sale, cancelled, returned, stocktake, damaged, write_off'],
    ['balance_after', 'integer', 'sys', 'on_hand after this row, so the ledger reads as a stock card'],
    ['order_line_id', 'bigint', 'fk', 'Set on sale and cancelled rows'], ['refund_id', 'bigint', 'fk', 'Set on returned rows'],
    ['reference', 'text', '', 'Supplier invoice number …'], ['note', 'text'], ['created_at', 'timestamptz'],
    ['created_by_id', 'bigint', 'fk', 'Who recorded it; blank for automatic rows'] ] },
  { id: 'order_lines', g: 'sales', name: 'Order lines', one: 'order line', d: 'One row per SKU per order: a snapshot of what was sold and the exact cents charged.', f: [
    ['id', 'bigint', 'pk'], ['order_id', 'bigint', 'fk'], ['line_no', 'integer', 'uk', '1, 2, 3 …; unique within the order'],
    ['sku_id', 'bigint', 'fk', 'Protected: a SKU with sales can\'t be deleted'], ['sku_code · description', 'text', 'snap', '"Slimline Twist Pen Kit, Chrome"'],
    ['qty', 'integer', '', 'More than 0'], ['unit_list_price_cents', 'integer', 'snap', 'The SKU price at the time of sale'],
    ['unit_price_cents', 'integer', 'snap', 'Charged per unit after discounts: incl. GST for NZ, ex GST for exports. The same cents go to Stripe and Xero.'],
    ['discount_reason', 'text', 'snap', 'bulk 5+, bulk 10+, restock'], ['weight_g', 'integer', 'snap'],
    ['sales_account_code', 'text', 'snap xero', 'From the category, for the Xero invoice line'],
    ['committed_at', 'timestamptz', 'sys', 'When stock was taken: a card payment, or an invoice order placed'],
    ['qty_backordered', 'integer', 'sys', 'Units beyond stock when committed'], ['qty_cancelled', 'integer', '', 'Releases stock with a cancelled movement'],
    ['restock_plan_id', 'bigint', 'fk', 'The plan this line started, or a reorder from one'] ] },
  { id: 'shipment_lines', g: 'sales', name: 'Shipment lines', one: 'shipment line', d: 'What went in each parcel, and how many. A line\'s shipped quantity is the sum of its rows here.', f: [
    ['id', 'bigint', 'pk'], ['shipment_id', 'bigint', 'fk'], ['order_line_id', 'bigint', 'fk', 'Unique with shipment_id'],
    ['qty', 'integer', '', 'More than 0, and never more than is left to ship'] ] },
  { id: 'restock_plans', g: 'sales', name: 'Restock plans', one: 'restock plan', d: 'A customer\'s "restock every N weeks" choice. A daily job emails a one-click reorder link with 5% off.', f: [
    ['id', 'bigint', 'pk'], ['customer_id', 'bigint', 'fk'], ['sku_id', 'bigint', 'fk', 'Unique with customer_id; the product must be restock eligible'],
    ['qty', 'integer'], ['every_weeks', 'integer', '', '4, 6, 8, 12 or 16'], ['next_due', 'date'], ['status', 'choice', '', 'active, paused or cancelled'],
    ['last_reminded_at', 'timestamptz', 'sys'] ] },
  { id: 'orders', g: 'sales', name: 'Orders', one: 'order', d: 'Written by the store. Names, address, tax treatment and totals are copied at the time of sale, so later changes never alter an order.', f: [
    ['id', 'bigint', 'pk'], ['number', 'bigint', 'uk', 'From a sequence starting at 10001; shown as KB-10001 and used as the Xero invoice number'],
    ['customer_id', 'bigint', 'fk'], ['email · name · company · phone', 'text', 'snap', 'Contact details at the time of order'],
    ['ship_line1 … ship_postcode', 'text', 'snap', 'Delivery address'], ['ship_country_code', 'char(2)', 'fk'],
    ['tax_treatment', 'choice', 'snap', 'gst_15 or zero_rated, from the country\'s zone at sale'], ['shipping_service_id', 'bigint', 'fk'],
    ['shipping_service_name · rural', 'text', 'snap', 'The service name, and whether the rural surcharge applied'], ['packed_weight_g', 'integer', 'snap'],
    ['items_cents · freight_cents · total_cents', 'integer', 'snap', 'The totals sent to Stripe. The database checks total = items + freight.'],
    ['amount_charged_cents', 'integer', 'sys', 'From Stripe, or the Xero total for invoice orders. A mismatch with total_cents is flagged.'],
    ['gst_cents', 'integer', 'sys xero', 'From the Xero invoice, so it always equals the books'],
    ['payment_method', 'choice', '', 'card, wallet, afterpay or bank_transfer'],
    ['payment_status', 'choice', 'sys', 'awaiting, paid, failed or cancelled. Refund state comes from refunds.'],
    ['disputed_at', 'timestamptz', 'sys stripe', 'Set when Stripe reports a dispute'], ['invoice_due_date', 'date', '', 'Bank-transfer orders'],
    ['placed_at · paid_at', 'timestamptz'], ['customer_note · internal_note', 'text'],
    ['stripe_checkout_session_id', 'text', 'uk sys stripe', 'cs_…; makes the payment webhook safe to repeat'],
    ['stripe_payment_intent_id', 'text', 'sys stripe', 'pi_…; for refunds and disputes'], ['xero_invoice_id', 'uuid', 'sys xero'],
    ['xero_status · xero_error · xero_synced_at', 'choice', 'sys', 'pending, synced or error, with the error text and time'] ] },
  { id: 'shipments', g: 'sales', name: 'Shipments', one: 'shipment', d: 'One per parcel. An order can have several, for example when backorders follow later.', f: [
    ['id', 'bigint', 'pk'], ['order_id', 'bigint', 'fk'], ['carrier', 'choice', '', 'nz_couriers, nz_post …'],
    ['tracking_number', 'text', '', 'The tracking link is built from carrier and number'], ['parcel_weight_g', 'integer', '', 'Actual weight'],
    ['courier_cost_cents', 'integer', '', 'Optional, ex GST'], ['status', 'choice', '', 'packed, dispatched or delivered'],
    ['dispatched_at', 'timestamptz', '', 'Sends the tracking email'] ] },
  { id: 'refunds', g: 'sales', name: 'Refunds', one: 'refund', d: 'Money returned, for faults, damage, wrong items and cancellations only. Card refunds are made in Stripe and arrive by webhook. Goods back on the shelf are a separate stock movement.', f: [
    ['id', 'bigint', 'pk'], ['order_id', 'bigint', 'fk'], ['amount_cents', 'integer', '', 'More than 0; an order\'s refunds can\'t exceed the amount charged'],
    ['reason', 'choice', '', 'faulty, damaged_in_transit, wrong_item, not_supplied or other'], ['status', 'choice', 'sys', 'pending, succeeded or failed'],
    ['created_at', 'timestamptz'], ['stripe_refund_id', 'text', 'uk sys stripe', 're_…; blank for bank-transfer refunds'],
    ['xero_credit_note_id', 'uuid', 'sys xero', 'Plus sync status and error'] ] },
  { id: 'users', g: 'auth', name: 'Users', one: 'user', d: 'Django\'s built-in accounts: your admin login, helpers\' logins with limited permissions, and customers\' logins for My Workshop.', f: [
    ['id', 'bigint', 'pk'], ['email · password', 'text', '', 'The password is stored as a secure hash'], ['is_staff', 'boolean', '', 'Can use the admin'],
    ['groups · permissions', 'many-to-many', '', 'What each staff member may change'], ['last_login', 'timestamptz'] ] },
  { id: 'customers', g: 'sales', name: 'Customers', one: 'customer', d: 'One row per buyer, with or without a login. Mirrored to a Stripe Customer and a Xero Contact.', f: [
    ['id', 'bigint', 'pk'], ['email', 'text', 'uk', 'Unique, ignoring case'], ['user_id', 'bigint', 'fk', 'Set when they create a login'],
    ['first_name · last_name · company · phone', 'text'], ['type', 'choice', '', 'retail, trade, club or school'],
    ['invoice_allowed · terms_days', 'boolean', '', 'May pay by bank transfer on invoice; terms override the default'],
    ['address_line1 … postcode', 'text', '', 'Default address, prefills checkout'], ['country_code', 'char(2)', 'fk'],
    ['marketing_consent_at', 'timestamptz', '', 'When they opted in; blank means no consent'],
    ['stripe_customer_id', 'text', 'uk sys stripe', 'cus_…'], ['xero_contact_id', 'uuid', 'uk sys xero'], ['notes', 'text'], ['created_at', 'timestamptz'] ] },
  { id: 'countries', g: 'ship', name: 'Countries', one: 'country', d: 'Where the store ships, and whether a sale is domestic (15% GST) or an export (zero-rated).', f: [
    ['code', 'char(2)', 'pk', 'ISO 3166-1, e.g. NZ'], ['name', 'text'], ['zone', 'choice', '', 'nz, au or intl'], ['active', 'boolean', '', 'Offered at checkout'] ] },
  { id: 'shipping_services', g: 'ship', name: 'Shipping services', one: 'shipping service', d: 'Courier services per zone. Freight comes from their weight bands; pickup has none.', f: [
    ['id', 'bigint', 'pk'], ['code', 'text', 'uk', 'Stable ID used by the site and orders, e.g. nz-courier'], ['name', 'text', '', '"Tracked courier"'],
    ['zone', 'choice', '', 'nz, au or intl'], ['eta_text', 'text', '', '"Overnight to most addresses"'],
    ['per_extra_kg_cents', 'integer', '', 'Per kg (or part) above the top band'], ['pickup', 'boolean', '', 'No freight charge'], ['active · sort', 'boolean'] ] },
  { id: 'freight_bands', g: 'ship', name: 'Freight bands', one: 'freight band', d: 'Weight bands per service. Freight is the first band at or above the packed weight, plus per extra kg above the top band, plus the rural surcharge.', f: [
    ['id', 'bigint', 'pk'], ['service_id', 'bigint', 'fk'], ['max_weight_g', 'integer', 'uk', 'Upper bound in grams, inclusive; unique per service'],
    ['price_cents', 'integer', '', 'Incl. GST for NZ services'] ] },
  { id: 'store_settings', g: 'ship', name: 'Store settings', one: 'store settings row', d: 'A single row of typed, checked settings the owner changes in the admin.', f: [
    ['id', 'integer', 'pk', 'Always 1'], ['packing_allowance_g', 'integer', '', 'Added to every parcel, e.g. 150'], ['rural_surcharge_cents', 'integer'],
    ['low_stock_threshold', 'integer', '', '"Only N left" and the low-stock list'], ['restock_discount_pct', 'numeric(5,2)', '', 'e.g. 5.00'],
    ['default_terms_days', 'integer', '', 'Invoice terms for trade orders'],
    ['xero_freight_account · xero_clearing_account', 'text', 'xero', 'Account codes'],
    ['xero_tax_domestic · xero_tax_export', 'text', 'xero', 'OUTPUT2 and ZERORATED, to confirm with the accountant'] ] },
  { id: 'bulk_tiers', g: 'ship', name: 'Bulk tiers', one: 'bulk tier', d: 'Automatic quantity discounts, counted per product across its variants.', f: [
    ['id', 'bigint', 'pk'], ['min_qty', 'integer', 'uk', 'e.g. 5 and 10'], ['discount_pct', 'numeric(5,2)', '', 'e.g. 8.00 and 15.00'] ] },
  { id: 'stripe', g: 'stripe', name: 'Stripe', one: 'Stripe object', d: 'Payments. Checkout Sessions are built by the store from database prices; webhooks write orders, refunds and disputes back.', f: [
    ['Customer', 'cus_…', 'obj', 'Created by Checkout; the ID is saved on customers'],
    ['Checkout Session', 'cs_…', 'obj', 'Line items carry the SKU code, plus one fixed shipping rate. Its ID makes order creation safe to repeat.'],
    ['PaymentIntent', 'pi_…', 'obj', 'The payment; its metadata gets the order number'],
    ['Refund', 're_…', 'obj', 'Made in the Stripe dashboard; the webhook records it'],
    ['Dispute', 'dp_…', 'obj', 'Sets orders.disputed_at and alerts the owner'],
    ['Payouts & fees', 'po_…', 'obj', 'Not synced by code: reaches Xero through the Stripe bank feed'] ] },
  { id: 'xero', g: 'xero', name: 'Xero', one: 'Xero object', d: 'Accounting. One invoice per order, payments into a Stripe clearing account, credit notes for refunds. Fees and payouts arrive through the Stripe bank feed.', f: [
    ['Contact', 'ContactID', 'obj', 'Found by email or created. Contact names must be unique in Xero.'],
    ['Invoice', 'ACCREC', 'obj', 'One per order; number = order number; GST-inclusive lines coded by category; freight on its own line'],
    ['Payment', 'Payment', 'obj', 'Card orders: the full amount into the Stripe clearing account'],
    ['Credit note', 'ACCRECCREDIT', 'obj', 'One per refund, allocated to the invoice'],
    ['Accounts & tax rates', 'Codes', 'obj', 'Sales account per category; freight and clearing accounts and tax types from store settings'],
    ['Stripe clearing account', 'Bank feed', 'obj', 'Charges match the payments above, a bank rule codes the fees, payouts transfer to the main bank account'] ] },
];
const BY = Object.fromEntries(TABLES.map(t => [t.id, t]));
// Columns, left to right, ordered to keep connectors short.
const COLS = [['categories', 'subcategories', 'filters', 'filter_values'], ['products', 'product_links', 'product_images'], ['skus', 'stock_movements'],
  ['order_lines', 'shipment_lines', 'restock_plans'], ['orders', 'shipments', 'refunds', 'users'], ['customers', 'stripe', 'xero'],
  ['countries', 'shipping_services', 'freight_bands', 'store_settings', 'bulk_tiers']];

// [from table, from field (null = whole table), to table, to field (null = its header), from end, to end].
// An end is how many rows of that table relate to one row of the other: 1 exactly one · 01 zero or one · n zero or more · 1n one or more.
const EDGES = [
  ['subcategories', 'category_id', 'categories', null, 'n', '1'], ['products', 'subcategory_id', 'subcategories', null, 'n', '1'],
  ['product_links', 'product_id', 'products', null, 'n', '1'], ['product_links', 'part_id', 'products', null, 'n', '1'],
  ['product_images', 'product_id', 'products', null, 'n', '1'], ['product_images', 'sku_id', 'skus', null, 'n', '01'],
  ['products', 'filter_values', 'filter_values', null, 'n', 'n'], ['filter_values', 'filter_id', 'filters', null, '1n', '1'],
  ['skus', 'product_id', 'products', null, '1n', '1'], ['stock_movements', 'sku_id', 'skus', null, 'n', '1'],
  ['stock_movements', 'order_line_id', 'order_lines', null, 'n', '01'], ['stock_movements', 'refund_id', 'refunds', null, 'n', '01'],
  ['stock_movements', 'created_by_id', 'users', null, 'n', '01'], ['freight_bands', 'service_id', 'shipping_services', null, 'n', '1'],
  ['customers', 'user_id', 'users', null, '01', '01'], ['customers', 'country_code', 'countries', null, 'n', '01'],
  ['orders', 'customer_id', 'customers', null, 'n', '1'], ['orders', 'ship_country_code', 'countries', null, 'n', '1'],
  ['orders', 'shipping_service_id', 'shipping_services', null, 'n', '1'], ['order_lines', 'order_id', 'orders', null, '1n', '1'],
  ['order_lines', 'sku_id', 'skus', null, 'n', '1'], ['order_lines', 'restock_plan_id', 'restock_plans', null, '1n', '01'],
  ['shipments', 'order_id', 'orders', null, 'n', '1'], ['shipment_lines', 'shipment_id', 'shipments', null, '1n', '1'],
  ['shipment_lines', 'order_line_id', 'order_lines', null, 'n', '1'], ['refunds', 'order_id', 'orders', null, 'n', '1'],
  ['restock_plans', 'customer_id', 'customers', null, 'n', '1'], ['restock_plans', 'sku_id', 'skus', null, 'n', '1'],
  ['customers', 'stripe_customer_id', 'stripe', 'Customer', '01', '01'], ['orders', 'stripe_checkout_session_id', 'stripe', 'Checkout Session', '01', '01'],
  ['orders', 'stripe_payment_intent_id', 'stripe', 'PaymentIntent', '01', '01'], ['orders', 'disputed_at', 'stripe', 'Dispute', '01', '01'],
  ['refunds', 'stripe_refund_id', 'stripe', 'Refund', '01', '01'], ['customers', 'xero_contact_id', 'xero', 'Contact', '01', '1'],
  ['orders', 'xero_invoice_id', 'xero', 'Invoice', '01', '1'], ['refunds', 'xero_credit_note_id', 'xero', 'Credit note', '01', '1'],
  ['categories', 'xero_sales_account', 'xero', 'Accounts & tax rates', 'n', '1'],
  ['store_settings', 'xero_freight_account · xero_clearing_account', 'xero', 'Accounts & tax rates', '01', '1'],
  ['stripe', 'PaymentIntent', 'xero', 'Payment', '1', '01'], ['stripe', 'Payouts & fees', 'xero', 'Stripe clearing account', 'n', '1'],
].map(([from, ff, to, tf, fe, te]) => {
  const idx = (t, n) => { if (n == null) return null; const i = BY[t].f.findIndex(r => r[0] === n); if (i < 0) throw new Error(`ER model: ${t}.${n} not found`); return i; };
  const ext = EXT.has(BY[from].g) || EXT.has(BY[to].g);
  return { from, ff, to, tf, fe, te, fi: idx(from, ff), ti: idx(to, tf), ext, c: ext ? GROUPS[EXT.has(BY[to].g) ? BY[to].g : BY[from].g][1] : '' };
});

const KEY = new Set(['pk', 'uk', 'fk', 'stripe', 'xero', 'obj']); // fields shown on a collapsed card
const BADGE = { pk: ['PK', 'Primary key'], uk: ['UQ', 'Unique, enforced by the database'], fk: ['FK', 'Foreign key: links to another table'], snap: ['SN', 'Snapshot: copied at the time of sale, never updated'], sys: ['sys', 'Written only by the store\'s code; read-only in the admin'], stripe: ['S', 'Stripe ID or mapping'], xero: ['X', 'Xero ID or mapping'] };
const SHORT = { timestamptz: 'timestamp', 'numeric(5,2)': 'numeric' };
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
const typeLabel = (t, i) => { const to = linkOf(t.id, i), type = t.f[i][1]; return to ? `→ ${BY[to].name}` : SHORT[type] || type; };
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
    <p>${TABLES.filter(t => !EXT.has(t.g)).length} PostgreSQL tables, one of them Django's built-in users, and the Stripe and Xero objects they sync with. Select a table to trace its links. Links on a card jump to the table they point to.</p>
    <h3 class="er-sh">How to read it</h3>
    <ul class="er-legend">${Object.keys(PHRASE).map(k => `<li>${endIcon(k)}<span>${PHRASE[k]}</span></li>`).join('')}
      <li><svg class="er-end" viewBox="0 -9 46 18" width="46" height="18" aria-hidden="true"><path d="M0 0H44" stroke="#5b57d1" stroke-width="1.6" stroke-dasharray="5 4"/></svg><span>sync with Stripe or Xero</span></li></ul>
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
  return `<p class="kicker">${esc(GROUPS[t.g][0])}${ext ? ' · external' : ' · PostgreSQL table'}</p><h2 class="er-ph">${esc(t.name)}</h2><p>${esc(t.d)}</p>
    <button type="button" class="er-back" data-sel="">← All tables</button>
    <h3 class="er-sh">Links (${EDGES.filter(e => e.from === id || e.to === id).length})</h3><ul class="er-links">${links}</ul>
    <h3 class="er-sh">${ext ? 'Objects' : 'Fields'} (${t.f.length})</h3>
    <table class="er-ftab"><tbody>${t.f.map(([n, type, fl, note], i) => {
      const lt = typeLabel(t, i), shown = !ext && lt.startsWith('→') ? `${type} ${lt}` : type;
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
          <button type="button" class="chip er-tog on" aria-pressed="true" data-er-ext>Stripe &amp; Xero</button>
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
