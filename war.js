// Petty Lord: the retinue, and how duels (duel.js) and battles (field.js) join up with the rest of the game.
// A fight in progress is plain data in s.fight, so it can be saved half way through.
const War = (() => {
  const G = Game, S = Story, D = Dynasty, { add, stat, chance, pick, rnd, clamp } = G;
  const cl10 = n => clamp(Math.round(n * 10) / 10, 0, 10), cap100 = n => clamp(Math.round(n), 0, 100);

  // ================= THE RETINUE =================
  const KINDS = {
    spear:  { name: 'Spearman', many: 'spearmen', pay: 2, hire: 14, base: .9, what: 'Strength 0.9 before skill and gear. Best standing still' },
    archer: { name: 'Archer', many: 'archers', pay: 2, hire: 18, base: .9, what: 'Strength 0.9 before skill and gear. Hurts from a distance, and hates horses' },
    maa:    { name: 'Man-at-arms', many: 'men-at-arms', pay: 4, hire: 45, base: 1.4, what: 'Strength 1.4 before skill and gear. The best man to put on a horse' },
    knight: { name: 'Knight', many: 'knights', pay: 7, hire: 130, base: 2, what: 'Strength 2 before skill and gear, and he knows it' },
  };
  const WCOST = [0, 10, 35, 110];
  const ARMOUR = ['No armour', 'Padded coat', 'Mail shirt', 'Long mail coat'], ACOST = [0, 12, 70, 190];
  const HORSE = ['On foot', 'Riding horse', 'War horse'], HCOST = [0, 35, 130];
  const GEAR = { weapon: WCOST, armour: ACOST, horse: HCOST };
  const LEVY = [{ name: 'Farm tools', q: 1 }, { name: 'Spears and shields (strength +20%)', q: 1.2, cost: s => 50 + s.lands.length * 8 }, { name: 'Helmets, spears and a yearly drill (strength +45%)', q: 1.45, cost: s => 170 + s.lands.length * 18 }];
  const DRILL = { none: { name: 'Rest', what: 'Each soldier’s loyalty +2 a season. Nobody gains skill', up: 0, love: 2, cost: 0 }, light: { name: 'Light drill', what: 'Up to a 10% chance a season for each soldier to gain a point of skill. The more skilled he is, the lower the chance. From skill 7 he gains 0.1 at a time, at the full chance', up: .1, love: 0, cost: 0 }, hard: { name: 'Hard drill', what: 'Up to a 28% chance a season for each soldier to gain a point of skill. The more skilled he is, the lower the chance. From skill 7 he gains 0.1 at a time, at the full chance. Costs 1 penny a man and loyalty −3 each season', up: .28, love: -3, cost: 1 } };
  const TRAITS = ['cheerful', 'grim', 'greedy', 'devout', 'boastful', 'silent', 'loyal', 'quarrelsome', 'gentle', 'unlucky'];
  const man = (s, id) => s.ret.men.find(m => m.id === +id);
  const cap = s => 4 + Keep.fx(s, 'cap') + s.hall * 6 + s.rank * 5 + (s.crown ? 10 : 0);
  const ready = s => s.ret.men.filter(m => !m.hurt);
  const power = m => m.hurt ? 0 : KINDS[m.kind].base + m.skill * .17 + m.weapon * .3 + m.armour * .32 + m.horse * .35;
  const armoury = (s, m) => m.hurt ? 0 : (m.kind === 'spear' ? Keep.fx(s, 'spear') : m.kind === 'archer' && !m.horse ? Keep.fx(s, 'bow') : Keep.fx(s, 'sword')) + (m.horse ? Keep.fx(s, 'horse') : 0);
  const strength = s => s.ret ? s.ret.men.reduce((n, m) => n + power(m) + armoury(s, m), 0) : 0;
  const levyQ = s => LEVY[s.ret?.levy || 0].q;
  const fullPay = s => s.ret.men.reduce((n, m) => n + (m.fee || m.pat ? 0 : KINDS[m.kind].pay), 0), pay = s => Math.round(fullPay(s) * (Patrick.has(s) ? 1 - Patrick.CUT : 1) * (1 - Gear.passFx(s, 'wage'))) + s.ret.men.filter(m => !m.pat).length * DRILL[s.ret.drill].cost; // Sir Patrick takes nothing, and makes the others cheaper
  const lead = s => { const c = s.ret.captain; if (!c) return null; const p = c[0] === 'k' ? D.kin(s, c.slice(1)) : man(s, c.slice(1)); return !p || p.dead || p.away || p.hurt || p.id === s.head && c[0] === 'k' ? null : { name: p.name, skill: c[0] === 'k' ? p.arms : p.skill, kin: c[0] === 'k' }; };

  // ---- rarity: a soldier's tier follows his skill, so drill can raise it. Only Sir Patrick is Legendary ----
  const RARE = 5, STORIED = 8, tier = m => m.pat ? 3 : m.skill >= STORIED ? 2 : m.skill >= RARE ? 1 : 0;
  // every soldier has one passive in him, and it starts to work at the third tier. The effects are the ones that manor works use, in keep.js
  const KNACKS = {
    spear: { shieldwall: ['Shield Wall', { spear: .15 }], gatewarden: ['Gate Warden', { def: 5 }], unshaken: ['Unshaken', { morale: 4 }], nightwatch: ['Night Watch', { guard: .08 }], muster: ['Village Muster', { men: 3 }], campcook: ['Camp Cook', { food: 2 }] },
    archer: { sureeye: ['Sure Eye', { bow: .2 }], farscout: ['Far Scout', { eye: 1 }], fletcher: ['Master Fletcher', { gear: .06 }], teacher: ['Patient Teacher', { learn: .03 }], huntsman: ['Huntsman', { food: 3 }], foresteyes: ['Forest Eyes', { guard: .1 }] },
    maa: { swordbrother: ['Sword Brother', { sword: .15 }], sergeant: ['Hard Sergeant', { learn: .04 }], surgeon: ['Field Surgeon', { heal: 1 }], quartermaster: ['Quartermaster', { gear: .1 }], barracks: ['Barrack Master', { cap: 3 }], warcry: ['War Cry', { morale: 5 }] },
    knight: { charge: ['Thundering Charge', { horse: .2 }], castellan: ['Castellan', { def: 8 }], courtly: ['Courtly Manners', { stand: 2 }], bargainer: ['Hard Bargainer', { ransom: .2 }], banner: ['Banner Bearer', { men: 5 }], yardmaster: ['Master of the Yard', { learn: .05 }] },
  };
  const KNACK = Object.assign({}, ...Object.values(KNACKS));
  const knackId = m => { if (Object.hasOwn(KNACK, m.knack)) return m.knack; const L = Object.keys(KNACKS[m.kind]); return L[(m.id * 7 + m.born) % L.length]; }; // men from older saves always get the same one
  const knack = m => { if (m.pat) return null; const [name, fx] = KNACK[knackId(m)]; return { name, fx, on: tier(m) === 2 }; };
  const atWork = s => new Set((s.ret?.men || []).filter(m => !m.pat && !m.hurt && tier(m) === 2).map(knackId)); // two men with the same passive count once
  const knackFx = (s, k) => { let n = 0; for (const id of atWork(s)) n += KNACK[id][1][k] || 0; return n; };
  const newKnack = (s, kind) => { const had = [...s.ret.men, ...(s.ret.pool || [])].map(knackId), L = Object.keys(KNACKS[kind]), left = L.filter(k => !had.includes(k)); return pick(s, left.length ? left : L); };

  function make(s, kind, o = {}) {
    const k = { spear: [1, 4, 1, 0, 0], archer: [2, 4, 1, 0, 0], maa: [3, 4, 2, 1, 0], knight: [5, 4, 2, 2, 1] }[kind];
    return Names.enlist(s, { id: s.ret.uid = (s.ret.uid || 0) + 1, name: D.hname(s, 'm', chance(s, .5) ? 'english' : 'norman'), kind, skill: G.shade(s, k[0] + Math.floor(rnd(s) * k[1])), weapon: k[2], armour: k[3], horse: k[4], loyal: 50 + Math.floor(rnd(s) * 20), hurt: 0, kills: 0, arm: kind === 'maa' ? pick(s, ['sword', 'axe', 'mace']) : kind === 'archer' ? (G.year(s) > 1130 && chance(s, .3) ? 'crossbow' : 'bow') : kind === 'knight' ? 'lance' : 'spear', born: G.year(s) - 18 - Math.floor(rnd(s) * 16), trait: pick(s, TRAITS), fee: 0, knack: newKnack(s, kind), ...o });
  }
  const price = m => Math.round(KINDS[m.kind].hire * (.75 + m.skill * .07) * (tier(m) === 2 ? 1.5 : 1));
  function setup(s) {
    s.fight = null; s.gear = { weapon: 1, armour: 1, arm: 'sword' }; Gear.setup(s); s.dared = -9;
    s.ret = { men: [], pool: [], captain: '', drill: 'light', keep: false, levy: 0, uid: 0 };
    const m = make(s, 'spear', s.turn < 8 ? { name: s.origin === 'english' ? 'Ordgar' : 'Tancred', skill: 5, loyal: 80, trait: 'grim', born: G.year(s) - 38, armour: 1 } : {});
    s.ret.men.push(m); s.ret.captain = 'm' + m.id; refill(s);
  }
  function gifted(s, m) { const x = rnd(s); if (x < .04) m.skill = Math.max(m.skill, G.shade(s, STORIED + Math.floor(rnd(s) * 2))); else if (x < .18) m.skill = Math.max(m.skill, G.shade(s, RARE + Math.floor(rnd(s) * 3))); return m; } // now and then somebody much better comes looking for work
  const comers = s => 3 + (s.standing > 55 ? 1 : 0), SEEK = 60; // how many come at a time, and what it costs to send for more
  function callUp(s, n) { while (n-- > 0) s.ret.pool.push(gifted(s, make(s, pick(s, s.standing > 40 || s.rank ? ['spear', 'spear', 'archer', 'archer', 'maa', 'maa', ...(s.rank || s.standing > 60 ? ['knight'] : [])] : ['spear', 'spear', 'archer', 'maa'])))); }
  function refill(s) { s.ret.pool = []; callUp(s, comers(s)); }
  function seek(s) { if (s.actions < 1) return 'You have no time left this season.'; if (s.silver < SEEK) return `${G.missing(s, { silver: SEEK })}.`; const n = comers(s); s.actions--; add(s, 'silver', -SEEK); callUp(s, n); const b = s.ret.pool.slice(-n).sort((a, c) => c.skill - a.skill)[0]; return `${n} more men come to your gate. The best of them is ${b.name}, skill ${b.skill}.`; }

  function hire(s, id) { const m = s.ret.pool.find(x => x.id === +id); if (!m) return 'He has already gone.'; if (s.ret.men.length >= cap(s)) return `Your hall has room for ${cap(s)}. A better hall or a higher rank makes room for more.`; const n = price(m); if (s.silver < n) return `He wants ${G.coin(n)}. ${G.missing(s, { silver: n })}.`; add(s, 'silver', -n); s.ret.pool = s.ret.pool.filter(x => x !== m); s.ret.men.push(m); if (tier(m) === 2) m.known = 1; if (!lead(s)) s.ret.captain = 'm' + m.id; groom(s); return null; }
  function join(s, kind, o) { const m = make(s, kind, o); s.ret.men.push(m); if (!lead(s)) s.ret.captain = 'm' + m.id; groom(s); return m; }
  function gone(s, m, horseToo) { Gear.drop(s, m); const nag = plain(s, m); if (nag) { nag.who = ''; if (horseToo) s.stable = s.stable.filter(h => h !== nag); } s.ret.men = s.ret.men.filter(x => x !== m); for (const l of s.lands) if (l.fee === m.id) l.fee = 0; if (s.ret.captain === 'm' + m.id) { const b = s.ret.men.slice().sort((a, c) => c.skill - a.skill)[0]; s.ret.captain = b ? 'm' + b.id : ''; } }
  function dismiss(s, id) { const m = man(s, id); if (!m) return ''; gone(s, m); for (const x of s.ret.men) x.loyal = cap100(x.loyal - 3); return `${m.name} hands back the key, and takes his spoon.`; }
  // ---- horses: whoever has a horse assigned under Gear is cavalry, and nobody else is ----
  // Ordinary horses live in s.stable: g is 1 (riding horse) or 2 (war horse), who is '' or 'm12'. Named ones are special gear. m.horse only repeats what the man rides; a named horse counts as a war horse
  const STEEDS = ['Morel', 'Sorel', 'Ferrand', 'Blanchard', 'Favel', 'Grisel', 'Liard', 'Bayard', 'Brunel', 'Dunn', 'Hazel', 'Merlin', 'Pepper', 'Barley', 'Dapple', 'Burnet', 'Sparrow', 'Moth', 'Thistle', 'Rook', 'Fallow', 'Rowan', 'Smoke', 'Cobble', 'Walnut', 'Juniper', 'Saffron', 'Button', 'Cinder', 'Fern'];
  const named = (s, m) => Gear.held(s, 'm' + m.id).find(i => i.slot === 'horse'), plain = (s, m) => (s.stable || []).find(h => h.who === 'm' + m.id), steed = (s, m) => named(s, m) || plain(s, m);
  const foal = (s, g, who = '') => { s.stable ??= []; const n = s.steedId = (s.steedId || 0) + 1, used = s.stable.map(h => h.name), h = { id: n, name: STEEDS.map((_, i) => STEEDS[(i + n * 7) % STEEDS.length]).find(x => !used.includes(x)) || STEEDS[n % STEEDS.length], g, who }; s.stable.push(h); return h; };
  function groom(s) { // put every man on the horse that is assigned to him. A man who has just come, or who is from an older save, brings his own
    s.stable ??= []; for (const h of s.stable) if (h.who && !man(s, h.who.slice(1))) h.who = '';
    for (const m of s.ret.men) { const own = named(s, m); if (!m.rode) { m.rode = 1; if (m.horse && !plain(s, m)) foal(s, m.horse, !own && (m.kind === 'maa' || m.kind === 'knight') ? 'm' + m.id : ''); } const h = plain(s, m); if (own && h) h.who = ''; m.horse = own ? 2 : h ? h.g : 0; }
  }
  function ride(s, id, what) { // what: '' for on foot, 's3' for a horse in the stable, 'v12' for a named one
    const m = man(s, id); if (!m) return 'He has gone.'; const h = what[0] === 's' && s.stable.find(x => x.id === +what.slice(1)), v = what[0] === 'v' && Gear.all(s).find(x => x.id === +what.slice(1) && x.slot === 'horse'); if (what && !h && !v) return 'It is not there.';
    const a = plain(s, m), b = named(s, m); if (a) a.who = ''; if (b) b.who = ''; if (h) h.who = 'm' + m.id; if (v) return Gear.give(s, v.id, 'm' + m.id) || `${m.name} now rides ${v.name}, and fights as cavalry.`; groom(s); return h ? `${m.name} now rides ${h.name}, and fights as cavalry.` : `${m.name} now fights on foot.`;
  }
  const steedPrice = h => Math.round(HCOST[h.g] * .4); // under the least that it can cost to buy one
  function sellSteed(s, id) { const h = (s.stable || []).find(x => x.id === +id); if (!h || h.who) return 'Somebody is riding it.'; s.stable = s.stable.filter(x => x !== h); add(s, 'silver', steedPrice(h)); return `${h.name} is sold for ${G.coin(steedPrice(h))}.`; }
  const stepCost = (s, m, g) => { const C = GEAR[g], n = m[g] + 1; return n < C.length ? Math.ceil((C[n] - C[m[g]] * .5) * (s.built.smithy ? .85 : 1) * (1 - Math.min(.5, Keep.fx(s, 'gear')))) : 0; };
  function equip(s, id, g) { const m = id === 'me' ? s.gear : man(s, id); if (!m || !GEAR[g] || g === 'horse' && id === 'me') return 'Not possible.'; const n = stepCost(s, m, g); if (!n) return 'There is nothing better to be had.'; if (s.silver < n) return `${G.missing(s, { silver: n })}.`; add(s, 'silver', -n); if (g === 'horse') { const h = plain(s, m); if (h) h.g = 2; else foal(s, 1, 'm' + m.id); groom(s); } else m[g]++; if (m.loyal !== undefined) m.loyal = cap100(m.loyal + 5); return null; }
  function equipAll(s, g) { let n = 0; const all = s.ret.men.filter(m => g !== 'horse' || m.kind === 'maa' || m.kind === 'knight'); if (!all.length) return g === 'horse' ? 'You have no men-at-arms or knights. Spearmen and archers get a horse one at a time, below.' : 'You have no soldiers.';
    if (g === 'horse') for (const m of all.slice().sort((a, b) => b.skill - a.skill)) { const h = !m.horse && s.stable.filter(x => !x.who).sort((a, b) => b.g - a.g)[0]; if (h) { h.who = 'm' + m.id; groom(s); n++; } }
    for (const m of all.slice().sort((a, b) => a[g] - b[g])) { const low = Math.min(...all.map(x => x[g])); if (m[g] > low) break; const c = stepCost(s, m, g); if (!c || s.silver < c) continue; equip(s, m.id, g); n++; } return n ? `${n} ${n === 1 ? 'man is' : 'men are'} better equipped.` : 'You cannot afford the next step for anyone.'; }
  function levyUp(s) { const l = LEVY[s.ret.levy + 1]; if (!l) return 'They are as well armed as farmers can be.'; const n = l.cost(s); if (s.silver < n) return `${G.missing(s, { silver: n })}.`; add(s, 'silver', -n); s.ret.levy++; return null; }
  function spar(s) { if (s.actions < 1 || !s.ret.men.length) return null; s.actions--; const ms = ready(s).sort(() => rnd(s) - .5).slice(0, 4); for (const m of ms) { m.skill = G.learn(m.skill); m.loyal = cap100(m.loyal + 8); } let t = ''; if (s.arms < 10 && chance(s, .45)) { const h = D.head(s); h.arms = G.learn(h.arms); s.arms = h.arms; t = ' You are a little better yourself.'; } return ms.length ? `You train in the yard with ${ms.map(m => m.name).join(', ')} until nobody can lift an arm.${t}` : 'They are all in bed with bandages on.'; }
  function feast(s) { const n = 2 * s.ret.men.length; if (!n) return 'You have no soldiers.'; if (s.silver < n) return `${G.missing(s, { silver: n })}.`; if (s.ret.fed === s.turn) return 'They have not recovered from the last one.'; s.ret.fed = s.turn; add(s, 'silver', -n); for (const m of s.ret.men) m.loyal = cap100(m.loyal + 12); return 'By midnight they are singing about you. It is not entirely respectful, but it is affectionate.'; }
  function dub(s, id) { const m = man(s, id); if (!m || m.kind !== 'maa') return 'Only a man-at-arms can be knighted.'; if (m.skill < 6 || m.armour < 2 || !m.horse) return 'He needs skill 6, a mail shirt and a horse first.'; if (s.silver < 40) return `${G.missing(s, { silver: 40 })} for the ceremony.`; add(s, 'silver', -40); m.kind = 'knight'; m.loyal = cap100(m.loyal + 30); stat(s, 'standing', 3); s.log.push({ t: s.turn, text: `${m.name} was knighted at ${s.manor}.` }); return null; }
  function enfeoff(s, id, lid) { const m = man(s, id), l = Fief.land(s, lid); if (!m || !l || l.fee || m.fee || m.kind !== 'knight') return 'Only a landless knight can be given land, and only land that nobody holds.'; l.fee = m.id; m.fee = l.id; m.loyal = cap100(m.loyal + 35); s.log.push({ t: s.turn, text: `${m.name} was given ${l.name} to hold as a knight’s fee.`, big: 1 }); return null; }

  // called from the engine as each season closes
  function season(s, say) {
    mendAll(s, say); const R = s.ret, n = pay(s); if (!R.men.length) { refill(s); return; }
    for (const m of R.men) if (m.fee && !Fief.land(s, m.fee)) m.fee = 0;
    add(s, 'silver', -n); if (n) say(`Your ${R.men.length === 1 ? 'soldier was' : R.men.length + ' soldiers were'} paid ${G.coin(n)}.`);
    const unpaid = s.silver < 0; if (unpaid && n) say(`You were ${G.coin(-s.silver)} short when the soldiers were paid.`, 'bad');
    const d = DRILL[R.drill], left = [], better = [];
    for (const m of R.men.slice()) {
      if (m.hurt && (m.hurt = Math.max(0, m.hurt - 1 - Keep.fx(s, 'heal'))) === 0) say(`${m.name} is on his feet again.`, 'good');
      m.loyal = cap100(m.loyal + (unpaid && !m.fee && !m.pat ? -14 : (60 - m.loyal) * .08 + d.love));
      if (!m.hurt && chance(s, (d.up + (d.up ? Keep.fx(s, 'learn') : 0)) * (m.skill < G.MASTER ? 1 - m.skill / 11 : 1))) { m.skill = G.learn(m.skill); better.push(m.name); }
      const a = G.year(s) - m.born;
      if (m.loyal < 20 && chance(s, .35)) { left.push(`${m.name} left in the night, with your ${plain(s, m) ? 'horse' : 'boots'}.`); gone(s, m, 1); }
      else if (!m.pat && G.season(s) === 3 && (a > 50 && chance(s, .13) || chance(s, .008))) { const nag = plain(s, m); gone(s, m); if (R.keep && s.silver > price(m) + 60) { const y = make(s, m.kind, { arm: m.arm, weapon: m.weapon, armour: m.armour, horse: 0, rode: 1 }); add(s, 'silver', -price(y)); R.men.push(y); if (nag) nag.who = 'm' + y.id; groom(s); if (!R.captain) R.captain = 'm' + y.id; left.push(`${m.name} has hung up his sword. ${y.name} takes his place.`); } else left.push(`${m.name} has grown too old for it, and hung up his sword.`); }
    }
    if (better.length) say(`${better.slice(0, 3).join(', ')}${better.length > 3 ? ` and ${better.length - 3} more` : ''} improved at drill.`, 'good');
    for (const m of R.men) if (tier(m) === 2 && !m.known) { m.known = 1; const k = knack(m); say(`${m.name} is now a Storied soldier. ${k.name}: ${Keep.fxWords(k)}.`, 'good'); }
    left.forEach(t => say(t, 'bad')); refill(s); groom(s);
  }

  // ================= DUELS =================
  // The rules of single combat are in duel.js. This part decides who fights whom, and what happens afterwards.
  const hashOf = p => ((p.id || 1) * 7919 + (p.born || 0)) % 97, HABITS = Duel.HABITS;
  const foeArms = (s, p) => clamp(3 + hashOf(p) % 5 + (hashOf(p) % 5 === 4 ? (hashOf(p) >> 3) % 10 / 10 : 0) - (G.year(s) - p.born > 52 ? 2 : 0), 2, 8);
  const habitOf = p => Object.keys(HABITS)[hashOf(p) % 5];
  const youIn = (s, p) => { const me = p.id === s.head; return { ...Duel.fighter({ name: p.name, sex: p.sex, id: p.id, arms: p.arms, type: me ? Gear.typeOf({ arm: s.gear.arm }) : 'sword', tier: me ? s.gear.weapon : 1, armour: me ? s.gear.armour : 1, fx: me ? Gear.fx(s, 'me') : {} }), you: 1, ...(me && Gear.passFx(s, 'sore') ? { numb: 1 } : {}) }; }, sore = (p, y) => { y.w = y.numb ? 0 : Math.min(y.max - 1, Math.round(y.max * (p.wnd || 0))); return y; }; // an old wound comes into the next fight
  const manIn = (s, m) => Duel.fighter({ name: m.name, id: 500 + m.id, arms: m.skill, type: { lance: 'sword', bow: 'axe', crossbow: 'axe' }[Gear.typeOf(m)] || Gear.typeOf(m), tier: m.weapon, armour: m.armour, fx: Gear.fx(s, 'm' + m.id) });

  // o: foe {name, arms, habit, sex}, who (person fighting for you), then [handler, ...args], death (to the death), mercy, champ (champions allowed), place
  function duel(s, o) {
    const p = o.who || D.head(s), f = o.foe, n = Math.round(f.arms * 10) / 10, rich = clamp(Math.round((n - 2.5) / 2.4), 0, 3);
    s.fight = { v: 2, kind: 'duel', stage: 'ready', who: p.id, d: 3, you: sore(p, youIn(s, p)), foe: { ...Duel.fighter({ name: f.name, sex: f.sex, id: f.id || 900 + Math.floor(rnd(s) * 90), arms: n, type: f.type || pick(s, ['sword', 'sword', 'axe', 'mace', 'spear']), tier: f.tier ?? clamp(rich + (chance(s, .3) ? 1 : 0), 0, 3), armour: f.armour ?? clamp(rich - (chance(s, .3) ? 1 : 0), 0, 3) }), habit: f.habit || pick(s, Object.keys(HABITS)) }, champ: 0, round: 0, lines: [], then: o.then, death: !!o.death, mercy: !!o.mercy, champOk: o.champ !== false, taunted: 0, place: o.place || 'a trodden field', lethal: o.lethal || 0, stake: o.stake || '' };
  }
  function arm(s, t) { const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'ready' || !Gear.CAN.me.includes(t)) return; s.gear.arm = t; if (f.who === s.head) f.you.type = t; }
  function begin(s, champ) { const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'ready') return; const m = champ && f.champOk && man(s, champ); if (m && !m.hurt) { f.champ = m.id; f.you = manIn(s, m); } else if (f.who === s.head) { const y = f.you, o = f.foe, x = y.pass = Gear.duelFx(s); y.w0 = y.w; y.legs = x.legs || 0; o.w = Math.min(o.max - 1, o.w + (x.first || 0)); if (x.bare) o.guard = 0; if (x.trip) o.bal = 1; if (x.sun) { y.adv = 1; y.guard = 3; } } f.stage = 'fight'; }
  const told = (f, t) => { f.lines.unshift(t); f.lines.length = Math.min(f.lines.length, 6); };
  function strike(s, k) { // your move, and then theirs
    const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'fight' || !Duel.MOVES[k]) return null; const y = f.you, o = f.foe; if (Duel.no(f, y, o, k)) return null;
    f.round++; told(f, Duel.play(s, f, y, o, k)); if (o.w >= o.max) { if (f.mercy) { f.stage = 'mercy'; return null; } return end(s, { win: true, kill: f.death }); }
    told(f, Duel.play(s, f, o, y, Duel.choose(s, f, o, y, o.habit))); if (s.easy?.life && !f.champ) y.w = 0; if (y.saved) { delete y.saved; told(f, 'That should have been the end of you. You still have 1 life, and nobody is more surprised than you are.'); } if (y.w >= y.max) return end(s, { win: false, slain: f.death || chance(s, .1) });
    return f.round >= 45 ? end(s, { draw: true }) : null;
  }
  function taunt(s) { const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'fight' || f.taunted) return null; f.taunted = 1; const w = f.champ ? 4 : D.kin(s, f.who)?.wits || 3; if (chance(s, f.you.pass?.scorn ? 1 : .35 + w * .06)) { f.foe.habit = 'brute'; f.foe.guard = 0; told(f, `Something is said about a goat. ${f.foe.name} goes red, drops the shield, and stops thinking.`); } else { f.you.sta = Math.max(0, f.you.sta - 2); told(f, `It was a good joke, but it took breath. ${f.foe.name} does not even blink.`); } return null; }
  function terms(s) { const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'fight' || f.death || f.asked === f.round) return null; f.asked = f.round; if (chance(s, .1 + (f.foe.w / f.foe.max - f.you.w / f.you.max) * .8 + f.round * .02)) return end(s, { draw: true }); told(f, `You offer to call it even. ${f.foe.name} laughs, not very steadily.`); return null; }
  function yieldNow(s) { const f = s.fight; if (!f || f.kind !== 'duel' || f.stage !== 'fight') return null; return end(s, { win: false, yield: true, slain: f.death && chance(s, .55) }); }
  const mercy = (s, k) => s.fight?.stage === 'mercy' ? end(s, { win: true, kill: k === 'kill', ransom: k === 'ransom' }) : null;

  // ================= BATTLES =================
  // The battlefield itself is in field.js. This part turns your men, their gear and your villagers into units, and counts the cost afterwards.
  const GROUND = Field.GROUND, STYLES = Field.STYLES;
  const nature = (s, m) => KINDS[m.kind].base + m.skill * .17;
  const stats = (s, m) => { const x = Gear.fx(s, 'm' + m.id), c = nature(s, m) + armoury(s, m) * .5; return { att: 1.02 * (c + m.weapon * .6 + armoury(s, m) * .5) + (x.att || 0), core: c * .93 + (x.def || 0), arm: m.armour * .7, shock: m.horse ? .3 + m.horse * .2 + Gear.TYPES[Gear.typeOf(m)].shock * .5 + (x.shock || 0) : 0, shoot: m.kind === 'archer' && !m.horse ? c + m.weapon * .6 + (x.shoot || 0) : 0, mor: x.mor || 0 }; };
  function company(s, f, ms, kind, name) { // a unit made of soldiers: its attributes are the average of theirs
    if (!ms.length) return; const st = ms.map(m => stats(s, m)), av = k => st.reduce((n, x) => n + x[k], 0) / ms.length, c = {}; for (const m of ms) { let t = Gear.typeOf(m); if (kind === 'foot' && t === 'lance') t = 'sword'; c[t] = (c[t] || 0) + 1; } const type = Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    f.units.push(Field.unit(f, { side: 0, kind, name, type, n: ms.length, att: av('att'), core: av('core'), arm: av('arm'), shock: kind === 'horse' ? av('shock') : 0, shoot: av('shoot'), heavy: ms.reduce((n, m) => n + m.armour, 0) / ms.length, mor: f.mor + 6 + (ms.reduce((n, m) => n + m.loyal, 0) / ms.length - 50) * .12 + Math.min(12, st.reduce((n, x) => n + x.mor, 0)), men: ms.map(m => m.id) }));
  }
  function crowd(f, kind, name, type, w, q, mor, x) { if (w < .6) return; f.units.push(Field.unit(f, { side: 0, kind, name, type, n: Math.max(1, w / q), att: q * 1.02, core: q * .8, arm: q * .3, shoot: kind === 'bow' ? q : 0, shock: kind === 'horse' ? .5 : 0, heavy: kind === 'horse' ? 1.5 : .5, mor, ...x })); }
  function muster(s) { // set out your side afresh
    groom(s);
    const f = s.fight, R = ready(s), horse = R.filter(m => m.horse), c = lead(s); f.units = f.units.filter(u => u.side); f.mor = 52 + (c ? c.skill * .9 : 0) + (s.loyalty - 50) * .1 + f.boost + Keep.fx(s, 'morale') * .8;
    company(s, f, R.filter(m => m.kind === 'spear' && !m.horse), 'foot', 'Spearmen'); company(s, f, R.filter(m => (m.kind === 'maa' || m.kind === 'knight') && !m.horse), 'foot', 'Men-at-arms'); company(s, f, R.filter(m => m.kind === 'archer' && !m.horse), 'bow', 'Archers'); const heavy = horse.filter(m => m.kind === 'maa' || m.kind === 'knight'), light = horse.filter(m => !heavy.includes(m)); company(s, f, heavy, 'horse', heavy.some(m => m.kind === 'knight') ? 'Knights' : 'Horsemen'); company(s, f, light, 'horse', light.some(m => m.kind === 'archer') ? 'Mounted men' : 'Mounted spearmen');
    const lev = f.alone ? 0 : levies(s), q = levyQ(s), split = (w, big) => w / q > big * 4 ? 3 : w / q > big ? 2 : 1, foot = lev < 8 ? lev : lev * .76, k = split(foot, 14), L = f.mor - 6 + s.ret.levy * 3; for (let i = 0; i < k; i++) crowd(f, 'foot', k > 1 ? `${['First', 'Second', 'Third'][i]} villagers` : 'Villagers', 'spear', foot / k, q, L); if (lev >= 8) crowd(f, 'bow', 'Village bowmen', 'bow', lev * .24, q, L);
    const e = f.extra; if (e) { crowd(f, 'foot', 'Friends’ infantry', 'spear', e * (e > 9 ? .6 : 1), 1.15, f.mor); if (e > 9) { crowd(f, 'horse', 'Friends’ cavalry', 'lance', e * .2, 1.4, f.mor); crowd(f, 'bow', 'Friends’ archers', 'bow', e * .2, 1.1, f.mor); } }
    if (!Field.side(f, 0).some(u => u.kind === 'foot')) crowd(f, 'foot', 'Household', 'axe', 1.5, .9, f.mor);
    Field.place(f, 0); f.stand = f.stand === 0 ? 0 : (Field.side(f, 0).filter(u => u.kind !== 'bow').sort((a, b) => Field.worth(b) - Field.worth(a))[0] || Field.side(f, 0)[0]).id;
  }
  // what your side would be worth in the field today, in ordinary men
  function inField(s) { const f = s.fight; s.fight = { units: [], uid: 0, boost: 0, extra: 0, alone: false, stand: D.adult(s, D.head(s)) ? 1 : 0 }; try { muster(s); lift(s, s.fight); return Field.side(s.fight, 0).reduce((n, u) => n + Field.worth(u), 0); } finally { s.fight = f; } }
  // o: foe name, n enemy men, q their quality, then [handler, ...args], ground, style, extra (friends' men), alone (retinue only), title, afoot (they came by ship, without horses), fate (a fixed chance that you are killed if you lose or withdraw, half of it in a draw), cause (of that death)
  function battle(s, o) {
    const f = s.fight = { v: 2, kind: 'battle', stage: 'deploy', foe: o.foe, n: Math.max(4, Math.round(o.n)), q: o.q || 1.1, then: o.then, ground: o.ground || pick(s, Object.keys(GROUND)), pickGround: !!o.pickGround, style: o.style || pick(s, Object.keys(STYLES)), extra: Math.round(o.extra || 0), alone: !!o.alone, stand: D.adult(s, D.head(s)) ? 1 : 0, turn: 0, units: [], uid: 0, mor: 52, start: [1, 1], shots: [], lines: [], boost: o.boost || 0, title: o.title || 'Battle', house: o.house || '', ...(o.afoot && { afoot: 1 }), ...(o.fate && { fate: o.fate, cause: o.cause || 'in battle' }) };
    Field.enemy(s, f, f.n, f.q, f.style); if (o.mine) { f.mor = o.mine.mor; for (const u of o.mine.units) f.units.push({ ...u, order: { ...u.order }, id: ++f.uid }); f.stand = o.mine.stand < 0 ? 0 : f.units[f.units.length - o.mine.units.length + o.mine.stand].id; } else muster(s);
  }
  const levies = s => Math.max(0, D.men(s) - Math.round(strength(s)));
  function forces(s) { const f = s.fight, lev = f.alone ? 0 : levies(s); return { men: ready(s).length, levy: lev, extra: f.extra, total: Math.round(strength(s) + lev + f.extra) }; }
  const mineIn = (f, id) => f.units.find(u => u.id === +id && !u.side);
  function set(s, k, v, x, y) { // before the battle: choose the ground, place units, get off horses, divide a unit, choose where you stand
    const f = s.fight; if (!f || f.kind !== 'battle' || f.stage !== 'deploy') return null; const u = mineIn(f, v);
    if (k === 'ground' && f.pickGround && GROUND[v]) f.ground = v; if (k === 'stand') f.stand = u ? u.id : 0; if (k === 'reset') muster(s);
    if (k === 'put' && u && x >= 0 && x < 3 && y >= 0 && y < Field.H) { const w = Field.who(f, x, y); if (w) { w.x = u.x; w.y = u.y; } u.x = x; u.y = y; }
    if (k === 'dismount' && u?.kind === 'horse') { Object.assign(u, { kind: 'foot', type: u.type === 'lance' ? 'sword' : u.type, shock: 0, name: `${u.name}, on foot` }); }
    if (k === 'split' && u && u.n >= 2 && Field.side(f, 0).length < 15) { const a = u.men.filter((_, i) => i % 2), sq = [...Array(15).keys()].map(i => [i % 3, Math.floor(i / 3)]).filter(([a, b]) => !Field.who(f, a, b)).sort((a, b) => Field.far({ x: a[0], y: a[1] }, u) - Field.far({ x: b[0], y: b[1] }, u))[0], part = u.men.length ? a.length / u.men.length : .5; f.units.push({ ...u, order: { ...u.order }, id: ++f.uid, name: `Other ${u.name.toLowerCase().replace(/^other /, '')}`, n: u.n * part, n0: u.n * part, men: a, x: sq[0], y: sq[1] }); u.n *= 1 - part; u.n0 = u.n; u.men = u.men.filter((_, i) => !(i % 2)); }
    return null;
  }
  const sees = s => Keep.fx(s, 'eye') > 0 || (lead(s)?.skill || 0) > 5; // can you tell what they are about to do?
  function lift(s, f) { // you make the unit that you stand with braver, and your own special gear helps it
    const u = mineIn(f, f.stand); if (!u) return null; const x = Gear.fx(s, 'me'); u.mor += 9 + (x.mor || 0) + Gear.passFx(s, 'hold'); u.n += 1; u.n0 = u.n; u.att += (x.att || 0) * .5 + s.gear.weapon * .05; u.core += (x.def || 0) * .5; if (u.kind === 'horse') u.shock += (x.shock || 0) * .5; if (u.kind === 'bow') u.shoot += (x.shoot || 0) * .5; return u;
  }
  function form(s) { // the battle begins
    const f = s.fight; if (!f || f.kind !== 'battle' || f.stage !== 'deploy') return; if (lift(s, f)) for (const v of Field.side(f, 1)) v.mor = Math.max(10, v.mor - Gear.passFx(s, 'fear')); else for (const v of Field.side(f, 0)) v.mor -= 4;
    f.stage = 'fight'; Field.open(f); for (const v of Field.side(f, 0)) if (v.kind === 'foot') v.order = { k: 'hold' }; Field.think(s, f, 1, f.style);
  }
  function orders(s, id, k, x, y) { const f = s.fight; if (f?.kind === 'battle' && f.stage === 'fight') Field.order(f, id, k, x, y); return null; }
  function turn(s) { const f = s.fight; if (!f || f.kind !== 'battle' || f.stage !== 'fight') return null; const r = Field.turn(s, f); if (r) return finish(s, r); Field.think(s, f, 1, f.style); return null; }
  // how often the captain would win this battle, in %: it is fought N times out of sight, and nothing in the game changes
  function odds(s, o, N) {
    const was = s.fight, luck = s.rng; let won = 0, mine;
    try { battle(s, o); { const f = s.fight, units = f.units.filter(u => !u.side); mine = { mor: f.mor, units, stand: units.findIndex(u => u.id === f.stand) }; } for (let i = 0; i < N; i++) { s.rng = Math.imul(i + 1, 2654435761) >>> 0; rnd(s); battle(s, { ...o, mine, n: Math.max(5, Math.round(o.n * (.88 + rnd(s) * .24))) }); form(s); let r = null; for (let g = 0; g < 120 && !r; g++) { Field.think(s, s.fight, 0, 'steady'); r = Field.turn(s, s.fight); if (!r) Field.think(s, s.fight, 1, s.fight.style); } if (r === 'win') won++; } } finally { s.fight = was; s.rng = luck; }
    return Math.round(won / N * 100);
  }
  const retreat = s => s.fight?.kind === 'battle' && s.fight.stage === 'fight' ? finish(s, 'retreat') : null;
  function finish(s, how) {
    const f = s.fight, win = how === 'win', game = f.then[0] === 'practice', dead = [], hurt = [], mine = f.units.filter(u => !u.side), loss = u => clamp(1 - u.n / u.n0 + (u.broke && !win ? .12 : 0), 0, .95), all = mine.reduce((n, u) => n + u.n0, 0) || 1, avg = mine.reduce((n, u) => n + loss(u) * u.n0, 0) / all; let you = '';
    if (!game) for (const u of mine) for (const id of u.men) { const m = man(s, id); if (!m) continue; const c = loss(u), p = c * (win ? .22 : .32) * (1 - m.armour * .15) * (1.25 - m.skill * .05); if (chance(s, p)) { dead.push(m.name); gone(s, m, chance(s, .5)); } else { if (chance(s, c * .45)) { m.hurt = 1 + Math.floor(rnd(s) * 3); hurt.push(m.name); } if (chance(s, .4)) m.skill = cl10(m.skill + 1); if (chance(s, .3)) m.kills++; m.loyal = cap100(m.loyal + (win ? 7 : -5)); } }
    let farm = 0; if (!game && !f.alone && s.lands.length) for (const l of s.lands) { const x = Math.round(l.folk / 3 * avg * (win ? .25 : .4) * rnd(s) * 1.4); l.folk = Math.max(2, l.folk - x); if (x) { l.happy = cap100(l.happy - 3); farm += x; } }
    // Arms decides whether you live: at 0 the danger is half as much again, at 10 it is less than half
    const w = mineIn(f, f.stand), r = { win, draw: how === 'draw', retreat: how === 'retreat', slain: false, avg, foeN: f.n }; if (w) { const p = (w.broke ? .22 : loss(w) * .1) * (how === 'retreat' ? Gear.passFx(s, 'away') ? 0 : .5 : 1) * [1.1, 1, .75, .55][s.gear.armour] * (1.5 - s.arms * .11) * (1 - Math.min(.4, (Gear.fx(s, 'me').prot || 0) * .15 + (Gear.fx(s, 'me').life || 0) * .06)) * (1 + (D.head(s).wnd || 0) * .5) * (1 - Math.min(.75, Gear.passFx(s, 'spare'))); if (!game) { r.lost = (D.head(s).wnd || 0) + clamp(loss(w) * (.4 + rnd(s)) * [1.1, 1, .8, .65][s.gear.armour], 0, .85); } if (!game && !f.fate && chance(s, p)) { if (!win && chance(s, Gear.passFx(s, 'noble') || .45)) { const n = Math.min(Math.max(0, s.silver), 60 + s.estates * 18 + s.rank * 30); add(s, 'silver', -n); r.lost = Math.max(r.lost, .6); you = ` You are pulled down and taken. It costs ${G.coin(n)} to get you home.`; } else r.slain = true; } } else if (!win) stat(s, 'standing', -2);
    if (f.fate && !win && chance(s, how === 'draw' ? f.fate / 2 : f.fate)) r.slain = true;
    const loot = win && !game ? Math.round(f.n * 1.5 * (1 + Gear.passFx(s, 'loot'))) : 0; if (loot) add(s, 'silver', loot); if (!game) stat(s, 'standing', win ? 3 : how === 'draw' ? 0 : -3);
    if (loot && f.n >= 6 && chance(s, clamp(.22 + f.n / 260, 0, .8))) you += ` On the field you find something that is not ordinary. ${Gear.say(f.n > 24 && chance(s, .55) ? Gear.find(s, 'Taken in battle') : Gear.trophy(s, f.foe, 4 + Math.min(6, f.n / 12)))}`;
    const list = a => a.length > 3 ? `${a.slice(0, 3).join(', ')} and ${a.length - 3} more` : a.join(' and ');
    r.text = `${{ win: f.turn < 6 ? 'They break early, and after that it is only running.' : 'It takes most of the day, and then all at once it is over. The field is yours.', lose: 'Your line goes, first in one place and then everywhere.', draw: 'The light goes before either side does. Both armies light fires, and listen to each other.', retreat: 'The horns call them back. They come away in some sort of order, and leave the field.' }[how]}${dead.length ? ` ${list(dead)} ${dead.length > 1 ? 'are' : 'is'} dead.` : ''}${hurt.length ? ` ${list(hurt)} will need time to mend.` : ''}${farm ? ` ${farm} household${farm > 1 ? 's' : ''} in the villages lost somebody.` : ''}${loot ? ` You gather up ${G.coin(loot)} in arms and horses.` : ''}${you}`;
    return end(s, r);
  }

  // ================= WOUNDS THAT LAST =================
  // A person's wound is kept as the share of their life that is gone (wnd) and the share that comes back each season (mend).
  const HEAL = [[.25, 1], [.5, 2], [.75, 4], [1, 6]], DYING = 8; // share of life lost: seasons to heal. 1 or 0 life left takes two years
  const slow = (lost, hp) => hp <= 1 ? DYING : HEAL.find(([n]) => lost <= n + 1e-9)?.[1] || DYING;
  function harm(p, lost, hp = 9) { if (!p || p.dead) return; lost = clamp(lost, 0, 1); if (lost <= (p.wnd || 0) + .001) return; p.mend = Math.min(p.mend || 1, lost / slow(lost, hp)); p.wnd = lost; }
  const quick = (s, p) => s && p.id === s.head && Gear.passFx(s, 'mend') ? 2 : 1, left = (p, s) => p?.wnd ? Math.max(1, Math.ceil(p.wnd / p.mend / quick(s, p) - .001)) : 0; // seasons until healed
  const pctLife = p => Math.round((1 - (p?.wnd || 0)) * 100);
  function mendAll(s, say) { for (const p of D.living(s)) if (p.wnd) { p.wnd -= p.mend * quick(s, p); if (p.wnd <= .005) { delete p.wnd; delete p.mend; if (p.id === s.head) say('Your wounds have healed, and you have all your life back.', 'good'); } } }
  const tend = p => { if (p?.wnd) { p.wnd -= p.mend; if (p.wnd <= .005) { delete p.wnd; delete p.mend; } } }; // a season's healing at once

  // ================= HOW A FIGHT ENDS =================
  function end(s, r) {
    const f = s.fight, a = f.snap || G.snap(s), who = s.head; s.fight = null; r.champ = f.champ || 0; if (s.easy?.life && !f.champ) { r.slain = false; delete r.lost; if (f.kind === 'duel') f.you.w = 0; if (f.kind === 'joust' && f.last) f.last[3] = 0; } const hurtOne = !f.champ && f.then[0] !== 'practice' && D.kin(s, f.who || who), was = hurtOne?.wnd || 0;
    if (hurtOne) { if (f.kind === 'duel') harm(hurtOne, f.you.w / f.you.max, f.you.max - f.you.w); else if (f.kind === 'joust' && f.last?.[3]) harm(hurtOne, was + .25 + rnd(s) * .25); else if (r.lost !== undefined) harm(hurtOne, r.lost, r.hp); } let t = r.text || '', spared = '';
    if (r.slain && s.oneLife && !f.champ && f.kind !== 'melee' && !f.death && !f.lethal && !f.fate && who === s.head && chance(s, .5)) { r.slain = false; const h = D.head(s); h.arms = Math.max(0, h.arms - 1); s.arms = h.arms; spared = ' You are carried home on a door, and for a week nobody will tell you what they think. You live. Arms −1.'; } // one life, so a fight that was not to the death leaves some hope
    if (f.kind === 'duel') {
      const m = f.champ && man(s, f.champ), P = D.kin(s, f.who); t = f.lines[0] ? f.lines[0] + ' ' : '';
      if (m) { if (r.slain) { t += `${m.name} does not get up. `; gone(s, m); r.slain = false; } else { const lost = f.you.w / f.you.max; m.hurt = lost < .1 ? 0 : slow(lost, f.you.max - f.you.w); m.loyal = cap100(m.loyal + (r.win ? 12 : -4)); if (r.win) { m.kills++; m.skill = cl10(m.skill + 1); } } }
      else if (P && !P.dead && r.win && chance(s, .4)) { P.arms = cl10(P.arms + 1); }
      t += r.draw ? 'It is called a draw, and both sides claim it. ' : r.yield ? 'The sword goes down on the grass. ' : r.win ? `${f.foe.name} is beaten. ` : '';
    }
    if (f.kind === 'joust') {
      const m = f.champ && man(s, f.champ), P = D.kin(s, f.who); t = f.lines[0] ? f.lines[0].replace(/^Course \d+: /, '') + ' ' : '';
      if (m) { if (r.slain) { t += `${m.name} does not get up. `; gone(s, m); r.slain = false; } else { m.hurt = f.last?.[3] ? 2 : 0; m.loyal = cap100(m.loyal + (r.win ? 12 : -4)); if (r.win) m.skill = cl10(m.skill + 1); } } else if (P && !P.dead && r.win && chance(s, .4)) P.arms = cl10(P.arms + 1);
      t += r.yield ? 'The lance is handed back, and the crowd looks for somebody else to look at. ' : r.draw ? 'The marshals cannot separate you. ' : `${r.thrown || f.last?.[3] ? '' : `It ends ${String(f.score[0]).replace('-', '−')} point${Math.abs(f.score[0]) === 1 ? '' : 's'} to ${String(f.score[1]).replace('-', '−')}. `}${r.win ? `${f.foe.name.replace(/^./, c => c.toUpperCase())} is beaten. ` : ''}`;
    }
    Legacy.fought(s, f, r, who); const h = S.fights[f.then[0]], x = h ? G.as('Incidents and fights', () => h(s, r, ...f.then.slice(1))) : ''; if (f.then[0] !== 'practice') Life.tally(s, f.kind === 'joust' ? 'duel' : f.kind === 'melee' ? 'battle' : f.kind, r); t = `${t}${spared} ${x || ''}`.replace(/\s+/g, ' ').trim();
    if (r.slain && !s.over && s.head === who && !D.head(s).dead) { D.fall(s, f.kind === 'joust' ? `in a joust with ${f.foe.name}` : f.kind === 'duel' ? `in single combat with ${f.foe.name}` : f.cause || 'in battle'); t += ` ${!['battle', 'melee'].includes(f.kind) ? 'You are dead before the crowd has understood.' : 'You do not see the end of it. They find you by your boots.'}`; }
    if (hurtOne && !hurtOne.dead && (hurtOne.wnd || 0) > was) { const n = left(hurtOne, s), y = hurtOne.id === who; t += ` ${y ? 'You are' : hurtOne.name + ' is'} ${pctLife(hurtOne) < 1 ? 'barely alive.' : `wounded, with ${pctLife(hurtOne)}% of ${y ? 'your' : 'their'} life left.`} It will take ${n} season${n > 1 ? 's' : ''} to heal.`; }
    Fief.settle(s); s.queue = s.queue.filter(q => S.get(q, s)); if (!D.head(s).dead) D.sync(s); G.trim(s);
    const title = ['battle', 'melee'].includes(f.kind) ? f.title : `The ${f.kind} with ${f.foe.name}`; G.log(s, `${title}: ${r.win ? 'won' : r.draw ? 'no winner' : r.retreat ? 'withdrew' : 'lost'}.`);
    const z = G.snap(s); return { title, text: S.tr(s, t), diff: G.diff(a, z), also: G.also(a, z) };
  }
  function winNow(s) { // the cheat button: any fight is won, whatever stage it is at
    const f = s.fight; if (!f || !(s.cheat || s.sand)) return null; if (f.kind === 'melee') { const y = Press.you(s); return Press.finish(s, 'win', { kills: 9, chief: f.chiefs || 1, slew: !!f.boss, life: Press.whole(s), max: y.life }); }
    if (f.kind === 'joust') return end(s, { win: true, thrown: true }); if (f.kind === 'battle') { if (f.stage === 'deploy') form(s); return finish(s, 'win'); }
    if (f.kind !== 'duel') return null; if (f.stage === 'ready') begin(s); if (f.stage === 'mercy') return null; f.foe.w = f.foe.max; if (f.mercy) { f.stage = 'mercy'; return null; } return end(s, { win: true, kill: f.death });
  }
  function auto(s, one) { // let the captain lead, or a script play
    let r = null, g = 0; while (s.fight && !r && g++ < 120) { const f = s.fight; if (f.kind === 'feat') r = Feats.luck(s); else if (f.kind === 'hunt') r = Hunt.luck(s); else if (f.kind === 'melee') r = Press.auto(s); else if (f.kind === 'joust') r = Joust.auto(s); else if (f.kind === 'duel') { if (f.stage === 'ready') begin(s); else if (f.stage === 'mercy') r = mercy(s, 'spare'); else r = strike(s, Duel.choose(s, f, f.you, f.foe, 'master')); } else if (f.stage === 'deploy') form(s); else { Field.think(s, f, 0, 'steady'); r = turn(s); } if (one) break; } return r;
  }
  // a rough chance, for hints
  const chanceOf = (s, n, q = 1.1, extra = 0) => { const a = D.men(s) + extra, b = Math.max(1, n * q); return clamp(1 / (1 + Math.pow(b / a, 5)), .03, .97); };
  const about = (s, n, q, extra) => { const p = chanceOf(s, n, q, extra); return `${Math.round(D.men(s) + (extra || 0))} men’s worth against about ${n}. ${p > .8 ? 'You should win' : p > .6 ? 'You have the better of it' : p > .4 ? 'It could go either way' : p > .2 ? 'You are outmatched' : 'It looks hopeless'}`; };

  // ================= WHAT A DUEL TO THE DEATH IS WORTH =================
  const titleOf = h => h.manors >= 14 ? 3 : h.manors >= 8 ? 2 : h.manors >= 4 ? 1 : 0;
  const lastOne = (s, h, pid) => !h.people.some(p => p.id !== +pid && G.year(s) - p.born >= 16); // nobody grown is left to hold the land
  const share = (s, h, pid, champ) => { const free = Math.max(0, h.manors); return champ ? Math.min(free, Math.ceil(h.manors * .25)) : lastOne(s, h, pid) ? free : Math.min(free, Math.ceil(h.manors * .4)); };
  const places = n => `${n} village${n === 1 ? '' : 's'}`;
  function stakes(s, h) { const p = D.hhead(h), c = stranger(s, h, p), n = share(s, h, p.id, c), t = titleOf(h), up = !c && !s.crown && t > s.rank, mine = Math.ceil(s.estates / 2); return { win: `${n ? `${lastOne(s, h, p.id) && !c ? 'all their land: ' : ''}${places(n)}` : 'their goods and gear'}${up ? `, and the rank of ${['', 'Lord of the vale', 'Baron', 'Earl'][lastOne(s, h, p.id) ? t : s.rank + 1]}` : ''}`, lose: mine ? places(mine) : 'a third of your money' }; }
  function claim(s, h, pid, champ) { // the winner takes the loser's land, and perhaps their title
    const n = share(s, h, pid, champ), whole = !champ && lastOne(s, h, pid), t = titleOf(h); h.manors -= n; s.estates += n; let out = n ? `${whole ? `There is nobody left to hold ${h.seat}, so all of it comes to you: ${places(n)}.` : `By the terms you both swore to, ${places(n)} of ${h.seat} ${n > 1 ? 'are' : 'is'} yours.`}` : ''; if (!n) { add(s, 'silver', 60); out = `They had no land to spare, so you are paid ${G.coin(60)}.`; }
    if (!champ && !s.crown && t > s.rank) { s.rank = Math.min(3, whole ? t : s.rank + 1); out += ` ${whole ? 'Their title comes with it.' : 'Your own title rises with it.'} You are ${/^[aeiou]/i.test(D.rankName(s)) ? 'an' : 'a'} ${D.rankName(s).toLowerCase()} now.`.replace('a lord of the vale', 'Lord of the vale'); } return out;
  }
  function forfeit(s, h) { // you lost a duel to the death
    const n = Math.ceil(s.estates / 2); let out; if (n) { s.estates -= n; h.manors += n; out = `${h.seat} takes ${places(n)} of yours, as you both swore.`; } else { const c = Math.round(Math.max(0, s.silver) / 3); add(s, 'silver', -c); out = c ? `${h.seat} takes ${G.coin(c)} from your chest, as you both swore.` : `There is nothing here worth taking, which ${h.seat} finds insulting.`; }
    if (s.rank && !s.crown) { s.rank--; out += ` Your title falls to ${D.rankName(s)}.`; } return out;
  }

  // ================= CHALLENGES =================
  const EV = (id, o) => S.register(id, o), stranger = (s, h, p) => p.sex === 'f' || G.year(s) - p.born > 58 || G.year(s) - p.born < 17;
  const foeFrom = (s, h) => { const p = D.hhead(h); return stranger(s, h, p) ? { name: `${p.name}’s champion`, arms: clamp(4 + hashOf(p) % 4, 3, 8), habit: habitOf(p), id: p.id + 300 } : { name: p.name, sex: p.sex, arms: foeArms(s, p), habit: habitOf(p), id: p.id }; };
  function challenge(s, hid, death) {
    const h = D.house(s, hid); if (!h?.manors || s.actions < 1) return 'You have no time left this season.'; if (s.turn - s.dared < 3) return 'You have only just put your sword away. Wait a season or two.'; if (!D.adult(s, D.head(s))) return 'You are too young to fight.';
    s.actions--; s.dared = s.turn; const angry = h.feud || D.hrel(s, h) < 35, p = clamp(.62 + (angry ? .2 : -.1) + (death ? -.25 : 0) - (s.arms - 5) * .04, .15, .95);
    if (!angry) { s.infamy = clamp(s.infamy + 4, 0, 100); D.addRel(s, h, -10, 'You challenged them for no reason that anyone could see.'); }
    if (chance(s, p)) { duel(s, { foe: foeFrom(s, h), then: ['challenge', hid, death ? 1 : 0, D.hhead(h).id], mercy: true, lethal: death ? 1 : 0, stake: death ? stakes(s, h) : '', place: 'the meadow by the ford' }); return null; }
    stat(s, 'standing', 4); D.addRel(s, h, -6, 'You challenged them, and they would not come.'); return `${D.hhead(h).name} sends word of a bad knee. The whole shire hears about the knee.`;
  }
  S.fights.challenge = (s, r, hid, lethal, pid) => { const h = D.house(s, hid), p = h?.people.find(x => x.id === +pid), champ = p && stranger(s, h, p); if (!h) return '';
    if (r.draw) { stat(s, 'standing', 3); D.addRel(s, h, 8, 'You fought each other to a standstill.'); return 'You drink out of the same cup, wincing. It is hard to hate somebody who hits like that.'; }
    const foe = champ ? `the champion of ${h.seat}` : p?.name || h.seat;
    if (r.win) {
      if (r.kill) {
        s.infamy = clamp(s.infamy + (lethal ? 3 : 14), 0, 100); stat(s, 'standing', lethal ? 9 : 5); D.addRel(s, h, lethal ? -30 : -45, 'You killed them in single combat.'); h.feud = 15; s.flags.slew = s.turn + 24; const won = lethal ? claim(s, h, pid, champ) : '', item = Gear.trophy(s, foe, 7); if (p && !champ) D.lose(s, h, p.id); S.newsBig(s, `${champ ? `The champion of ${h.seat}` : `${p?.name || 'The head'} of ${h.seat}`} was killed in single combat.${lethal ? ` ${s.manor} took what was staked.` : ''}`);
        return `Nobody cheers. You clean the blade yourself. ${won} ${Gear.say(item)}`;
      }
      if (r.ransom) { stat(s, 'standing', 5); D.addRel(s, h, -4, 'You took their horse and harness in a fair fight.'); add(s, 'silver', 40); return `By custom you may choose from what they wore, and they pay ${G.coin(40)} to have the rest back. ${Gear.say(Gear.trophy(s, foe, 6))}`; }
      stat(s, 'standing', 9); D.addRel(s, h, lethal ? 25 : 10, 'You beat them, and gave them your hand.'); h.feud = Math.max(0, h.feud - 8); if (lethal && h.manors > 1) { h.manors--; s.estates++; return 'You had the right to kill, and you do not. A village is pressed on you in thanks, and you are too tired to refuse it.'; } return 'You hold out a hand, and it is taken. People will remember the hand longer than the fight.';
    }
    stat(s, 'standing', -6); if (lethal) { if (!r.champ && !r.yield) r.slain = true; const t = forfeit(s, h); return r.champ ? `He fought for you, and lost for you. ${t}` : r.slain ? t : `You beg, in front of everybody, and are allowed to live. ${t}`; }
    add(s, 'silver', -Math.min(40, Math.max(0, s.silver))); return r.slain ? '' : r.champ ? 'Your champion lost, so you did too, but you are not the one with the stitches. It costs 40 pence.' : 'Your horse and your harness are forfeit. You buy them back for 40 pence, which is worse than losing them.'; };
  EV('dared', { name: 'A glove on the table', kind: 'dynasty', still: (s, h) => !!D.house(s, h)?.manors && !D.head(s).dead,
    text: (s, hid) => { const h = D.house(s, hid), f = foeFrom(s, h); return [`${D.hfull(h)} has said, in front of forty people and a bishop, that ${pick({ rng: s.turn * 7 }, ['your family counts its sheep twice and its promises never', 'your grandfather was a tinker, and not a good one', 'you moved a boundary stone, and then moved it again', 'no lord of ' + s.manor + ' has ever been seen at the front of anything'])}. A glove follows. It is a nice glove.`, `${f.name.replace(/^./, x => x.toUpperCase())} is ${f.arms > 6 ? 'known to be very good' : f.arms > 4 ? 'said to be handy with a sword' : 'not much feared'}, and ${HABITS[f.habit].tell}`]; },
    choices: (s, hid) => { const h = D.house(s, hid), kid = D.adult(s, D.head(s)) ? null : 'You are too young', go = d => s => { s.dared = s.turn; duel(s, { foe: foeFrom(s, h), then: ['challenge', hid, d, D.hhead(h).id], mercy: true, lethal: d, stake: d ? stakes(s, h) : '', place: 'the meadow by the ford' }); return 'You pick up the glove. It is agreed: Saturday, the meadow by the ford, if it does not rain.'; }; return [
      { label: 'Fight until one of you is beaten', hint: 'Win, and you may take a piece of their gear. You could send a champion', no: kid, go: go(0) }, { label: 'Fight to the death', hint: `Win ${stakes(s, h).win}. Lose, and it costs you ${stakes(s, h).lose}, and your life`, no: kid, go: go(1) },
      { label: 'Laugh, and answer with a better insult', hint: `Your wits are ${D.head(s).wits}`, go: s => { if (chance(s, .3 + D.head(s).wits * .06)) { stat(s, 'standing', 7); D.addRel(s, h, -5); return 'You say one sentence. It is still being repeated at Michaelmas, and set to music by Christmas.'; } stat(s, 'standing', -4); return 'It takes you a moment too long, and it comes out in the wrong order.'; } },
      { label: 'Ask what this is really about', hint: 'Talk, in private. 50% chance of their regard +14. If not, standing −3', go: s => { if (chance(s, .5)) { D.addRel(s, h, 14, 'You asked what was wrong, and listened.'); return 'It is about a hedge. It has been about the hedge for eleven years. You see to the hedge.'; } stat(s, 'standing', -3); return '“It is about you,” is the answer.'; } },
      { label: 'Send the glove back', hint: 'Safe, and noticed', go: s => { stat(s, 'standing', -8); for (const m of s.ret.men) m.loyal = cap100(m.loyal - 6); return 'You are quite right not to fight over it. Everyone says so, quietly, to each other.'; } }]; } });

  // a save is only text from somewhere, so check its shape
  function valid(s) {
    const num = Number.isFinite; try {
      if (s.kin?.some(p => p.wnd !== undefined && !(p.wnd > 0 && p.wnd <= 1 && p.mend > 0 && p.mend <= 1))) return false; if (s.ret === undefined) return s.fight == null; const R = s.ret, okm = m => typeof m.name === 'string' && m.name.length < 40 && m.kind in KINDS && ['id', 'skill', 'weapon', 'armour', 'horse', 'loyal', 'hurt', 'born'].every(k => num(m[k])) && m.weapon < 4 && m.armour < 4 && m.horse < 3 && m.weapon >= 0 && m.armour >= 0 && m.horse >= 0;
      if (!(R.men.length <= 80 && R.men.every(okm) && R.pool.every(okm) && R.drill in DRILL && R.levy in LEVY && typeof R.captain === 'string' && num(s.gear.weapon) && num(s.gear.armour))) return false; if (!Gear.valid(s)) return false; if (s.stable !== undefined && !(Array.isArray(s.stable) && s.stable.length < 400 && s.stable.every(h => num(h.id) && (h.g === 1 || h.g === 2) && typeof h.who === 'string' && typeof h.name === 'string' && h.name.length < 40))) return false; const f = s.fight; if (!f) return true;
      if (!Array.isArray(f.then) || !(f.then[0] in S.fights) || !Array.isArray(f.lines) || !['duel', 'battle', 'joust', 'melee', 'feat', 'hunt'].includes(f.kind)) return false; if (f.kind === 'hunt') return Hunt.valid(f); if (f.kind === 'feat') return Feats.valid(f) && (f.free === 1 || s.queue[0] === f.ev); if (f.kind === 'melee') return Press.valid(f); if (f.kind === 'joust') return Joust.valid(f); if (f.v !== 2) return f.kind === 'duel' ? typeof f.foe?.name === 'string' && num(f.foe.arms) : typeof f.foe === 'string' && num(f.n) && num(f.q);
      if (f.kind === 'duel') return ['ready', 'fight', 'mercy'].includes(f.stage) && f.foe.habit in HABITS && Duel.okay(f.you) && Duel.okay(f.foe) && num(f.d) && f.d >= 0 && f.d < 4;
      return ['deploy', 'fight'].includes(f.stage) && f.ground in GROUND && f.style in STYLES && num(f.n) && num(f.q) && num(f.stand) && num(f.turn) && num(f.mor) && f.units.length < 40 && f.units.every(Field.okay) && f.start.every(num);
    } catch { return false; }
  }
  function renew(s) { // bring an older save up to date. A fight in the old style starts again from the beginning
    Gear.setup(s); if (s.gear && !s.gear.arm) s.gear.arm = 'sword'; for (const m of [...(s.ret?.men || []), ...(s.ret?.pool || [])]) { if (!m.arm) m.arm = Gear.CAN[m.kind][m.kind === 'maa' ? m.id % 3 : 0]; delete m.wing; } Names.army(s);
    const f = s.fight; if (f && f.v !== 2) { if (f.kind === 'duel') duel(s, { foe: { name: f.foe.name, sex: f.foe.sex, arms: f.foe.arms, id: f.foe.id, habit: f.foe.habit in HABITS ? f.foe.habit : 'master' }, who: D.kin(s, f.who), then: f.then, death: f.death, mercy: f.mercy, champ: f.champOk, place: f.place, lethal: f.lethal ? 1 : 0 }); else battle(s, { ...f, ground: f.ground in GROUND ? f.ground : 'open', style: f.style in STYLES ? f.style : 'steady' }); }
  }
  const army = f => (...a) => G.as('Soldiers', () => f(...a));
  return { inField, odds, groom, foal, ride, steed, named, plain, steedPrice, sellSteed, harm, tend, left, pctLife, RARE, STORIED, tier, knack, atWork, knackFx, KINDS, ARMOUR, HORSE, LEVY, DRILL, HABITS, man, cap, ready, power, stats, strength, worth: (s, m) => m.hurt ? 0 : power(m) + armoury(s, m), levyQ, pay, lead, make, price, setup, renew, hire: army(hire), seek: army(seek), comers, SEEK, join, gone, dismiss, stepCost, equip: army(equip), equipAll: army(equipAll), levyUp: army(levyUp), spar, feast: army(feast), dub: army(dub), enfeoff, season, end, winNow, duel, arm, begin, strike, taunt, terms, yieldNow, mercy, battle, forces, set, sees, form, orders, turn, retreat, auto, about, stakes, challenge, foeFrom, valid, fullPay };
})();
if (typeof module !== 'undefined') { module.exports = War; globalThis.War = War; }
