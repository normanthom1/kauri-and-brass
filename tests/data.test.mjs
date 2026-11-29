// Run: node tests/data.test.mjs — catalogue, stock file and freight checks (SKU uniqueness is also enforced at import).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRODUCTS, BY_CODE, BY_SKU, CATEGORIES, DEMO_ORDERS, PHOTOS, SHIPPING, freight, parseCsv, applyStock, avail } from '../assets/js/data.js';
import { art } from '../assets/js/art.js';

for (const p of PRODUCTS) {
  const c = CATEGORIES.find(c => c.id === p.cat);
  assert.ok(c, `${p.code}: unknown category ${p.cat}`);
  assert.ok(c.subs[p.sub], `${p.code}: unknown sub ${p.sub}`);
  for (const n of [...p.needs || [], ...p.spares || []]) assert.ok(BY_CODE[n] && n !== p.code, `${p.code}: links unknown ${n}`);
  for (const v of p.variants) {
    assert.ok(v.price > 0, `${p.code}: bad price ${v.label}`);
    assert.ok(Number.isInteger(v.g) && v.g > 0, `${p.code}: bad weight ${v.label}`);
  }
  const svg = art({ ...p.a }, p.code);
  assert.match(svg, /^<svg[\s\S]*<\/svg>$/, `${p.code}: art did not render`);
  assert.ok(!/NaN|undefined/.test(svg), `${p.code}: art contains NaN/undefined`);
  assert.ok(PHOTOS[c.img], `${c.id}: missing photo credit`);
}
for (const c of CATEGORIES) for (const s of Object.keys(c.subs)) assert.ok(PRODUCTS.some(p => p.cat === c.id && p.sub === s), `empty sub ${c.id}/${s}`);
for (const o of DEMO_ORDERS) for (const [code, v] of o.lines) {
  assert.ok(BY_CODE[code], `${o.id}: unknown ${code}`);
  assert.ok(BY_CODE[code].variants.some(x => x.label === v), `${o.id}: ${code} has no variant ${v}`);
}

// freight scales with weight and is never free (except pickup)
for (const Z of Object.values(SHIPPING)) for (const o of Z.options.filter(o => !o.pickup)) {
  let prev = 0;
  for (const kg of [.1, .5, .6, 2, 4.9, 10, 25]) { const f = freight(Z, o, kg); assert.ok(f > 0 && f >= prev, `${o.id}: ${kg}kg = ${f}`); prev = f; }
}
assert.equal(freight(SHIPPING.NZ, SHIPPING.NZ.options[0], 12.2), 27.6); // 10kg band 21.90 + 3 extra kg × 1.90

// CSV parser: quotes, escaped quotes, CRLF, BOM, header aliases
assert.deepEqual(parseCsv('a,b\r\n"x, y","say ""hi"""\n\n'), [['a', 'b'], ['x, y', 'say "hi"']]);
assert.throws(() => applyStock('name,price\n'), /sku/);

// the stock file covers every SKU exactly, with sane values
const res = applyStock(readFileSync(new URL('../assets/stock.csv', import.meta.url), 'utf8'));
assert.deepEqual(res.unknown, [], 'stock.csv has SKUs not in the catalogue');
assert.deepEqual(res.missing, [], 'catalogue SKUs missing from stock.csv (they would show as sold out)');
for (const v of Object.values(BY_SKU)) assert.ok(Number.isInteger(v.qty) && v.qty >= 0, `${v.sku}: bad qty`);
assert.equal(avail(BY_SKU['KB-BL-HYB']), 'out');
assert.equal(avail(BY_SKU['KB-TL-DB-145']), 'back');
applyStock('﻿SKU,Stock,Back order,Due\nkb-bl-hyb,3,Yes,soon\n');
assert.equal(BY_SKU['KB-BL-HYB'].qty, 3);
assert.equal(avail(BY_SKU['KB-TL-DB-145']), 'out'); // missing row = not available

console.log(`ok: ${PRODUCTS.length} products, ${Object.keys(BY_SKU).length} SKUs, stock file complete`);
