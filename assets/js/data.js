// Sample catalogue. Shape mirrors a flat inventory table (e.g. an Airtable "Products" view):
// one row per product, variants inline, SKU as the join key. Prices NZD incl. GST, illustrative only.

export const CATEGORIES = [
  { id: 'pen-kits', name: 'Pen Kits', blurb: 'Twist, click, bolt-action, rollerball and fountain pen hardware in a range of platings.', img: 'pens-walnut', art: { t: 'pen', k: 'cigar', m: '24k Gold', b: 'wood:rimu' },
    subs: { twist: 'Twist ballpoints', click: 'Click & bolt action', fountain: 'Rollerball & fountain', pencils: 'Pencils & styluses', packs: 'Starter & value packs' } },
  { id: 'project-kits', name: 'Project Kits', blurb: 'Bottle stoppers, openers, key rings and kitchen tools. Quick to turn, and they sell well at markets.', img: 'bowl-spalted-beech', art: { t: 'stopper', b: 'wood:totara' },
    subs: { stoppers: 'Bottle stoppers', keyrings: 'Key rings & openers', kitchen: 'Kitchen & bar', desk: 'Desk & grooming' } },
  { id: 'pen-tools', name: 'Pen Making Tools', blurb: 'Mandrels, bushings, drill bits, trimmers and presses, the jigs that make kits fit first time.', img: 'turning-shavings', art: { t: 'mandrel' },
    subs: { mandrels: 'Mandrels', bushings: 'Bushings', drills: 'Drill bits', trimming: 'Trimming & assembly', jigs: 'Drilling jigs & chucks' } },
  { id: 'tubes-refills', name: 'Tubes, Refills & Parts', nav: 'Tubes & Refills', blurb: 'Replacement tubes, refills, nibs and mechanisms. The bits you run out of.', img: 'pens-notebook', art: { t: 'refills', n: 5 },
    subs: { tubes: 'Replacement tubes', refills: 'Refills & ink', parts: 'Mechanisms & spares' } },
  { id: 'blanks', name: 'Pen & Bowl Blanks', nav: 'Blanks', blurb: 'NZ native and NZ-grown timbers, exotic hardwoods, stabilised burl and acrylic.', img: 'bowl-spalted-oak', art: { t: 'blank', n: 3, mats: ['wood:rimu', 'wood:kauri', 'acrylic:#1b5f7a,#e9d8a6'] },
    subs: { native: 'NZ native & NZ-grown', exotic: 'Exotic & stabilised', acrylic: 'Acrylic & resin', bowl: 'Bowl blanks', bundles: 'Bundles' } },
  { id: 'turning-tools', name: 'Turning Tools', blurb: 'HSS gouges, skews, parting tools, carbide tools and replacement inserts, plus chucks and centres.', img: 'turning-bowl', art: { t: 'tool', k: 'gouge' },
    subs: { gouges: 'Gouges', skews: 'Skews, scrapers & parting', carbide: 'Carbide tools & inserts', lathe: 'Chucks & centres' } },
  { id: 'abrasives', name: 'Abrasives', blurb: 'Cloth-backed rolls, hook-and-loop discs and micro-mesh, from P80 to a mirror finish.', img: 'turning-hollowing', art: { t: 'roll', col: '#c79a4f', grit: 'P240' },
    subs: { rolls: 'Cloth-backed rolls', discs: 'Hook & loop discs', mesh: 'Micro-mesh & pads', sanding: 'Arbors & interface pads' } },
  { id: 'glues-finishes', name: 'Glues & Finishes', blurb: 'CA glue, epoxy, inlay, friction polish, waxes and food-safe oils.', img: 'bowl-turquoise', art: { t: 'bottle', label: 'CA', col: '#2b5f8a', sub: 'THIN' },
    subs: { ca: 'CA glue & activator', epoxy: 'Epoxy & inlay', polish: 'Friction polish & wax', buffing: 'Buffing & polishes', sealers: 'Sealers & oils' } },
  { id: 'presentation', name: 'Boxes & Display', blurb: 'Gift boxes, sleeves and display stands to finish the job and sell your work.', img: 'pens-walnut', art: { t: 'box' },
    subs: { boxes: 'Pen boxes & sleeves', display: 'Display stands & cases' } },
];

const PLATE = {
  std: [['24k Gold', 0], ['Chrome', 0], ['Gunmetal', .6], ['Black Titanium', 1.5], ['Rose Gold', 1], ['Antique Brass', .6]],
  four: [['Chrome', 0], ['Gunmetal', 0], ['24k Gold', 1], ['Black Titanium', 2]],
  prem: [['Platinum', 0], ['Black Titanium', 0], ['Titanium Gold', 4], ['Rose Gold', 4]],
  three: [['Chrome', 0], ['24k Gold', 0], ['Gunmetal', 0]],
};
const GRITS = ['P80', 'P120', 'P180', 'P240', 'P320', 'P400', 'P600'].map(g => [g, 0]);
export const GRIT_COL = { P80: '#7a4f2a', P120: '#a0632e', P180: '#b9803f', P240: '#c79a4f', P320: '#5d8fc4', P400: '#4f72b0', P600: '#7d5ba6' };
const PACK5 = (d) => [['Single', 0], ['5 pack', d, 5]];

// p(cat, sub, code, name, price, opts)
// opts: w shipping weight in grams (use the cubic weight for big, light items), v variants [[label, price delta, weight ×]],
//       vn variant option name, vk art prop set by variant, f facets, s extra specs, a art spec, d description,
//       needs [codes] parts needed to make it, spares [codes] replacement tubes/refills/parts, doc instructions PDF URL,
//       badge, rc (repeat consumable). Stock is not set here: it comes from assets/stock.csv (see applyStock).
const p = (cat, sub, code, name, price, o = {}) => ({ cat, sub, code, name, price, ...o });

