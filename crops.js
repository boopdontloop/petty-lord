// Petty Lord: what grows in the two fields. Half of your acres are the winter field, sown in autumn. The other half are the spring field.
const Crops = (() => {
  const G = Game, { r1, clamp, chance, add, stat } = G;
  // field; quick: cut in summer, not autumn; out and seed: bushels for each acre; risk: chance of disease in a year; loss: how much of it dies;
  // tender: how much the weather moves the harvest (1 is all of it); soil: what it does to the winter field sown after it
  const LIST = {
    wheat:  { name: 'Wheat',  field: 'win', out: { wheat: 8 }, seed: { wheat: 2 }, risk: .1, loss: .35, tender: 1, ill: 'rust', what: 'The dearest bread, and the first thing that a buyer asks for' },
    rye:    { name: 'Rye',    field: 'win', out: { rye: 10 }, seed: { rye: 2 }, risk: .08, loss: .45, tender: .5, ill: 'ergot', what: 'Hardy, and grows where wheat sulks. If ergot gets into it, people see things: loyalty −4' },
    maslin: { name: 'Maslin', field: 'win', out: { wheat: 4.2, rye: 5.2 }, seed: { wheat: 1, rye: 1 }, risk: .05, loss: .25, tender: .75, ill: 'rust', what: 'Wheat and rye sown together, so that one of them always does well' },
    barley: { name: 'Barley', field: 'spr', out: { barley: 17.6 }, seed: { barley: 4 }, risk: .07, loss: .3, tender: 1, ill: 'smut', what: 'Bread, porridge and ale. The most food from an acre' },
    bere:   { name: 'Bere',   field: 'spr', quick: 1, out: { barley: 14.5 }, seed: { barley: 4 }, risk: .05, loss: .25, tender: .6, ill: 'smut', what: 'An old, quick barley with six rows to the ear. It fills the barn when it is emptiest' },
    drage:  { name: 'Drage',  field: 'spr', out: { barley: 8, oats: 8.5 }, seed: { barley: 2, oats: 2 }, risk: .04, loss: .2, tender: .75, ill: 'smut', what: 'Barley and oats sown together. It hardly ever fails completely' },
    oats:   { name: 'Oats',   field: 'spr', out: { oats: 17.5 }, seed: { oats: 4 }, risk: .04, loss: .25, tender: .4, ill: 'smut', what: 'Cheap, and almost impossible to kill. Rats love them' },
    peas:   { name: 'Peas',   field: 'spr', quick: 1, out: { peas: 9.5 }, seed: { peas: 2.5 }, risk: .14, loss: .5, tender: .8, soil: .12, ill: 'mildew', what: 'Dried, they keep for years. They leave the soil better than they found it' },
    beans:  { name: 'Beans',  field: 'spr', out: { beans: 10.5 }, seed: { beans: 2.5 }, risk: .12, loss: .45, tender: 1.1, soil: .15, ill: 'blackfly', what: 'Nothing is better for tired soil, and nothing is duller to eat' },
    flax:   { name: 'Flax',   field: 'spr', out: { flax: 8.5 }, seed: { flax: 1.5 }, risk: .15, loss: .6, tender: 1.3, soil: -.1, ill: 'wilt', what: 'Blue flowers, and then linen. Nobody can eat it, and it tires the soil' },
  };
  const FOOD = ['oats', 'barley', 'rye', 'beans', 'peas', 'wheat'], NEW = ['rye', 'oats', 'beans', 'peas', 'flax']; // eaten in this order, cheapest first
  const SPOIL = { wheat: .015, barley: .02, rye: .01, oats: .04, beans: .005, peas: .005 }, BARN = .2; // each season, and what a granary leaves of it
  const FIELDS = { win: 'Winter field', spr: 'Spring field' };
  const fresh = () => ({ plan: { wheat: 10, barley: 10 }, win: { wheat: 10 }, spr: {}, sick: {}, seeds: {} }); // shares are tenths of a field
  function setup(s) { for (const g of NEW) s[g] ??= 0; if (!s.crops) { s.crops = fresh(); if (G.season(s) === 1 || G.season(s) === 2) s.crops.spr = { barley: 10 }; } }
  const inField = f => Object.keys(LIST).filter(k => LIST[k].field === f), sum = (o, f) => inField(f).reduce((n, k) => n + (o[k] || 0), 0);
  const half = s => s.acres / 2, acres = (s, n) => r1(half(s) * (n || 0) / 10);
  const quickAcres = s => half(s) * Object.keys(s.crops.spr).reduce((n, k) => n + (LIST[k].quick ? s.crops.spr[k] : 0), 0) / 10;
  const food = s => r1(FOOD.reduce((n, g) => n + (s[g] || 0), 0));
  function eat(s, n) { let left = n; for (const g of FOOD) { const x = Math.min(left, s[g] || 0); if (x > 0) { s[g] = r1(s[g] - x); left -= x; } if (left <= 1e-6) break; } return n - left; } // returns what there was to eat
  function plan(s, k, n) { // give a crop one tenth more of its field, or one less. A full field takes it from the biggest other crop
    const c = LIST[k], P = s.crops.plan; if (!c || Math.abs(n) !== 1) return; const now = P[k] || 0; if (n < 0 ? !now : now >= 10) return;
    if (n > 0 && sum(P, c.field) >= 10) { const o = inField(c.field).filter(x => x !== k).sort((a, b) => (P[b] || 0) - (P[a] || 0))[0]; if (!--P[o]) delete P[o]; }
    P[k] = now + n; if (!P[k]) delete P[k];
  }
  function seedFor(s, field) { const o = {}; for (const k of inField(field)) for (const g in LIST[k].seed) if (s.crops.plan[k]) o[g] = r1((o[g] || 0) + LIST[k].seed[g] * half(s) * s.crops.plan[k] / 10); return o; }
  const barleySeed = s => seedFor(s, 'spr').barley || 0;
  const kept = (s, g) => g === 'barley' ? s.seedcorn : s.crops.seeds[g] || 0;
  const keep = (s, g, n) => { if (g === 'barley') s.seedcorn = r1(n); else if (n > .05) s.crops.seeds[g] = r1(n); else delete s.crops.seeds[g]; };
  const free = s => { for (const g in s.crops.seeds) { add(s, g, s.crops.seeds[g]); delete s.crops.seeds[g]; } }; // seed goes back to the food store
  function aside(s, say) { const want = seedFor(s, 'spr'), told = []; for (const g in want) { const n = r1(clamp(want[g] - kept(s, g), 0, s[g])); if (n > 0) { s[g] = r1(s[g] - n); keep(s, g, kept(s, g) + n); told.push(`${n} of ${G.GOODS[g].name.toLowerCase()}`); } } if (told.length) say(`Set aside as seed for next spring: ${told.join(', ')}.`); }
  function sow(s, field, say) { // returns bushels sown from your own barn. What is missing is bought in the village, for up to half of your money
    const want = seedFor(s, field), got = {}; let own = 0;
    for (const g in want) {
      const a = field === 'spr' ? Math.min(kept(s, g), want[g]) : 0, b = Math.min(s[g], r1(want[g] - a)); if (a) keep(s, g, kept(s, g) - a); s[g] = r1(s[g] - b); own += a + b;
      if (b > .5 && field === 'spr') say(`There was not enough ${G.GOODS[g].name.toLowerCase()} set aside as seed, so ${r1(b)} bushels came out of the barn.`);
      let n = Math.ceil(want[g] - a - b - .05), q; while (n > 0 && (q = G.quote(s, 'village', g, n)).total > s.silver / 2) n--;
      if (n > 0) { s.market.village[g] = q.now; G.as('Markets', () => add(s, 'silver', -q.total)); say(`Your steward bought ${n} ${G.GOODS[g].unit}${n > 1 ? 's' : ''} of ${G.GOODS[g].name.toLowerCase()} seed for ${G.coin(q.total)}.`); } got[g] = Math.min(1, (a + b + Math.max(0, n)) / want[g]);
    }
    const out = {}; for (const k of inField(field)) { const p = s.crops.plan[k]; if (p) { const x = p * Math.min(...Object.keys(LIST[k].seed).map(g => got[g] ?? 1)); if (x > .01) out[k] = Math.round(x * 1000) / 1000; } }
    s.crops[field] = out; for (const k of inField(field)) delete s.crops.sick[k]; const short = Object.keys(s.crops.plan).some(k => LIST[k].field === field && (out[k] || 0) < s.crops.plan[k] * .99); if (short) say('There was too little seed, so part of the field stands empty.', 'bad'); if (field === 'spr') free(s); return r1(own);
  }
  const names = o => { const L = Object.keys(o).map(k => LIST[k].name.toLowerCase()); return L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] || ''; };
  const risk = (s, k, share, weeds) => clamp(LIST[k].risk * (share <= 5 ? .6 : 1) * (s.wx < .7 ? 1.8 : 1) * (weeds ? 1.4 : 1), 0, .6); // half a field or less is 40% safer, a cold wet year is 80% worse, and weeds 40%
  function sicken(s, weeds, say) { for (const f of ['win', 'spr']) for (const k in s.crops[f]) if (chance(s, risk(s, k, s.crops[f][k], weeds))) { const c = LIST[k]; s.crops.sick[k] = 1; say(`There is ${c.ill} in the ${c.name.toLowerCase()}. ${Math.round(c.loss * 100)}% of it is lost.`, 'bad'); if (k === 'rye') { stat(s, 'loyalty', -4); say('Before anyone noticed, some of it had been eaten. Three people saw the Devil, and he was very polite.', 'bad'); } } }
  function reap(s, quick, done) { // cuts what is ripe; done is how much of it there were hands for
    const got = {}; for (const f of ['win', 'spr']) for (const k in s.crops[f]) { const c = LIST[k]; if (!!c.quick !== quick) continue; const wx = 1 + (s.wx - 1) * c.tender, a = half(s) * s.crops[f][k] / 10 * wx * (f === 'win' ? s.cropWheat : s.cropBarley) * (s.crops.sick[k] ? 1 - c.loss : 1) * done; for (const g in c.out) got[g] = (got[g] || 0) + a * c.out[g]; }
    for (const g in got) { got[g] = Math.round(got[g]); add(s, g, got[g]); } if (quick) { s.crops.soil = soil(s); for (const k in s.crops.spr) if (LIST[k].quick) delete s.crops.spr[k]; } return got;
  }
  const soil = s => Object.keys(s.crops.spr).reduce((n, k) => n + (LIST[k].soil || 0) * s.crops.spr[k] / 10, 0); // what this year's spring field leaves behind
  const listed = got => Object.keys(got).filter(g => got[g]).map(g => `${got[g]} ${G.GOODS[g].unit}${got[g] === 1 ? '' : 's'} of ${G.GOODS[g].name.toLowerCase()}`).join(', ').replace(/, ([^,]*)$/, ' and $1') || 'nothing at all';
  const rot = (s, g) => (SPOIL[g] || 0) * (s.built.granary ? BARN : 1) * (1 - Gear.passFx(s, 'dry'));
  function spoil(s) { let n = 0; for (const g of FOOD) if (s[g]) { const was = s[g]; s[g] = r1(s[g] * (1 - rot(s, g))); n += was - s[g]; } return r1(n); }
  function tint(s, kind, i, q) { // the colour of a strip in the pictures, or nothing for the usual one
    if (kind > 1 || q === 0 || q === 3) return null; const o = s.crops?.[kind ? 'spr' : 'win'], L = Object.keys(o || {}); if (!L.length) return '#a89358'; const k = L[Math.floor(i / 3) % L.length];
    return { rye: ['#b9b56a', '#cdb56a'], maslin: ['#b5b452', '#d8b04c'], oats: ['#a9b96a', '#dccf95'], drage: ['#a3b45a', '#d2bd72'], peas: ['#7fae55', '#7fae55'], beans: ['#5f8a4a', '#6d6a3a'], flax: ['#7f9fd6', '#b9a56a'] }[k]?.[q - 1] || null;
  }
  const valid = s => { if (!NEW.every(g => s[g] === undefined || Number.isFinite(s[g]) && s[g] >= 0)) return false; const c = s.crops; if (c === undefined) return true; const ok = (o, top, keys) => o && typeof o === 'object' && Object.keys(o).every(k => Object.hasOwn(keys, k) && Number.isFinite(o[k]) && o[k] >= 0 && o[k] <= top);
    return ok(c.plan, 10, LIST) && ok(c.win, 10, LIST) && ok(c.spr, 10, LIST) && ok(c.sick, 1, LIST) && ok(c.seeds, 200, G.GOODS) && sum(c.plan, 'win') <= 10 && sum(c.plan, 'spr') <= 10 && (c.soil === undefined || Number.isFinite(c.soil)); };
  return { LIST, FOOD, NEW, FIELDS, setup, inField, sum, half, acres, quickAcres, food, eat, plan, seedFor, barleySeed, free, aside, sow, names, risk, sicken, reap, soil, listed, rot, spoil, tint, valid };
})();
if (typeof module !== 'undefined') { module.exports = Crops; globalThis.Crops = Crops; }
