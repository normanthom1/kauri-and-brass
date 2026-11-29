// Generated SVG product illustrations. Deterministic per product so the catalogue looks consistent.
// ponytail: illustrations stand in for product photography; swap for real photos via product.img when available.

const METALS = {
  'Gold': ['#6b4c10', '#f6e08a', '#c9a23a'], '24k Gold': ['#6b4c10', '#f6e08a', '#c9a23a'],
  'Titanium Gold': ['#5d4612', '#f3dc8e', '#bf9a3f'], 'Chrome': ['#4a4e53', '#ffffff', '#b9bec4'],
  'Gunmetal': ['#232527', '#9aa0a6', '#55595e'], 'Black Titanium': ['#0b0c0d', '#6c7075', '#2a2c2f'],
  'Rose Gold': ['#6b3d31', '#f5cfc0', '#c98f7a'], 'Antique Brass': ['#3d2f16', '#c9ae6c', '#8c6d3a'],
  'Satin Nickel': ['#5c5c57', '#e9e9e2', '#b4b4ac'], 'Antique Copper': ['#43220f', '#d79a6c', '#9a5a35'],
  'Black Chrome': ['#151618', '#a7adb3', '#3d4146'], 'Platinum': ['#5a5e63', '#f4f6f8', '#c7ccd1'],
  'Steel': ['#45484c', '#f0f2f4', '#a9aeb4'], 'Brass': ['#5a4110', '#f2d37c', '#b98f2e'],
  'Carbide': ['#17191b', '#8e949a', '#3b3f44'], 'Black': ['#0e0e0f', '#5a5d61', '#232427'],
  'Stainless': ['#505459', '#f7f8f9', '#bfc4c9'],
};
export const PLATING_SWATCH = Object.fromEntries(Object.entries(METALS).map(([k, v]) => [k, v[2]]));

const WOODS = {
  rimu: ['#8a4528', '#b36a42', '#5e2a17'], kauri: ['#b98a4e', '#dcb173', '#8e6332'],
  totara: ['#a8674a', '#c98a68', '#7f4a33'], matai: ['#b88a3d', '#d8ab5e', '#8a6427'],
  rewarewa: ['#8b4d3a', '#b06b52', '#5c2f22'], puriri: ['#5d4a33', '#7d6648', '#3b2f20'],
  walnut: ['#4a3222', '#6d4a33', '#2f1f15'], maple: ['#d9c29a', '#eedcba', '#b89e72'],
  olive: ['#b39a64', '#d6c08c', '#6f5a34'], ebony: ['#1d1a18', '#3b3532', '#050404'],
  bubinga: ['#7a2f22', '#9e4a36', '#4d1a12'], ash: ['#d7c4a0', '#eadbbd', '#b49f78'],
  macrocarpa: ['#c08a52', '#d9a978', '#8d5c30'], swampkauri: ['#7c5a2c', '#a37a43', '#4d3517'],
};

function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
let uid = 0;

