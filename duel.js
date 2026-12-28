// Petty Lord: single combat. Two fighters take turns. Distance, breath, guard, footing, weapon and armour decide the odds, and the odds are shown.
const Duel = (() => {
  const G = Game, { pick, rnd, clamp } = G;
  const HABITS = { // how an opponent likes to fight: a leaning towards some moves
    bull: { w: { heavy: 1.5, strike: 1.2, in: 1.4, guard: .5, back: .4 }, tell: 'leans on the front foot, and never stops coming.' },
    fox: { w: { guard: 1.15, thrust: 1.35, circle: 1.1, heavy: .75 }, tell: 'waits behind the shield, and looks for a gap.' },
    dancer: { w: { circle: 1.35, back: 1.1, strike: 1.25, heavy: .75 }, tell: 'is never quite where you last looked.' },
    master: { w: {}, tell: 'has done this before, many times, and is not in a hurry.' },
    brute: { w: { heavy: 1.8, shove: 1.6, guard: .3, rest: .7, circle: .4 }, tell: 'does not appear to have heard of defending.' },
  };
  const REACH = ['at arm’s length', 'at sword’s length', 'at spear’s length', 'well apart'];
  const PROT = [0, .7, 1.6, 2.5];
  const MOVES = {
    strike: { name: 'Strike', cost: 2, hit: 0, mult: 1, what: 'A clean, ordinary blow' },
    heavy:  { name: 'Heavy blow', cost: 3, hit: -13, mult: 1.65, what: 'Much more harm, and it batters down a guard. Leaves you open' },
    thrust: { name: 'Thrust at a gap', cost: 2, hit: -14, mult: .95, gap: 1, what: 'Hard to land, but armour does not help' },
    shove:  { name: 'Shove', cost: 2, what: 'Only at arm’s length. Knocks them off balance, or flat' },
    in:     { name: 'Step in', cost: 0, what: 'Closer. A longer weapon may catch you on the way' },
    back:   { name: 'Step back', cost: 1, what: 'Further away' },
    circle: { name: 'Circle', cost: 1, what: 'Firm footing, and the sun behind you: +14% on your next blow' },
    guard:  { name: 'Raise your guard', cost: -1, what: 'Each step of guard makes you 8% harder to hit. Gains 1 breath' },
    rest:   { name: 'Get your breath', cost: -4, what: 'Gains 4 breath, but your guard drops' },
    rise:   { name: 'Get up', cost: 0, what: 'You are on your back' },
  };
  const ATTACK = ['strike', 'heavy', 'thrust'];
  function fighter(o) { // name, sex, id, arms, type, tier (0 to 3), armour (0 to 3), fx
    const fx = o.fx || {}, max = 10 + Math.round(o.arms) + (fx.life || 0), top = 10 + (fx.breath || 0) - [0, 0, 1, 2][o.armour];
    return { name: o.name, sex: o.sex || 'm', id: o.id || 1, arms: Math.round(o.arms * 10) / 10, type: o.type || 'sword', tier: o.tier ?? 1, armour: o.armour ?? 1, fx: { hit: fx.hit || 0, dmg: fx.dmg || 0, prot: fx.prot || 0 }, w: 0, max, sta: top, top, guard: clamp(1 + (fx.guard || 0), 0, 3), bal: 3, adv: 0, down: 0 };
  }
  // a lord who is good with arms and wears little is hard to hit: for each point of Arms above 5, by armour worn. The target (2026-12-26): Arms 10 with no gear beats a usual rival about 60% of the time
  const LIGHT = 1.6, LESS = [1, .7, .3, 0], light = x => x.you ? Math.round(Math.max(0, x.arms - 5) * LIGHT * LESS[x.armour]) : 0;
  const T = x => Gear.TYPES[x.type], fit = (x, d) => d > 2 ? null : T(x).fit[d];
  // pass: the special passives of the lord’s Legendary gear (Gear.duelFx), given when the duel begins. w0 is the life already gone at that moment
  const own = a => a.pass ? (a.w <= a.w0 ? a.pass.ahead || 0 : 0) + (a.w >= a.max / 2 ? a.pass.anger || 0 : 0) : 0;
  const cost = (a, k) => MOVES[k].cost - (k === 'heavy' && a.pass?.heave || 0);
  const odds = (f, a, b, k) => { // chance to land, in per cent, and usual harm
    const m = MOVES[k], r = fit(a, f.d); if (r === null) return null;
    const p = clamp(Math.round(61 + T(a).hit + a.tier * 2 + a.fx.hit + r + m.hit - b.guard * 8 - light(b) + (3 - b.bal) * 7 + (a.adv ? 14 : 0) + (b.down ? 35 : 0) - (a.w > a.max * .65 ? 7 : 0) + own(a) - (b.pass?.slip || 0) - (k === 'strike' ? 0 : b.pass?.read || 0)), 5, 95);
    const prot = (PROT[b.armour] + b.fx.prot) * (m.gap ? .15 : 1 - T(a).pierce); return { p, dmg: Math.max(1, (T(a).dmg + a.tier * .5 + a.fx.dmg + .5) * m.mult - prot) };
  };
  const shoveOdds = (a, b) => clamp(Math.round(48 + (a.type === 'mace' ? 12 : 0) + (3 - b.bal) * 10 - b.guard * 3 + (a.pass?.shove || 0)), 10, 92);
  function no(f, a, b, k) { // why a move cannot be made, if it cannot
    if (a.down) return k === 'rise' ? null : 'You are on your back'; if (k === 'rise') return 'You are standing'; if (MOVES[k].cost > 0 && a.sta < cost(a, k)) return 'Not enough breath';
    if (ATTACK.includes(k) && fit(a, f.d) === null) return 'Too far away'; if (k === 'shove' && f.d > 0) return 'Not close enough'; if (k === 'in' && f.d < 1) return 'You are already nose to nose'; if (k === 'back' && f.d > 2) return 'You are well apart'; if (k === 'rest' && a.sta >= a.top) return 'You have plenty of breath'; if (k === 'guard' && a.guard > 2) return 'Your guard is up'; if (k === 'circle' && a.adv && a.bal > 2) return 'You have the better ground';
    return null;
  }
  // how good each move looks from here: the opponent uses it, and so does a champion fighting without you
  function value(f, a, b, k) {
    const left = b.max - b.w, near = fit(b, f.d) !== null, gapA = d => fit(a, d) ?? -34, gapB = d => fit(b, d) ?? -34, best = Math.max(...T(a).fit.map(x => x ?? -34));
    if (ATTACK.includes(k)) { const o = odds(f, a, b, k), d = Math.min(left, o.dmg); return o.p / 100 * d * (o.dmg >= left ? 1.6 : 1) - cost(a, k) * .28 + (k === 'heavy' ? Math.min(2, b.guard) * .3 - a.guard * .3 : 0); }
    if (k === 'shove') return shoveOdds(a, b) / 100 * (b.bal < 3 ? 2.3 : 1.5) - .5; if (k === 'guard') return near ? [1.7, 1.15, .6, 0][a.guard] : .5 - a.guard * .1; if (k === 'rest') return (1 - a.sta / a.top) * 3.4 - (near ? .7 : 0) - (a.sta >= 3 ? .8 : 0);
    if (k === 'circle') return a.adv ? 0 : .85 + (3 - a.bal) * .3; const d = f.d + (k === 'in' ? -1 : 1), edge = x => gapA(x) - gapB(x) * .5; return clamp((edge(d) - edge(f.d)) * .07 + (gapA(f.d) < -30 && d < f.d ? 1.4 : 0) - (gapA(d) < best - 25 ? .8 : 0), -1, 2.2) - (k === 'back' ? .35 : 0);
  }
  function choose(s, f, a, b, habit) { if (a.down) return 'rise'; const w = HABITS[habit].w; let top = -99, out = 'guard'; for (const k in MOVES) { if (no(f, a, b, k)) continue; const v = value(f, a, b, k) * (w[k] || 1) + rnd(s) * Math.max(.2, 1.7 - a.arms * .16 - (habit === 'master' ? .3 : 0)); if (v > top) { top = v; out = k; } } return out; }
  function land(s, a, b, o) { const n = Math.max(1, Math.round(o.dmg * (.7 + rnd(s) * .6))); b.w = Math.min(b.max, b.w + n); if (a.pass?.winded) b.sta = Math.max(0, b.sta - 1); if (b.w >= b.max && b.pass?.second) { delete b.pass.second; b.w = b.max - 1; b.saved = 1; } return n; }
  const Cap = t => t.replace(/^./, c => c.toUpperCase());
  const seen = []; // what each fighter just did, for the picture only: it is never saved
  function play(s, f, a, b, k) { // one fighter's turn; returns what is seen. "you" is only the lord
    const me = a.you ? 'You' : Cap(a.name), v = (x, y) => a.you ? x : y, him = b.you ? 'you' : b.name, his = b.you ? 'your' : b.sex === 'f' ? 'her' : 'his', own = a.you ? 'your' : a.sex === 'f' ? 'her' : 'his', o = ATTACK.includes(k) && odds(f, a, b, k), sh = k === 'shove' && shoveOdds(a, b), ev = { you: a === f.you, k }; let t; seen.push(ev); if (seen.length > 2) seen.shift();
    a.sta = clamp(a.sta - cost(a, k), 0, a.top); if (k !== 'circle') a.bal = Math.min(3, a.bal + 1);
    if (o) {
      a.adv = 0; const hit = rnd(s) * 100 < o.p; if (hit) { const n = land(s, a, b, o), big = n >= 5; ev.hit = 1; ev.n = n; t = k === 'thrust' ? `${me} ${v('find', 'finds')} the gap under ${his} arm, for ${n}.` : big ? pick(s, [`${me} ${v('get', 'gets')} right through ${his} guard, for ${n}. They will hear about it in Coventry.`, `${me} ${v('hit', 'hits')} ${him} so hard that the crowd says “oh”. That is ${n}.`]) : pick(s, [`${me} ${v('catch', 'catches')} ${him} on the shoulder, for ${n}.`, `${me} ${v('land', 'lands')} a blow on ${his} ribs, for ${n}.`, `${me} ${v('open', 'opens')} ${his} sleeve, and what is in it, for ${n}.`]); }
      else t = k === 'heavy' ? `${me} ${v('swing', 'swings')} at where ${him} ${b.you ? 'were' : 'was'} a moment ago.` : pick(s, [`${me} ${v('strike', 'strikes')}, and ${b.you ? 'you turn it' : `${b.name} turns it`} aside.`, `${me} ${v('miss', 'misses')} by the width of a hand.`, `${me} ${v('hit', 'hits')} nothing but shield.`]);
      if (!hit) ev.miss = /shield|aside/.test(t) ? 'block' : 'miss'; b.guard = Math.max(0, b.guard - (k === 'heavy' ? 2 : 1)); if (k === 'heavy') a.guard = 0; if (hit) b.bal = Math.max(0, b.bal - (a.type === 'mace' ? 1 : 0) - (a.legs || 0));
    } else if (sh) {
      if (rnd(s) * 100 < sh) { ev.shoved = b.bal > 2 ? 1 : 2; b.bal = Math.max(0, b.bal - 2); if (!b.bal && b.pass?.steady) { b.bal = 1; t = `${me} ${v('shove', 'shoves')} ${him}, and ${b.you ? 'you rock like a statue, and stay' : `${b.name} stays`} upright.`; } else if (!b.bal) { b.down = 1; f.d = 1; t = `${me} ${v('put', 'puts')} ${him} flat on ${his} back.`; } else t = `${me} ${v('shove', 'shoves')} ${him}, and ${b.you ? 'you stagger' : `${b.name} staggers`}.`; } else { a.guard = Math.max(0, a.guard - 1); t = `${me} ${v('shove', 'shoves')} ${him}. It is like shoving a church.`; }
    } else if (k === 'in') { const stop = fit(b, f.d) !== null && fit(a, f.d) === null && b.guard > 1 && !b.down && b.sta > 0; f.d--; t = `${me} ${v('step', 'steps')} in, to ${REACH[f.d].replace('at ', '')}.`; if (stop) { const q = odds({ d: f.d + 1 }, b, a, 'strike'); b.sta--; b.guard--; if (rnd(s) * 100 < q.p - 18) { const n = land(s, b, a, { dmg: q.dmg * .7 }); ev.stop = n; t += ` ${b.you ? 'Your' : `${Cap(b.name)}’s`} point is waiting there, for ${n}.`; } } }
    else if (k === 'back') { f.d++; t = `${me} ${v('give', 'gives')} ground.`; } else if (k === 'circle') { a.adv = 1; a.bal = 3; t = `${me} ${v('circle', 'circles')} round, until the sun is behind ${a.you ? 'you' : a.sex === 'f' ? 'her' : 'him'}.`; } else if (k === 'guard') { a.guard = Math.min(3, a.guard + 2); t = `${me} ${v('close', 'closes')} up behind ${own} shield.`; }
    else if (k === 'rest') { a.guard = Math.max(0, a.guard - 1); t = `${me} ${v('take', 'takes')} a long, ragged breath.`; } else { a.down = 0; a.bal = 2; t = `${me} ${v('get', 'gets')} up again.`; }
    ev.d = f.d; return t;
  }
  const look = x => x.down ? 'is on the ground' : x.sta <= 2 ? 'is badly out of breath' : x.bal < 2 ? 'is off balance' : !x.guard ? 'is wide open' : x.w > x.max * .65 ? 'is bleeding badly' : x.guard > 2 ? 'is well covered' : 'is ready';
  const okay = x => typeof x.name === 'string' && ['arms', 'w', 'max', 'sta', 'top', 'guard', 'bal', 'tier', 'armour'].every(k => Number.isFinite(x[k])) && x.type in Gear.TYPES && ['hit', 'dmg', 'prot'].every(k => Number.isFinite(x.fx[k])) && x.armour >= 0 && x.armour < 4;
  return { seen, light, HABITS, REACH, MOVES, ATTACK, fighter, odds, shoveOdds, cost, no, choose, play, look, okay };
})();
if (typeof module !== 'undefined') { module.exports = Duel; globalThis.Duel = Duel; }
