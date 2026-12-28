// Petty Lord: the battlefield. Units stand on a grid, 10 squares wide and 5 deep, and move, shoot and fight turn by turn.
// Your side starts on the left. Everything that a unit can do comes from its men, their gear, and where it stands.
const Field = (() => {
  const G = Game, { rnd, clamp } = G, W = 10, H = 5, LAST = 24;
  const KINDS = { foot: { name: 'Infantry', speed: 1 }, bow: { name: 'Archers', speed: 1 }, horse: { name: 'Cavalry', speed: 3 } };
  const GROUND = {
    open: { name: 'Open field', what: 'Nothing in the way. Good for cavalry' },
    hill: { name: 'A hill', what: 'Your side starts on high ground, which gives 25% better defence, and archers up there reach one square further' },
    ford: { name: 'A river', what: 'A river runs down the middle. Nobody can charge out of the water, and anyone standing in it defends 30% worse' },
    wood: { name: 'Between two woods', what: 'Trees along the top and bottom. In them arrows do half as much, and cavalry are slow and cannot charge' },
    mist: { name: 'Low ground, in mist', what: 'Bows reach one square less, and hit less often' },
  };
  const at = (g, x, y) => g === 'hill' && x < 3 ? 'hill' : g === 'ford' && (x === 4 || x === 5) ? 'water' : g === 'wood' && (y === 0 || y === H - 1) && x > 1 && x < 8 ? 'trees' : '';
  const ORDERS = {
    attack: { name: 'Attack the nearest', what: 'Go for the closest enemy' },
    hold: { name: 'Hold and brace', what: '20% better defence. Braced spears stop a charge. Archers keep shooting' },
    back: { name: 'Fall back', what: 'Give ground and get their breath. Dangerous in the middle of a fight' },
  };
  const STYLES = { steady: { tell: 'They say that he fights from behind a wall, even where there is no wall.' }, fierce: { tell: 'He has never been known to wait for anything.' }, cunning: { tell: 'He likes to come at people from the side.' }, nervous: { tell: 'His men are said to look over their shoulders.' } };
  const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)), up = us => us.filter(u => !u.broke), side = (f, k) => up(f.units).filter(u => u.side === k), find = (f, id) => f.units.find(u => u.id === id);
  const worth = u => u.n * Math.sqrt(u.att * (u.core + u.arm) / 1.1) * (u.kind === 'horse' ? 1.1 : 1);
  // o: side, kind, name, type (weapon), n, att, core (skill in defence), arm (armour), shock, shoot, mor, men
  function unit(f, o) { const T = Gear.TYPES[o.type], n = Math.max(1, o.n); return { id: f.uid = (f.uid || 0) + 1, side: o.side, kind: o.kind, name: o.name, type: o.type, n, n0: n, att: o.att, core: o.core, arm: o.arm, shock: o.shock || 0, shoot: o.shoot || 0, heavy: o.heavy ?? 1, mor: o.mor ?? 60, tired: 0, x: 0, y: 0, face: o.side ? -1 : 1, order: { k: 'attack' }, foe: 0, broke: 0, ran: 0, hold: 0, men: o.men || [], range: o.kind === 'bow' ? T.range : 0 }; }
  const COLS = { foot: [2, 1, 0], bow: [1, 0, 2], horse: [1, 2, 0] }, ROWS = { foot: [2, 1, 3, 0, 4], bow: [2, 1, 3, 0, 4], horse: [0, 4, 1, 3, 2] };
  function place(f, k, wide) { // set out one side: infantry in front, archers behind, cavalry on the flanks
    const taken = new Set(); for (const u of side(f, k).sort((a, b) => ['foot', 'horse', 'bow'].indexOf(a.kind) - ['foot', 'horse', 'bow'].indexOf(b.kind))) { let done = 0; for (const c of COLS[u.kind]) { for (const r of ROWS[wide && u.kind === 'foot' ? 'foot' : u.kind]) if (!taken.has(c + ',' + r)) { taken.add(c + ',' + r); u.x = k ? W - 1 - c : c; u.y = r; done = 1; break; } if (done) break; } }
  }
  const who = (f, x, y) => up(f.units).find(u => u.x === x && u.y === y);
  const reach = (f, u) => u.range + (at(f.ground, u.x, u.y) === 'hill' ? 1 : 0) - (f.ground === 'mist' ? 1 : 0);
  const speed = (f, u) => u.kind === 'horse' ? (at(f.ground, u.x, u.y) === 'trees' || u.tired > 80 ? 1 : u.heavy > 2.5 ? 2 : 3) : 1;
  const locked = (f, u) => up(f.units).some(v => v.side !== u.side && far(u, v) < 2);
  // from where does a hit on v come? front, flank or rear
  function angle(u, v) { const dx = u.x - v.x; if (dx * v.face > 0) return 'front'; return dx === 0 ? 'flank' : 'rear'; }
  const defence = (f, v, T, how) => (v.core * Gear.TYPES[v.type].def + v.arm * (1 - T.pierce * .85)) * (v.hold && how === 'front' ? 1.2 : 1) * ({ hill: 1.25, water: .7 }[at(f.ground, v.x, v.y)] || 1);
  // the share of v that u would strike down in a turn
  function blow(f, u, v) {
    const T = Gear.TYPES[u.type], V = Gear.TYPES[v.type], how = angle(u, v); let a = u.att * T.att;
    if (v.kind === 'horse') a *= T.cav; if (u.kind === 'horse' && v.kind === 'bow') a *= 1.35;
    const wall = v.hold && V.cav > 1.5 && how === 'front'; let charge = u.ran > 1 && !['water', 'trees'].includes(at(f.ground, u.x, u.y)) ? u.shock * (wall ? 0 : 1) : 0; if (u.kind === 'horse' && u.ran > 1 && wall) a *= .6; a *= 1 + charge;
    if (v.hold && V.cav > 1.5 && u.kind === 'horse' && u.ran > 1) a *= .8; if (u.hold && T.cav > 1.5 && v.kind === 'horse' && v.ran > 1) a *= 1.5;
    a *= { front: 1, flank: 1.35, rear: 1.7 }[how] * (1 - u.tired / 210) * (.75 + clamp(u.mor, 0, 80) / 320); return { how, charge, wall, p: Math.sqrt(u.n / v.n) * Math.sqrt(u.n / v.n) * a / defence(f, v, T, how) * .125 };
  }
  function volley(f, u, v) { const T = Gear.TYPES[u.type], d = far(u, v); return u.n / v.n * u.shoot * T.shoot / (v.core * .75 + v.arm * 1.35 * (1 - T.pierce)) * .078 * (v.kind === 'horse' ? 1.25 : 1) * (d > 3 ? .8 : 1) * (at(f.ground, v.x, v.y) === 'trees' ? .5 : 1) * (f.ground === 'mist' ? .7 : 1) * (1 - u.tired / 260) * (who(f, u.x + u.face, u.y)?.side === u.side ? .85 : 1); }
  const canShoot = (f, u, v) => u.kind === 'bow' && far(u, v) <= reach(f, u) && far(u, v) > 1 && !up(f.units).some(w => w.side === u.side && far(w, v) < 2);

  function step(f, u, goal, stop) { // walk towards a square, round whoever is in the way
    if (u.x === goal.x && u.y === goal.y) return false; const key = (x, y) => y * W + x, taken = new Set(); for (const o of f.units) if (!o.broke) taken.add(key(o.x, o.y)); const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !taken.has(key(x, y)), from = { [key(u.x, u.y)]: -1 }, q = [[u.x, u.y]]; let best = null, bd = far(u, goal) + (Math.abs(u.x - goal.x) + Math.abs(u.y - goal.y)) * .01;
    while (q.length) { const [x, y] = q.shift(), d = Math.max(Math.abs(x - goal.x), Math.abs(y - goal.y)) + (Math.abs(x - goal.x) + Math.abs(y - goal.y)) * .01; if (d < bd - 1e-6) { bd = d; best = [x, y]; if (d <= stop + .021 && stop || !d) break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) if (free(x + a, y + b) && from[key(x + a, y + b)] === undefined) { from[key(x + a, y + b)] = key(x, y); q.push([x + a, y + b]); } }
    if (!best) return false; let k = key(...best); const home = key(u.x, u.y); while (from[k] !== home && from[k] >= 0) k = from[k]; const x = k % W, y = Math.floor(k / W); if (x !== u.x) u.face = x > u.x ? 1 : -1; u.x = x; u.y = y; return true;
  }
  const near = (f, u) => side(f, 1 - u.side).sort((a, b) => far(u, a) - far(u, b) || worth(a) - worth(b))[0];
  // what a captain who knows his business would order
  function think(s, f, k, style) {
    const mine = side(f, k), foes = side(f, 1 - k); if (!foes.length) return; const bows = mine.filter(u => u.kind === 'bow').reduce((n, u) => n + worth(u), 0), theirs = foes.filter(u => u.kind === 'bow').reduce((n, u) => n + worth(u), 0), wait = f.turn < 7 && (style === 'steady' || style === 'nervous') && bows >= theirs * .9 || f.turn < 2 && style === 'cunning';
    for (const u of mine) { const n = near(f, u), d = far(u, n);
      if (u.kind === 'bow') { u.order = d < 3 && n.kind !== 'bow' && u.x !== (k ? W - 1 : 0) && d > 1 ? { k: 'back' } : foes.some(v => canShoot(f, u, v)) ? { k: 'hold' } : { k: 'attack' }; continue; }
      if (u.kind === 'horse') { const val = v => blow(f, { ...u, ran: 2, x: v.x, y: v.y + 1 }, v).p * (v.kind === 'bow' ? 1.7 : 1) * (v.foe ? 1.5 : 1) * (v.hold && Gear.TYPES[v.type].cav > 1.5 ? .35 : 1) / (1 + far(u, v) * .07), t = foes.slice().sort((a, b) => val(b) - val(a))[0]; if (wait && d > 3 && !foes.some(v => v.foe)) u.order = { k: 'hold' }; else u.order = { k: 'attack', t: t.id, wide: style === 'cunning' ? 1 : 0 }; continue; }
      const horses = foes.some(v => v.kind === 'horse' && far(u, v) < 5); if (d < 2) u.order = { k: Gear.TYPES[u.type].cav > 1.5 && n.kind === 'horse' ? 'hold' : 'attack', t: undefined }; else if (wait) u.order = { k: 'hold' }; else if (style === 'nervous' && u.mor < 40) u.order = { k: 'back' }; else u.order = { k: d === 2 && Gear.TYPES[u.type].cav > 1.5 && horses && n.kind === 'horse' ? 'hold' : 'attack' };
    }
  }
  const nm = u => u.side ? `their ${u.name.toLowerCase()}` : `your ${u.name.toLowerCase()}`, Cap = t => t.replace(/^./, c => c.toUpperCase());
  const many = u => /s$|men$|cavalry|infantry/i.test(u.name), vb = (u, a, b) => many(u) ? a : b;
  function turn(s, f) { // everyone acts on their orders; returns 'win', 'lose', 'draw' or null
    f.turn++; const L = [], hurt = {}, shake = {}, add = (v, p, m) => { hurt[v.id] = (hurt[v.id] || 0) + p; shake[v.id] = (shake[v.id] || 0) + p * 135 * m; }, luck = () => .8 + rnd(s) * .4; f.shots = [];
    for (const u of up(f.units)) { u.ran = 0; u.hold = u.order.k === 'hold' ? 1 : 0; u.was = locked(f, u) ? 1 : 0; if (u.order.t && !up(f.units).some(v => v.id === u.order.t)) u.order = { k: 'attack' }; }
    // moving: cavalry first, and the two sides take turns to go first
    const seq = up(f.units).sort((a, b) => speed(f, b) - speed(f, a) || (a.side === f.turn % 2 ? -1 : 1) - (b.side === f.turn % 2 ? -1 : 1) || a.id - b.id);
    for (const u of seq) {
      const o = u.order; if (o.k === 'hold') { u.tired = Math.max(0, u.tired - (u.was ? 0 : 9)); continue; }
      if (o.k === 'back') { const hit = u.was; for (let i = 0; i < speed(f, u); i++) { const x = u.x + (u.side ? 1 : -1); if (x < 0 || x >= W) break; const y = [u.y, u.y - 1, u.y + 1].find(y => y >= 0 && y < H && !who(f, x, y)); if (y === undefined) break; u.x = x; u.y = y; } u.face = u.side ? -1 : 1; u.tired = Math.max(0, u.tired - (hit ? 0 : 12)); if (hit) { const p = .05 * luck(); add(u, p, 1.2); L.push([2, `${Cap(nm(u))} ${vb(u, 'come', 'comes')} away, and ${vb(u, 'lose', 'loses')} people doing it.`]); } continue; }
      const tgt = o.t && find(f, o.t), goal = o.k === 'move' ? { x: o.x, y: o.y } : tgt || near(f, u); if (!goal) continue;
      if (o.k !== 'move' && u.kind === 'bow') { if (up(f.units).some(v => v.side !== u.side && canShoot(f, u, v)) && (!tgt || canShoot(f, u, tgt)) || u.was) continue; }
      let k = speed(f, u), moved = 0; if (o.k !== 'move' && far(u, goal) < 2) k = 0; if (u.was && u.kind !== 'horse' && k && o.k !== 'move' && !tgt) k = 0;
      const x0 = u.x, y0 = u.y; while (k-- > 0) { let g = goal; if (o.k !== 'move' && u.kind === 'horse' && far(u, goal) > 1) { const beh = [{ x: goal.x - goal.face, y: goal.y }, { x: goal.x, y: goal.y - 1 }, { x: goal.x, y: goal.y + 1 }].filter(c => c.x >= 0 && c.x < W && c.y >= 0 && c.y < H && !who(f, c.x, c.y)); if ((goal.foe || o.wide) && beh.length) g = beh.sort((a, b) => far(u, a) - far(u, b) || (a.x === goal.x) - (b.x === goal.x))[0]; } if (!step(f, u, g, g === goal && o.k !== 'move' ? 1 : 0)) break; moved++; if (o.k !== 'move' && far(u, goal) < 2 && (g === goal || u.x === g.x && u.y === g.y)) break; if (at(f.ground, u.x, u.y) === 'water') break; }
      if (moved && u.was) { add(u, .04 * luck(), 1); } u.ran = Math.max(Math.abs(u.x - x0), Math.abs(u.y - y0)); u.tired = clamp(u.tired + (moved ? (u.kind === 'horse' ? 3 : 2) + u.heavy * 1.6 : -7), 0, 100);
      if (o.k === 'move' && u.x === o.x && u.y === o.y) u.order = { k: 'hold' };
    }
    // shooting
    for (const u of up(f.units)) if (u.kind === 'bow' && !locked(f, u) && u.order.k !== 'back' && !u.ran) { const c = up(f.units).filter(v => v.side !== u.side && canShoot(f, u, v)); if (!c.length) continue; const v = c.find(v => v.id === u.order.t) || c.sort((a, b) => volley(f, u, b) * (b.kind === 'horse' ? 1.2 : 1) - volley(f, u, a) * (a.kind === 'horse' ? 1.2 : 1))[0], p = volley(f, u, v) * luck(); add(v, p, .95); u.tired = clamp(u.tired + 3, 0, 100); f.shots.push([u.x, u.y, v.x, v.y, u.side]); L.push([p, `${Cap(nm(u))} ${vb(u, 'shoot', 'shoots')} at ${nm(v)}${p > .09 ? ', and the front rank goes down like barley' : p < .025 ? ', mostly into the shields' : ''}.`]); }
    // hand to hand: each unit faces one enemy, and anyone else who reaches it has its flank or its back
    const T = up(f.units), pair = []; for (const u of T) { const c = T.filter(v => v.side !== u.side && far(u, v) < 2); u.foe = !c.length ? 0 : (c.find(v => v.id === u.order.t) || c.find(v => v.id === u.foe) || c.sort((a, b) => (a.kind === 'bow') - (b.kind === 'bow') || worth(b) - worth(a))[0]).id; if (u.foe) pair.push([u, find(f, u.foe)]); }
    for (const [u, v] of pair) if (u.x !== v.x && !(v.foe && u.foe !== v.id)) { const first = pair.filter(([a, b]) => b === u); if (!first.length || first.some(([a]) => a === v)) u.face = v.x > u.x ? 1 : -1; } else if (u.x === v.x && v.foe === u.id && u.foe === v.id) { /* side by side: neither has a front */ }
    const out = pair.map(([u, v]) => { const b = blow(f, u, v); if (b.how === 'flank' && v.foe === u.id) { b.how = 'front'; b.p /= 1.35; } return [u, v, b]; });
    for (const [u, v, b] of out) { const p = b.p * luck(); add(v, p, { front: 1, flank: 1.3, rear: 1.6 }[b.how] + b.charge * .3); const w = b.wall && u.kind === 'horse' && u.ran > 1;
      L.push([p + (w ? .3 : 0) + (b.how !== 'front' ? .15 : 0) + b.charge * .2, w ? `${Cap(nm(u))} ${vb(u, 'charge', 'charges')} straight onto a hedge of spears.` : b.charge > .4 ? `${Cap(nm(u))} ${vb(u, 'charge', 'charges')} ${nm(v)}${{ front: '', flank: ' from the side', rear: ' from behind' }[b.how]}${p > .2 ? '. It is terrible to watch' : ''}.` : b.how === 'rear' ? `${Cap(nm(u))} ${vb(u, 'fall', 'falls')} on ${nm(v)} from behind.` : b.how === 'flank' ? `${Cap(nm(u))} ${vb(u, 'get', 'gets')} into the side of ${nm(v)}.` : `${Cap(nm(u))} ${vb(u, 'fight', 'fights')} ${nm(v)}${p > .13 ? ', and cuts deep' : p < .05 ? ', and gets nowhere' : ''}.`.replace('and cuts', many(u) ? 'and cut' : 'and cuts').replace('and gets', many(u) ? 'and get' : 'and gets')]); u.tired = clamp(u.tired + 5 + u.heavy * 1.5 + (u.ran > 1 ? 4 : 0), 0, 100); }
    for (const u of T) { const p = clamp(hurt[u.id] || 0, 0, .6); u.n *= 1 - p; u.mor -= (shake[u.id] || 0); if (!u.foe && !p) u.mor = Math.min(u.mor + 2, 90); }
    const gone = T.filter(u => u.mor < 20 || u.n < u.n0 * .3); for (const u of gone) { u.broke = 1; u.foe = 0; if (u.mor > 0) u.n *= .92; for (const v of up(f.units)) v.mor += v.side === u.side ? (far(u, v) < 3 ? -9 : -5) : (far(u, v) < 3 ? 7 : 3); L.push([9, `${Cap(nm(u))} ${vb(u, 'break and run', 'breaks and runs')}${u.side ? '!' : '.'}`]); }
    f.lines = L.sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => x[1]); if (!f.lines.length) f.lines = ['The two armies look at each other across the grass.'];
    const left = k => side(f, k).reduce((n, u) => n + worth(u), 0) / f.start[k], a = left(0), b = left(1);
    if (!a && !b) { const m = k => f.units.filter(u => u.side === k).reduce((n, u) => n + u.n / u.n0 + u.mor / 100, 0); return m(0) >= m(1) ? 'win' : 'lose'; } if (!a || !b) return a ? 'win' : 'lose'; if (b < .22 && a > b) return 'win'; if (a < .22) return 'lose'; if (f.turn >= LAST) return a * f.start[0] > b * f.start[1] * 1.4 ? 'win' : b * f.start[1] > a * f.start[0] * 1.4 ? 'lose' : 'draw'; return null;
  }
  function open(f) { f.turn = 0; f.start = [0, 1].map(k => side(f, k).reduce((n, u) => n + worth(u), 0) || 1); }
  function enemy(s, f, n, q, style) { // make an army of about n men, each worth q farmers
    const L = { fierce: [.2, .14], cunning: [.24, .2], steady: [.1, .26], nervous: [.08, .32] }[style], rich = q > .85, hs = n < 9 || !rich || f.afoot ? 0 : L[0] * (.7 + rnd(s) * .6), bs = n < 6 ? 0 : L[1] * (.7 + rnd(s) * .6), mor = 60 + (style === 'nervous' ? -7 : style === 'fierce' ? 3 : 0) + (f.foeMor || 0);
    const mk = (kind, name, type, m, x) => m >= .8 && f.units.push(unit(f, { side: 1, kind, name, type, n: m, att: q * 1.02, core: q * .72, arm: q * .4, mor, ...x }));
    const foot = n * (1 - hs - bs), k = foot < 7 ? 1 : foot < 22 ? 2 : foot < 90 ? 3 : 4, ty = f.afoot ? ['axe', 'sword', 'spear'] : rich ? ['spear', 'axe', 'sword', 'spear', 'mace'] : ['spear', 'axe', 'spear'], o = Math.floor(rnd(s) * ty.length); for (let i = 0; i < k; i++) { const t = ty[(o + i) % ty.length], elite = i === 0 && k > 1 && rich; mk('foot', { spear: 'Spearmen', axe: 'Axemen', sword: 'Swordsmen', mace: 'Macemen' }[t], t, foot / k * (elite ? .8 : 1), elite ? { att: q * 1.2, arm: q * .72, heavy: 2, mor: mor + 5 } : {}); }
    if (bs) { const b = n * bs, x = q > 1 && G.year(s) > 1130 && rnd(s) < .4; for (let i = 0; i < (b > 16 ? 2 : 1); i++) mk('bow', x ? 'Crossbowmen' : 'Bowmen', x ? 'crossbow' : 'bow', b / (b > 16 ? 2 : 1), { shoot: q * 1.05, arm: q * .22 }); }
    if (hs) { const h = n * hs, c = h > 5 ? 2 : 1; for (let i = 0; i < c; i++) mk('horse', q > 1.05 ? 'Knights' : 'Horsemen', q > 1 ? 'lance' : 'sword', h / c, { att: q * 1.15, core: q * .8, arm: q * .5, shock: .45 + (q > 1.05 ? .3 : 0), heavy: q > 1.05 ? 2 : 1, mor: mor + 4 }); }
    place(f, 1);
  }
  // give an order. 'to' is a square with an enemy on it (attack), or an empty one (move)
  function order(f, id, k, x, y) { const u = find(f, +id); if (!u || u.side || u.broke) return; if (k === 'to') { const v = who(f, x, y); if (v?.side) u.order = { k: 'attack', t: v.id }; else if (!v) u.order = { k: 'move', x, y }; } else if (k in ORDERS) u.order = { k }; }
  const says = (f, u) => { const o = u.order, t = o.t && find(f, o.t); return o.k === 'move' ? 'Marching to a new place' : o.k === 'hold' ? u.kind === 'bow' ? 'Holding, and shooting' : 'Holding, and braced' : o.k === 'back' ? 'Falling back' : t ? `${u.kind === 'bow' ? 'Shooting at' : 'Attacking'} ${nm(t)}` : u.kind === 'bow' ? 'Shooting at the nearest' : 'Attacking the nearest'; };
  const mood = u => u.mor > 60 ? 'eager' : u.mor > 42 ? 'steady' : u.mor > 30 ? 'shaken' : 'about to run';
  const okay = u => ['id', 'n', 'n0', 'att', 'core', 'arm', 'shock', 'shoot', 'heavy', 'mor', 'tired', 'x', 'y', 'range', 'face'].every(k => Number.isFinite(u[k])) && u.kind in KINDS && u.type in Gear.TYPES && typeof u.name === 'string' && u.name.length < 60 && Array.isArray(u.men) && u.men.every(Number.isFinite) && typeof u.order === 'object' && (u.order.k in ORDERS || u.order.k === 'move') && (u.side === 0 || u.side === 1) && u.x >= 0 && u.x < W && u.y >= 0 && u.y < H;
  return { W, H, GROUND, ORDERS, STYLES, at, far, side, find, who, unit, place, reach, speed, worth, blow, think, turn, open, enemy, order, says, mood, okay };
})();
if (typeof module !== 'undefined') { module.exports = Field; globalThis.Field = Field; }
