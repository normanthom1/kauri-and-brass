// Pulls stock levels from Airtable into assets/stock.csv. The deploy workflow runs it on each deploy once the
// AIRTABLE_BASE variable and AIRTABLE_TOKEN secret are set; npm test then checks every SKU before the site goes live.
// Token: an Airtable personal access token with only data.records:read, on only this base.
import { writeFileSync } from 'node:fs';

const { AIRTABLE_TOKEN, AIRTABLE_BASE } = process.env, AIRTABLE_TABLE = process.env.AIRTABLE_TABLE || 'SKUs';
// Field names from docs/data-model.md (SKUs table): change to match the base
const FIELDS = { sku: 'SKU', qty: 'On hand', back: 'Backorder', eta: 'ETA' }, ACTIVE = 'Active';
if (!AIRTABLE_TOKEN || !AIRTABLE_BASE) throw new Error('Set AIRTABLE_TOKEN and AIRTABLE_BASE');

const rows = [];
let offset;
do {
  const u = new URL(`https://api.airtable.com/v0/${AIRTABLE_BASE}/${encodeURIComponent(AIRTABLE_TABLE)}`);
  Object.values(FIELDS).forEach(f => u.searchParams.append('fields[]', f));
  u.searchParams.set('filterByFormula', `{${ACTIVE}}`); // inactive SKUs aren't on the site, so they'd fail the deploy check
  if (offset) u.searchParams.set('offset', offset);
  const r = await fetch(u, { headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` } });
  if (!r.ok) throw new Error(`Airtable ${r.status}: ${await r.text()}`);
  const j = await r.json();
  rows.push(...j.records.map(x => x.fields).filter(f => f[FIELDS.sku]));
  offset = j.offset;
} while (offset);
// An empty pull would mark the whole range sold out: fail instead, so the last good stock stays live.
if (!rows.length) throw new Error('Airtable returned no stock rows');

const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const yes = v => v === true || /^(y|yes|true|1)$/i.test(String(v ?? '')); // checkbox or Yes/No single select
const csv = ['sku,qty,backorder,eta', ...rows.map(f => [f[FIELDS.sku], f[FIELDS.qty] ?? 0, yes(f[FIELDS.back]) ? 'yes' : 'no', f[FIELDS.eta]].map(cell).join(','))];
writeFileSync('assets/stock.csv', csv.join('\n') + '\n');
console.log(`stock.csv: ${rows.length} rows from Airtable`);
