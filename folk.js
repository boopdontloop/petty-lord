// Petty Lord: the bodies of the six serfs and whoever joins them. Age, size and health decide what each one eats and how well each one works.
// A serf holds born (a year), size (0 to 3) and health (0 to 100).
const Folk = (() => {
  const G = Game, { clamp, chance, r1 } = G;
  const FOOD = 3, HALL = 9; // bushels a season: a grown person of medium size, and the hall itself
  const SIZES = [{ name: 'small', food: .8, heavy: .88, fine: 1.12 }, { name: 'medium', food: 1, heavy: 1, fine: 1 }, { name: 'large', food: 1.25, heavy: 1.15, fine: .88 }, { name: 'very large', food: 1.5, heavy: 1.25, fine: .78 }];
  const AGES = [{ to: 17, work: .85, food: 1.1 }, { to: 45, work: 1, food: 1 }, { to: 55, work: .9, food: .95 }, { to: 65, work: .75, food: .9 }, { to: 999, work: .55, food: .8 }];
  const HEALTH = [{ from: 70, name: 'good', work: 1, food: 1 }, { from: 45, name: 'fair', work: .9, food: .95 }, { from: 25, name: 'poor', work: .65, food: .8 }, { from: 0, name: 'very bad', work: .3, food: .6 }];
  const KIND = { fields: 'heavy', wood: 'heavy', stone: 'heavy', clear: 'heavy', guard: 'heavy', flock: 'fine', build: 'fine' };
  const FIRST = { godric: [1027, 2, 88], eadgyth: [1030, 0, 80], wulfric: [1041, 2, 92], tovi: [1044, 1, 90], aelfgifu: [1025, 0, 84], cenred: [1046, 1, 76] };

  const age = (s, f) => G.year(s) - f.born, ageBand = (s, f) => AGES.find(a => age(s, f) <= a.to), well = f => HEALTH.find(h => f.health >= h.from) || HEALTH.at(-1), size = f => SIZES[f.size];
  const best = (s, f) => { const a = age(s, f); return Math.min(a <= 45 ? 100 : a <= 55 ? 90 : a <= 65 ? 75 : 60, 82 + Math.floor(Tree.hash(f.name + f.born) * 19)); }; // nobody gets healthier than their years and their own body allow
  const roll = s => { const x = G.rnd(s); return x < .27 ? 0 : x < .7 ? 1 : x < .93 ? 2 : 3; };
  function fill(s, f) { // give a body to anyone who has none yet, such as a newcomer or somebody from an older save
    const o = G.year(s) < G.first(s) + 12 && FIRST[f.id]; f.born ??= o ? o[0] + G.first(s) - 1068 : G.year(s) - 19 - Math.floor(G.rnd(s) * 20); f.size ??= o ? o[1] : roll(s); f.health ??= o ? o[2] : 72 + Math.floor(G.rnd(s) * 24); home(s, f); surname(s, f); return f;
  }
  // last names (names.js) for everyone in a cottage who has none yet: those who held it before, the holder, husband or wife, and the children
  const LATE = 1230; // whoever is born from this year on has a family name that is handed down
  function surname(s, f) {
    const L = [...(f.line || []), f]; if (!L.some(p => !p.last || p.sp && !p.sp.last || p.kids.some(k => !k.last))) return; const not = Names.used(s); let of = null;
    for (const p of L) { const x = p.x || p.sex, own = of?.kids.find(k => k.last && k.n === (p.n || p.name) && k.b === (p.b || p.born)); if (own && !p.last) p.last = own.last; Names.give(s, p, { sex: x, side: 'english', job: p.skill, of: of && heirOf(of, p.b || p.born) }, not); couple(s, p, not); for (const k of p.kids) christen(s, p, k, not); of = p; }
  }
  const heirOf = (p, b) => { const x = p.x || p.sex, dad = x === 'f' && p.sp ? { ...p.sp, x: 'm' } : p; if (b < LATE) return dad; const kin = p.kids.find(k => k.last && k.b >= LATE); return kin ? { n: dad.n || dad.name, last: kin.last } : (p.b || p.born) >= LATE ? p : dad; }; // brothers and sisters share the name
  const couple = (s, p, not) => { if (p.sp && !p.sp.last) Names.give(s, p.sp, { sex: other(p.x || p.sex), side: 'english', wed: p.sp.b >= LATE ? p : null }, not); };
  const christen = (s, p, k, not) => Names.give(s, k, { side: 'english', of: heirOf(p, k.b) }, not);
  // villagers of later centuries have the names of their time
  function rename(s) {
    const used = [], fresh = x => { let n, g = 0; do n = Dynasty.hname(s, x, 'english'); while (used.includes(n) && g++ < 40); used.push(n); return n; }, set = (n, x) => { s.alias[n] = fresh(x); };
    for (const f of s.serfs) { const c = Story.canonOf(f.id), x = Story.FEM.includes(f.id) ? 'f' : 'm', [sp, kids] = HOME[f.id]; set(c, x); if (sp) set(sp[0], other(x)); for (const k of kids) set(k[0], k[1]); f.name = s.alias[c]; f.kin = f.kin.replace(/Hild|Bebbe|Tate/, n => s.alias[n]); }
    s.alias.Sired = fresh('m'); s.folk.sired.name = s.alias.Sired;
  }
  const setup = s => { if (s.flags.y0 > 1130 && !s.alias.Godric) rename(s); // once, when the game begins
    s.serfs.forEach(f => fill(s, f)); };
  // ---- families: f.sp is a husband or wife, f.kids are the children, f.line is everyone who held the cottage before, newest last ----
  const HOME = { godric: [['Hild', 1031], [['Edwy', 'm', 1053], ['Orm', 'm', 1057], ['Wynn', 'm', 1062]]], eadgyth: [['Aldred', 1026, 1066], [['Mildthryth', 'f', 1050], ['Goda', 'f', 1056]]], wulfric: [['Bebbe', 1045], [['Leofa', 'f', 1067]]], tovi: [null, []], aelfgifu: [null, []], cenred: [['Tate', 1047], []] };
  const alive = p => !p.d, kid = (n, x, b) => ({ n, x, b, d: 0 }), other = x => x === 'f' ? 'm' : 'f', wait = (s, k) => alive(k) && !k.to && G.year(s) - k.b >= 14;
  function home(s, f) { if (f.kids) return f; const o = f.id in HOME && !/^child of/.test(f.kin) && HOME[f.id]; f.sex ??= Story.FEM.includes(f.id) ? 'f' : 'm'; f.line ??= []; const by = G.first(s) - 1068, nm = n => by > 62 && s.alias[n] || n; f.sp = o && o[0] ? { n: nm(o[0][0]), b: o[0][1] + by, d: o[0][2] ? o[0][2] + by : 0 } : null; f.kids = o ? o[1].map(([n, x, b]) => kid(nm(n), x, b + by)) : []; return f; }
  const kinWords = f => { const k = (f.kids || []).filter(x => alive(x) && !x.to), sp = f.sp && alive(f.sp) ? `${f.sex === 'f' ? 'husband' : 'wife'} ${f.sp.n}` : f.sp ? f.sex === 'f' ? 'a widow' : 'a widower' : '', n = k.length ? `${k.length} child${k.length > 1 ? 'ren' : ''} at home` : ''; return [sp, n].filter(Boolean).join(', ') || f.kin; };
  function heir(s, f, died) { // the eldest child at home takes over the cottage and the work. If there is none, a cousin does
    home(s, f); const old = f.name, called = Names.full(f), y = G.year(s), k = f.kids.filter(k => wait(s, k)).sort((a, b) => a.b - b.b)[0], was = { n: old, last: f.last, x: f.sex, b: f.born, d: died ? y : y + 2 + Math.floor(G.rnd(s) * 9), sp: f.sp, kids: f.kids };
    if (k) { k.held = 1; f.line = [...f.line, was].slice(-4); f.name = k.n; f.last = k.last; f.sex = k.x; f.born = k.b; f.kin = `child of old ${old}`; } else { f.line = []; f.last = ''; f.sex = G.pick(s, ['m', 'f']); f.name = Dynasty.hname(s, f.sex, 'english'); f.born = y - 20; f.kin = `cousin of old ${old}`; }
    f.sp = null; f.kids = []; f.away = 0; f.train = null; f.size = roll(s); f.health = 80 + Math.floor(G.rnd(s) * 16); if (Story.canonOf(f.id)) s.alias[Story.canonOf(f.id)] = f.name; surname(s, f); return called;
  }
  function yearly(s, news) { // weddings, births, deaths and children leaving home
    const y = G.year(s), born = [];
    for (const f of s.serfs.slice()) {
      home(s, fill(s, f)); const a = y - f.born; if (a > 50 && chance(s, .12)) { const o = heir(s, f); news.push(`Old ${o} has stopped work. ${Names.full(f)} has taken over the cottage.`); continue; }
      if (f.sp && alive(f.sp) && chance(s, y - f.sp.b > 55 ? .08 : .01)) f.sp.d = y;
      if ((!f.sp || !alive(f.sp)) && a >= 18 && a < 42 && chance(s, .2)) { f.kids.forEach(k => { k.step ??= f.sp ? f.sp.n : ''; }); f.sp = { n: Dynasty.hname(s, other(f.sex), 'english'), b: f.born + Math.floor(G.rnd(s) * 7) - 3, d: 0 }; couple(s, f, Names.used(s)); news.push(`${Names.full(f)} has married ${Names.full(f.sp)}.`); }
      for (const k of f.kids) if (alive(k) && !k.held && chance(s, y - k.b < 2 ? .1 : y - k.b < 6 ? .03 : .004)) k.d = y;
      const mum = f.sex === 'f' ? a : f.sp ? y - f.sp.b : 0;
      if (f.sp && alive(f.sp) && mum >= 17 && mum < 43 && f.kids.filter(alive).length < 6 && chance(s, f.health < 45 ? .1 : .26)) { const x = G.pick(s, ['m', 'f']), used = [f.name, f.sp.n, ...f.kids.map(q => q.n), ...f.line.map(q => q.n || q)]; let nm = Dynasty.hname(s, x, 'english'); for (let i = 0; i < 12 && used.includes(nm); i++) nm = Dynasty.hname(s, x, 'english'); const k = kid(nm, x, y); christen(s, f, k, Names.used(s)); f.kids.push(k); born.push(`${k.n} to ${Names.full(f)} and ${f.sp.n}`); }
      const up = f.kids.filter(k => alive(k) && !k.to && !k.held && y - k.b >= 19).sort((p, q) => p.b - q.b); // the eldest waits for the cottage, and the others go out into the world
      for (const k of up.slice(1)) {
        if (s.serfs.length < 9 && chance(s, .12)) { k.to = s.manor; Story.newcomer(s, k.n, `child of ${f.name}`, null, 'hopeful'); const c = s.serfs.at(-1); c.sex = k.x; c.born = k.b; if (c.name === k.n) c.last = k.last; home(s, c); c.line = [...f.line, { n: f.name, last: f.last, x: f.sex, b: f.born, d: 0, of: f.id, sp: f.sp, kids: f.kids.map(q => q === k ? { ...q, held: 1, to: '' } : { ...q }) }].slice(-4); news.push(`${Names.full(c)}, child of ${Names.full(f)}, is grown, and has built a cottage at ${s.manor}.`); }
        else if (s.lands.length && chance(s, .5)) { const l = G.pick(s, s.lands); k.to = l.name; l.grow = (l.grow || 0) + .5; news.push(`${Names.full(k)}, child of ${Names.full(f)}, has gone to live in ${l.name}.`); }
      }
    }
    if (born.length) news.push(`Born at ${s.manor} this year: ${born.join('; ')}.`);
  }
  const hurt = (f, n) => { f.health = clamp(f.health - n, 1, 100); }; // an incident can make somebody ill, but only a season can kill

  // ---- food ----
  const food = (s, f) => r1(FOOD * size(f).food * ageBand(s, f).food * well(f).food);
  const barn = s => r1(HALL + s.serfs.filter(f => f.kind === 'cottager').reduce((n, f) => n + food(s, f), 0)); // villeins eat what they grow themselves

  // ---- work ---- everybody's man-days go into one pool, so what counts is the size of the people who give them
  const eff = (f, k) => size(f)[KIND[k]];
  function quality(s, k) { // what one man-day at this job is really worth, from the people there are
    const d = s.serfs.reduce((n, f) => n + G.serfDays(s, f), 0); return d ? s.serfs.reduce((n, f) => n + G.serfDays(s, f) * eff(f, k), 0) / d : 1;
  }
  const done = (s, k) => s.work[k] * quality(s, k), needs = (s, k, n) => n / quality(s, k); // how many man-days these people must give to do the work of n ordinary ones

  // ---- care ----
  const CARE = { herbs: { name: 'Herbs from the wise woman', cost: '6d', up: 15, no: s => s.silver < 6, pay: s => G.add(s, 'silver', -6) }, meat: { name: 'A joint of meat', cost: '1 joint', up: 8, no: s => s.meat < 1, pay: s => G.add(s, 'meat', -1) } };
  const careNo = (s, f, k) => f.cared === s.turn ? 'already cared for this season' : f.health >= best(s, f) ? 'as well as can be' : CARE[k].no(s) ? G.missing(s, k === 'herbs' ? { silver: 6 } : { meat: 1 }).toLowerCase() : '';
  function care(s, id, k) { const f = s.serfs.find(x => x.id === id); if (!f || !CARE[k] || careNo(s, f, k)) return null; CARE[k].pay(s); f.cared = s.turn; const was = f.health; f.health = Math.min(best(s, f), f.health + CARE[k].up); f.mood = clamp(f.mood + 5, 0, 100); return `${f.name}: health +${f.health - was}.`; }

  function season(s, say, { hungry, idle }) { // called once as each season closes, before the year turns
    const q = G.season(s);
    for (const f of s.serfs) {
      let d = f.health < 45 ? 7 : 4; if (q === 3) d -= 4; if (idle >= 30) d += 2; if (s.extra) d -= 6; if (hungry && f.kind === 'cottager') d -= 18; if (q === 2 && s.wx < .7) d -= 8;
      if (chance(s, q === 3 ? .1 : .045)) { d -= 28; say(`${Names.full(f)} has a fever. Health −28.`, 'bad'); }
      const top = best(s, f); f.health = Math.round(clamp(d > 0 ? Math.max(f.health, Math.min(top, f.health + d)) : f.health + d, 0, 100)); if (f.health > top) f.health = Math.max(top, f.health - 3);
      if (f.health <= 0) { const old = heir(s, f, true); G.stat(s, 'loyalty', -2); say(`${old} has died. Loyalty −2. ${Names.full(f)}, who is ${age(s, f)}, takes over the cottage.`, 'bad'); G.log(s, `${old} died, and ${Names.full(f)} took over the cottage.`); }
    }
  }
  const valid = s => s.serfs.every(f => (f.born === undefined || Number.isFinite(f.born)) && (f.size === undefined || f.size in SIZES) && (f.health === undefined || Number.isFinite(f.health)) && (f.kids === undefined || Array.isArray(f.kids) && Array.isArray(f.line) && f.kids.every(k => typeof k.n === 'string' && k.n.length < 40 && Number.isFinite(k.b)) && f.line.every(k => typeof k.n === 'string' && Array.isArray(k.kids))));
  return { home, kinWords, yearly, FOOD, HALL, SIZES, CARE, careNo, care, age, ageBand, well, size, best, fill, setup, heir, hurt, food, barn, quality, done, needs, season, valid };
})();
if (typeof module !== 'undefined') module.exports = global.Folk = Folk;
