// Petty Lord: improving the manor itself, and the crafts of each hamlet.
// Eleven pairs of manor works shut each other out. In a hamlet every choice shuts out its rivals.
const Keep = (() => {
  const G = Game, { add, stat, clamp } = G, by = (a, k) => a.reduce((o, x) => (o[x[k]] = x, o), {});
  // id, name, group, pence, timber, seasons to build, effects, words, {or: rival, hall: least hall, from: year, need: another work}
  const W = (id, name, group, cost, timber, time, fx, what, o = {}) => ({ id, name, group, cost, timber, time, fx, what, ...o });
  const LIST = [
    // the eleven pairs that shut each other out (or). Both halves of a pair are in the same group
    W('spears', 'Armoury of spears', 'War', 120, 4, 1, { spear: .4, men: 2 }, 'A rack for every man, and farmers can borrow one', { or: 'swords' }),
    W('swords', 'Armoury of swords', 'War', 170, 3, 1, { sword: .45 }, 'Good steel, oiled every Friday', { or: 'spears' }),
    W('bows', 'Bowyer and butts', 'War', 90, 6, 1, { bow: .35, learn: .02 }, 'Straight arrows, and practice on Sundays', { or: 'crossbows' }),
    W('crossbows', 'Crossbow loft', 'War', 190, 5, 1, { bow: .7, silver: -16 }, 'Archers hit far harder, but strings and bolts must be bought every year', { or: 'bows' }),
    W('drawbridge', 'Drawbridge', 'Walls', 180, 8, 2, { def: 6 }, 'Nobody comes in unless you say so', { or: 'opengate' }),
    W('opengate', 'Great carved gateway', 'Walls', 200, 8, 2, { stand: 2, silver: 20 }, 'Pedlars, pilgrims and guests are drawn to it', { or: 'drawbridge' }),
    W('curtain', 'High castle walls', 'Walls', 620, 10, 4, { def: 14, stand: 1 }, 'Stone, thirty feet high. The best defence there is', { or: 'earthwork', hall: 1 }),
    W('earthwork', 'Great bank and ditch', 'Walls', 260, 6, 3, { def: 8, men: 4 }, 'Cheap, ugly and hard to climb. Your own people learn to hold it', { or: 'curtain' }),
    W('round', 'Round guard towers', 'Walls', 480, 8, 3, { def: 10, eye: .04 }, 'No corners to knock off, and a long view', { or: 'square', hall: 1 }),
    W('square', 'Square guard towers', 'Walls', 430, 10, 3, { def: 6, cap: 5 }, 'Four floors, and room for five more soldiers', { or: 'round', hall: 1 }),
    W('destriers', 'Stable for war horses', 'War', 280, 8, 2, { horse: .5 }, 'Everyone who fights mounted hits harder', { or: 'stud' }),
    W('stud', 'Breeding stud', 'War', 260, 8, 2, { silver: 55 }, 'Sells good foals every year', { or: 'destriers' }),
    W('hearth', 'Great open hearth', 'Comfort', 70, 3, 1, { loyal: 2, morale: 1 }, 'The whole village can get warm at it, and does', { or: 'chimneys' }),
    W('chimneys', 'Fireplaces and chimneys', 'Comfort', 150, 3, 1, { stand: 1, health: .1 }, 'No smoke in the eyes, and fewer coughs', { or: 'hearth' }),
    W('battles', 'Tapestries of great battles', 'Finery', 220, 0, 1, { stand: 1, morale: 3 }, 'Your soldiers look at them during dinner', { or: 'saints' }),
    W('saints', 'Tapestries of the saints', 'Finery', 220, 0, 1, { piety: 2, loyal: 1 }, 'Rather more arrows than you expected', { or: 'battles' }),
    W('shrine', 'Shrine with a relic', 'Faith', 240, 2, 2, { piety: 3, silver: 14 }, 'Part of a saint. Pilgrims leave pennies', { or: 'scriptory' }),
    W('scriptory', 'Chaplain’s library', 'Faith', 260, 3, 2, { wits: 1, piety: 1 }, 'Eleven books. Children of the house grow up cleverer', { or: 'shrine' }),
    W('winecellar', 'Wine cellar', 'Power', 190, 4, 1, { stand: 2, kin: 1 }, 'Guests stay longer, and remember it kindly', { or: 'dungeon' }),
    W('dungeon', 'Dungeon', 'Power', 210, 4, 2, { ransom: .25, guard: .1 }, 'Cold, dark and well known for it', { or: 'winecellar' }),
    W('commons', 'Hall open to everyone', 'Comfort', 130, 6, 1, { loyal: 3, silver: -12 }, 'Anyone may eat at your table on Sunday', { or: 'solar' }),
    W('solar', 'Private solar', 'Comfort', 170, 6, 1, { kin: 3, guard: .12 }, 'A warm room with a lock, for the family alone', { or: 'commons' }),
    // the rest can all be built together
    W('yardwell', 'Well in the yard', 'Comfort', 50, 1, 1, { health: .06, def: 1 }, 'Clean water, even in a siege'),
    W('latrine', 'Latrine tower', 'Comfort', 80, 2, 1, { health: .08 }, 'Nobody will thank you, but everybody will live longer'),
    W('bath', 'Bath house', 'Comfort', 110, 4, 1, { health: .05, kin: 1 }, 'Hot water every Saturday'),
    W('beds', 'Feather beds', 'Comfort', 70, 2, 1, { kin: 1, health: .02 }, 'The end of straw'),
    W('linens', 'Fine linens and furs', 'Comfort', 120, 0, 1, { child: .2, kin: 1 }, 'Soft, white and very hard to wash. The children sleep warm'),
    W('nursery', 'Nursery', 'Comfort', 90, 3, 1, { child: .4 }, 'Far fewer small coffins'),
    W('infirmary', 'Infirmary and herb room', 'Comfort', 160, 3, 1, { health: .1, heal: 1 }, 'Wounded soldiers mend a season sooner'),
    W('schoolroom', 'Schoolroom', 'Faith', 130, 3, 1, { wits: 1 }, 'Latin, sums and staring out of the window'),
    W('kitchen', 'Stone kitchen', 'Food', 100, 3, 1, { food: 2 }, 'The hall eats 2 bushels fewer a season'),
    W('bakehouse', 'Bakehouse', 'Food', 60, 2, 1, { food: 1, loyal: 1 }, 'The smell reaches the fields at about ten'),
    W('smokehouse', 'Smokehouse', 'Food', 55, 3, 1, { food: 1, store: 500 }, 'Ham in March. Only 4% of your meat spoils each season, not 12%'),
    W('herbs', 'Herb garden', 'Food', 35, 0, 1, { health: .04 }, 'Sage, rue, and something the cook will not explain'),
    W('orchard', 'Orchard', 'Food', 60, 0, 2, { food: 1, silver: 8 }, 'Apples, and boys in the apple trees'),
    W('bees', 'Beehives', 'Food', 25, 1, 1, { silver: 8, piety: .5 }, 'Honey for you and wax for the church'),
    W('dovecote', 'Dovecote', 'Food', 65, 2, 1, { food: 2, loyal: -.5 }, 'Pies for you. The doves eat your neighbours’ grain'),
    W('warren', 'Rabbit warren', 'Food', 50, 1, 1, { food: 1, silver: 6 }, 'It looks after itself. That is the trouble with it'),
    W('deerpark', 'Deer park', 'Food', 340, 12, 2, { stand: 2, food: 2 }, 'Hunting on your own land brings 8 or 9 joints of meat, not 4 or 5, and never fails', { hall: 1 }),
    W('barracks', 'Barracks', 'Soldiers', 160, 8, 2, { cap: 6 }, 'Room for six more soldiers'),
    W('yard', 'Training yard', 'Soldiers', 90, 4, 1, { learn: .06 }, 'Soldiers learn faster'),
    W('forge', 'Armourer’s forge', 'Soldiers', 200, 4, 2, { gear: .2 }, 'Your own smith, and your own prices'),
    W('tiltyard', 'Tiltyard', 'War', 210, 8, 2, { horse: .15, stand: 1 }, 'A long fence with sand on both sides', { hall: 1 }),
    W('loops', 'Arrow loops', 'Walls', 90, 1, 1, { def: 3 }, 'Thin windows with a purpose'),
    W('portcullis', 'Portcullis', 'Walls', 140, 3, 1, { def: 4, guard: .05 }, 'It drops very fast. Mind the cat'),
    W('wallwalk', 'Covered wall walk', 'Walls', 150, 8, 1, { def: 4, bow: .15 }, 'Defenders stay dry, and stay up there', { any: ['curtain', 'earthwork'] }),
    W('postern', 'Hidden back gate', 'Walls', 80, 2, 1, { guard: .08 }, 'Three people know about it. Four, now'),
    W('beacon', 'Beacon', 'Walls', 45, 4, 1, { men: 4 }, 'When it is lit, people come'),
    W('kennels', 'Kennels', 'War', 60, 3, 1, { guard: .08, food: .5 }, 'Very little gets past eleven dogs'),
    W('strongroom', 'Strongroom', 'Power', 130, 2, 1, { save: 1 }, 'One door, three locks and no windows'),
    W('counting', 'Counting house', 'Power', 180, 4, 1, { trade: .05 }, 'Your clerks know what everything is worth'),
    W('courtroom', 'Manor courtroom', 'Power', 110, 5, 1, { silver: 18, stand: .5 }, 'Justice, with benches'),
    W('muniment', 'Charter room', 'Power', 90, 2, 1, { stand: .5, works: .02 }, 'Every promise anyone ever made you, in a box'),
    W('guesthall', 'Guest hall', 'Power', 150, 8, 1, { stand: 2, silver: -8 }, 'A bed for any traveller with a good story'),
    W('mews', 'Falcon mews', 'Power', 120, 3, 1, { stand: 1, food: 1 }, 'A hawk on the fist makes anyone look taller'),
    W('plate', 'Silver plate', 'Finery', 300, 0, 1, { stand: 2 }, 'Kept on a shelf where visitors must walk past it'),
    W('glass', 'Glass windows', 'Finery', 280, 0, 1, { stand: 2, health: .02 }, 'You can see out. More to the point, others can see in', { hall: 1 }),
    W('painted', 'Painted chamber', 'Finery', 170, 0, 1, { stand: 1, piety: 1 }, 'Stars on the ceiling, and Saint Mark’s lion, slightly cross-eyed'),
    W('tiles', 'Tiled floors', 'Finery', 160, 0, 1, { stand: 1, health: .02 }, 'No more rushes, and no more what was in the rushes'),
    W('gallery', 'Musicians’ gallery', 'Finery', 150, 8, 1, { stand: 1, loyal: 1 }, 'They are nearly in tune'),
    W('dais', 'High seat on a dais', 'Finery', 90, 3, 1, { stand: 1, ransom: .1 }, 'You sit eight inches higher than the truth'),
    W('leadroof', 'Lead roof', 'Finery', 320, 4, 2, { stand: 1, health: .04 }, 'After all these years, it does not let in the rain', { hall: 1 }),
    W('banners', 'Banners and painted shields', 'Finery', 60, 1, 1, { morale: 2 }, 'Everybody stands up a little straighter'),
    W('clock', 'Great clock', 'Finery', 520, 4, 2, { stand: 3 }, 'It strikes the hours, or thereabouts', { from: 1350, hall: 1 }),
    // each of these is opened by a master craft in a hamlet, and stands in the tab that fits what it does
    W('vaulted', 'Iron-doored treasury', 'Power', 420, 4, 2, { save: 1, silver: 60, guard: .1 }, 'Other lords pay to keep their valuables behind your door', { craft: 'chest' }),
    W('belltower', 'Great bell tower', 'Faith', 400, 10, 2, { happy: 6, loyal: 2, men: 4 }, 'Heard in every hamlet you own, for work, feasts and danger', { craft: 'carillon' }),
    W('swordhall', 'Hall of named swords', 'War', 460, 6, 2, { sword: .35, morale: 4, stand: 2 }, 'Every blade on the wall has a story, and some of the stories are true', { craft: 'master' }),
    W('steelguard', 'Steel guardhouse', 'Soldiers', 480, 8, 2, { cap: 8, gear: .15, guard: .15 }, 'Room for eight more soldiers, in better armour than most lords', { craft: 'harness' }),
    W('ridingschool', 'Riding school', 'War', 440, 10, 2, { horse: .35, learn: .06 }, 'Forty horses turning at once, on purpose', { craft: 'war' }),
    W('royalstud', 'Royal stud', 'War', 460, 10, 2, { silver: 90, stand: 2, horse: .15 }, 'The king buys here, and usually pays', { craft: 'charger' }),
    W('longbutts', 'Long archery range', 'War', 380, 8, 1, { bow: .45, men: 6, learn: .03 }, 'Two hundred and twenty paces, uphill, every Sunday', { craft: 'yew' }),
    W('trebuchet', 'Trebuchet tower', 'Walls', 520, 14, 3, { def: 16, men: 10 }, 'It throws a cow four hundred paces. Nobody has asked why you know this', { craft: 'siege' }),
    W('carvedhall', 'Hall of carved kings', 'Finery', 420, 14, 2, { stand: 4, kin: 2 }, 'Every king of England in oak, with a space at the end', { craft: 'carve' }),
    W('waggonyard', 'Great wagon yard', 'Power', 400, 12, 2, { trade: .15, silver: 30 }, 'Everything your hamlets make sells for more', { craft: 'wagon' }),
    W('mausoleum', 'Alabaster family tomb', 'Faith', 450, 2, 2, { piety: 3, stand: 2, kin: 2 }, 'Your ancestors, much better looking than they were', { craft: 'alab' }),
    W('keep', 'Vaulted great keep', 'Walls', 620, 12, 4, { def: 20, cap: 6, stand: 2 }, 'Walls twelve feet thick, and a very small front door', { craft: 'vault' }),
    W('goldroom', 'Gilded leather chamber', 'Finery', 400, 2, 1, { stand: 4, kin: 1 }, 'Guests lower their voices when they walk in', { craft: 'gilt' }),
    W('marchcamp', 'Marching camp', 'Soldiers', 400, 10, 2, { learn: .08, cap: 6, morale: 3 }, 'Your men can walk to Wales and still be able to fight when they arrive', { craft: 'march_boot' }),
    W('library', 'Great library', 'Faith', 460, 6, 2, { wits: 2, piety: 2, stand: 2 }, 'Two hundred books, each on its own chain', { craft: 'script' }),
    W('hospital', 'Hospital of Saint Giles', 'Comfort', 440, 8, 2, { health: .2, heal: 1, child: .2, happy: 4 }, 'Clean beds, open windows and a monk who washes his hands', { craft: 'physic' }),
    W('kingarmoury', 'King’s own armoury', 'Soldiers', 960, 10, 3, { cap: 6, gear: .1, sword: .2, spear: .2, bow: .2, horse: .2, morale: 2 }, 'He keeps his second-best helmet here. It is much better than your best one', { craft: 'kingarms' }),
    W('fieldofbanners', 'Field of banners', 'Soldiers', 900, 14, 2, { cap: 10, men: 10, learn: .06, morale: 3, stand: 2 }, 'On a windy day it can be heard two villages away', { craft: 'host' }),
    W('physicgarden', 'Physic garden', 'Comfort', 900, 6, 2, { health: .15, child: .15, happy: 5, loyal: 1, piety: 1 }, 'Everything in it cures something, except the bed by the gate, which is locked', { craft: 'kphysic' }),
    W('throneroom', 'Golden throne room', 'Finery', 960, 8, 3, { stand: 4, trade: .08, silver: 60, kin: 2, happy: 3 }, 'You have told everyone that the throne is for the king, if he visits. He has not visited, and it is worn', { craft: 'throne' }),
    // room for goods: the stores hold ROOM items, and each step here adds to that. Each step needs the one before
    W('undercroft', 'Vaulted undercroft', 'Stores', 150, 4, 1, { store: 1000 }, 'Cool, dark, and dry at one end', { stock: 1 }),
    W('tithebarn', 'Aisled great barn', 'Stores', 480, 16, 2, { store: 1500 }, 'So long that the swallows at one end have never met those at the other', { stock: 1, step: 'undercroft' }),
    W('storehouse', 'Stone storehouse', 'Stores', 1400, 12, 3, { store: 2000 }, 'Three floors, a hoist, and a clerk who counts everything twice', { stock: 1, step: 'tithebarn' }),
    W('cellars', 'Rock-cut cellars', 'Stores', 3200, 18, 4, { store: 2000 }, 'Nobody has found the end of them, and one man is still looking', { stock: 1, step: 'storehouse' }),
    W('warehouses', 'Walled warehouse yard', 'Stores', 7200, 30, 6, { store: 2500 }, 'A street of doors, all of them locked, and all of the keys on one ring', { stock: 1, step: 'cellars' }),
    // the silver mine: only for a manor where silver has been found (s.flags.vein, see t_silver in woe.js). Each step needs the one before. ore: pence every season
    W('pits', 'Silver pits', 'Silver', 240, 6, 1, { ore: 240 }, 'Three holes, a ladder and a great many buckets', { vein: 1 }),
    W('shaft', 'Timbered shaft', 'Silver', 480, 14, 2, { ore: 240 }, 'Sixty feet down, with a wheel to lift the water out', { vein: 1, step: 'pits' }),
    W('smelter', 'Smelting furnaces', 'Silver', 840, 8, 3, { ore: 240 }, 'Two men and a bellows each. They are never allowed to go out', { vein: 1, step: 'shaft' }),
    W('refinery', 'Refining house', 'Silver', 1440, 10, 4, { ore: 480 }, 'The lead goes one way, and the silver stays behind, looking up at you', { vein: 1, step: 'smelter' }),
  ];
  // loads of stone. Everything else is wood, cloth or plaster
  const STONE = { undercroft: 3, tithebarn: 4, storehouse: 14, cellars: 10, warehouses: 24, curtain: 20, round: 12, square: 12, wallwalk: 3, loops: 2, postern: 2, opengate: 6, hearth: 1, chimneys: 3, shrine: 2, dungeon: 6, winecellar: 4, yardwell: 1, latrine: 3, bath: 2, infirmary: 2, kitchen: 4, bakehouse: 2, barracks: 3, forge: 2, strongroom: 4, counting: 2, courtroom: 2, muniment: 1, tiles: 3,
    vaulted: 8, belltower: 10, swordhall: 6, steelguard: 8, trebuchet: 6, mausoleum: 4, keep: 24, library: 5, hospital: 6, kingarmoury: 12, fieldofbanners: 2, physicgarden: 4, throneroom: 10, shaft: 4, smelter: 10, refinery: 14 };
  for (const w of LIST) w.stone = STONE[w.id] || 0;
  const WORKS = by(LIST, 'id'), GROUPS = ['War', 'Soldiers', 'Walls', 'Comfort', 'Food', 'Power', 'Faith', 'Finery', 'Stores', 'Silver'], shown = s => LIST.filter(w => !w.vein || s.flags.vein > 0), groups = s => GROUPS.filter(g => g !== 'Silver' || s.flags.vein > 0);
  const LODE = LIST.reduce((n, w) => n + (w.fx.ore || 0), 0), mined = s => { let n = 0; for (const w of LIST) if (w.vein) { if (!s.keep?.built[w.id]) break; n += w.fx.ore; } return n; }; // pulling down one step stops every step after it
  // ---- the stores: goods, seed and wares together. Money, animals and gear do not count
  const ROOM = 1000, GRANARY = 1000, FULL_ROOM = ROOM + GRANARY + LIST.reduce((n, w) => n + (w.fx.store || 0), 0), BEASTS = ['pigs', 'sheep', 'oxen'], GOOD = Object.keys(G.GOODS).filter(g => !BEASTS.includes(g)), sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const room = s => { if (s.easy?.food) return 1e6; let n = ROOM + (s.built.granary ? GRANARY : 0); for (const w of LIST) if (w.fx.store && !w.stock && s.keep?.built[w.id]) n += w.fx.store; for (const w of LIST) if (w.stock) { if (!s.keep?.built[w.id]) break; n += w.fx.store; } return n; };
  const roomier = s => [s.built.granary ? '' : 'a granary, ', s.keep?.built.smokehouse ? '' : 'a smokehouse, '].join('').replace(/, $/, ', or '); // what makes more room, apart from the works under Stores
  const stored = s => G.r1(GOOD.reduce((n, g) => n + (s[g] || 0), 0) + (s.seedcorn || 0) + sum(s.crops?.seeds) + sum(s.wares));
  // what does not fit at the end of a season: the steward sells it from the biggest pile, for 80% of the village price. The price falls as he sells, but never by more than half. The first time, a save from before there was a limit gets the whole 80% for all of it
  function overflow(s, say) {
    const first = !s.flags.stores, out = {}; s.flags.stores = 1; let over = stored(s) - room(s), got = 0; if (over < .05) return;
    const piles = [...GOOD.map(g => ({ o: s, k: g, name: G.GOODS[g].name.toLowerCase(), p: G.sellAt(s, 'village', g), at: () => G.sellAt(s, 'village', g), sold: n => { s.market.village[g] *= Math.pow(1 - G.GOODS[g].drop[0] / 100, n); } })), ...Object.keys(s.wares).map(k => { const at = () => CRAFT[k].value * demand(s, k) * (1 + fx(s, 'trade')); return { o: s.wares, k, name: CRAFT[k].make, p: at(), at, sold: n => { s.demand[k] = demand(s, k) * Math.pow(chain(k).drop, n); } }; })];
    piles.sort((a, b) => b.o[b.k] - a.o[a.k]); for (let i = 0; i < 20000 && over > .049; i++) { for (let j = 0; j + 1 < piles.length && piles[j + 1].o[piles[j + 1].k] > piles[j].o[piles[j].k]; j++) [piles[j], piles[j + 1]] = [piles[j + 1], piles[j]]; const x = piles[0], n = Math.min(over, 1, x.o[x.k]); if (n <= 0) break; got += n * .8 * (first ? x.p : Math.max(x.at(), x.p / 2)); if (!first) x.sold(n); x.o[x.k] -= n; over -= n; out[x.k] = (out[x.k] || 0) + n; }
    for (const x of piles) if (x.o[x.k]) x.o[x.k] = G.r1(x.o[x.k]); got = Math.round(got); add(s, 'silver', got); const L = Object.entries(out).sort((a, b) => b[1] - a[1]).map(([k, n]) => { const g = G.GOODS[k], m = G.r1(n); return `${m.toLocaleString('en-GB')} ${g ? k === 'clothes' ? 'suits of' : `${g.unit}${m === 1 ? '' : 's'} of` : 'of the'} ${g ? g.name.toLowerCase() : CRAFT[k].make}`; });
    say(`Your stores are full: they hold ${room(s).toLocaleString('en-GB')} items. The steward sold what did not fit for ${G.coin(got)}: ${L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0]}.${room(s) < FULL_ROOM ? ` You can make more room ${roomier(s) && `with ${roomier(s)}`}under Buildings, Stores.` : ''}`, 'bad');
  }
  const raised = s => new Set((s.lands || []).flatMap(l => l.craft ? lineage(l.craft) : [])); // every craft building in the fiefdom, once each
  // works, crafts and the passives of Storied soldiers all add up here
  // a serf at the manor who has learned the trade of a chain goes round the hamlets that work in it. step: a further help from the four buff chains, for each step that your furthest hamlet has reached
  const EXTRA = .25, TRADES = { brewer: { chain: 'barn' }, weaver: { chain: 'fold' }, glassmaker: { chain: 'clay' }, goldsmith: { chain: 'assay' }, silkworker: { chain: 'silk' }, armourer: { chain: 'bloom', step: { gear: .03 } }, groom: { chain: 'graze', step: { horse: .04 } }, mason: { chain: 'camp', step: { def: 2 } }, scribe: { chain: 'hide', step: { health: .03 } }, artificer: { chain: 'court', step: { gear: .01, def: 1, health: .01, happy: .5 } } };
  const TRADE = Object.fromEntries(Object.entries(TRADES).map(([k, t]) => [t.chain, k])), master = (s, ch) => G.has(s, TRADE[ch]), steps = (s, ch) => Math.max(0, ...(s.lands || []).filter(l => l.craft && line(l.craft) === ch).map(l => tier(l.craft)));
  const taught = (s, k) => { let n = 0; for (const j in TRADES) { const t = TRADES[j], x = t.step?.[k]; if (x && G.has(s, j)) n += x * steps(s, t.chain); } return n; };
  const fx = (s, k) => { if (!s.keep) return 0; let n = 0; for (const id in s.keep.built) n += WORKS[id]?.fx[k] || 0; for (const id of raised(s)) n += CRAFT[id]?.fx[k] || 0; return n + taught(s, k) + War.knackFx(s, k) + (typeof Crusade === 'undefined' ? 0 : Crusade.relicFx(s, k)) + Gear.passFx(s, k) + (typeof Cathedral === 'undefined' ? 0 : Cathedral.fx(s, k)); };
  // plain words for what a craft building does for everyone
  const pct = n => Math.round(n * 100) + '%', SAY = { store: n => `room for ${n.toLocaleString('en-GB')} more items in your stores`, men: n => `your lands raise ${n} more ${n === 1 ? 'man' : 'men'}`, plough: n => `field work +${pct(n)}`, food: n => `the hall eats ${n} bushel${n === 1 ? '' : 's'} fewer a season`, gear: n => `arms and armour cost ${pct(n)} less`, spear: n => `strength +${G.r1(n * 100) / 100} for each spearman`, sword: n => `strength +${G.r1(n * 100) / 100} for each man-at-arms and knight`, bow: n => `strength +${G.r1(n * 100) / 100} for each archer`, horse: n => `strength +${G.r1(n * 100) / 100} for each mounted man`, eye: () => 'you can see the enemy’s orders in battle', ransom: n => `ransoms are ${pct(n)} larger`, guard: n => `plots against you fail ${pct(n)} more often`, save: () => 'thieves find 50% less', happy: n => `happiness +${n} in every hamlet`, morale: n => `spirit +${G.r1(n * .8)} in battle`, silver: n => `${G.coin(n)} more a year`, ore: n => `+${G.coin(n)} every season`, piety: n => `piety +${n} a year`, def: n => `defence +${n}`, timber: n => `+${n} load${n > 1 ? 's' : ''} of timber every season`, stone: n => `+${n} load${n > 1 ? 's' : ''} of stone every season`, works: n => `manor works cost ${pct(n)} less`, trade: n => `all wares sell for ${pct(n)} more`, court: n => `every neighbouring lord who is not at feud with you likes you ${n} points more each year`, kin: n => `your family’s love for you +${n} a year`, stand: n => `standing +${G.r1(n * .6)} a year`, health: n => `${pct(n)} fewer deaths in the family`, wits: n => `wits +${n} for each child who comes of age`, heal: () => 'the wounded mend 1 season sooner', learn: n => `+${pct(n)} chance a season that a drilled soldier gains skill`, child: n => `${pct(n)} fewer child deaths`, loyal: n => `loyalty +${n} a year`, cap: n => `room for ${n} more soldiers` };
  const fxWords = c => Object.entries(c.fx).filter(([, n]) => n).map(([k, n]) => SAY[k](n)).join(', ');
  const total = ids => ids.reduce((o, id) => { for (const [k, n] of Object.entries(CRAFT[id].fx)) o.fx[k] = (o.fx[k] || 0) + n; return o; }, { fx: {} });
  const opens = id => LIST.filter(w => w.craft === id);
  const crews = s => s.cheat ? 9 : 1 + (s.hall >= 2 ? 1 : 0);
  const priceOf = (s, w) => Math.round(w.cost * (1 - Math.min(.4, fx(s, 'works'))));
  function why(s, w) { // what stands in the way, if anything
    if (s.keep.built[w.id]) return 'Built'; if (s.keep.work.some(x => x.id === w.id)) return 'Being built';
    if (w.vein && !(s.flags.vein > 0)) return 'No silver has been found on your land'; if (w.step && !s.keep.built[w.step]) return `Needs the ${WORKS[w.step].name.toLowerCase()} first`;
    if (w.or && (s.keep.built[w.or] || s.keep.work.some(x => x.id === w.or))) return `You chose the ${WORKS[w.or].name.toLowerCase()}. To build this, ${s.keep.built[w.or] ? 'pull that down' : 'cancel that'} first`;
    if (w.hall && s.hall < w.hall) return `Needs a ${Fief.HALLS[w.hall].name.toLowerCase()}`; if (w.from && G.year(s) < w.from) return 'Nobody has thought of it yet';
    if (w.craft && !raised(s).has(w.craft)) return `Needs a hamlet with this craft: ${CRAFT[w.craft].name.toLowerCase()}`;
    if (w.any && !w.any.some(k => s.keep.built[k])) return 'Needs walls or a bank first'; if (s.keep.work.length >= crews(s)) return 'Your masons are busy';
    return G.missing(s, { silver: priceOf(s, w), timber: w.timber, stone: w.stone });
  }
  function build(s, id) { const w = WORKS[id], n = w && why(s, w); if (!w) return 'No such thing.'; if (n) return n + '.'; add(s, 'silver', -priceOf(s, w)); add(s, 'timber', -w.timber); add(s, 'stone', -w.stone); s.keep.work.push({ id, left: w.time, t: s.turn, paid: priceOf(s, w), stone: w.stone }); return null; }
  function cancel(s, id) { const w = s.keep.work.find(x => x.id === id); if (!w) return null; const full = w.t === s.turn; s.keep.work = s.keep.work.filter(x => x !== w); if (full) { add(s, 'silver', w.paid); add(s, 'timber', WORKS[id].timber); add(s, 'stone', w.stone || 0); } return `The masons put down their tools. ${full ? `You have your ${G.coin(w.paid)} and materials back.` : 'What you spent is gone.'}`; }
  const BACK = .3, part = n => Math.floor(n * BACK + 1e-9); // the share of the cost that you get back when you pull something down
  const backOf = (s, w) => ({ silver: part(priceOf(s, w)), timber: part(w.timber || 0), stone: part(w.stone || 0) }), backWords = b => [G.coin(b.silver), b.timber && `${b.timber} timber`, b.stone && `${b.stone} stone`].filter(Boolean).join(', ');
  function pull(s, id) { if (!s.keep.built[id]) return; const b = backOf(s, WORKS[id]); delete s.keep.built[id]; stat(s, 'standing', -1); for (const k in b) if (b[k]) add(s, k, b[k]); return `The ${WORKS[id].name.toLowerCase()} is gone. You got back ${backWords(b)}. You can build something else there now.`; }

  // ================= THE CRAFTS OF THE HAMLETS =================
  // Ten chains, each four buildings deep: one start, two branches, four crafts, four masters.
  // Five chains are for money. The other five earn little, but strengthen the whole fiefdom and open special works at the manor.
  // cost: pence to raise each step. speed: how fast it works. drop: how far each sale pushes the price down.
  const CHAINS = {
    barn:  { name: 'Food and drink', kind: 'money', level: 'Low profit', cost: [0, 50, 130, 300, 650], speed: 1, drop: .985, stuff: 'grain, milk and honey' },
    fold:  { name: 'Textiles', kind: 'money', level: 'Low profit', cost: [0, 70, 180, 420, 950], speed: 1, drop: .985, stuff: 'wool, flax and dye' },
    clay:  { name: 'Pottery and glass', kind: 'money', level: 'Medium profit', cost: [0, 130, 360, 900, 2100], speed: .75, drop: .98, stuff: 'sand, ash and lead' },
    assay: { name: 'Jewellery', kind: 'money', level: 'High profit', cost: [0, 240, 700, 2000, 5000], speed: .45, drop: .97, stuff: 'silver, gold and gems' },
    silk:  { name: 'Silk and spices', kind: 'money', level: 'Highest profit', cost: [0, 600, 1800, 5500, 14000], speed: .4, drop: .96, stuff: 'raw silk, saffron and spices from the East' },
    bloom: { name: 'Iron and arms', kind: 'buff', level: 'Army and safety', cost: [0, 50, 120, 280, 620], speed: 1, drop: .985, stuff: 'ore and charcoal' },
    graze: { name: 'Horses and engines', kind: 'buff', level: 'Army and siege', cost: [0, 50, 120, 280, 620], speed: 1, drop: .985, stuff: 'hay, ash wood and rope' },
    camp:  { name: 'Timber and stone', kind: 'buff', level: 'Building and defence', cost: [0, 50, 120, 280, 620], speed: 1, drop: .985, stuff: 'saws, wedges and carting' },
    hide:  { name: 'Leather and books', kind: 'buff', level: 'Health, faith and learning', cost: [0, 50, 120, 280, 620], speed: 1, drop: .985, stuff: 'skins, oak bark and ink' },
    court: { name: 'Royal workshops', kind: 'buff', level: 'Best at everything', cost: [0, 300, 900, 2400, 6000], speed: 1, drop: .985, stuff: 'fine cloth, gilded metal and carved work' },
  };
  // id, building, product, price, materials in each one, parent, what it does for the whole fiefdom
  const C = (id, name, make, value, mat, parent, fx = {}) => ({ id, name, make, value, mat, parent, fx });
  // of two buildings with the same parent, neither may be better in every way: checked by design/fault-check/branches.cjs
  const TREE = [
    C('barn', 'Threshing barn', 'fine flour', 3, 1), C('malt', 'Malthouse', 'small ale', 5, 1, 'barn'), C('dairy', 'Dairy', 'salted butter', 5, 1, 'barn'),
    C('brew', 'Brewery', 'strong beer', 12, 3, 'malt'), C('mead', 'Mead hall', 'mead', 12, 4, 'malt'), C('cheese', 'Cheese cellar', 'hard cheese', 11, 3, 'dairy'), C('smoke', 'Smoking house', 'smoked bacon', 12, 3, 'dairy'),
    C('march', 'Master brewhouse', 'spiced March beer', 21, 5, 'brew'), C('still', 'Cordial makers', 'spiced metheglin', 23, 6, 'mead'), C('blue', 'Cave cellars', 'blue cheese', 22, 5, 'cheese'), C('ham', 'Honey smokery', 'honeyed hams', 22, 6, 'smoke'),

    C('fold', 'Sheepfolds', 'raw fleeces', 4, 1), C('weave', 'Weaving sheds', 'homespun cloth', 8, 2, 'fold'), C('flax', 'Flax ponds', 'linen thread', 8, 2, 'fold'),
    C('fuller', 'Fulling mill', 'broadcloth', 18, 4, 'weave'), C('loom', 'Tapestry looms', 'wall hangings', 18, 5, 'weave'), C('bleach', 'Bleaching green', 'white linen', 17, 4, 'flax'), C('sail', 'Sail and rope walk', 'sailcloth', 18, 4, 'flax'),
    C('scarlet', 'Scarlet dyeworks', 'scarlet cloth', 35, 9, 'fuller'), C('arras', 'Great tapestry house', 'storied tapestries', 37, 9, 'loom'), C('needle', 'Embroidery room', 'gold-thread vestments', 38, 10, 'bleach'), C('tent', 'Pavilion makers', 'war pavilions', 34, 8, 'sail'),

    C('clay', 'Clay and sand pits', 'potting clay', 5, 1), C('pot', 'Pottery', 'cooking pots', 15, 4, 'clay'), C('sand', 'Glass furnace', 'glass beads', 16, 5, 'clay'),
    C('tile', 'Tilery', 'roof tiles', 36, 9, 'pot'), C('jug', 'Glazing kiln', 'glazed jugs', 37, 9, 'pot'), C('glaze', 'Glasshouse', 'window glass', 40, 10, 'sand'), C('goblet', 'Glassblowers', 'drinking glasses', 41, 10, 'sand'),
    C('floor', 'Painted tile works', 'painted floor tiles', 80, 18, 'tile'), C('feast', 'Master potter', 'green feast ware', 78, 17, 'jug'), C('stain', 'Stained glass works', 'stained glass', 90, 21, 'glaze'), C('enamel', 'Enamelled glass works', 'painted goblets', 88, 20, 'goblet'),

    C('assay', 'Silver refiner', 'fine silver wire', 14, 4), C('smithe', 'Silversmith', 'silver brooches', 48, 12, 'assay'), C('amber', 'Bead and amber cutter', 'amber necklaces', 46, 11, 'assay'),
    C('ring', 'Goldsmith', 'gold rings', 116, 26, 'smithe'), C('cup', 'Plate worker', 'silver cups', 117, 25, 'smithe'), C('garnet', 'Gem cutter', 'cut garnets', 118, 26, 'amber'), C('ivory', 'Ivory carver', 'ivory combs', 118, 24, 'amber'),
    C('circlet', 'Royal goldsmith', 'jewelled circlets', 275, 55, 'ring'), C('chalice', 'Altar goldsmith', 'jewelled chalices', 260, 50, 'cup'), C('jewel', 'Master jeweller', 'great pendants', 280, 56, 'garnet'), C('casket', 'Reliquary makers', 'golden reliquaries', 265, 52, 'ivory'),

    C('silk', 'Silk winders', 'silk thread', 40, 11), C('ribbon', 'Ribbon weavers', 'silk ribbons', 122, 32, 'silk'), C('spice', 'Spice grinders', 'ground pepper', 128, 34, 'silk'),
    C('damask', 'Silk looms', 'patterned silk', 305, 74, 'ribbon'), C('veil', 'Veil makers', 'silk veils', 300, 72, 'ribbon'), C('perfume', 'Perfumers', 'rose water', 312, 76, 'spice'), C('saffron', 'Saffron drying house', 'dried saffron', 308, 75, 'spice'),
    C('samite', 'Cloth-of-gold looms', 'cloth of gold', 720, 142, 'damask'), C('robe', 'Royal robe makers', 'coronation robes', 745, 150, 'veil'), C('balsam', 'Master perfumers', 'balsam in silver jars', 710, 140, 'perfume'), C('sugar', 'Sugar bakers', 'sugar castles', 725, 145, 'saffron'),

    C('bloom', 'Bloomery', 'iron blooms', 1, 0.5, undefined, { men: 1 }), C('tool', 'Tool smithy', 'ploughshares', 2, 1, 'bloom', { food: 2 }), C('arm', 'Weapon smithy', 'spearheads', 2, 1, 'bloom', { gear: .12, spear: .1 }),
    C('lock', 'Locksmith', 'locks and keys', 4, 1, 'tool', { guard: .1, save: 1 }), C('bell', 'Bell founder', 'hand bells', 4, 1, 'tool', { happy: 3 }), C('blade', 'Sword forge', 'swords', 4, 1, 'arm', { sword: .15 }), C('mail', 'Mail workshop', 'mail shirts', 4, 1, 'arm', { gear: .15, morale: 1 }),
    C('chest', 'Strongbox works', 'iron strongboxes', 7, 2, 'lock', { guard: .15, silver: 24 }), C('carillon', 'Great bell foundry', 'church bells', 7, 2, 'bell', { happy: 5, piety: 1 }), C('master', 'Master bladesmith', 'named swords', 7, 2, 'blade', { sword: .3, morale: 2 }), C('harness', 'Harness armoury', 'full harness', 7, 2, 'mail', { gear: .15, men: 6 }),

    C('graze', 'Horse pastures', 'plough horses', 1, 0.5, undefined, { plough: .05 }), C('shoe', 'Farriers', 'horseshoes', 2, 1, 'graze', { horse: .08 }), C('fletch', 'Fletchers', 'arrows', 2, 1, 'graze', { bow: .12 }),
    C('saddle', 'Saddler', 'saddles', 4, 1, 'shoe', { horse: .12, morale: 1 }), C('breed', 'Horse breeders', 'riding horses', 4, 1, 'shoe', { horse: .08, silver: 14 }), C('bowyer', 'Bowyers', 'yew bows', 4, 1, 'fletch', { bow: .2 }), C('engine', 'Engine wrights', 'siege ladders', 4, 1, 'fletch', { men: 5, def: 2 }),
    C('war', 'War saddler', 'war saddles', 7, 2, 'saddle', { horse: .25, morale: 2 }), C('charger', 'Charger stud', 'war horses', 7, 2, 'breed', { horse: .2, men: 6 }), C('yew', 'Master bowyers', 'war bows', 7, 2, 'bowyer', { bow: .35 }), C('siege', 'Siege works', 'stone-throwers', 7, 2, 'engine', { men: 10, def: 6 }),

    C('camp', 'Woodcutters’ camp', 'firewood', 1, 0.5, undefined, { works: .03 }), C('saw', 'Sawpit', 'oak planks', 2, 1, 'camp', { works: .08, timber: 1 }), C('quarry', 'Quarry', 'building stone', 2, 1, 'camp', { works: .04, def: 2, stone: 1 }),
    C('join', 'Joiner’s shop', 'oak chests', 4, 1, 'saw', { works: .05, kin: 1 }), C('wheel', 'Wheelwright', 'carts', 4, 1, 'saw', { trade: .04 }), C('mason', 'Masons’ yard', 'dressed stone', 4, 1, 'quarry', { works: .08, def: 2 }), C('lime', 'Lime kilns', 'mortar', 4, 1, 'quarry', { def: 5 }),
    C('carve', 'Master carvers', 'carved choir stalls', 7, 2, 'join', { stand: 2, works: .05 }), C('wagon', 'Wagon builders', 'covered wagons', 7, 2, 'wheel', { trade: .08 }), C('alab', 'Alabaster carvers', 'alabaster saints', 7, 2, 'mason', { piety: 2, stand: 1 }), C('vault', 'Vault builders', 'cut arches', 7, 2, 'lime', { def: 10, works: .08 }),

    C('hide', 'Skinners’ yard', 'rabbit skins', 1, 0.5, undefined, { health: .02 }), C('bark', 'Tanyard', 'leather', 2, 1, 'hide', { happy: 2 }), C('skin', 'Vellum sheds', 'vellum', 2, 1, 'hide', { piety: .5 }),
    C('glove', 'Glove makers', 'fine gloves', 4, 1, 'bark', { stand: 1 }), C('boot', 'Cordwainers', 'good boots', 4, 1, 'bark', { happy: 4 }), C('parch', 'Parchment makers', 'parchment', 4, 1, 'skin', { silver: 12, piety: .5 }), C('herbal', 'Herbal copyists', 'herb books', 4, 1, 'skin', { health: .08 }),
    C('gilt', 'Gilded leather works', 'gilded leather', 7, 2, 'glove', { stand: 2, kin: 1 }), C('march_boot', 'Boot and tent works', 'marching boots', 7, 2, 'boot', { happy: 4, learn: .05 }), C('script', 'Scriptorium', 'painted books', 7, 2, 'parch', { wits: 1, piety: 2 }), C('physic', 'School of physic', 'books of medicine', 7, 2, 'herbal', { health: .14, heal: 1 }),

    C('court', 'King’s wardrobe', 'livery cloth', 3, 1, undefined, { stand: 1, happy: 2, men: 2 }), C('courtarm', 'Court armoury', 'gilded spurs', 6, 2, 'court', { gear: .15, men: 4, morale: 1, def: 2 }), C('guild', 'Court craftsmen', 'carved chairs', 6, 2, 'court', { works: .06, trade: .04, health: .05, happy: 2 }),
    C('ksword', 'Royal swordsmiths', 'gilded swords', 11, 3, 'courtarm', { sword: .2, spear: .15, bow: .15, horse: .1 }), C('banner', 'Banner makers', 'embroidered banners', 11, 3, 'courtarm', { men: 8, morale: 3, stand: 1 }), C('infirm', 'Royal infirmary', 'healing balms', 11, 3, 'guild', { health: .12, child: .1, heal: 1, happy: 3 }), C('clerk', 'Royal clerks', 'sealed charters', 11, 3, 'guild', { trade: .06, silver: 48, guard: .15, save: 1 }),
    C('kingarms', 'Royal armourers', 'royal armour', 17, 5, 'ksword', { gear: .15, sword: .3, spear: .25, bow: .3, horse: .3, men: 8, def: 8, morale: 2 }), C('host', 'Royal tent makers', 'royal pavilions', 17, 5, 'banner', { men: 14, def: 12, morale: 3, horse: .2, learn: .08, stand: 2 }), C('kphysic', 'King’s physicians', 'royal medicines', 17, 5, 'infirm', { health: .16, child: .2, happy: 5, loyal: 2, wits: 1, piety: 2, men: 6 }), C('throne', 'Royal throne makers', 'golden thrones', 17, 5, 'clerk', { works: .12, trade: .1, silver: 96, stand: 3, happy: 4, def: 6 }),
  ];
  const CRAFT = by(TREE, 'id'), LINES = Object.fromEntries(Object.entries(CHAINS).map(([k, c]) => [k, c.name]));
  const ROOTS = {}, lineage = id => [...(ROOTS[id] ??= (() => { const a = []; while (id) { a.unshift(id); id = CRAFT[id]?.parent; } return a; })())]; // kept, because every bonus in the game asks for it
  const tier = id => lineage(id).length, line = id => lineage(id)[0], chain = id => CHAINS[line(id)], next = id => TREE.filter(c => c.parent === (id || undefined));
  const TIME = [0, 2, 4, 8, 20], timeOf = id => TIME[tier(id)]; // seasons to build each step of a chain. The last takes 5 years. A copy of a workshop takes as long as the first
  const costOf = id => chain(id).cost[tier(id)], LEAST = [0, 0, 4, 6, 9], SPEED = [0, 1, 1.45, 2, 2.8];
  const shops = l => l.shops || 1, SHOPROOM = 4, outputOf = (l, n, s) => l.craft ? Math.round((s && master(s, line(l.craft)) ? 1 + EXTRA : 1) * Math.sqrt(l.folk) * .42 * SPEED[tier(l.craft)] * chain(l.craft).speed * (.6 + l.happy / 150) * (1 + (n - 1) * .75) * 10) / 10 : 0, output = (l, s) => outputOf(l, shops(l), s); // a season
  // a second, third or fourth copy of the same workshop: each adds three quarters of what the first one makes
  const shopRoom = (l, n) => LEAST[tier(l.craft)] + (n - 1) * SHOPROOM, shopCost = l => Math.round(costOf(l.craft) * (.75 + .25 * shops(l)));
  const whyShop = (s, l) => !l.craft ? 'No workshop to copy' : Fief.siteOf(l, 1) ? 'The craft builders here are busy' : G.missing(s, { silver: shopCost(l) }, [Fief.few(l, shopRoom(l, shops(l) + 1))]);
  function moreShops(s, lid) { const l = Fief.land(s, lid), n = l && whyShop(s, l); if (!l) return 'No such place.'; if (n) return n + '.'; Fief.order(s, l, 'copy', l.craft, timeOf(l.craft), shopCost(l)); return null; }
  // What each place lives by: the chain whose wares it pays most for, how much more it pays, and why. The wares of other chains are in WANT
  const INDUSTRY = {
    warwick: ['bloom', 1.35, 'The castle garrison breaks things for a living.'],
    droitwich: ['barn', 1.35, 'Where there is salt, there is bacon, and butter that lasts.'],
    coventry: ['fold', 1.35, 'The abbey counts its sheep, and the town weaves them.'],
    evesham: ['barn', 1.35, 'The monks have orchards, bees and very good cellars.'],
    stones: ['camp', 1.35, 'The hill is full of good stone. Nobody takes any from the ring.'],
    forest: ['camp', 1.35, 'They cut, split and burn, and they do not ask whose oak it was.'],
    worcester: ['hide', 1.35, 'Every second door in the town is a glover’s.'],
    oxford: ['hide', 1.35, 'It uses more parchment than any town its size, and more ale.'],
    tamworth: ['assay', 1.35, 'The mint has been here since the old kings, and buys anything that shines.'],
    gloucester: ['bloom', 1.35, 'The ore comes down the river from the Forest of Dean, and the hammers start at four.'],
    northampton: ['hide', 1.35, 'It makes boots for half of England. The other half goes barefoot.'],
    stratford: ['barn', 1.35, 'There is malt drying in every loft. The mice are enormous.'],
    lichfield: ['clay', 1.35, 'The cathedral needs a floor, a roof and forty windows.'],
    wroxeter: ['camp', 1.35, 'A whole city is being taken away, one cart at a time.'],
    kinver: ['clay', 1.35, 'The cliff is made of the best sand in England. They live in what is left.'],
    leicester: ['fold', 1.35, 'It is all hose here. They will look at your legs before your face.'],
    stow: ['fold', 1.35, 'They sell the sheep, the wool, and cloaks to people who did not expect the wind.'],
    redhorse: ['graze', 1.35, 'On fair days there are more horses on this hill than people.'],
    bristol: ['silk', 1.55, 'The ships bring pepper from places that nobody aboard has seen.'],
    winchester: ['court', 1.55, 'The king wears his crown here every Easter, and everything near it has to match.'],
    london: ['silk', 1.55, 'If somebody in England can afford it, they live here.'],
    canterbury: ['assay', 1.55, 'Every saint needs a box, and every box needs jewels.'],
    york: ['graze', 1.55, 'Dealers come from Scotland with horses, and do not always go home with money.'],
    hereford: ['graze', 1.55, 'On this border, everybody wants a faster horse than the next man.'],
    chester: ['hide', 1.55, 'The hides come in from Ireland and Wales, and go out as gloves.'],
    lincoln: ['fold', 1.55, 'The scarlet of Lincoln is known in Venice. The green is cheaper.'],
    norwich: ['barn', 1.55, 'There are herring smoking in every yard, and people here will smoke anything.'],
    exeter: ['assay', 1.55, 'There is silver in the hills of Devon, and there are guards on the road.'],
    hastings: ['bloom', 1.55, 'There is iron in the woods behind the battlefield. Some of it was dropped.'],
    ely: ['barn', 1.55, 'The monks eat well, on an island where nothing grows but eels.'],
    nottingham: ['camp', 1.55, 'They dig alabaster out of the hill and turn it into saints.'],
    stdavids: ['assay', 1.55, 'There is gold in the Welsh hills, and two journeys here are worth one to Rome.'],
    mount: ['bloom', 1.55, 'Everything here is about tin: digging it, melting it and arguing over it.'],
    rouen: ['clay', 1.65, 'Rouen’s jugs are on every good table in England. Rouen would like more of them.'],
    caen: ['camp', 1.55, 'Half of the new churches in England were cut out of this town.'],
    saintomer: ['fold', 1.65, 'A thousand looms, and buyers from eleven countries.'],
    paris: ['court', 1.65, 'The French king’s court wants everything gilded, and it wants it before the English have one.'],
  };
  const WANT = { village: { barn: .85, assay: .6, silk: .5, court: .5 }, evesham: { hide: 1.15 }, stones: { fold: 1.1 }, forest: { bloom: 1.15, barn: 1.15 }, stratford: { fold: 1.15 }, lichfield: { assay: 1.2, hide: 1.15 }, wroxeter: { barn: 1.2 }, kinver: { barn: 1.15 }, leicester: { barn: 1.15, hide: 1.15 }, stow: { barn: 1.2, hide: 1.15 }, redhorse: { barn: 1.25 }, hastings: { barn: 1.25, camp: 1.2 }, ely: { clay: 1.3, camp: 1.25, hide: 1.2 }, nottingham: { barn: 1.35, fold: 1.25 }, stdavids: { barn: 1.35, fold: 1.25 }, mount: { barn: 1.35, fold: 1.25 }, paris: { fold: 1.55, assay: 1.55, clay: 1.4, hide: 1.55, graze: 1.35 }, warwick: { barn: 1.15, bloom: 1.2, graze: 1.2 }, droitwich: { barn: 1.2, camp: 1.15 }, coventry: { fold: 1.25, clay: 1.1 }, worcester: { clay: 1.2, assay: 1.15, hide: 1.2 }, bristol: { fold: 1.2, barn: 1.3, clay: 1.15, bloom: 1.15 }, london: { fold: 1.3, barn: 1.25, clay: 1.35, assay: 1.4, bloom: 1.3, graze: 1.25, camp: 1.3, hide: 1.35 }, york: { barn: 1.2, clay: 1.25, fold: 1.15, assay: 1.2, graze: 1.2 }, rouen: { fold: 1.6, clay: 1.3, assay: 1.45, bloom: 1.25, hide: 1.4 }, tamworth: { barn: 1.15, bloom: 1.15 }, gloucester: { hide: 1.2, clay: 1.15 }, northampton: { fold: 1.15, bloom: 1.2 }, oxford: { barn: 1.25, clay: 1.2, hide: 1.15 }, winchester: { fold: 1.25, assay: 1.35, clay: 1.25 }, canterbury: { assay: 1.3, barn: 1.25, hide: 1.25 }, hereford: { bloom: 1.25, fold: 1.2, camp: 1.2 }, chester: { barn: 1.25, camp: 1.25, bloom: 1.2 }, lincoln: { assay: 1.25, graze: 1.2, hide: 1.2 }, norwich: { bloom: 1.25, clay: 1.3, camp: 1.2 }, exeter: { fold: 1.25, barn: 1.25, graze: 1.2 }, caen: { fold: 1.4, assay: 1.35, barn: 1.3 }, saintomer: { graze: 1.35, hide: 1.35, clay: 1.3, barn: 1.3 } };
  for (const k in INDUSTRY) (WANT[k] ??= {})[INDUSTRY[k][0]] = INDUSTRY[k][1];
  const bestFor = ch => Object.keys(INDUSTRY).filter(k => INDUSTRY[k][0] === ch).sort((a, b) => INDUSTRY[a][1] - INDUSTRY[b][1]);
  const demand = (s, id) => s.demand[id] ?? 1;
  const wareAt = (s, place, id) => CRAFT[id].value * (WANT[place]?.[line(id)] || (place === 'village' ? .75 : 1)) * demand(s, id) * (1 + fx(s, 'trade'));
  const stewardGets = (s, c) => Math.max(0, c.value * .8 * demand(s, c.id) * (1 + fx(s, 'trade')) - c.mat); // profit on each one when the steward sells it
  function whyCraft(s, l, id) { const c = CRAFT[id]; if ((c.parent || '') !== (l.craft || '')) return 'Shut out by an earlier choice'; const on = Fief.siteOf(l, 1); if (on) return on.id === id && on.kind === 'craft' ? 'Being built' : `The craft builders are busy with ${on.kind === 'copy' ? 'another' : 'the'} ${CRAFT[on.id].name.toLowerCase()}`; const t = tier(id); return G.missing(s, { silver: costOf(id) }, [Fief.few(l, LEAST[t])]); }
  function raiseCraft(s, lid, id) { const l = Fief.land(s, lid), n = l && CRAFT[id] && whyCraft(s, l, id); if (!l || !CRAFT[id]) return 'No such thing.'; if (n) return n + '.'; Fief.order(s, l, 'craft', id, timeOf(id), costOf(id)); return null; }
  function openCraft(s, l, x) { // a site is finished
    if (x.kind === 'copy') { if (l.craft === x.id) { l.sunk = sunk(l) + x.paid; l.shops = shops(l) + 1; } return; }
    if ((CRAFT[x.id].parent || '') !== (l.craft || '')) return; l.craft = x.id; l.happy = clamp(l.happy + 4, 0, 100); s.log.push({ t: s.turn, text: tier(x.id) === 4 ? `${l.name} became known for its ${CRAFT[x.id].make}.` : `The ${CRAFT[x.id].name.toLowerCase()} at ${l.name} was finished.`, ...(tier(x.id) === 4 ? { big: 1 } : {}) });
  }
  // what the copies of a workshop cost. Older saves did not write it down, so they count at the price of the first step
  const sunk = l => l.sunk ?? (shops(l) - 1) * costOf(lineage(l.craft)[0]);
  const refund = (l, whole) => { const path = lineage(l.craft), on = (l.sites || []).find(x => x.kind !== 'people'); return part((whole || path.length < 2 ? path.reduce((a, id) => a + costOf(id), 0) + sunk(l) : costOf(l.craft)) + (on?.paid || 0)); };
  function scrap(s, lid) { const l = Fief.land(s, lid); if (!l?.craft) return; const n = CRAFT[l.craft].name, b = refund(l, true); add(s, 'silver', b); l.craft = ''; l.shops = 1; delete l.sunk; if (l.sites) l.sites = l.sites.filter(x => x.kind === 'people'); l.happy = clamp(l.happy - 12, 0, 100); return `The whole chain is pulled down, up to the ${n.toLowerCase()}. You got back ${G.coin(b)}. ${l.name} can learn a new trade.`; }
  // pull down only the newest step of a chain: the workshops there go back to the step before it
  function stepBack(s, lid) { const l = Fief.land(s, lid), c = l && CRAFT[l.craft]; if (!c) return; if (!c.parent) return scrap(s, lid); const b = refund(l); add(s, 'silver', b); l.craft = c.parent; if (l.sites) l.sites = l.sites.filter(x => x.kind === 'people'); l.happy = clamp(l.happy - 6, 0, 100); return `The ${c.name.toLowerCase()} at ${l.name} is pulled down. You got back ${G.coin(b)}. The place goes back to the step before, ${CRAFT[c.parent].name.toLowerCase()}, and can take another branch.`; }
  // what goes if you pull down one step of a chain, or all of it, in words
  function loss(s, l, whole) {
    const path = lineage(l.craft); if (path.length < 2) whole = true; const gone = whole ? path : path.slice(-1), n = shops(l), c = CRAFT[l.craft], on = (l.sites || []).find(x => x.kind !== 'people'), rest = new Set(s.lands.filter(x => x !== l && x.craft).flatMap(x => lineage(x.craft)));
    const fxs = fxWords(total(gone.filter(id => !rest.has(id)))), shut = gone.filter(id => !rest.has(id)).flatMap(opens).filter(w => !s.keep.built[w.id]).map(w => w.name.toLowerCase());
    return [`You will lose ${gone.map(id => `the ${CRAFT[id].name.toLowerCase()}`).join(', ')}${whole && n > 1 ? `, and ${n - 1} ${n > 2 ? 'copies' : 'copy'} of the ${c.name.toLowerCase()}` : ''}.`, !whole && n > 1 ? `All ${n} workshops go back to the step before: ${CRAFT[c.parent].name.toLowerCase()}.` : '', on ? `Work on the ${on.kind === 'copy' ? 'next' : ''} ${CRAFT[on.id].name.toLowerCase()} stops.`.replace('the  ', 'the ') : '', fxs ? `The fiefdom loses: ${fxs}.` : '', shut.length ? `You could no longer build the ${shut.join(' or the ')}.` : '', `Happiness here ${whole ? '−12' : '−6'}. You get back ${G.coin(refund(l, whole))}, 30% of what it all cost.`].filter(Boolean).join(' ');
  }
  function sell(s, place, id, n) { if (!G.canTrade(s, place)) return 'You are not at that market.'; n = Math.min(n, Math.floor(s.wares[id] || 0)); if (n < 1) return 'There are none to sell.'; let t = 0; for (let i = 0; i < n; i++) { t += wareAt(s, place, id); s.demand[id] = demand(s, id) * chain(id).drop; } s.wares[id] = G.r1(s.wares[id] - n); if (s.wares[id] < .1) delete s.wares[id]; add(s, 'silver', Math.floor(t)); return null; }

  // called as each season closes
  function season(s, say) {
    for (const w of s.keep.work.slice()) if (--w.left <= 0) { s.keep.built[w.id] = s.turn + 1; s.keep.work = s.keep.work.filter(x => x !== w); say(`${WORKS[w.id].name}: finished!`, 'good'); G.log(s, `${WORKS[w.id].name} finished.`); }
    if (typeof Cathedral !== 'undefined') Cathedral.season(s, say);
    Priest.season(s); Sagas.season(s); const ore = mined(s); if (ore) G.as('Silver mine', () => add(s, 'silver', ore)); const wood = fx(s, 'timber'), rock = fx(s, 'stone'); if (wood) add(s, 'timber', wood); if (rock) add(s, 'stone', rock);
    let got = 0, spent = 0; const kept = [];
    for (const l of s.lands) if (l.craft) {
      const c = CRAFT[l.craft], id = c.id; let n = output(l, s);
      if (l.store) { n = Math.min(n, Math.floor(Math.max(0, s.silver - spent) / c.mat * 10) / 10); if (n > 0) { s.wares[id] = G.r1((s.wares[id] || 0) + n); spent += n * c.mat; kept.push(c.make); } }
      else { got += n * stewardGets(s, c) * (l.fee ? .5 : 1); s.demand[id] = demand(s, id) * Math.pow(chain(id).drop, n); }
    }
    for (const k in s.demand) { s.demand[k] = clamp(s.demand[k] + (1 - s.demand[k]) * .35, .3, 1); if (s.demand[k] > .995) delete s.demand[k]; }
    if (got >= 1) { add(s, 'silver', Math.round(got)); say(`Your hamlets’ crafts made a profit of ${G.coin(got)}, after paying for materials.`, 'good'); } if (spent >= 1) add(s, 'silver', -Math.round(spent)); if (kept.length) say(`New stock came in: ${[...new Set(kept)].slice(0, 4).join(', ')}.${spent >= 1 ? ` The materials cost ${G.coin(spent)}.` : ''}`);
  }
  function yearly(s) { const n = fx(s, 'silver'); if (n) add(s, 'silver', n); stat(s, 'loyalty', s.loyalty < 85 ? fx(s, 'loyal') : 0); stat(s, 'standing', s.standing < 85 ? fx(s, 'stand') * .6 : 0); stat(s, 'piety', s.piety < 90 ? fx(s, 'piety') : 0); return n ? [`The manor’s own works brought ${n > 0 ? 'in' : 'a cost of'} ${G.coin(Math.abs(n))}.`] : []; }
  function setup(s) { s.keep ??= { built: {}, work: [] }; s.wares ??= {}; s.demand ??= {}; }
  function valid(s) { try { if (s.keep === undefined) return true; const num = Number.isFinite; return Object.keys(s.keep.built).every(k => k in WORKS) && s.keep.work.every(w => w.id in WORKS && num(w.left)) && Object.entries(s.wares).every(([k, n]) => k in CRAFT && num(n)) && Object.entries(s.demand).every(([k, n]) => k in CRAFT && num(n)) && s.lands.every(l => !l.craft || l.craft in CRAFT); } catch { return false; } }
  const paid = (t, f) => (...a) => G.as(t, () => f(...a)), B = 'Building and upgrades';
  return { BEASTS, room, roomier, stored, overflow, FULL_ROOM, shown, groups, mined, LODE, EXTRA, TRADES, TRADE, steps, LIST, WORKS, GROUPS, fx, priceOf, why, build: paid(B, build), pull: paid(B, pull), cancel: paid(B, cancel), TREE, CRAFT, LINES, lineage, tier, line, next, CHAINS, INDUSTRY, WANT, bestFor, chain, costOf, stewardGets, fxWords, SAY, total, opens, output, wareAt, shops, outputOf, shopCost, whyShop, moreShops: paid(B, moreShops), whyCraft, raiseCraft: paid(B, raiseCraft), openCraft, timeOf, scrap: paid(B, scrap), stepBack: paid(B, stepBack), loss, backOf, backWords, sell: paid('Hamlet crafts', sell), season, yearly, setup, valid };
})();
if (typeof module !== 'undefined') { module.exports = Keep; globalThis.Keep = Keep; }
