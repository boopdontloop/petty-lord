// Petty Lord: the two minigames. Rules only; the pictures and the timing are in miniui.js.
// The forge: once a year. Taming a horse: once every four years. Neither in the first year.
var Mini = (() => {
  const G = Game, { add, chance, rnd, clamp } = G, YEAR = 4, me = s => Dynasty.head(s);
  const PIECES = { sword: { name: 'Sword', iron: 1, what: 'Attack, and usually a better chance to hit' }, axe: { name: 'Axe', iron: 1, what: 'Attack, and the most harm' }, mace: { name: 'Mace', iron: 1, what: 'Attack and harm, and sometimes a harder charge' }, shield: { name: 'Shield', iron: 1, what: 'Defence, and a raised guard' }, helm: { name: 'Helmet', iron: 1, what: 'Defence and protection' }, coat: { name: 'Mail coat', iron: 2, what: 'The most defence and protection' } };
  const HORSES = {
    mare: { name: 'The brown mare', spirit: 1, fear: 20, what: 'She is watching you, and chewing. The easiest of the three' },
    grey: { name: 'The grey horse', spirit: 2, fear: 35, what: 'He has jumped two fences this morning, to see what was behind them' },
    black: { name: 'The black stallion', spirit: 3, fear: 50, what: 'He has broken a gate, a cart and a bailiff. The hardest, and the best' },
  };
  const BETTER = 1.3; // what a masterpiece, or a perfectly steady ride, adds to every buff
  const gift = (s, kind, top) => { // a named thing that you do not own and have not sold, from the list for its kind
    const own = [...Gear.all(s).map(i => i.name), ...(s.lostGear || [])], L = Trove.KINDS[kind].filter(i => Ages.fits(s, i)), a = L.filter(i => !own.includes(i.name)), i = Trove.draw(s, a.length ? a : L, top); return { ...i, fx: top ? Trove.scale(i.fx, BETTER) : { ...i.fx } };
  };
  const range = kind => { // the best and worst of each buff in a kind, for the screen
    const o = {}; for (const i of Trove.KINDS[kind]) for (const [k, v] of Object.entries(Gear.real(i))) if (v > 0) { o[k] ??= [v, v, 0]; o[k][0] = Math.min(o[k][0], v); o[k][1] = Math.max(o[k][1], v); o[k][2]++; }
    return Object.entries(o).sort((a, b) => b[1][2] - a[1][2]).slice(0, 2).map(([k, v]) => `${Gear.WORDS[k]} +${Gear.show(k, v[0])}${v[0] === v[1] ? '' : ` to +${Gear.show(k, v[1])}`}`).join(', ');
  };
  const MOODS = { calm: { name: 'Ears forward', what: 'Curious. Coming closer frightens it half as much', x: .5 }, wary: { name: 'Ears turning', what: 'Not sure about you', x: 1 }, angry: { name: 'Ears flat back', what: 'Angry. Coming closer frightens it twice as much', x: 2 } };
  const BLOWS = 6, FIRES = 2, TURNS = 7, FINE = 12, MASTER = 16, SOUND = 8, WAIT = { forge: YEAR, horse: YEAR * 4 };

  const next = (s, k) => Math.max(YEAR, s[k === 'forge' ? 'smithed' : 'tamed'] === undefined ? 0 : s[k === 'forge' ? 'smithed' : 'tamed'] + WAIT[k]);
  function why(s, k) { // the reason that a minigame is closed today, or null
    if (s.turn < next(s, k)) return `${s.turn < YEAR ? 'Not in your first year. You can do this' : 'You can do this again'} from ${G.dateOf(next(s, k)).toLowerCase()}`;
    if (!Dynasty.adult(s, me(s))) return 'You are too young'; if (s.actions < 1) return 'No time left this season'; return k === 'forge' ? G.missing(s, { iron: 1, timber: 1 }) : null;
  }
  function open(s, k, free) { const no = free ? null : why(s, k); if (no) return no; s.mini = { k, stage: 'pick', free: free ? 1 : 0 }; return null; }
  const leave = s => { if (s.mini?.stage === 'pick') s.mini = null; };
  const pay = (s, k) => { if (s.mini.free) return; s.actions--; s[k === 'forge' ? 'smithed' : 'tamed'] = s.turn; };

  // ---- the forge ----
  const lacks = (s, p) => s.mini?.free ? null : G.missing(s, { iron: PIECES[p].iron, timber: 1 });
  const aim = s => { const m = s.mini; m.zone = Math.round(22 + rnd(s) * 56); };
  const width = s => 4 + s.mini.heat * .05 + (s.built.smithy ? 1.5 : 0) + (G.has(s, 'smith') ? 1.5 : 0); // half of the bright band, on a bar of 100
  const sweep = s => (.7 + s.mini.heat * .005) / .9; // seconds for the marker to cross the bar; 10% slower than at first
  function forge(s, p) { if (s.mini?.k !== 'forge' || s.mini.stage !== 'pick' || !PIECES[p] || lacks(s, p)) return; pay(s, 'forge'); if (!s.mini.free) { add(s, 'iron', -PIECES[p].iron); add(s, 'timber', -1); } s.mini = { k: 'forge', stage: 'work', free: s.mini.free, piece: p, heat: 100, blows: [], fires: FIRES, zone: 50 }; aim(s); }
  const score = (s, at) => { const d = Math.abs(at - s.mini.zone), w = width(s); return d <= w * .4 ? 3 : d <= w ? 2 : d <= w * 1.7 ? 1 : 0; };
  const sum = m => m.blows.reduce((a, b) => a + b, 0);
  function blow(s, at) { const m = s.mini; if (m?.stage !== 'work') return null; return hit(s, score(s, at)); }
  function hit(s, n) { const m = s.mini; m.blows.push(n); m.heat = Math.max(0, m.heat - 20); if (m.blows.length >= BLOWS) return finish(s); aim(s); return null; }
  function reheat(s) { const m = s.mini; if (m?.stage !== 'work' || !m.fires || m.heat > 90) return; m.fires--; m.heat = Math.min(100, m.heat + 50); }
  function smith(s) { let r = null; while (s.mini?.stage === 'work' && !r) { const x = rnd(s); r = hit(s, x < .2 ? 0 : x < .5 ? 1 : x < .85 ? 2 : 3); } return r; } // somebody else swings the hammer
  function keep(s, o) { const i = Gear.have(s, o); if (!Gear.held(s, 'me').some(x => x.slot === i.slot)) { Gear.give(s, i.id, 'me'); return [i, 'You are carrying it now.']; } return [i, 'It is in the strongbox. You can change what you carry under Gear.']; }
  function finish(s) {
    const m = s.mini, n = sum(m), p = PIECES[m.piece], low = p.name.toLowerCase(), title = `${n} of ${BLOWS * 3} at the forge`; s.mini = null;
    if (n < SOUND) return { title, text: `The ${low} goes into the water, and there is a small, clear, terrible sound. It has cracked from one end to the other. The smith says that everybody makes one of those. The iron is gone.` };
    if (n < FINE) { add(s, 'silver', 36); return { title, text: `It is a ${low}. Nobody could say that it was not. You sell it at the gate for 36 pence, to a man who does not ask who made it.` }; }
    const top = n >= MASTER, [i, where] = keep(s, { ...gift(s, m.piece, top && 'great'), from: `Forged by you in ${G.dateOf(s.turn).toLowerCase()}${top ? ', a masterpiece' : ''}` });
    if (top) G.stat(s, 'standing', 4); G.log(s, `${s.name} forged ${i.name}.`);
    return { got: i.id, title: top ? `A masterpiece: ${title}` : title, text: `${top ? 'It comes out of the water singing. The whole forge has gone quiet, so as to hear it. Its buffs are 30% better than usual. Standing +4.' : 'It comes out of the water whole, and it is better than you had any right to expect.'} ${Gear.say(i)} ${Gear.tell(i)}. ${where}` };
  }

  // ---- the horse ----
  const mood = s => { const m = s.mini, x = rnd(s), bad = clamp(m.fear / 160, .1, .55); m.mood = x < bad ? 'angry' : x < bad + .35 ? 'wary' : 'calm'; };
  function choose(s, h) { if (s.mini?.k !== 'horse' || s.mini.stage !== 'pick' || !HORSES[h]) return; pay(s, 'horse'); s.mini = { k: 'horse', stage: 'near', free: s.mini.free, horse: h, fear: HORSES[h].fear, trust: 0, left: TURNS, apples: 3, mood: 'wary', said: '' }; mood(s); }
  const MOVES = {
    wait: { name: 'Stand still, and look at something else', trust: 0, fear: -14, said: 'You look at a tree. The horse looks at you, and then at the tree.' },
    talk: { name: 'Talk to it quietly', trust: 7, fear: -5, said: 'You tell it about the price of wool. One ear comes round.' },
    apple: { name: 'Hold out an apple', trust: 14, fear: 6, said: 'It stretches its neck as far as a neck can go, and the apple is not there any more.' },
    touch: { name: 'Step in, and put a hand on its neck', trust: 22, fear: 14, said: 'It is very warm. You can feel it deciding.' },
  };
  const effect = (s, k) => { const M = MOVES[k], f = M.fear > 0 ? Math.round(M.fear * MOODS[s.mini.mood].x) : M.fear; return { trust: M.trust, fear: f }; };
  function near(s, k) {
    const m = s.mini; if (m?.stage !== 'near' || !MOVES[k] || m.left < 1 || k === 'apple' && !m.apples) return null; const e = effect(s, k);
    m.trust = clamp(m.trust + e.trust, 0, 100); m.fear = clamp(m.fear + e.fear, 0, 100); m.left--; if (k === 'apple') m.apples--; m.said = MOVES[k].said;
    if (m.fear >= 100) { s.mini = null; return { title: 'It is over the hedge', text: 'You see all four of its feet at once, from underneath. Then there is only a gap in the hedge, in the shape of a horse. There will not be another chance like this for four years.' }; }
    mood(s); return null;
  }
  const hard = s => { const m = s.mini; return clamp(HORSES[m.horse].spirit * .1 + (100 - m.trust) * .0055 + m.fear * .003, .1, 1); }; // how hard the ride will be, 0 to 1
  const luck = s => clamp(.8 - hard(s) * .85, .05, .7); // the chance if you leave it to fate
  function mount(s) { if (s.mini?.stage === 'near') { s.mini.stage = 'ride'; } }
  const RIDE = 10; // seconds
  function step(r, d, dt, rand = Math.random) { // one moment of the ride. r: x is your balance, -1 to 1; v how fast it is going
    r.t += dt; r.next -= dt; if (r.next <= 0) { r.next = .9 + rand() * .7 - d * .25; r.kick = (rand() < .5 ? -1 : 1) * (.4 + d * .55); r.v += r.kick; r.kicked = r.t; } r.v += (r.x * (.6 + d * 1.1) - r.v * .5) * dt; r.x += r.v * dt; r.sway += Math.abs(r.x) * dt; return Math.abs(r.x) >= 1 ? 'off' : r.t >= RIDE ? 'done' : null;
  }
  const lean = (r, way) => { r.v += way * .55; };
  const newRide = () => ({ t: 0, x: 0, v: 0, next: .8, kick: 0, kicked: -9, sway: 0 });
  function ride(s, ok, steady) {
    const m = s.mini; if (m?.stage !== 'ride') return null; s.mini = null;
    if (!ok) {
      if (!m.free && chance(s, .04)) { Dynasty.fall(s, 'after a fall from a wild horse'); return { title: 'The ground', text: 'There is a good deal of sky, and then there is none. The horse stands over you for a long time afterwards, with its head down. It had not meant it.' }; }
      if (chance(s, .25)) { const h = me(s); h.arms = Math.max(0, h.arms - 1); s.arms = h.arms; return { title: 'The ground', text: 'You land on your sword arm. The horse goes over the hill, without looking back. Arms −1.' }; }
      return { title: 'The ground', text: 'You land in the only soft place in the field, and lie there, being glad of it. The horse goes over the hill, without looking back.' };
    }
    const [i, where] = keep(s, { ...gift(s, m.horse, steady && 'ride'), from: `Tamed by you in ${G.dateOf(s.turn).toLowerCase()}` });
    G.stat(s, 'standing', 3); G.log(s, `${s.name} tamed a wild horse, and called it ${i.name}.`);
    return { got: i.id, title: 'It stops, and so do you', text: `The horse blows out a long breath, and stands still. You are still on it. ${steady ? 'You hardly moved the whole time, and it noticed: its buffs are 30% better. ' : ''}${Gear.say(i)} ${Gear.tell(i)}. When you ride it yourself: −1 action on one journey each season. Standing +3. ${where}` };
  }
  const fate = s => ride(s, chance(s, luck(s)), false);
  const num = Number.isFinite;
  function valid(s) {
    if (![s.smithed, s.tamed].every(n => n === undefined || num(n))) return false; const m = s.mini; if (!m) return true; if (m.stage === 'pick') return m.k === 'forge' || m.k === 'horse';
    if (m.k === 'forge') return m.stage === 'work' && m.piece in PIECES && num(m.heat) && num(m.zone) && num(m.fires) && Array.isArray(m.blows) && m.blows.length < BLOWS && m.blows.every(num);
    return m.k === 'horse' && ['near', 'ride'].includes(m.stage) && m.horse in HORSES && m.mood in MOODS && [m.fear, m.trust, m.left, m.apples].every(num) && typeof m.said === 'string';
  }
  return { PIECES, HORSES, range, MOODS, MOVES, BLOWS, FINE, MASTER, SOUND, RIDE, why, open, leave, lacks, width, sweep, sum, forge, blow, reheat, smith, choose, effect, near, hard, luck, mount, step, lean, newRide, ride, fate, valid };
})();
if (typeof module !== 'undefined') module.exports = global.Mini = Mini;
