// Petty Lord: the press of battle, fought with your own hands. Rules only; the screen is in crossui.js.
// Enemies come at you from the left, the front and the right. Strike them, or hold up your shield, and mind your breath.
// The line is how the whole battle goes around you: at 100 it is won, at 0 it is lost, and when time runs out you need 50.
const Press = (() => {
  const G = Game, { chance, clamp, rnd } = G, one = n => Math.round(n * 10) / 10;
  const KINDS = {
    spear: { name: 'Spearman', hp: 1, hurt: 0.95, speed: .88, wind: .68, worth: 5, long: .08 },
    sword: { name: 'Swordsman', hp: 1.6, hurt: 1.25, speed: .82, wind: .6, worth: 7 },
    axe: { name: 'Axeman', hp: 2, hurt: 1.9, speed: .7, wind: .8, worth: 8, hew: 1.5 },
    mace: { name: 'Maceman', hp: 1.3, hurt: 1.25, speed: .78, wind: .72, worth: 6, daze: .35 },
    dane: { name: 'Dane axeman', hp: 1.5, hurt: 2.1, speed: .68, wind: 1, worth: 8, long: .16 },
    club: { name: 'Clubman', hp: 1.5, hurt: 1.9, speed: .64, wind: 1.05, worth: 8, daze: .6 },
    chief: { name: 'Captain', hp: 6, hurt: 1.65, speed: .74, wind: .58, worth: 18 },
    boss: { name: 'Champion', hp: 60, hurt: 1.9, speed: 1.05, wind: .85, worth: 0 }, // alone, after the battle is won. He changes sides, and calls for help at half his life
  };
  // the enemy carry the same six weapons as you, and each is good at something. hew: a stopped blow costs you this much more breath. daze: seconds that you cannot strike after a hit. long: how much further off he begins his blow. MIX: how often each comes
  const MIX = [['spear', .38], ['sword', .2], ['axe', .13], ['mace', .13], ['dane', .08], ['club', .08]], draw = x => { for (const [k, n] of MIX) if ((x -= n) < 0) return k; return 'spear'; };
  const HIS = {}; for (const [k] of MIX) { const W = KINDS[k], C = KINDS.chief, q = (a, b) => 1 + (a / b - 1) / 2; HIS[k] = { ...C, hurt: Math.round(C.hurt * q(W.hurt, KINDS.sword.hurt) * 100) / 100, wind: Math.round(C.wind * q(W.wind, KINDS.sword.wind) * 100) / 100, hew: W.hew, daze: W.daze, long: W.long }; } // a captain picks any of them, and it changes him by half as much
  const stat = e => e.kind === 'chief' ? HIS[e.arm] || KINDS.chief : KINDS[e.kind];
  // cool: seconds between strikes. breath: what each strike costs. dmg: share of your blow. side: damage to the nearest enemy on a neighbouring side. back: to the one behind. stun: seconds that a struck enemy stands still. push: how far they are knocked back. shake: a hit stops the blow of the nearest enemy on each side beside it too, and they stand still for this many seconds
  const ARMS = {
    sword: { cool: .15, breath: 1, dmg: 1.25 },
    axe: { cool: .45, breath: 1.3, dmg: 1, side: 1 },
    spear: { cool: .57, breath: 1.3, dmg: 1.3, back: .8 },
    mace: { cool: .34, breath: 1.2, dmg: 1.22, stun: .6 },
    dane: { name: 'Dane axe', cool: .55, breath: 1.4, dmg: 1.4, side: .3, back: .2 },
    club: { name: 'War club', cool: .5, breath: 1.5, dmg: 2, stun: .9, push: .35, shake: .9 },
  };
  // the longer you go without being hit, the harder they come: from CALM seconds, and at its worst after RAGE more. A hit on you ends it
  const CALM = 2.5, RAGE = 5, fury = p => clamp((p.t - p.safe - CALM) / RAGE, 0, 1), FAST = 1.5, MORE = .3, FAR = .32; // at its worst: blows and running +150%, enemies +30%, and they reach this much further
  const STRIKE = .75; // how fast every enemy strikes, the champion too: the blow takes longer to come, and so does the next one
  const EASE = .9; // every hit on you does 10% less than the numbers in KINDS
  const SPEARED = 1.275; // how far back the spear still reaches: everybody on that side. This and REACH are 1.5 times what they were
  const LENGTH = 52, REACH = .675, CHIEF = 18, SECOND = 12, SHIFT = .6, MAIL = 3, COOL = .4, FEINT = .5, PACE = 26 / LENGTH; // seconds of fighting, how near an enemy must be, when their captain comes, how much later a second one does, and how often the champion changes sides after a blow, the most that one blow can do to him, and how much faster he gets at the worst: less than an army does, so that he can always be answered. FEINT is how much each of his blows can be quicker or slower than the last. PACE keeps a long battle as close as a short one
  // three orbs, once, if you are still standing after this many seconds with the champion. Everything else stops until they are pressed or the time is gone.
  // All three in time take off his head, and win the battle. bad: life that you lose, before armour, and no shield stops it. slip: time that a wrong key costs
  const ORBS = { after: 10, time: 2, bad: 4, slip: .3, r: 13, w: 240, h: 150 };
  // the champion's great blow: slow, and too heavy to live through often, so it has to be blocked. The first thing he does, and then often, but never twice running.
  // wind: seconds that he takes over it. hurt: life lost, before armour. breath: what it costs to stop it. open: how long he then stands open
  const GREAT = { wind: 1.7, hurt: 7, breath: 2.5, open: 1.6, often: .5 };
  // o: title, text, hard (about 1), then, bonus (added to the line at the start), tired (breath lost before it begins), who they are
  // how fast the battle slips away from you. A lord in fine gear is sent where it is worst, and nobody can know how the rest of the day will go.
  // measured on 2026-12-28 with STRIKE at .75, averaged over the six weapons: 72% with plain gear and Arms 3, 82% with good gear and Arms 5, 81% with the best gear and Arms 8 (60, 73 and 76% before)
  const PULL = 1.4, RICH = .55, LUCK = .8, tide = (y, luck) => (PULL + RICH * clamp((y.gear - 1.2) / .67, 0, 1)) * (1 + LUCK * (2 * luck - 1)), slip = (p, k = p.tide) => k * (1.1 + p.hard * 1.15) * PACE;
  const QUICK = 1.5, SKILL = .03, HASTE = .02; // QUICK: every weapon strikes 1.5 times as fast as its cool. Then what each point of Arms adds to damage and to the speed of your swing. This is for these battles only
  function you(s) { // Arms gives life, and a little damage and speed. Gear does the rest
    const x = Gear.fx(s, 'me'), gear = one(1 + s.gear.weapon * .12 + (x.att || 0) * .3 + (x.dmg || 0) * .15); return { gear, haste: QUICK * (1 + s.arms * HASTE), life: one(6 + s.arms * .5 + (x.life || 0) * .5), blow: one(gear * (1 + s.arms * SKILL)), hurt: clamp(1 - s.gear.armour * .08 - (x.def || 0) * .06 - (x.prot || 0) * .08, .4, 1), breath: clamp(10 + (x.breath || 0), 6, 16) };
  }
  function open(s, o) { const y = you(s); s.fight = { v: 2, kind: 'melee', stage: 'ready', title: o.title, text: o.text || '', hard: o.hard || 1, line: clamp(Math.round(50 + (o.bonus || 0) + Gear.passFx(s, 'den')), 25, 75), breath: Math.max(5, y.breath - (o.tired || 0)), tired: o.tired || 0, look: o.look || 'field', lines: [], then: o.then, who: s.head, ...(o.chiefs ? { chiefs: o.chiefs } : {}), ...(o.boss ? { boss: o.boss } : {}), ...(o.tough ? { tough: o.tough } : {}), ...(o.hale ? { hale: o.hale } : {}), foe: { name: o.foe || 'the enemy' } }; }
  const wind = (s, f = s.fight) => f.tired === undefined ? f.breath : Math.max(5, you(s).breath - f.tired); // it follows any change of gear
  // the Dane axe and the war club are only for these battles, so they are kept apart from the weapon that you carry in duels. OLD: names in earlier saves
  const OLD = { halberd: 'dane', warhammer: 'club' }, armOf = s => (OLD[s.gear.hand] || s.gear.hand) in ARMS ? OLD[s.gear.hand] || s.gear.hand : Gear.typeOf({ ...s.gear, kind: 'me' }), arm = (s, t) => { if (!(t in ARMS) || s.fight?.kind !== 'melee') return; delete s.gear.hand; if (Gear.CAN.me.includes(t)) s.gear.arm = t; else s.gear.hand = t; };
  const whole = s => Gear.passFx(s, 'sore') ? you(s).life : Math.min(you(s).life, Math.max(1, one(you(s).life * (1 - (Dynasty.head(s).wnd || 0))))); // what an old wound has left you
  const is = s => s.fight?.kind === 'melee';
  const fatal = s => clamp(.36 - s.arms * .026, .1, .36); // if you go down
  const odds = (s, f = s.fight) => { const y = you(s); return clamp(.2 + (y.gear - 1) * .25 + (1 - y.hurt) * .4 + (f.line - 50) * .008 - (f.hard - 1) * .7, .05, .5); }; // if you let the others lead

  // ---- the fight, moment by moment ----
  const whole10 = n => Math.round(n * 10) / 10; // a whole number on the screen, which shows ten times as much
  function start(s, rand = Math.random) { const y = you(s), f = s.fight; return { ...y, arm: armOf(s), max: y.life, life: whole(s), breath: wind(s), top: wind(s), line: f.line, hard: f.hard, t: 0, kills: 0, chief: 0, chiefs: f.chiefs || 1, called: 0, boss: f.boss || '', hale: f.hale || 1, tough: f.tough || KINDS.boss.hp, final: false, helped: false, shield: false, safe: 0, tide: tide(y, rand()), cool: 0, foes: [], next: .1, id: 0, rand, ev: [], ...(s.easy?.life ? { safeLife: 1 } : {}) }; }
  function spawn(p) {
    const n = [0, 1, 2].map(l => p.foes.filter(e => e.lane === l).length), free = [0, 1, 2].filter(l => n[l] < 2); if (!free.length) return; const lane = free[Math.floor(p.rand() * free.length)], x = p.rand();
    const kind = !p.final && p.called < p.chiefs && p.t > CHIEF + p.called * SECOND ? 'chief' : draw(x); if (kind === 'chief') p.called++; add(p, kind, lane);
  }
  // the life of an enemy: hale is above 1 in the battles where the enemies are healthier; a champion has his own (tough)
  const more = hale => (hale > 1 ? ` The enemies have ${Math.round(hale * 100 - 100)}% more life than usual.` : '');
  const full = (p, kind) => (kind === 'boss' ? p.tough : whole10(KINDS[kind].hp * (p.hale || 1)));
  const add = (p, kind, lane, rest = 0) => p.foes.push({ id: ++p.id, lane, kind, arm: kind === 'chief' ? draw(p.rand()) : kind === 'boss' ? 'sword' : kind, hp: full(p, kind), d: 1.1, wind: 0, rest, open: 0, hit: 0 });
  // the battle is won, and one man is left who does not agree. You keep the wounds that you have, and get your breath back
  function duel(p) { p.final = true; p.from = p.t; p.foes = []; p.breath = p.top; p.safe = p.t; p.ev.push(['boss', 1]); add(p, 'boss', 1, 1.6); }
  const front = (p, lane) => p.foes.filter(e => e.lane === lane).sort((a, b) => a.d - b.d)[0];
  function wound(p, e, n) { // returns true if it puts them down
    const A = ARMS[p.arm], d = Math.max(.1, one(n * (e.open > 0 ? 1.6 : 1))); e.hp = one(e.hp - (e.kind === 'boss' ? Math.min(MAIL, d) : d)); e.hit = .2; if (e.wind > 0 && !['chief', 'boss'].includes(e.kind)) { e.wind = 0; e.rest = .25; } if (e.kind === 'boss') { if (e.hp <= p.tough / 2 && e.hp > 0 && !p.helped) { p.helped = true; for (const l of [0, 1, 2]) if (l !== e.lane) add(p, 'spear', l); } } else if (A.stun) e.rest = Math.max(e.rest, e.kind === 'chief' ? A.stun / 2 : A.stun); if (A.push && e.kind !== 'boss') e.d += A.push;
    if (e.hp > 0) return false; p.foes.splice(p.foes.indexOf(e), 1); p.kills++; p.line += KINDS[e.kind].worth * .62 * PACE / p.hard ** .8; if (e.kind === 'chief') p.chief++; if (e.kind === 'boss') p.slew = true; p.ev.push(['down', e.lane, e.kind]); return true;
  }
  function light(p) { // three orbs, well apart, somewhere in the picture. key is the arrow that answers each one: 0 left, 1 up, 2 right
    const list = []; for (let i = 0; list.length < 3 && i < 500; i++) { const o = { x: 26 + p.rand() * (ORBS.w - 52), y: 72 + p.rand() * (ORBS.h - 92), key: Math.floor(p.rand() * 3) }; if (list.every(q => Math.hypot(q.x - o.x, q.y - o.y) > 48 - i * .06)) list.push(o); }
    p.orbs = { left: ORBS.time, list }; p.tried = true; p.ev.push(['orbs', 1]);
  }
  function touch(p, x, y) { const L = p.orbs?.list, o = L?.filter(o => Math.hypot(o.x - x, o.y - y) <= ORBS.r + 7).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (o) L.splice(L.indexOf(o), 1); return !!o; }
  function key(p, k) { const L = p.orbs?.list; if (!L?.length) return false; if (L[0].key === k) { L.shift(); return true; } p.orbs.left -= ORBS.slip; return false; } // by keyboard they go in order
  function orbs(p, dt) { // the end of it, one way or the other
    const o = p.orbs, b = p.foes.find(e => e.kind === 'boss'); if (o.list.length && (o.left -= dt) > 0) return null; p.orbs = null; for (const e of p.foes) { e.wind = 0; e.need = 0; e.great = false; e.rest = Math.max(e.rest, .7); }
    if (!o.list.length) { p.ev.push(['head', b?.lane ?? 1]); if (b) p.foes.splice(p.foes.indexOf(b), 1); p.kills++; p.slew = p.beheaded = true; return 'win'; }
    p.life = one(p.life - ORBS.bad * EASE * p.hurt); p.safe = p.t; if (p.safeLife) p.life = p.max; p.ev.push(['hurt', 1], ['orbbad', 1]); return p.life <= 0 ? 'down' : null;
  }
  function strike(p, lane) { // returns 'hit', 'kill', 'air' or null if you are not ready
    if (p.orbs) return null; if (p.cool > 0 || p.shield) return null; const A = ARMS[p.arm], weak = p.breath < A.breath, n = p.blow * (weak ? .4 : 1); p.breath = Math.max(0, p.breath - A.breath); p.cool = (weak ? A.cool + .25 : A.cool) / p.haste; const e = front(p, lane); p.ev.push(['swing', lane]);
    if (!e || e.d > REACH) return 'air'; const near = (a, b) => a.d - b.d, hits = [[e, A.dmg]];
    if (A.side) { const x = [lane - 1, lane + 1].map(l => front(p, l)).filter(x => x && x.d <= REACH).sort(near)[0]; if (x) hits.push([x, A.side]); } if (A.back) { const x = p.foes.filter(x => x.lane === lane && x !== e && x.d <= SPEARED).sort(near)[0]; if (x) hits.push([x, A.back]); }
    if (A.shake) for (const l of [lane - 1, lane + 1]) { const x = front(p, l); if (x && x.d <= REACH && x.kind !== 'boss') { x.rest = Math.max(x.rest, x.kind === 'chief' ? A.shake / 2 : A.shake); if (x.kind !== 'chief') x.wind = 0; } }
    return hits.map(([x, k]) => wound(p, x, n * k)).some(Boolean) ? 'kill' : 'hit';
  }
  function step(p, dt) { // null while it goes on, then 'win', 'lose' or 'down'
    if (p.orbs) return orbs(p, dt); if (p.final && !p.tried && p.t - p.from >= ORBS.after) { light(p); return null; }
    const mad = 1 + fury(p) * (p.final ? COOL : FAST), far = .21 + fury(p) * FAR;
    p.t += dt; p.cool = Math.max(0, p.cool - dt); p.breath = Math.min(p.top, p.breath + (p.shield ? 1 : 3.4) * dt); if (!p.final) { p.line -= slip(p) * dt; p.next -= dt; }
    if (!p.final && p.next <= 0) { spawn(p); p.next = (.86 - p.t / LENGTH * .26) / p.hard / (1 + fury(p) * MORE) * (.75 + p.rand() * .5); }
    for (const l of [0, 1, 2]) { let ahead = 0; for (const e of p.foes.filter(e => e.lane === l).sort((a, b) => a.d - b.d)) {
      const K = stat(e), stop = .2 + ahead; ahead += .34; e.hit = Math.max(0, e.hit - dt); e.open = Math.max(0, e.open - dt); if (e.rest > 0) { e.rest -= dt; continue; } if (e.d > stop) { e.d = Math.max(stop, e.d - K.speed * (.85 + p.hard * .15) * mad * dt); if (e.d > far + (K.long || 0) || ahead > .35) continue; } if (stop > .21) continue;
      e.wind += dt * (.55 + p.hard * .45) * mad * STRIKE; if (e.kind === 'boss' && !e.need) { e.great = !e.last && (e.last === undefined || p.rand() < GREAT.often); e.last = e.great; e.need = e.great ? GREAT.wind : K.wind * (1 - FEINT + 2 * FEINT * p.rand()); } if (e.wind < (e.need || K.wind)) continue; const big = e.great; e.need = 0; e.great = false; e.wind = 0; e.rest = .4 / STRIKE;
      if (p.shield && p.breath >= .5) { p.breath = Math.max(0, p.breath - (big ? GREAT.breath : one(K.hurt * .9 * (K.hew || 1)))); e.open = big ? GREAT.open : .7; e.rest = big ? GREAT.open : .6; p.ev.push(['block', l]); } else { p.life = one(p.life - (big ? GREAT.hurt : K.hurt) * EASE * p.hurt * p.hard ** .6); p.line -= 3 * PACE; p.safe = p.t; p.ev.push(['hurt', l]); if (K.daze) { p.cool = Math.max(p.cool, K.daze); p.ev.push(['daze', K.daze]); } }
      if (e.kind === 'boss' && p.rand() < SHIFT) { e.lane = (l + 1 + Math.floor(p.rand() * 2)) % 3; e.d = Math.max(e.d, .6); e.shift = 1; } } }
    if (p.safeLife) p.life = p.max; p.line = clamp(p.line, 0, 100); if (p.life <= 0) return 'down'; if (p.final) return p.slew ? 'win' : null;
    const how = p.line >= 100 ? 'win' : p.line <= 0 ? 'lose' : p.t >= LENGTH ? p.line >= 50 ? 'win' : 'lose' : null; if (how === 'win' && p.boss) { duel(p); return null; } return how;
  }
  function finish(s, how, p) { // how the fight went, handed back to the rules
    if (!is(s) || !['win', 'lose', 'down', 'leave'].includes(how)) return null; const f = s.fight, k = Math.max(0, Math.floor(p?.kills || 0)), r = { win: how === 'win', down: how === 'down', chief: Math.max(0, Math.floor(p?.chief || 0)), slew: !!p?.slew, head: !!p?.beheaded, led: !!p?.led || how === 'leave', left: how === 'leave', kills: k, slain: false }; if (how === 'down') { r.slain = chance(s, fatal(s)); r.lost = 1; r.hp = 0; } else if (how !== 'leave') { if (Number.isFinite(p?.max)) { r.hp = Math.max(0, p.life); r.lost = 1 - r.hp / p.max; } else r.lost = (Dynasty.head(s).wnd || 0) + (how === 'win' ? 0 : .15) + rnd(s) * .25; }
    r.text = { win: `The other side goes back, and then goes on going back.${k ? ` You put down ${k} of them yourself.` : ''}`, lose: 'You are pushed back, a yard at a time, over ground that you have already paid for.', down: 'Something hits you that you do not see, and the ground comes up.', leave: 'You stay with the baggage. Somebody has to, and it is you.' }[how] + (r.chief > 1 ? ' Both of their captains are dead, and you did it.' : r.chief ? ' Their captain is dead, and you did it.' : '') + (r.head ? ` Then ${f.boss}, came out to meet you. It took one swing, and his head reached the ground before he did. Nobody on either side said anything for some time.` : r.slew ? ` Then ${f.boss}, came out to meet you, and did not go back.` : p?.final && r.down ? ` The battle was won, but ${f.boss}, was not.` : '') + (r.down && !r.slain ? ' You wake up in a tent. Somebody has taken off your boots, and you take that as a good sign.' : '');
    return War.end(s, r);
  }
  const lead = s => is(s) ? finish(s, chance(s, odds(s)) ? 'win' : chance(s, .18) ? 'down' : 'lose', { kills: Math.floor(rnd(s) * 4), chief: 0, led: true }) : null, auto = lead, leave = s => finish(s, 'leave');
  const num = Number.isFinite, valid = f => f.stage === 'ready' && typeof f.title === 'string' && typeof f.text === 'string' && [f.hard, f.line, f.breath].every(num) && f.hard > 0 && f.hard < 3 && typeof f.foe?.name === 'string' && typeof f.look === 'string' && (f.chiefs === undefined || [1, 2].includes(f.chiefs)) && (f.boss === undefined || typeof f.boss === 'string') && (f.hale === undefined || num(f.hale) && f.hale >= 1 && f.hale < 3) && (f.tough === undefined || num(f.tough) && f.tough > 0);
  const pulls = s => [0, 1].map(x => Math.round(slip({ hard: s.fight.hard }, tide(you(s), x)) * 10) / 10); // the least and the most it can slip in a second
  return { stat, STRIKE, GREAT, ORBS, EASE, touch, key, SECOND, CHIEF, full, more, slip, pulls, SKILL, HASTE, whole, fury, KINDS, ARMS, armOf, arm, LENGTH, REACH, wind, you, open, fatal, odds, start, strike, step, finish, lead, auto, leave, valid };
})();
if (typeof module !== 'undefined') module.exports = global.Press = Press;
