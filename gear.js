// Petty Lord: kinds of weapon, and special gear: named things won in incidents, duels and battles.
const Gear = (() => {
  const G = Game, { add, pick, rnd, clamp } = G;
  // att, def: how it fights in a line. cav: against horsemen. pierce: how much armour it ignores (0 to 1). shock: extra on a charge.
  // For duels: hit (chance), dmg (harm), fit: how well it works at arm's length, sword's length and spear's length (null: cannot reach)
  const TYPES = {
    sword:    { name: 'sword', att: 1, def: 1.12, cav: 1, pierce: .1, shock: 0, hit: 5, dmg: 3, fit: [-5, 2, null], what: 'Defence +12%. Balanced and quick' },
    spear:    { name: 'spear', att: .92, def: 1.1, cav: 1.7, pierce: .3, shock: 0, hit: 3, dmg: 3.1, fit: [-20, 0, 3], what: 'Attack −8%, defence +10%, and +70% against cavalry. Clumsy up close' },
    axe:      { name: 'axe', att: 1.24, def: .84, cav: 1.15, pierce: .35, shock: .15, hit: -4, dmg: 4.2, fit: [-12, 2, null], what: 'Attack +24%, defence −16%. Ignores 30% of armour' },
    mace:     { name: 'mace', att: 1.05, def: .95, cav: 1, pierce: .75, shock: .1, hit: 1, dmg: 3.2, fit: [5, -3, null], what: 'Attack +5%, defence −5%. Ignores 64% of armour' },
    lance:    { name: 'lance', att: .95, def: .95, cav: 1.1, pierce: .3, shock: .7, hit: 0, dmg: 3.4, fit: [-28, -8, 3], what: 'Charge +0.35, attack and defence −5%. Needs a horse' },
    bow:      { name: 'bow', att: .45, def: .85, cav: 1, pierce: .15, shock: 0, range: 4, shoot: 1, hit: -4, dmg: 2.2, fit: [2, -10, null], what: 'Range 4, and shoots every turn. Defence −15% up close' },
    crossbow: { name: 'crossbow', att: .45, def: .9, cav: 1, pierce: .7, shock: 0, range: 3, shoot: 1, hit: -4, dmg: 2.2, fit: [2, -10, null], what: 'Range 3. Ignores 70% of armour. Defence −10% up close' },
  };
  const QUALITY = ['Poor', 'Plain', 'Good', 'Master-made'], CAN = { spear: ['spear', 'axe', 'mace'], maa: ['sword', 'axe', 'mace', 'spear', 'lance'], knight: ['lance', 'sword', 'axe', 'mace', 'spear'], archer: ['bow', 'crossbow'], me: ['sword', 'axe', 'mace', 'spear'] };
  const typeOf = m => { const k = m.kind || 'me', c = CAN[k]; if (k === 'archer' && m.horse) return 'sword'; let t = c.includes(m.arm) ? m.arm : k === 'maa' ? 'sword' : c[0]; if (t === 'lance' && !m.horse) t = 'sword'; return t; };
  const weaponName = m => `${QUALITY[m.weapon]} ${TYPES[typeOf(m)].name}`;
  const SWAP = 8; // pence to change a man's kind of weapon
  function retype(s, m, t) { if (m === s.gear) delete m.hand; if (!CAN[m.kind || 'me']?.includes(t)) return 'He would not know which end to hold.'; if (t === 'lance' && !m.horse) return 'A lance needs a horse.'; if (typeOf(m) === t) return null; if (s.silver < SWAP) return `${G.missing(s, { silver: SWAP })}.`; add(s, 'silver', -SWAP); m.arm = t; return null; }

  // Effects of special gear. att, def, shock, shoot and mor count in battle; hit, dmg, prot, breath, life and guard count in a duel.
  const WORDS = { att: 'attack', def: 'defence', shock: 'charge', shoot: 'shooting', mor: 'spirit', hit: 'to hit', dmg: 'harm', prot: 'protection', breath: 'breath', life: 'life', guard: 'starting guard' };
  // What a piece really gives (buffs were far too small beside a soldier's attack of 44). i.fx keeps the plain numbers, which set rarity and price;
  // BOOST raises them by rarity (Fine, Rare, Storied, Legendary), so pieces in older saves are stronger too. Penalties and starting guard are not raised.
  const LINE = [1.5, 1.7, 2, 2.4], BOOST = { att: LINE, def: LINE, shock: [1.2, 1.3, 1.45, 1.6], shoot: LINE, mor: [1.3, 1.5, 1.7, 2], hit: [1.25, 1.4, 1.5, 1.6], prot: [1.25, 1.4, 1.5, 1.6], dmg: [1.4, 1.5, 1.7, 2], life: [1.5, 1.6, 1.8, 2], breath: [1, 1, 1.5, 2] }, WHOLE = ['mor', 'hit', 'life', 'breath'];
  const boost = (k, v, tier) => { if (v <= 0 || !BOOST[k]) return v; const n = v * BOOST[k][tier]; return WHOLE.includes(k) ? Math.round(n) : Math.round(n * 10) / 10; };
  const real = i => { const t = Trove.tierOf(i); return Object.fromEntries(Object.entries(i.fx).map(([k, v]) => [k, boost(k, v, t)])); };
  // attack, defence and shooting are shown ten times larger, as on the Army screen; a charge is shown in per cent
  const show = (k, n) => ['att', 'def', 'shoot'].includes(k) ? `${Math.round(Math.abs(n) * 10)}` : k === 'shock' ? `${Math.round(Math.abs(n) * 100)}%` : `${Math.abs(n)}${k === 'hit' ? '%' : ''}`;
  const words = i => { const fx = real(i), a = o => Object.entries(fx).filter(([k]) => o.includes(k)).map(([k, n]) => `${WORDS[k]} ${n > 0 ? '+' : '−'}${show(k, n)}`).join(', '), b = a(['att', 'def', 'shock', 'shoot', 'mor']), d = a(['hit', 'dmg', 'prot', 'breath', 'life', 'guard']); return [b && `In battle: ${b}`, d && `In a duel: ${d}`].filter(Boolean).join('. '); };
  const SLOTS = { weapon: 'Weapon', shield: 'Shield', helm: 'Helmet', body: 'Armour', horse: 'Horse', charm: 'Keepsake', relic: 'Holy relic' };
  const I = (name, slot, fx, what) => ({ name, slot, fx, what });
  const LIST = [
    I('Dawnpenny', 'weapon', { att: .6, hit: 6, dmg: .5 }, 'A sword with a silver penny set in the pommel. Nobody knows whose face is on it'),
    I('The Widow’s Answer', 'weapon', { att: .8, dmg: 1.2 }, 'An axe. The question is not recorded'),
    I('Old Patience', 'weapon', { att: .5, hit: 8, def: .2 }, 'A plain sword that has buried four owners, all of them old'),
    I('Bellringer', 'weapon', { att: .7, dmg: .9, shock: .2 }, 'A mace. You will hear it for some time afterwards'),
    I('Thornwife', 'weapon', { att: .5, shock: .6, hit: 5 }, 'A boar spear with a crossbar, and a temper'),
    I('The Ferryman', 'weapon', { att: .9, dmg: .8, mor: 2 }, 'A broad sword found in a river, with no rust on it at all'),
    I('Godric’s Regret', 'weapon', { att: 1, dmg: 1.5, def: -.3 }, 'Much too heavy. Godric could tell you, if he were here'),
    I('Whisper', 'weapon', { att: .4, hit: 12, dmg: -.2 }, 'So light that people look down to see if they have been touched'),
    I('The Long Goodbye', 'weapon', { shoot: .9, att: .1 }, 'A yew bow as tall as a door'),
    I('Hornet', 'weapon', { shoot: .8, hit: 3 }, 'A small dark bow from beyond Hungary, made of horn and glue'),
    I('Hastings Shield', 'shield', { def: .6, mor: 4, guard: 1 }, 'There are nine arrows still in it. They have been varnished'),
    I('The Barn Door', 'shield', { def: .8, breath: -1, guard: 1 }, 'It is not literally a barn door. Opinions differ'),
    I('Mirror of Kent', 'shield', { def: .4, hit: 4, guard: 1 }, 'Polished every morning. Best used with your back to the sun'),
    I('Shield of the Five Wounds', 'shield', { def: .5, mor: 5 }, 'Painted by a monk who fainted twice'),
    I('Wolf-tail Shield', 'shield', { def: .3, breath: 1, hit: 3 }, 'Small, round, and slightly smelly when wet'),
    I('Raven Helm', 'helm', { def: .3, mor: 5, prot: .3 }, 'There is a black wing painted on each side of it. It works anyway'),
    I('The Bishop’s Pot', 'helm', { def: .5, prot: .5 }, 'Made for a bishop who said that he would not be needing it'),
    I('Gilded Helm', 'helm', { def: .3, mor: 6, prot: .2 }, 'Everyone can see where you are. This is the good news and the bad news'),
    I('Saxon Boar Helm', 'helm', { att: .2, def: .4, prot: .4 }, 'There is a small iron boar on top, looking the other way'),
    I('Hood of Quiet Links', 'helm', { def: .3, prot: .4, breath: 1 }, 'Mail so fine that it runs through your fingers'),
    I('Coat of Ten Thousand Rings', 'body', { def: .7, prot: .8 }, 'Somebody counted'),
    I('The Varangian’s Scales', 'body', { def: .9, prot: 1, breath: -1 }, 'Small iron plates laced in rows, from the Emperor’s guard at Constantinople. One has a dent in it'),
    I('Saint Edmund’s Shirt', 'body', { def: .4, life: 2, mor: 3 }, 'Thirteen small holes in it, neatly mended'),
    I('The Drowned Man’s Mail', 'body', { def: .6, prot: .7, mor: -2 }, 'It never quite dries'),
    I('Quilted Coat of Damascus', 'body', { def: .4, prot: .4, breath: 2 }, 'Red silk outside, and horsehair within. You could sleep in it'),
    I('Thunder', 'horse', { shock: 1, att: .3 }, 'A black stallion. He has opinions about gates'),
    I('Milkmaid', 'horse', { shock: .6, def: .3, mor: 3 }, 'A white mare who has never once been frightened'),
    I('Bishop', 'horse', { shock: .8, def: .4 }, 'A grey who will not be hurried on a Sunday'),
    I('Saracen’s Daughter', 'horse', { shock: .7, att: .5 }, 'Small, fast, and worth more than your barn'),
    I('Turnip', 'horse', { shock: .3, def: .5, mor: 5 }, 'He looks like a plough horse. That is what the last man thought'),
    I('Splinter of the True Cross', 'charm', { mor: 8, life: 1 }, 'There are enough of these to build a ship. This one is the real one'),
    I('Finger of Saint Oswald', 'charm', { mor: 6, guard: 1 }, 'In a little silver box, pointing'),
    I('A Child’s Mitten', 'charm', { life: 3, breath: 1 }, 'You do not say whose it was, and nobody asks'),
    I('The Unlucky Ring', 'charm', { hit: 8, dmg: .5, life: -2 }, 'Everyone who has worn it won. Briefly'),
    I('Lucky Horseshoe Nail', 'charm', { hit: 4, breath: 1 }, 'It was the nail, they say, for want of which'),
    I('Harold’s Banner', 'charm', { mor: 12 }, 'The Fighting Man, sewn in gold thread and cut in half. Somebody has sewn it up again'),
    I('Horn of the Marches', 'charm', { mor: 7, shock: .3 }, 'It has a crack in it, and sounds better for that'),
    I('Lady’s Sleeve', 'charm', { hit: 5, life: 1, mor: 2 }, 'Green silk. She wants it back, she says, with you still in it'),
    I('Spurs of the Red Knight', 'charm', { shock: .6, hit: 3 }, 'He will not be needing them'),
    I('Smith’s Blessing', 'charm', { att: .3, def: .3 }, 'An iron acorn. Every smith who sees it puts down his hammer and nods'),
  ];
  const all = s => s.vault || [], held = (s, who) => all(s).filter(i => i.who === who);
  const fx = (s, who) => held(s, who).reduce((o, i) => { const f = real(i); for (const k in f) o[k] = (o[k] || 0) + f[k]; return o; }, {});
  // ---------- one special passive for every Legendary piece, found by its name so that pieces in older saves have it too ----------
  // The words in OWN work only when you carry the piece yourself. All the others are the words of the manor works (keep.js), and also work when one of your soldiers carries it
  const PASSIVES = {
    'Leg-Biter’s Brother': ['Goes for the Legs', { legs: 1 }], 'Hoarfrost': ['Leader of the Herd', { road: 1 }], 'The Sea-King’s Mail': ['The Sea Would Not Have Him', { spare: .5 }],
    'Night of Damascus': ['First Blood', { first: 3 }], 'Kerbogha’s Reproach': ['The Contents of the Tent', { silver: 240 }], 'Lion of Khorasan': ['The Lion’s Bell', { fear: 8 }], 'Wall of Antioch': ['Eight Months’ Siege', { def: 15 }],
    'Helmet of the Atabeg': ['Good Advice', { eye: 1 }], 'Coat of a Thousand Plates': ['A Thousand Chances', { second: 1 }], 'Najma': ['Star of the Road', { road: 1 }],
    'Godric’s Regret': ['Nobody Wants a Turn', { winded: 1 }], 'Harold’s Banner': ['The Fighting Man', { wage: .12 }], 'Winter Wheat': ['A Full Barn', { dry: .4 }], 'Saint Michael’s Elbow': ['The Archangel’s Arm', { piety: 4 }],
    'Gatecrasher': ['No Door Is Shut', { ransom: .25 }], 'The Danish Argument': ['The Opening Statement', { bare: 1 }], 'Heavy Weather': ['Thunder', { heave: 1 }], 'Old Bess': ['Everyone’s Aunt', { loyal: 4 }],
    'Rain on the Roof': ['Dry Underneath', { read: 12 }], 'Badger': ['Home Sett', { den: 5 }], 'The Thinking Cap': ['A Better Idea', { works: .12 }], 'Church Mouse': ['Hears Everything', { guard: .2 }],
    'Second Skin': ['Clean Linen', { mend: 1 }], 'Forty Winks': ['A Good Night’s Sleep', { health: .25 }], 'Gallows Bell': ['Heard in the Next Parish', { road: 1 }], 'Emperor': ['An Imperial Entrance', { road: 1 }],
    'Heel of a Loaf': ['Your Mother’s Kitchen', { kin: 3 }],
  };
  // No two Legendary pieces have the same passive (John, 2026-12-27), except the horses, which all have road. alike.cjs in the check scripts makes sure of it
  const DUEL = ['legs', 'first', 'second', 'winded', 'bare', 'sun', 'trip', 'heave', 'read', 'slip', 'steady', 'ahead', 'anger', 'shove', 'scorn'];
  const OWN = {
    second: () => 'once in each duel, a blow that would beat you leaves you with 1 life', winded: () => 'each blow you land in a duel also costs your enemy 1 breath', bare: () => 'your enemy starts every duel with no guard', sun: () => 'you start every duel with your guard fully up and the sun behind you, for +14% on your first blow',
    trip: () => 'your enemy starts every duel off balance, for +14% on your first blow', heave: () => 'heavy blows in a duel cost you 1 breath less', read: n => `heavy blows and thrusts are ${n}% less likely to hit you in a duel`, slip: n => `every blow is ${n}% less likely to hit you in a duel`, steady: () => 'you cannot be knocked flat in a duel',
    ahead: n => `your blows in a duel are ${n}% more likely to hit until you are hit yourself`, anger: n => `your blows in a duel are ${n}% more likely to hit once half your life is gone`, shove: n => `your shoves in a duel are ${n}% more likely to work`, scorn: () => 'your taunts in a duel always work',
    sore: () => 'an old wound does not lower the life that you start a fight with', hold: n => `the unit you stand with in an army battle has spirit +${n}`, noble: n => `if you go down in an army battle that you lose, you are taken for ransom and not killed ${Math.round(n * 100)}% of the time, not 45%`, away: () => 'withdrawing from an army battle cannot get you killed or taken, except in the Danish raid',
    den: n => `your line starts every hand-to-hand battle ${n * 10} further forward`,
    legs: () => 'each blow you land in a duel also costs your enemy 1 balance', first: n => `your enemy starts every duel ${n} life down`, spare: n => `${Math.round(n * 100)}% less chance of being killed in an army battle`, fear: n => `spirit −${n} for every enemy unit when you fight in an army battle`, road: () => 'every journey takes 1 action less, not only the first each season', mend: () => 'your own wounds heal twice as fast' };
  const HELD = { loot: n => `${Math.round(n * 100)}% more silver from every battlefield that you win`, wage: n => `your soldiers’ pay is ${Math.round(n * 100)}% lower`, dry: n => `${Math.round(n * 100)}% less of your crops spoils`, quiet: n => `you lose ${n} more infamy each year` }; // these also work when a soldier carries the piece
  const duelFx = s => Object.fromEntries(DUEL.map(k => [k, passFx(s, k)]).filter(x => x[1]));
  const passOf = i => Object.hasOwn(PASSIVES, i.name) ? PASSIVES[i.name] : null;
  const passFx = (s, k) => all(s).reduce((n, i) => n + (i.who && (!(k in OWN) || i.who === 'me') ? passOf(i)?.[1][k] || 0 : 0), 0);
  const passive = i => { const p = passOf(i); if (!p) return ''; const [k, n] = Object.entries(p[1])[0]; return `${p[0]}: ${k in OWN ? `${OWN[k](n)}. Works only when you carry it yourself` : `${k in HELD ? HELD[k](n) : Keep.fxWords({ fx: p[1] })}. Works when you or one of your soldiers carries it`}`; };
  const tell = i => { const p = passive(i); return words(i) + (p ? `. Special passive, ${p}` : ''); };
  const PER = { mor: .08, hit: .06, breath: .3, life: .2, guard: .3, prot: .7, dmg: .6 }; // what 1 of each is worth, beside 1 of strength
  const sum = i => { let n = 0; for (const k in i.fx) n += i.fx[k] * (PER[k] || 1); return n; };
  const worth = i => i.slot === 'relic' ? Crusade.base(i)?.price || 480 : Math.round(40 + Math.max(0, sum(i)) * 130);
  const ROOM = 60; // things in the strongbox, counting what is being carried
  const have = (s, o) => { s.vault ??= []; const i = { id: s.itemId = (s.itemId || 0) + 1, who: '', from: '', t: s.turn, ...o }; s.vault.push(i); if (s.vault.length > ROOM) { // a full strongbox: the least valuable thing that nobody carries is sold, and you are told
      const x = s.vault.filter(x => x !== i && !x.who && x.slot !== 'relic').sort((a, b) => worth(a) - worth(b))[0]; if (x) { s.vault = s.vault.filter(y => y !== x); (s.lostGear ??= []).push(x.name); add(s, 'silver', worth(x)); s.log.push({ t: s.turn, text: `The strongbox holds ${ROOM} things and is full, so the steward sold ${x.name.replace(/^The /, 'the ')} for ${G.coin(worth(x))}.` }); } } return i; };
  const say = i => `${/^(the|a|an) /i.test(i.name) ? i.name.replace(/^The /, 'the ') : i.name} is yours: ${i.what.replace(/^./, c => c.toLowerCase())}.`;
  function find(s, from, slot) { // a named thing that you do not own yet
    const own = all(s).map(i => i.name), a = LIST.filter(i => Ages.fits(s, i) && !own.includes(i.name) && !(s.lostGear || []).includes(i.name) && (!slot || i.slot === slot)); return a.length ? have(s, { ...Trove.draw(s, a), from }) : trophy(s, pick(s, ['a dead Fleming', 'an old crusader', 'nobody in particular']), 6);
  }
  function trophy(s, who, arms = 5) { // something taken from a beaten enemy, better if the enemy was better
    const q = clamp(arms, 2, 10) / 10, r = n => Math.round(n * (.7 + rnd(s) * .6) * 10) / 10, k = pick(s, ['weapon', 'weapon', 'shield', 'helm', 'body', 'horse']), own = `${who.replace(/^(the|an?) /i, x => x.toLowerCase()).replace(/^./, c => c.toUpperCase())}’s`;
    const o = { weapon: [pick(s, ['sword', 'axe', 'mace']), { att: r(.7 * q), hit: Math.round(8 * q), dmg: r(.8 * q) }, 'Good steel, and somebody else’s initials'], shield: ['shield', { def: r(.7 * q), guard: 1 }, 'You could paint over the beast on it. You have not'], helm: ['helmet', { def: r(.5 * q), prot: r(.5 * q) }, 'A little tight, but it was not made for you'], body: ['mail', { def: r(.7 * q), prot: r(.8 * q) }, 'Cleaned, mended, and best not thought about'], horse: ['horse', { shock: r(.9 * q), att: r(.3 * q) }, 'It looks round for somebody, every morning, for a month'] }[k];
    return have(s, { name: `${own} ${o[0]}`.slice(0, 60), slot: k, fx: o[1], what: o[2], from: 'Won in a fight' });
  }
  function give(s, id, who) { // hand a thing to yourself ('me'), a soldier ('m12') or the strongbox ('')
    const i = all(s).find(x => x.id === +id); if (!i) return 'It is not there.'; if (who && who !== 'me' && !War.man(s, who.slice(1))) return 'He has gone.';
    if (who) for (const x of held(s, who)) if (x.slot === i.slot) x.who = ''; i.who = who; if (who && who !== 'me') { const m = War.man(s, who.slice(1)); m.loyal = clamp(m.loyal + 6, 0, 100); } if (i.slot === 'horse' && s.ret) War.groom(s); return null;
  }
  function sell(s, id) { const i = all(s).find(x => x.id === +id); if (!i) return ''; const n = worth(i); s.vault = s.vault.filter(x => x !== i); if (i.slot === 'horse' && s.ret) War.groom(s); (s.lostGear ??= []).push(i.name); add(s, 'silver', n); if (i.slot === 'relic') { G.stat(s, 'piety', -5); return `Sold for ${G.coin(n)}. Piety −5. You do not look round.`; } return `Sold for ${G.coin(n)}. You will probably regret it.`; }
  const drop = (s, m) => { for (const i of held(s, 'm' + m.id)) i.who = ''; }; // a soldier has gone; his borrowed things come back
  const setup = s => { s.vault ??= []; };
  const valid = s => s.vault === undefined || Array.isArray(s.vault) && s.vault.length < 80 && s.vault.every(i => typeof i.name === 'string' && i.name.length < 80 && typeof i.what === 'string' && i.what.length < 200 && typeof i.who === 'string' && i.slot in SLOTS && Number.isFinite(i.id) && Object.entries(i.fx).every(([k, n]) => k in WORDS && Number.isFinite(n)));
  return { PER, boost, real, show, PASSIVES, passOf, passFx, duelFx, passive, tell, WORDS, TYPES, QUALITY, CAN, SLOTS, LIST, typeOf, weaponName, retype, words, all, held, fx, sum, worth, have, find, trophy, give, sell, say, drop, setup, valid, ROOM };
})();
if (typeof module !== 'undefined') { module.exports = Gear; globalThis.Gear = Gear; }
