// Petty Lord: jousting. Rules only; the riding, the pictures and the timing are in joustui.js.
// Three courses with blunted lances. You guide the point yourself; where it lands decides the rest.
const Joust = (() => {
  const G = Game, D = Dynasty, { stat, chance, pick, rnd, clamp } = G;
  // Where a lance can land, from low to high on a scale of 0 to 100. fall: the chance that it throws the rider, before force and seat
  const ZONES = [
    { k: 'horse', to: 24, name: 'The horse', pts: -1, fall: 0, what: 'A foul: −1 point, and standing −2' },
    { k: 'low', to: 34, name: 'The saddle', pts: 0, fall: 0, what: 'It slides off. No points' },
    { k: 'shield', to: 45, name: 'The shield', pts: 1, fall: .06, what: '1 point' },
    { k: 'boss', to: 54, name: 'The middle of the shield', pts: 2, fall: .16, what: '2 points, and the lance shatters' },
    { k: 'shield', to: 64, name: 'The shield', pts: 1, fall: .06, what: '1 point' },
    { k: 'high', to: 73, name: 'Over the shoulder', pts: 0, fall: 0, what: 'It slides off. No points' },
    { k: 'helm', to: 84, name: 'The helmet', pts: 3, fall: .28, what: '3 points, and the best chance to throw them' },
    { k: 'air', to: 101, name: 'The air', pts: 0, fall: 0, what: 'Nothing at all. No points' },
  ];
  const zone = h => ZONES.find(z => h < z.to) || ZONES.at(-1), by = k => ZONES.find(z => z.k === k);
  const SEATS = {
    deep: { name: 'Sit deep', force: -2, seat: 4, what: 'Force −2, seat +4. Harder to throw' },
    even: { name: 'Sit straight', force: 0, seat: 0, what: 'No change to force or seat' },
    lean: { name: 'Lean into it', force: 3, seat: -3, what: 'Force +3, seat −3. All or nothing' },
  };
  const SPUR = 3, COURSES = 3, MOST = 5, TIME = 4.2; // force from the spurs, courses, the most with ties, and seconds for a run
  // seat, force and aim change a rider of this habit; helm and skew change where their lance goes
  const HABITS = {
    steady: { tell: 'sits like a sack of wet sand, and has not looked at you once', what: 'Seat +2', seat: 2, force: 0, head: 0, miss: 0 },
    keen: { tell: 'is already leaning forward, and the trumpets have not blown', what: 'Force +2, seat −3', seat: -3, force: 2, head: 0, miss: 0 },
    head: { tell: 'keeps looking at your helmet, and smiling', what: 'Aims for the helmet, and misses more often', seat: 0, force: 0, head: .14, miss: .12 },
    showy: { tell: 'is wearing a swan, a scarf and somebody’s sleeve, and waves to all of them', what: 'Seat −2, and misses more often', seat: -2, force: 0, head: 0, miss: .08 },
  };
  const FOLK = { steady: .45, arms: .6 }, one = n => Math.round(n * 10) / 10;

  function rider(s, p, m) { // you, a relative or one of your soldiers
    const fx = Gear.fx(s, m ? 'm' + m.id : p.id === s.head ? 'me' : 'nobody'), arms = m ? m.skill : p.arms;
    const sore = m ? 0 : (p.wnd || 0) * 3; // a wound makes it harder to stay on
    return { name: m ? m.name : p.name, arms, force: one(6 + (fx.shock || 0) * 1.5 + Keep.fx(s, 'horse') * 2), seat: one(6 + arms * FOLK.arms + Math.max(0, fx.def || 0) - sore), wob: clamp(1 - (fx.hit || 0) * .012 - (s.keep?.built?.tiltyard ? .15 : 0), .5, 1.2) };
  }
  // o: foe {name, arms}, then [handler, ...args], place, champ (champions allowed)
  function open(s, o) {
    const p = o.who || D.head(s), n = clamp(Math.round(o.foe.arms), 0, 10), habit = o.foe.habit || pick(s, Object.keys(HABITS)), H = HABITS[habit];
    s.fight = { v: 2, kind: 'joust', stage: 'ready', who: p.id, you: rider(s, p), foe: { name: o.foe.name, arms: n, force: one(6 + n * .45 + H.force), seat: one(6 + n * .5 + H.seat), habit, coat: Math.floor(rnd(s) * 4) }, champ: 0, champOk: o.champ !== false, course: 1, score: [0, 0], sit: 'even', lines: [], then: o.then, place: o.place || 'a long meadow' };
  }
  const is = (s, st) => s.fight?.kind === 'joust' && s.fight.stage === st;
  function begin(s, champ) { if (!is(s, 'ready')) return; const f = s.fight, m = champ && f.champOk && War.man(s, champ); if (m && !m.hurt) { f.champ = m.id; f.you = rider(s, null, m); } f.stage = 'plan'; }
  function sit(s, k) { if (is(s, 'plan') && SEATS[k]) s.fight.sit = k; }

  // the chance that a hit in zone z throws somebody
  const falls = (z, force, seat) => z.fall ? clamp(z.fall + (force - seat) * .025, .01, .75) : 0;
  const mine = (f, spur) => f.you.force + SEATS[f.sit].force + (spur ? SPUR : 0), hold = f => f.you.seat + SEATS[f.sit].seat;
  function theirs(f) { // where their lance is likely to go
    const a = f.foe.arms, H = HABITS[f.foe.habit], helm = .03 + a * .01 + H.head, miss = clamp(.36 - a * .025 + H.miss, .05, .6), boss = .06 + a * .016; return { helm, miss, boss, shield: 1 - helm - miss - boss };
  }
  function odds(f, spur = false) { const t = theirs(f), F = mine(f, spur), me = hold(f); return { throwBoss: falls(by('boss'), F, f.foe.seat), throwHelm: falls(by('helm'), F, f.foe.seat), throwShield: falls(by('shield'), F, f.foe.seat), off: ['helm', 'boss', 'shield'].reduce((n, k) => n + t[k] * falls(by(k), f.foe.force, me), 0) }; }
  const roll = (s, t) => { let x = rnd(s); for (const k of ['helm', 'boss', 'shield']) if ((x -= t[k]) < 0) return k; return rnd(s) < .5 ? 'high' : 'air'; };
  // Arms decides whether a fall kills you
  const deadly = (s, f) => clamp(.06 - f.you.arms * .004, .02, .06) * (f.champ || !s.oneLife ? 1 : .5);

  const HIT = {
    helm: n => `${n} takes it full on the helmet, which rings like a church.`, boss: n => `The lance bursts on the middle of ${n}’s shield, and there are splinters in the pastry.`, shield: n => `A clean hit on ${n}’s shield. The lance cracks.`,
    low: () => 'Your lance slides off the saddle.', high: () => 'Your lance goes over the shoulder.', horse: () => 'You hit the horse. The crowd makes a long, low noise.', air: () => 'You hit nothing whatever.',
  };
  const BACK = { helm: 'Theirs finds your helmet, and for a moment it is very quiet in there.', boss: 'Theirs shatters on your shield, and your arm goes numb.', shield: 'Theirs cracks on your shield.', high: 'Theirs goes over your shoulder.', air: 'Theirs misses.' };
  function run(s, h, spur) { // both lances arrive. h: how high yours was, 0 to 100
    if (!is(s, 'plan') || !Number.isFinite(h)) return null; const f = s.fight, z = zone(clamp(h, 0, 100)), t = by(roll(s, theirs(f))), who = f.foe.name;
    const down = chance(s, falls(z, mine(f, spur), f.foe.seat)), off = chance(s, falls(t, f.foe.force, hold(f)));
    f.score[0] += z.pts; f.score[1] += t.pts; if (z.k === 'horse') stat(s, 'standing', -2);
    const n = f.champ ? f.you.name : 'You', own = f.champ ? x => x.replace(/\bYour lance\b/g, 'His lance').replace(/\bYou hit\b/g, 'He hits').replace(/\byour (helmet|shield|shoulder|arm)\b/g, 'his $1') : x => x;
    const said = `${own(HIT[z.k](who)).replace(/^./, c => c.toUpperCase())} ${own(BACK[t.k])}${down ? ` ${who.replace(/^./, c => c.toUpperCase())} goes backwards over the horse’s tail.` : ''}${off ? ` ${n} ${f.champ ? 'comes' : 'come'} off, and the ground is exactly where it was.` : ''}`;
    f.lines.unshift(`Course ${f.course}: ${said} ${f.champ ? f.you.name : 'You'} ${pts(z.pts)}, them ${pts(t.pts)}.`); f.lines.length = Math.min(5, f.lines.length); f.last = [z.k, t.k, down ? 1 : 0, off ? 1 : 0];
    if (down && off) return War.end(s, { draw: true }); if (down) return War.end(s, { win: true, thrown: true }); if (off) return War.end(s, { win: false, slain: chance(s, f.champ || !s.oneLife ? deadly(s, f) : deadly(s, f) * 2) });
    f.course++; const [a, b] = f.score; if (f.course > COURSES && a !== b) return War.end(s, a > b ? { win: true } : { win: false }); if (f.course > MOST) return War.end(s, { draw: true }); return null;
  }
  const pts = n => n < 0 ? `−${-n}` : `${n}`;
  const TRAINED = { helm: .05, boss: .12, shield: .42, horse: .05, high: .36 }; // what a rider does who shuts both eyes
  function train(s) { if (!is(s, 'plan')) return null; let x = rnd(s), k = 'high'; for (const q in TRAINED) if ((x -= TRAINED[q]) < 0) { k = q; break; } const i = ZONES.findIndex(z => z.k === k); return run(s, ((i ? ZONES[i - 1].to : 0) + ZONES[i].to) / 2, false); }
  const leave = s => is(s, 'ready') || is(s, 'plan') ? War.end(s, { win: false, yield: true }) : null;
  function auto(s) { if (is(s, 'ready')) { begin(s, 0); return null; } return train(s); }

  // ---- one run, moment by moment. r: h is the height of the point, v how fast it moves; push is −1, 0 or 1 ----
  const start = (rand = Math.random) => ({ t: 0, d: 0, h: 92, v: 0, gust: .5, spur: false, swing: rand() * 6 });
  const tip = r => clamp(r.h + Math.sin(r.d * 26 + r.swing) * (r.spur ? 2.6 : 1.7), 0, 100); // the horse’s stride moves the point as well
  function step(r, push, wob, dt, rand = Math.random) {
    r.t += dt; r.d += dt / TIME * (r.spur ? 1.45 : 1); r.gust -= dt; if (r.gust <= 0) { r.gust = .4 + rand() * .35; r.v += (rand() < .5 ? -1 : 1) * (18 + rand() * 24) * wob * (r.spur ? 1.35 : 1); }
    r.v += (push * 270 - 20) * dt; r.v *= Math.exp(-6 * dt); r.h = clamp(r.h + r.v * dt, 0, 100); if (r.h === 0 || r.h === 100) r.v = 0; return r.d >= 1;
  }

  const num = Number.isFinite, okay = p => typeof p?.name === 'string' && [p.arms, p.force, p.seat].every(num);
  const valid = f => ['ready', 'plan'].includes(f.stage) && okay(f.you) && num(f.you.wob) && okay(f.foe) && f.foe.habit in HABITS && num(f.foe.coat) && f.sit in SEATS && num(f.course) && f.score?.length === 2 && f.score.every(num) && f.lines.every(l => typeof l === 'string');
  return { ZONES, SEATS, HABITS, SPUR, COURSES, TRAINED, open, begin, sit, odds, hold, deadly, run, train, leave, auto, start, tip, step, valid, rider };
})();
if (typeof module !== 'undefined') module.exports = global.Joust = Joust;
