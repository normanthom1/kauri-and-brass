import { CATEGORIES, PRODUCTS, BY_CODE, BY_SLUG, TIERS, SHIPPING, PACKING_G, freight, COUNTRIES, zoneOf, CURRENCIES, DEMO_ORDERS, PHOTOS, GRIT_COL, applyStock, avail } from './data.js';
import { art, PLATING_SWATCH } from './art.js';

// ---------------------------------------------------------------- icons
const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  refresh: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M5 12h14M12 5v14"/>', minus: '<path d="M5 12h14"/>',
  down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', left: '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
  box: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  filter: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  pin: '<path d="M20 10c0 5-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  home: '<path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  bank: '<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  split: '<path d="M16 3h5v5M8 3H3v5M12 22v-8.3a4 4 0 0 0-1.17-2.83L3 3M21 3l-7.83 7.83A4 4 0 0 0 12 13.66"/>',
  sparkle: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5"/>',
};
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</svg>`);
const I = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

// ---------------------------------------------------------------- state
const store = {
  get(k, d) { try { const v = localStorage.getItem('kb_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kb_' + k, JSON.stringify(v)); } catch { /* private mode: state lives for this visit only */ } },
};
const S = {
  cart: store.get('cart', []).filter(l => BY_CODE[l.code]),
  saved: store.get('saved', []).filter(c => BY_CODE[c]),
  orders: store.get('orders', []), recent: store.get('recent', []),
  cur: store.get('cur', 'NZD'), country: store.get('country', 'NZ'), ship: store.get('ship', null),
};
if (!CURRENCIES[S.cur]) S.cur = 'NZD';
const save = (...keys) => keys.forEach(k => store.set(k, S[k]));

// ---------------------------------------------------------------- helpers
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmts = {};
const money = (nzd, cur = S.cur) => (fmts[cur] ||= new Intl.NumberFormat('en-NZ', { style: 'currency', currency: cur })).format(nzd * CURRENCIES[cur]);
const P = code => BY_CODE[code];
const catOf = id => CATEGORIES.find(c => c.id === id);
const variantOf = (p, label) => p.variants.find(v => v.label === label) || p.variants[0];
const minPrice = p => Math.min(...p.variants.map(v => v.price));
const tierFor = q => TIERS.find(t => q >= t.min);
const INK = { Black: '#111', Blue: '#1f4e8c', 'Blue-black': '#1c2b4a' };
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const dateNZ = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function artOf(p, vLabel) {
  const spec = { ...p.a }, v = vLabel || p.variants[0].label;
  if (p.vk === 'm' || p.vk === 'cap') spec[p.vk] = v;
  else if (p.vk === 'ink') spec.ink = INK[v] || spec.ink;
  else if (p.vk === 'grit') { spec.grit = v; spec.col = GRIT_COL[v]; }
  return art(spec, p.code);
}
// Stock is per SKU (variant). A product's status is its best variant's, so a card only says "Sold out" when every option is.
const RANK = { in: 0, low: 1, back: 2, out: 3 };
const pStatus = p => p.variants.map(avail).sort((a, b) => RANK[a] - RANK[b])[0];
const canShip = p => RANK[pStatus(p)] < 2;
const due = v => v.eta ? `, due ${esc(v.eta)}` : '';
function stockHtml(p, v = p.variants.length === 1 && p.variants[0]) {
  const s = v ? avail(v) : pStatus(p);
  return `<p class="stock ${s}">${{ in: 'In stock', low: v ? `Only ${v.qty} left` : 'Low stock', back: `Backorder${v ? due(v) : ''}`, out: 'Sold out' }[s]}</p>`;
}
const maxQty = v => v.back ? 999 : Math.min(999, v.qty); // most of one SKU the cart may hold
const kgTxt = kg => kg < 1 ? Math.round(kg * 1000) + ' g' : (Math.round(kg * 10) / 10) + ' kg';
const swatchHtml = p => p.vn === 'Plating' ? `<div class="swatches" aria-label="${p.variants.length} platings">${p.variants.slice(0, 5).map(v => `<span class="sw" style="background:${PLATING_SWATCH[v.label] || '#ccc'}" title="${esc(v.label)}"></span>`).join('')}${p.variants.length > 5 ? `<small>+${p.variants.length - 5}</small>` : ''}</div>` : p.variants.length > 1 ? `<div class="swatches"><small>${p.variants.length} ${esc((p.vn || 'option').toLowerCase())}s</small></div>` : '';
const metaLine = p => Object.values(p.f || {}).filter(v => v !== 'Set').slice(0, 3).join(' · ');

// ---------------------------------------------------------------- pricing
function priced(lines = S.cart) {
  const q = {}, used = {};
  lines.forEach(l => q[l.code] = (q[l.code] || 0) + l.qty);
  return lines.map((l, i) => {
    const p = P(l.code); if (!p) return null;
    const v = variantOf(p, l.v), tier = tierFor(q[l.code]);
    let unit = v.price * (1 - (tier?.off || 0)) * (l.sub ? .95 : 1);
    unit = Math.round(unit * 100) / 100;
    used[v.sku] = (used[v.sku] || 0) + l.qty;
    const back = v.back ? Math.max(0, Math.min(l.qty, used[v.sku] - v.qty)) : 0; // units beyond what's on the shelf
    return { ...l, i, p, v, tier, unit, back, total: unit * l.qty, full: v.price * l.qty };
  }).filter(Boolean);
}
function totals({ country = S.country, ship = S.ship } = {}) {
  const zone = zoneOf(country), Z = SHIPPING[zone], lines = priced();
  const sub = lines.reduce((a, l) => a + l.total, 0), full = lines.reduce((a, l) => a + l.full, 0);
  const opt = Z.options.find(o => o.id === ship) || Z.options[0];
  const kg = (lines.reduce((a, l) => a + l.v.g * l.qty, 0) + PACKING_G) / 1000;
  const shipCost = lines.length ? freight(Z, opt, kg) : 0;
  const exGst = zone === 'NZ' ? 0 : sub * 3 / 23; // NZ GST is 15%: GST content of an inclusive price is 3/23
  const total = sub - exGst + shipCost;
  return { lines, sub, savings: full - sub, opt, kg, ship: shipCost, exGst, gst: zone === 'NZ' ? total * 3 / 23 : 0, total, zone, Z, count: lines.reduce((a, l) => a + l.qty, 0), back: lines.some(l => l.back) };
}
const inCartQty = (code, v, skip = -1) => S.cart.reduce((a, l, i) => a + (i !== skip && l.code === code && l.v === v ? l.qty : 0), 0);

// ---------------------------------------------------------------- cart ops
// Every add (PDP, cards, kits, reorder, quick order) goes through here, so stock limits apply everywhere. Returns qty added.
function addToCart(code, v, qty = 1, sub = 0, quiet = false) {
  const p = P(code); if (!p) return 0;
  const vv = variantOf(p, v), want = Math.max(1, qty | 0), have = inCartQty(code, vv.label);
  v = vv.label; qty = Math.min(want, maxQty(vv) - have);
  if (qty < 1) {
    if (!quiet) toast(`<div><strong>${have ? `All ${have} available are in your cart` : 'Sold out'}</strong><br><span style="color:#d8ccba">${esc(p.name)}${p.variants.length > 1 ? `, ${esc(v)}` : ''}</span></div>`);
    return 0;
  }
  const line = S.cart.find(l => l.code === code && l.v === v && (l.sub || 0) === sub);
  line ? line.qty += qty : S.cart.push({ code, v, qty, sub });
  save('cart'); refreshCart();
  const back = vv.back ? Math.max(0, Math.min(qty, have + qty - vv.qty)) : 0;
  const note = qty < want ? ` · only ${qty} more available` : back ? ` · ${back} on backorder${due(vv)}` : '';
  if (!quiet) toast(`<div class="t-art">${artOf(p, v)}</div><div><strong>Added to cart</strong><br><span class="muted" style="color:#d8ccba">${qty} × ${esc(p.name)}${p.variants.length > 1 ? `, ${esc(v)}` : ''}${note}</span></div><div class="t-acts"><button class="btn btn-ghost-light" data-open="cart">View cart</button><a class="btn btn-accent" href="#/checkout">Checkout</a></div>`);
  return qty;
}
// Batch add (kits, reorder, usuals, quick order): one toast that names anything sold out or cut short.
function addMany(items, head) {
  let n = 0; const short = [];
  for (const [code, v, q = 1, sub = 0] of items) {
    const got = addToCart(code, v, q, sub, true);
    if (got) n++;
    if (got < q) short.push(P(code).name + (got ? ` (only ${got})` : ' (sold out)'));
  }
  toast(`<div><strong>${n ? head(n) : 'Nothing added'}</strong>${short.length ? `<br><span style="color:#d8ccba">Not available: ${esc(short.join(', '))}</span>` : ''}</div>${n ? '<div class="t-acts"><button class="btn btn-accent" data-open="cart">View cart</button></div>' : ''}`);
  return n;
}
function setQty(i, qty) {
  const l = S.cart[i]; if (!l) return;
  const v = variantOf(P(l.code), l.v), max = maxQty(v) - inCartQty(l.code, l.v, i);
  qty = qty | 0;
  if (qty > max) { qty = max; toast(`<div><strong>Only ${Math.max(0, max)} available</strong><br><span style="color:#d8ccba">${esc(P(l.code).name)}</span></div>`); }
  qty < 1 ? S.cart.splice(i, 1) : l.qty = qty; save('cart'); refreshCart();
}
// A saved cart may predate today's stock file: trim lines that can no longer be supplied.
function fitCart() {
  const used = {}, cut = [];
  S.cart = S.cart.filter(l => {
    const v = variantOf(P(l.code), l.v), q = Math.min(l.qty, maxQty(v) - (used[v.sku] || 0));
    if (q < l.qty) cut.push(P(l.code).name);
    used[v.sku] = (used[v.sku] || 0) + Math.max(0, q); l.qty = q;
    return q > 0;
  });
  if (cut.length) { save('cart'); toast(`<div><strong>Your cart was updated</strong><br><span style="color:#d8ccba">Stock has changed for ${esc(cut.join(', '))}</span></div>`); }
}
function refreshCart() {
  const n = S.cart.reduce((a, l) => a + l.qty, 0);
  $$('[data-count="cart"]').forEach(el => { el.textContent = n || ''; el.dataset.n = n; });
  $$('[data-count="saved"]').forEach(el => { el.textContent = S.saved.length || ''; el.dataset.n = S.saved.length; });
  // re-rendering replaces the focused control; restore focus to its replacement
  const a = document.activeElement, line = a?.closest?.('[data-line]'), box = line?.closest('#cart-drawer') ? '#cart-drawer' : 'main';
  const sel = line && (a.dataset.step ? `${box} [data-line="${line.dataset.line}"] [data-step="${a.dataset.step}"]` : a.matches('input') ? `${box} [data-line="${line.dataset.line}"] input` : null);
  if ($('#cart-drawer').classList.contains('open')) renderDrawer();
  if (/^#\/(cart|checkout)/.test(location.hash)) render(true);
  if (sel) $(sel)?.focus();
}
function toggleSave(code) {
  const i = S.saved.indexOf(code);
  i < 0 ? S.saved.unshift(code) : S.saved.splice(i, 1);
  save('saved'); refreshCart();
  $$(`[data-save="${code}"]`).forEach(b => b.setAttribute('aria-pressed', i < 0));
  toast(`<div><strong>${i < 0 ? 'Saved to your list' : 'Removed from your list'}</strong><br><span style="color:#d8ccba">${esc(P(code).name)}</span></div>${i < 0 ? '<div class="t-acts"><a class="btn btn-ghost-light" href="#/saved">View saved</a></div>' : ''}`);
}
let toastT;
function toast(html) {
  const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4200);
}

// ---------------------------------------------------------------- search
const SYN = { glue: ['ca', 'epoxy'], superglue: ['ca'], sandpaper: ['abrasive', 'sanding'], paper: ['sanding'], sand: ['sanding', 'abrasive'], chisel: ['gouge', 'skew', 'parting'], cutter: ['insert', 'carbide'], ink: ['refill', 'cartridge'], refil: ['refill'], bush: ['bushing'], drill: ['drill'], polish: ['polish', 'friction'], wax: ['wax', 'carnauba'], timber: ['blank', 'wood'], wood: ['timber', 'blank'], pen: ['pen'], case: ['box', 'display'], gift: ['box', 'sleeve'] };
for (const p of PRODUCTS) {
  const c = catOf(p.cat);
  p._w = norm([p.name, p.sku, p.variants.map(v => v.sku + ' ' + v.label).join(' '), c.name, c.subs[p.sub], Object.values(p.f || {}).join(' '), Object.values(p.s || {}).join(' '), p.badge || ''].join(' ')).split(/[^a-z0-9./"-]+/).filter(Boolean);
  p._n = norm(p.name).split(/[^a-z0-9./"-]+/).filter(Boolean);
}
function search(query, list = PRODUCTS) {
  const toks = norm(query).split(/[\s,]+/).filter(Boolean).map(t => t.length > 3 ? t.replace(/(es|s)$/, '') : t);
  if (!toks.length) return [];
  const out = [];
  for (const p of list) {
    let s = 0, ok = true;
    for (const tok of toks) {
      const alts = [tok, ...(SYN[tok] || [])];
      const hit = w => alts.some(a => w.startsWith(a));
      if (!p._w.some(hit)) { ok = false; break; }
      s += p._n.some(w => alts.includes(w)) ? 6 : p._n.some(hit) ? 3 : 1;
      if (p.sku.toLowerCase().includes(tok) || p.variants.some(v => v.sku.toLowerCase() === tok)) s += 8;
    }
    if (ok) out.push({ p, s: s + (p.badge === 'Best seller' ? .5 : 0) - p.order / 1000 });
  }
  return out.sort((a, b) => b.s - a.s);
}

// ---------------------------------------------------------------- facets
const FACETS = ['Mechanism', 'Plating', 'Tube size', 'Refill', 'Fits kit', 'Drill size', 'Morse taper', 'Origin', 'Material', 'Type', 'Viscosity', 'Steel', 'Backing', 'Width', 'Fixing', 'Pack', 'Price'];
const BANDS = [[0, 10, 'Under $10'], [10, 25, '$10 – $25'], [25, 50, '$25 – $50'], [50, 100, '$50 – $100'], [100, 1e9, '$100 and over']];
const fv = (p, k) => k === 'Plating' ? (p.vn === 'Plating' ? p.variants.map(v => v.label) : [])
  : k === 'Price' ? [BANDS.find(([a, b]) => minPrice(p) >= a && minPrice(p) < b)[2]]
  : p.f?.[k] ? [p.f[k]] : [];
const SORTS = { featured: 'Featured', 'price-asc': 'Price: low to high', 'price-desc': 'Price: high to low', name: 'Name A–Z', new: 'New arrivals' };

// ---------------------------------------------------------------- routing
const main = $('#main');
let route = { path: '/', q: new URLSearchParams() }, lastPath = null;
function parseHash() {
  const h = location.hash.slice(1) || '/', i = h.indexOf('?');
  return { path: decodeURIComponent(i < 0 ? h : h.slice(0, i)) || '/', q: new URLSearchParams(i < 0 ? '' : h.slice(i + 1)) };
}
function href(path, params = {}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') q.set(k, v);
  const s = q.toString();
  return '#' + path + (s ? '?' + s : '');
}
function withQ(updates) {
  const q = new URLSearchParams(route.q);
  for (const [k, v] of Object.entries(updates)) v == null || v === '' ? q.delete(k) : q.set(k, v);
  const s = q.toString();
  return '#' + route.path + (s ? '?' + s : '');
}
const ROUTES = [
  [/^\/$/, home],
  [/^\/shop(?:\/([\w-]+))?(?:\/([\w-]+))?$/, shop],
  [/^\/search$/, shop],
  [/^\/p\/([\w-]+)$/, product],
  [/^\/cart$/, cartPage],
  [/^\/checkout$/, checkout],
  [/^\/order\/([\w-]+)$/, orderDone],
  [/^\/account$/, account],
  [/^\/saved$/, savedPage],
  [/^\/quick-order$/, quickOrder],
  [/^\/shipping$/, shippingPage],
  [/^\/help$/, helpPage],
  [/^\/about$/, aboutPage],
  [/^\/prototype$/, prototypePage],
  [/^\/data-model$/, dataModelPage],
];
let title = '';
function render(soft = false) {
  route = parseHash();
  const [path, anchor] = route.path.split('#');
  let view = notFound, m = [];
  for (const [re, fn] of ROUTES) { const r = path.match(re); if (r) { view = fn; m = r.slice(1); break; } }
  title = '';
  qIn.value = path === '/search' ? route.q.get('q') || '' : '';
  document.body.classList.toggle('co', view === checkout);
  main.innerHTML = view(m, route.q);
  document.title = (title ? title + ' | ' : '') + 'Kauri & Brass, Woodturning Supplies NZ';
  const tops = $$('#nav .top'), hit = tops.filter(a => path !== '/' && path.startsWith(a.getAttribute('href').slice(1))).sort((a, b) => b.getAttribute('href').length - a.getAttribute('href').length)[0];
  tops.forEach(a => a.setAttribute('aria-current', a === hit ? 'true' : 'false'));
  watchBuy();
  if (!soft) {
    if (path !== lastPath) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    if (anchor) document.getElementById(anchor)?.scrollIntoView();
  }
  lastPath = path;
}
addEventListener('hashchange', () => {
  if (!(filtersOpen && parseHash().path === lastPath)) closeSheets(); // keep the mobile filter sheet open while refining
  hideSuggest(); toggleSearch(false); render();
});

// ---------------------------------------------------------------- shared fragments
function card(p) {
  const saved = S.saved.includes(p.code), multi = p.variants.length > 1;
  return `<article class="card ${pStatus(p) === 'out' ? 'is-out' : ''}">
    <a class="card-media" href="#/p/${p.slug}" tabindex="-1" aria-hidden="true">${p.badge ? `<span class="badge" data-b="${esc(p.badge)}">${esc(p.badge)}</span>` : ''}${artOf(p)}</a>
    <button class="save-btn" data-save="${p.code}" aria-pressed="${saved}" aria-label="Save ${esc(p.name)}">${I('heart', 'icon-sm')}</button>
    <div class="card-body">
      <p class="card-cat">${esc(catOf(p.cat).subs[p.sub])}</p>
      <h3 class="card-title"><a href="#/p/${p.slug}">${esc(p.name)}</a></h3>
      <p class="card-meta">${esc(metaLine(p))}</p>
      ${swatchHtml(p)}
      ${pStatus(p) !== 'in' ? stockHtml(p) : ''}
      <div class="card-foot">
        <span class="price">${multi && new Set(p.variants.map(v => v.price)).size > 1 ? '<small>from</small>' : ''}${money(minPrice(p))}</span>
        ${addBtn(p)}
      </div>
    </div>
  </article>`;
}
const addBtn = p => p.variants.length > 1 ? `<a class="btn btn-outline btn-sm" href="#/p/${p.slug}" aria-label="Choose options for ${esc(p.name)}">Choose</a>`
  : pStatus(p) === 'out' ? '<button class="btn btn-outline btn-sm" disabled>Sold out</button>'
  : `<button class="btn btn-accent btn-sm" data-add="${p.code}" aria-label="Add ${esc(p.name)} to cart">${I('plus', 'icon-sm')} Add</button>`;
function row(p) {
  return `<div class="row" data-row="${p.code}">
    <a class="thumb" href="#/p/${p.slug}" aria-hidden="true" tabindex="-1">${artOf(p)}</a>
    <div><h3><a href="#/p/${p.slug}">${esc(p.name)}</a></h3><div class="sku mono">${p.sku} · ${esc(metaLine(p))}</div>${stockHtml(p)}</div>
    ${p.variants.length > 1 ? `<label class="sr-only" for="rv-${p.code}">${esc(p.vn || 'Option')}</label><select class="select" id="rv-${p.code}" data-row-var>${p.variants.map(v => `<option value="${esc(v.label)}" ${avail(v) === 'out' ? 'disabled' : ''}>${esc(v.label)} · ${money(v.price)}${{ out: ' · sold out', back: ' · backorder' }[avail(v)] || ''}</option>`).join('')}</select>` : `<span class="price">${money(p.price)}</span>`}
    <div class="row-buy">${qtyHtml(1, 'sm', `rq-${p.code}`)}<button class="btn btn-accent btn-sm" data-row-add="${p.code}" ${pStatus(p) === 'out' ? 'disabled' : ''}>${I('plus', 'icon-sm')} Add</button></div>
  </div>`;
}
const qtyHtml = (n, size = '', id = '', attr = '') => `<div class="qty ${size ? 'qty-' + size : ''}"><button type="button" data-step="-1" aria-label="Decrease quantity">${I('minus', 'icon-sm')}</button><input type="number" inputmode="numeric" min="1" max="999" value="${n}" aria-label="Quantity" ${id ? `id="${id}"` : ''} ${attr}><button type="button" data-step="1" aria-label="Increase quantity">${I('plus', 'icon-sm')}</button></div>`;
const crumbs = items => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="#/">Home</a></li>${items.map(([t, h]) => `<li>${h ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join('')}</ol></nav>`;
const grid = list => `<div class="p-grid">${list.map(card).join('')}</div>`;
// Orders ship the next working day. ponytail: skips weekends only; add NZ public holidays / Christmas close-down if needed.
function shipDay() {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Pacific/Auckland' }));
  do d.setDate(d.getDate() + 1); while (d.getDay() % 6 === 0);
  return d.toLocaleDateString('en-NZ', { weekday: 'long' });
}
const dispatchMsg = () => `Order today and it ships <strong>${shipDay()}</strong> from Tauranga`;
const fromNZ = () => money(SHIPPING.NZ.bands[0][1]); // lightest NZ courier band

// ---------------------------------------------------------------- views: home
function allOrders() { return [...S.orders, ...DEMO_ORDERS]; }
function usuals() {
  const m = new Map();
  for (const o of allOrders()) for (const [code, v, qty] of o.lines) {
    if (!P(code)) continue;
    const k = code + '|' + v, e = m.get(k) || { code, v, times: 0, qty: 0, last: o.date };
    e.times++; e.qty += qty; if (o.date > e.last) e.last = o.date; m.set(k, e);
  }
  return [...m.values()].filter(e => P(e.code).rc || e.times > 1).sort((a, b) => b.times - a.times || b.last.localeCompare(a.last));
}
// Departments group the nine categories for navigation only; routes stay per category.
const DEPTS = [['Make', ['pen-kits', 'project-kits', 'blanks', 'tubes-refills']], ['Tools', ['pen-tools', 'turning-tools']], ['Finish', ['abrasives', 'glues-finishes', 'presentation']]];
const catCount = id => PRODUCTS.filter(p => p.cat === id).length;
const SETUP = ['PK-SLM', 'TL-BU-SLM', 'TL-DB-7', 'TL-MD2']; // the "matched parts" example on the homepage
function home() {
  const best = PRODUCTS.filter(p => p.badge === 'Best seller').slice(0, 8);
  const mechs = ['Twist', 'Click', 'Bolt action', 'Rollerball', 'Fountain', 'Pencil', 'Stylus'];
  const kitArt = { Twist: 'PK-CIG', Click: 'PK-CLK', 'Bolt action': 'PK-BLT', Rollerball: 'PK-HRB', Fountain: 'PK-MER', Pencil: 'PK-PC5', Stylus: 'PK-STY' };
  const look = [['GF-TQ', 'Crushed turquoise inlay'], ['GF-CAT', 'Thin CA glue'], ['AB-MM', 'Micro-mesh pad set']];
  const starter = P('PK-START'), setup = SETUP.map(P), u = usuals().slice(0, 4);
  const recent = S.recent.map(P).filter(Boolean).slice(0, 4);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  return `
  <section class="hero"><div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="kicker">Woodturning supplies · Aotearoa New Zealand</p>
      <h1>Everything between the blank and the <em>finished piece.</em></h1>
      <p class="lede">Pen kits, tools, timber and finishes, matched to fit and priced in New Zealand dollars. Sent from our Tauranga workshop the next working day.</p>
      <div class="hero-cta"><a class="btn btn-primary btn-lg" href="#/shop/pen-kits">Shop pen kits ${I('arrow', 'icon-sm')}</a><a class="btn btn-outline btn-lg" href="#/#start">New to turning? Start here</a></div>
      <p class="hero-note">${I('clock', 'icon-sm')}<span>${dispatchMsg()}.</span></p>
    </div>
    <figure class="hero-media">
      <img src="assets/img/bowl-turquoise.webp" alt="Spalted maple bowl with natural cracks filled with crushed turquoise" width="1600" height="932" fetchpriority="high">
      <figcaption class="tag"><p class="kicker">Shop the finish</p><p>Spalted bowl, cracks filled with turquoise</p><ul>${look.map(([c, l]) => `<li><a href="#/p/${P(c).slug}">${l} <span>${money(P(c).price)}</span></a></li>`).join('')}</ul></figcaption>
    </figure>
  </div></section>

  <section class="promise" aria-label="Our promise"><div class="wrap"><ul>
    <li>${I('clock')}<span><strong>Ships next working day</strong>tracked courier from Tauranga</span></li>
    <li>${I('truck')}<span><strong>Freight by weight</strong>from ${fromNZ()}, shown in your cart</span></li>
    <li>${I('tag')}<span><strong>Bulk pricing from 5</strong>applied automatically</span></li>
    <li>${I('layers')}<span><strong>Every kit matched</strong>bushings, drills, tubes and refills linked</span></li>
  </ul></div></section>

  <section class="section" id="range"><div class="wrap range-grid">
    <div class="range-intro"><div><p class="kicker">The range</p><h2>Find it fast</h2><p>${PRODUCTS.length} lines in nine categories, each tagged by kit, tube size and fit, so the filters do the work.</p></div><a class="arrow-link" href="#/shop">Browse everything ${I('arrow', 'icon-sm')}</a></div>
    <div class="depts">${DEPTS.map(([d, ids]) => `<div class="dept"><h3>${d}</h3><ul>${ids.map(id => { const c = catOf(id); return `<li><a href="#/shop/${id}"><span class="r-art">${art(c.art, c.id)}</span><strong>${esc(c.name)}</strong><span class="r-n">${catCount(id)}</span><small>${esc(c.blurb)}</small></a></li>`; }).join('')}</ul>${d === 'Tools' ? `<a class="dept-cta" href="#/quick-order">${I('clipboard')}<span><strong>Know what you need?</strong>Order by SKU, or paste a list from your spreadsheet.</span>${I('arrow', 'icon-sm')}</a>` : ''}</div>`).join('')}</div>
  </div></section>

  <section class="start" id="start"><div class="wrap start-grid">
    <figure class="start-media"><img src="assets/img/turning-shavings.webp" alt="Shavings flying from a gouge as a blank spins on the lathe" width="1024" height="768" loading="lazy">
      <figcaption><span class="f-art">${artOf(starter)}</span><span><strong>${esc(starter.name)}</strong>Everything except the lathe</span></figcaption></figure>
    <div class="start-copy">
      <p class="kicker">New to pen turning?</p>
      <h2>Your first five pens, <em>in one box.</em></h2>
      <p>${esc(starter.d)}</p>
      <ul class="checks">${starter.s.Includes.split(', ').map(x => `<li>${esc(cap(x))}</li>`).join('')}</ul>
      <div class="start-buy"><span class="price-xl">${money(starter.price)}<small>Incl. GST · ships next working day</small></span><button class="btn btn-accent btn-lg" data-add="PK-START">${I('plus', 'icon-sm')} Add the starter set</button><a class="arrow-link" href="#/p/${starter.slug}">See what's inside ${I('arrow', 'icon-sm')}</a></div>
      <p class="fine">${I('info', 'icon-sm')}<span>Fits any lathe with a No. 2 Morse taper (MT2) headstock. Smaller lathe? The mandrel also comes in MT1.</span></p>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="kicker">Pen kit finder</p><h2>Start with the mechanism</h2><p>Every kit lists its tube size and refill, plus the bushings and drill it needs.</p></div><a class="arrow-link" href="#/shop/pen-kits">All ${catCount('pen-kits')} pen kits ${I('arrow', 'icon-sm')}</a></div>
    <div class="finder">${mechs.map(m => { const ks = PRODUCTS.filter(p => p.cat === 'pen-kits' && p.f?.Mechanism === m); return `<a href="${href('/shop/pen-kits', { Mechanism: m })}"><span class="f-art">${artOf(P(kitArt[m]))}</span><strong>${m}</strong><small>${plural(ks.length, 'kit')} · from ${money(Math.min(...ks.map(minPrice)))}</small></a>`; }).join('')}</div>
  </div></section>

  <section class="section best" style="padding-top:0"><div class="wrap">
    <div class="section-head"><div><p class="kicker">Workshop staples</p><h2>Best sellers</h2></div><a class="arrow-link" href="${href('/shop', { sort: 'featured' })}">Shop everything ${I('arrow', 'icon-sm')}</a></div>
    ${grid(best)}
  </div></section>

  <section class="section matched"><div class="wrap matched-grid">
    <div class="matched-copy"><p class="kicker">Every kit, matched</p><h2>No more guessing bushings and drill sizes.</h2><p>Each kit page lists its tube size and the exact bushings, drill bit and mandrel it needs. “Complete the kit” adds them in one tap and skips anything already in your cart. Spare tubes, refills and instructions are linked on the same page.</p></div>
    <div>
      <div class="equation">${setup.map((p, i) => `<a class="eq-item" href="#/p/${p.slug}"><span class="eq-art">${artOf(p)}</span><span class="eq-name">${esc(p.name)}</span><span class="eq-price">${money(p.price)}</span></a>${i < setup.length - 1 ? '<span class="eq-op" aria-hidden="true">+</span>' : ''}`).join('')}</div>
      <div class="eq-total"><span>Slimline pen setup</span><strong>${money(setup.reduce((a, p) => a + p.price, 0))}</strong><button class="btn btn-primary" data-add-set="${SETUP.join(',')}">${I('plus', 'icon-sm')} Add all four</button><a class="arrow-link" href="#/p/${setup[0].slug}">Choose a plating ${I('arrow', 'icon-sm')}</a></div>
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    <div class="section-head"><div><p class="kicker">Made on the lathe</p><h2>What the parts become</h2><p>Finished work from the wider turning community, and the supplies behind each finish.</p></div></div>
    <div class="lathe-grid">
      ${[['pens-walnut', 'Hand-turned bolt-action pens', 'Pen kits', '#/shop/pen-kits', 'Close-up of two hand-turned wooden pens with metal bolt-action fittings'],
        ['bowl-spalted-oak', 'Spalted oak bowl', 'Abrasives', '#/shop/abrasives', 'Spalted oak bowl with dark zone lines'],
        ['bowl-spalted-beech', 'Spalted beech, oiled', 'Food-safe oils', '#/shop/glues-finishes/sealers', 'Pale spalted beech bowl'],
        ['pens-notebook', 'Gold and chrome fittings', 'Platings', href('/shop/pen-kits', { Plating: '24k Gold|Chrome' }), 'Two handmade wooden pens with gold and chrome fittings resting on handwritten notes']]
        .map(([img, t, cta, h, alt]) => `<figure><img src="assets/img/${img}.webp" alt="${alt}" loading="lazy"><figcaption><strong>${t}</strong><a href="${h}">Shop ${cta.toLowerCase()}</a></figcaption></figure>`).join('')}
    </div>
    <p class="credit-note">Photos: openly licensed work by turners around the world. <a href="#/about#credits">Credits</a></p>
  </div></section>

  <section class="section matched"><div class="wrap reg-grid">
    <div><p class="kicker">Clubs, schools &amp; regulars</p><h2>Bulk pricing that applies itself</h2>
      <p>No codes and no trade login. Buy 5 or more of any product, mixing platings, grits or colours, and the discount appears in your cart. Clubs and schools can pay on invoice.</p>
      <table class="tier-table"><thead><tr><th>Quantity per product</th><th>You save</th></tr></thead><tbody><tr><td>1–4</td><td class="muted" style="font-weight:400">Standard price</td></tr>${TIERS.slice().reverse().map(t => `<tr><td>${t.label}</td><td>${t.off * 100}%</td></tr>`).join('')}<tr><td>Restock reminders</td><td>extra 5%</td></tr></tbody></table>
      <div class="reg-links"><a class="arrow-link" href="#/quick-order">Quick order by SKU ${I('arrow', 'icon-sm')}</a><a class="arrow-link" href="#/account">Reorder a past order ${I('arrow', 'icon-sm')}</a></div>
    </div>
    ${u.length ? `<div class="usuals-card"><div class="uc-head"><h3>Your usuals</h3><span class="pill">Demo account</span></div><p>Built from your order history, so restocking is one tap.</p>
      <ul class="uc-list">${u.map(e => { const p = P(e.code), v = variantOf(p, e.v); return `<li><a class="thumb" href="#/p/${p.slug}" aria-hidden="true" tabindex="-1">${artOf(p, e.v)}</a><span><a href="#/p/${p.slug}">${esc(p.name)}</a><small>${p.variants.length > 1 ? esc(e.v) + ' · ' : ''}ordered ${plural(e.times, 'time')}</small></span><span class="price">${money(v.price)}</span></li>`; }).join('')}</ul>
      <button class="btn btn-primary btn-block" data-add-usuals="4">${I('refresh', 'icon-sm')} Add all ${u.length} to cart</button></div>` : ''}
  </div></section>

  <section class="section ship-band"><div class="wrap">
    <div class="section-head"><div><p class="kicker">Shipping</p><h2>Fast in Aotearoa, tracked worldwide</h2><p>${dispatchMsg()}.</p></div><a class="btn btn-ghost-light" href="#/shipping">Shipping details</a></div>
    <div class="ship-cols">
      <div class="ship-col"><h3>New Zealand</h3><p class="big"><small>from</small> ${fromNZ()}</p><p>Tracked courier, overnight to most addresses. Priced by weight: up to ${SHIPPING.NZ.bands.slice(0, 3).map(([kg, pr]) => `${kgTxt(kg)} ${money(pr)}`).join(', ')}.</p></div>
      <div class="ship-col"><h3>Australia</h3><p class="big"><small>from</small> ${money(SHIPPING.AU.bands[0][1])}</p><p>Tracked, 5–9 working days, priced by weight. NZ GST removed at checkout.</p></div>
      <div class="ship-col"><h3>Rest of world</h3><p class="big"><small>from</small> ${money(SHIPPING.INT.bands[0][1])}</p><p>Tracked to the US, UK, Canada, Europe and Asia, priced by weight. Courier options available.</p></div>
    </div>
  </div></section>
  ${recent.length ? `<section class="section"><div class="wrap"><div class="section-head"><h2>Recently viewed</h2></div>${grid(recent)}</div></section>` : ''}`;
}

// ---------------------------------------------------------------- views: shop / search
function shop([catId, subId], q) {
  const c = catOf(catId), sub = c && c.subs[subId] ? subId : null;
  const query = (q.get('q') || '').trim();
  let base = c ? PRODUCTS.filter(p => p.cat === c.id && (!sub || p.sub === sub)) : PRODUCTS;
  if (query) base = search(query, base).map(x => x.p);
  const sel = {};
  FACETS.forEach(k => { if (q.get(k)) sel[k] = q.get(k).split('|'); });
  const inStock = q.get('stock') === 'in';
  const pass = (p, skip) => (!inStock || canShip(p)) && Object.entries(sel).every(([k, vals]) => k === skip || fv(p, k).some(x => vals.includes(x)));
  let items = base.filter(p => pass(p));
  const sort = SORTS[q.get('sort')] ? q.get('sort') : 'featured';
  const by = { 'price-asc': (a, b) => minPrice(a) - minPrice(b), 'price-desc': (a, b) => minPrice(b) - minPrice(a), name: (a, b) => a.name.localeCompare(b.name), new: (a, b) => (b.badge === 'New') - (a.badge === 'New') || a.order - b.order, featured: (a, b) => (b.badge === 'Best seller') - (a.badge === 'Best seller') || a.order - b.order };
  if (!(query && sort === 'featured')) items = [...items].sort(by[sort]);
  const view = q.get('view') === 'list' ? 'list' : 'grid';
  const shown = Math.max(24, +q.get('n') || 24);

  const facetHtml = FACETS.map(k => {
    const counts = {};
    base.filter(p => pass(p, k)).forEach(p => fv(p, k).forEach(x => counts[x] = (counts[x] || 0) + 1));
    (sel[k] || []).forEach(v => counts[v] ??= 0);
    let vals = Object.keys(counts);
    if (vals.length < 2 && !sel[k]) return '';
    vals = k === 'Price' ? BANDS.map(b => b[2]).filter(b => b in counts) : vals.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    return `<details class="facet" ${sel[k] || ['Mechanism', 'Plating', 'Tube size', 'Type', 'Material'].includes(k) ? 'open' : ''}><summary>${esc(k)}${I('down', 'icon-sm')}</summary><ul>${vals.map(v => `<li><label><input type="checkbox" data-facet="${esc(k)}" value="${esc(v)}" ${sel[k]?.includes(v) ? 'checked' : ''}>${k === 'Plating' ? `<span class="sw" style="background:${PLATING_SWATCH[v]}"></span>` : ''}${esc(v)}<small>${counts[v]}</small></label></li>`).join('')}</ul></details>`;
  }).join('');
  const active = Object.entries(sel).flatMap(([k, vals]) => vals.map(v => `<a href="${withQ({ [k]: vals.filter(x => x !== v).join('|') || null, n: null })}" aria-label="Remove filter ${esc(k)}: ${esc(v)}">${esc(v)} ${I('x', 'icon-sm')}</a>`));
  if (inStock) active.push(`<a href="${withQ({ stock: null })}">In stock only ${I('x', 'icon-sm')}</a>`);
  const clearAll = active.length ? `<a class="clear" href="${href(route.path, query ? { q: query } : {})}">Clear all</a>` : '';

  title = query ? `Search: ${query}` : c ? (sub ? c.subs[sub] + ' | ' + c.name : c.name) : 'Shop all';
  const heading = query ? `Results for “${esc(query)}”` : c ? esc(sub ? c.subs[sub] : c.name) : 'Shop all products';
  const blurb = query ? `${plural(items.length, 'product')} found${c ? ' in ' + esc(c.name) : ''}.` : c ? esc(c.blurb) : 'The full range: pen kits, project kits, tools, blanks, abrasives and finishes.';
  const empty = `<div class="empty"><h2>Nothing matches${query ? ` “${esc(query)}”` : ' those filters'}</h2><p class="muted">Try fewer filters, check the spelling or search by SKU. These are popular:</p><div class="chips">${['slimline', 'bushings', 'ca glue', 'micro-mesh', 'refills', 'rimu'].map(s => `<a class="chip" href="${href('/search', { q: s })}">${s}</a>`).join('')}${active.length ? `<a class="chip on" href="${href(route.path, query ? { q: query } : {})}">Clear filters</a>` : ''}</div></div>`;

  return `<div class="wrap">
    ${crumbs(c ? (sub ? [['Shop', '#/shop'], [c.name, '#/shop/' + c.id], [c.subs[sub]]] : [['Shop', '#/shop'], [c.name]]) : query ? [['Search']] : [['Shop']])}
    <header class="shop-head"><div><h1>${heading}</h1><p>${blurb}</p></div>${c && !query ? `<img class="shop-banner" src="assets/img/${c.img}.webp" alt="" loading="lazy">` : ''}</header>
    ${c ? `<nav class="subnav" aria-label="${esc(c.name)} sub-categories"><a class="chip" href="#/shop/${c.id}" aria-current="${!sub}">All <small>${PRODUCTS.filter(p => p.cat === c.id).length}</small></a>${Object.entries(c.subs).map(([id, n]) => `<a class="chip" href="#/shop/${c.id}/${id}" aria-current="${sub === id}">${esc(n)} <small>${PRODUCTS.filter(p => p.cat === c.id && p.sub === id).length}</small></a>`).join('')}</nav>`
      : `<nav class="subnav" aria-label="Categories">${CATEGORIES.map(x => `<a class="chip" href="${query ? href('/shop/' + x.id, { q: query }) : '#/shop/' + x.id}">${esc(x.name)} <small>${(query ? search(query, PRODUCTS.filter(p => p.cat === x.id)) : PRODUCTS.filter(p => p.cat === x.id)).length}</small></a>`).join('')}</nav>`}
    <div class="shop-layout">
      <aside class="facets ${filtersOpen ? 'sheet' : ''}" aria-label="Filters">
        <div class="sheet-head"><h2>Filters</h2><button class="icon-btn" data-close aria-label="Close filters">${I('x')}</button></div>
        <label class="toggle-row"><span>In stock only</span><input type="checkbox" data-stock ${inStock ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--walnut-800)"></label>
        ${facetHtml || '<p class="muted" style="padding:1rem 0">No further filters for this selection.</p>'}
        <div class="sheet-foot"><a class="btn btn-outline" href="${href(route.path, query ? { q: query } : {})}">Clear</a><button class="btn btn-primary" data-close>Show ${plural(items.length, 'result')}</button></div>
      </aside>
      <section aria-label="Products">
        <div class="toolbar">
          <span class="count-txt"><strong>${items.length}</strong> ${items.length === 1 ? 'product' : 'products'}</span>
          <div class="toolbar-right">
            <button class="btn btn-outline btn-sm filter-btn" data-open="filters">${I('filter', 'icon-sm')} Filters${active.length ? ` (${active.length})` : ''}</button>
            <label class="sr-only" for="sort">Sort by</label>
            <select class="select" id="sort" data-sort>${Object.entries(SORTS).map(([k, v]) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${v}</option>`).join('')}</select>
            <div class="seg" role="group" aria-label="View"><a href="${withQ({ view: null })}" aria-current="${view === 'grid'}" aria-label="Grid view">${I('grid', 'icon-sm')}</a><a href="${withQ({ view: 'list' })}" aria-current="${view === 'list'}" aria-label="List view, quick add">${I('list', 'icon-sm')}</a></div>
          </div>
        </div>
        ${active.length ? `<div class="active-filters">${active.join('')}${clearAll}</div>` : ''}
        ${!items.length ? empty : view === 'list' ? `<div class="rows">${items.slice(0, shown).map(row).join('')}</div>` : grid(items.slice(0, shown))}
        ${items.length > shown ? `<div class="more"><span>Showing ${shown} of ${items.length}</span><div class="progress"><i style="width:${shown / items.length * 100}%"></i></div><a class="btn btn-outline" href="${withQ({ n: shown + 24 })}" data-keep-scroll>Show more</a></div>` : ''}
      </section>
    </div>
  </div>`;
}

// ---------------------------------------------------------------- views: product
let pdp = null;
function product([slugv], q) {
  const p = BY_SLUG[slugv];
  if (!p) return notFound();
  S.recent = [p.code, ...S.recent.filter(c => c !== p.code)].slice(0, 12); save('recent');
  if (pdp?.p !== p) pdp = { p, v: variantOf(p, q.get('v')).label, qty: 1, sub: 0, weeks: 8, view: 0 };
  else if (q.get('v')) pdp.v = variantOf(p, q.get('v')).label; // a ?v= link to the product already open still picks that option
  const c = catOf(p.cat);
  title = p.name;
  const related = PRODUCTS.filter(x => x.sub === p.sub && x.cat === p.cat && x !== p).slice(0, 4);
  const v = variantOf(p, pdp.v);
  const specs = [['SKU', `<span class="mono" data-pdp-sku>${v.sku}</span>`], ['Category', `${esc(c.name)} › ${esc(c.subs[p.sub])}`], ...Object.entries(p.f || {}).map(([k, x]) => [k, esc(x)]), ...Object.entries(p.s || {}).map(([k, x]) => [k, esc(x)]), ['Options', p.variants.length > 1 ? esc(p.variants.map(x => x.label).join(', ')) : 'Single option'], ['Shipping weight', `<span data-pdp-wt>${kgTxt(v.g / 1000)}</span>`]];
  const isKit = ['pen', 'penPair'].includes(p.a.t) && p.cat === 'pen-kits';
  return `<div class="wrap">
    ${crumbs([[c.name, '#/shop/' + c.id], [c.subs[p.sub], `#/shop/${c.id}/${p.sub}`], [p.name]])}
    <div class="pdp" id="pdp-top">${pdpTop()}</div>
    <section class="pdp-more" aria-label="Product details">
      <div class="pm-desc"><p class="kicker">About this ${isKit ? 'kit' : 'product'}</p><p class="pm-lede">${esc(p.d)}</p><p>${CAT_COPY[p.cat]}</p>${isKit ? `<p><strong>In the box:</strong> plated fittings, brass tubes, mechanism and refill. You'll also need a blank, the matching bushings and the drill bit listed under “Complete the kit”.</p>` : ''}</div>
      <div><h2 class="kicker">Specifications</h2><table class="specs"><tbody>${specs.map(([k, x]) => `<tr><th scope="row">${esc(k)}</th><td>${x}</td></tr>`).join('')}</tbody></table></div>
      ${partsHtml(p, isKit)}
      <div class="pm-cols">
        <div><h3>Shipping</h3><p>${dispatchMsg()}. Freight is charged by weight and shown in your cart before you check out: NZ courier from ${fromNZ()}, Australia from ${money(SHIPPING.AU.bands[0][1])}, worldwide from ${money(SHIPPING.INT.bands[0][1])}. <a href="#/shipping">Rates by weight</a></p></div>
        <div><h3>Faulty or wrong item</h3><p>If something arrives faulty, damaged or isn't what you ordered, we'll replace or refund it, including the return freight. We don't take change-of-mind returns, so check the fit first. <a href="#/help#returns">Details</a></p></div>
        <div><h3>Need a hand?</h3><p>Not sure it fits your lathe or kit? <a href="#/help">Ask a turner</a>. Send a photo and we'll help.</p></div>
      </div>
    </section>
    ${related.length ? `<section class="section-tight"><div class="section-head"><h2>More ${esc(c.subs[p.sub].toLowerCase())}</h2><a class="arrow-link" href="#/shop/${c.id}/${p.sub}">View all ${I('arrow', 'icon-sm')}</a></div>${grid(related)}</section>` : ''}
    ${S.recent.length > 1 ? `<section class="section-tight" style="padding-bottom:var(--sec)"><div class="section-head"><h2>Recently viewed</h2></div>${grid(S.recent.slice(1, 5).map(P).filter(Boolean))}</section>` : ''}
  </div>`;
}
// Linked parts below the fold: spares + instructions on kits/tools, and the reverse "fits these kits" on parts.
// Both come from the needs/spares link fields, so one link in the data shows on both products.
function partsHtml(p, isKit) {
  const spares = (p.spares || []).map(P), hasDoc = !!p.doc || /kits$/.test(p.cat);
  const fits = PRODUCTS.filter(x => x.needs?.includes(p.code) || x.spares?.includes(p.code));
  const kitsOnly = fits.every(x => /kits$/.test(x.cat));
  const sparesBox = spares.length || hasDoc ? `<div class="kit kit-rows"><div class="kit-head"><h2>${isKit ? 'Spares, refills &amp; instructions' : spares.length ? (hasDoc ? 'Spares &amp; instructions' : 'Spares') : 'Instructions'}</h2><p>${isKit ? 'Matched to this kit’s tube and refill, for blowouts, repairs and after-sales service.' : spares.length ? 'Replacement parts that fit this product.' : 'How to make it, start to finish.'}</p></div>
    <ul>${spares.map(x => `<li><a class="thumb" href="#/p/${x.slug}" tabindex="-1" aria-hidden="true">${artOf(x)}</a><div class="k-name"><a href="#/p/${x.slug}">${esc(x.name)}</a><small class="mono">${x.sku}</small>${pStatus(x) !== 'in' ? stockHtml(x) : ''}</div><span class="k-price">${x.variants.length > 1 && new Set(x.variants.map(y => y.price)).size > 1 ? '<small>from</small> ' : ''}${money(minPrice(x))}</span>${addBtn(x)}</li>`).join('')}
      ${hasDoc ? `<li><span class="thumb k-doc">${I('file')}</span><div class="k-name">${p.doc ? `<a href="${esc(p.doc)}" target="_blank" rel="noopener">Assembly instructions</a>` : 'Assembly instructions'}<small>${p.doc ? 'PDF, opens in a new tab' : 'PDF placeholder: linked from the product record at launch'}</small></div><span class="k-price"></span>${p.doc ? `<a class="btn btn-outline btn-sm" href="${esc(p.doc)}" target="_blank" rel="noopener">Open</a>` : '<span class="pill">Soon</span>'}</li>` : ''}</ul></div>` : '';
  const fitsBox = fits.length ? `<div class="kit"><div class="kit-head"><h2>${kitsOnly ? `Fits ${fits.length === 1 ? 'this kit' : 'these kits'}` : 'Used with'}</h2><p>Everything in our range that uses this.</p></div>
    <ul class="link-list fits">${fits.map(x => `<li><a href="#/p/${x.slug}">${esc(x.name)}</a><span class="mono muted">${money(minPrice(x))}</span></li>`).join('')}</ul></div>` : '';
  return sparesBox || fitsBox ? `<div class="parts">${sparesBox}${fitsBox}</div>` : '';
}
const CAT_COPY = {
  'pen-kits': 'All our pen kits use standard refills you can buy anywhere, and every plating is checked before it ships. Mix platings freely: the 5+ and 10+ tier prices count every variant of the same kit.',
  'project-kits': 'Project kits are a quick win for market stalls and gifts. Most use offcuts too short for pens, and several share the slimline mandrel and bushings.',
  'pen-tools': 'Good tooling is what makes kits fit. Our mandrels, bushings and bits are matched to the tube sizes in our kit range, so the kit pages can tell you exactly what you need.',
  'tubes-refills': 'Spares keep your customers happy long after the sale. Stock a few refills to offer with every pen you sell.',
  blanks: 'Timber blanks are cut to 20 × 20 × 130mm unless noted, enough for any two-tube kit with room to trim. Natural material: colour and figure vary.',
  'turning-tools': 'HSS tools come sharpened with ash handles. Carbide tools use standard 6-32 screw inserts, so replacements are easy to find.',
  abrasives: 'We recommend working through the grits without skipping, P120 → P180 → P240 → P320 → P400, then micro-mesh for CA and acrylic.',
  'glues-finishes': 'CA has a shelf life of about 12 months once opened, and longer if you keep it in the fridge. Buy the size you will use, and use a restock reminder for the rest.',
  presentation: 'Presentation sells pens. A boxed pen typically fetches more at market than the same pen loose.',
};
function pdpTop() {
  const p = pdp.p, v = variantOf(p, pdp.v), s = avail(v);
  if (!v.back) pdp.qty = Math.max(1, Math.min(pdp.qty, v.qty)); // can't ask for more than the shelf holds
  const { qty, sub, weeks, view } = pdp;
  const have = inCartQty(p.code, v.label), backN = v.back ? Math.max(0, Math.min(qty, have + qty - v.qty)) : 0;
  const tier = tierFor(qty), unit = v.price * (1 - (tier?.off || 0)) * (sub ? .95 : 1);
  const buyBtn = (cls, txt) => s === 'out' ? `<button class="btn btn-outline ${cls}" disabled>Sold out</button>` : `<button class="btn btn-accent ${cls}" data-pdp-add ${cls ? '' : 'tabindex="-1"'}>${I('bag', 'icon-sm')} ${txt} · ${money(unit * qty)}</button>`;
  const isKit = ['pen', 'penPair'].includes(p.a.t) && p.cat === 'pen-kits';
  const c = catOf(p.cat), photo = PHOTOS[c.img];
  const views = [artOf(p, v.label), isKit ? art({ t: 'penKit', k: p.a.k, m: v.label }, p.code) : null, `<img src="assets/img/${c.img}.webp" alt="Finished work for inspiration: ${esc(photo[0])}">`].filter(Boolean);
  const vi = Math.min(view, views.length - 1);
  const needs = (p.needs || []).map(P).filter(Boolean);
  const inCart = code => S.cart.some(l => l.code === code);
  return `
  <div class="gallery">
    <div class="gallery-main">${views[vi]}${vi === views.length - 1 && views.length > 1 ? `<span class="cap">Inspiration from the turning community · ${esc(photo[1])}, ${esc(photo[2])}</span>` : isKit && vi === 1 ? '<span class="cap">What’s in the box: hardware and tubes, blank not included</span>' : isKit ? '<span class="cap">Shown assembled on a turned blank (sold separately)</span>' : ''}</div>
    <div class="thumbs" role="group" aria-label="Product images">${views.map((h, i) => `<button data-thumb="${i}" aria-pressed="${i === vi}" aria-label="${['Main image', isKit ? 'Kit contents' : 'Inspiration photo', 'Inspiration photo'][i]}">${h}</button>`).join('')}</div>
  </div>
  <div class="pdp-info">
    <p class="kicker"><span><a href="#/shop/${c.id}/${p.sub}">${esc(c.subs[p.sub])}</a>${p.badge ? ` · ${esc(p.badge)}` : ''}</span></p>
    <h1>${esc(p.name)}</h1>
    <div class="pdp-sku"><span class="mono">SKU ${v.sku}</span>${stockHtml(p, v)}<button class="link-btn" data-save="${p.code}" aria-pressed="${S.saved.includes(p.code)}">${S.saved.includes(p.code) ? 'Saved to your list' : 'Save for later'}</button></div>
    <div class="pdp-price"><span class="price">${money(unit)}</span>${unit < v.price ? `<span class="was">${money(v.price)}</span><span class="pill pill-green">${tier ? tier.off * 100 + '% bulk' : ''}${tier && sub ? ' + ' : ''}${sub ? '5% restock' : ''}</span>` : ''}</div>
    <p class="gst">${S.cur === 'NZD' ? 'Incl. GST.' : `Approx. ${S.cur}; charged as ${money(unit, 'NZD')} NZD.`} GST is removed at checkout for overseas delivery.</p>
    ${p.variants.length > 1 ? `<p class="opt-label" id="vlab">${esc(p.vn || 'Option')}: <span>${esc(v.label)}</span></p><div class="variants" role="radiogroup" aria-labelledby="vlab">${p.variants.map(x => `<button class="var" role="radio" aria-checked="${x.label === v.label}" data-var="${esc(x.label)}" data-s="${avail(x)}">${p.vn === 'Plating' ? `<span class="sw" style="background:${PLATING_SWATCH[x.label]}"></span>` : ''}${esc(x.label)}${x.price !== p.price ? ` <span class="muted" style="font-weight:400">${x.price > p.price ? '+' : ''}${money(x.price - p.price)}</span>` : ''}${{ out: ' <small>sold out</small>', back: ' <small>backorder</small>' }[avail(x)] || ''}</button>`).join('')}</div>` : ''}
    <p class="tiers-label" id="tiers-lab">Buy more, pay less <span>Mix ${p.vn ? esc(p.vn.toLowerCase()) + 's' : 'options'} freely</span></p>
    <div class="tiers" role="group" aria-labelledby="tiers-lab">${[['1–4', 0, 1], ...TIERS.slice().reverse().map(t => [t.label, t.off, t.min])].map(([l, off, min]) => `<div class="${(tier?.min || 1) === min ? 'on' : ''}"><b>${money(v.price * (1 - off))}</b><small>${l} each</small></div>`).join('')}</div>
    ${p.rc ? `<div class="purchase-type" role="radiogroup" aria-label="Purchase type">
      <label class="radio-card"><input type="radio" name="ptype" value="0" ${!sub ? 'checked' : ''} data-ptype><span class="rc-main"><strong>One-time purchase</strong></span><span class="rc-price">${money(v.price * (1 - (tier?.off || 0)))}</span></label>
      <label class="radio-card"><input type="radio" name="ptype" value="1" ${sub ? 'checked' : ''} data-ptype><span class="rc-main"><strong>Restock every ${weeks} weeks, save 5%</strong><small>We send a reminder and hold the price. Skip or cancel any time.</small>${sub ? `<br><select class="select" data-weeks aria-label="Restock interval">${[4, 6, 8, 12, 16].map(w => `<option value="${w}" ${w === weeks ? 'selected' : ''}>Every ${w} weeks</option>`).join('')}</select>` : ''}</span><span class="rc-price">${money(v.price * (1 - (tier?.off || 0)) * .95)}</span></label>
    </div>` : ''}
    <div class="buy">${s === 'out' ? '' : qtyHtml(qty, '', 'pdp-qty', 'data-pdp-qty')}${buyBtn('btn-lg', s === 'back' ? 'Backorder' : 'Add to cart')}</div>
    ${backN && s !== 'back' ? `<p class="stock back buy-note">${backN < qty ? `${qty - backN} ship now, ${backN} on backorder` : 'These will be on backorder'}${due(v)}</p>` : ''}
    <div class="dispatch" data-s="${s}"><div>${I('clock')}<span>${s === 'out' ? `${p.variants.length > 1 ? `This ${esc((p.vn || 'option').toLowerCase())} is` : 'This is'} sold out. <a href="#/help">Ask us</a> when it's due back${p.variants.length > 1 ? ', or choose another' : ''}.` : s === 'back' ? `On backorder${due(v)}. Order now and it ships as soon as it arrives.` : dispatchMsg() + '.'}</span></div><div>${I('truck')}<span>Freight by weight, from ${fromNZ()} in NZ. This adds about ${kgTxt(v.g / 1000)}.</span></div></div>
    ${needs.length ? `<div class="kit"><div class="kit-head"><h2>${isKit ? 'Complete the kit' : 'Goes well with'}</h2><p>${isKit ? 'Matched to this kit’s tube size. Untick anything you already have.' : 'What turners usually order with this.'}</p></div>
      <ul>${needs.map(n => { const nv = n.variants[0], ns = avail(nv), off = ns === 'out', had = inCart(n.code); return `<li><input type="checkbox" data-need="${n.code}" ${had || off ? '' : 'checked'} ${off ? 'disabled' : ''} aria-label="Include ${esc(n.name)}"><a class="thumb" href="#/p/${n.slug}" tabindex="-1" aria-hidden="true">${artOf(n)}</a><span class="k-name"><a href="#/p/${n.slug}">${esc(n.name)}</a><small>${off ? 'Sold out' : had ? 'Already in your cart' : ns === 'back' ? 'Backorder' + due(nv) : esc(metaLine(n))}</small></span><span class="k-price">${money(n.price)}</span></li>`; }).join('')}</ul>
      <div class="kit-foot"><span class="muted" style="font-size:.85rem">This item + selected extras</span><button class="btn btn-primary" data-kit-add ${s === 'out' ? 'disabled' : ''}>${I('plus', 'icon-sm')} Add all to cart</button></div></div>` : ''}
    <div class="trust-row"><span>${I('shield')} Secure checkout via Stripe</span><span>${I('clock')} Ships next working day</span><span>${I('tag')} Prices in NZD incl. GST</span></div>
  </div>
  <div class="buybar" id="buybar" aria-hidden="true"><div class="wrap"><span class="bb-art">${artOf(p, v.label)}</span><span class="bb-name"><span>${esc(p.name)}</span><small>${p.variants.length > 1 ? esc(v.label) + ' · ' : ''}${money(unit)} each</small></span>${buyBtn('', s === 'back' ? 'Backorder' : `Add${qty > 1 ? ` ${qty}` : ''}`)}</div></div>`;
}
// Sticky buy bar: shown once the main add-to-cart row has scrolled up out of view.
function watchBuy() { const b = $('.pdp .buy'), bar = $('#buybar'); if (b && bar) bar.classList.toggle('show', b.getBoundingClientRect().bottom < 0); }
addEventListener('scroll', watchBuy, { passive: true });
function updatePdp(focusSel) {
  const el = $('#pdp-top'); if (!el || !pdp) return;
  el.innerHTML = pdpTop();
  watchBuy();
  if (focusSel) $(focusSel, el)?.focus();
  const v = variantOf(pdp.p, pdp.v), sku = $('[data-pdp-sku]'), wt = $('[data-pdp-wt]');
  if (sku) sku.textContent = v.sku;
  if (wt) wt.textContent = kgTxt(v.g / 1000);
  history.replaceState(null, '', href('/p/' + pdp.p.slug, pdp.v !== pdp.p.variants[0].label ? { v: pdp.v } : {}));
}

// ---------------------------------------------------------------- cart drawer + page
function lineHtml(l, compact) {
  return `<div class="line" data-line="${l.i}">
    <a class="thumb" href="#/p/${l.p.slug}" aria-hidden="true" tabindex="-1">${artOf(l.p, l.v.label)}</a>
    <div><h3><a href="#/p/${l.p.slug}">${esc(l.p.name)}</a></h3>
      <div class="meta">${l.p.variants.length > 1 ? esc(l.v.label) + ' · ' : ''}<span class="mono">${l.v.sku}</span>${l.sub ? ` · <span style="color:var(--kawakawa)">${I('refresh', 'icon-sm')} every ${l.sub} wks</span>` : ''}</div>
      <div class="meta">${money(l.unit)} each${l.tier ? ` · <strong style="color:var(--kawakawa)">${l.tier.off * 100}% bulk price</strong>` : TIERS.at(-1).min - l.qty <= 2 ? ` · add ${TIERS.at(-1).min - l.qty} more to save ${TIERS.at(-1).off * 100}%` : ''}</div>
      ${l.back ? `<p class="stock back">${l.back === l.qty ? 'On backorder' : `${l.back} of ${l.qty} on backorder`}${due(l.v)}</p>` : ''}
      <div class="ctrl">${qtyHtml(l.qty, 'sm', '', `data-line-qty="${l.i}"`)}<button class="link-btn" data-remove="${l.i}">Remove</button>${compact ? '' : `<button class="link-btn" data-later="${l.i}">Save for later</button>`}</div>
    </div>
    <div class="amt">${l.full > l.total ? `<s>${money(l.full)}</s>` : ''}${money(l.total)}</div>
  </div>`;
}
const freightTxt = (t, o = t.opt) => o.pickup ? 'No charge' : money(freight(t.Z, o, t.kg));
const shipHint = t => `<div class="ship-hint">${I('truck', 'icon-sm')} <span>Packed weight about <strong>${kgTxt(t.kg)}</strong>. ${esc(t.opt.name)} to ${esc(t.Z.label)}: <strong>${freightTxt(t)}</strong>.${t.back ? ' Backordered items ship as soon as they arrive.' : ''}</span></div>`;
function renderDrawer() {
  const t = totals(), d = $('#cart-drawer');
  d.innerHTML = `<div class="sheet-head"><h2>Your cart${t.count ? ` (${t.count})` : ''}</h2><button class="icon-btn" data-close aria-label="Close cart">${I('x')}</button></div>
  <div class="sheet-body">${t.lines.length ? shipHint(t) + t.lines.map(l => lineHtml(l, true)).join('') : `<div class="empty" style="margin-top:1rem"><h2>Your cart is empty</h2><p class="muted">Start with a best seller, or reorder your usuals.</p><div class="chips"><a class="chip" href="#/shop/pen-kits">Pen kits</a><a class="chip" href="#/account">Reorder</a><a class="chip" href="#/quick-order">Quick order</a></div></div>`}</div>
  ${t.lines.length ? `<div class="drawer-foot"><div class="tot"><span>Subtotal</span><span>${money(t.sub)}</span></div>${t.savings > 0.005 ? `<div style="color:var(--kawakawa);font-size:.85rem;font-weight:600">You're saving ${money(t.savings)} with bulk pricing</div>` : ''}<a class="btn btn-accent btn-lg btn-block" href="#/checkout">${I('lock', 'icon-sm')} Checkout</a><a class="btn btn-outline btn-block" href="#/cart">View cart & shipping estimate</a></div>` : ''}`;
}
function summaryHtml(t, { cta = true, editable = true } = {}) {
  return `<div class="panel summary"><h2 style="font-size:1.3rem">Order summary</h2>
    ${editable ? `<div class="field" style="margin-bottom:1rem"><label for="ship-country">Deliver to</label><select class="select" id="ship-country" data-country style="width:100%">${COUNTRIES.map(([cc, n]) => `<option value="${cc}" ${cc === S.country ? 'selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
    <dl><dt>Subtotal (${plural(t.count, 'item')})</dt><dd>${money(t.sub)}</dd>
    ${t.savings > .005 ? `<dt class="save-row">Bulk & restock savings</dt><dd class="save-row">−${money(t.savings)}</dd>` : ''}
    ${t.exGst > 0 ? `<dt>NZ GST removed (export)</dt><dd>−${money(t.exGst)}</dd>` : ''}
    <dt>Shipping <span class="fine">· ${esc(t.opt.name)}, ${kgTxt(t.kg)}</span></dt><dd data-freight="${t.ship}">${freightTxt(t)}</dd>
    <dt class="total">Total</dt><dd class="total">${money(t.total)}</dd></dl>
    <p class="fine">${t.zone === 'NZ' ? `Includes GST of ${money(t.gst)}.` : 'Import duties and taxes may be charged by your country on delivery.'}${S.cur !== 'NZD' ? ` Charged in NZD (${money(t.total, 'NZD')}).` : ''} Freight is charged by packed weight.${t.back ? ' Backordered items ship as soon as they arrive, and we’ll email you when they’re on the way.' : ''}</p>
    ${cta ? `<a class="btn btn-accent btn-lg btn-block" href="#/checkout" ${t.lines.length ? '' : 'aria-disabled="true"'}>${I('lock', 'icon-sm')} Secure checkout</a>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.6rem"><button class="wallet-btn" data-fake-pay>Apple Pay</button><button class="wallet-btn" style="background:#fff;color:#000;border:1.5px solid #000" data-fake-pay>G Pay</button></div>
    <div class="paymarks" style="margin-top:1rem;justify-content:center"><span class="paymark">VISA</span><span class="paymark">Mastercard</span><span class="paymark">AMEX</span><span class="paymark">Afterpay</span><span class="paymark">Bank transfer</span></div>` : ''}
  </div>`;
}
function cartPage() {
  title = 'Cart';
  const t = totals();
  const suggestions = ['TR-RC', 'GF-CAT', 'AB-MM', 'TR-T7', 'PR-BXV', 'GF-FPL'].map(P).filter(p => !S.cart.some(l => l.code === p.code)).slice(0, 3);
  const later = S.saved.map(P).filter(Boolean).slice(0, 4);
  return `<div class="wrap">${crumbs([['Cart']])}
    <div class="page-head"><h1>Your cart</h1>${t.lines.length ? `<p>${plural(t.count, 'item')} · ${dispatchMsg()}.</p>` : ''}</div>
    ${t.lines.length ? `<div class="cart-layout"><div>${shipHint(t)}${t.lines.map(l => lineHtml(l)).join('')}
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-top:1rem"><a class="btn btn-ghost" href="#/shop">${I('left', 'icon-sm')} Continue shopping</a><a class="btn btn-ghost" href="#/quick-order">${I('clipboard', 'icon-sm')} Add by SKU</a></div>
      ${suggestions.length ? `<section class="section-tight"><div class="section-head"><div><h2 style="font-size:1.4rem">Don't run out</h2><p>Consumables turners add most often.</p></div></div>${grid(suggestions)}</section>` : ''}
    </div>${summaryHtml(t)}</div>`
      : `<div class="empty"><h2>Your cart is empty</h2><p class="muted">Pick up where you left off, or reorder from your history.</p><div class="chips"><a class="chip" href="#/shop/pen-kits">Shop pen kits</a><a class="chip" href="#/account">Reorder usuals</a><a class="chip" href="#/quick-order">Quick order by SKU</a></div></div>`}
    ${later.length ? `<section class="section-tight" style="padding-bottom:4rem"><div class="section-head"><h2 style="font-size:1.4rem">Saved for later</h2></div>${grid(later)}</section>` : ''}
  </div>`;
}

// ---------------------------------------------------------------- checkout (illustrative)
const CO = { step: 1, pay: 'card', busy: false, errors: {},
  d: { email: 'demo.turner@example.com', first: 'Demo', last: 'Turner', company: '', addr: '12 Example Street', suburb: 'Mount Maunganui', city: 'Tauranga', post: '3116', phone: '' } };
function field(k, label, opts = {}) {
  const err = CO.errors[k];
  return `<div class="field ${opts.full ? 'full' : ''} ${err ? 'err' : ''}"><label for="co-${k}">${label}${opts.optional ? ' <span>(optional)</span>' : ''}</label><input class="input" id="co-${k}" data-co-field="${k}" value="${esc(CO.d[k])}" ${opts.type ? `type="${opts.type}"` : ''} ${opts.auto ? `autocomplete="${opts.auto}"` : ''} ${opts.optional ? '' : 'required aria-required="true"'} ${err ? `aria-invalid="true" aria-describedby="e-${k}"` : ''}><div class="msg" id="e-${k}">${esc(err || '')}</div>${opts.help ? `<div class="help">${opts.help}</div>` : ''}</div>`;
}
function checkout() {
  title = 'Checkout';
  const t = totals();
  if (!t.lines.length) return `<div class="wrap" style="padding:4rem 0"><div class="empty"><h2>Your cart is empty</h2><p class="muted">Add a few items to see the checkout.</p><div class="chips"><a class="chip" href="#/shop">Shop</a><a class="chip" href="#/account">Reorder usuals</a></div></div></div>`;
  const step = CO.step, zone = t.zone;
  const steps = ['Details', 'Delivery', 'Payment'];
  let body = '';
  if (step === 1) body = `<form data-co-form novalidate>
      <fieldset class="fieldset"><legend>Contact</legend><div class="fields">${field('email', 'Email', { full: true, type: 'email', auto: 'email', help: 'For your receipt and tracking link.' })}</div></fieldset>
      <fieldset class="fieldset"><legend>Delivery address</legend><div class="fields">
        <div class="field full"><label for="co-country">Country</label><select class="select" id="co-country" data-country style="width:100%">${COUNTRIES.map(([cc, n]) => `<option value="${cc}" ${cc === S.country ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${field('first', 'First name', { auto: 'given-name' })}${field('last', 'Last name', { auto: 'family-name' })}
        ${field('company', 'Company or club', { full: true, optional: true, auto: 'organization' })}
        ${field('addr', 'Street address', { full: true, auto: 'address-line1' })}
        ${field('suburb', 'Suburb', { optional: true, auto: 'address-line2' })}${field('city', 'Town / city', { auto: 'address-level2' })}
        ${field('post', 'Postcode', { auto: 'postal-code' })}${field('phone', 'Phone', { optional: true, type: 'tel', auto: 'tel', help: 'Couriers may call if they can’t find you.' })}
      </div></fieldset>
      <div class="co-actions"><a class="btn btn-ghost" href="#/cart">${I('left', 'icon-sm')} Back to cart</a><button class="btn btn-primary btn-lg">Continue to delivery ${I('arrow', 'icon-sm')}</button></div></form>`;
  else if (step === 2) body = `<div class="review"><div class="r"><span>Contact</span><span>${esc(CO.d.email)}</span><button class="link-btn" data-co-goto="1">Change</button></div><div class="r"><span>Ship to</span><span>${esc([CO.d.addr, CO.d.suburb, CO.d.city, CO.d.post].filter(Boolean).join(', '))}, ${esc(COUNTRIES.find(c => c[0] === S.country)[1])}</span><button class="link-btn" data-co-goto="1">Change</button></div></div>
    <fieldset class="fieldset"><legend>Delivery method</legend><div class="purchase-type">${t.Z.options.map(o => `<label class="radio-card"><input type="radio" name="ship" value="${o.id}" data-ship ${o.id === t.opt.id ? 'checked' : ''}><span class="rc-main"><strong>${esc(o.name)}</strong><small>${o.pickup ? '' : `Ships ${shipDay()} · `}${esc(o.eta)}</small></span><span class="rc-price">${freightTxt(t, o)}</span></label>`).join('')}</div>
    <p class="note" style="margin-top:.8rem">${I('truck')}<span>Freight is worked out on your order's packed weight, about ${kgTxt(t.kg)}.${t.back ? ' Backordered items ship as soon as they arrive.' : ''}</span></p>
    ${zone !== 'NZ' ? `<p class="note" style="margin-top:.8rem">${I('globe')}<span>NZ GST (${money(t.exGst)}) has been removed because this is an export. Your country may charge import duty or taxes on delivery.</span></p>` : ''}</fieldset>
    <div class="co-actions"><button class="btn btn-ghost" data-co-goto="1">${I('left', 'icon-sm')} Back</button><button class="btn btn-primary btn-lg" data-co-goto="3">Continue to payment ${I('arrow', 'icon-sm')}</button></div>`;
  else body = `<div class="review"><div class="r"><span>Ship to</span><span>${esc(CO.d.first + ' ' + CO.d.last)}, ${esc(CO.d.city)}, ${esc(COUNTRIES.find(c => c[0] === S.country)[1])}</span><button class="link-btn" data-co-goto="1">Change</button></div><div class="r"><span>Delivery</span><span>${esc(t.opt.name)} · ${esc(t.opt.eta)}</span><button class="link-btn" data-co-goto="2">Change</button></div></div>
    <fieldset class="fieldset"><legend>Payment</legend>
      <div class="pay-tabs" role="radiogroup" aria-label="Payment method">${[['card', 'Card', 'card'], ['wallet', 'Apple / Google Pay', 'wallet'], ['afterpay', 'Afterpay', 'split'], ['bank', 'Bank transfer', 'bank']].map(([k, l, ic]) => `<label><input type="radio" name="pay" value="${k}" data-pay ${CO.pay === k ? 'checked' : ''}>${I(ic)}${l}</label>`).join('')}</div>
      ${CO.pay === 'card' ? `<div class="stripe-box"><div class="fields"><div class="field full"><label for="cc">Card number</label><input class="input mono" id="cc" value="4242 4242 4242 4242" inputmode="numeric" autocomplete="off"></div><div class="field"><label for="ce">Expiry</label><input class="input mono" id="ce" value="12 / 29" autocomplete="off"></div><div class="field"><label for="cv">CVC</label><input class="input mono" id="cv" value="123" autocomplete="off"></div></div><div class="powered"><span>${I('lock', 'icon-sm')} Card fields would be a Stripe Payment Element (PCI-compliant, hosted by Stripe)</span><strong>stripe</strong></div></div>`
      : CO.pay === 'wallet' ? `<div class="stripe-box"><button class="wallet-btn" type="button" data-co-place>Pay with Apple Pay</button><p class="muted" style="font-size:.85rem;margin:.8rem 0 0">Apple Pay and Google Pay appear automatically on supported devices through Stripe.</p></div>`
      : CO.pay === 'afterpay' ? `<div class="stripe-box"><p style="margin:0 0 .4rem"><strong>4 interest-free payments of ${money(t.total / 4)}</strong></p><p class="muted" style="font-size:.85rem;margin:0">You'd be redirected to Afterpay to finish. Available on NZ and AU orders, through Stripe.</p></div>`
      : `<div class="stripe-box"><p style="margin:0 0 .4rem"><strong>Pay by bank transfer on invoice</strong></p><p class="muted" style="font-size:.85rem;margin:0">We email a GST tax invoice with our bank details and dispatch once payment clears, usually the next working day. Suits clubs, schools and trade accounts.</p></div>`}
    </fieldset>
    <p class="note">${I('info')}<span><strong>Prototype:</strong> nothing is charged and no payment or personal details are sent or stored. “Place order” simulates a successful payment.</span></p>
    <div class="co-actions" style="margin-top:1rem"><button class="btn btn-ghost" data-co-goto="2">${I('left', 'icon-sm')} Back</button><button class="btn btn-accent btn-lg" data-co-place ${CO.busy ? 'disabled' : ''}>${CO.busy ? '<span class="processing"><span class="spinner"></span> Processing…</span>' : `${I('lock', 'icon-sm')} Place order · ${money(t.total)}`}</button></div>`;
  return `<div class="co-header"><div class="wrap"><a class="logo" href="#/"><svg aria-hidden="true"><use href="#mark"/></svg><span class="logo-word"><span class="logo-name">Kauri <em>&amp;</em> Brass</span><span class="logo-sub">Turning Supply Co.</span></span></a><span class="secure">${I('lock', 'icon-sm')} Secure checkout</span></div></div>
  <div class="wrap"><ol class="steps">${steps.map((s, i) => `<li ${i + 1 === step ? 'aria-current="step"' : ''} class="${i + 1 < step ? 'done' : ''}">${s}</li>`).join('')}</ol>
    <div class="co-layout"><div>${body}</div>
      <div class="panel summary"><h2 style="font-size:1.2rem">Order summary</h2><div class="mini-lines">${t.lines.map(l => `<div class="mini-line"><span class="thumb">${artOf(l.p, l.v.label)}<b>${l.qty}</b></span><span>${esc(l.p.name)}<small>${l.p.variants.length > 1 ? esc(l.v.label) : ''}${l.tier ? ` · ${l.tier.off * 100}% bulk` : ''}${l.sub ? ' · restock' : ''}${l.back ? ` · ${l.back} on backorder` : ''}</small></span><span>${money(l.total)}</span></div>`).join('')}</div>
        ${summaryHtml(t, { cta: false, editable: false }).replace('<div class="panel summary"><h2 style="font-size:1.3rem">Order summary</h2>', '<div>')}
      </div></div></div>`;
}
function placeOrder() {
  if (CO.busy) return;
  CO.busy = true; render(true);
  setTimeout(() => {
    const t = totals();
    const id = 'KB-' + (10800 + Math.floor(Math.random() * 9000));
    S.orders.unshift({ id, date: new Date().toISOString().slice(0, 10), status: 'Processing', ship: t.opt.name, eta: t.opt.eta, lines: S.cart.map(l => [l.code, l.v, l.qty, l.sub || 0]), total: t.total, pay: CO.pay, zone: t.zone });
    S.cart = []; CO.busy = false; CO.step = 1;
    save('orders', 'cart');
    location.hash = '#/order/' + id;
    refreshCart();
  }, 1400);
}
function orderDone([id]) {
  const o = S.orders.find(x => x.id === id);
  title = 'Order confirmed';
  if (!o) return notFound();
  const pay = { card: 'Card (Stripe)', wallet: 'Apple / Google Pay', afterpay: 'Afterpay', bank: 'Bank transfer on invoice' }[o.pay];
  return `<div class="wrap"><div class="confirm">
    <div class="tick">${I('check')}</div>
    <p class="eyebrow">Order ${esc(o.id)} · prototype</p>
    <h1>Thanks, your order is confirmed</h1>
    <p class="muted" style="font-size:1.08rem;max-width:60ch">In the live store you'd now get an email receipt with a GST invoice, and a tracking link once the parcel is on its way. ${o.pay === 'bank' ? 'Bank details would be on the invoice.' : ''}</p>
    <ol class="timeline"><li class="done"><strong>Order placed</strong><span>${dateNZ(o.date)}</span></li><li><strong>Packed</strong><span>${o.pay === 'bank' ? 'When payment clears' : 'Next working day'}</span></li><li><strong>Dispatched</strong><span>${esc(o.ship)}</span></li><li><strong>Delivered</strong><span>${esc(o.eta)}</span></li></ol>
    <div class="panel"><h2 style="font-size:1.25rem">Items</h2><div class="mini-lines" style="max-height:none">${o.lines.map(([c, v, q, sub]) => { const p = P(c); return `<div class="mini-line"><span class="thumb">${artOf(p, v)}<b>${q}</b></span><span>${esc(p.name)}<small>${p.variants.length > 1 ? esc(v) : ''}${sub ? ` · restock every ${sub} wks` : ''}</small></span><span class="mono">${variantOf(p, v).sku}</span></div>`; }).join('')}</div>
      <dl style="display:grid;grid-template-columns:1fr auto;gap:.4rem;margin:1rem 0 0;border-top:1px solid var(--border);padding-top:1rem"><dt>Payment</dt><dd style="margin:0">${pay}</dd><dt><strong>Total</strong></dt><dd style="margin:0"><strong>${money(o.total)}</strong></dd></dl></div>
    <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin:1.5rem 0 2.5rem"><a class="btn btn-primary" href="#/account">${I('refresh', 'icon-sm')} View in My Workshop</a><a class="btn btn-outline" href="#/shop">Continue shopping</a></div>
    <h2 style="font-size:1.4rem">Behind the scenes in the live store</h2>
    <div class="integr">
      <div class="panel"><h3>${I('card')} Stripe</h3><p class="muted" style="margin:0">The payment is captured through Stripe Checkout or the Payment Element. A webhook confirms the order.</p></div>
      <div class="panel"><h3>${I('database')} Airtable</h3><p class="muted" style="margin:0">The webhook writes the order to an Orders table and decrements stock on the Products table. This uses your existing inventory base.</p></div>
      <div class="panel"><h3>${I('file')} Invoice</h3><p class="muted" style="margin:0">A GST tax invoice is generated automatically by Stripe Invoicing or Xero, replacing the manual Excel template.</p></div>
    </div>
  </div></div>`;
}

// ---------------------------------------------------------------- account / saved / quick order
function account() {
  title = 'My Workshop';
  const u = usuals(), orders = allOrders();
  const orderTotal = o => o.total ?? o.lines.reduce((a, [c, v, q]) => a + variantOf(P(c), v).price * q, 0);
  return `<div class="wrap">${crumbs([['My Workshop']])}
    <div class="page-head"><h1>My Workshop</h1><p>Your usuals, order history and saved items in one place. One tap puts a past order back in your cart.</p></div>
    <div class="acct-grid">
      <nav class="acct-nav" aria-label="Account sections"><div class="who"><strong>Kia ora, Demo Turner</strong>Demo account · ${plural(orders.length, 'order')}</div>
        <a href="#/account#usuals">${I('refresh')} Your usuals</a><a href="#/account#orders">${I('box')} Order history</a><a href="#/saved">${I('heart')} Saved items</a><a href="#/quick-order">${I('clipboard')} Quick order</a><a href="#/account#restock">${I('clock')} Restock reminders</a></nav>
      <div>
        <section class="acct-section" id="usuals"><h2>Your usuals <button class="btn btn-primary btn-sm" data-add-usuals="99">${I('plus', 'icon-sm')} Add all to cart</button></h2>
          <div class="usual-list">${u.map(e => { const p = P(e.code), v = variantOf(p, e.v); return `<div class="usual-line"><a class="thumb" href="#/p/${p.slug}" aria-hidden="true" tabindex="-1">${artOf(p, e.v)}</a><div><h3><a href="#/p/${p.slug}">${esc(p.name)}</a></h3><div class="meta">${p.variants.length > 1 ? esc(e.v) + ' · ' : ''}<span class="mono">${v.sku}</span> · ordered ${plural(e.times, 'time')}, last ${dateNZ(e.last)}</div></div><span class="price">${money(v.price)}</span><button class="btn btn-accent btn-sm" data-add="${p.code}" data-v="${esc(e.v)}" aria-label="Add ${esc(p.name)}">${I('plus', 'icon-sm')} Add</button></div>`; }).join('')}</div></section>
        <section class="acct-section" id="orders"><h2>Order history</h2>
          ${orders.map(o => `<div class="order"><div class="order-head"><div><small>Order</small><strong class="mono">${esc(o.id)}</strong></div><div><small>Placed</small>${dateNZ(o.date)}</div><div><small>Total</small>${money(orderTotal(o))}</div><div><small>Status</small><span class="pill ${o.status === 'Delivered' ? 'pill-green' : 'pill-amber'}">${esc(o.status)}</span></div><div class="acts"><button class="btn btn-primary btn-sm" data-reorder="${o.id}">${I('refresh', 'icon-sm')} Reorder all</button></div></div>
            <details class="order-body"><summary class="link-btn" style="padding:.6rem 0;display:inline-block;cursor:pointer">${plural(o.lines.reduce((a, l) => a + l[2], 0), 'item')} · ${esc(o.ship)}</summary>${o.lines.map(([c, v, q]) => { const p = P(c); return `<div class="mini-line"><span class="thumb">${artOf(p, v)}<b>${q}</b></span><span><a href="#/p/${p.slug}" style="color:var(--ink)">${esc(p.name)}</a><small>${p.variants.length > 1 ? esc(v) + ' · ' : ''}${variantOf(p, v).sku}</small></span><button class="btn btn-outline btn-sm" data-add="${c}" data-v="${esc(v)}" data-q="${q}">Buy again</button></div>`; }).join('')}</details></div>`).join('')}
        </section>
        <section class="acct-section" id="restock"><h2>Restock reminders</h2>
          <div class="panel"><p style="margin:0 0 .6rem">Choose <strong>“Restock every N weeks”</strong> on any consumable (CA glue, refills, abrasives, tubes) for 5% off and a reminder before you run out.</p><p class="muted" style="margin:0;font-size:.88rem">In the live store these would be managed here (skip, change interval or cancel), powered by Stripe subscriptions or simple email reminders.</p></div>
        </section>
      </div>
    </div></div>`;
}
function savedPage() {
  title = 'Saved items';
  const list = S.saved.map(P).filter(Boolean);
  return `<div class="wrap">${crumbs([['Saved items']])}<div class="page-head"><h1>Saved items</h1><p>Your shortlist, kept on this device.</p></div>
    ${list.length ? grid(list) : `<div class="empty"><h2>Nothing saved yet</h2><p class="muted">Tap the heart on any product to keep it here.</p><div class="chips"><a class="chip" href="#/shop">Browse the range</a></div></div>`}<div style="height:4rem"></div></div>`;
}
const QO = { rows: Array.from({ length: 5 }, () => ({ sku: '', qty: 1 })) };
const VAR_INDEX = PRODUCTS.flatMap(p => p.variants.map(v => ({ p, v })));
function resolveSku(s) {
  s = String(s).trim().toUpperCase(); if (!s) return null;
  if (!s.startsWith('KB-')) s = 'KB-' + s;
  return VAR_INDEX.find(x => x.v.sku === s) || (BY_CODE[s.slice(3)] && { p: BY_CODE[s.slice(3)], v: BY_CODE[s.slice(3)].variants[0] }) || null;
}
function qoRow(r, i) {
  const m = resolveSku(r.sku);
  return `<tr data-qo-row="${i}"><td><label class="sr-only" for="qo-s${i}">SKU ${i + 1}</label><input class="input mono" id="qo-s${i}" list="sku-list" placeholder="e.g. KB-GF-CAT-2OZ" value="${esc(r.sku)}" data-qo-sku="${i}" style="min-width:170px"></td><td>${qtyHtml(r.qty, 'sm', '', `data-qo-qty="${i}"`)}</td><td class="resolved ${r.sku && !m ? 'bad' : ''}" data-qo-res="${i}">${qoRes(r, m)}</td></tr>`;
}
const qoRes = (r, m) => m ? `${esc(m.p.name)}<small>${m.p.variants.length > 1 ? esc(m.v.label) + ' · ' : ''}${money(m.v.price)} each${{ low: ` · only ${m.v.qty} left`, back: ' · backorder', out: ' · sold out' }[avail(m.v)] || ''}</small>` : r.sku ? 'SKU not found' : '<span class="muted">—</span>';
function quickOrder() {
  title = 'Quick order';
  return `<div class="wrap">${crumbs([['Quick order']])}
    <div class="page-head"><h1>Quick order</h1><p>Know what you need? Type SKUs (start typing for suggestions) or paste a list from a spreadsheet or old invoice. Bulk pricing applies in the cart.</p></div>
    <div class="qo">
      <div class="panel"><h2 style="font-size:1.25rem">Enter SKUs</h2>
        <table class="qo-table"><thead><tr><th>SKU</th><th>Qty</th><th>Product</th></tr></thead><tbody id="qo-body">${QO.rows.map(qoRow).join('')}</tbody></table>
        <datalist id="sku-list">${VAR_INDEX.map(({ p, v }) => `<option value="${v.sku}">${esc(p.name)}${p.variants.length > 1 ? ' · ' + esc(v.label) : ''}</option>`).join('')}</datalist>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap;justify-content:space-between;margin-top:.6rem"><button class="btn btn-ghost" data-qo-addrow>${I('plus', 'icon-sm')} Add row</button><button class="btn btn-accent" data-qo-addall>${I('bag', 'icon-sm')} Add all to cart</button></div>
      </div>
      <div class="panel"><h2 style="font-size:1.25rem">Paste a list</h2><p class="muted" style="font-size:.88rem">One item per line: SKU, then quantity. Commas, tabs or spaces all work.</p>
        <label class="sr-only" for="qo-paste">Paste SKUs and quantities</label>
        <textarea class="input mono" id="qo-paste" rows="7" placeholder="KB-GF-CAT-2OZ, 2&#10;KB-TR-RC-BLA  5&#10;KB-AB-CR-P240	3"></textarea>
        <div style="display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.8rem"><button class="btn btn-primary" data-qo-paste>Add pasted items</button><button class="btn btn-ghost" data-qo-sample>Use sample list</button></div>
        <div id="qo-result" aria-live="polite" style="margin-top:.8rem;font-size:.88rem"></div>
        <p class="note" style="margin-top:1rem">${I('info')}<span>In the live store, SKUs match the Airtable inventory codes, and these lines could be pasted straight from your Excel order sheets.</span></p>
      </div>
    </div></div>`;
}

// ---------------------------------------------------------------- content pages
function shippingPage() {
  title = 'Shipping & delivery';
  const t = totals();
  // rate card: a row per weight band, a column per paid service, generated from SHIPPING so it can't drift from checkout
  const rates = z => {
    const Z = SHIPPING[z], paid = Z.options.filter(o => !o.pickup);
    return `<table class="rate-table"><thead><tr><th>Packed weight</th>${paid.map(o => `<th>${esc(o.name)}</th>`).join('')}</tr></thead><tbody>
      ${Z.bands.map(([max], i) => `<tr><td>${i ? `${kgTxt(Z.bands[i - 1][0])} – ${kgTxt(max)}` : `Up to ${kgTxt(max)}`}</td>${paid.map(o => `<td>${money(freight(Z, o, max))}</td>`).join('')}</tr>`).join('')}
      <tr><td>Each extra kg over ${kgTxt(Z.bands.at(-1)[0])}</td>${paid.map(o => `<td>+${money(o.perKg ?? Z.perKg)}</td>`).join('')}</tr></tbody></table>
      <ul>${Z.options.map(o => `<li><strong>${esc(o.name)}:</strong> ${esc(o.eta)}${o.pickup ? ', no freight charge' : ''}.</li>`).join('')}</ul>`;
  };
  return `<div class="wrap">${crumbs([['Shipping & delivery']])}
    <div class="page-head"><h1>Shipping & delivery</h1><p>${dispatchMsg()}. Every parcel is tracked, and freight is always charged by weight.</p></div>
    <div class="info-grid"><div class="prose">
      <h2 id="how" style="margin-top:0">How freight is worked out</h2>
      <p>We add up the shipping weight of everything in your cart (it's listed on each product), add about ${PACKING_G} g for the box and padding, and charge the band that total falls in. Your cart shows the weight and the freight before you check out.</p>
      <p>Big, light items such as display cases are listed at their courier (cubic) weight, so the freight you see is the freight you pay.</p>
      <h2 id="nz">New Zealand</h2>${rates('NZ')}
      <p>Orders ship the next working day, Monday to Friday. Rural addresses need the rural service. For workshop pickup, we'll text you when your order is ready.</p>
      <h2 id="au">Australia</h2>${rates('AU')}
      <h2 id="world">Rest of the world</h2>${rates('INT')}
      <h3 id="backorders">Backorders</h3><p>When an item is on backorder, its page shows when it's due. Order it with everything else and it ships as soon as it arrives. Items marked <strong>Sold out</strong> can't be ordered for now; <a href="#/help">ask us</a> when they're due back.</p>
      <h3>GST, duties and customs</h3><ul><li>Prices on the site include NZ GST (15%). For delivery outside New Zealand, GST is removed at checkout.</li><li>Import duties or taxes may be charged by the destination country and are the buyer's responsibility.</li></ul>
      <h3>Tracking</h3><p>You'll get a tracking link by email as soon as your parcel is dispatched.</p>
    </div>
    <aside class="panel" style="position:sticky;top:96px"><h2 style="font-size:1.25rem">Estimate shipping</h2><p class="muted" style="font-size:.88rem">${t.lines.length ? `Your cart: ${plural(t.count, 'item')}, packed weight about ${kgTxt(t.kg)}.` : 'Your cart is empty. Add items to see their freight.'}</p>
      <label class="sr-only" for="calc-country">Country</label><select class="select" id="calc-country" data-country style="width:100%;margin-bottom:1rem">${COUNTRIES.map(([cc, n]) => `<option value="${cc}" ${cc === S.country ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="purchase-type">${t.Z.options.map(o => `<div class="radio-card" style="cursor:default"><span class="rc-main"><strong>${esc(o.name)}</strong><small>${esc(o.eta)}</small></span><span class="rc-price">${t.lines.length ? freightTxt(t, o) : '—'}</span></div>`).join('')}</div>
    </aside></div></div>`;
}
function helpPage() {
  title = 'Help & contact';
  const faq = [
    ['Which bushings and drill bit do I need for a kit?', 'Every pen kit page has a “Complete the kit” box listing the exact bushings, drill bit and mandrel for that kit, and it can add them all at once. Bushings are also tagged with the kits they fit.'],
    ['Do I need a special lathe for pen turning?', 'Any lathe with a No. 2 Morse taper (MT2) headstock takes our standard mandrel. MT1 mandrels are available for smaller lathes.'],
    ['How does bulk pricing work?', 'Buy 5–9 of the same product and save 8%; buy 10 or more and save 15%. Variants count together, so 3 gold and 2 chrome Slimline kits gets the 5+ price. It applies automatically in the cart.'],
    ['Where do I find spare tubes, refills and instructions for a kit?', 'On the kit’s own page, under “Spares, refills & instructions”. Every part page also lists the kits it fits, so you can check from either side.'],
    ['How is shipping charged?', 'By weight. Each product lists its shipping weight, and your cart adds them up with the packaging and shows the freight before you check out. Orders ship the next working day.'],
    ['Can I order something that’s out of stock?', 'If it says Backorder, yes: the page shows when it’s due and it ships as soon as it arrives. If it says Sold out, it can’t be ordered right now. Ask us and we’ll tell you when it’s due back.'],
    ['Do you ship overseas?', 'Yes. We ship tracked to Australia and worldwide. NZ GST is removed at checkout for overseas orders; local duties may apply on arrival.'],
    ['Do you offer club, school or trade accounts?', 'Yes. Clubs and schools can pay by bank transfer on invoice, and larger orders can be quoted. Get in touch with your club or school details.'],
    ['Can I pick up my order?', 'Yes, from our Tauranga workshop by appointment, with no freight charge. Choose it at checkout.'],
    ['Do you sell lathes?', 'No. We focus on tools, parts and consumables, so our range stays deep where turners spend the most often.'],
  ];
  return `<div class="wrap">${crumbs([['Help & contact']])}
    <div class="page-head"><h1>Help & contact</h1><p>Real turners answer here. If you're stuck on a kit, send a photo and we'll help.</p></div>
    <div class="info-grid"><div>
      <section id="faq" class="faq"><h2 style="font-size:1.6rem">Frequently asked</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${esc(a)}</div></details>`).join('')}</section>
      <section id="returns" class="prose" style="margin-top:2.5rem"><h2>Faulty items &amp; returns</h2><ul><li>If something arrives faulty, damaged or isn't what you ordered, tell us and we'll replace or refund it, including the return freight.</li><li>We don't accept change-of-mind returns, so please check the fit before you order. Every kit page lists the bushings, drill and refill it takes, and we're happy to confirm by email.</li><li>Your rights under the Consumer Guarantees Act are not affected.</li></ul></section>
      <section class="panel" style="margin:2.5rem 0 4rem"><h2 style="font-size:1.4rem">Send us a message</h2>
        <form class="fields" data-fake="Thanks! In the live store this would reach the team inbox. (Prototype: nothing was sent.)">
          <div class="field"><label for="cf-n">Name</label><input class="input" id="cf-n" required autocomplete="name"></div>
          <div class="field"><label for="cf-e">Email</label><input class="input" id="cf-e" type="email" required autocomplete="email"></div>
          <div class="field full"><label for="cf-o">Order number <span>(optional)</span></label><input class="input mono" id="cf-o" placeholder="KB-10688"></div>
          <div class="field full"><label for="cf-m">How can we help?</label><textarea class="input" id="cf-m" required></textarea></div>
          <div class="full"><button class="btn btn-primary">Send message</button> <span class="muted" style="font-size:.82rem;margin-left:.6rem">We usually reply within one working day.</span></div>
        </form></section>
    </div>
    <aside class="contact-cards">
      <div class="panel"><span class="ic">${I('mail')}</span><div><strong>Email</strong><p>hello@kauriandbrass.co.nz</p></div></div>
      <div class="panel"><span class="ic">${I('phone')}</span><div><strong>Phone</strong><p>0800 000 000 (placeholder)<br>Mon–Fri 8:30am–5pm NZT</p></div></div>
      <div class="panel"><span class="ic">${I('pin')}</span><div><strong>Workshop pickup</strong><p>Tauranga, Bay of Plenty. By appointment, choose it at checkout.</p></div></div>
      <div class="panel"><span class="ic">${I('truck')}</span><div><strong>Track an order</strong><p>Use the link in your dispatch email, or see <a href="#/account">My Workshop</a>.</p></div></div>
    </aside></div></div>`;
}
function aboutPage() {
  title = 'About us';
  return `<div class="wrap">${crumbs([['About']])}
    <section class="about-hero">
      <div><p class="kicker">Our story</p><h1>Made for the people <em>at the lathe.</em></h1>
        <p class="pm-lede">Kauri &amp; Brass started with a simple frustration. In New Zealand, buying pen kits, bushings and consumables meant overseas shipping, US-dollar prices and a lot of guessing about what fits what.</p>
        <p class="muted">So we keep a focused range of tools, parts and consumables, priced in NZ dollars, tagged by fit and sent from Tauranga the next working day. The name puts New Zealand's best-known timber next to the brass tube at the heart of every pen kit.</p>
        <div class="hero-cta" style="margin-top:1.6rem"><a class="btn btn-primary" href="#/shop">Shop the range</a><a class="btn btn-outline" href="#/help">Get in touch</a></div></div>
      <img src="assets/img/workshop.webp" alt="A woodturning workshop with several people working at lathes" width="1600" height="1068">
    </section>
    <section class="values" aria-label="What we stand for">
      <div><span class="n">01</span><h3>Matched parts</h3><p>Every kit lists its tube size, refill and the exact bushings and drill it needs, so a first-timer gets it right first time.</p></div>
      <div><span class="n">02</span><h3>Kiwi timber, responsibly</h3><p>Our native blanks come from reclaimed, windfall or legally recovered timber, with the source listed on each product.</p></div>
      <div><span class="n">03</span><h3>Restock without the hassle</h3><p>Consumables are the backbone of a workshop. Usuals, one-tap reorders and bulk tiers keep your bench stocked.</p></div>
    </section>
    <section class="prose" id="credits" style="padding-bottom:var(--sec)"><h2 style="margin-top:0">Photo credits</h2><p class="muted">Lifestyle photography is openly licensed work from the wider turning community. Product illustrations are original placeholders for this prototype.</p>
      <table class="rate-table"><thead><tr><th>Photo</th><th>Credit</th><th>Licence</th></tr></thead><tbody>${Object.values(PHOTOS).map(([t, a, l, u]) => `<tr><td><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></td><td>${esc(a)}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table>
    </section></div>`;
}
function prototypePage() {
  title = 'About this prototype';
  const sw = [['Paper', '#f2ede4'], ['Paper 2', '#e9e2d5'], ['Ink', '#1b1611'], ['Night', '#16120e'], ['Brass', '#c08c31'], ['Brass ink', '#835a13'], ['Kawakawa', '#24473a'], ['Rimu', '#9a3a22']];
  return `<div class="wrap">${crumbs([['About this prototype']])}
    <div class="page-head"><p class="eyebrow">Proposal · ${new Date().getFullYear()}</p><h1>About this prototype</h1><p>A clickable, front-end-only proposal for a New Zealand woodturning tools, parts and consumables store. It shows brand, catalogue structure and the buying experience. It is not a working shop.</p></div>
    <div class="info-grid"><div class="prose">
      <h2>What's real and what's simulated</h2>
      <ul><li><strong>Real:</strong> navigation, search with suggestions, faceted filtering, product pages with linked parts, spares and instructions, cart with tier pricing, weight-based freight, GST, stock limits and backorders, reorder, quick order by SKU, responsive layouts.</li>
        <li><strong>Simulated:</strong> the catalogue (${PRODUCTS.length} sample products modelled on typical supplier ranges), prices, weights, freight rates, the sample stock file, the demo account and order history, payment, and email.</li>
        <li><strong>Not collected:</strong> checkout fields are pre-filled with dummy data and never sent. Cart, saved items and prototype orders live only in this browser's local storage.</li></ul>
      <h2>Brand system</h2>
      <p><strong>Kauri &amp; Brass, Turning Supply Co.</strong> Kauri is New Zealand's best-known timber; brass is the tube inside every pen kit. The mark is a turned spindle (bead, cove, flare) in brass on a walnut disc with growth rings.</p>
      <div class="swatch-row">${sw.map(([n, c]) => `<div><i style="background:${c}"></i><strong style="font-size:.85rem">${n}</strong><small>${c}</small></div>`).join('')}</div>
      <p style="margin-top:1rem"><span style="font-family:var(--font-display);font-size:1.6rem;font-weight:600">Besley</span>, a Clarendon-style slab with the feel of an old hardware catalogue, for display · <span style="font-weight:600">Archivo</span> for interface, with a condensed cut for labels · <span class="mono">IBM Plex Mono</span> for SKUs. Hairline rules and a steel-rule tick pattern carry the workshop theme; brass is kept for the moments that matter, like Add to cart.</p>
      <h2>Designed for repeat buyers</h2>
      <ul><li><strong>Your usuals</strong> on the homepage and in My Workshop, built from order history, with one-tap add.</li><li><strong>Reorder all</strong> on any past order.</li><li><strong>Quick order</strong> by SKU, or by pasting a list from a spreadsheet.</li><li><strong>Automatic bulk tiers</strong> (5+ save 8%, 10+ save 15%), mixing variants.</li><li><strong>Restock reminders</strong> on consumables with 5% off.</li><li><strong>Complete the kit</strong> on pen kits, adding the matching bushings, drill and mandrel.</li><li><strong>Spares, refills &amp; instructions</strong> on every kit, and <strong>Fits these kits</strong> on every part, from the same links.</li><li><strong>List view</strong> in the catalogue for fast multi-item ordering.</li></ul>
      <h2>Path to a live store</h2>
      <p>The tables, links and Stripe / Xero integrations are drawn in the <a href="#/data-model">interactive data model</a>.</p>
      <table class="rate-table"><thead><tr><th>Area</th><th>Proposed</th><th>Notes</th></tr></thead><tbody>
        <tr><td>Catalogue</td><td>Airtable (existing)</td><td>The product data here mirrors a flat Airtable table (SKU, name, variants, price, weight). Bushings, drills, spares and instruction PDFs are linked-record fields, so each link shows on both products.</td></tr>
        <tr><td>Stock</td><td>One file: <span class="mono">assets/stock.csv</span></td><td>Columns sku, qty, backorder, eta. Either upload a fresh export from Airtable or Excel each day, or let the scheduled GitHub Action pull it from Airtable (read-only token) and redeploy. No server needed.</td></tr>
        <tr><td>Payments</td><td>Stripe (existing)</td><td>Stripe Checkout or the Payment Element: cards, Apple Pay, Google Pay and Afterpay. Card data never touches the site.</td></tr>
        <tr><td>Orders</td><td>Stripe webhook → Airtable</td><td>Writes orders and decrements stock automatically.</td></tr>
        <tr><td>Invoices</td><td>Stripe Invoicing or Xero</td><td>Replaces the Excel templates with automatic GST tax invoices. Also covers the bank-transfer option.</td></tr>
        <tr><td>Shipping</td><td>Weight bands + a label tool</td><td>Freight is calculated from the packed weight using the courier's weight bands. The rates here are placeholders until the courier account rates are in.</td></tr>
        <tr><td>Hosting</td><td>Static host + serverless</td><td>This prototype already runs on GitHub Pages. Alternatively, the design could be applied to a hosted platform such as Shopify if the owner prefers a ready-made admin.</td></tr>
      </tbody></table>
      <h2>Known limitations</h2>
      <ul><li>The supplier catalogue could not be inspected directly while this was built, so product names, ranges and prices are representative, not actual stock.</li><li>Product images are generated illustrations. Real product photography would replace them.</li><li>No back end: accounts, emails and payments are simulated.</li><li>Stock is a snapshot from the last update of the stock file. The site won't let anyone order more than that snapshot, but two people could still buy the last one between updates. The live store should re-check stock when Stripe confirms the payment.</li></ul>
    </div>
    <aside class="panel" style="position:sticky;top:96px"><h2 style="font-size:1.2rem">Try the key flows</h2><ol style="padding-left:1.2rem;margin:0;display:grid;gap:.5rem;font-size:.92rem"><li><a href="#/shop/pen-kits?Mechanism=Bolt%20action">Filter pen kits</a> by mechanism and plating</li><li>Open the <a href="#/p/slimline-twist-pen-kit">Slimline kit</a> and use “Complete the kit”</li><li>Search for <a href="#/search?q=ca%20glue">“ca glue”</a> or a SKU</li><li><a href="#/account">Reorder</a> a past order</li><li>Paste a list into <a href="#/quick-order">Quick order</a></li><li>Change the delivery country in the <a href="#/cart">cart</a></li><li>Run through <a href="#/checkout">checkout</a></li><li>Explore the <a href="#/data-model">data model</a> behind the live store</li></ol></aside>
    </div></div>`;
}
// The diagram module only loads on this route.
function dataModelPage(m, q) {
  title = 'Data model';
  requestAnimationFrame(() => { const el = $('#er-root'); if (el) import('./er.js').then(er => el.isConnected && er.mount(el, q.get('t'))); });
  return `<div class="wrap">${crumbs([['About this prototype', '#/prototype'], ['Data model']])}
    <div class="page-head"><p class="eyebrow">Proposal · live store</p><h1>Data model</h1><p>How the live store's data fits together: the Airtable tables, and the Stripe, Xero and website objects they sync with. Select a table to trace its links, or follow a link field to the table it points to.</p></div></div>
  <div id="er-root"><p class="wrap muted">Loading the diagram…</p></div>`;
}
function notFound() {
  title = 'Not found';
  return `<div class="wrap" style="padding:4rem 0"><div class="empty"><h1 style="font-size:2rem">We couldn't find that page</h1><p class="muted">It may have moved. Try searching, or start from a category.</p><div class="chips">${CATEGORIES.slice(0, 6).map(c => `<a class="chip" href="#/shop/${c.id}">${esc(c.name)}</a>`).join('')}</div></div></div>`;
}

// ---------------------------------------------------------------- chrome: nav, sheets, search suggest
function buildChrome() {
  const starter = P('PK-START');
  $('#nav').innerHTML = `<li class="has-mega"><a class="top" href="#/shop" aria-haspopup="true">Shop ${I('down', 'icon-sm')}</a><div class="mega"><div class="wrap mega-grid">
      ${DEPTS.map(([d, ids]) => `<div class="mega-col"><p class="kicker">${d}</p><ul>${ids.map(id => { const c = catOf(id); return `<li><a href="#/shop/${id}"><span class="m-art">${art(c.art, 'm' + id)}</span><span><strong>${esc(c.name)}</strong><small>${catCount(id)} products</small></span></a></li>`; }).join('')}</ul></div>`).join('')}
      <a class="mega-promo" href="#/p/${starter.slug}"><img src="assets/img/turning-shavings.webp" alt="" loading="lazy"><span><span class="kicker">New to turning</span><strong>${esc(starter.name)}</strong>Everything except the lathe · ${money(starter.price)}</span></a>
    </div></div></li>
    <li><a class="top" href="#/shop/pen-kits">Pen kits</a></li>
    <li><a class="top" href="#/shop/blanks">Blanks</a></li>
    <li><a class="top" href="#/#start">Start here</a></li>
    <li><a class="top" href="#/account">Reorder</a></li>`;
  $('#foot-cats').innerHTML = CATEGORIES.map(c => `<li><a href="#/shop/${c.id}">${esc(c.name)}</a></li>`).join('');
  $('#menu-sheet').innerHTML = `<div class="sheet-head"><a class="logo" href="#/"><svg aria-hidden="true" style="width:34px;height:34px"><use href="#mark"/></svg><span class="logo-name" style="font-size:1.15rem">Kauri <em>&amp;</em> Brass</span></a><button class="icon-btn" data-close aria-label="Close menu">${I('x')}</button></div>
    <div class="sheet-body">
      <div class="ms-tiles"><a href="#/account">${I('refresh')}Reorder</a><a href="#/quick-order">${I('clipboard')}Quick order</a><a href="#/saved">${I('heart')}Saved items</a><a href="#/account#orders">${I('user')}My workshop</a></div>
      <a class="ms-start" href="#/#start"><span><strong>New to turning? Start here</strong><small>The starter set: everything except the lathe</small></span>${I('arrow')}</a>
      ${DEPTS.map(([d, ids]) => `<div class="ms-dept"><p class="kicker">${d}</p><ul>${ids.map(id => `<li><a href="#/shop/${id}">${esc(catOf(id).name)}<small>${catCount(id)}</small></a></li>`).join('')}</ul></div>`).join('')}
      <ul class="plain"><li><a href="#/shop">${I('layers')} Shop everything</a></li><li><a href="#/shipping">${I('truck')} Shipping &amp; delivery</a></li><li><a href="#/help">${I('phone')} Help &amp; contact</a></li><li><a href="#/about">${I('pin')} About us</a></li><li><a href="#/prototype">${I('info')} About this prototype</a></li><li><a href="#/data-model">${I('database')} Data model</a></li></ul>
    </div>`;
  $('#cur').innerHTML = Object.keys(CURRENCIES).map(c => `<option ${c === S.cur ? 'selected' : ''}>${c}</option>`).join('');
}
function toggleSearch(on = !document.body.classList.contains('search-open')) {
  document.body.classList.toggle('search-open', on);
  $('[data-search-toggle]').setAttribute('aria-expanded', on);
  if (on) qIn.focus();
}
let filtersOpen = false, lastFocus = null;
function openSheet(which) {
  lastFocus = document.activeElement;
  const el = which === 'menu' ? $('#menu-sheet') : which === 'cart' ? $('#cart-drawer') : $('.facets');
  if (!el) return;
  if (which === 'cart') renderDrawer();
  if (which === 'filters') { filtersOpen = true; el.classList.add('sheet'); }
  const bd = $('.sheet-backdrop'); bd.hidden = false; el.hidden = false;
  requestAnimationFrame(() => { bd.classList.add('open'); el.classList.add('open'); });
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('[data-close]', el)?.focus(), 50);
}
function closeSheets() {
  filtersOpen = false;
  $('.facets')?.classList.remove('sheet');
  const bd = $('.sheet-backdrop');
  [$('#menu-sheet'), $('#cart-drawer')].forEach(el => el.classList.remove('open'));
  bd.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { if (!bd.classList.contains('open')) { bd.hidden = true; $('#menu-sheet').hidden = true; $('#cart-drawer').hidden = true; } }, 280);
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  lastFocus = null;
}
const sug = $('#suggest'), qIn = $('#q');
let sugIdx = -1, sugT;
function hideSuggest() { sug.hidden = true; qIn.setAttribute('aria-expanded', 'false'); sugIdx = -1; }
function showSuggest() {
  const q = qIn.value.trim();
  if (q.length < 2) return hideSuggest();
  const res = search(q).slice(0, 6), cats = CATEGORIES.filter(c => norm(c.name + ' ' + Object.values(c.subs).join(' ')).includes(norm(q))).slice(0, 3);
  const hl = s => { const i = norm(s).indexOf(norm(q.split(/\s+/)[0])); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.split(/\s+/)[0].length)) + '</mark>' + esc(s.slice(i + q.split(/\s+/)[0].length)); };
  sug.innerHTML = (res.length ? `<h4>Products</h4>${res.map(({ p }, i) => `<a role="option" id="sg${i}" href="#/p/${p.slug}"><span class="thumb">${artOf(p)}</span><span><span class="s-name">${hl(p.name)}</span><br><span class="s-meta mono">${p.sku}</span></span><span class="s-price">${money(minPrice(p))}</span></a>`).join('')}` : `<h4>No products match “${esc(q)}”</h4>`)
    + (cats.length ? `<h4>Categories</h4>${cats.map(c => `<a role="option" href="#/shop/${c.id}">${I('layers', 'icon-sm')} ${esc(c.name)}</a>`).join('')}` : '')
    + `<a role="option" class="all" href="${href('/search', { q })}">See all results for “${esc(q)}” ${I('arrow', 'icon-sm')}</a>`;
  sug.hidden = false; qIn.setAttribute('aria-expanded', 'true'); sugIdx = -1;
}
qIn.addEventListener('input', () => { clearTimeout(sugT); sugT = setTimeout(showSuggest, 110); });
qIn.addEventListener('focus', () => qIn.value.trim().length > 1 && showSuggest());
qIn.addEventListener('keydown', e => {
  const opts = $$('[role=option]', sug);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (sug.hidden) showSuggest();
    e.preventDefault(); sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', i === sugIdx));
    qIn.setAttribute('aria-activedescendant', opts[sugIdx]?.id || '');
  } else if (e.key === 'Enter' && sugIdx >= 0 && opts[sugIdx]) { e.preventDefault(); location.hash = opts[sugIdx].getAttribute('href'); qIn.blur(); }
  else if (e.key === 'Escape') hideSuggest();
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) hideSuggest(); });
$('#search-form').addEventListener('submit', e => { e.preventDefault(); const q = qIn.value.trim(); if (q) { location.hash = href('/search', { q }); qIn.blur(); hideSuggest(); } });
// after clicking a nav link the pointer is still over the menu; hide the mega panel until the pointer leaves
const hdr = $('.site-header');
$('#nav').addEventListener('click', e => e.target.closest('a') && (hdr.classList.add('suppress'), document.activeElement?.blur()));
$('#nav').addEventListener('mouseleave', () => hdr.classList.remove('suppress'));
$('#nav').addEventListener('focusin', () => hdr.classList.remove('suppress'));

// ---------------------------------------------------------------- delegated events
document.addEventListener('click', e => {
  const t = e.target.closest('button, a, [data-close]');
  if (!t) return;
  const d = t.dataset;
  if (t.classList.contains('sheet-backdrop') || d.close !== undefined) { e.preventDefault(); closeSheets(); return; }
  if (d.open) { e.preventDefault(); if (d.open !== 'cart' || $('#cart-drawer').hidden) { closeSheets(); openSheet(d.open); } return; }
  if (d.add) { e.preventDefault(); addToCart(d.add, d.v, +d.q || 1); return; }
  if (d.addSet) { addMany(d.addSet.split(',').map(c => [c]), n => `Added ${plural(n, 'item')} to your cart`); return; }
  if (d.searchToggle !== undefined) { toggleSearch(); return; }
  if (d.save) { e.preventDefault(); toggleSave(d.save); if (pdp && route.path.startsWith('/p/')) updatePdp(); return; }
  if (d.step) {
    const inp = t.parentElement.querySelector('input'); inp.value = Math.max(1, Math.min(999, (+inp.value || 1) + +d.step));
    inp.dispatchEvent(new Event('change', { bubbles: true })); return;
  }
  if (d.remove) { setQty(+d.remove, 0); return; }
  if (d.later) { const l = S.cart[+d.later]; if (!S.saved.includes(l.code)) S.saved.unshift(l.code); save('saved'); setQty(+d.later, 0); return; }
  if (d.var && pdp) { pdp.v = d.var; updatePdp(`[data-var="${CSS.escape(d.var)}"]`); return; }
  if (d.thumb && pdp) { pdp.view = +d.thumb; updatePdp(`[data-thumb="${d.thumb}"]`); return; }
  if (d.pdpAdd !== undefined && pdp) { addToCart(pdp.p.code, pdp.v, pdp.qty, pdp.sub ? pdp.weeks : 0); return; }
  if (d.kitAdd !== undefined && pdp) {
    addMany([[pdp.p.code, pdp.v, pdp.qty, pdp.sub ? pdp.weeks : 0], ...$$('[data-need]:checked').map(c => [c.dataset.need])], n => `Added ${plural(n, 'item')} to your cart`);
    updatePdp(); return;
  }
  if (d.rowAdd) { const r = t.closest('[data-row]'); addToCart(d.rowAdd, $('[data-row-var]', r)?.value, +$('input[type=number]', r).value || 1); return; }
  if (d.reorder) {
    const o = allOrders().find(x => x.id === d.reorder);
    addMany(o.lines.map(([c, v, q]) => [c, v, q]), n => `Added ${plural(n, 'line')} from ${esc(o.id)}, at today's prices`); return;
  }
  if (d.addUsuals) { addMany(usuals().slice(0, +d.addUsuals).map(x => [x.code, x.v]), n => `Added ${plural(n, 'usual')} to your cart`); return; }
  if (d.coGoto) { e.preventDefault(); if (+d.coGoto === 3 && $('[data-ship]:checked')) { S.ship = $('[data-ship]:checked').value; save('ship'); } CO.step = +d.coGoto; render(true); window.scrollTo(0, 0); return; }
  if (d.coPlace !== undefined) { e.preventDefault(); placeOrder(); return; }
  if (d.fakePay !== undefined) { toast('<div><strong>Wallet payments are illustrative</strong><br><span style="color:#d8ccba">Use Secure checkout to walk through the flow.</span></div>'); return; }
  if (d.qoAddrow !== undefined) { QO.rows.push({ sku: '', qty: 1 }); $('#qo-body').insertAdjacentHTML('beforeend', qoRow(QO.rows.at(-1), QO.rows.length - 1)); $(`#qo-s${QO.rows.length - 1}`).focus(); return; }
  if (d.qoAddall !== undefined) {
    const ok = QO.rows.map(r => [resolveSku(r.sku), r.qty]).filter(([m]) => m);
    if (!ok.length) { toast('<div><strong>Enter at least one valid SKU</strong></div>'); return; }
    if (addMany(ok.map(([m, q]) => [m.p.code, m.v.label, q]), n => `Added ${plural(n, 'line')} to your cart`)) { QO.rows = Array.from({ length: 5 }, () => ({ sku: '', qty: 1 })); render(true); }
    return;
  }
  if (d.qoSample !== undefined) { $('#qo-paste').value = 'KB-GF-CAT-2OZ, 2\nKB-TR-RC-BLA 5\nKB-AB-CR-P240\t3\nKB-TR-T7-10PAC, 2\nKB-XX-NOPE 1'; return; }
  if (d.qoPaste !== undefined) {
    const lines = $('#qo-paste').value.split(/\n/).map(s => s.trim()).filter(Boolean);
    const added = [], bad = [], out = [];
    lines.forEach(l => {
      const [sku, q] = l.split(/[\s,;]+/), m = resolveSku(sku), want = +q || 1;
      if (!m) return bad.push(sku);
      const got = addToCart(m.p.code, m.v.label, want, 0, true), name = m.p.name + (m.p.variants.length > 1 ? ' (' + m.v.label + ')' : '');
      if (got) added.push(`${got} × ${name}`);
      if (got < want) out.push(got ? `${name}: only ${got} available` : `${name}: sold out`);
    });
    $('#qo-result').innerHTML = (added.length ? `<p style="color:var(--kawakawa);margin:0 0 .4rem"><strong>${I('check', 'icon-sm')} Added ${plural(added.length, 'line')}:</strong> ${added.map(esc).join(', ')}</p>` : '') + (out.length ? `<p style="color:var(--amber);margin:0 0 .4rem">Not available: ${out.map(esc).join(', ')}</p>` : '') + (bad.length ? `<p style="color:var(--rimu);margin:0">Not found: ${bad.map(esc).join(', ')}</p>` : '');
    if (added.length) toast(`<div><strong>Added ${plural(added.length, 'line')} to your cart</strong></div><div class="t-acts"><button class="btn btn-accent" data-open="cart">View cart</button></div>`);
    return;
  }
});
$('.sheet-backdrop').addEventListener('click', closeSheets);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.sheet-backdrop').hidden) closeSheets(); });

document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.facet) {
    const cur = (route.q.get(d.facet) || '').split('|').filter(Boolean);
    const next = t.checked ? [...cur, t.value] : cur.filter(x => x !== t.value);
    location.hash = withQ({ [d.facet]: next.join('|') || null, n: null }); return;
  }
  if (d.stock !== undefined) { location.hash = withQ({ stock: t.checked ? 'in' : null, n: null }); return; }
  if (d.sort !== undefined) { location.hash = withQ({ sort: t.value === 'featured' ? null : t.value }); return; }
  if (t.id === 'cur') { S.cur = t.value; save('cur'); buildChrome(); render(true); if (pdp) updatePdp(); refreshCart(); return; }
  if (d.country !== undefined) { S.country = t.value; S.ship = null; save('country', 'ship'); render(true); refreshCart(); return; }
  if (d.ship !== undefined) { S.ship = t.value; save('ship'); render(true); return; }
  if (d.pay !== undefined) { CO.pay = t.value; render(true); $(`[data-pay][value="${t.value}"]`)?.focus(); return; }
  if (d.lineQty !== undefined) { setQty(+d.lineQty, +t.value); return; }
  if (d.pdpQty !== undefined && pdp) { const st = document.activeElement?.dataset?.step; pdp.qty = Math.max(1, Math.min(maxQty(variantOf(pdp.p, pdp.v)), +t.value || 1)); updatePdp(st ? `.buy [data-step="${st}"]` : '#pdp-qty'); return; }
  if (d.ptype !== undefined && pdp) { pdp.sub = +t.value; updatePdp(`[data-ptype][value="${t.value}"]`); return; }
  if (d.weeks !== undefined && pdp) { pdp.weeks = +t.value; updatePdp('[data-weeks]'); return; }
  if (d.qoQty !== undefined) { QO.rows[+d.qoQty].qty = Math.max(1, +t.value || 1); return; }
});
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.coField) { CO.d[d.coField] = t.value; if (CO.errors[d.coField]) { delete CO.errors[d.coField]; t.closest('.field').classList.remove('err'); t.removeAttribute('aria-invalid'); } return; }
  if (d.qoSku !== undefined) { const r = QO.rows[+d.qoSku]; r.sku = t.value; const m = resolveSku(r.sku), cell = $(`[data-qo-res="${d.qoSku}"]`); cell.innerHTML = qoRes(r, m); cell.classList.toggle('bad', !!r.sku && !m); }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (f.dataset.fake) { e.preventDefault(); f.outerHTML = `<p class="note" role="status">${I('check')}<span>${esc(f.dataset.fake)}</span></p>`; return; }
  if (f.dataset.coForm !== undefined) {
    e.preventDefault();
    CO.errors = {};
    const req = { email: 'Enter an email address for your receipt', first: 'Enter a first name', last: 'Enter a last name', addr: 'Enter a street address', city: 'Enter a town or city', post: 'Enter a postcode' };
    for (const [k, msg] of Object.entries(req)) if (!String(CO.d[k]).trim()) CO.errors[k] = msg;
    if (CO.d.email && !/^\S+@\S+\.\S+$/.test(CO.d.email)) CO.errors.email = 'That email doesn’t look right. Check for typos.';
    if (Object.keys(CO.errors).length) { render(true); $(`#co-${Object.keys(CO.errors)[0]}`)?.focus(); return; }
    CO.step = 2; render(true); window.scrollTo(0, 0);
  }
});

// ---------------------------------------------------------------- boot
// Stock first, so nothing renders as orderable that isn't. If the file can't load, the catalogue stays usable.
try {
  const r = await fetch('assets/stock.csv', { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const { unknown, missing } = applyStock(await r.text());
  if (unknown.length || missing.length) console.warn('stock.csv: unknown SKUs', unknown, '· missing (treated as sold out)', missing);
} catch (e) { console.warn('Stock file not loaded, showing everything as available:', e.message); }
buildChrome();
fitCart();
refreshCart();
render();
