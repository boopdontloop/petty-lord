// Petty Lord: named gear and horses, at least twenty of every kind. Each can be made at the forge, tamed, or found.
// Format: name | buffs | description. Swords, axes and maces raise attack. Shields, helmets and coats raise defence. Horses raise the charge.
var Trove = (() => {
  const read = (slot, t) => t.trim().split('\n').map(l => { const [name, fx, what] = l.trim().split('|'), a = fx.split(' '), o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = +a[i + 1]; return { name, slot, fx: o, what }; });
  const KINDS = {
    sword: read('weapon', `
      Morning’s Work|att .6 hit 5|A broad, two-edged sword. The groove down the blade shines like a river at dawn
      Second Thoughts|att .5 hit 9|A light sword. By the time you have them, it has finished
      The Last Word|att .8 dmg .5|A broad blade, a yard long, that ends most conversations
      Good Answer|att .6 hit 4 dmg .4|A plain sword with a pommel like half a walnut, exactly as long as it needs to be
      Candlemas|att .5 hit 6 mor 2|A sword as bright as February
      Honest Weight|att .7 dmg .6|A broad sword, with nothing hidden about it
      The Heron|att .5 hit 10|A light blade that stands very still, and then does not
      Widow’s Candle|att .6 dmg .3 mor 2|There is a small flame cut into the steel, just under the hilt
      King’s Evidence|att .8 hit 3|A sword that nobody has ever argued with twice
      Quickthorn|att .5 hit 7 shock .1|Light, sharp and not at all sorry
      The Long Acre|att .9 dmg .4 hit -2|A long horseman’s blade, which needs a good deal of room
      Grey Sister|att .7 hit 5|It has a twin somewhere. You hope never to meet it
      Harvest Home|att .7 dmg .7|Two straight edges, from the iron of old sickles
      Nightingale|att .6 hit 8|It makes one high note as it comes round
      The Tax Collector|att .8 dmg .6 mor -1|It always comes back for more
      Father’s Voice|att .6 mor 4|A heavy hilt, wrapped in old red leather
      Sharp Practice|att .7 hit 6|The edges are newer than the rest of it, and so is the owner
      Winter Wheat|att .6 hit 4 breath 1|So well balanced that your arm forgets it
      Plain Jane|att .8 hit 4|There is no ornament on it of any kind. People stare at it
      Saint Michael’s Elbow|att .9 dmg .5|The heaviest blade that one hand can manage, named by a priest who had been drinking`),
    axe: read('weapon', `
      Nine Fires|att .7 dmg 1|An axe that went into the fire nine times, and came out angrier each time
      Slow Thunder|att .8 dmg 1.2 hit -3|You see it start, and there is nothing at all that you can do about it
      Woodpecker|att .6 hit 5 dmg .6|A small axe with a great deal of patience
      The Question|att .8 dmg .9|A bearded axe. It is always the same question
      Kindling|att .7 dmg .8|That is what it leaves
      Mother-in-Law|att .7 dmg 1.1|An axe with a very long reach, and a long memory
      Gatecrasher|att .8 dmg 1 shock .1|It was not invited
      The Bailiff|att .9 dmg .7|It takes the door first, and then the furniture
      Split Decision|att .7 dmg 1.2|A broad axe, with a horn at each end of the edge, and no favourite
      Old Ash|att .6 dmg .8 mor 2|The handle is older than the village
      Butcher’s Thumb|att .8 dmg 1.1 hit -2|Too heavy on one side, on purpose
      The Danish Argument|att 1 dmg 1.3 def -.3|A long Danish axe for two hands. It leaves you none for a shield
      Hedgehog|att .7 hit 3 dmg .7|The horns of the blade are filed to points, and all of them are sharp
      Lent|att .6 dmg .9 breath 1|A thin, light axe that gives things up for you
      Red Tuesday|att .8 dmg 1|Nobody will say what happened on the Monday
      The Orchard Keeper|att .7 dmg .8 hit 3|It has a curl of apple leaves along the blade
      Crow’s Breakfast|att .9 dmg .9|An axe that the birds have learned to follow
      Halfpenny|att .6 hit 6 dmg .5|Small, cheap, and always in the way
      The Lumberman’s Prayer|att .8 dmg .8 mor 1|There are four words on the handle, and three of them are worn away
      Undertaker|att .9 dmg 1.2 hit -3|Dark iron. It is never in any hurry`),
    mace: read('weapon', `
      Hammer’s Daughter|att .7 dmg .7 shock .2|An iron head with six knobs, and her mother’s temper
      The Bishop’s Opinion|att .6 dmg .8 mor 2|A bishop may not shed blood. He may, however, express himself
      Bell Tower|att .8 dmg .9|You will hear the hour
      Paperweight|att .7 dmg .7|It has never once been used for paper
      Pig Iron|att .8 dmg .6|A round, ugly mace that has never let anyone down
      The Walnut|att .6 hit 5 dmg .6|Small and round, for hard shells
      Doorstep|att .7 dmg 1|It is where things stop
      Thursday’s Child|att .6 dmg .7 shock .3|It has far to go, and gets there quickly
      Headstone|att .8 dmg 1.1 hit -3|There is a blank side to it, for the name
      Mortar’s Friend|att .7 dmg .8|Named by a mason, who should know
      Turnip Lantern|att .6 dmg .6 mor 3|There is a grinning face cut into the iron
      The Peacemaker|att .8 dmg .8|It is very peaceful, once it has finished
      Fist of Mercia|att .9 dmg .7|An oak club, with five iron studs like knuckles
      Pudding Spoon|att .7 dmg .6 hit 3|Everyone laughs at the name, for a while
      Heavy Weather|att .8 dmg .7 shock .2|It comes down from above
      The Beadle|att .6 hit 6 dmg .5|It taps people on the shoulder
      Iron Apple|att .7 hit 4 dmg .6|One a day
      Old Bess|att .8 dmg 1|She has a dent in her, and is proud of it
      Seven Sins|att .9 dmg .9 hit -2|There are seven knobs. The smith could name six of them
      Plain Speaking|att .8 hit 3 dmg .6|It goes straight to the point, although it has none`),
    shield: read('shield', `
      The Long Winter|def .8 guard 1|A kite shield of black limewood, with a rim of cold iron
      Tortoise|def .9 guard 1 breath -1|Slow to lift, and slower to break
      Garden Wall|def .7 guard 1 mor 1|There is a painted rose on it, growing up the left side
      Stubborn|def .8 mor 2|It has been told to give way, and has not
      The Lid|def .6 guard 1 breath 1|A round shield, light and always on
      Full Moon|def .6 guard 1 mor 3|A round shield, painted white. It looks larger at night
      Barnacle|def .7 guard 1|It stays exactly where you put it
      Aunt Edith|def .8 guard 1 mor 1|She stands in the doorway, and nobody comes in
      Saint Martin’s Half|def .7 mor 4|There is half a cloak painted on it, in red
      The Millstone|def 1 breath -2 guard 1|You will not want to carry it far
      Hen and Chickens|def .6 mor 3 guard 1|One great boss in the middle, with nine small ones round it
      Rain on the Roof|def .7 guard 1 breath 1|That is what arrows sound like, from behind it
      Old Neighbour|def .8 guard 1|You may not always like it, but it is always there
      The Closed Book|def .7 prot .2 guard 1|It gives nothing away
      Badger|def .8 mor 2 guard 1|Black, white, and very bad to corner
      The Harbour|def .9 mor 2|A tall kite shield, nearly wide enough for two
      Three Hares|def .6 guard 1 breath 1|Three hares run round it for ever, and share three ears between them
      Sunday Best|def .7 mor 3|Much too beautiful to be hit. It is hit constantly
      Bramble Hedge|def .8 guard 1|There are small iron thorns all along the edge
      No Thank You|def .9 guard 1|It says so on the front, in Latin`),
    helm: read('helm', `
      The Thinking Cap|def .4 prot .4 breath 1|A plain round helmet, very easy to breathe in
      Kettle|def .5 prot .3|One smooth cap of iron. Turned over, it has been used to boil eggs
      Owl|def .4 prot .4 hit 2|An old northern helmet, with iron rings round the eyes. You see everything
      The Quiet Room|def .5 prot .5|The whole battle goes a long way off
      Crown of Nails|def .4 prot .3 mor 3|A ring of rivets that looks, from below, very like something else
      Snowdrop|def .3 prot .4 mor 3|Polished until it is nearly white. There is not another like it in England
      Bucket|def .6 prot .5 breath -1|Tall, heavy and pointed. There is no other word for it
      Saint Dunstan’s Hat|def .4 prot .5 mor 2|Made in honour of the saint who took the devil by the nose
      The Weathercock|def .4 prot .3 mor 4|There is a small bird cut into the nose guard, and it always seems to point the way
      Hard Lessons|def .5 prot .4|There are eleven dents in it, and each one is a lesson
      The Acorn|def .4 prot .5|Smooth and pointed, from one piece of iron. Things slide off it
      Lantern|def .4 prot .3 mor 3|Your people can always find you
      Badger’s Brow|def .5 prot .3 mor 2|One white stripe runs from front to back
      Second Skull|def .5 prot .6|You were rather attached to the first one
      Church Mouse|def .3 prot .4 breath 1 mor 1|Grey, light, and hardly there
      The Good Roof|def .6 prot .4|It keeps off the rain as well
      Stone Fruit|def .4 prot .6|Soft inside. Nobody has reached the inside
      The Frown|def .5 prot .3 mor 3|The nose guard gives you an expression that is not your own
      Beehive|def .5 prot .5|Four plates and a band, riveted. It hums in the wind
      Father Christopher|def .4 prot .4 life 1|There is a saint’s medal hidden in the lining`),
    coat: read('body', `
      Patience|def .7 prot .7|Every ring was closed by hand. That is the whole of the secret
      The Fisherman’s Coat|def .6 prot .7 breath 1|A net that has caught a great many arrows
      Second Skin|def .5 prot .6 breath 2|You have slept in it, twice, by mistake
      Herring|def .7 prot .6|A coat of small, bright iron scales, all lying one way
      Sunday Mail|def .7 prot .6 mor 2|It has a border of brass rings, like lace
      Heavy Heart|def .9 prot .9 breath -2|It is not the armour that wears you out, people say. It is the armour
      The Abbot’s Secret|def .5 prot .7 life 1|It goes under a plain brown robe
      Wall of York|def .9 prot .7 breath -1|It has been knocked down before, and is still here
      Frost on the Gate|def .6 prot .8|Very fine, very cold and very hard to get through
      Grandmother’s Quilt|def .5 prot .5 life 2|Forty layers of linen, and all of them were cross with somebody
      The Slow Harvest|def .8 prot .7 breath -1|It took two winters’ worth of nails
      Ironsides|def .8 prot .8 breath -1|Mail to the knee, over a padded coat. You creak a little
      Otter|def .6 prot .6 breath 1|Dark, close and quick
      Forty Winks|def .7 prot .6 breath 1|So comfortable that a sentry was once hanged for it
      The Beekeeper|def .6 prot .8|Nothing small gets in
      All Hallows|def .6 prot .6 mor 3|There is a saint’s name scratched inside every hundredth ring
      Bark and Bone|def .7 prot .5 life 1|Boiled leather, cut into scales and sewn on to a coat
      Kind Regards|def .8 prot .6|It turns a blow aside, very politely
      The Toll Bridge|def .7 prot .8|Everyone pays to get across
      Long Marriage|def .7 prot .7 life 1|It has been mended more often than it has been worn, and will outlast you`),
    mare: read('horse', `
      Bramble|shock .4 mor 3|She will go anywhere, if there is something to eat on the way
      Patience Mudd|shock .3 def .4 mor 2|She waits at gates until somebody notices
      Tuesday|shock .4 def .3|Named for the day. Nothing else about her is ordinary
      Barleycorn|shock .5 mor 2|She is the colour of the field in August
      Little Bishop|shock .3 def .3 mor 4|She nods to everybody that she meets
      Good Enough|shock .5 def .3|She is a great deal better than that
      Marigold|shock .4 mor 4|She has been painted on a church wall, behind a saint
      Lady Day|shock .5 def .2 mor 2|Always early, and always hungry`),
    grey: read('horse', `
      Kestrel|shock .7 att .2|He hangs quite still for a moment, and then he goes
      Magpie|shock .6 hit 3|He steals gloves
      Saint Giles|shock .6 def .4 mor 2|He limps when he is asked to plough, and at no other time
      Old Money|shock .7 def .3|He has excellent manners, and lets you know it
      Mustard|shock .8 mor 1|A very little of him goes a long way
      Hob|shock .6 def .5|He lets himself out of the stable at night, and is always back by morning
      Lightfoot|shock .8 breath 1|You do not hear him arrive
      Weathervane|shock .7 mor 3|He always knows which way it is coming from`),
    black: read('horse', `
      Nettle|shock 1 att .2|Nobody has ever patted him twice
      Midnight Mass|shock .9 mor 4|People stand up when he comes in
      The Landlord|shock 1 def .4|Everything that he can see belongs to him
      Bonfire|shock 1.1 att .3|He is never quite out
      Old Scratch|shock 1 att .4|The priest will not say his name indoors
      Avalanche|shock 1.2 def -.1|There is no steering him, but he is usually right
      Gallows Bell|shock .9 att .3 mor 3|You can hear him from the next parish, and so can they
      Emperor|shock 1 def .3 mor 2|He was somebody else’s emperor first`),
  };
  const CHARMS = read('charm', `
      Saint Cuthbert’s Comb|mor 7|There is one white hair in it still
      The Dry Bean|life 1 breath 2|It was in the pocket of a man who came home from every war
      A Lock of Somebody’s Hair|mor 5 life 1|Tied with blue thread. It is not your thread
      The Blind Monk’s Beads|guard 1 mor 4|Worn as smooth as peas
      Heel of a Loaf|breath 3|Your mother’s last baking, and as hard as a stone
      The Thrice-lost Button|life 2|It has come back three times
      A Small Tin Fish|breath 1 life 1 mor 2|A pilgrim gave it to you, and would not say why
      The Hangman’s Penny|hit 5 mor 2|Paid, and given back
      Bell Rope|mor 9|An inch of the rope that rang for the old king
      A Pressed Violet|life 2 mor 2|It still smells of April, if you believe that it does
      The Wrong Key|guard 1 life 1|It fits nothing that you own
      Tooth of a Very Large Pike|hit 6|It nearly had your finger
      The Drummer’s Ribbon|mor 6 breath 1|Red, with the ends burned
      A Letter Never Opened|life 3|You know what it says`);
  // rarity: within each kind, the strongest pieces are the rarest, and are made stronger still
  const TIERS = [{ name: 'Fine', x: .8, odds: 59, great: 27, ride: 20 }, { name: 'Rare', x: 1, odds: 35, great: 48, ride: 35 }, { name: 'Storied', x: 1.25, odds: 5, great: 20, ride: 30 }, { name: 'Legendary', x: 1.6, odds: 1, great: 5, ride: 15 }];
  const scale = (fx, x) => Object.fromEntries(Object.entries(fx).map(([k, v]) => [k, v < 0 || k === 'guard' || k === 'breath' || k === 'life' ? v : ['hit', 'mor'].includes(k) ? Math.max(1, Math.round(v * x)) : Math.max(.1, Math.round(v * x * 10) / 10)]));
  const rank = (L, group) => { const o = [...group].sort((a, b) => Gear.sum(a) - Gear.sum(b)); for (const i of L) { const q = (o.indexOf(i) + .5) / o.length; i.tier = q > .9 ? 3 : q > .7 ? 2 : q > .4 ? 1 : 0; } };
  const old = [...Gear.LIST], HAND = { Dawnpenny: 'sword', 'The Widow’s Answer': 'axe', 'Old Patience': 'sword', Bellringer: 'mace', Thornwife: 'spear', 'The Ferryman': 'sword', 'Godric’s Regret': 'axe', Whisper: 'sword', 'The Long Goodbye': 'bow', Hornet: 'bow' };
  for (const i of old) i.kind = HAND[i.name] || { body: 'coat' }[i.slot] || i.slot; for (const [k, L] of Object.entries(KINDS)) for (const i of L) i.kind = ['mare', 'grey', 'black'].includes(k) ? 'horse' : k; for (const i of CHARMS) i.kind = 'charm';
  const horses = [...KINDS.mare, ...KINDS.grey, ...KINDS.black]; for (const L of Object.values(KINDS)) rank(L, horses.includes(L[0]) ? horses : L); rank(CHARMS, CHARMS); for (const sl of ['weapon', 'shield', 'helm', 'body', 'horse', 'charm']) { const L = old.filter(i => i.slot === sl); rank(L, L); }
  for (const i of [...old, ...Object.values(KINDS).flat(), ...CHARMS]) i.fx = scale(i.fx, TIERS[i.tier].x);
  const draw = (s, L, great) => { const of = [0, 0, 0, 0]; for (const i of L) of[i.tier]++; const w = L.map(i => TIERS[i.tier][great || 'odds'] / of[i.tier]), sum = w.reduce((a, b) => a + b, 0); let x = Game.rnd(s) * sum; return L.find((_, i) => (x -= w[i]) <= 0) || L.at(-1); }; // a rarer thing turns up less often
  const known = i => Gear.LIST.find(x => x.name === i.name); // also right for things found in older saves
  const kindOf = i => i.kind || known(i)?.kind || (i.slot === 'weapon' ? (/axe$/i.test(i.name) ? 'axe' : /mace$/i.test(i.name) ? 'mace' : 'sword') : i.slot === 'body' ? 'coat' : i.slot), tierOf = i => i.tier ?? known(i)?.tier ?? (Gear.sum(i) > 1.1 ? 1 : 0);
  const all = [...Object.values(KINDS).flat(), ...CHARMS];
  for (const i of all) if (!Gear.LIST.some(x => x.name === i.name)) Gear.LIST.push(i); // so that they can be found and won as well
  return { KINDS, TIERS, all, draw, kindOf, tierOf, scale };
})();
if (typeof module !== 'undefined') { module.exports = Trove; globalThis.Trove = Trove; }
