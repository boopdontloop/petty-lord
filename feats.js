// Petty Lord: small games inside incidents. Some answers that rest on luck can be played by hand instead: a fire, a bow shot, creeping in the dark, and a chant.
// Rules only; the pictures and the timing are in featsui.js. The answer itself is not touched: its own first roll is settled by how you did, so every outcome, price and sequel stays as written.
// `good` says whether that first roll is good news. An answer can always be left to chance, at its usual odds, which also set how hard the game is.
var Feats = (() => {
  const G = Game, { clamp } = G;
  const AT = {
    fire: ['Form a chain', 'blaze', true], insects: ['Burn a strip', 'blaze', true], wolf: ['Hunt it yourself', 'bow', true], t_maddog: ['Have an archer', 'bow', true],
    dam: ['Break the dam by night', 'hush', false], dam2: ['Break it by night', 'hush', false], levy: ['Hide the sheep', 'hush', true], d_hoard: ['Dig for it at night', 'hush', true], d_law: ['Bring twelve men', 'chant', true],
    p_mule: ['Stand beside him', 'chant', true], p_tree: ['Get him out', 'hush', true], p_bishop: ['Say that he is ill', 'chant', true],
  };
  const SAY = {
    fire: 'The chain is formed, and the buckets are coming up from the stream. You are at the front of it, which is the hot end.', insects: 'The strip is alight, with wet sacks all along both sides of it. The fire has not been told where to stop.',
    wolf: 'It is the second night in the tree. Something grey is moving between the trunks, and it has not seen you yet.', t_maddog: 'Your archer is on the roof, and you are lying next to him, telling him when. The dog is going round and round the yard.',
    dam: 'There is no moon. Between you and the dam there are eighty yards of wet grass and one man with a lantern.', dam2: 'There is a man on the dam this time, and he has been told to look round.', levy: 'You have forty sheep, a wood, and a clerk who keeps looking out of the window.', d_hoard: 'The Danes are asleep round their fire, all except one.',
    d_law: 'The oath has to be said word for word, and your twelve are all looking at you. If you lose your place, so will they.',
    p_mule: 'He knows all of the words, though not in order. You will sing each line into his ear, and he will sing it to God.', p_tree: 'The ladder is against the tree. The husbands are in the yard, with one lantern between them.', p_bishop: 'The archdeacon folds his hands. The whole church turns round to look at you, and you open your mouth.',
  };
  // practice, from the Sandbox tab: no incident behind it, middling odds, and nothing comes of it
  const FREE = { blaze: ['fire', 'Somebody has set fire to an empty village, so that you can put it out. The buckets are full.'], bow: ['wolf', 'It is the second night in the tree, and there is no real wolf. Somebody is pulling a skin along on a rope.'], hush: ['levy', 'You have to get past a man with nothing to guard. He has been asked to take it seriously.'], chant: ['d_law', 'The priest has an hour to spare, and will sing you the lines. He has asked you not to rush.'] };
  const open = (s, game) => { s.fight = { v: 2, kind: 'feat', free: 1, game, ev: FREE[game][0], i: 0, p: .5, lines: [], then: ['practice'], title: NAMES[game] }; };
  const say = f => f.free ? FREE[f.game][1] : SAY[f.ev];
  const NAMES = { blaze: 'Put out the fire', bow: 'One clear shot', hush: 'Quietly, now', chant: 'Every word in order' };
  const of = (id, label) => { const a = AT[id]; return a && label.startsWith(a[0]) ? a : null; };
  const note = (id, label) => of(id, label) ? 'You play this one yourself, or leave it to chance' : '';

  function odds(s, id, i) { // the chance that the answer goes well by itself: tried on a copy, listening for its first roll
    const c = JSON.parse(JSON.stringify(s)); let p = null; G.rig(x => { p ??= x; return false; }); try { Story.get(id, c).choices(c)[i].go(c); } catch { /* the odds stay as they are below */ } finally { G.rig(null); } return p ?? .5;
  }
  function offer(s, id, c, i) { // called when an answer is chosen; true if a game opens instead
    const a = of(id, c.label); if (!a) return false; const p = odds(s, id, i);
    s.fight = { v: 2, kind: 'feat', game: a[1], ev: id, i, p: clamp(a[2] ? p : 1 - p, 0, 1), lines: [], then: ['history'], title: NAMES[a[1]] }; return true;
  }
  const is = s => s.fight?.kind === 'feat';
  function settle(s, how) { // how: true or false from the game, or null for chance
    if (!is(s)) return null; const f = s.fight; s.fight = null; if (f.free) return { title: f.title, text: how === null ? 'You leave it for another day.' : `${how ? 'You did it' : 'It did not work'}. That was only practice.`, diff: [] }; if (s.queue[0] !== f.ev) return null; const good = AT[f.ev][2];
    if (how !== null) { let used = false; G.rig((x, roll) => { if (used) return roll; used = true; return how === good; }); }
    try { return G.choose(s, f.i, true); } finally { G.rig(null); }
  }
  const finish = (s, won) => settle(s, !!won), luck = s => settle(s, null);
  const ease = s => clamp(s.fight.p, .1, .9); // 0 is hard, 1 is easy

  // ---- the fire: a roof of thatch, three rows of five. Throw water on what burns ----
  const COLS = 5, ROWS = 3, MOST = 4, SPARKS = 16;
  const blaze = e => ({ e, t: 0, c: Array(COLS * ROWS).fill(0), wet: Array(COLS * ROWS).fill(0), water: MOST, next: 0, ash: 0, spread: Array(COLS * ROWS).fill(0), burn: 1.3 + e * 1.3, every: .52 + e * .5, limit: 4 });
  const beside = i => { const x = i % COLS, o = []; if (x) o.push(i - 1); if (x < COLS - 1) o.push(i + 1); if (i >= COLS) o.push(i - COLS); if (i < COLS * (ROWS - 1)) o.push(i + COLS); return o; };
  function blazeStep(r, dt, rand = Math.random) {
    r.t += dt; r.water = Math.min(MOST, r.water + dt * 1.3); r.next -= dt; const free = i => r.c[i] === 0 && r.wet[i] <= 0;
    if (r.next <= 0 && r.t < SPARKS) { r.next = r.every; const a = r.c.map((_, i) => i).filter(free); if (a.length) { const i = a[Math.floor(rand() * a.length)]; r.c[i] = .01; r.spread[i] = 1.2 + rand(); } }
    for (let i = 0; i < r.c.length; i++) {
      if (r.wet[i] > 0) r.wet[i] -= dt; if (r.c[i] <= 0) continue; r.c[i] += dt;
      if (r.c[i] > r.spread[i]) { r.spread[i] = r.c[i] + .8 + r.e * .7; const a = beside(i).filter(free); if (a.length) { const j = a[Math.floor(rand() * a.length)]; r.c[j] = .01; r.spread[j] = 1.4 + rand(); } }
      if (r.c[i] > r.burn) { r.c[i] = -1; r.ash++; }
    }
    return r.ash > r.limit ? 'lost' : r.t >= SPARKS && !r.c.some(x => x > 0) ? 'won' : null;
  }
  const douse = (r, i) => { if (r.water < 1 || !(r.c[i] > 0)) return false; r.water--; r.c[i] = 0; r.wet[i] = 2.5; return true; };

  // ---- the shot: it runs, stops and runs again, and an arrow takes a moment to arrive ----
  const FLY = .4, ARROWS = 4, NEED = 2, LATE = 24;
  const bow = (e, rand = Math.random) => ({ e, t: 0, x: rand() < .5 ? 4 : 96, to: 50, rest: .6, v: 34 + (1 - e) * 26, w: 4 + e * 6, left: ARROWS, hits: 0, air: [], last: null });
  function bowStep(r, dt, rand = Math.random) {
    r.t += dt; if (r.rest > 0) { r.rest -= dt; if (r.rest <= 0) { do r.to = 6 + rand() * 88; while (Math.abs(r.to - r.x) < 22); } } else { const d = r.to - r.x, m = r.v * dt; if (Math.abs(d) <= m) { r.x = r.to; r.rest = .35 + rand() * .55; } else r.x += Math.sign(d) * m; }
    for (const a of r.air) a.t -= dt; const down = r.air.filter(a => a.t <= 0); r.air = r.air.filter(a => a.t > 0);
    for (const a of down) { const hit = Math.abs(a.x - r.x) <= r.w; r.last = { hit, x: a.x, t: r.t }; if (hit) { r.hits++; r.v *= 1.25; } }
    return r.hits >= NEED ? 'won' : !r.air.length && (!r.left || r.t > LATE) || r.hits + r.left + r.air.length < NEED ? 'lost' : null;
  }
  const loose = (r, x = 50) => { if (!r.left || r.air.length || r.t > LATE) return false; r.left--; r.air.push({ t: FLY, x }); return true; };

  // ---- creeping: go while he looks away, and stand still when he turns ----
  const DAWN = 26, PACE = e => 6 + e * 1.7;
  const hush = e => ({ e, t: 0, x: 0, look: 'away', wait: 1.6, on: 0, luck: 1, seen: -9 });
  function hushStep(r, go, dt, rand = Math.random) {
    r.t += dt; r.wait -= dt; r.on += dt; const set = (k, n) => { r.look = k; r.wait = n; r.on = 0; };
    if (r.wait <= 0) { if (r.look === 'away') set('stir', .45); else if (r.look === 'stir') rand() < .25 ? set('away', .5 + rand() * 1.2) : set('here', .9 + rand() * .9); else set('away', 1 + rand() * 1.9); }
    if (go) { r.x = Math.min(100, r.x + PACE(r.e) * dt); if (r.look === 'here' && r.on > .22 && r.t - r.seen > 1.2) { r.seen = r.t; if (!r.luck) return 'lost'; r.luck--; r.x = Math.max(0, r.x - 15); } }
    return r.x >= 100 ? 'won' : r.t >= DAWN ? 'lost' : null;
  }

  // ---- the chant: hear it, then give it back. One slip is forgiven ----
  const BELLS = 4, lengths = e => e > .6 ? [3, 5, 6] : e > .35 ? [4, 5, 7] : [5, 6, 7];
  const chant = (e, rand = Math.random) => { const r = { e, round: 0, at: 0, slips: 1, tune: [] }; line(r, rand); return r; };
  function line(r, rand) { r.at = 0; r.tune = []; while (r.tune.length < lengths(r.e)[r.round]) { const n = Math.floor(rand() * BELLS), k = r.tune.length; if (k > 1 && r.tune[k - 1] === n && r.tune[k - 2] === n) continue; r.tune.push(n); } }
  function sing(r, n, rand = Math.random) { // 'on', 'line' for a new line, 'again' after a slip, 'won' or 'lost'
    if (r.tune[r.at] !== n) { if (!r.slips) return 'lost'; r.slips--; r.at = 0; return 'again'; }
    if (++r.at < r.tune.length) return 'on'; if (++r.round >= lengths(r.e).length) return 'won'; line(r, rand); return 'line';
  }

  const num = Number.isFinite, valid = f => f.game in NAMES && f.ev in AT && AT[f.ev][1] === f.game && (f.free === undefined || f.free === 1 && f.then[0] === 'practice') && Number.isInteger(f.i) && f.i >= 0 && num(f.p) && typeof f.title === 'string';
  return { AT, SAY, NAMES, FREE, open, say, COLS, ROWS, MOST, SPARKS, ARROWS, NEED, FLY, LATE, DAWN, note, offer, finish, luck, ease, blaze, blazeStep, douse, bow, bowStep, loose, hush, hushStep, chant, sing, valid };
})();
if (typeof module !== 'undefined') { module.exports = Feats; globalThis.Feats = Feats; }
