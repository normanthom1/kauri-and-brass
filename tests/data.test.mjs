// Run: node tests/data.test.mjs — catalogue integrity checks (SKU uniqueness is also enforced at import).
import assert from 'node:assert/strict';
import { PRODUCTS, BY_CODE, CATEGORIES, DEMO_ORDERS, PHOTOS } from '../assets/js/data.js';
import { art } from '../assets/js/art.js';

for (const p of PRODUCTS) {
  const c = CATEGORIES.find(c => c.id === p.cat);
  assert.ok(c, `${p.code}: unknown category ${p.cat}`);
  assert.ok(c.subs[p.sub], `${p.code}: unknown sub ${p.sub}`);
  for (const n of p.needs || []) assert.ok(BY_CODE[n], `${p.code}: needs unknown ${n}`);
  for (const v of p.variants) assert.ok(v.price > 0, `${p.code}: bad price ${v.label}`);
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
console.log(`ok: ${PRODUCTS.length} products, ${PRODUCTS.reduce((a, p) => a + p.variants.length, 0)} SKUs`);
