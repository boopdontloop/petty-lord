// Petty Lord: the hunt. You walk about a wood with a bow, and animals cross it. Shoot them, but you can only carry so much home. Rules only; the pictures are in huntui.js.
// The hunt on your own land and the one in the king's forest (story.js) both open here. Either can be left to chance, at the usual odds
var Hunt = (() => {
  const G = Game, { add, chance, clamp } = G, W = 240, H = 140, TOP = 26, TIME = 40,  SPEED = 48, FLY = 210, FAR = 150, REST = .55, BACK = .4, DEATH = .04;
  const KINDS = { hare: { name: 'Hare', meat: 1, hp: 1, v: 74, r: 5 }, roe: { name: 'Roe deer', meat: 2, hp: 1, v: 50, r: 8 }, deer: { name: 'Red deer', meat: 4, hp: 2, v: 42, r: 10 }, boar: { name: 'Boar', meat: 3, hp: 2, v: 32, r: 8 } };
  const MIX = { hunt: { hare: 5, roe: 4, deer: 1, boar: 1.3 }, park: { hare: 1.5, roe: 4, deer: 5, boar: .8 }, poach: { hare: 1.5, roe: 3, deer: 5, boar: 1.2 } }, CARRY = { hunt: 6, park: 11, poach: 12 }, ARROWS = { hunt: 10, park: 18, poach: 18 }, NAMES = { hunt: 'A hunt on your own land', poach: 'In the king’s forest' };
  const FREE = { hunt: 'A practice hunt', poach: 'A practice hunt, with a forester about' };
  const place = f => f.how === 'hunt' && f.park ? 'park' : f.how;
  const open = (s, how, free) => { s.fight = { v: 2, kind: 'hunt', ...(free && { free: 1 }), how, park: s.keep.built.deerpark ? 1 : 0, lines: [], then: [free ? 'practice' : 'history'], title: free ? FREE[how] : NAMES[how] }; return ''; };
  const is = s => s.fight?.kind === 'hunt', away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function start(s, rand = Math.random) {
    const f = s.fight, where = place(f), trees = []; for (let g = 0; trees.length < (where === 'poach' ? 11 : 8) && g < 200; g++) { const t = { x: 14 + rand() * (W - 28), y: TOP + 16 + rand() * (H - TOP - 22) }; if (away(t, { x: W / 2, y: H - 30 }) > 24 && trees.every(o => away(t, o) > 26)) trees.push(t); }
    return { how: f.how, where, carry: CARRY[where], t: 0, x: W / 2, y: H - 30, fx: 0, fy: -1, go: [0, 0], left: ARROWS[where], rest: 0, game: [], air: [], got: 0, bag: {}, waste: 0, next: .6, trees: trees.sort((a, b) => a.y - b.y), man: null, late: 9 + rand() * 7, ev: [], id: 0 };
  }
  const blocked = (r, p, d = 4) => r.trees.some(t => Math.hypot(p.x - t.x, (p.y - t.y) * 1.3) < d);
  const behind = (r, a, b) => r.trees.some(t => { const dx = b.x - a.x, dy = b.y - a.y, k = ((t.x - a.x) * dx + (t.y - a.y) * dy) / (dx * dx + dy * dy || 1); return k > .05 && k < .98 && Math.hypot(a.x + dx * k - t.x, a.y + dy * k - t.y) < 6; });
  function comes(r, rand) {
    const M = MIX[r.where], all = Object.values(M).reduce((a, b) => a + b, 0); let x = rand() * all, kind = 'hare'; for (const k in M) { x -= M[k]; if (x <= 0) { kind = k; break; } }
    const left = rand() < .5, a = { id: ++r.id, kind, x: left ? -10 : W + 10, y: TOP + 8 + rand() * (H - TOP - 20), hp: KINDS[kind].hp, stops: 1 + Math.floor(rand() * 3), wait: 0, fear: 0, mad: 0, way: left ? 1 : -1 }; aim(r, a, rand); r.game.push(a);
  }
  const aim = (r, a, rand) => { if (a.stops-- > 0) { a.tx = clamp(a.x + a.way * (40 + rand() * 90), 12, W - 12); a.ty = TOP + 6 + rand() * (H - TOP - 16); } else { a.tx = a.way > 0 ? W + 20 : -20; a.ty = a.y; } };
  const scare = (a, from) => { if (a.mad) return; a.fear = 1; a.wait = 0; a.stops = 0; a.way = a.x >= from.x ? 1 : -1; a.tx = a.way > 0 ? W + 20 : -20; a.ty = clamp(a.y + (a.y - from.y) * .8, TOP, H - 6); };
  function shoot(r, x, y) { // towards a point in the picture
    if (r.rest > 0 || r.left < 1 || r.over) return false; const dx = x - r.x, dy = y - (r.y - 8), n = Math.hypot(dx, dy); if (n < 2) return false; r.left--; r.rest = REST; r.fx = dx / n; r.fy = dy / n; r.air.push({ x: r.x, y: r.y - 8, vx: dx / n * FLY, vy: dy / n * FLY, d: 0 });
    if (r.man && away(r, r.man) < 80 && !r.man.warn) r.man.way = r.x > r.man.x ? 1 : -1; return true;
  }
  function step(r, dt, rand = Math.random) { // returns how it ended, if it has: 'time', 'arrows', 'full', 'gored' or 'caught'
    r.t += dt; r.rest = Math.max(0, r.rest - dt); let [gx, gy] = r.go; const n = Math.hypot(gx, gy); if (n) { gx /= n; gy /= n; r.fx = gx; r.fy = gy; const p = { x: clamp(r.x + gx * SPEED * dt, 6, W - 6), y: clamp(r.y + gy * SPEED * dt, TOP + 8, H - 2) }; if (!blocked(r, p)) Object.assign(r, p); else if (!blocked(r, { x: p.x, y: r.y })) r.x = p.x; else if (!blocked(r, { x: r.x, y: p.y })) r.y = p.y; }
    r.next -= dt; if (r.next <= 0) { r.next = 1.3 + rand() * 1.7; if (r.game.length < 5) comes(r, rand); }
    for (const a of r.game) {
      const K = KINDS[a.kind], d = away(a, r); if (a.kind === 'boar' && !a.mad && (a.hurt || d < 30)) { a.mad = 1; r.ev.push(['mad', a.id]); } if (!a.mad && !a.fear && d < (a.kind === 'hare' ? 24 : 34)) scare(a, r);
      if (a.mad) { a.tx = r.x; a.ty = r.y; a.way = r.x > a.x ? 1 : -1; if (d < 8) return 'gored'; } if (a.wait > 0) { a.wait -= dt; continue; }
      const dx = a.tx - a.x, dy = a.ty - a.y, m = Math.hypot(dx, dy), v = (a.mad ? 57 : K.v * (a.fear ? 1.6 : 1)) * dt; if (m <= v) { a.x = a.tx; a.y = a.ty; if (!a.mad) { a.wait = .5 + rand() * 1.4; if (rand() < .25) a.way = -a.way; aim(r, a, rand); } } else { a.x += dx / m * v; a.y += dy / m * v; if (Math.abs(dx) > 2) a.way = dx > 0 ? 1 : -1; }
    }
    r.game = r.game.filter(a => a.x > -18 && a.x < W + 18);
    for (const w of r.air) { w.x += w.vx * dt; w.y += w.vy * dt; w.d += FLY * dt; if (w.d > 14 && blocked(r, { x: w.x, y: w.y + 5 }, 4) || w.d > FAR || w.x < 0 || w.x > W || w.y < TOP - 8 || w.y > H) { w.gone = 1; for (const a of r.game) if (away(a, w) < 28) scare(a, w); continue; }
      const a = r.game.find(a => Math.abs(a.x - w.x) < KINDS[a.kind].r && Math.abs(a.y - 5 - w.y) < KINDS[a.kind].r * .8); if (!a) continue; w.gone = 1; if (--a.hp > 0) { a.hurt = 1; r.ev.push(['hit', a.id]); if (a.kind !== 'boar') scare(a, r); continue; }
      a.dead = 1; const m = KINDS[a.kind].meat, take = Math.min(m, r.carry - r.got); r.got += take; r.waste += m - take; r.bag[a.kind] = (r.bag[a.kind] || 0) + 1; r.ev.push(['down', a.kind, a.x, a.y]); for (const o of r.game) if (o !== a && away(o, a) < 30) scare(o, a); }
    r.air = r.air.filter(w => !w.gone); r.game = r.game.filter(a => !a.dead);
    if (r.how === 'poach') { const m = r.man; if (!m) { r.late -= dt; if (r.late <= 0) { const way = rand() < .5 ? 1 : -1; r.man = { way, x: way > 0 ? -8 : W + 8, y: TOP + 20 + rand() * (H - TOP - 34), warn: 1.6 }; r.ev.push(['dog', way]); } }
      else if (m.warn > 0) m.warn -= dt; else { m.x += m.way * 30 * dt; const d = away(m, r), front = (r.x - m.x) * m.way > 0; if (d < 13 || d < 56 && front && Math.abs(r.y - m.y) < d * .75 + 4 && !behind(r, m, r)) return 'caught'; if (m.x < -12 || m.x > W + 12) { r.man = null; r.late = 8 + rand() * 8; } } }
    return r.got >= r.carry ? 'full' : r.t >= TIME ? 'time' : !r.left && !r.air.length && !r.game.some(a => a.mad) ? 'arrows' : null;
  }

  // ---- what comes of it ----
  const fine = s => Story.actions.poach.caught(s), plural = { hare: ['hare', 'hares'], roe: ['roe deer', 'roe deer'], deer: ['red deer', 'red deer'], boar: ['boar', 'boar'] };
  const bag = b => Object.entries(b).map(([k, n]) => `${n === 1 ? 'one' : n} ${plural[k][n > 1 ? 1 : 0]}`).join(', ').replace(/, ([^,]*)$/, ' and $1');
  function told(s, f, how, r) {
    let n = r.got, t = ''; if (how === 'caught') return `${fine(s)} You leave ${n ? 'the meat' : 'your arrows'} behind.`;
    if (how === 'gored') { n = Math.floor(n / 2); if (chance(s, DEATH)) { Dynasty.fall(s, 'hunting a boar'); return 'The boar does not stop when it is supposed to.'; } War.harm(Dynasty.head(s), BACK); t = `The boar goes through you as if you were a gate. You lose ${Math.round(BACK * 100)}% of your life until it heals${r.got ? ', and half of the meat is trodden into the mud' : ''}. `; }
    if (!n) return `${t}You come home with nothing but wet boots. Your people are kind about it.`; add(s, 'meat', n); s.loyalty = clamp(s.loyalty + 2, 0, 100);
    return `${t}You bring down ${bag(r.bag)}: ${G.joints(n)} for the larder${r.waste ? `. ${G.joints(r.waste).replace(/^./, c => c.toUpperCase())} more had to be left, because you could not carry it` : ''}. ${how === 'full' ? 'The pony gives you a look.' : how === 'time' ? 'It is too dark to see your own bow.' : how === 'arrows' ? 'You spend a while looking for your arrows.' : 'You are home before dusk.'}`;
  }
  const settle = (s, fn) => { const f = s.fight; if (!is(s)) return null; s.fight = null; if (f.free) return { title: f.title, text: fn(f), diff: [] }; return G.after(s, Story.actions[f.how].name(s), () => fn(f)); };
  const tried = (how, r) => `${how === 'caught' ? 'The forester sees you, and waves. ' : how === 'gored' ? 'The boar reaches you. It would have hurt. ' : ''}${r.got ? `You bring down ${bag(r.bag)}: ${G.joints(r.got)}, if this had been a real hunt` : 'You hit nothing'}. That was only practice.`;
  const finish = (s, how, r) => settle(s, f => f.free ? tried(how, r) : told(s, f, how, r)), luck = s => settle(s, f => f.free ? 'You leave it for another day.' : Story.actions[f.how].luck(s));
  const valid = f => f.how in NAMES && (f.free === undefined || f.free === 1 && f.then[0] === 'practice') && [0, 1].includes(f.park) && typeof f.title === 'string';
  return { W, H, TOP, TIME, ARROWS, KINDS, CARRY, NAMES, BACK, DEATH, FLY, place, open, start, step, shoot, finish, luck, valid };
})();
if (typeof module !== 'undefined') { module.exports = Hunt; globalThis.Hunt = Hunt; }