function ctx(seed) {
  const p = 'a' + (uid++).toString(36) + '_', defs = [], done = new Set(), r = rng(hash(seed));
  const c = {
    p, r, defs,
    metal(name = 'Chrome') {
      const m = METALS[name] || METALS.Chrome, id = p + 'm' + name.replace(/\W/g, '');
      if (!done.has(id)) { done.add(id); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${m[0]}"/><stop offset=".3" stop-color="${m[1]}"/><stop offset=".58" stop-color="${m[2]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient>`); }
      return `url(#${id})`;
    },
    shade() {
      const id = p + 'sh';
      if (!done.has(id)) { done.add(id); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".28" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>`); }
      return `url(#${id})`;
    },
    hshade() {
      const id = p + 'hs';
      if (!done.has(id)) { done.add(id); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".22" stop-color="#fff" stop-opacity=".4"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>`); }
      return `url(#${id})`;
    },
    shadow(cx, cy, rx, ry) {
      const id = p + 'sd';
      if (!done.has(id)) { done.add(id); defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#3a2614" stop-opacity=".28"/><stop offset="1" stop-color="#3a2614" stop-opacity="0"/></radialGradient>`); }
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
    },
    // material fill for a clip path: 'wood:rimu' | 'acrylic:#c1,#c2' | 'burl:#c' | 'solid:#c'
    material(spec, clipId, x, y, w, h, dir = 'h') {
      const [kind, arg = 'walnut'] = String(spec || 'wood:walnut').split(':');
      let out = '';
      if (kind === 'wood' || kind === 'speckle') {
        const [base, light, grain] = WOODS[arg] || WOODS.walnut, gid = p + 'w' + (uid++);
        defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${base}"/><stop offset=".45" stop-color="${light}"/><stop offset="1" stop-color="${base}"/></linearGradient>`);
        out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${gid})"/>`;
        const n = 7 + Math.floor(r() * 6);
        for (let i = 0; i < n; i++) {
          if (dir === 'h') {
            const yy = y + r() * h, a = (r() - .5) * h * .5;
            out += `<path d="M${x} ${yy} C${x + w * .3} ${yy + a} ${x + w * .6} ${yy - a} ${x + w} ${yy + a * .5}" stroke="${grain}" stroke-opacity="${.25 + r() * .35}" stroke-width="${.6 + r() * 1.4}" fill="none"/>`;
          } else {
            const xx = x + r() * w, a = (r() - .5) * w * .5;
            out += `<path d="M${xx} ${y} C${xx + a} ${y + h * .3} ${xx - a} ${y + h * .6} ${xx + a * .5} ${y + h}" stroke="${grain}" stroke-opacity="${.25 + r() * .35}" stroke-width="${.6 + r() * 1.4}" fill="none"/>`;
          }
        }
        if (kind === 'speckle' || arg === 'rewarewa') for (let i = 0; i < 40; i++) out += `<ellipse cx="${x + r() * w}" cy="${y + r() * h}" rx="${1 + r() * 2.5}" ry="${.6 + r()}" fill="${light}" opacity=".7"/>`;
      } else if (kind === 'acrylic') {
        const [c1, c2 = '#f3e6c8'] = arg.split(','), gid = p + 'ac' + (uid++);
        defs.push(`<linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`);
        out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${gid})"/>`;
        for (let i = 0; i < 6; i++) {
          const xx = x + r() * w, s = w * (.15 + r() * .2);
          out += `<path d="M${xx} ${y - 4} q${s * .6} ${h * .5} ${-s * .2} ${h + 8}" stroke="${i % 2 ? c2 : c1}" stroke-width="${3 + r() * 8}" stroke-opacity=".75" fill="none"/>`;
        }
        out += `<path d="M${x} ${y + h * .3} C${x + w * .4} ${y + h * .1} ${x + w * .6} ${y + h * .6} ${x + w} ${y + h * .35}" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`;
      } else if (kind === 'burl') {
        out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${arg}"/>`;
        for (let i = 0; i < 26; i++) out += `<circle cx="${x + r() * w}" cy="${y + r() * h}" r="${2 + r() * (Math.min(w, h) * .22)}" fill="${i % 3 ? '#2a1b10' : '#f1d9a8'}" opacity="${.18 + r() * .3}"/>`;
        for (let i = 0; i < 30; i++) out += `<circle cx="${x + r() * w}" cy="${y + r() * h}" r="${.8 + r() * 1.6}" fill="#1b120b" opacity=".6"/>`;
      } else {
        out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${arg}"/>`;
      }
      return `<g clip-path="url(#${clipId})">${out}</g>`;
    },
    clip(shape) { const id = p + 'c' + (uid++); defs.push(`<clipPath id="${id}">${shape}</clipPath>`); return id; },
  };
  return c;
}

const wrap = (c, body, vb = '0 0 400 300') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${c.defs.join('')}</defs>${body}</svg>`;

// --- primitives ---------------------------------------------------------
function barrel(c, x1, x2, cy, r, fill) { // metal cylinder segment (horizontal)
  return `<rect x="${x1}" y="${cy - r}" width="${x2 - x1}" height="${2 * r}" rx="${Math.min(2, r / 3)}" fill="${fill}"/>`;
}
function bodySeg(c, x1, x2, cy, r, mat) {
  const id = c.clip(`<rect x="${x1}" y="${cy - r}" width="${x2 - x1}" height="${2 * r}" rx="2"/>`);
  return c.material(mat, id, x1, cy - r, x2 - x1, 2 * r) + `<rect x="${x1}" y="${cy - r}" width="${x2 - x1}" height="${2 * r}" rx="2" fill="${c.shade()}"/>`;
}
function cone(x1, r1, x2, r2, cy, fill) { return `<path d="M${x1} ${cy - r1} L${x2} ${cy - r2} L${x2} ${cy + r2} L${x1} ${cy + r1} Z" fill="${fill}"/>`; }

// --- pens ---------------------------------------------------------------
const PEN = {
  slimline: { r: 8.5, tip: [30, 64, 2.4], low: 180, band: 12, up: 318, fin: 346, finR: 7.5 },
  streamline: { r: 10, tip: [30, 66, 2.6], low: 182, band: 10, up: 318, fin: 348, finR: 9 },
  cigar: { r: 14, tip: [28, 70, 3], low: 170, band: 26, up: 316, fin: 352, finR: 12, grooves: true },
  bolt: { r: 12, tip: [30, 68, 2.8], low: 182, band: 12, up: 318, fin: 350, finR: 10, bolt: true },
  click: { r: 11, tip: [30, 66, 2.6], low: 186, band: 8, up: 300, fin: 362, finR: 7, metalUp: true },
  fountain: { r: 14, tip: [26, 72, 3.2], low: 186, band: 18, up: 320, fin: 354, finR: 12, nib: true },
  rollerball: { r: 14, tip: [26, 70, 3], low: 186, band: 18, up: 320, fin: 354, finR: 12 },
  pencil: { r: 8, tip: [24, 64, 1.4], low: 180, band: 12, up: 320, fin: 348, finR: 7, lead: true },
  stylus: { r: 9, tip: [30, 64, 2.4], low: 180, band: 12, up: 318, fin: 340, finR: 8, dome: true },
};
function penBody(c, kind, metal, mat, cy = 150) {
  const g = PEN[kind] || PEN.slimline, m = c.metal(metal), R = g.r;
  let s = '';
  // tip
  s += cone(g.tip[0], g.tip[2], g.tip[1], R - 1, cy, m);
  s += `<rect x="${g.tip[1] - 2}" y="${cy - R + .5}" width="5" height="${2 * R - 1}" fill="${m}"/>`;
  if (g.lead) s += `<rect x="${g.tip[0] - 7}" y="${cy - .8}" width="8" height="1.6" fill="#333"/>`;
  else if (g.nib) s += `<path d="M${g.tip[0] + 4} ${cy - 5} L${g.tip[0] - 14} ${cy} L${g.tip[0] + 4} ${cy + 5} Z" fill="${m}" stroke="#00000040" stroke-width=".6"/>`;
  else s += `<circle cx="${g.tip[0] - 1}" cy="${cy}" r="1.6" fill="#444"/>`;
  // lower barrel
  s += bodySeg(c, g.tip[1] + 3, g.low, cy, R, mat);
  // centre band
  const b1 = g.low, b2 = g.low + g.band;
  s += barrel(c, b1, b2, cy, R + (g.grooves ? 1.5 : .8), m);
  if (g.grooves) for (let x = b1 + 5; x < b2 - 2; x += 5) s += `<line x1="${x}" y1="${cy - R - 1}" x2="${x}" y2="${cy + R + 1}" stroke="#00000055" stroke-width="1"/>`;
  // upper barrel
  s += g.metalUp ? barrel(c, b2, g.up, cy, R - 1, m) : bodySeg(c, b2, g.up, cy, R, mat);
  // finial / cap end
  if (g.metalUp) s += barrel(c, g.up, g.up + 8, cy, R, m) + barrel(c, g.up + 8, g.fin, cy, g.finR, m) + `<rect x="${g.fin - 3}" y="${cy - g.finR + 1}" width="6" height="${2 * g.finR - 2}" rx="3" fill="${m}"/>`;
  else s += barrel(c, g.up, g.up + 6, cy, R + .6, m) + `<path d="M${g.up + 6} ${cy - g.finR} L${g.fin - 6} ${cy - g.finR} Q${g.fin + 2} ${cy} ${g.fin - 6} ${cy + g.finR} L${g.up + 6} ${cy + g.finR} Z" fill="${m}"/>`;
  if (g.dome) s += `<path d="M${g.fin - 2} ${cy - 7} Q${g.fin + 16} ${cy} ${g.fin - 2} ${cy + 7} Z" fill="#2b2b2d"/>`;
  // clip
  const cx1 = g.up - 4, cx2 = cx1 - (g.r > 12 ? 92 : 78), cyTop = cy - R - 5;
  s += `<path d="M${cx1} ${cy - R + 1} L${cx1} ${cyTop} L${cx2 + 6} ${cyTop + 1.5} Q${cx2} ${cyTop + 2} ${cx2} ${cyTop + 6} L${cx2 + 4} ${cyTop + 6} L${cx1 - 8} ${cy - R + 1} Z" fill="${m}"/>`;
  s += `<circle cx="${cx2 + 4}" cy="${cyTop + 4}" r="3.2" fill="${m}"/>`;
  if (g.bolt) s += `<rect x="${g.up - 28}" y="${cy - R - 11}" width="5" height="10" fill="${m}"/><circle cx="${g.up - 25.5}" cy="${cy - R - 13}" r="5.5" fill="${m}"/>`;
  return s;
}
function pen(c, o) {
  const body = penBody(c, o.k, o.m, o.b);
  return wrap(c, c.shadow(205, 222, 170, 18) + `<g transform="rotate(-11 200 150) translate(0 6)">${body}</g>`);
}
function penPair(c, o) { // two pens, e.g. pen & pencil set
  return wrap(c, c.shadow(205, 230, 175, 20) + `<g transform="rotate(-11 200 150) translate(0 -18)">${penBody(c, o.k, o.m, o.b)}</g><g transform="rotate(-11 200 150) translate(8 34)">${penBody(c, o.k2 || 'pencil', o.m, o.b)}</g>`);
}
// exploded "what's in the box" view for pen kits (no timber, just hardware + tubes)
function penKit(c, o) {
  const m = c.metal(o.m), br = c.metal('Brass'), g = PEN[o.k] || PEN.slimline, R = g.r;
  let s = c.shadow(200, 250, 180, 14);
  s += `<g transform="translate(0 -8)">`;
  s += cone(40, g.tip[2], 80, R - 1, 70, m) + barrel(c, 78, 84, 70, R - 1, m);
  s += barrel(c, 120, 128 + g.band, 70, R + 1, m);
  s += barrel(c, 190, 200, 70, R, m) + `<path d="M200 ${70 - g.finR} L224 ${70 - g.finR} Q232 70 224 ${70 + g.finR} L200 ${70 + g.finR} Z" fill="${m}"/>`;
  s += `<path d="M270 58 L350 60 Q356 60 356 66 L352 66 L274 63 Z" fill="${m}"/><circle cx="352" cy="64" r="3.5" fill="${m}"/>`;
  // tubes
  s += barrel(c, 50, 190, 128, R * .55, br) + `<ellipse cx="190" cy="128" rx="2.5" ry="${R * .55}" fill="#5a4110"/>`;
  s += barrel(c, 210, 345, 128, R * .55, br) + `<ellipse cx="345" cy="128" rx="2.5" ry="${R * .55}" fill="#5a4110"/>`;
  // mechanism + refill
  s += barrel(c, 60, 150, 180, 5, c.metal('Steel')) + barrel(c, 150, 178, 180, 6.5, br);
  for (let x = 152; x < 176; x += 4) s += `<line x1="${x}" y1="174" x2="${x + 2}" y2="186" stroke="#5a4110" stroke-width="1"/>`;
  s += cone(200, 1.2, 214, 3, 180, c.metal('Steel')) + barrel(c, 214, 340, 180, 3, c.metal('Steel')) + `<rect x="300" y="177" width="16" height="6" fill="#1f4e8c"/>`;
  s += `<g font-family="IBM Plex Mono, monospace" font-size="10" fill="#7a6a5a"><text x="40" y="222">tip</text><text x="120" y="222">band</text><text x="190" y="222">finial</text><text x="280" y="222">clip</text></g>`;
  s += `</g>`;
  return wrap(c, s);
}

// --- blanks -------------------------------------------------------------
function blankBar(c, mat, ox, oy, L = 270) {
  const A = [55 + ox, 190 + oy], u = [L, -L * .222], v = [22, -16], h = 36;
  const P = (pt) => pt.join(' ');
  const B = [A[0] + u[0], A[1] + u[1]], Av = [A[0] + v[0], A[1] + v[1]], Bv = [B[0] + v[0], B[1] + v[1]];
  const front = `M${P(A)} L${P(B)} L${B[0]} ${B[1] + h} L${A[0]} ${A[1] + h} Z`;
  const top = `M${P(A)} L${P(B)} L${P(Bv)} L${P(Av)} Z`;
  const end = `M${P(B)} L${P(Bv)} L${Bv[0]} ${Bv[1] + h} L${B[0]} ${B[1] + h} Z`;
  const ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  const fid = c.clip(`<path d="${front}"/>`), tid = c.clip(`<path d="${top}"/>`), eid = c.clip(`<path d="${end}"/>`);
  let s = `<g clip-path="url(#${fid})"><g transform="rotate(${ang} ${A[0]} ${A[1]})">${c.material(mat, c.clip(`<rect x="${A[0] - 20}" y="${A[1] - 30}" width="${L + 60}" height="${h + 60}"/>`), A[0] - 20, A[1] - 30, L + 60, h + 60)}</g></g>`;
  s += `<g clip-path="url(#${tid})"><g transform="rotate(${ang} ${A[0]} ${A[1]})">${c.material(mat, c.clip(`<rect x="${A[0] - 20}" y="${A[1] - 40}" width="${L + 60}" height="60"/>`), A[0] - 20, A[1] - 40, L + 60, 60)}</g></g>`;
  s += `<path d="${top}" fill="#fff" opacity=".18"/>`;
  s += `<g clip-path="url(#${eid})">${c.material(mat, eid, B[0], Bv[1], 22, h + 16)}<path d="${end}" fill="#000" opacity=".22"/>`;
  for (let i = 1; i < 5; i++) s += `<ellipse cx="${B[0] + 4}" cy="${B[1] + h + 6}" rx="${i * 6}" ry="${i * 7}" fill="none" stroke="#00000030" stroke-width=".8"/>`;
  s += `</g><path d="${front}" fill="none" stroke="#00000022"/>`;
  return s;
}
function blank(c, o) {
  const n = o.n || 1;
  let s = c.shadow(205, 238, 175, 18);
  const mats = o.mats || [o.b];
  for (let i = n - 1; i >= 0; i--) s += blankBar(c, mats[i % mats.length], i * 18 - (n - 1) * 9, -i * 26 + (n - 1) * 13);
  return wrap(c, s);
}
function bowlBlank(c, o) { // round turning blank, end-grain disc
  const [base, light, grain] = WOODS[(o.b || 'wood:macrocarpa').split(':')[1]] || WOODS.macrocarpa;
  let s = c.shadow(200, 250, 150, 18);
  s += `<ellipse cx="200" cy="200" rx="130" ry="44" fill="${base}"/><rect x="70" y="140" width="260" height="60" fill="${base}"/><rect x="70" y="140" width="260" height="60" fill="${c.shade()}" opacity=".6"/>`;
  s += `<ellipse cx="200" cy="140" rx="130" ry="44" fill="${light}"/>`;
  for (let i = 1; i < 8; i++) s += `<ellipse cx="${200 + i}" cy="140" rx="${i * 16}" ry="${i * 5.4}" fill="none" stroke="${grain}" stroke-opacity=".45"/>`;
  s += `<ellipse cx="200" cy="140" rx="128" ry="42" fill="none" stroke="#3b2a1a" stroke-opacity=".4" stroke-width="3"/>`;
  return wrap(c, s);
}

// --- tools & accessories ------------------------------------------------
function mandrel(c) {
  const st = c.metal('Steel'), br = c.metal('Brass');
  let s = c.shadow(205, 220, 170, 14) + `<g transform="rotate(-8 200 150) translate(200 150) scale(1.12) translate(-200 -150)">`;
  s += cone(40, 16, 100, 10, 150, st) + barrel(c, 100, 118, 150, 14, st);
  s += barrel(c, 118, 336, 150, 3.6, st);
  s += barrel(c, 150, 162, 150, 9, br) + barrel(c, 240, 252, 150, 9, br) + barrel(c, 300, 310, 150, 8, st);
  s += barrel(c, 336, 362, 150, 11, st);
  for (let x = 339; x < 360; x += 3) s += `<line x1="${x}" y1="139" x2="${x + 2}" y2="161" stroke="#00000045" stroke-width=".8"/>`;
  return wrap(c, s + `</g>`);
}
function bushings(c, o) {
  const st = c.metal(o.m || 'Steel');
  const set = o.set || [[34, 10, 8], [52, 10, 8.5], [44, 11, 9], [30, 9.5, 8]];
  const gap = 22, total = set.reduce((a, [w]) => a + w, 0) + gap * (set.length - 1);
  let s = '', x = 200 - total / 2;
  set.forEach(([w, r1, r2], i) => {
    const y = 150 + (i % 2) * 10;
    s += cone(x, r1, x + w, r2, y, st) + `<ellipse cx="${x}" cy="${y}" rx="3" ry="${r1}" fill="${st}"/><ellipse cx="${x}" cy="${y}" rx="1.4" ry="3.4" fill="#222"/>`;
    x += w + gap;
  });
  const k = Math.min(2.2, 300 / total); // scale small sets up so they read at card size
  return wrap(c, c.shadow(200, 215, 150, 14) + `<g transform="translate(200 155) scale(${k}) translate(-200 -155)">${s}</g>`);
}
function drill(c, o) {
  const st = c.metal(o.m || 'Steel'), d = o.d || 7;
  const r = 4 + d * .55;
  let s = c.shadow(205, 215, 165, 12) + `<g transform="rotate(-12 200 150)">`;
  s += barrel(c, 50, 170, 150, r, st);
  const fid = c.clip(`<rect x="170" y="${150 - r}" width="160" height="${2 * r}"/>`);
  s += `<g clip-path="url(#${fid})"><rect x="170" y="${150 - r}" width="160" height="${2 * r}" fill="${st}"/>`;
  for (let x = 160; x < 340; x += 16) s += `<path d="M${x} ${150 + r} L${x + 14} ${150 - r} L${x + 22} ${150 - r} L${x + 8} ${150 + r} Z" fill="#2f3236" opacity=".55"/>`;
  s += `</g>` + `<path d="M330 ${150 - r} L348 150 L330 ${150 + r} Z" fill="${st}"/><path d="M348 150 l8 -1.5 l0 3 z" fill="#555"/>`;
  s += `<text x="72" y="${150 + 3.5}" font-family="IBM Plex Mono, monospace" font-size="${Math.min(10, r * 1.4)}" fill="#2a2d31">${o.label || d + 'mm'}</text>`;
  return wrap(c, s + `</g>`);
}
function tubes(c, o) {
  const br = c.metal(o.m || 'Brass'), n = o.n || 5;
  let s = c.shadow(200, 225, 160, 16);
  for (let i = 0; i < n; i++) {
    const y = 120 + i * 16, x = 70 + (i % 2) * 14, w = 210 + (i % 3) * 18;
    s += barrel(c, x, x + w, y, 8, br) + `<ellipse cx="${x + w}" cy="${y}" rx="3" ry="8" fill="${br}"/><ellipse cx="${x + w}" cy="${y}" rx="2" ry="5.6" fill="#3d2c0b"/>`;
  }
  return wrap(c, s);
}
function refills(c, o) {
  const st = c.metal(o.m || 'Chrome'), ink = o.ink || '#1f4e8c', n = o.n || 5;
  let s = c.shadow(200, 222, 160, 14);
  for (let i = 0; i < n; i++) {
    s += `<g transform="rotate(${-14 + i * 6} 200 160) translate(0 ${i * 4})">` + cone(70, 1, 90, 4, 150, st) + barrel(c, 90, 330, 150, 4, o.plastic ? '#e8e4dc' : st) + `<rect x="250" y="146" width="40" height="8" fill="${ink}"/></g>`;
  }
  return wrap(c, s);
}
function nib(c, o) {
  const m = c.metal(o.m || 'Gold');
  let s = c.shadow(200, 230, 120, 14) + `<g transform="rotate(-30 200 150)">`;
  s += `<path d="M200 60 C232 100 236 170 222 236 L178 236 C164 170 168 100 200 60 Z" fill="${m}" stroke="#00000040"/>`;
  s += `<line x1="200" y1="62" x2="200" y2="160" stroke="#3b2a10" stroke-width="1.4"/><circle cx="200" cy="162" r="6" fill="#2a1d0a"/>`;
  s += `<path d="M186 196 q14 -14 28 0" stroke="#00000050" fill="none"/><path d="M188 212 q12 -10 24 0" stroke="#00000040" fill="none"/>`;
  return wrap(c, s + `</g>`);
}
function bag(c, o) { // parts in a resealable bag
  const m = c.metal(o.m || 'Chrome');
  let s = c.shadow(200, 255, 130, 12);
  s += `<rect x="110" y="50" width="180" height="200" rx="6" fill="#eef2f4" opacity=".85" stroke="#c9d2d8"/><rect x="110" y="50" width="180" height="26" fill="#d84d3a" opacity=".85"/><rect x="110" y="78" width="180" height="3" fill="#b9c3ca"/>`;
  s += `<text x="200" y="68" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#fff">${o.label || 'PARTS'}</text>`;
  for (let i = 0; i < 9; i++) { const x = 135 + (i % 3) * 48, y = 110 + Math.floor(i / 3) * 44; s += o.spring ? `<path d="M${x} ${y} ${Array.from({ length: 6 }, (_, k) => `l6 ${k % 2 ? -8 : 8}`).join(' ')}" stroke="${m}" stroke-width="2.4" fill="none"/>` : barrel(c, x, x + 30, y, 6, m); }
  return wrap(c, s);
}
function bottle(c, o) {
  const n = o.n || 1, labels = o.labels || [o.label || 'CA'], cols = o.cols || [o.col || '#2b5f8a'];
  let s = c.shadow(200, 258, 70 + n * 40, 14);
  const w = 74, gap = 20, start = 200 - (n * w + (n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) {
    const x = start + i * (w + gap), lab = labels[i % labels.length], col = cols[i % cols.length], tall = o.tall;
    const top = tall ? 70 : 110;
    s += `<path d="M${x + 22} ${top - 30} L${x + w / 2 - 4} ${top - 70} L${x + w / 2 + 4} ${top - 70} L${x + w - 22} ${top - 30} Z" fill="${o.cap || '#e9e5dc'}"/>`;
    s += `<rect x="${x + 16}" y="${top - 32}" width="${w - 32}" height="20" rx="3" fill="${o.capCol || col}"/>`;
    s += `<path d="M${x + 12} ${top - 12} Q${x} ${top} ${x} ${top + 20} L${x} 246 Q${x} 252 ${x + 8} 252 L${x + w - 8} 252 Q${x + w} 252 ${x + w} 246 L${x + w} ${top + 20} Q${x + w} ${top} ${x + w - 12} ${top - 12} Z" fill="${o.glass || '#f4f1ea'}"/>`;
    s += `<rect x="${x}" y="${top + 34}" width="${w}" height="${tall ? 110 : 86}" fill="${col}"/>`;
    s += `<text x="${x + w / 2}" y="${top + 72}" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="${lab.length > 4 ? 13 : 20}" fill="#fff">${lab}</text>`;
    s += `<text x="${x + w / 2}" y="${top + 92}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8" fill="#ffffffcc">${o.sub || 'K&amp;B'}</text>`;
    s += `<rect x="${x}" y="${top - 2}" width="${w}" height="${254 - top}" rx="8" fill="${c.hshade()}"/>`;
  }
  return wrap(c, s);
}
function tin(c, o) {
  const col = o.col || '#7b2d1e', m = c.metal(o.m || 'Chrome');
  let s = c.shadow(200, 252, 120, 14);
  s += `<rect x="100" y="140" width="200" height="100" fill="${m}"/><ellipse cx="200" cy="240" rx="100" ry="18" fill="${m}"/>`;
  s += `<rect x="100" y="160" width="200" height="62" fill="${col}"/><rect x="100" y="140" width="200" height="100" fill="${c.hshade()}"/>`;
  s += `<text x="200" y="196" text-anchor="middle" font-family="Fraunces, serif" font-weight="700" font-size="20" fill="#fff">${o.label || 'POLISH'}</text>`;
  s += `<text x="200" y="213" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#ffffffcc">${o.sub || 'KAURI &amp; BRASS'}</text>`;
  s += `<ellipse cx="200" cy="140" rx="100" ry="18" fill="${m}"/><ellipse cx="200" cy="138" rx="90" ry="14" fill="#fff" opacity=".25"/>`;
  return wrap(c, s);
}
function bar(c, o) { // wax stick / buffing compound
  const n = o.n || 1, cols = o.cols || [o.col || '#c9a66b'];
  let s = c.shadow(200, 240, 160, 14);
  for (let i = 0; i < n; i++) {
    const x = 90 + i * 70 - (n - 1) * 20, y = 120 + i * 10, col = cols[i % cols.length];
    s += `<g transform="rotate(-12 ${x + 50} ${y + 40})"><rect x="${x}" y="${y}" width="${o.long ? 230 : 110}" height="${o.long ? 34 : 70}" rx="6" fill="${col}"/><rect x="${x}" y="${y}" width="${o.long ? 230 : 110}" height="${o.long ? 34 : 70}" rx="6" fill="${c.shade()}" opacity=".5"/>`;
    if (o.wrap) s += `<rect x="${x + (o.long ? 120 : 30)}" y="${y - 1}" width="${o.long ? 100 : 80}" height="${(o.long ? 34 : 70) + 2}" fill="#f3ead8"/><text x="${x + (o.long ? 170 : 70)}" y="${y + (o.long ? 21 : 39)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#4a3a2a">${o.label || 'WAX'}</text>`;
    s += `</g>`;
  }
  return wrap(c, s);
}
function roll(c, o) {
  const col = o.col || '#c79a4f';
  let s = c.shadow(200, 250, 170, 14);
  s += `<path d="M150 230 L362 230 L362 196 L150 196 Z" fill="${col}"/><path d="M150 230 L362 230 L362 196 L150 196 Z" fill="url(#${c.p}grit)"/>`;
  c.defs.push(`<pattern id="${c.p}grit" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#00000040"/><circle cx="3" cy="3" r=".6" fill="#ffffff40"/></pattern>`);
  s += `<text x="300" y="218" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#00000080">${o.grit || 'P240'}</text>`;
  s += `<circle cx="150" cy="160" r="72" fill="${col}"/><circle cx="150" cy="160" r="72" fill="url(#${c.p}grit)"/>`;
  for (let i = 2; i < 7; i++) s += `<circle cx="150" cy="160" r="${72 - i * 8}" fill="none" stroke="#00000030"/>`;
  s += `<circle cx="150" cy="160" r="18" fill="#d9cdb8"/><circle cx="150" cy="160" r="12" fill="#5a4a38"/>`;
  return wrap(c, s);
}
function discs(c, o) {
  const cols = o.cols || ['#7d5ba6', '#5d8fc4', '#d3a74c', '#c9654a'];
  let s = c.shadow(200, 250, 160, 16);
  for (let i = 0; i < 4; i++) { const x = 130 + i * 46, y = 170 - i * 12; s += `<ellipse cx="${x}" cy="${y}" rx="78" ry="62" fill="${cols[i % cols.length]}" stroke="#00000030"/><ellipse cx="${x}" cy="${y}" rx="78" ry="62" fill="url(#${c.p}grit)"/>`; }
  c.defs.push(`<pattern id="${c.p}grit" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#00000040"/><circle cx="3" cy="3" r=".6" fill="#ffffff40"/></pattern>`);
  s += `<text x="268" y="138" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#fff">${o.grit || '50mm'}</text>`;
  return wrap(c, s);
}
function pads(c) {
  const cols = ['#f3f0e8', '#e8d36a', '#e39a4a', '#d4574a', '#a44c8c', '#5b5fb0', '#3d8fc4', '#46a37a', '#2e2e2e'];
  let s = c.shadow(200, 250, 160, 14);
  cols.forEach((col, i) => { s += `<rect x="150" y="70" width="100" height="150" rx="8" fill="${col}" stroke="#00000025" transform="rotate(${-40 + i * 10} 200 240)"/>`; });
  return wrap(c, s);
}
function tool(c, o) { // gouge / skew / parting / scraper / carbide
  const st = c.metal('Steel'), fer = c.metal(o.ferrule || 'Brass'), kind = o.k || 'gouge';
  let s = c.shadow(205, 225, 175, 14) + `<g transform="rotate(-14 200 150)">`;
  const hid = c.clip(`<path d="M30 150 C30 136 44 132 70 134 L190 138 L190 162 L70 166 C44 168 30 164 30 150 Z"/>`);
  s += c.material(o.h || 'wood:ash', hid, 28, 128, 164, 44, 'h') + `<path d="M30 150 C30 136 44 132 70 134 L190 138 L190 162 L70 166 C44 168 30 164 30 150 Z" fill="${c.shade()}"/>`;
  s += barrel(c, 188, 210, 150, 13, fer);
  if (kind === 'carbide') s += `<rect x="210" y="142" width="130" height="16" fill="${st}"/><rect x="334" y="138" width="24" height="24" rx="${o.round ? 12 : 3}" fill="${c.metal('Carbide')}"/><circle cx="346" cy="150" r="3" fill="#888"/>`;
  else if (kind === 'parting') s += `<path d="M210 140 L344 140 L356 150 L344 160 L210 160 Z" fill="${st}"/><rect x="210" y="146" width="140" height="3" fill="#00000030"/>`;
  else if (kind === 'skew') s += `<path d="M210 138 L330 138 L360 162 L210 162 Z" fill="${st}"/><line x1="330" y1="138" x2="360" y2="162" stroke="#fff" stroke-width="1.5"/>`;
  else if (kind === 'scraper') s += `<path d="M210 138 L340 138 Q362 150 340 162 L210 162 Z" fill="${st}"/>`;
  else s += barrel(c, 210, 340, 150, o.k === 'bowl' ? 9 : 7, st) + `<path d="M210 ${150 - 3} L338 147 L338 151 L210 151 Z" fill="#00000050"/><path d="M340 ${150 - (o.k === 'bowl' ? 9 : 7)} Q366 150 340 ${150 + (o.k === 'bowl' ? 9 : 7)} Z" fill="${st}"/>`;
  return wrap(c, s + `</g>`);
}
function inserts(c, o) {
  const cb = c.metal('Carbide'), shapes = o.shapes || ['sq', 'rd', 'dm'];
  let s = c.shadow(200, 225, 150, 14);
  shapes.forEach((sh, i) => {
    const x = 110 + i * 90, y = 150;
    s += sh === 'rd' ? `<circle cx="${x}" cy="${y}" r="34" fill="${cb}"/>` : sh === 'dm' ? `<rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="5" fill="${cb}" transform="rotate(45 ${x} ${y})"/>` : `<rect x="${x - 30}" y="${y - 30}" width="60" height="60" rx="${sh === 'sqr' ? 14 : 6}" fill="${cb}"/>`;
    s += `<circle cx="${x}" cy="${y}" r="9" fill="#d6d9dc"/><circle cx="${x}" cy="${y}" r="5" fill="#2a2c2f"/>`;
  });
  return wrap(c, s);
}
function chuck(c) {
  const st = c.metal('Steel'), bk = c.metal('Black');
  let s = c.shadow(200, 262, 120, 14);
  s += `<circle cx="200" cy="150" r="102" fill="${bk}"/><circle cx="200" cy="150" r="90" fill="${st}"/><circle cx="200" cy="150" r="90" fill="none" stroke="#00000040" stroke-width="2"/>`;
  for (let a = 0; a < 360; a += 90) s += `<g transform="rotate(${a + 45} 200 150)"><rect x="186" y="66" width="28" height="64" rx="4" fill="${bk}"/><rect x="190" y="70" width="20" height="18" fill="#ffffff22"/><path d="M186 126 L214 126 L210 132 L190 132 Z" fill="#888"/></g>`;
  s += `<circle cx="200" cy="150" r="20" fill="#1a1a1a"/>`;
  for (let a = 0; a < 360; a += 90) s += `<circle cx="${200 + 70 * Math.cos(a * Math.PI / 180)}" cy="${150 + 70 * Math.sin(a * Math.PI / 180)}" r="4" fill="#333"/>`;
  return wrap(c, s);
}
function centre(c, o) {
  const st = c.metal('Steel');
  let s = c.shadow(205, 210, 150, 12) + `<g transform="rotate(-10 200 150)">`;
  s += cone(80, 1, 140, 22, 150, st) + barrel(c, 140, 200, 150, 26, st) + `<rect x="196" y="124" width="6" height="52" fill="#00000030"/>`;
  s += cone(206, 18, 330, 12, 150, st) + `<rect x="200" y="132" width="8" height="36" fill="${st}"/>`;
  if (o.spur) s += `<path d="M80 128 L96 128 L96 172 L80 172 Z" fill="${st}"/><circle cx="76" cy="150" r="4" fill="${st}"/>`;
  return wrap(c, s + `</g>`);
}
function press(c) {
  const st = c.metal('Steel'), bk = c.metal('Black');
  let s = c.shadow(200, 262, 150, 12);
  s += `<rect x="70" y="236" width="260" height="20" rx="4" fill="${bk}"/><rect x="290" y="80" width="24" height="160" fill="${bk}"/>`;
  s += `<rect x="120" y="90" width="190" height="26" rx="4" fill="${bk}"/><rect x="150" y="116" width="16" height="80" fill="${st}"/><rect x="140" y="194" width="36" height="12" rx="3" fill="#c33"/>`;
  s += `<path d="M300 92 L370 40" stroke="${st}" stroke-width="10" stroke-linecap="round"/><circle cx="372" cy="38" r="12" fill="#c33"/>`;
  return wrap(c, s);
}
function trimmer(c) {
  const st = c.metal('Steel');
  let s = c.shadow(205, 215, 160, 12) + `<g transform="rotate(-10 200 150)">`;
  s += barrel(c, 50, 230, 150, 7, st) + barrel(c, 230, 262, 150, 18, st);
  for (let y = 134; y < 166; y += 6) s += `<line x1="262" y1="${y}" x2="256" y2="${y + 4}" stroke="#00000060"/>`;
  s += barrel(c, 262, 340, 150, 3.4, st) + `<text x="70" y="153" font-family="IBM Plex Mono, monospace" font-size="8" fill="#333">7mm · 8mm · 10mm pilots</text>`;
  return wrap(c, s + `</g>`);
}
function vise(c) {
  const al = c.metal('Satin Nickel'), bk = c.metal('Black');
  let s = c.shadow(200, 250, 160, 12);
  s += `<rect x="80" y="200" width="240" height="40" rx="4" fill="${al}"/><rect x="110" y="120" width="56" height="84" fill="${al}"/><rect x="234" y="120" width="56" height="84" fill="${al}"/>`;
  s += `<path d="M166 140 L186 160 L166 180 Z" fill="#00000030"/><path d="M234 140 L214 160 L234 180 Z" fill="#00000030"/><rect x="180" y="150" width="40" height="20" fill="#c08a52"/>`;
  s += `<rect x="290" y="156" width="80" height="10" fill="${c.metal('Steel')}"/><rect x="360" y="136" width="16" height="50" rx="4" fill="${bk}"/>`;
  return wrap(c, s);
}
function rods(c) {
  const st = c.metal('Steel');
  let s = c.shadow(200, 230, 160, 14);
  for (let i = 0; i < 5; i++) s += `<g transform="rotate(${-20 + i * 5} 200 170)">` + barrel(c, 60, 340, 150 + i * 6, 2 + i * .8, st) + `</g>`;
  return wrap(c, s);
}
function collet(c) {
  const st = c.metal('Steel');
  let s = c.shadow(205, 215, 160, 12) + `<g transform="rotate(-10 200 150)">`;
  s += cone(60, 10, 150, 16, 150, st) + barrel(c, 150, 250, 150, 32, st) + barrel(c, 250, 300, 150, 22, st);
  for (let y = 124; y < 178; y += 9) s += `<line x1="160" y1="${y}" x2="240" y2="${y}" stroke="#00000035"/>`;
  s += `<ellipse cx="300" cy="150" rx="6" ry="22" fill="${st}"/><ellipse cx="300" cy="150" rx="3" ry="8" fill="#222"/>`;
  return wrap(c, s + `</g>`);
}
// --- project kits ---------------------------------------------------------
function stopper(c, o) {
  const st = c.metal(o.m || 'Stainless');
  let s = c.shadow(200, 262, 100, 12);
  s += `<path d="M168 196 L232 196 L222 256 L178 256 Z" fill="${st}"/>`;
  for (let y = 206; y < 252; y += 10) s += `<line x1="${170 + (y - 196) * .16}" y1="${y}" x2="${230 - (y - 196) * .16}" y2="${y}" stroke="#00000035"/>`;
  s += `<rect x="160" y="186" width="80" height="12" rx="3" fill="${st}"/>`;
  const shape = `M170 186 C150 160 150 120 172 98 C186 84 214 84 228 98 C250 120 250 160 230 186 Z`;
  const id = c.clip(`<path d="${shape}"/>`);
  s += c.material(o.b || 'wood:rimu', id, 140, 80, 120, 110, 'v') + `<path d="${shape}" fill="${c.shade()}" opacity=".5"/>`;
  return wrap(c, s);
}
function keyring(c, o) {
  const m = c.metal(o.m || 'Chrome');
  let s = c.shadow(210, 220, 150, 12) + `<g transform="rotate(-10 200 150)">`;
  s += `<circle cx="80" cy="150" r="30" fill="none" stroke="${m}" stroke-width="5"/><rect x="108" y="146" width="20" height="8" rx="4" fill="none" stroke="${m}" stroke-width="3"/>`;
  s += barrel(c, 130, 150, 150, 10, m) + bodySeg(c, 150, 300, 150, 12, o.b || 'wood:kauri') + barrel(c, 300, 316, 150, 10, m) + `<path d="M316 140 Q330 150 316 160 Z" fill="${m}"/>`;
  return wrap(c, s + `</g>`);
}
function handleTool(c, o) { // opener, pizza cutter, letter opener, razor, magnifier, seam ripper, corkscrew, cheese knife
  const m = c.metal(o.m || 'Stainless'), k = o.k;
  let s = c.shadow(205, 228, 170, 14) + `<g transform="rotate(-14 200 150)">`;
  s += bodySeg(c, 200, 350, 150, 13, o.b || 'wood:matai') + `<path d="M350 137 Q366 150 350 163 Z" fill="${c.metal(o.cap || 'Chrome')}"/>` + barrel(c, 190, 202, 150, 14, c.metal(o.cap || 'Chrome'));
  if (k === 'opener') s += `<path d="M60 120 Q40 150 60 180 L190 162 L190 138 Z" fill="${m}"/><ellipse cx="90" cy="150" rx="20" ry="14" fill="#f4efe6"/>`;
  else if (k === 'pizza') s += `<rect x="130" y="144" width="60" height="12" fill="${m}"/><circle cx="110" cy="150" r="56" fill="${m}"/><circle cx="110" cy="150" r="10" fill="#888"/>`;
  else if (k === 'letter') s += `<path d="M30 150 L80 140 L190 142 L190 158 L80 160 Z" fill="${m}"/>`;
  else if (k === 'razor') s += `<rect x="150" y="144" width="40" height="12" fill="${m}"/><rect x="134" y="96" width="18" height="108" rx="4" fill="${m}"/><rect x="128" y="110" width="8" height="80" fill="#ddd"/>`;
  else if (k === 'magnifier') s += `<rect x="160" y="144" width="30" height="12" fill="${m}"/><circle cx="100" cy="150" r="62" fill="${m}"/><circle cx="100" cy="150" r="54" fill="#cfe6ee"/><path d="M70 120 Q90 104 120 110" stroke="#fff" stroke-width="6" fill="none" opacity=".8"/>`;
  else if (k === 'ripper') s += `<path d="M110 150 L190 144 L190 156 Z" fill="${m}"/><path d="M110 150 L84 140 M110 150 L92 158" stroke="${m}" stroke-width="3"/><circle cx="92" cy="158" r="3" fill="#c33"/>`;
  else if (k === 'corkscrew') s += `<path d="M190 150 ${Array.from({ length: 8 }, (_, i) => `Q${180 - i * 16} ${i % 2 ? 130 : 170} ${172 - i * 16} 150`).join(' ')}" stroke="${m}" stroke-width="4" fill="none"/>`;
  else if (k === 'cheese') s += `<path d="M40 136 L190 142 L190 158 L60 166 Q40 160 40 136 Z" fill="${m}"/><circle cx="90" cy="150" r="5" fill="#f4efe6"/><circle cx="130" cy="150" r="5" fill="#f4efe6"/>`;
  else s += barrel(c, 80, 190, 150, 6, m);
  return wrap(c, s + `</g>`);
}
function atomiser(c, o) {
  const m = c.metal(o.m || 'Chrome');
  let s = c.shadow(200, 255, 70, 10);
  s += `<rect x="180" y="60" width="40" height="22" rx="6" fill="${m}"/><rect x="186" y="82" width="28" height="12" fill="${m}"/>`;
  s += c.material(o.b || 'wood:rimu', c.clip('<rect x="176" y="94" width="48" height="150" rx="6"/>'), 176, 94, 48, 150, 'v') + `<rect x="176" y="94" width="48" height="150" rx="6" fill="${c.hshade()}"/>`;
  s += `<rect x="172" y="236" width="56" height="16" rx="4" fill="${m}"/>`;
  return wrap(c, s);
}
// --- presentation ----------------------------------------------------------
function box(c, o) {
  const shell = o.col || '#2b221b', lining = o.lining || '#2a3a5c';
  let s = c.shadow(200, 262, 170, 14);
  s += `<path d="M60 130 L340 130 L340 252 L60 252 Z" fill="${shell}"/><path d="M72 140 L328 140 L328 214 L72 214 Z" fill="${lining}"/>`;
  s += `<path d="M60 130 L340 130 L360 50 L80 50 Z" fill="${shell}"/><path d="M76 120 L328 120 L344 60 L92 60 Z" fill="${lining}" opacity=".9"/>`;
  s += `<g transform="translate(-3 28) scale(1 .9)">${penBody(c, 'slimline', 'Gold', 'wood:rimu', 175)}</g>`;
  s += `<rect x="60" y="214" width="280" height="38" fill="#00000022"/>`;
  return wrap(c, s);
}
function sleeve(c, o) {
  const col = o.col || '#5a1f2a';
  let s = c.shadow(200, 255, 140, 12);
  for (let i = 0; i < 3; i++) s += `<path d="M${120 + i * 50} 60 L${170 + i * 50} 60 L${176 + i * 50} 248 L${114 + i * 50} 248 Z" fill="${[col, '#1f2f4f', '#2b2b2b'][i]}" transform="rotate(${-8 + i * 8} 200 160)"/>`;
  return wrap(c, s);
}
function stand(c) {
  let s = c.shadow(200, 258, 170, 12);
  const id = c.clip('<rect x="50" y="220" width="300" height="34" rx="6"/>');
  s += c.material('wood:rimu', id, 50, 220, 300, 34) + `<rect x="50" y="220" width="300" height="34" rx="6" fill="${c.shade()}" opacity=".4"/>`;
  [90, 170, 250].forEach((x, i) => { s += `<g transform="rotate(${-62} ${x + 40} 210) translate(${x - 160} ${60})">${penBody(c, ['slimline', 'cigar', 'bolt'][i], ['Gold', 'Gunmetal', 'Chrome'][i], ['wood:kauri', 'acrylic:#1b5f7a,#e9d8a6', 'wood:puriri'][i])}</g>`; });
  return wrap(c, s);
}
function arbor(c) {
  const st = c.metal('Steel');
  let s = c.shadow(205, 220, 160, 12) + `<g transform="rotate(-10 200 150)">`;
  s += barrel(c, 60, 230, 150, 6, st) + `<rect x="228" y="100" width="40" height="100" rx="8" fill="#2f2f33"/><ellipse cx="268" cy="150" rx="12" ry="50" fill="#3b3b40"/><ellipse cx="270" cy="150" rx="10" ry="46" fill="#7d5ba6"/>`;
  return wrap(c, s + `</g>`);
}

const DRAW = { pen, penPair, penKit, blank, bowlBlank, mandrel, bushings, drill, tubes, refills, nib, bag, bottle, tin, bar, roll, discs, pads, tool, inserts, chuck, centre, press, trimmer, vise, rods, collet, stopper, keyring, handleTool, atomiser, box, sleeve, stand, arbor };

/** Render an illustration. spec = {t: drawer, ...opts}; seed keeps grain stable per product. */
export function art(spec, seed = '') {
  const fn = DRAW[spec?.t] || bag;
  return fn(ctx(seed + JSON.stringify(spec)), spec || {});
}
