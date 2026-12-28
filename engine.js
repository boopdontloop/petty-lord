// Petty Lord: rules engine. No page code in here, so the rules can be tested on their own.
// All state lives in one plain object `s`, which is what gets saved.
const Game = (() => {
  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const START_YEAR = 1068, LAST_TURN = 1720; // a bound for saves; the story ends the game itself
  const CUTS = { pigs: 3, sheep: 2, oxen: 7 }; // joints of meat from one animal
  const JOINT = 2; // bushels of grain that a joint of meat saves

  const GOODS = {
    wheat:  { name: 'Wheat',  unit: 'bushel', base: 2,    drop: [1.2, .4, .6] },
    barley: { name: 'Barley', unit: 'bushel', base: 1.25, drop: [1.2, .4, .6] },
    rye:    { name: 'Rye',    unit: 'bushel', base: 1.6,  drop: [1.4, .5, .7] },
    oats:   { name: 'Oats',   unit: 'bushel', base: 1,    drop: [1.2, .4, .6] },
    peas:   { name: 'Peas',   unit: 'bushel', base: 1.7,  drop: [1.6, .6, .8] },
    beans:  { name: 'Beans',  unit: 'bushel', base: 1.5,  drop: [1.6, .6, .8] },
    flax:   { name: 'Flax',   unit: 'bundle', base: 3.2,  drop: [2.2, .9, .9] },
    meat:   { name: 'Meat',   unit: 'joint',  base: 3,    drop: [4, 1.5, 2] },
    ale:    { name: 'Ale',    unit: 'barrel', base: 8.5,  drop: [5, 2, 2] },
    wool:   { name: 'Wool',   unit: 'fleece', base: 1.5,  drop: [2, .7, .6] },
    clothes: { name: 'Clothing', unit: 'suit', base: 7,   drop: [3, 1.2, 1.2] },
    timber: { name: 'Timber', unit: 'load',   base: 4,    drop: [8, 4, 4] },
    stone:  { name: 'Stone',  unit: 'load',   base: 5,    drop: [8, 4, 4] },
    salt:   { name: 'Salt',   unit: 'peck',   base: 3,    drop: [5, 3, 1.5] },
    iron:   { name: 'Iron',   unit: 'bar',    base: 6,    drop: [5, 2, 4] },
    pigs:   { name: 'Pigs',   unit: 'head',   base: 8,    drop: [5, 3, 3] },
    sheep:  { name: 'Sheep',  unit: 'head',   base: 5,    drop: [4, 2, 3] },
    oxen:   { name: 'Oxen',   unit: 'head',   base: 30,   drop: [10, 6, 8] },
  };
  const PLACES = { // i: how quickly prices move as you trade there
    village:   { name: 'Village market', days: 'Same day', toll: 0, i: 0, price: { salt: 1.6, iron: 1.3, timber: .7, stone: .8, wool: .85, clothes: .9, wheat: .9, barley: .92, rye: .92, oats: .92, peas: .95, beans: .95, flax: .85, ale: .95, meat: .95 } },
    warwick:   { name: 'Warwick', days: 'A day by cart', toll: 3, i: 1, price: { salt: 1.3, timber: 1.2, stone: 1.2, clothes: 1.15, wheat: 1.12, barley: 1.08, oats: 1.15, flax: 1.1, ale: 1.1, pigs: 1.1, sheep: 1.05, meat: 1.25 } },
    droitwich: { name: 'Droitwich', days: 'Two days by cart', toll: 6, i: 2, price: { salt: .7, timber: 1.45, stone: 1.1, wool: 1.2, clothes: 1.2, iron: 1.1, rye: 1.2, peas: 1.15, wheat: 1.05, ale: 1.2, meat: 1.2 } },
    coventry:  { name: 'Coventry', days: 'A day by cart', toll: 3, i: 2, price: { wool: 1.25, stone: 1.25, clothes: 1.1, sheep: 1.1, flax: 1.25, barley: 1.05, iron: 1.05, salt: 1.3, meat: 1.15 } },
    worcester: { name: 'Worcester', days: 'Two days by cart', toll: 6, i: 1, price: { wool: 1.3, clothes: 1.2, beans: 1.2, rye: 1.1, ale: 1.25, salt: .95, wheat: 1.15, pigs: 1.15, timber: 1.2, stone: 1.3, meat: 1.25 } },
    bristol:   { name: 'Bristol', days: 'A week on the road', toll: 14, i: 1, price: { wool: 1.7, clothes: 1.35, peas: 1.4, beans: 1.35, flax: 1.3, wheat: 1.25, iron: .75, salt: 1.2, ale: 1.35, sheep: 1.15, meat: 1.35 } },
    london:    { name: 'London', days: 'A week on the road', toll: 18, i: 1, price: { wool: 1.6, clothes: 1.5, wheat: 1.45, oats: 1.5, peas: 1.35, flax: 1.55, barley: 1.35, ale: 1.5, pigs: 1.5, sheep: 1.45, oxen: 1.3, iron: .95, salt: 1.3, timber: 1.5, stone: 1.7, meat: 1.6 } },
    york:      { name: 'York', days: 'Ten days on the road', toll: 16, i: 1, price: { iron: .7, wool: 1.35, clothes: 1.35, oxen: .8, sheep: .75, oats: 1.35, rye: 1.4, wheat: 1.5, salt: 1.5, ale: 1.3, meat: 1.1 } },
    rouen:     { name: 'Rouen', days: 'Across the sea', toll: 30, i: 1, price: { wool: 2.1, clothes: 1.6, iron: .9, flax: 1.8, rye: 1.2, wheat: 1.1, ale: 1.6, salt: .8, oxen: 1.2, meat: 1.4 } },
    tamworth:  { name: 'Tamworth', days: 'A day by cart', toll: 3, i: 2, price: { pigs: 1.2, sheep: 1.15, oxen: 1.1, oats: 1.2, barley: 1.12, salt: 1.2, iron: 1.15, wool: 1.1, meat: 1.2 } },
    gloucester: { name: 'Gloucester', days: 'Two days by cart', toll: 6, i: 1, price: { iron: .8, wheat: 1.2, wool: 1.25, ale: 1.3, flax: 1.2, beans: 1.2, stone: 1.25, salt: 1.1, meat: 1.2 } },
    northampton: { name: 'Northampton', days: 'Two days by cart', toll: 6, i: 1, price: { sheep: 1.25, oxen: 1.15, pigs: 1.2, clothes: 1.25, wool: 1.2, timber: 1.35, wheat: 1.15, salt: 1.35, meat: 1.3 } },
    oxford:    { name: 'Oxford', days: 'Two days by cart', toll: 5, i: 1, price: { ale: 1.3, oats: 1.25, peas: 1.25, beans: 1.15, clothes: 1.2, stone: 1.35, wheat: 1.15, salt: 1.25, meat: 1.25 } },
    winchester: { name: 'Winchester', days: 'A week on the road', toll: 12, i: 1, price: { clothes: 1.55, wool: 1.55, ale: 1.4, wheat: 1.3, flax: 1.35, iron: 1.15, pigs: 1.3, stone: 1.4, meat: 1.5 } },
    canterbury: { name: 'Canterbury', days: 'Ten days on the road', toll: 12, i: 1, price: { ale: 1.45, wheat: 1.35, beans: 1.35, clothes: 1.4, flax: 1.4, wool: 1.5, salt: .85, timber: 1.3, meat: 1.45 } },
    hereford:  { name: 'Hereford', days: 'Five days on the road', toll: 10, i: 1, price: { oxen: .75, sheep: .75, iron: 1.3, clothes: 1.4, oats: 1.4, wheat: 1.35, rye: 1.25, salt: 1.2, ale: 1.3 } },
    chester:   { name: 'Chester', days: 'A week on the road', toll: 14, i: 1, price: { salt: .7, sheep: .85, wheat: 1.4, barley: 1.3, ale: 1.45, clothes: 1.4, iron: 1.2, wool: 1.35, meat: 1.2 } },
    lincoln:   { name: 'Lincoln', days: 'A week on the road', toll: 14, i: 1, price: { wool: 1.75, stone: .7, flax: 1.4, barley: 1.25, clothes: 1.2, timber: 1.25, iron: 1.15, salt: .9, meat: 1.25 } },
    norwich:   { name: 'Norwich', days: 'Ten days on the road', toll: 16, i: 1, price: { stone: 1.9, timber: 1.55, wool: 1.55, iron: 1.35, clothes: .9, sheep: .8, barley: .85, salt: .75, peas: 1.3 } },
    exeter:    { name: 'Exeter', days: 'Ten days on the road', toll: 16, i: 1, price: { wheat: 1.5, barley: 1.4, rye: 1.35, wool: 1.4, clothes: 1.4, ale: 1.5, salt: 1.35, oxen: 1.2, sheep: .85, meat: 1.2 } },
    caen:      { name: 'Caen', days: 'Across the sea', toll: 28, i: 1, price: { stone: .5, wool: 1.9, flax: 1.6, clothes: 1.5, ale: 1.6, salt: .75, wheat: 1.2, oxen: 1.3, meat: 1.4 } },
    saintomer: { name: 'Saint-Omer', days: 'Across the sea', toll: 32, i: 1, price: { wool: 2.25, flax: 2, clothes: .9, wheat: 1.35, sheep: 1.4, iron: 1.1, ale: 1.5, meat: 1.45 } },
    // the smaller markets. What a place lives by is INDUSTRY in keep.js
    stratford: { name: 'Stratford', days: 'A day by cart', toll: 2, i: 2, price: { barley: 1.25, wheat: 1.12, oats: 1.1, ale: .9, wool: 1.1, salt: 1.25, iron: 1.15, meat: 1.15 } },
    evesham:   { name: 'Evesham', days: 'A day by cart', toll: 2, i: 2, price: { barley: 1.15, wheat: 1.15, ale: 1.2, beans: 1.25, peas: 1.2, salt: 1.1, wool: 1.1, stone: 1.3, meat: 1.1 } },
    lichfield: { name: 'Lichfield', days: 'Two days by cart', toll: 4, i: 2, price: { timber: 1.3, stone: 1.2, iron: 1.2, clothes: 1.2, wheat: 1.2, ale: 1.15, salt: 1.2, meat: 1.15 } },
    wroxeter:  { name: 'Wroxeter', days: 'Two days by cart', toll: 3, i: 2, price: { stone: .5, timber: 1.25, sheep: .85, wool: .95, ale: 1.3, oats: 1.25, iron: 1.2, salt: 1.2, clothes: 1.15 } },
    kinver:    { name: 'Kinver', days: 'A day by cart', toll: 1, i: 2, price: { timber: 1.35, stone: .75, iron: .9, ale: 1.2, rye: 1.2, peas: 1.15, meat: 1.2, salt: 1.15 } },
    leicester: { name: 'Leicester', days: 'Two days by cart', toll: 5, i: 1, price: { wool: 1.35, flax: 1.3, clothes: .85, salt: 1.3, wheat: 1.15, ale: 1.2, sheep: 1.15, meat: 1.2 } },
    stow:      { name: 'Stow', days: 'Two days by cart', toll: 3, i: 1, price: { sheep: .75, wool: 1.3, ale: 1.35, oats: 1.2, clothes: 1.2, salt: 1.3, timber: 1.2, meat: 1.05 } },
    redhorse:  { name: 'The Red Horse fair', days: 'A day by cart', toll: 0, i: 2, price: { oats: 1.4, barley: 1.12, oxen: .85, ale: 1.25, iron: 1.25, beans: 1.2, salt: 1.2 } },
    stones:    { name: 'Rollright', days: 'Two days by cart', toll: 0, i: 2, price: { stone: .6, timber: 1.25, wool: 1.1, ale: 1.2, rye: 1.2, iron: 1.15, salt: 1.25 } },
    forest:    { name: 'The charcoal burners’ clearing', days: 'A day on foot', toll: 0, i: 2, price: { timber: .55, pigs: .8, rye: 1.3, barley: 1.15, peas: 1.25, salt: 1.45, clothes: 1.25, iron: 1.2, ale: 1.3 } },
    hastings:  { name: 'Hastings', days: 'A week on the road', toll: 14, i: 1, price: { iron: .65, timber: .9, wool: 1.5, wheat: 1.35, ale: 1.4, clothes: 1.35, stone: 1.5, salt: .9, meat: 1.35 } },
    ely:       { name: 'Ely', days: 'A week on the road', toll: 12, i: 1, price: { barley: 1.45, wheat: 1.45, beans: 1.4, timber: 1.6, stone: 1.8, wool: 1.45, sheep: 1.2, salt: 1.35, ale: 1.4, meat: .95 } },
    nottingham: { name: 'Nottingham', days: 'Five days on the road', toll: 10, i: 1, price: { ale: 1.5, barley: 1.35, stone: .65, timber: 1.35, wool: 1.45, clothes: 1.35, iron: 1.1, salt: 1.3, meat: 1.35 } },
    stdavids:  { name: 'Saint David’s', days: 'Ten days on the road', toll: 16, i: 2, price: { wheat: 1.6, barley: 1.5, oats: 1.2, sheep: .7, oxen: .75, wool: 1.2, clothes: 1.5, ale: 1.55, timber: 1.4, iron: 1.35, salt: 1.1 } },
    mount:     { name: 'Saint Michael’s Mount', days: 'Ten days on the road', toll: 20, i: 2, price: { iron: .7, wheat: 1.6, barley: 1.5, rye: 1.5, timber: 1.7, ale: 1.6, wool: 1.35, clothes: 1.45, salt: .85, meat: 1.45 } },
    paris:     { name: 'Paris', days: 'Across the sea', toll: 38, i: 1, price: { wool: 1.95, clothes: 1.7, flax: 1.7, wheat: 1.4, oats: 1.55, ale: 1.35, meat: 1.7, pigs: 1.5, sheep: 1.5, oxen: 1.35, timber: 1.45, stone: .9, iron: 1.05, salt: 1.2 } },
  };
  const BUILDINGS = {
    fishpond: { name: 'Fishpond', silver: 60, days: 120, timber: 2, iron: 0, what: 'Your household eats fish as well as grain, so your barn gives out 4 bushels less food every season. A bad harvest makes no difference to the fish.' },
    brewhouse:{ name: 'Brewhouse', silver: 90, days: 100, timber: 4, iron: 1, what: 'Lets you brew: 4 bushels of barley become a barrel of ale.' },
    smithy:   { name: 'Smithy', silver: 150, days: 140, timber: 4, stone: 2, iron: 4, what: 'Repairs cost 2 pence a season, not 4. Field work +10%, soldiers’ weapons and armour 15% cheaper, and it sells 6 pence of tools a season.' },
    mill:     { name: 'Watermill', silver: 360, days: 260, timber: 10, stone: 4, iron: 4, what: 'Earns 22 pence a season in grinding fees, and 16 pence in summer when the stream is low.' },
    granary:  { name: 'Granary', silver: 110, days: 120, timber: 5, stone: 2, iron: 1, what: 'Raised on stones. 80% less of every crop in the barn spoils, and your stores have room for 1,000 more items.' },
    church:   { name: 'Church', silver: 420, days: 300, timber: 8, stone: 8, iron: 2, what: 'Piety +1 every season, and loyalty +1 every season until it reaches 70.' },
    alehouse: { name: 'Alehouse', silver: 130, days: 90, timber: 4, iron: 0, what: 'Earns 5 pence a season, and gives loyalty +1 every season until it reaches 60.' },
    palisade: { name: 'Palisade and ditch', silver: 240, days: 220, timber: 14, iron: 2, what: 'Keeps out raiders who stay in your wood after a raid. While they are there, and you have fewer than 4 fit soldiers and less than 30 man-days of guard, they have a 45% chance each season to steal up to 3 sheep and 12 pence in the night.' },
  };
  const JOBS = {
    ploughman: 'Field work +8%', shepherd: '57% more lambs each spring', carpenter: 'Building work +25%',
    smith: 'Smithy sells 14 pence of tools a season, not 6 pence', reeve: '+6% man-days from everyone', spearman: 'Guard man-days count double, and +3 men',
    // one trade for each hamlet chain. The rules for them are TRADES in keep.js
    brewer: 'Food and drink hamlets make 25% more', weaver: 'Textile hamlets make 25% more', glassmaker: 'Pottery and glass hamlets make 25% more', goldsmith: 'Jewellery hamlets make 25% more', silkworker: 'Silk and spice hamlets make 25% more',
    armourer: 'Iron and arms hamlets make 25% more, and arms and armour cost 3% less for each step of the chain', groom: 'Horse hamlets make 25% more, and strength +0.04 a step for each mounted man',
    mason: 'Timber and stone hamlets make 25% more, and defence +2 a step', scribe: 'Leather and book hamlets make 25% more, and 3% fewer deaths in the family a step',
    artificer: 'Royal workshops make 25% more, and each step of the chain gives arms and armour 1% cheaper, defence +1, 1% fewer deaths in the family and happiness +0.5',
  };
  const FEE = { glassmaker: 40, goldsmith: 80, silkworker: 160, artificer: 80 }, fee = job => FEE[job] || 20; // what the teacher asks
  const TASKS = {
    fields: 'Fields', flock: 'Flock and beasts', wood: 'Woodcutting', stone: 'Stone gathering', build: 'Building', clear: 'Clearing land', guard: 'Guard duty',
  };

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const r1 = n => Math.round(n * 10) / 10;
  // What a price still lacks, in words: missing(s, { silver: 60, timber: 4 }) is 'Missing 1s 2d, 1 timber', or null when there is enough.
  // `more` holds shortages worked out elsewhere, such as '3 households'.
  const some = (one, many = one + 's') => n => `${n} ${n === 1 ? one : many}`, of = (one, what) => n => `${n} ${one}${n === 1 ? '' : 's'} of ${what}`;
  const UNITS = { silver: n => coin(n), food: of('bushel', 'grain'), seed: of('bushel', 'barley or seed'), flax: of('bundle', 'flax'), meat: of('joint', 'meat'), ale: of('barrel', 'ale'), salt: of('peck', 'salt'), clothes: of('suit', 'clothing'), wool: some('fleece'), sheep: some('sheep', 'sheep'), pigs: some('pig'), oxen: some('ox', 'oxen'), estates: some('village'), timber: n => `${n} timber`, stone: n => `${n} stone`, iron: n => `${n} iron`, standing: n => `${n} standing`, piety: n => `${n} piety` };
  function missing(s, cost, more = []) {
    const have = k => k === 'food' ? Crops.food(s) : k === 'seed' ? s.barley + (s.seedcorn || 0) : s[k] || 0;
    const out = Object.keys(cost).filter(k => have(k) < cost[k]).map(k => { const n = cost[k] - have(k); return (UNITS[k] || of('bushel', k))(k === 'silver' ? Math.ceil(n) : Math.ceil(n * 10 - 1e-6) / 10); }).concat(more.filter(Boolean));
    return out.length ? `Missing ${out.join(', ')}` : null;
  }
  const MASTER = 7, learn = (x, n = 1) => { for (let i = 0; i < n; i++) x = x < MASTER ? Math.min(MASTER, x + 1) : Math.min(10, r1(x + .1)); return x; }; // training gives a whole point up to 7, and a tenth of one after that
  const shade = (s, x) => x >= MASTER && x < 10 ? r1(x + Math.floor(rnd(s) * 10) / 10) : x; // people who are 7 or better differ by tenths
  function rnd(s) { // seeded, so a saved game stays the same game
    s.rng = (s.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  let rigged = null; const rig = f => { rigged = f; }; // a game inside an incident settles that incident's first roll (feats.js)
  let heard = null; // the rolls of the answer that is being given, for its result page (outcome.js)
  const chance = (s, p) => { let ok = rnd(s) < p; if (rigged) ok = rigged(p, ok); heard?.push([p, ok]); return ok; };
  const lot = (s, ...to) => { const x = rnd(s); if (heard) to.forEach((p, i) => heard.push([p - (to[i - 1] || 0), x < p && x >= (to[i - 1] || 0)])); return x; }; // one roll with several ends: to are the limits between them
  function told(hint, f) { const was = heard; heard = []; try { const text = f(); return [text, Outcome.odds(hint, heard)]; } finally { heard = was; } }
  const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
  const LAST_START = 1420; // the latest year to begin in: 35 years before the Wars of the Roses
  const first = s => s.flags.y0 || START_YEAR, since = s => s.turn - (first(s) - START_YEAR) * 4; // the year this game began in, and the seasons since then
  const began = s => s.flags.y0 || (s.flags.founded ? Math.max(1096, s.flags.founded) : START_YEAR); // the same for the texts, with the crusade starts
  const season = s => s.turn % 4;
  const year = s => START_YEAR + Math.floor(s.turn / 4);
  const dateOf = t => `${SEASONS[t % 4]} ${START_YEAR + Math.floor(t / 4)}`;

  const UPKEEP = 10, SERVICE = 24; // pence each season, and each summer
  // what the season will cost before anything is sold
  const bill = s => { const y = season(s) === 3 && Dynasty.stateCost(s); return UPKEEP + (s.built.smithy ? 2 : 4) + (season(s) === 1 ? SERVICE : 0) + War.pay(s) + (y || 0); };
  function coin(n) {
    const neg = n < 0; n = Math.round(Math.abs(n));
    const l = Math.floor(n / 240), sh = Math.floor((n % 240) / 12), d = n % 12;
    const out = [l && `£${l}`, sh && `${sh}s`, (d || (!l && !sh)) && `${d}d`].filter(Boolean).join(' ');
    return (neg ? 'owing ' : '') + out;
  }

  // ---- helpers the story content uses ----
  const stat = (s, k, n) => { s[k] = clamp(Math.round(s[k] + n), 0, 100); };
  let tag = 'Everything else'; // what money is being spent on or earned from, for the Stats page
  const as = (t, f) => { const o = tag; tag = t; try { return f(); } finally { tag = o; } };
  const add = (s, k, n) => { const was = s[k]; if (k === 'barley' && n < 0 && -n > was) for (const g of ['oats', 'rye', 'beans', 'peas']) { const x = Math.min(-n - was, s[g] || 0); if (x > 0) { s[g] = r1(s[g] - x); n += x; } } s[k] = k === 'silver' ? Math.round(s[k] + n) : Math.max(0, r1(s[k] + n)); if (k === 'silver') Life.book(s, s[k] - was, tag); };
  const rel = (s, who, n, memory) => {
    const p = s.folk[who]; p.rel = clamp(Math.round(p.rel + n), 0, 100);
    if (memory) { p.mem.unshift({ t: s.turn, text: memory, n }); p.mem.length = Math.min(p.mem.length, 8); }
  };
  const sched = (s, id, delay) => s.sched.push({ turn: s.turn + delay, id });
  const log = (s, text) => s.log.push({ t: s.turn, text });
  const mood = (s, id, n) => { const f = s.serfs.find(x => x.id === id); if (f) f.mood = clamp(f.mood + n, 0, 100); };

  function create({ origin, name, title, manor, seed, long, year: y0 }) {
    const eng = origin === 'english';
    const s = {
      v: 1, rng: (seed ?? Math.floor(Math.random() * 2 ** 31)) | 0, turn: 0, origin,
      name: (name || (eng ? 'Leofric' : 'Robert')).slice(0, 24), title: title === 'lady' ? 'lady' : 'lord', manor: (manor || 'Alderhurst').slice(0, 24),
      silver: eng ? 160 : 200, wheat: 26, barley: 22, seedcorn: 40, meat: 0, serve: 1, ale: 0, wool: 0, clothes: 0, weave: 1, rye: 0, oats: 0, peas: 0, beans: 0, flax: 0, timber: 2, stone: 2, salt: 4, iron: 1, pigs: 4, sheep: 20, oxen: 4,
      loyalty: eng ? 65 : 40, standing: eng ? 32 : 52, piety: 45, arms: eng ? 2 : 3,
      acres: 20, cropWheat: .9, cropBarley: 0, wx: 1, dear: 1, extra: false,
      built: {}, project: null, brew: 0, actions: 2, been: {}, flags: {}, seen: {}, sched: [], queue: [], log: [], report: null, over: null, lastBig: -1,
      serfs: [
        { id: 'godric', name: 'Godric', kind: 'villein', kin: 'wife Hild and three sons', skill: 'ploughman', trait: 'proud', mood: 60, away: 0, train: null },
        { id: 'eadgyth', name: 'Eadgyth', kind: 'villein', kin: 'a widow with two daughters', skill: null, trait: 'shrewd', mood: 60, away: 0, train: null },
        { id: 'wulfric', name: 'Wulfric', kind: 'villein', kin: 'wife Bebbe and a new baby', skill: null, trait: 'hot-tempered', mood: 55, away: 0, train: null },
        { id: 'tovi', name: 'Tovi', kind: 'villein', kin: 'an old father and a brother', skill: 'carpenter', trait: 'cheerful', mood: 65, away: 0, train: null },
        { id: 'aelfgifu', name: 'Ælfgifu', kind: 'cottager', kin: 'alone, with a famous dog', skill: 'shepherd', trait: 'watchful', mood: 60, away: 0, train: null },
        { id: 'cenred', name: 'Cenred', kind: 'cottager', kin: 'a wife, Tate, and no land to speak of', skill: null, trait: 'restless', mood: 50, away: 0, train: null },
      ],
      folk: {
        osbern: { name: 'Osbern fitz Walter', of: 'Ashbrook', rel: eng ? 30 : 52, mem: [], loan: 0 },
        godgifu: { name: 'Godgifu', of: 'Hensworth', rel: eng ? 58 : 30, mem: [], loan: 0 },
        thorkill: { name: 'Thorkill', of: 'Arden', rel: eng ? 50 : 42, mem: [], loan: 0 },
        sired: { name: 'Sired', of: 'Warwick', rel: 45, mem: [], loan: 0 },
      },
      market: {}, known: {}, work: {},
    };
    y0 = clamp(Math.floor(+y0) || START_YEAR, START_YEAR, LAST_START); if (y0 > START_YEAR) { s.turn = (y0 - START_YEAR) * 4; s.flags.y0 = y0; s.flags.from = s.turn; }
    for (const p in PLACES) { s.market[p] = {}; for (const g in GOODS) s.market[p][g] = r1(.92 + rnd(s) * .16); }
    Crops.setup(s); s.oneLife = long ? 0 : 1; Dynasty.found(s); Life.rivals(s); Life.setup(s); Keep.setup(s); War.setup(s); Folk.setup(s); survey(s); beginSeason(s);
    return s;
  }

  // ---- work ----
  function serfDays(s, f) {
    if (f.away > 0) return 0;
    let d = f.kind === 'cottager' ? 65 : season(s) === 2 ? 39 : 26;
    if (f.train) d *= .5;
    return d * Folk.ageBand(s, f).work * Folk.well(f).work;
  }
  const spirit = s => clamp(.75 + s.loyalty / 240, .75, 1.12) * (has(s, 'reeve') ? 1.06 : 1); // how willingly everyone works
  const swing = s => Object.entries(s.tilt || {}).reduce((n, [k, x]) => n + (k === 'guard' && x > 0 || !(k in TASKS) ? 0 : +x || 0), 0); // man-days that incidents have taken or lent this season
  function days(s) {
    const d = s.serfs.reduce((n, f) => n + serfDays(s, f), 0) * spirit(s) + (s.extra ? 45 : 0);
    return Math.max(0, Math.round(d / 5) * 5 + swing(s));
  }
  const has = (s, skill) => s.serfs.some(f => f.skill === skill && f.away === 0);
  const standing = s => s.acres - (s.flags.cut || 0); // acres still to be cut in autumn, when some of the crops ripened in summer
  function need(s) { // days wanted by each job this season
    const a = s.acres, eff = (has(s, 'ploughman') ? 1.08 : 1) * (1 + (typeof Keep === 'undefined' ? 0 : Keep.fx(s, 'plough'))) * (s.built.smithy ? 1.1 : 1) * clamp((s.oxen + 4) / 8, .5, 1);
    const cut = Crops.quickAcres(s), f = [a / 2 * 8, a * 4 + cut * 6, (season(s) === 2 ? standing(s) : a) * 6 + a / 2 * 8, a * 5][season(s)] / eff;
    const fl = 12 + s.sheep * .5 + s.pigs * .5;
    const b = s.project ? Math.ceil(s.project.left / (has(s, 'carpenter') ? 1.25 : 1)) : 0;
    const up = n => Math.ceil(n / 5) * 5;
    return { fields: up(Folk.needs(s, 'fields', f)), flock: up(Folk.needs(s, 'flock', fl)), build: up(Folk.needs(s, 'build', b)) };
  }
  function autoWork(s) { // a sensible steward: fields, beasts, then building, a little guard, some rest
    const n = need(s), tilt = s.tilt || {}, w = { fields: 0, flock: 0, wood: 0, stone: 0, build: 0, clear: 0, guard: 0 }; let left = days(s);
    const q = Folk.quality(s, 'wood'), LOAD = { wood: 14, stone: 18 }, takes = (k, n) => Math.ceil(LOAD[k] * n / q / 5 - 1e-6) * 5, loads = k => Math.floor(w[k] * q / LOAD[k] + 1e-6);
    // as many whole loads of timber as of stone, beginning with whichever there is less of in the barn. What is too little for a load stays free
    const even = most => { for (let i = 0; i < 99; i++) { const by = ['wood', 'stone'].sort((a, b) => loads(a) - loads(b) || (a === 'wood' ? s.timber - s.stone : s.stone - s.timber)), k = by.find(k => takes(k, loads(k) + 1) - w[k] <= most); if (!k) return; const d = takes(k, loads(k) + 1) - w[k]; give(k, d); most -= d; } };
    const give = (k, d) => { const x = clamp(Math.floor(Math.min(d, left) / 5) * 5, 0, left); w[k] += x; left -= x; };
    give('fields', n.fields); give('flock', n.flock); give('build', n.build); // what an incident took is already gone from the days there are, so it comes out of the spare ones first
    give('guard', Math.max(s.flags.bandits ? 30 : 0, +tilt.guard || 0));
    if (s.timber < 6) give('wood', 30);
    if (s.steward === 'wood' || s.steward === 'stone' || (s.steward === 'clear' && s.acres < 28)) give(s.steward, left);
    if (s.steward === 'even') even(left);
    if (s.steward === 'mix' && left > 30) { const x = left - 30; if (s.acres < 28) give('clear', x / 3); even(left - 30); }
    s.work = w;
  }
  const SPARE = ['rest', 'wood', 'stone', 'clear', 'even', 'mix']; // what the steward does with man-days that no job needs. Without one of these, the player sets the work
  const replan = s => { if (s.steward) autoWork(s); };
  // Incidents can cost work, or lend some. That is remembered for the season, so that a new plan does not bring it back
  function shift(s, go) {
    const plan = s.work, was = { ...plan }, out = go();
    if (s.work === plan) for (const k in was) { const d = plan[k] - was[k]; if (d) (s.tilt ||= {})[k] = (s.tilt[k] || 0) + d; }
    return out;
  }
  const used = s => Object.values(s.work).reduce((a, b) => a + b, 0);

  // ---- markets ----
  function unitPrice(s, place, g) {
    const grain = g === 'ale' || Crops.FOOD.includes(g);
    const seas = grain ? [1.12, 1.2, .88, 1][season(s)] * (g === 'ale' ? Math.sqrt(s.dear) : s.dear) : 1;
    return GOODS[g].base * (PLACES[place].price[g] || 1) * seas * s.market[place][g];
  }
  const friend = (s, place) => place === 'warwick' ? (s.folk.sired.rel - 45) / 700 : 0;
  const sellAt = (s, p, g) => unitPrice(s, p, g) * (.92 + friend(s, p));
  const buyAt = (s, p, g) => unitPrice(s, p, g) * (1.1 - friend(s, p));
  function quote(s, place, g, n) { // total for n units, price moving as you trade; n<0 sells
    const m = s.market[place], old = m[g], step = GOODS[g].drop[PLACES[place].i] / 100; let tot = 0;
    for (let i = 0; i < Math.abs(n); i++) { tot += n > 0 ? buyAt(s, place, g) : sellAt(s, place, g); m[g] *= n > 0 ? 1 + step : 1 - step; }
    const now = m[g]; m[g] = old; return { total: n > 0 ? Math.ceil(tot) : Math.floor(tot), now };
  }
  const canTrade = (s, p) => p === 'village' || !!s.been[p];
  const noRoom = (s, g, n) => { const free = Math.max(0, Keep.room(s) - Keep.stored(s)); return GOODS[g].unit !== 'head' && n > free + .05 ? `Your stores are full: they have room for ${Math.floor(free)} more. Sell something, or build more room: ${Keep.roomier(s)}see Buildings, Stores.` : null; };
  function trade(s, place, g, n) {
    if (!canTrade(s, place) || !n) return 'You are not at that market.';
    if (n < 0 && s[g] < -n) return 'You do not have that many.';
    const q = quote(s, place, g, n);
    if (n > 0 && q.total > s.silver) return 'You do not have the silver.'; if (n > 0 && noRoom(s, g, n)) return noRoom(s, g, n);
    s.market[place][g] = q.now; add(s, g, n); add(s, 'silver', n > 0 ? -q.total : q.total);
    if (place === 'warwick' && q.total >= 25 && !s.been.sired) { s.been.sired = 1; rel(s, 'sired', 3, `You did good business together in ${dateOf(s.turn)}.`); }
    note(s, place); return null;
  }
  const note = (s, p) => { s.known[p] = { t: s.turn, at: Object.fromEntries(Object.keys(GOODS).map(g => [g, [r1(sellAt(s, p, g)), r1(buyAt(s, p, g))]])) }; };
  function travel(s, place) {
    if (s.actions < 1) return 'You have no time left this season.';
    const short = missing(s, { silver: PLACES[place].toll }); if (short) return `${short} for the tolls.`;
    s.actions--; add(s, 'silver', -PLACES[place].toll); s.been[place] = 1; note(s, place); return null;
  }

  // ---- building and training ----
  function startBuild(s, k) {
    const b = BUILDINGS[k];
    if (s.project || s.built[k]) return 'You are already building.';
    const short = missing(s, { silver: b.silver, timber: b.timber, stone: b.stone || 0, iron: b.iron }); if (short) return short + '.';
    add(s, 'silver', -b.silver); add(s, 'timber', -b.timber); add(s, 'stone', -(b.stone || 0)); add(s, 'iron', -b.iron);
    s.project = { k, left: b.days, t: s.turn, stone: b.stone || 0 }; log(s, `Work began on the ${b.name.toLowerCase()}.`); autoWork(s); return null;
  }
  function train(s, id, job) {
    const f = s.serfs.find(x => x.id === id);
    if (!f || f.train || f.away) return 'Not possible now.';
    if (!(job in JOBS)) return 'No such trade.'; if (s.silver < fee(job)) return `${missing(s, { silver: fee(job) })}. The teacher asks ${coin(fee(job))}.`;
    add(s, 'silver', -fee(job)); f.train = { job, left: 3, t: s.turn }; f.mood = clamp(f.mood + 6, 0, 100); trim(s); return null;
  }
  // orders can be taken back: everything is refunded in the season they were given, and nothing after that
  function cancelBuild(s) {
    const p = s.project; if (!p) return null; const b = BUILDINGS[p.k], full = p.t === s.turn; s.project = null;
    if (full) { add(s, 'silver', b.silver); add(s, 'timber', b.timber); add(s, 'stone', p.stone || 0); add(s, 'iron', b.iron); } autoWork(s); return `Work on the ${b.name.toLowerCase()} stops. ${full ? `You have your ${coin(b.silver)} and materials back.` : 'What you spent is gone.'}`;
  }
  function cancelTrain(s, id) {
    const f = s.serfs.find(x => x.id === id); if (!f?.train) return null; const full = f.train.t === s.turn, paid = fee(f.train.job); f.train = null; f.mood = clamp(f.mood - 6, 0, 100);
    if (full) add(s, 'silver', paid); return `${f.name} goes back to ordinary work. ${full ? `You have your ${coin(paid)} back.` : 'The money is spent.'}`;
  }
  function trim(s) { // keep the work plan inside the days there are
    let over = used(s) - days(s);
    for (const k of ['clear', 'stone', 'wood', 'guard', 'build', 'flock', 'fields']) { if (over <= 0) break; const c = Math.min(over, s.work[k]); s.work[k] -= c; over -= c; }
  }

  const joints = n => `${n} joint${n === 1 ? '' : 's'} of meat`;
  function butcher(s, g, n) { n = Math.min(n, s[g]); if (!CUTS[g] || n < 1) return 0; add(s, g, -n); add(s, 'meat', n * CUTS[g]); return n * CUTS[g]; }

  // ---- the season ----
  function beginSeason(s) {
    s.actions = s.cheat ? 9 : 3; s.been = {}; s.went = {}; s.visit = null; s.extra = false; s.brew = 0; s.tilt = {};
    if (season(s) === 0) { const x = rnd(s); if (s.flags.luck > s.turn) s.flags.luck = 0, s.wx = 1.2; else s.wx = x < .1 ? .55 : x < .35 ? .8 : x < .8 ? 1 : 1.2; }
    autoWork(s); note(s, 'village');
    s.queue = Story.draw(s);
    s.yearNews = Dynasty.season(s); Annals.begin(s); Fief.settle(s); s.queue = s.queue.filter(q => Story.get(q, s)); replan(s); // the new year can change who there is to work, and end what was about to happen
    if (s.log.length > 260) { const old = s.log.findIndex(l => !l.big); s.log.splice(old < 0 ? 0 : old, 1); }
  }
  function endSeason(s) {
    if (s.queue.length || s.over || s.fight) return; if (s.easy) Sandbox.refill(s); replan(s);
    const q = season(s), w = s.work, n = need(s), real = Object.fromEntries(Object.keys(TASKS).map(k => [k, Folk.done(s, k)])), out = [], f = clamp(w.fields / n.fields, 0, 1), fl = clamp(w.flock / n.flock, 0, 1);
    const say = (t, k) => out.push({ t, k: k || '' });
    const before = snap(s); let sown = 0;
    // fields
    if (q === 0) {
      s.flags.cut = 0; sown = Crops.sow(s, 'spr', say); s.cropBarley = f; s.cropWheat *= .9 + .1 * f; const what = Crops.names(s.crops.spr);
      say(!what ? 'The spring field is left empty this year.' : f < .95 ? `The ploughing was not finished before the rains, and some of the ${what} went in late.` : `The ${what} ${/ and /.test(what) || /[^s]s$/.test(what) ? 'are' : 'is'} sown and the furrows are straight.`, f < .95 ? 'bad' : '');
      if (s.wx < .7) say('The spring is cold and wet. Old hands are shaking their heads.', 'bad'); else if (s.wx > 1.1) say('Soft rain and warm days. The wheat is already high.', 'good');
    } else if (q === 1) {
      const k = .78 + .22 * f; s.cropWheat *= k; s.cropBarley *= k;
      if (s.flags.dam) { s.cropWheat *= .85; s.cropBarley *= .75; say('With the stream dammed, the lower field is cracked and thirsty.', 'bad'); }
      say(f < .9 ? 'Weeds got ahead of the hoes this summer.' : 'The crops are weeded and the hay is in.', f < .9 ? 'bad' : '');
      Crops.sicken(s, f < .9, say); s.flags.cut = Crops.quickAcres(s); if (s.flags.cut) say(`The early harvest brought in ${Crops.listed(Crops.reap(s, true, .5 + .5 * f))}.`, 'good'); else s.crops.soil = 0;
      const wool = Math.round(s.sheep * .95 * (.7 + .3 * fl)); add(s, 'wool', wool); say(`Shearing gave ${wool} fleeces.`);
    } else if (q === 2) {
      const part = standing(s) * 6 / (standing(s) * 6 + s.acres * 4), reap = clamp(w.fields / (n.fields * part), 0, 1), sow = clamp((w.fields - n.fields * part) / (n.fields * (1 - part)), 0, 1);
      say(`The harvest brought in ${Crops.listed(Crops.reap(s, false, reap))}.`, s.wx * reap < .85 ? 'bad' : 'good');
      const soil = (s.crops.soil || 0) + Crops.soil(s); s.crops.spr = {}; s.crops.soil = 0; s.flags.cut = 0; Crops.aside(s, say);
      if (reap < 1) say('There were not enough hands, and grain was left to rot in the field.', 'bad');
      sown = Crops.sow(s, 'win', say); s.cropWheat = sow * (1 + soil); if (Math.abs(soil) > .005) say(`This year’s spring field left the soil ${soil > 0 ? 'better' : 'poorer'}. The winter crops will grow ${Math.round(Math.abs(soil) * 100)}% ${soil > 0 ? 'more' : 'less'}.`, soil > 0 ? 'good' : 'bad');
      if (sow < .95) say('Not all of the winter field was sown.', 'bad');
      s.dear = clamp(1 / Math.pow(s.wx, .7), .85, 1.6);
      if (s.wx < .7) { stat(s, 'loyalty', -4); say('It is a hungry year for everyone. Grain will be dear.', 'bad'); }
      as('Your own farm', () => add(s, 'silver', 40)); say('Michaelmas rents brought 40 pence.');
    } else {
      const loss = .14 * (1 - f); if (loss > .02) { for (const g of Crops.FOOD) s[g] = r1(s[g] * (1 - loss)); say('Threshing fell behind and the rats ate well.', 'bad'); }
      as('Taxes and service', () => add(s, 'silver', -24)); say('The king’s geld took 24 pence.');
    }
    // beasts
    const shep = has(s, 'shepherd') ? 1 : .6;
    if (q === 0) { const room = 40 + Math.max(0, s.acres - 20) * 2, l = Math.min(Math.round(s.sheep * .22 * fl * (shep + .1)), Math.max(0, room - s.sheep)); add(s, 'sheep', l); if (l) say(`${l} lambs lived.`, 'good'); else if (s.sheep >= room) say('The pasture is full. Sell some sheep or clear more land.'); if (s.pigs) add(s, 'pigs', Math.min(3, Math.round(s.pigs * .4))); }
    if (q === 3) { const d = Math.round(s.sheep * (.05 + .1 * (1 - fl))); if (d) { add(s, 'sheep', -d); say(`${d} sheep died in the cold.`, 'bad'); } if (s.pigs > 3) { const k = Math.floor(s.pigs / 3); const j = butcher(s, 'pigs', k); say(`${k === 1 ? 'A pig was' : k + ' pigs were'} killed and salted for winter: ${j} joints of meat.`); } }
    // wood, clearing, building
    const logs = Math.floor(real.wood / 14 + 1e-6); if (logs) { add(s, 'timber', logs); say(`${logs} load${logs > 1 ? 's' : ''} of timber were cut.`); }
    const rocks = Math.floor((real.stone || 0) / 18 + 1e-6); if (rocks) { add(s, 'stone', rocks); say(`${rocks} load${rocks > 1 ? 's' : ''} of stone were gathered.`); }
    if (w.clear) { s.cleared = (s.cleared || 0) + real.clear; while (s.cleared >= 90 && s.acres < 28) { s.cleared -= 90; s.acres += 2; say('Two more acres have been cleared and will be sown from now on.', 'good'); } }
    if (s.project && w.build) {
      s.project.left -= real.build * (has(s, 'carpenter') ? 1.25 : 1);
      if (s.project.left <= 0) { const b = BUILDINGS[s.project.k]; s.built[s.project.k] = s.turn + 1; s.project = null; say(`The ${b.name.toLowerCase()} is finished!`, 'good'); log(s, `The ${b.name.toLowerCase()} was finished.`); stat(s, 'loyalty', 2); }
    }
    // brewing, mill, smithy
    if (s.built.brewhouse && s.brew) { const b = Math.min(s.brew, Math.floor(s.barley / 4)); add(s, 'barley', -4 * b); add(s, 'ale', b); if (b) say(`${b} barrel${b > 1 ? 's' : ''} of ale were brewed.`); }
    if (s.built.mill && s.built.mill <= s.turn) { if (s.flags.dam) say('The mill wheel stands still in the mud.', 'bad'); else { const m = q === 1 ? 16 : 22; as('Your own farm', () => add(s, 'silver', m)); say(`Grinding fees brought ${m} pence.`); } }
    if (s.built.smithy && s.built.smithy <= s.turn) { const m = has(s, 'smith') ? 14 : 6; as('Your own farm', () => add(s, 'silver', m)); say(`The smithy sold ${m} pence of tools.`); }
    // food
    let eat = Folk.barn(s) - Keep.fx(s, 'food') - (s.built.fishpond ? 4 : 0);
    if (q === 3) { const sa = Math.min(4, s.salt); add(s, 'salt', -sa); if (sa < 4) { eat += 5; const bad = Math.ceil(s.meat / 2); add(s, 'meat', -bad); say(`Without enough salt, ${bad ? `${joints(bad)} spoiled` : 'nothing would keep'}, and the hall ate more bread.`, 'bad'); } }
    eat = Math.max(0, eat); let served = s.serve ? Math.min(3, s.meat, Math.ceil(eat / JOINT)) : 0; served += clamp(Math.ceil((eat - served * JOINT - Crops.food(s)) / JOINT), 0, s.meat - served); // meat is eaten before anyone goes hungry
    if (served) { add(s, 'meat', -served); eat = Math.max(0, eat - served * JOINT); if (served >= 3) stat(s, 'loyalty', 1); say(`The hall ate ${joints(served)}, which saved ${served * JOINT} bushels of grain.`, 'good'); }
    const ate = Crops.eat(s, eat);
    const hungry = eat - ate; if (hungry > 1) { stat(s, 'loyalty', -7); stat(s, 'standing', -2); say('The stores ran out. The hall went hungry, and so did those you feed.', 'bad'); if (s.seedcorn || Object.keys(s.crops.seeds).length) say('There is still seed in the barn. You can eat it, but then there is less to sow.'); }
    const lost = Crops.spoil(s), bu = n => `${r1(n)} bushel${r1(n) === 1 ? '' : 's'}`, parts = [sown > 0 && `${bu(sown)} went into the ground as seed`, ate > 0 && `the hall and your cottagers ate ${bu(ate)}`, lost > 0 && `${bu(lost)} spoiled in the barn`].filter(Boolean);
    const off = Math.floor(s.meat * (s.keep.built.smokehouse ? .04 : .12) + .5); if (off) { add(s, 'meat', -off); say(`${joints(off).replace(/^./, c => c.toUpperCase())} went bad in the larder.${s.keep.built.smokehouse ? '' : ' A smokehouse would save most of it.'}`); }
    if (parts.length) say(`Where the food went: ${parts.join(', ')}.`);
    if (s.built.church) { stat(s, 'piety', 1); if (s.loyalty < 70) stat(s, 'loyalty', 1); }
    if (s.built.alehouse) { as('Your own farm', () => add(s, 'silver', 5)); if (s.loyalty < 60) stat(s, 'loyalty', 1); }
    // costs
    const rep = s.built.smithy ? 2 : 4; as('Running the hall', () => add(s, 'silver', -(UPKEEP + rep))); say(`Running the hall cost ${coin(UPKEEP)}, and repairs ${coin(rep)}.`);
    if (q === 1) { as('Taxes and service', () => add(s, 'silver', -SERVICE)); say(`Your yearly service to your overlord cost ${coin(SERVICE)}.`); }
    as('Mills and alehouses', () => Fief.season(s, say)); as('Hamlet crafts', () => Keep.season(s, say)); as('Goods from full stores', () => Keep.overflow(s, say)); as('Shares and lettings', () => { Places.season(s, say); Life.season(s, say); }); as('Soldiers', () => War.season(s, say));
    // people
    if (s.loyalty > 55) stat(s, 'loyalty', -(s.loyalty - 55) * .12); // goodwill fades unless it is kept up
    if (s.standing > 50) stat(s, 'standing', -(s.standing - 50) * .06);
    const idle = days(s) - used(s); if (idle >= 30) { stat(s, 'loyalty', idle >= 60 ? 2 : 1); say('Your people had time for their own land, and are glad of it.', 'good'); }
    if (s.extra) { stat(s, 'loyalty', -6); say('The extra days you demanded are resented.', 'bad'); }
    Folk.season(s, say, { hungry: hungry > 1, idle });
    for (const p of s.serfs) {
      if (p.away > 0 && --p.away === 0) say(`${p.name} is back at work.`, 'good');
      if (p.train && --p.train.left <= 0) { p.skill = p.train.job; p.train = null; say(`${p.name} is now a trained ${p.skill}.`, 'good'); }
      p.mood = clamp(Math.round(p.mood + (s.loyalty - p.mood) * .25), 0, 100);
    }
    for (const k in s.folk) { const p = s.folk[k]; if (p.loan && p.due <= s.turn) { if (s.silver >= p.loan) { add(s, 'silver', -p.loan); say(`You repaid ${p.name} ${coin(p.loan)}.`); rel(s, k, 6, 'You paid back your loan on time.'); p.loan = 0; } else { rel(s, k, -15, 'You failed to repay a loan when it was due.'); p.due = s.turn + 2; p.late = 1; say(`You could not repay ${p.name}. The debt stands.`, 'bad'); } } }
    if (s.flags.bandits && !s.built.palisade && War.ready(s).length < 4 && real.guard * (has(s, 'spearman') ? 2 : 1) < 30 && chance(s, .45)) { const t = Math.min(3, s.sheep); add(s, 'sheep', -t); const b = Math.round(Math.min(Keep.fx(s, 'save') ? 6 : 12, Math.max(0, s.silver))); add(s, 'silver', -b); say(`The ${Story.raid(s).who} in the wood came in the night and took ${t} sheep and ${coin(b)}.`, 'bad'); }
    if (s.silver < 0) { stat(s, 'standing', -5); say('You are in debt, and people talk.', 'bad'); }
    // markets settle
    for (const p in PLACES) for (const g in GOODS) { const m = s.market[p]; m[g] = clamp(m[g] + (1 - m[g]) * .3 + (rnd(s) - .5) * .14, .4, 1.8); }
    out.sort((a, b) => DONE.test(b.t) - DONE.test(a.t)); // what was finished comes first
    s.report = { t: s.turn, lines: out, diff: diff(before, snap(s)) };
    if (s.silver < -200) { if (s.estates) { s.estates--; add(s, 'silver', 300); say('To pay your debts, one of your villages had to be sold.', 'bad'); } else s.over = 'debt'; }
    if (s.loyalty <= 8) { if (s.estates) { s.estates--; stat(s, 'loyalty', 27); add(s, 'silver', -40); say('The village rose and burned the barn. Your men put it down, and one of your other villages broke away.', 'bad'); } else s.over = 'revolt'; }
    Fief.settle(s);
    s.report.lines.forEach(l => { l.t = Story.tr(s, l.t); });
    Life.close(s); s.turn++;
    if (s.over) log(s, Story.ending(s).title); else beginSeason(s);
  }

  const OPT = ['estates', 'infamy', 'seedcorn', 'meat', 'clothes', 'rye', 'oats', 'peas', 'beans', 'flax', 'stone'];
  const KEYS = ['silver', 'loyalty', 'standing', 'piety', 'arms', ...Object.keys(GOODS), 'acres', 'estates', 'infamy', 'seedcorn'];
  const snap = s => Object.fromEntries([...KEYS.map(k => [k, s[k]]), ...Object.keys(s.folk).flatMap(k => [['@' + k, s.folk[k].rel], ['#' + k, s.folk[k].came || 0]]), ['$', Outcome.look(s)]]);
  const diff = (a, b) => Object.keys(a).filter(k => k[0] !== '#' && k !== '$' && (k[0] !== '@' || a['#' + k.slice(1)] === b['#' + k.slice(1)])).map(k => [k, r1(b[k] - a[k])]).filter(x => Math.abs(x[1]) >= (x[0] === 'arms' ? .1 : .5)), also = (a, b) => Outcome.lines(a.$, b.$); // also: the changes that are not one of the KEYS, in words

  // the buildings that were finished in the season just gone, by name
  const DONE = /^(.+?)(?:: finished!| is finished[.!].*)$/, finished = s => (s.report?.lines || []).map(l => DONE.exec(l.t)?.[1]).filter(Boolean).map(n => n.replace(/^The /, '').replace(/^./, x => x.toUpperCase()));
  function choose(s, i, played) { // answer the first waiting event. played: its small game is over, or was left to chance
    const id = s.queue[0], e = Story.get(id, s); if (!e) { s.queue.shift(); return null; }
    const c = e.choices(s)[i]; if (!c || c.no) return null; if (!played && Feats.offer(s, id, c, i)) return { title: e.title(s), text: Feats.SAY[id], diff: [] };
    const a = snap(s), title = e.title(s), near = Later.before(s); s.queue.shift(); const arms = s.arms, who = s.head, [text, odds] = told(c.hint, () => as('Incidents and fights', () => shift(s, () => c.go(s)))); if ((s.arms = r1(s.arms)) !== arms && s.head === who) Dynasty.head(s).arms = s.arms; trim(s); Later.after(s, id, c.label, near); Sagas.after(s, id, c.label); replan(s);
    Fief.settle(s); s.queue = s.queue.filter(q => Story.get(q, s)); if (!Dynasty.head(s).dead) Dynasty.sync(s);
    log(s, `${title}: ${c.label.replace(/\.$/, '').replace(/^./, x => x.toLowerCase())}.`);
    const z = snap(s); return { title, text, diff: diff(a, z), also: also(a, z), odds, risky: /\d% chance/.test(c.hint || '') && !s.fight && !s.mini };
  }
  function act(s, id) { // one of the lord's own actions
    const a = Story.actions[id]; if (!a || s.actions < 1 || a.no?.(s)) return null;
    s.actions--; return after(s, a.name(s), () => a.go(s));
  }
  function after(s, title, f) { // do something, and tell what changed
    const b = snap(s), arms = s.arms, text = as('Your own actions', () => Story.tr(s, shift(s, f))); if ((s.arms = r1(s.arms)) !== arms) Dynasty.head(s).arms = s.arms; trim(s); replan(s);
    const z = snap(s); return { title, text, diff: diff(b, z), also: also(b, z) };
  }
  const worth = s => Math.round(s.silver + s.sheep * 5 + s.pigs * 8 + s.oxen * 30 + s.wheat * 2 + (s.barley + (s.seedcorn || 0)) * 1.25 + (s.meat || 0) * 3 + s.ale * 8 + s.wool * 1.5 + Crops.NEW.reduce((n, g) => n + (s[g] || 0) * GOODS[g].base, 0) + (s.clothes || 0) * 7 + (s.acres - 20) * 12 + (s.estates || 0) * 420 + Object.keys(s.built).reduce((n, k) => n + BUILDINGS[k].silver, 0));

  function valid(s) { // a pasted save is only text from somewhere, so check its shape
    try {
      if (!s || ![1, 2].includes(s.v) || !Number.isInteger(s.turn) || s.turn < 0 || s.turn > LAST_TURN || !['english', 'norman'].includes(s.origin)) return false;
      if (typeof Annals !== 'undefined' && Array.isArray(s.queue)) Annals.redate(s); // an old save may wait with an incident that has a new date now
      if (![...KEYS.filter(k => !OPT.includes(k)), 'rng', 'actions', 'wx', 'dear', 'cropWheat', 'cropBarley', 'brew'].every(k => Number.isFinite(s[k]))) return false;
      if (s.meat !== undefined && !(Number.isFinite(s.meat) && s.meat >= 0)) return false;
      if (s.clothes !== undefined && !(Number.isFinite(s.clothes) && s.clothes >= 0)) return false;
      if (s.stone !== undefined && !(Number.isFinite(s.stone) && s.stone >= 0)) return false;
      if (s.seedcorn !== undefined && !(Number.isFinite(s.seedcorn) && s.seedcorn >= 0)) return false;
      if (!['name', 'manor'].every(k => typeof s[k] === 'string' && s[k].length <= 24)) return false;
      if (!(s.serfs.length <= 12 && s.serfs.every(f => typeof f.name === 'string' && Number.isFinite(f.mood)) && Folk.valid(s))) return false;
      if (!['osbern', 'godgifu', 'thorkill', 'sired'].every(k => Number.isFinite(s.folk[k].rel) && Array.isArray(s.folk[k].mem))) return false;
      if (!Object.keys(PLACES).every(p => !s.market[p] && !['village', 'warwick', 'droitwich'].includes(p) || Object.keys(GOODS).every(g => Number.isFinite(s.market[p][g]) || OPT.includes(g) && s.market[p][g] === undefined))) return false;
      return (!s.steward || SPARE.includes(s.steward)) && Object.keys(TASKS).every(k => Number.isFinite(s.work[k]) || k === 'stone' && s.work[k] === undefined) && Object.keys(s.built).every(k => k in BUILDINGS) && (!s.project || s.project.k in BUILDINGS) && Array.isArray(s.queue) && s.queue.every(q => typeof q === 'string' && Story.get(q)) && Array.isArray(s.log) && Array.isArray(s.sched) && Keep.valid(s) && (typeof Sandbox === 'undefined' || Sandbox.validEasy(s)) && War.valid(s) && Life.valid(s) && Mini.valid(s) && Crops.valid(s) && (typeof Crusade === 'undefined' || Crusade.valid(s)) && (typeof Cathedral === 'undefined' || Cathedral.valid(s)) && Legacy.valid(s) && Sagas.valid(s) && (s.v === 1 || (['estates', 'infamy'].every(k => Number.isFinite(s[k])) && Dynasty.valid(s)));
    } catch { return false; }
  }
  function setSeed(s, n) { n = n > 0 ? Math.min(n, s.barley) : -Math.min(-n, s.seedcorn); s.barley = r1(s.barley - n); s.seedcorn = r1(s.seedcorn + n); } // move barley between the food store and the seed
  const survey = s => { if (typeof Woe !== 'undefined') Woe.survey(s); }; // is there silver under this land?
  function upgrade(s) { // bring an older save up to the present game
    if (s.cross?.at === 'camp') { s.cross.at = 'guy'; s.queue = ['cross_camp', 'cross_guy', ...s.queue.filter(q => q !== 'cross_camp')]; } // for a while on 2026-12-26 this stage had the name of the camp screen, and hid it
    if (typeof Annals !== 'undefined') Annals.redate(s); survey(s); if (s.flags.from === 128 && !s.cheat && !s.flags.y0) s.sand = 1; // came home rich from the crusade: the Sandbox tab
    for (const p in PLACES) s.market[p] ??= Object.fromEntries(Object.keys(GOODS).map(g => [g, 1])); Keep.setup(s); Life.setup(s); Folk.setup(s); Crops.setup(s); if (typeof Cathedral !== 'undefined') Cathedral.carry(s); for (const g of Crops.NEW) { for (const p in s.market) s.market[p][g] ??= 1; for (const p in s.known) if (s.known[p].at) s.known[p].at[g] ??= [r1(sellAt(s, p, g)), r1(buyAt(s, p, g))]; }
    if (s.meat === undefined) { s.meat = 0; s.serve = 1; for (const p in s.market) s.market[p].meat ??= 1; for (const p in s.known) if (s.known[p].at) s.known[p].at.meat ??= [r1(sellAt(s, p, 'meat')), r1(buyAt(s, p, 'meat'))]; }
    s.work.stone ??= 0; if (s.stone === undefined) { s.stone = 0; for (const p in s.market) s.market[p].stone ??= 1; for (const p in s.known) if (s.known[p].at) s.known[p].at.stone ??= [r1(sellAt(s, p, 'stone')), r1(buyAt(s, p, 'stone'))]; }
    if (s.clothes === undefined) { s.clothes = 0; s.weave = 1; for (const p in s.market) s.market[p].clothes ??= 1; for (const p in s.known) if (s.known[p].at) s.known[p].at.clothes ??= [r1(sellAt(s, p, 'clothes')), r1(buyAt(s, p, 'clothes'))]; }
    if (s.seedcorn === undefined) { s.seedcorn = season(s) === 0 || season(s) === 3 ? Math.min(s.barley, s.acres * 2) : 0; s.barley = r1(s.barley - s.seedcorn); } if (s.visit && !(s.visit.place in Places.LIST)) s.visit = null; if (!s.went || typeof s.went !== 'object') s.went = {}; for (const k in s.went) if (!(k in Places.LIST) || !Number.isFinite(s.went[k]?.left) || !Array.isArray(s.went[k].done)) delete s.went[k]; if (s.visit?.done?.length) s.went[s.visit.place] ??= { left: s.visit.left, done: [...s.visit.done] };
    if (!s.ret) { if (s.v === 1) { Dynasty.found(s); s.v = 1; } War.setup(s); } War.renew(s); War.groom(s);
    if (s.v === 1) { s.v = 2; if (s.over === 'end') s.over = null; if (!s.over && !s.queue.length && s.turn >= 20) beginSeason(s); }
    return s;
  }
  const build = f => (...a) => as('Building and upgrades', () => f(...a));
  return { noRoom, finished, missing, MASTER, learn, shade, as, CUTS, JOINT, butcher, joints, snap, diff, also, told, lot, upgrade, rig, setSeed, SEASONS, GOODS, PLACES, BUILDINGS, JOBS, fee, TASKS, clamp, r1, rnd, chance, pick, season, year, first, since, began, LAST_START, dateOf, coin, stat, add, rel, sched, log, mood, create, serfDays, days, has, need, autoWork, swing, replan, shift, used, sellAt, buyAt, quote, canTrade, trade: (...a) => as('Markets', () => trade(...a)), travel, bill, startBuild: build(startBuild), cancelBuild: build(cancelBuild), train: build(train), cancelTrain: build(cancelTrain), trim, note, endSeason, choose, act, after, worth, valid, };
})();
if (typeof module !== 'undefined') { module.exports = Game; globalThis.Game = Game; require('./crops.js'); }
