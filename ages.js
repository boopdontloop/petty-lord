// Petty Lord: what the long game needs and a single life does not. A family can last until 1471, so its smiths learn new things, and people and stories come round again.
// Part 1 is the gear of later centuries. Format: name | description, under # kind, tier (0 Fine, 1 Rare, 2 Storied, 3 Legendary) and the first year in which anyone could own it.
const Ages = (() => {
  const G = Game;
  const TEXT = `
# sword 0 1200
The Falchion Next Door|Broad at the end, like a cleaver that has been to church
Church Parade|It has a round pommel, and nothing on it, and is very clean
Second Son|It got the smaller share of the steel
Widow’s Portion|One third of a sword, she says, and it was the good third
Ditch Water|Dull, brown, and always there when you fall
# sword 1 1200
The Long Reckoning|The grip is long enough for the other hand, when you find that you need it
Magna Carta|It has sixty-three nicks in it, and somebody ignored all of them
Fulk’s Falchion|It takes the lid off a helmet, and what was in it
# sword 0 1330
Company Man|It has worked for three different captains, and buried them
Halfpenny Harry|He owed it to a man at Calais
Buckle and Strap|A stiff, narrow blade, for looking into the gaps
Paid in Kind|There was no money left that month
# sword 1 1330
The Hand and a Half|You will want the half
Sluys|It was dropped in the sea there, and went back for its owner
Needle’s Eye|It has a point that can find the one place where the plates do not meet
The Garter Snake|Blue leather on the grip. It is slow to anger, and then it is not
# sword 2 1330
Poitiers in the Morning|A king gave it up, with a bow, to the wrong man, and then to the right one
# sword 0 1410
Riding Sword|For going to market, in a year when people did not come back from market
Tuesday’s Quarrel|There was one every Tuesday
# sword 1 1410
The Estoc|It has no edge at all. It is one long opinion
Bastard of Burgundy|It has two rings on the guard, and a temper
# sword 3 1330
The Black Prince’s Doubt|He wore it once, looked at the morning, and chose the other one
# axe 0 1250
The Long Beard|A lochaber hook at the back of it, for those on horses
Hedge Layer|It still does hedges
# axe 1 1330
The Pollaxe|Hammer, spike and blade. It was made by somebody who could not decide
Knock Three Times|The hammer side is for armour, and the other side is for afterwards
Can Opener|There are no cans yet. The smith says that there will be
# axe 0 1400
Lead Foot|Five feet of ash and a lump of iron, and no secrets
# axe 2 1400
The Constable of France|It asks politely, once
# mace 0 1250
Dinner Gong|You will hear it coming, and so will he
Tithe Collector|It takes one in ten
# mace 1 1330
The Bishop’s Compromise|He may not draw blood. Nobody had thought about bones
Seven Sisters|Seven iron wings on it, and they are not on speaking terms
# mace 0 1400
Horseman’s Hammer|A short hammer with a beak, and a loop for your wrist
# spear 0 1290
Bannockburn Pike|Longer than a horse is brave
The Brown Bill|It was for pruning. Then came the tax
# spear 1 1330
The Black Bill|It pulls them down, and it keeps them there
Boar’s Tusk|It has wings under the blade, to stop anything running up it
Lance of the Third Course|It has a proper iron guard on it, and it has met the finest people
# spear 2 1330
The Ploughman’s Answer|A scythe blade on a pole. It stood on Blackheath, and asked who was then the gentleman
# bow 0 1290
Ninety Pounds|That is what it takes to pull it, and that is a girl’s bow, they say
Butts on Sunday|It is the law. It has been to every one
Yew from the Churchyard|The priest said to take the end branch
# bow 1 1290
The Welsh Lesson|It went through a church door at Abergavenny, and the church door has never got over it
Crécy Field|There was rain. He kept the string under his hat
Six a Minute|He counted, because somebody had bet that he could not
# bow 1 1400
The Windlass|A steel crossbow. You can eat an apple while you load it
Two Fingers|He still has both of them, and he likes to show people
# bow 2 1400
Saint Crispin’s Morning|It is nothing to look at. Ask in France
# bow 3 1290
The Bow of Barnsdale|It belonged to a man called Robin. There were a great many men called Robin, and only one bow
# shield 0 1200
Flat Iron|It is shaped like one, and it is much the same to be hit with
Three Leopards, One Cat|The painter ran out of room
The Small Heater|It covers all of you that matters
# shield 1 1200
Bend Sinister|It has a stripe down it the wrong way, and it does not wish to talk about it
The Checkered Past|Gold and blue squares. Some of the squares are patches
# shield 0 1330
Buckler Boy|As big as a plate, and twice as loud
Pavise Painter’s Mistake|Saint George is on it, upside down
Kitchen Lid|Nobody has ever asked for it back
# shield 1 1330
The Targe with a Bite|There is a notch for the lance, and a spike for the conversation
Saint George at Ease|He has got down from his horse, and is eating something
The Great Pavise|You can stand behind it. So can your friend
# shield 2 1330
The Tournament at Smithfield|It has the marks of eleven lances, and the queen’s glove is painted between them
# shield 1 1410
Steel Buckler of Burgos|It rings a clear A, says the priest
# shield 3 1330
The Shield Nobody Could Read|There is a word on it in black letters. Four heralds have given four answers, and saluted all the same
# helm 0 1200
The Pot|It is a pot
Iron Bucket|Hot in the summer, cold in the winter, and dark all year
Kettle Hat|It keeps the rain off, and most of the arrows
# helm 1 1200
The Great Helm|You can see a strip of the world, and it had better be the right strip
The Heaume of Lewes|It went into the mill there with a king’s brother inside it
# helm 0 1330
The Bascinet|It has a sharp top, so that things change their minds and slide off
Pig Face|The visor sticks out like a snout. Children love it
Half a Visor|The other half is in Gascony
Drip Catcher|It has a brim, and a dent in the brim
# helm 1 1330
The Hounskull|It opens with a snap, and closes with a prayer
Breath of Air|Somebody drilled sixty holes in the right cheek, very patiently
The Archer’s Skull Cap|It fits under a hood, so nobody knows until later
# helm 2 1330
The Blind King’s Bascinet|He tied his horse to his friends’ horses, and rode in all the same
# helm 0 1410
Barrel for One|It sits on your shoulders, and you turn round with your feet
Sallet with a Tail|It goes down over the neck, and dogs bark at it
# helm 1 1410
The Milan Sallet|It weighs nothing, and cost a farm
The Armet|It closes round your head like a decision
Bevor and Prayer Book|The chin piece came with a prayer book, and you need both hands for either
# helm 3 1330
The Swan Knight’s Crest|There is a silver swan on the top. In a hundred years nobody has dared to laugh at it
# coat 0 1250
Coat over Coat|Iron plates inside a leather jacket. It creaks when you lie
The Potter’s Apron|Small plates, baked hard, riveted by a man with a cold
Quilted Jack|Twenty-five layers of linen, and one of regret
Grandfather, Improved|Your grandfather’s mail, with knees
# coat 1 1250
The Coat of Plates|From the outside it is a nice red jacket
Surcoat with Lions|The lions have been washed too often, and look like lambs
Knees of Bristol|Mail, and two iron knees, and a whole new way of praying
# coat 0 1340
Brigandine|Four hundred little rivets. You will know each of them by the end of June
Archer’s Jack|There are coins sewn in it, for luck and for later
Odd Legs|Two suits of armour, both of them short of a leg
Wisby Rust|It came up out of a pit, with other things
# coat 1 1340
The White Harness|Plate from the neck to the toes, polished until it hurts to look at
The Churburg Breast|It is round in front, like a man who dines well
Half Armour of Bordeaux|The top half. The legs went to pay for the wine
# coat 1 1410
The Milanese Shoulder|The left one is as big as a door, and does the same job
German Pleats|It is folded like a skirt, in steel, and nobody says so
The Greenwich Tailor|Thirty-one pieces. It takes two people and a good light
# coat 2 1340
The Alabaster Knight|He is lying on his tomb in it, in stone. This is the one that he had in mind
# coat 2 1410
Towton Snow|White steel. It snowed on the day, and nobody saw you until you were there
# coat 3 1340
The Harness of Saint Michael|It was made for a statue. The statue was moved to a cheaper church, and here you are
# charm 0 1200
Pilgrim Badge from Canterbury|Saint Thomas, in lead, with a sword in his hat. A penny each
Hospital Bead|A brother of Saint John counted it round for thirty years
Noble with a Hole|A gold coin that somebody wore, and did not spend
# charm 1 1290
The Plague Doctor’s Pomander|It smells of oranges and cloves. He lived, and he put it down to oranges
Mystic’s Hazelnut|All that is made, she said. It is very small, and it lasts
The Clock Key|It winds a clock in a cathedral. They have not noticed yet
# charm 2 1290
The White Hart|A little enamel deer with a gold crown round its neck. The king who gave it away has gone, and the deer has not
# charm 0 1400
Rosary of Pomfret|There is a bead missing, just where it should be
Collar of S|It means something. Nobody will say what
`;
  // plain good work from named towns, so that a family that forges every year does not run out: [town, what people say of it], and [thing, kind, tier, year]
  const TOWNS = [['York', 'Made slowly, in the rain, by people who do not talk'], ['Coventry', 'It has a smell of blue dye, like everything else from there'], ['Lincoln', 'It came down the hill a great deal faster than it went up'], ['Norwich', 'Plain and dear, and it will bury you'], ['Bristol', 'It has been to Ireland and back as ballast'], ['Chester', 'It has a Welsh dent in it'], ['Ghent', 'Stamped with a very small lion, and so are the bills'], ['Cologne', 'The straps are better than most people’s armour'], ['Bordeaux', 'It was packed in straw with the wine, and has kept a little of it'], ['Nuremberg', 'Every part has a number. Two of them are the same number']];
  const WARES = [['bascinet', 'helm', 0, 1330], ['sallet', 'helm', 1, 1400], ['brigandine', 'coat', 0, 1330], ['breastplate', 'coat', 1, 1345], ['heater', 'shield', 0, 1290], ['buckler', 'shield', 1, 1340]];
  const PASS = {
    'The Black Prince’s Doubt': ['Sixteen, and Already Winning', { ahead: 10 }], 'The Bow of Barnsdale': ['From the Rich', { loot: 2 }], 'The Shield Nobody Could Read': ['Nobody Likes to Ask', { quiet: 3 }],
    'The Swan Knight’s Crest': ['Not One Laugh', { scorn: 1 }], 'The Harness of Saint Michael': ['Made for a Statue', { steady: 1 }],
  };
  const LIST = [], count = {};
  for (const part of TEXT.trim().split(/^# /m).slice(1)) { const [top, ...rows] = part.trim().split('\n'), [kind, t, y] = top.split(' '); for (const l of rows) { const [name, what] = l.split('|'), n = count[kind + t] = (count[kind + t] ?? -1) + 1; LIST.push({ name, what, kind, tier: +t, year: +y, slot: Hoard.SLOT[kind], n }); } }
  for (const [thing, kind, tier, year] of WARES) TOWNS.forEach(([town, say]) => { const n = count[kind + tier] = (count[kind + tier] ?? -1) + 1; LIST.push({ name: `${town} ${thing}`, what: say, kind, tier, year, slot: Hoard.SLOT[kind], n }); });
  for (const i of LIST) { i.fx = Hoard.buffs(i.kind, i.tier, i.n, count[i.kind + i.tier] + 1); delete i.n; Gear.LIST.push(i); Trove.all.push(i); Trove.KINDS[i.kind]?.push(i); }
  Object.assign(Gear.PASSIVES, PASS);

  // Which named things people have in a given year. The old mail, helmets and shields go out of use when plate comes in, except for the Legendary ones, which somebody has always kept
  const PLATE = 1330, OLD = ['shield', 'helm', 'body'];
  const fits = (s, i) => { const y = G.year(s), k = i.year || 0; return y >= k && !(y >= PLATE && k < 1200 && OLD.includes(i.slot) && Trove.tierOf(i) < 3); };

  // ---- Part 2: what comes round again. Everything here is for the long game only ----
  const AGAIN = 30 * 4, PATRICK = 100 * 4; // seasons
  const back = (s, id) => !s.oneLife && s.seen[id] !== undefined && s.turn - s.seen[id] >= AGAIN; // a once-only incident can happen to your grandchildren
  function season(s) {
    if (s.oneLife) return;
    // a new priest, with the same weaknesses
    const o = s.flags.osmund, was = s.seen.p_mule; if (was !== undefined && s.turn - was >= AGAIN && o && !s.queue.some(q => /^p_/.test(q)) && !s.sched.some(x => /^p_/.test(x.id))) {
      if (o === 1) s.log.push({ t: s.turn, text: `Father ${Priest.name(s)} died in his sleep, and four widows came to the funeral.`, big: 1 }); for (const k of ['osmund', 'pwine', 'pbed', 'ptrust']) s.flags[k] = 0; s.flags.priests = (s.flags.priests || 0) + 1; for (const k in s.seen) if (/^p_(mule|tree|cup|bishop|last)$/.test(k)) delete s.seen[k];
    }
    // another tall man, out of the same family
    if (['yes', 'no'].includes(s.flags.saint) && s.turn - (s.seen.tall1 ?? 0) >= PATRICK && !Patrick.has(s)) { s.flags.saint = 1; for (const k in s.seen) if (/^tall\d$/.test(k)) delete s.seen[k]; }
  }
  function heir(s) { // called when somebody new becomes head of the family
    if (s.oneLife) return; s.lostGear = (s.lostGear || []).slice(-60); // what the family sold long ago can turn up again
    Woe.again(s);
  }
  return { fits, back, season, heir, PATRICK };
})();
if (typeof module !== 'undefined') { module.exports = Ages; globalThis.Ages = Ages; }
