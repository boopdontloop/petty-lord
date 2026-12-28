// Petty Lord: random names for the start screen, and the cheat start as William the Conqueror.
const Sandbox = (() => {
  const G = Game, S = Story, D = Dynasty, F = Fief, { add } = G, pick = a => a[Math.floor(Math.random() * a.length)];
  const NAMES = {
    english: { lord: ['Leofric', 'Æthelstan', 'Wulfstan', 'Eadric', 'Godwin', 'Leofwine', 'Ælfric', 'Oswald', 'Cuthbert', 'Dunstan', 'Hereward', 'Morcar', 'Edwin', 'Sigeric', 'Aldhelm', 'Osric', 'Ordric', 'Wigstan', 'Eadwulf', 'Beorn', 'Tostig', 'Wulfnoth', 'Ælfwine', 'Saewulf'], lady: ['Godiva', 'Ælfthryth', 'Edith', 'Wulfhild', 'Eadgifu', 'Hilda', 'Leofgyth', 'Æthelflæd', 'Mildred', 'Wynflæd', 'Eadburh', 'Osthryth', 'Golde', 'Merewyn', 'Cwen', 'Aldgyth', 'Frideswide', 'Sunngifu'], manor: ['Alderhurst', 'Oakenholt', 'Wulfcote', 'Hartley', 'Thornbury', 'Eadwick', 'Ravensden', 'Blackmere', 'Honeybourne', 'Stanlow', 'Foxley', 'Ashenford', 'Grimsby Green', 'Withybrook', 'Hallowdene', 'Beorncliffe'] },
    norman: { lord: ['Robert', 'Guillaume', 'Hugues', 'Raoul', 'Gauthier', 'Onfroi', 'Tancred', 'Roger', 'Odo', 'Baudouin', 'Geoffroi', 'Renaud', 'Thibault', 'Gilbert', 'Drogo', 'Fulk', 'Eustace', 'Alain', 'Turstin', 'Warin', 'Ivo', 'Serlo', 'Richard', 'Amaury'], lady: ['Mathilde', 'Adela', 'Rohese', 'Emma', 'Hawise', 'Aveline', 'Isabeau', 'Sibylla', 'Gundrada', 'Cécile', 'Béatrice', 'Yolande', 'Ermengarde', 'Alix', 'Maud', 'Héloïse', 'Judith', 'Constance'], manor: ['Beaumont', 'Montfort', 'Belvoir', 'Malpas', 'Beaulieu', 'Hautmont', 'Clairville', 'Richemont', 'Beaurepaire', 'Grandpré', 'Mortain Hill', 'Rougemont', 'Pontfract Lea', 'Beauchamp', 'Merle', 'Vieuxpont'] },
  };
  const random = (origin, what, not) => pick(NAMES[origin][what].filter(n => n !== not));

  // ================= WILLIAM =================
  function william(seed) {
    const s = G.create({ long: 1,  origin: 'norman', name: 'William', title: 'lord', manor: 'Winchester', seed }), me = D.head(s); s.cheat = 1;
    Object.assign(me, { born: 1028, arms: 8, wits: 8, trait: 'cold', blood: 1 }); const eng = s.kin.filter(p => p !== me && !p.dead), dad = s.kin.find(p => p.dead); dad.name = 'Robert'; dad.dead = 1035; dad.born = 1000;
    Object.assign(eng[0], { name: 'Odo', born: 1036, trait: 'greedy', arms: 6, wits: 6, ambition: 88, love: 50, blood: 0 }); Object.assign(eng[1], { name: 'Adelaide', born: 1030, trait: 'proud', ambition: 30, love: 70, blood: .5 });
    me.spouse = { name: 'Matilda', sex: 'f', born: 1031, blood: 1, house: '' };
    const kid = (name, sex, born, o) => { s.kin.push({ id: ++s.uid, name, sex, born, mum: 0, dad: me.id, spouse: null, trait: 'proud', arms: 3, wits: 4, ambition: 50, love: 65, blood: 1, dead: 0, away: '', ...o }); return s.kin.at(-1); };
    s.heir = kid('Robert Curthose', 'm', 1051, { trait: 'reckless', arms: 7, wits: 2, ambition: 80, love: 48 }).id; kid('Richard', 'm', 1054, { trait: 'brave', arms: 5 }); kid('William Rufus', 'm', 1056, { trait: 'cunning', arms: 6, wits: 6, ambition: 74, love: 76 }); kid('Adela', 'f', 1062, { trait: 'patient', wits: 8 }); kid('Henry', 'm', 1068, { trait: 'cunning', wits: 7, ambition: 82 });
    Object.assign(s, { silver: 48000, wheat: 400, barley: 600, seedcorn: 56, meat: 60, ale: 60, wool: 200, timber: 400, stone: 400, salt: 80, iron: 120, pigs: 30, sheep: 90, oxen: 16, loyalty: 72, standing: 90, piety: 72, acres: 28, hall: 3, rank: 4, crown: { since: 1066 }, firstCrown: 1066, reigns: 1, estates: 12 });
    s.built = Object.fromEntries(Object.keys(G.BUILDINGS).map(k => [k, 1])); s.gear = { weapon: 3, armour: 3, arm: 'sword' }; for (const k of ['weapon', 'horse', 'charm']) Gear.give(s, Gear.find(s, 'Brought from Normandy', k).id, 'me'); s.watch = { taster: true, guard: true }; F.settle(s);
    s.lands.forEach((l, i) => { Object.assign(l, { folk: 10 + i * 4, happy: 66, loyal: 62 }); if (i > 1) { let id = Object.keys(Keep.LINES)[(i - 2) % Object.keys(Keep.LINES).length]; for (let t = 1; t < 1 + (i + 1) % 4; t++) { const n = Keep.next(id); id = n[i % n.length].id; } l.craft = id; if (i % 3 === 0) l.store = 1; } if (i % 4 === 0) l.works = { well: 1, church: 1 }; });
    for (const k of ['curtain', 'round', 'hearth', 'swords', 'barracks', 'yard', 'kitchen', 'dais', 'banners', 'plate']) s.keep.built[k] = 1; for (const k of ['scarlet', 'blade', 'cheese', 'glaze']) s.wares[k] = 40;
    s.ret.men = []; for (const [k, n] of [['knight', 8], ['maa', 10], ['archer', 9], ['spear', 9]]) for (let i = 0; i < n; i++) War.join(s, k, { skill: 5 + (i % 4), armour: k === 'archer' ? 1 : 2, horse: k === 'knight' ? 2 : k === 'maa' ? i % 2 : 0, loyal: 78 }); Patrick.join(s); s.ret.captain = 'm' + s.ret.men.at(-1).id; s.ret.levy = 1;
    s.captives.push({ pid: s.houses[3].people[1].id, name: s.houses[3].people[1].name, house: s.houses[3].id, since: 0, head: false }); s.flags.treasury = 1; s.queue = ['open_william']; s.log = []; s.actions = 9; G.autoWork(s); D.sync(s); return s;
  }
  S.register('open_william', { name: 'The Conqueror', kind: 'opening', text: s => ['You are William, Duke of Normandy, bastard, and for the last sixteen months King of England. The chest is full, the castle is stone, and there is an army in the yard.', 'This is a cheat start, made for looking around. You have nine actions a season instead of three, more money than anyone needs, and a tab called Sandbox where you can start fights and incidents whenever you like. History, and your own sons, may still catch up with you.'],
    choices: s => [{ label: 'Rule', hint: 'Everything is open to you', go: s => 'Somebody brings the crown in on a cushion. It still does not quite fit.' }, { label: 'Read the list of everyone who hates you', hint: 'All your rivals begin angry, so there is more to do', go: s => { for (const h of s.houses) { D.addRel(s, h, -30); h.feud = 10; } return 'It is a long list. Someone has put it in alphabetical order.'; } }, { label: 'Send gifts to everyone', hint: 'All your rivals begin friendly', go: s => { for (const h of s.houses) { D.addRel(s, h, 35); h.feud = 0; } return 'It costs you a morning and eleven falcons.'; } }] });

  // ================= THE SANDBOX TAB =================
  for (const k of ['practice']) S.fights[k] = (s, r) => { if (r.slain) { r.slain = false; return 'You would have died of that. It was only practice.'; } return 'That was only practice.'; };
  const events = s => S.ids().filter(id => !/^(which|open_|cath_|roses|heirs|refused|crowned|funeral|birth|raise|match|struggle|scheme|taken|plot|spoils|fallen|foundling|hist|hx|victory|pursue|honour)/.test(id)).map(id => { const h = ['cup', 'raid', 'war', 'dared', 'newlord'], l = ['rising', 'bounds', 'petition', 'drought', 'preacher', 'strangers', 'reeve']; const q = h.includes(id) ? `${id}~${s.houses[s.turn % s.houses.length].id}` : l.includes(id) ? (s.lands[0] ? `${id}~${s.lands[s.turn % s.lands.length].id}` : '') : id, e = q && S.get(q, s); let t; try { t = e && e.title(s); if (e) e.text(s), e.choices(s); } catch { t = null; } return t ? { q, t } : null; }).filter(Boolean).sort((a, b) => a.t.localeCompare(b.t));
  // every minigame, at home and on a crusade. The names are those of Tutor.NAMES, and `poach` is the second kind of hunt
  const GAMES = {
    melee: ['Fight a practice battle hand to hand', s => Press.open(s, { title: 'Practice in the yard', hard: .9, look: 'plain', foe: 'your own garrison', then: ['practice'] })], battle: ['Fight a practice battle with your army', s => War.battle(s, { foe: 'the Earl of Nowhere', n: Math.round(D.men(s) * .95), q: 1.1, pickGround: true, then: ['practice'], title: 'A practice battle' })],
    duel: ['Fight a practice duel', s => War.duel(s, { foe: { name: 'the master-at-arms', arms: 6 }, then: ['practice'], mercy: false, place: 'the castle yard' })], joust: ['Ride a practice joust', s => Joust.open(s, { foe: { name: 'the master of the horse', arms: 5 }, then: ['practice'], place: 'the castle yard' })],
    hunt: ['Hunt in a wood, for practice', s => Hunt.open(s, 'hunt', true)], poach: ['Hunt with the king’s forester about, for practice', s => Hunt.open(s, 'poach', true)], forge: ['Work at the forge, and keep what you make', s => Mini.open(s, 'forge', true)], horse: ['Tame a wild horse, and keep it', s => Mini.open(s, 'horse', true)],
    blaze: ['Put out a fire in the thatch, for practice', s => Feats.open(s, 'blaze')], bow: ['Take a bow shot, for practice', s => Feats.open(s, 'bow')], hush: ['Creep past a guard, for practice', s => Feats.open(s, 'hush')], chant: ['Sing the chant, for practice', s => Feats.open(s, 'chant')],
  };
  const DO = {
    silver: ['Add £50', s => add(s, 'silver', 12000)], time: ['Get your time back', s => { s.actions = 9; if (s.visit) { s.visit.left = 3; s.visit.done = []; } s.went = {}; }],
    cath: ['Finish the next step of the cathedral', s => { const c = s.cath ??= Cathedral.fresh(); if (c.n >= Cathedral.LAST) return; if (c.work) c.work.left = 1; else { const x = Cathedral.next(s); c.paid += x.cost; c.work = { left: 1, time: 1, paid: 0, t: -1 }; } Cathedral.season(s, () => 0); Cathedral.call(s); }],
    goods: ['Fill the barns', s => { for (const g in G.GOODS) s[g] = Math.max(s[g], g === 'oxen' ? 16 : 200); }], masons: ['Finish all building at once', s => { for (const w of s.keep.work) s.keep.built[w.id] = 1; s.keep.work = []; if (s.project) { s.built[s.project.k] = 1; s.project = null; } }],
    grow: ['Every hamlet grows by ten', s => { for (const l of s.lands) { l.folk = Math.min(70, l.folk + 10); l.happy = Math.max(l.happy, 65); } }], heal: ['Heal and cheer your soldiers', s => { for (const m of s.ret.men) { m.hurt = 0; m.loyal = 90; } }],
    love: ['Everyone loves you', s => { s.loyalty = s.standing = s.piety = 90; s.infamy = 0; for (const h of s.houses) { D.addRel(s, h, 60); h.feud = 0; } }], hate: ['Everyone hates you', s => { for (const h of s.houses) { D.addRel(s, h, -90); h.feud = 15; } }],
    crusade: ['Go on the First Crusade', s => { if (!s.cross) Crusade.begin(s, true); }], third: ['Go on the Third Crusade, from the Leper King', s => { if (!s.cross) Third.begin(s, false, true); }], lion: ['Go on the Third Crusade, with King Richard', s => { if (!s.cross) Third.begin(s, true, true); }],
    relic: ['Find a piece of special gear', s => Gear.find(s, 'A gift')],
  };
  // ================= THE CHEATS IN CAMP =================
  const lord = s => D.head(s), X = Crusade, give = fx => s => X.apply(s, fx);
  const CROSS = {
    silver: ['Add £50', give({ d: 12000 })], tasks: ['Get your three tasks back', s => { s.cross.camp = X.TIMES; s.cross.done = []; if (s.queue[0] === 'cross_' + s.cross.at && X.map(s).CAMPS.includes(s.cross.at)) X.tent(s); }, s => X.map(s).CAMPS.includes(s.cross.at) ? null : 'There is no camp here'],
    men: ['Followers +25', give({ men: 25 })], food: ['Fill the wagons: supplies 100', give({ food: 100 })], spirit: ['Spirit 100', give({ spirit: 100 })], fame: ['Renown +25', give({ fame: 25 })],
    heal: ['Heal your wounds, and your soldiers’', s => { delete lord(s).wnd; for (const m of s.ret.men) { m.hurt = 0; m.loyal = 90; } }], arms: ['Arms +1', give({ arms: 1 })], piety: ['Piety +25', give({ piety: 25 })],
    home: ['Put your lands at home in perfect order', give({ hold: 100 })], wins: ['Count one more great battle as won', give({ wins: 1 })],
    gear: ['Find a piece of crusade gear', s => X.gear(s, 'A gift')],
  };
  // switches, kept in s.easy. Each one stays on until you turn it off
  const EASY = { life: ['Unlimited life in fights', 'You cannot be hurt or killed in any duel, joust or battle'], food: ['Unlimited supplies', 'Food, timber, stone and all other goods at home, and supplies on a crusade. Your stores hold everything'], money: ['Unlimited money', 'Never less than £200'], time: ['Unlimited time', 'Your actions, and your tasks in camp, come back at once'] };
  const allowed = s => !!(s.cheat || s.sand);
  function toggle(s, k) { if (!(k in EASY) || !allowed(s)) return; s.easy ??= {}; if (s.easy[k]) delete s.easy[k]; else s.easy[k] = 1; refill(s); }
  function refill(s) { // after everything that you do, and at the start of every season
    const e = s.easy; if (!e) return; if (e.money) s.silver = Math.max(s.silver, 48000); if (e.food) { for (const g in G.GOODS) if (!Keep.BEASTS.includes(g)) s[g] = Math.max(s[g] || 0, 500); if (s.cross) s.cross.food = 100; }
    if (e.time) { if (!X.away(s)) s.actions = 9; else if (X.map(s).CAMPS.includes(s.cross.at) && s.cross.camp < X.TIMES && s.queue.includes('cross_camp')) { s.cross.camp = X.TIMES; s.cross.done = []; } }
  }
  const validEasy = s => s.easy === undefined || !!s.easy && typeof s.easy === 'object' && Object.entries(s.easy).every(([k, v]) => k in EASY && v === 1);
  // every Legendary piece and every relic, to choose from
  const prizes = () => [...new Map([...Gear.LIST, ...X.GEAR, X.HORSE, ...Third.GEAR, Third.FAUVEL, ...Heirlooms.LIST, ...S.LONGSHIP, ...Trove.all].filter(i => Trove.tierOf(i) === 3).map(i => [i.name, i])).values(), ...X.RELICS].sort((a, b) => a.name.localeCompare(b.name));
  const owned = (s, n) => Gear.all(s).some(i => i.name === n), give1 = (s, n) => { const i = prizes().find(i => i.name === n); return i && !owned(s, n) ? X.take(s, i, 'A gift') : ''; };
  const cheats = s => ({ ...(s.cross && X.away(s) ? s.cross.n === 3 ? { ...CROSS, ...Third.CHEATS } : CROSS : DO), ...GAMES });
  return { random, william, events, DO, GAMES, cheats, EASY, allowed, toggle, refill, validEasy, prizes, owned, give: give1 };
})();
if (typeof module !== 'undefined') { module.exports = Sandbox; globalThis.Sandbox = Sandbox; }