const RAW = [
  // ---------------- PEN KITS ----------------
  p('pen-kits', 'twist', 'PK-SLM', 'Slimline Twist Pen Kit', 7.90, { w: 45, spares: ['TR-T7', 'TR-RC', 'TR-MSL', 'TR-CLP'], v: PLATE.std, vn: 'Plating', vk: 'm', badge: 'Best seller', a: { t: 'pen', k: 'slimline', b: 'wood:rimu' }, f: { Mechanism: 'Twist', 'Tube size': '7mm', Refill: 'Cross-style' }, s: { 'Finished length': '~135mm', 'Blank size': '2 × 52mm, 15mm square' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2'], d: 'The classic first pen and still the best value to turn. Slim profile, smooth twist mechanism and a centre band that hides small fit errors. Great for showing off a blank.' }),
  p('pen-kits', 'twist', 'PK-SLP', 'Slimline Pro Twist Pen Kit', 14.90, { w: 45, spares: ['TR-RC'], v: PLATE.four, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'streamline', b: 'wood:kauri' }, f: { Mechanism: 'Twist', 'Tube size': '10.5mm', Refill: 'Cross-style' }, s: { 'Finished length': '~138mm', 'Blank size': '2 × 55mm, 17mm square' }, needs: ['TL-BU-SLP', 'TL-DB-105', 'TL-MD2'], d: 'A fuller-bodied slimline with a heavier feel in the hand and a wider barrel for figured timbers and acrylics.' }),
  p('pen-kits', 'twist', 'PK-CIG', 'Cigar Twist Pen Kit', 15.90, { w: 45, spares: ['TR-T105', 'TR-RC'], v: PLATE.four, vn: 'Plating', vk: 'm', badge: 'Best seller', a: { t: 'pen', k: 'cigar', b: 'wood:puriri' }, f: { Mechanism: 'Twist', 'Tube size': '10.5mm', Refill: 'Cross-style' }, s: { 'Finished length': '~140mm', 'Blank size': '2 × 55mm, 19mm square' }, needs: ['TL-BU-CIG', 'TL-DB-105', 'TL-MD2'], d: 'A generous cigar profile with a grooved centre band. Good for burls and segmented blanks, and a dependable seller at markets.' }),
  p('pen-kits', 'twist', 'PK-KAI', 'Kaikōura Heavyweight Twist Pen Kit', 22.90, { w: 45, spares: ['TR-RP', 'TR-RG'], v: [['Black Titanium', 0], ['Rose Gold', 0], ['Chrome', -2]], vn: 'Plating', vk: 'm', badge: 'New', a: { t: 'pen', k: 'cigar', b: 'wood:swampkauri' }, f: { Mechanism: 'Twist', 'Tube size': '12mm', Refill: 'Parker-style' }, s: { 'Finished length': '~142mm', 'Weight (assembled)': '~38g' }, needs: ['TL-BU-KAI', 'TL-DB-12', 'TL-MD2'], d: 'A weighty executive twist pen that takes a Parker-style refill. The wide barrel suits swamp kauri and other dense timbers.' }),
  p('pen-kits', 'click', 'PK-BLT', 'Bolt Action Pen Kit', 21.90, { w: 45, spares: ['TR-T95', 'TR-RP', 'TR-RG'], v: PLATE.std.slice(0, 5), vn: 'Plating', vk: 'm', badge: 'Best seller', a: { t: 'pen', k: 'bolt', b: 'wood:walnut' }, f: { Mechanism: 'Bolt action', 'Tube size': '9.5mm', Refill: 'Parker-style' }, s: { 'Finished length': '~142mm', 'Blank size': '2 × 60mm, 19mm square' }, needs: ['TL-BU-BLT', 'TL-DB-95', 'TL-MD2'], d: 'A rifle-style bolt that works the refill, with a clip shaped like a cartridge. A popular gift for hunters and farmers.' }),
  p('pen-kits', 'click', 'PK-MBL', 'Mini Bolt Action Pen Kit', 17.90, { w: 45, spares: ['TR-T95', 'TR-RP', 'TR-RG'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'bolt', b: 'wood:matai' }, f: { Mechanism: 'Bolt action', 'Tube size': '9.5mm', Refill: 'Parker-style' }, s: { 'Finished length': '~118mm' }, needs: ['TL-BU-BLT', 'TL-DB-95', 'TL-MD2'], d: 'All the bolt-action character in a pocket-friendly length.' }),
  p('pen-kits', 'click', 'PK-CLK', 'Coromandel Click Pen Kit', 12.90, { w: 45, spares: ['TR-RP', 'TR-RG', 'TR-SPR'], v: [['Chrome', 0], ['Gunmetal', 0], ['Black Chrome', 1]], vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'click', b: 'wood:totara' }, f: { Mechanism: 'Click', 'Tube size': '8.5mm', Refill: 'Parker-style' }, s: { 'Finished length': '~140mm', 'Blank size': '1 × 75mm, 16mm square' }, needs: ['TL-BU-CLK', 'TL-DB-85', 'TL-MD2'], d: 'A single-tube click pen with a metal upper and a positive click. Quick to turn and easy to batch.' }),
  p('pen-kits', 'click', 'PK-TRD', 'Tradesman Click Pen Kit', 18.90, { w: 45, spares: ['TR-RP', 'TR-RG', 'TR-SPR'], v: [['Gunmetal', 0], ['Chrome', 0], ['Black Titanium', 1.5]], vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'click', b: 'wood:ebony' }, f: { Mechanism: 'Click', 'Tube size': '8.5mm', Refill: 'Parker-style' }, s: { 'Finished length': '~142mm' }, needs: ['TL-BU-CLK', 'TL-DB-85', 'TL-MD2'], d: 'A heavier click pen with a reinforced clip. Built for the ute dashboard and the workshop apron.' }),
  p('pen-kits', 'click', 'PK-RSL', 'Retractable Slimline Click Kit', 9.90, { w: 45, spares: ['TR-T7', 'TR-RC', 'TR-SPR', 'TR-CLP'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'slimline', b: 'wood:maple' }, f: { Mechanism: 'Click', 'Tube size': '7mm', Refill: 'Cross-style' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2'], d: 'Slimline proportions with a click-top mechanism. Uses the same bushings and drill as the Slimline Twist.' }),
  p('pen-kits', 'fountain', 'PK-HRB', 'Harbour Rollerball Pen Kit', 34.90, { w: 45, spares: ['TR-T12', 'TR-RR'], v: PLATE.four, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'rollerball', b: 'acrylic:#1b5f7a,#e9d8a6' }, f: { Mechanism: 'Rollerball', 'Tube size': '12mm', Refill: 'Euro-style rollerball' }, s: { 'Finished length': '~140mm capped', Cap: 'Push-on, threaded body' }, needs: ['TL-BU-HAR', 'TL-DB-12', 'TL-MD2'], d: 'A capped rollerball with a threaded section and a smooth ceramic refill. A step up from twist kits.' }),
  p('pen-kits', 'fountain', 'PK-HFP', 'Harbour Fountain Pen Kit', 39.90, { w: 45, spares: ['TR-T12', 'TR-INK', 'TR-CNV', 'TR-NIB'], v: PLATE.four, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'fountain', b: 'wood:bubinga' }, f: { Mechanism: 'Fountain', 'Tube size': '12mm', Refill: 'International cartridge' }, s: { Nib: '#5 steel, medium (iridium tipped)', Includes: 'Converter + 1 cartridge' }, needs: ['TL-BU-HAR', 'TL-DB-12', 'TL-MD2'], d: 'The fountain sibling of the Harbour rollerball, with a #5 steel nib and a converter so you can use bottled ink.' }),
  p('pen-kits', 'fountain', 'PK-MER', 'Meridian Fountain Pen Kit', 64.90, { w: 45, spares: ['TR-INK', 'TR-CNV'], v: PLATE.prem, vn: 'Plating', vk: 'm', badge: 'New', a: { t: 'pen', k: 'fountain', b: 'burl:#7c3f1d' }, f: { Mechanism: 'Fountain', 'Tube size': '14.5mm', Refill: 'International cartridge' }, s: { Nib: '#6 steel, two-tone, fine/medium', Includes: 'Converter, threaded cap' }, needs: ['TL-BU-MER', 'TL-DB-145', 'TL-MD2'], d: 'Our premium fountain kit: threaded cap, #6 two-tone nib and a heavy, balanced body for your best blanks.' }),
  p('pen-kits', 'fountain', 'PK-MRB', 'Meridian Rollerball Pen Kit', 59.90, { w: 45, spares: ['TR-RR'], v: PLATE.prem, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'rollerball', b: 'wood:ebony' }, f: { Mechanism: 'Rollerball', 'Tube size': '14.5mm', Refill: 'Euro-style rollerball' }, needs: ['TL-BU-MER', 'TL-DB-145', 'TL-MD2'], d: 'Meridian hardware with a rollerball refill, for people who prefer not to use a fountain pen.' }),
  p('pen-kits', 'pencils', 'PK-PC5', 'Slimline Pencil Kit 0.5mm', 9.90, { w: 45, spares: ['TR-T7', 'TR-CLP'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'pencil', b: 'wood:olive' }, f: { Mechanism: 'Pencil', 'Tube size': '7mm', Refill: '0.5mm lead' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2'], d: 'A twist-advance mechanical pencil that matches the Slimline pen. Turn the two as a set.' }),
  p('pen-kits', 'pencils', 'PK-PC7', 'Slimline Pencil Kit 0.7mm', 9.90, { w: 45, spares: ['TR-T7', 'TR-CLP'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'pencil', b: 'wood:walnut' }, f: { Mechanism: 'Pencil', 'Tube size': '7mm', Refill: '0.7mm lead' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2'], d: 'The 0.7mm version, with a sturdier lead for drafting and the workshop.' }),
  p('pen-kits', 'pencils', 'PK-STY', 'Stylus Twist Pen Kit', 12.90, { w: 45, spares: ['TR-T7', 'TR-RC', 'TR-MSL'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'pen', k: 'stylus', b: 'wood:rewarewa' }, f: { Mechanism: 'Stylus', 'Tube size': '7mm', Refill: 'Cross-style' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2'], d: 'A ballpoint with a capacitive stylus tip for phones and tablets.' }),
  p('pen-kits', 'pencils', 'PK-PPS', 'Slimline Pen & Pencil Set Kit', 16.90, { w: 80, spares: ['TR-T7', 'TR-RC', 'TR-MSL', 'TR-CLP'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'penPair', k: 'slimline', k2: 'pencil', b: 'wood:kauri' }, f: { Mechanism: 'Twist', 'Tube size': '7mm', Refill: 'Cross-style' }, s: { Includes: '1 pen kit + 1 0.5mm pencil kit' }, needs: ['TL-BU-SLM', 'TL-DB-7', 'TL-MD2', 'PR-BXV'], d: 'A matched pen and pencil from one blank, ready for a two-pen gift box.' }),
  p('pen-kits', 'packs', 'PK-SLM10', 'Slimline Twist Pen Kit 10 Pack', 64.90, { w: 450, spares: ['TR-T7', 'TR-RC', 'TR-MSL'], v: [['Mixed platings', 0], ['All 24k Gold', 0], ['All Chrome', 0]], vn: 'Mix', badge: 'Value pack', a: { t: 'penKit', k: 'slimline', m: '24k Gold' }, f: { Mechanism: 'Twist', 'Tube size': '7mm', Refill: 'Cross-style', Pack: '10' }, needs: ['TL-BU-SLM', 'TL-DB-7'], rc: true, d: 'Ten Slimline kits at a better price per kit. Suits club nights, school classes and market stock.' }),
  p('pen-kits', 'packs', 'PK-SLM25', 'Slimline Twist Pen Kit 25 Pack', 149.00, { w: 1100, spares: ['TR-T7', 'TR-RC', 'TR-MSL'], v: [['Mixed platings', 0], ['All 24k Gold', 0], ['All Chrome', 0]], vn: 'Mix', badge: 'Value pack', a: { t: 'penKit', k: 'slimline', m: 'Chrome' }, f: { Mechanism: 'Twist', 'Tube size': '7mm', Refill: 'Cross-style', Pack: '25' }, needs: ['TL-BU-SLM', 'TL-DB-7'], rc: true, d: 'Club and teaching quantity. Works out under $6 a kit.' }),
  p('pen-kits', 'packs', 'PK-BLT5', 'Bolt Action Pen Kit 5 Pack', 99.00, { w: 300, spares: ['TR-T95', 'TR-RP'], v: [['Mixed platings', 0], ['All Gunmetal', 0]], vn: 'Mix', badge: 'Value pack', a: { t: 'penKit', k: 'bolt', m: 'Gunmetal' }, f: { Mechanism: 'Bolt action', 'Tube size': '9.5mm', Refill: 'Parker-style', Pack: '5' }, needs: ['TL-BU-BLT', 'TL-DB-95'], d: 'Five bolt-action kits, for the Christmas rush.' }),
  p('pen-kits', 'packs', 'PK-START', 'Pen Turning Starter Set', 189.00, { w: 1800, spares: ['TR-T7', 'TR-RC'], badge: 'Starter', a: { t: 'box', lining: '#2f5d4a' }, f: { Mechanism: 'Twist', 'Tube size': '7mm', Pack: 'Set' }, s: { Includes: 'MT2 mandrel, slimline bushings, 7mm brad-point bit, 5 slimline kits, 5 NZ native blanks, thin CA, friction polish' }, needs: ['TL-BTR', 'AB-MM'], d: 'Everything you need to turn your first five pens, except the lathe. We picked the parts so they all fit together.' }),

  // ---------------- PROJECT KITS ----------------
  p('project-kits', 'stoppers', 'PJ-BST', 'Stainless Bottle Stopper Kit', 12.90, { w: 90, badge: 'Best seller', a: { t: 'stopper', b: 'wood:rimu' }, f: { Material: '304 stainless', Fixing: '3/8"-16 stud' }, s: { 'Drill / tap': '8.5mm drill, 3/8"-16 tap' }, needs: ['TL-BSM', 'TL-DB-85'], d: 'A food-grade 304 stainless stopper with a ribbed seal that fits most wine and spirit bottles.' }),
  p('project-kits', 'stoppers', 'PJ-BSC', 'Chrome Bottle Stopper Kit (O-ring)', 8.90, { w: 70, a: { t: 'stopper', m: 'Chrome', b: 'wood:totara' }, f: { Material: 'Chrome-plated brass', Fixing: '3/8"-16 stud' }, needs: ['TL-BSM', 'TL-DB-85'], d: 'A budget stopper with twin O-ring seals.' }),
  p('project-kits', 'stoppers', 'PJ-BS10', 'Stainless Bottle Stopper Kit 10 Pack', 109.00, { w: 650, badge: 'Value pack', a: { t: 'stopper', b: 'wood:puriri' }, f: { Material: '304 stainless', Fixing: '3/8"-16 stud', Pack: '10' }, needs: ['TL-BSM'], rc: true, d: 'Ten stainless stoppers at the trade price.' }),
  p('project-kits', 'keyrings', 'PJ-KRG', 'Key Ring Kit', 5.90, { w: 25, spares: ['TR-T7'], v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'keyring', b: 'wood:kauri' }, f: { 'Tube size': '7mm' }, needs: ['TL-BU-SLM', 'TL-DB-7'], d: 'A good way to use offcuts from pen blanks. Uses the 7mm slimline bushings.' }),
  p('project-kits', 'keyrings', 'PJ-BOP', 'Bottle Opener Kit', 14.90, { w: 110, a: { t: 'handleTool', k: 'opener', b: 'wood:matai' }, f: { Material: 'Stainless' }, needs: ['TL-DB-95'], d: 'A heavy stainless opener head on a turned handle.' }),
  p('project-kits', 'kitchen', 'PJ-PZC', 'Pizza Cutter Kit', 24.90, { w: 160, a: { t: 'handleTool', k: 'pizza', b: 'wood:rimu' }, f: { Material: 'Stainless' }, d: 'A 65mm stainless wheel that comes apart for cleaning. Turn a handle that suits the kitchen.' }),
  p('project-kits', 'kitchen', 'PJ-CHK', 'Cheese Knife Kit', 19.90, { w: 120, a: { t: 'handleTool', k: 'cheese', b: 'wood:olive' }, f: { Material: 'Stainless' }, d: 'A holed blade so soft cheese doesn\'t stick. A good pair for a turned platter.' }),
  p('project-kits', 'kitchen', 'PJ-CRK', 'Corkscrew Kit', 21.90, { w: 130, a: { t: 'handleTool', k: 'corkscrew', b: 'wood:walnut' }, f: { Material: 'Stainless' }, d: 'A T-handle corkscrew with a five-turn worm.' }),
  p('project-kits', 'desk', 'PJ-LOP', 'Letter Opener Kit', 11.90, { w: 50, spares: ['TR-T7'], v: [['Chrome', 0], ['24k Gold', 0]], vn: 'Plating', vk: 'cap', a: { t: 'handleTool', k: 'letter', b: 'wood:bubinga' }, f: { 'Tube size': '7mm' }, needs: ['TL-BU-SLM', 'TL-DB-7'], d: 'Turns on the slimline mandrel. Good for using up short blanks.' }),
  p('project-kits', 'desk', 'PJ-MAG', 'Magnifier Kit', 19.90, { w: 130, a: { t: 'handleTool', k: 'magnifier', b: 'wood:maple' }, f: { Material: 'Chrome / glass' }, d: 'A 50mm glass lens on a turned handle. Readers and stamp collectors like these.' }),
  p('project-kits', 'desk', 'PJ-RZR', 'Safety Razor Kit', 34.90, { w: 120, a: { t: 'handleTool', k: 'razor', b: 'wood:ebony' }, f: { Material: 'Chrome-plated brass' }, s: { Blade: 'Standard double-edge' }, d: 'A double-edge safety razor head with a threaded handle insert.' }),
  p('project-kits', 'desk', 'PJ-SRP', 'Seam Ripper Kit', 9.90, { w: 30, a: { t: 'handleTool', k: 'ripper', b: 'wood:rewarewa' }, d: 'A small, quick gift for quilters and sewers.' }),
  p('project-kits', 'desk', 'PJ-ATM', 'Perfume Atomiser Kit', 16.90, { w: 50, v: [['Chrome', 0], ['24k Gold', 0]], vn: 'Plating', vk: 'm', a: { t: 'atomiser', b: 'wood:totara' }, d: 'A refillable 5ml atomiser in a turned sleeve, small enough for a handbag.' }),

  // ---------------- PEN MAKING TOOLS ----------------
  p('pen-tools', 'mandrels', 'TL-MD2', 'Adjustable Pen Mandrel, MT2', 59.90, { w: 450, v: [['MT2', 0], ['MT1', -5, .8]], vn: 'Morse taper', badge: 'Best seller', a: { t: 'mandrel' }, f: { 'Morse taper': 'MT2', 'Rod size': '7mm' }, s: { 'Max length': '~165mm between nut and taper' }, needs: ['TL-MDS'], d: 'A hardened 7mm rod with an adjustable drive. Turns every 7mm kit we sell and, with the right bushings, most of the others.' }),
  p('pen-tools', 'mandrels', 'TL-MDS', 'Mandrel Saver Live Centre', 49.90, { w: 420, a: { t: 'centre' }, f: { 'Morse taper': 'MT2' }, d: 'Supports the mandrel tip with a 60° cone so it stops whipping, and your barrels come out round.' }),
  p('pen-tools', 'mandrels', 'TL-BSM', 'Bottle Stopper Chuck, MT2', 34.90, { w: 260, a: { t: 'collet' }, f: { 'Morse taper': 'MT2', Fixing: '3/8"-16 stud' }, d: 'Threads straight into the stopper blank so you can turn it in one hold.' }),
  p('pen-tools', 'bushings', 'TL-BU-SLM', 'Slimline Bushings (3 pc)', 9.90, { w: 30, badge: 'Best seller', a: { t: 'bushings', set: [[30, 9, 8], [46, 9.5, 9.5], [30, 8, 9]] }, f: { 'Fits kit': 'Slimline', 'Tube size': '7mm' }, s: { Fits: 'Slimline twist, slimline click, pencils, stylus, key ring, letter opener' }, rc: true, d: 'Hardened steel bushings sized for all our 7mm slimline-family kits. They do wear, so keep a spare set.' }),
  p('pen-tools', 'bushings', 'TL-BU-SLP', 'Slimline Pro Bushings (3 pc)', 11.90, { w: 30, a: { t: 'bushings', set: [[32, 10, 9], [48, 10.5, 10.5], [32, 9, 10]] }, f: { 'Fits kit': 'Slimline Pro', 'Tube size': '10.5mm' }, d: 'Sized for the Slimline Pro twist kit.' }),
  p('pen-tools', 'bushings', 'TL-BU-CIG', 'Cigar Bushings (3 pc)', 12.90, { w: 30, a: { t: 'bushings', set: [[34, 12, 11], [52, 13, 13], [34, 11, 12]] }, f: { 'Fits kit': 'Cigar', 'Tube size': '10.5mm' }, d: 'Sized for the Cigar twist kit.' }),
  p('pen-tools', 'bushings', 'TL-BU-KAI', 'Kaikōura Bushings (3 pc)', 12.90, { w: 30, a: { t: 'bushings', set: [[34, 13, 12], [52, 13.5, 13.5], [34, 12, 13]] }, f: { 'Fits kit': 'Kaikōura', 'Tube size': '12mm' }, d: 'Sized for the Kaikōura heavyweight twist kit.' }),
  p('pen-tools', 'bushings', 'TL-BU-BLT', 'Bolt Action Bushings (4 pc)', 12.90, { w: 30, a: { t: 'bushings' }, f: { 'Fits kit': 'Bolt action', 'Tube size': '9.5mm' }, s: { Fits: 'Bolt Action, Mini Bolt Action' }, d: 'Fits both bolt-action kits.' }),
  p('pen-tools', 'bushings', 'TL-BU-CLK', 'Click Pen Bushings (2 pc)', 11.90, { w: 30, a: { t: 'bushings', set: [[40, 10, 9.5], [40, 10.5, 10]] }, f: { 'Fits kit': 'Click', 'Tube size': '8.5mm' }, s: { Fits: 'Coromandel Click, Tradesman Click' }, d: 'Fits the single-tube click kits.' }),
  p('pen-tools', 'bushings', 'TL-BU-HAR', 'Harbour Bushings (4 pc)', 14.90, { w: 30, a: { t: 'bushings', set: [[30, 12, 12], [46, 13, 12.5], [46, 12.5, 13], [30, 12, 12]] }, f: { 'Fits kit': 'Harbour', 'Tube size': '12mm' }, s: { Fits: 'Harbour Rollerball, Harbour Fountain' }, d: 'Fits both Harbour kits.' }),
  p('pen-tools', 'bushings', 'TL-BU-MER', 'Meridian Bushings (4 pc)', 16.90, { w: 30, a: { t: 'bushings', set: [[30, 14, 14], [46, 15, 14.5], [46, 14.5, 15], [30, 14, 14]] }, f: { 'Fits kit': 'Meridian', 'Tube size': '14.5mm' }, d: 'Fits both Meridian kits.' }),
  p('pen-tools', 'drills', 'TL-DB-7', '7mm Brad Point Drill Bit', 11.90, { w: 50, badge: 'Best seller', a: { t: 'drill', d: 7 }, f: { 'Drill size': '7mm', Type: 'Brad point HSS' }, s: { Length: '150mm (long series)' }, rc: true, d: 'A long-series HSS brad-point bit that drills straight, clean holes for 7mm tubes.' }),
  p('pen-tools', 'drills', 'TL-DB-85', '8.5mm Brad Point Drill Bit', 13.90, { w: 50, a: { t: 'drill', d: 8.5, label: '8.5mm' }, f: { 'Drill size': '8.5mm', Type: 'Brad point HSS' }, d: 'For click kits and 3/8"-16 stopper tapping.' }),
  p('pen-tools', 'drills', 'TL-DB-95', '9.5mm (3/8") Brad Point Drill Bit', 13.90, { w: 50, a: { t: 'drill', d: 9.5, label: '3/8"' }, f: { 'Drill size': '9.5mm', Type: 'Brad point HSS' }, d: 'For the bolt-action kits.' }),
  p('pen-tools', 'drills', 'TL-DB-105', '10.5mm (27/64") Brad Point Drill Bit', 14.90, { w: 50, a: { t: 'drill', d: 10.5, label: '27/64"' }, f: { 'Drill size': '10.5mm', Type: 'Brad point HSS' }, d: 'For the Slimline Pro and Cigar kits.' }),
  p('pen-tools', 'drills', 'TL-DB-12', '12mm Brad Point Drill Bit', 15.90, { w: 50, a: { t: 'drill', d: 12 }, f: { 'Drill size': '12mm', Type: 'Brad point HSS' }, d: 'For the Harbour and Kaikōura kits.' }),
  p('pen-tools', 'drills', 'TL-DB-145', '14.5mm Brad Point Drill Bit', 18.90, { w: 70, a: { t: 'drill', d: 14.5, label: '14.5mm' }, f: { 'Drill size': '14.5mm', Type: 'Brad point HSS' }, d: 'For the Meridian kits.' }),
  p('pen-tools', 'drills', 'TL-DBSET', 'Pen Drill Bit Set (7 pc)', 79.00, { w: 480, badge: 'Value pack', a: { t: 'bag', label: 'DRILL SET', m: 'Steel' }, f: { 'Drill size': 'Set', Type: 'Brad point HSS' }, s: { Includes: '7, 8.5, 9.5, 10.5, 12, 12.5, 14.5mm' }, d: 'All seven of our kit sizes in a storage case. Cheaper than buying them as you go.' }),
  p('pen-tools', 'trimming', 'TL-BTR', 'Barrel Trimmer Set with 5 Pilots', 44.90, { w: 350, badge: 'Best seller', a: { t: 'trimmer' }, f: { Type: 'Barrel trimmer' }, s: { Pilots: '7, 8.5, 9.5, 10.5, 12mm' }, d: 'Squares blank ends to the tube for gap-free joints. Fits a drill or the lathe.' }),
  p('pen-tools', 'trimming', 'TL-PRS', 'Bench Pen Press', 119.00, { w: 7000, a: { t: 'press' }, f: { Type: 'Press' }, d: 'A lever-action press that seats fittings square without crushing barrels. Includes nylon-faced pads.' }),
  p('pen-tools', 'trimming', 'TL-DIS', 'Pen Disassembly Rod Set', 29.90, { w: 250, a: { t: 'rods' }, f: { Type: 'Disassembly' }, d: 'Five stepped punch rods for knocking out a mis-pressed fitting without marking the barrel.' }),
  p('pen-tools', 'trimming', 'TL-TIT', 'Tube Insertion Tool Set', 19.90, { w: 200, a: { t: 'rods' }, f: { Type: 'Assembly' }, d: 'Pushes tubes in with CA glue without getting it on your fingers. One tool per tube size.' }),
  p('pen-tools', 'jigs', 'TL-VSE', 'Pen Blank Drilling Vise', 69.90, { w: 1800, a: { t: 'vise' }, f: { Type: 'Drilling jig' }, d: 'Self-centring V-jaws hold square and round blanks upright on the drill press.' }),
  p('pen-tools', 'jigs', 'TL-COL', 'Collet Chuck, MT2', 129.00, { w: 1500, a: { t: 'collet' }, f: { Type: 'Chuck', 'Morse taper': 'MT2' }, s: { Collets: '6 included, 3–20mm' }, d: 'Drill blanks on the lathe for dead-centre holes, then hold small work for finishing.' }),
  p('pen-tools', 'jigs', 'TL-CEN', 'Pen Blank Centre Finder', 24.90, { w: 150, a: { t: 'bag', label: 'CENTRE', m: 'Satin Nickel' }, f: { Type: 'Marking' }, d: 'Marks the centre of square and round blanks before drilling.' }),

  // ---------------- TUBES, REFILLS & PARTS ----------------
  p('tubes-refills', 'tubes', 'TR-T7', '7mm Replacement Brass Tubes', 9.90, { w: 40, v: [['10 pack', 0], ['50 pack', 31, 5]], vn: 'Pack', badge: 'Restock favourite', a: { t: 'tubes' }, f: { 'Tube size': '7mm', 'Fits kit': 'Slimline' }, s: { Length: '52mm' }, rc: true, d: 'For blowouts, spares and kitless pens. Lightly scuff before gluing.' }),
  p('tubes-refills', 'tubes', 'TR-T105', '10.5mm Replacement Tubes, Cigar', 14.90, { w: 60, v: [['5 pair', 0], ['20 pair', 39, 4]], vn: 'Pack', a: { t: 'tubes', n: 4 }, f: { 'Tube size': '10.5mm', 'Fits kit': 'Cigar' }, rc: true, d: 'Matched pairs for the Cigar kit.' }),
  p('tubes-refills', 'tubes', 'TR-T95', 'Bolt Action Replacement Tubes', 14.90, { w: 60, v: [['5 pair', 0]], vn: 'Pack', a: { t: 'tubes', n: 4 }, f: { 'Tube size': '9.5mm', 'Fits kit': 'Bolt action' }, rc: true, d: 'Matched pairs for Bolt Action and Mini Bolt kits.' }),
  p('tubes-refills', 'tubes', 'TR-T12', '12mm Replacement Tubes, Harbour', 16.90, { w: 70, v: [['5 pair', 0]], vn: 'Pack', a: { t: 'tubes', n: 4 }, f: { 'Tube size': '12mm', 'Fits kit': 'Harbour' }, rc: true, d: 'Matched pairs for the Harbour rollerball and fountain kits.' }),
  p('tubes-refills', 'refills', 'TR-RC', 'Cross-style Ballpoint Refills (5 pk)', 9.90, { w: 25, v: [['Black', 0], ['Blue', 0]], vn: 'Ink', vk: 'ink', badge: 'Restock favourite', a: { t: 'refills' }, f: { Refill: 'Cross-style', 'Fits kit': 'Slimline' }, s: { Fits: 'Slimline, Slimline Pro, Cigar, Stylus, Pen & Pencil set' }, rc: true, d: 'Smooth medium-point refills. Customers come back for these, so stock a few for after-sales service.' }),
  p('tubes-refills', 'refills', 'TR-RP', 'Parker-style G2 Ballpoint Refills (5 pk)', 14.90, { w: 25, v: [['Black', 0], ['Blue', 0]], vn: 'Ink', vk: 'ink', a: { t: 'refills', ink: '#111' }, f: { Refill: 'Parker-style', 'Fits kit': 'Bolt action' }, s: { Fits: 'Bolt Action, Mini Bolt, Click kits, Kaikōura' }, rc: true, d: 'The standard large-capacity refill. Fits the bolt-action, click and Kaikōura kits.' }),
  p('tubes-refills', 'refills', 'TR-RG', 'Parker-style Gel Refills (5 pk)', 16.90, { w: 25, v: [['Black', 0], ['Blue', 0]], vn: 'Ink', vk: 'ink', a: { t: 'refills', plastic: true, ink: '#111' }, f: { Refill: 'Parker-style' }, rc: true, d: 'A gel-ink alternative in the same Parker-style format, for a smoother line.' }),
  p('tubes-refills', 'refills', 'TR-RR', 'Euro-style Ceramic Rollerball Refills (3 pk)', 17.90, { w: 25, v: [['Black', 0], ['Blue', 0]], vn: 'Ink', vk: 'ink', a: { t: 'refills', n: 3, ink: '#111' }, f: { Refill: 'Euro-style rollerball', 'Fits kit': 'Harbour' }, s: { Fits: 'Harbour & Meridian rollerballs' }, rc: true, d: 'A ceramic-ball rollerball refill with a 0.7mm line.' }),
  p('tubes-refills', 'refills', 'TR-INK', 'International Short Ink Cartridges (12 pk)', 8.90, { w: 30, v: [['Black', 0], ['Blue', 0], ['Blue-black', 0]], vn: 'Ink', vk: 'ink', a: { t: 'refills', plastic: true, n: 6, ink: '#1f4e8c' }, f: { Refill: 'International cartridge' }, rc: true, d: 'Standard international cartridges for the Harbour and Meridian fountain kits.' }),
  p('tubes-refills', 'refills', 'TR-CNV', 'Fountain Pen Converter (International)', 6.90, { w: 10, a: { t: 'refills', plastic: true, n: 1, ink: '#b98f2e' }, f: { Refill: 'International cartridge' }, d: 'A piston converter so you can fill from bottled ink.' }),
  p('tubes-refills', 'parts', 'TR-MSL', 'Slimline Twist Mechanisms (5 pk)', 9.90, { w: 40, a: { t: 'bag', label: 'MECH ×5' }, f: { 'Fits kit': 'Slimline' }, rc: true, d: 'Replacement transmissions for slimline-family kits.' }),
  p('tubes-refills', 'parts', 'TR-NIB', 'Steel #5 Nib Unit', 14.90, { w: 15, v: [['Fine', 0], ['Medium', 0], ['Broad', 0]], vn: 'Nib', a: { t: 'nib', m: '24k Gold' }, f: { 'Fits kit': 'Harbour' }, d: 'A complete nib and feed unit, so a customer can change line width on a Harbour fountain pen.' }),
  p('tubes-refills', 'parts', 'TR-SPR', 'Click Mechanism Springs (10 pk)', 4.90, { w: 10, a: { t: 'bag', label: 'SPRINGS', spring: true }, f: { 'Fits kit': 'Click' }, rc: true, d: 'Spare springs for click and retractable kits.' }),
  p('tubes-refills', 'parts', 'TR-CLP', 'Replacement Slimline Clips (5 pk)', 6.90, { w: 30, v: PLATE.three, vn: 'Plating', vk: 'm', a: { t: 'bag', label: 'CLIPS ×5' }, f: { 'Fits kit': 'Slimline' }, d: 'For bent clips and after-sales repairs.' }),

  // ---------------- BLANKS ----------------
  p('blanks', 'native', 'BL-RIM', 'Rimu Pen Blank', 6.50, { w: 50, v: PACK5(21.5), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'wood:rimu' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Reclaimed timber' }, rc: true, d: 'Heart rimu in red-brown with dark streaks. Polishes to a deep sheen and is a classic NZ gift timber.' }),
  p('blanks', 'native', 'BL-KAU', 'Swamp Kauri Pen Blank', 12.90, { w: 50, v: PACK5(46), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'wood:swampkauri' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Ancient swamp kauri, legally recovered and certified' }, d: 'Ancient kauri recovered from Northland peat, with a shimmer in the grain. Our best-known blank.' }),
  p('blanks', 'native', 'BL-TOT', 'Tōtara Pen Blank', 6.90, { w: 50, v: PACK5(22), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'wood:totara' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Reclaimed timber' }, d: 'Fine, even grain in a warm pinkish brown.' }),
  p('blanks', 'native', 'BL-MAT', 'Mataī Pen Blank', 7.50, { w: 50, v: PACK5(24), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'wood:matai' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Reclaimed timber' }, d: 'Golden-brown mataī that cuts crisply and takes CA beautifully.' }),
  p('blanks', 'native', 'BL-REW', 'Rewarewa (NZ Honeysuckle) Pen Blank', 8.90, { w: 50, v: PACK5(29), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'speckle:rewarewa' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Reclaimed timber' }, d: 'A dramatic lacewood-style fleck. Seal it before CA to keep the figure crisp.' }),
  p('blanks', 'native', 'BL-PUR', 'Pūriri Pen Blank', 9.90, { w: 50, v: PACK5(34), vn: 'Pack', badge: 'NZ native', a: { t: 'blank', b: 'wood:puriri' }, f: { Material: 'Timber', Origin: 'NZ native' }, s: { Size: '20 × 20 × 130mm', Source: 'Windfall timber' }, d: 'Dense olive-brown pūriri, often with puriri-moth figuring.' }),
  p('blanks', 'native', 'BL-MAC', 'Macrocarpa Pen Blank', 4.90, { w: 50, v: PACK5(16), vn: 'Pack', a: { t: 'blank', b: 'wood:macrocarpa' }, f: { Material: 'Timber', Origin: 'NZ-grown' }, s: { Size: '20 × 20 × 130mm' }, rc: true, d: 'NZ-grown macrocarpa. Fragrant and cheap enough to practise on.' }),
  p('blanks', 'exotic', 'BL-WAL', 'Black Walnut Pen Blank', 5.90, { w: 50, v: PACK5(19), vn: 'Pack', a: { t: 'blank', b: 'wood:walnut' }, f: { Material: 'Timber', Origin: 'Imported' }, s: { Size: '20 × 20 × 130mm' }, d: 'Chocolate-brown walnut that looks good with gold and gunmetal.' }),
  p('blanks', 'exotic', 'BL-OLV', 'Olivewood Pen Blank', 7.90, { w: 50, v: PACK5(26), vn: 'Pack', a: { t: 'blank', b: 'wood:olive' }, f: { Material: 'Timber', Origin: 'Imported' }, s: { Size: '20 × 20 × 130mm' }, d: 'Wild, swirling grain and a lovely smell on the lathe.' }),
  p('blanks', 'exotic', 'BL-EBO', 'Gaboon Ebony Pen Blank', 14.90, { w: 60, a: { t: 'blank', b: 'wood:ebony' }, f: { Material: 'Timber', Origin: 'Imported' }, s: { Size: '20 × 20 × 130mm', Source: 'CITES-compliant supplier' }, d: 'Jet black and glassy when polished. Pairs well with chrome and rhodium.' }),
  p('blanks', 'exotic', 'BL-BUB', 'Bubinga Pen Blank', 6.90, { w: 50, v: PACK5(22), vn: 'Pack', a: { t: 'blank', b: 'wood:bubinga' }, f: { Material: 'Timber', Origin: 'Imported' }, s: { Size: '20 × 20 × 130mm' }, d: 'Red-purple bubinga with a fine ripple.' }),
  p('blanks', 'exotic', 'BL-BRL', 'Stabilised Maple Burl Blank', 18.90, { w: 55, v: [['Teal', 0], ['Amber', 0], ['Crimson', 0]], vn: 'Dye', badge: 'New', a: { t: 'blank', b: 'burl:#1d6b8c' }, f: { Material: 'Stabilised burl', Origin: 'Imported' }, s: { Size: '22 × 22 × 130mm' }, d: 'Vacuum-stabilised and dyed maple burl. Each one is different, and the photo shows the style, not the exact blank.' }),
  p('blanks', 'acrylic', 'BL-AC1', 'Acrylic Pen Blank, Tasman Sea', 8.90, { w: 50, a: { t: 'blank', b: 'acrylic:#1b5f7a,#e9d8a6' }, f: { Material: 'Acrylic' }, s: { Size: '20 × 20 × 130mm' }, d: 'Ocean blues swirled with sand.' }),
  p('blanks', 'acrylic', 'BL-AC2', 'Acrylic Pen Blank, Pōhutukawa', 8.90, { w: 50, badge: 'New', a: { t: 'blank', b: 'acrylic:#a3242c,#f2c14e' }, f: { Material: 'Acrylic' }, s: { Size: '20 × 20 × 130mm' }, d: 'Christmas-tree crimson with gold flecks.' }),
  p('blanks', 'acrylic', 'BL-AC3', 'Acrylic Pen Blank, Pounamu', 9.90, { w: 50, a: { t: 'blank', b: 'acrylic:#2f6b4f,#cfe3b5' }, f: { Material: 'Acrylic' }, s: { Size: '20 × 20 × 130mm' }, d: 'Translucent greens with depth, after the colours of pounamu.' }),
  p('blanks', 'acrylic', 'BL-AC4', 'Acrylic Pen Blank, Black Sand', 8.90, { w: 50, a: { t: 'blank', b: 'acrylic:#1b1b1d,#8a8f94' }, f: { Material: 'Acrylic' }, s: { Size: '20 × 20 × 130mm' }, d: 'West Coast black with silver shimmer.' }),
  p('blanks', 'acrylic', 'BL-HYB', 'Hybrid Resin & Burl Blank', 22.90, { w: 55, a: { t: 'blank', b: 'acrylic:#2a6f9a,#b57a3e' }, f: { Material: 'Hybrid' }, s: { Size: '22 × 22 × 130mm' }, d: 'Burl cast in resin. Each blank is one of a kind.' }),
  p('blanks', 'bowl', 'BL-BWL', 'Macrocarpa Bowl Blank', 24.90, { w: 1500, v: [['150 × 50mm', -8, .35], ['200 × 75mm', 0], ['250 × 75mm', 10, 1.6]], vn: 'Size', a: { t: 'bowlBlank', b: 'wood:macrocarpa' }, f: { Material: 'Timber', Origin: 'NZ-grown' }, d: 'Air-dried NZ macrocarpa rounds, waxed on the end grain.' }),
  p('blanks', 'bowl', 'BL-BWR', 'Rimu Bowl Blank', 44.90, { w: 1300, v: [['200 × 50mm', 0], ['250 × 75mm', 25, 1.9]], vn: 'Size', badge: 'NZ native', a: { t: 'bowlBlank', b: 'wood:rimu' }, f: { Material: 'Timber', Origin: 'NZ native' }, d: 'Reclaimed heart rimu, a real treat for a platter or fruit bowl.' }),
  p('blanks', 'bundles', 'BL-NZ5', 'NZ Native Sampler (5 blanks)', 34.90, { w: 260, badge: 'Kiwi favourite', a: { t: 'blank', n: 5, mats: ['wood:rimu', 'wood:kauri', 'wood:totara', 'wood:matai', 'speckle:rewarewa'] }, f: { Material: 'Timber', Origin: 'NZ native', Pack: '5' }, s: { Includes: 'Rimu, swamp kauri, tōtara, mataī, rewarewa' }, rc: true, d: 'One of each of our core natives. Good for trying them out, and visitors to NZ love them as gifts.' }),
  p('blanks', 'bundles', 'BL-AC10', 'Acrylic Colour Mix (10 blanks)', 69.00, { w: 550, badge: 'Value pack', a: { t: 'blank', n: 4, mats: ['acrylic:#1b5f7a,#e9d8a6', 'acrylic:#a3242c,#f2c14e', 'acrylic:#2f6b4f,#cfe3b5', 'acrylic:#1b1b1d,#8a8f94'] }, f: { Material: 'Acrylic', Pack: '10' }, rc: true, d: 'Ten assorted acrylics, picked to cover a market table.' }),

  // ---------------- TURNING TOOLS ----------------
  p('turning-tools', 'gouges', 'TT-SPG', '3/8" Spindle Gouge, M2 HSS', 89.00, { w: 450, a: { t: 'tool', k: 'gouge' }, f: { Steel: 'M2 HSS', Type: 'Spindle gouge' }, s: { 'Overall length': '410mm', Handle: 'Ash, 250mm' }, d: 'A fingernail-ground spindle gouge for beads, coves and pen barrels.' }),
  p('turning-tools', 'gouges', 'TT-BWG', '1/2" Bowl Gouge, M2 HSS', 129.00, { w: 750, badge: 'Best seller', a: { t: 'tool', k: 'bowl' }, f: { Steel: 'M2 HSS', Type: 'Bowl gouge' }, s: { 'Overall length': '520mm', Flute: 'Parabolic', Handle: 'Ash, 330mm' }, d: 'Parabolic flute, 40/40 grind as supplied. The gouge most bowl turners use for nearly everything.' }),
  p('turning-tools', 'gouges', 'TT-RGH', '3/4" Spindle Roughing Gouge', 109.00, { w: 700, a: { t: 'tool', k: 'bowl' }, f: { Steel: 'M2 HSS', Type: 'Roughing gouge' }, s: { 'Overall length': '450mm' }, d: 'Takes square stock to round, quickly and safely. Spindle work only.' }),
  p('turning-tools', 'skews', 'TT-SKW', '1/2" Oval Skew Chisel', 79.00, { w: 400, a: { t: 'tool', k: 'skew' }, f: { Steel: 'M2 HSS', Type: 'Skew' }, d: 'An oval section that glides on the rest. Gives a planed finish on pen barrels.' }),
  p('turning-tools', 'skews', 'TT-PRT', '1/8" Diamond Parting Tool', 59.00, { w: 350, a: { t: 'tool', k: 'parting' }, f: { Steel: 'M2 HSS', Type: 'Parting' }, d: 'The diamond section clears its own kerf, so it won\'t bind.' }),
  p('turning-tools', 'skews', 'TT-SCR', '1" Round Nose Scraper', 84.00, { w: 600, a: { t: 'tool', k: 'scraper' }, f: { Steel: 'M2 HSS', Type: 'Scraper' }, d: 'For refining the inside of bowls once the gouge work is done.' }),
  p('turning-tools', 'carbide', 'TT-CBF', 'Carbide Finisher, Round Insert', 119.00, { w: 600, spares: ['TT-INS', 'TT-INS3'], a: { t: 'tool', k: 'carbide', round: true, h: 'solid:#1d1d1f', ferrule: 'Black' }, f: { Steel: 'Carbide insert', Type: 'Carbide' }, s: { Insert: '12mm round (TT-INS)' }, d: 'Hold it flat, cut on centre, no sharpening. Good for beginners and fine for finishing cuts.' }),
  p('turning-tools', 'carbide', 'TT-CBR', 'Carbide Rougher, Square Insert', 119.00, { w: 600, spares: ['TT-INS', 'TT-INS3'], a: { t: 'tool', k: 'carbide', h: 'solid:#1d1d1f', ferrule: 'Black' }, f: { Steel: 'Carbide insert', Type: 'Carbide' }, s: { Insert: '11mm square (TT-INS)' }, d: 'Rough to round fast, and rotate the insert to a fresh edge when it dulls.' }),
  p('turning-tools', 'carbide', 'TT-INS', 'Replacement Carbide Insert', 24.90, { w: 15, v: [['11mm square', 0], ['11mm square, radius', 0], ['12mm round', 0], ['Diamond detail', 2]], vn: 'Profile', badge: 'Restock favourite', a: { t: 'inserts', shapes: ['sq'] }, f: { Steel: 'Carbide insert', Type: 'Insert' }, s: { Screw: 'Torx T15 (included)' }, rc: true, d: 'Fits our carbide tools and most other brands that use a 6-32 screw. Each edge lasts a long time.' }),
  p('turning-tools', 'carbide', 'TT-INS3', 'Carbide Insert Value Pack (3)', 64.90, { w: 40, badge: 'Value pack', a: { t: 'inserts' }, f: { Steel: 'Carbide insert', Type: 'Insert', Pack: '3' }, s: { Includes: 'Square, round and diamond' }, rc: true, d: 'One of each profile, at a lower price than buying three singles.' }),
  p('turning-tools', 'lathe', 'TT-CHK', '4-Jaw Scroll Chuck, 100mm', 329.00, { w: 2600, v: [['M33 × 3.5', 0], ['1" × 8 TPI', 0], ['1-1/4" × 8 TPI', 0]], vn: 'Spindle thread', a: { t: 'chuck' }, f: { Type: 'Chuck' }, s: { Jaws: '50mm dovetail jaws included', Body: '100mm' }, d: 'A geared scroll chuck with a direct-thread insert. Holds bowl tenons and recesses securely.' }),
  p('turning-tools', 'lathe', 'TT-LVC', 'Live Centre, MT2 60° Cone', 69.00, { w: 500, a: { t: 'centre' }, f: { Type: 'Centre', 'Morse taper': 'MT2' }, d: 'A sealed-bearing live centre with an interchangeable cone.' }),
  p('turning-tools', 'lathe', 'TT-SPD', '4-Prong Spur Drive Centre, MT2', 44.90, { w: 300, a: { t: 'centre', spur: true }, f: { Type: 'Centre', 'Morse taper': 'MT2' }, d: 'A positive drive for spindle work, with a spring-loaded point.' }),

  // ---------------- ABRASIVES ----------------
  p('abrasives', 'rolls', 'AB-CR', 'Cloth-Backed Sanding Roll, 50mm × 5m', 14.90, { w: 150, v: GRITS, vn: 'Grit', vk: 'grit', badge: 'Restock favourite', a: { t: 'roll' }, f: { Backing: 'J-weight cloth', Width: '50mm' }, rc: true, d: 'A flexible cloth backing that follows curves without tearing. Tear off what you need.' }),
  p('abrasives', 'rolls', 'AB-CRS', 'Sanding Roll Grit Set (6 rolls)', 79.00, { w: 900, badge: 'Value pack', a: { t: 'roll', col: '#5d8fc4', grit: 'SET' }, f: { Backing: 'J-weight cloth', Width: '50mm', Pack: '6' }, s: { Includes: 'P120, P180, P240, P320, P400, P600' }, rc: true, d: 'A full grit progression at a set price.' }),
  p('abrasives', 'discs', 'AB-HL50', 'Hook & Loop Sanding Discs 50mm (pk 50)', 16.90, { w: 120, v: GRITS, vn: 'Grit', badge: 'Restock favourite', a: { t: 'discs', grit: '50mm' }, f: { Backing: 'Hook & loop', Width: '50mm' }, rc: true, d: 'For power sanding bowls with an arbor. Mesh-style backing resists clogging.' }),
  p('abrasives', 'discs', 'AB-HL75', 'Hook & Loop Sanding Discs 75mm (pk 50)', 19.90, { w: 200, v: GRITS, vn: 'Grit', a: { t: 'discs', grit: '75mm', cols: ['#c9654a', '#d3a74c', '#5d8fc4', '#7d5ba6'] }, f: { Backing: 'Hook & loop', Width: '75mm' }, rc: true, d: 'Larger discs for bigger bowls and platters.' }),
  p('abrasives', 'mesh', 'AB-MM', 'Micro-Mesh Pad Set, 9 Grades', 34.90, { w: 100, badge: 'Best seller', a: { t: 'pads' }, f: { Backing: 'Cushioned foam' }, s: { Grades: '1500–12000' }, rc: true, d: 'Gets CA and acrylic finishes from sanded to glass. Rinse the pads and reuse them.' }),
  p('abrasives', 'mesh', 'AB-NWP', 'Non-Woven Abrasive Pads (pk 10)', 12.90, { w: 150, a: { t: 'discs', grit: 'PADS', cols: ['#6d2b2b', '#4a4a4a', '#2f5d4a', '#6d2b2b'] }, f: { Backing: 'Non-woven' }, rc: true, d: 'For de-nibbing between coats and burnishing oil finishes.' }),
  p('abrasives', 'sanding', 'AB-ARB', 'Sanding Arbor 50mm with Interface', 29.90, { w: 120, a: { t: 'arbor' }, f: { Width: '50mm' }, d: 'A 6mm shank arbor for a drill. Takes our 50mm hook-and-loop discs.' }),
  p('abrasives', 'sanding', 'AB-IFP', 'Foam Interface Pads 50mm (pk 3)', 14.90, { w: 60, a: { t: 'discs', grit: 'FOAM', cols: ['#3b3b40', '#55555b', '#3b3b40', '#55555b'] }, f: { Width: '50mm' }, rc: true, d: 'A soft interface so discs follow the curve of a bowl.' }),

  // ---------------- GLUES & FINISHES ----------------
  p('glues-finishes', 'ca', 'GF-CAT', 'Thin CA Glue', 17.90, { w: 90, v: [['2 oz', 0], ['8 oz', 28, 3.5]], vn: 'Size', badge: 'Best seller', a: { t: 'bottle', label: 'CA', sub: 'THIN', col: '#2b5f8a' }, f: { Type: 'CA', Viscosity: 'Thin' }, rc: true, d: 'Water-thin CA for stabilising punky wood, wicking into cracks and building a CA finish.' }),
  p('glues-finishes', 'ca', 'GF-CAM', 'Medium CA Glue', 17.90, { w: 90, v: [['2 oz', 0], ['8 oz', 28, 3.5]], vn: 'Size', a: { t: 'bottle', label: 'CA', sub: 'MEDIUM', col: '#a8772b' }, f: { Type: 'CA', Viscosity: 'Medium' }, rc: true, d: 'The everyday CA for gluing tubes, with time to position them.' }),
  p('glues-finishes', 'ca', 'GF-CAK', 'Thick CA Glue', 17.90, { w: 90, v: [['2 oz', 0], ['8 oz', 28, 3.5]], vn: 'Size', a: { t: 'bottle', label: 'CA', sub: 'THICK', col: '#8c3b22' }, f: { Type: 'CA', Viscosity: 'Thick' }, rc: true, d: 'Gap-filling CA for loose tubes and inlay work.' }),
  p('glues-finishes', 'ca', 'GF-ACT', 'CA Activator Spray', 14.90, { w: 90, v: [['2 oz', 0], ['8 oz', 16, 3.5]], vn: 'Size', a: { t: 'bottle', tall: true, label: 'ACT', sub: 'ACTIVATOR', col: '#2f5d4a' }, f: { Type: 'Activator' }, rc: true, d: 'Instant cure on demand. One light mist is enough.' }),
  p('glues-finishes', 'ca', 'GF-CA3', 'CA Glue Trio: Thin, Medium & Thick', 47.90, { w: 280, badge: 'Value pack', a: { t: 'bottle', n: 3, labels: ['CA', 'CA', 'CA'], cols: ['#2b5f8a', '#a8772b', '#8c3b22'], sub: 'TRIO' }, f: { Type: 'CA', Viscosity: 'Set', Pack: '3' }, rc: true, d: 'One of each viscosity, saving $5.80 on buying them separately.' }),
  p('glues-finishes', 'epoxy', 'GF-EPX', '5-Minute Epoxy (2 × 25ml)', 16.90, { w: 100, a: { t: 'bottle', n: 2, labels: ['A', 'B'], cols: ['#555', '#a8772b'], sub: 'EPOXY' }, f: { Type: 'Epoxy' }, rc: true, d: 'A slower, stronger alternative to CA for oily exotics and resin blanks.' }),
  p('glues-finishes', 'epoxy', 'GF-TQ', 'Crushed Turquoise Inlay (30g)', 14.90, { w: 60, v: [['Turquoise', 0], ['Malachite', 0], ['Brass powder', -2]], vn: 'Colour', badge: 'New', a: { t: 'bag', label: 'INLAY', m: 'Chrome' }, f: { Type: 'Inlay' }, needs: ['GF-CAT'], d: 'Pack cracks and voids with crushed stone, then wick in thin CA. The bowl on our homepage was filled this way.' }),
  p('glues-finishes', 'epoxy', 'GF-PAU', 'Pāua Shell Inlay Flakes (10g)', 16.90, { w: 30, badge: 'Kiwi favourite', a: { t: 'bag', label: 'PĀUA', m: 'Platinum' }, f: { Type: 'Inlay' }, needs: ['GF-CAK'], d: 'Iridescent NZ pāua flakes for rings, inlays and pen bands.' }),
  p('glues-finishes', 'polish', 'GF-FPL', 'Friction Polish 250ml', 24.90, { w: 320, badge: 'Best seller', a: { t: 'bottle', tall: true, label: 'FRICTION', sub: 'POLISH', col: '#5e2a17', glass: '#d9c7a3' }, f: { Type: 'Friction polish' }, rc: true, d: 'Apply on the lathe for a high-gloss finish in under a minute.' }),
  p('glues-finishes', 'polish', 'GF-CBW', 'Carnauba Wax Stick', 12.90, { w: 60, a: { t: 'bar', long: true, wrap: true, col: '#d9b56a', label: 'CARNAUBA' }, f: { Type: 'Wax' }, rc: true, d: 'Hard carnauba for a final buff on the lathe.' }),
  p('glues-finishes', 'polish', 'GF-WAX', 'Beeswax & Carnauba Paste 200g', 19.90, { w: 260, a: { t: 'tin', label: 'WAX', sub: 'BEESWAX · CARNAUBA', col: '#8a5a1e' }, f: { Type: 'Wax' }, rc: true, d: 'A soft paste wax, food safe once cured. Good for bowls and boards.' }),
  p('glues-finishes', 'buffing', 'GF-BUF', 'Buffing Compound Trio', 39.90, { w: 350, a: { t: 'bar', n: 3, cols: ['#8a5a2e', '#efe9dc', '#d9b56a'] }, f: { Type: 'Buffing' }, s: { Includes: 'Tripoli, white diamond, carnauba' }, d: 'A three-stage buff for a glass-like finish.' }),
  p('glues-finishes', 'buffing', 'GF-PLP', 'Plastic Polish 120ml', 15.90, { w: 160, a: { t: 'bottle', tall: true, label: 'PLASTIC', sub: 'POLISH', col: '#4f72b0' }, f: { Type: 'Polish' }, rc: true, d: 'Brings acrylic and CA finishes up to a high gloss after micro-mesh.' }),
  p('glues-finishes', 'sealers', 'GF-SSL', 'Sanding Sealer 500ml', 26.90, { w: 650, a: { t: 'tin', label: 'SEALER', sub: 'SANDING SEALER', col: '#2f5d4a' }, f: { Type: 'Sealer' }, rc: true, d: 'Seals the grain and stiffens fibres for a cleaner sand.' }),
  p('glues-finishes', 'sealers', 'GF-OIL', 'Food-Safe Finishing Oil 250ml', 22.90, { w: 320, a: { t: 'bottle', tall: true, label: 'OIL', sub: 'FOOD SAFE', col: '#6b7a2c', glass: '#e8d9a8' }, f: { Type: 'Oil' }, rc: true, d: 'A hard-wearing oil for bowls, boards and utensils.' }),

  // ---------------- BOXES & DISPLAY ----------------
  p('presentation', 'boxes', 'PR-BXV', 'Velvet-Lined Hinged Pen Box', 9.90, { w: 90, v: [['Navy lining', 0], ['Burgundy lining', 0], ['10 pack, navy', 69, 10]], vn: 'Option', a: { t: 'box' }, f: { Type: 'Gift box' }, rc: true, d: 'A hinged box with a velvet bed that fits single pens up to 150mm.' }),
  p('presentation', 'boxes', 'PR-SLV', 'Velvet Pen Sleeves (pk 10)', 9.90, { w: 80, a: { t: 'sleeve' }, f: { Type: 'Sleeve' }, rc: true, d: 'Drawstring sleeves in assorted colours. Cheap, and they still look good.' }),
  p('presentation', 'boxes', 'PR-BXK', 'Kraft Gift Box with Insert (pk 10)', 14.90, { w: 450, a: { t: 'box', col: '#b08a5a', lining: '#e9dcc3' }, f: { Type: 'Gift box' }, rc: true, d: 'Recyclable kraft boxes with a card insert. Suit the market-stall look.' }),
  p('presentation', 'display', 'PR-STD', 'Rimu Display Stand, 3 Pens', 29.90, { w: 300, a: { t: 'stand' }, f: { Type: 'Display' }, d: 'A low-profile stand in reclaimed rimu for desks and market tables.' }),
  p('presentation', 'display', 'PR-CS', 'Pen Display Case, 12 Slot', 54.90, { w: 2200, a: { t: 'box', col: '#3d3027', lining: '#1f2f4f' }, f: { Type: 'Display' }, d: 'A glass-top case for craft fairs and gallery counters.' }),
];

export const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/["']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PRODUCTS = RAW.map((r, i) => ({
  ...r,
  id: r.code,
  sku: 'KB-' + r.code,
  slug: slug(r.name),
  order: i,
  // qty Infinity until applyStock runs, so the catalogue still works if the stock file can't load
  variants: (r.v || [['Standard', 0]]).map(([label, d, wx = 1]) => ({ label, price: +(r.price + d).toFixed(2), g: Math.round(r.w * wx), sku: 'KB-' + r.code + (r.v ? '-' + varCode(label) : ''), qty: Infinity, back: false, eta: '' })),
}));
function varCode(l) { return slug(l).split('-').map(w => /\d/.test(w) ? w : w.slice(0, 3)).join('').toUpperCase(); }
// SKUs are the join key for quick order / inventory sync, so fail loudly on collisions.
export const BY_SKU = {};
for (const p of PRODUCTS) for (const v of p.variants) { if (BY_SKU[v.sku]) throw new Error('Duplicate SKU ' + v.sku); BY_SKU[v.sku] = v; }
export const BY_CODE = Object.fromEntries(PRODUCTS.map(p => [p.code, p]));
export const BY_SLUG = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));

// ---- stock: one row per SKU in assets/stock.csv (sku, qty, backorder, eta), exported from Airtable or Excel.
// ponytail: a snapshot from the last upload/sync. It stops orders beyond that count, but the live store should
// re-check stock when the payment is confirmed (Stripe webhook) to catch two people buying the last one.
export const LOW_STOCK = 5; // "Only N left" at or below this
export const avail = v => v.qty > LOW_STOCK ? 'in' : v.qty > 0 ? 'low' : v.back ? 'back' : 'out';
export function parseCsv(s) {
  const rows = [[]]; let f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c !== '"') f += c; else if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\n') { rows.at(-1).push(f); f = ''; if (c === '\n') rows.push([]); }
    else if (c !== '\r') f += c;
  }
  rows.at(-1).push(f);
  return rows.filter(r => r.some(x => x.trim()));
}
export function applyStock(text) {
  const [head = [], ...rows] = parseCsv(text.replace(/^﻿/, ''));
  const col = re => head.findIndex(h => re.test(h.trim().toLowerCase()));
  const c = { sku: col(/^sku$/), qty: col(/^(qty|stock|quantity|on hand)$/), back: col(/^back ?orders?$/), eta: col(/^(eta|due)$/) };
  if (c.sku < 0 || c.qty < 0) throw new Error('Stock file needs "sku" and "qty" columns');
  for (const v of Object.values(BY_SKU)) Object.assign(v, { qty: 0, back: false, eta: '' }); // not in the file = not available
  const unknown = [], listed = new Set();
  for (const r of rows) {
    const sku = (r[c.sku] || '').trim().toUpperCase(), v = BY_SKU[sku];
    if (!v) { unknown.push(sku); continue; }
    listed.add(sku);
    v.qty = Math.max(0, parseInt(r[c.qty], 10) || 0);
    v.back = /^(y|yes|true|1)$/i.test((r[c.back] || '').trim());
    v.eta = (r[c.eta] || '').trim();
  }
  return { unknown, missing: Object.keys(BY_SKU).filter(s => !listed.has(s)) };
}

// Quantity tier pricing (applies per line). Mix-and-match across variants of the same product.
export const TIERS = [{ min: 10, off: .15, label: '10+' }, { min: 5, off: .08, label: '5–9' }];

// Freight is always charged on packed weight, no free-shipping threshold. bands: [max kg, price]; past the last
// band each extra kg (or part) adds perKg. An option can bring its own bands/perKg or add a flat fee (add).
// Placeholder rates, NZD incl. GST, until the courier account rates are in.
export const PACKING_G = 150; // box and padding, added once per order
export const SHIPPING = {
  NZ: { label: 'New Zealand', bands: [[.5, 7.5], [1, 8.9], [3, 11.9], [5, 15.9], [10, 21.9]], perKg: 1.9, options: [
    { id: 'nz-cour', name: 'Tracked courier', eta: 'Overnight to most addresses' },
    { id: 'nz-rural', name: 'Tracked courier, rural address', add: 5.5, eta: 'Overnight to most rural addresses, some take two days' },
    { id: 'nz-pick', name: 'Workshop pickup, Tauranga', pickup: true, eta: 'By appointment, from the next working day' },
  ] },
  AU: { label: 'Australia', bands: [[.5, 18.9], [1, 26.9], [2, 36.9], [5, 62.9]], perKg: 9.9, options: [
    { id: 'au-std', name: 'International tracked', eta: '5–9 working days' },
    { id: 'au-exp', name: 'International express', bands: [[.5, 32.9], [1, 45.9], [2, 62.9], [5, 106.9]], perKg: 16.9, eta: '2–4 working days' },
  ] },
  INT: { label: 'Rest of world', bands: [[.5, 29.9], [1, 42.9], [2, 64.9], [5, 119]], perKg: 19.9, options: [
    { id: 'int-std', name: 'International tracked', eta: '7–15 working days' },
    { id: 'int-exp', name: 'International courier', bands: [[.5, 49.9], [1, 72.9], [2, 109.9], [5, 199]], perKg: 33.9, eta: '3–6 working days' },
  ] },
};
export function freight(Z, o, kg) {
  if (o.pickup) return 0;
  const B = o.bands || Z.bands, band = B.find(([max]) => kg <= max), [top, last] = B.at(-1);
  const base = band ? band[1] : last + Math.ceil(kg - top) * (o.perKg ?? Z.perKg);
  return Math.round((base + (o.add || 0)) * 100) / 100;
}
export const COUNTRIES = [['NZ', 'New Zealand'], ['AU', 'Australia'], ['US', 'United States'], ['GB', 'United Kingdom'], ['CA', 'Canada'], ['IE', 'Ireland'], ['DE', 'Germany'], ['SG', 'Singapore'], ['JP', 'Japan'], ['ZA', 'South Africa']];
export const zoneOf = cc => cc === 'NZ' ? 'NZ' : cc === 'AU' ? 'AU' : 'INT';

// Approximate display rates; orders are always charged in NZD.
export const CURRENCIES = { NZD: 1, AUD: .91, USD: .59, GBP: .46, EUR: .54 };

// Seeded order history for the demo "My workshop" account (no personal data).
export const DEMO_ORDERS = [
  { id: 'KB-10688', date: '2026-11-02', status: 'Delivered', ship: 'NZ Standard, tracked', lines: [['GF-CAT', '2 oz', 2], ['AB-MM', 'Standard', 1], ['TR-RC', 'Black', 2], ['PK-SLM', '24k Gold', 10], ['BL-RIM', '5 pack', 1]] },
  { id: 'KB-10421', date: '2026-09-14', status: 'Delivered', ship: 'Overnight courier', lines: [['GF-CAT', '2 oz', 1], ['GF-CAM', '2 oz', 1], ['TR-T7', '10 pack', 2], ['AB-CR', 'P240', 2], ['AB-CR', 'P400', 1], ['PK-BLT', 'Gunmetal', 5], ['TL-BU-BLT', 'Standard', 1]] },
  { id: 'KB-10107', date: '2026-07-03', status: 'Delivered', ship: 'NZ Standard, tracked', lines: [['GF-CAT', '2 oz', 1], ['TR-RC', 'Black', 1], ['TT-INS', '11mm square', 2], ['PK-SLM', 'Chrome', 10]] },
];

export const PHOTOS = {
  'bowl-turquoise': ['Wooden bowl with some turquoise', 'in pastel (Flickr)', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Wooden_bowl_with_some_turquoise_(6212066788).jpg'],
  'pens-walnut': ['Wooden pens', 'Rolf Dietrich Brecher', 'CC BY 2.0', 'https://www.flickr.com/photos/104249543@N07/48372281597'],
  'pens-notebook': ['Two Hand Crafted Wood Writing Tools Made by Friends', 'Alan Levine (cogdogblog)', 'CC BY 2.0', 'https://www.flickr.com/photos/37996646802@N01/8303041588'],
  'bowl-spalted-oak': ['Spalted Oak Bowl', 'Yuval Lahav', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Spalted_Oak_Bowl.jpg'],
  'bowl-spalted-beech': ['Spalted Beech Bowl', 'Bernhard Hofmann', 'Public domain', 'https://commons.wikimedia.org/wiki/File:SpaltedBeechBowl.jpg'],
  'turning-bowl': ["Jim's Wood Turning", 'wwarby', 'CC BY 2.0', 'https://www.flickr.com/photos/26782864@N00/4011532737'],
  'turning-hollowing': ["Jim's Wood Turning", 'wwarby', 'CC BY 2.0', 'https://www.flickr.com/photos/26782864@N00/4012324452'],
  'turning-shavings': ["Jim's Wood Turning", 'wwarby', 'CC BY 2.0', 'https://www.flickr.com/photos/26782864@N00/4011516017'],
  'workshop': ['Wood turning workshop', 'U.S. Navy, PO2 John Wagner', 'Public domain', 'https://commons.wikimedia.org/wiki/File:Wood_turning_workshop_130206-N-TP834-090.jpg'],
};
