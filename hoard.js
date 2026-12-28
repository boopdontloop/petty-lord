// Petty Lord: the great mass of Fine and Rare gear, and a few more Storied pieces, so that Storied things are a tenth
// of all named gear and Legendary things a twentieth. Format: name | description, under # kind and tier (0 Fine, 1 Rare, 2 Storied).
// The buffs are worked out below: each kind has its own shapes, scaled until the piece is as strong as others of its tier.
const Hoard = (() => {
  const TEXT = `
# sword 0
Bread and Butter|A short, useful blade that has never been famous
Tom’s Regret|Tom sold it too cheaply, and says so
Kitchen Help|It was a carving knife once, and has grown up
Early Riser|It is out of the scabbard before you are
The Spare|Somebody always needs one
Small Mercy|The point is a little blunt, which is the mercy
Goose Feather|So light that people check whether you are wearing it
Rusty Welcome|The rust is only on the outside
The Apprentice|The smith’s boy made it, and the smith was surprised
Left Behind|It was found under a bench at Warwick
Fair Weather|It does not like the rain
Crooked Smile|The edge bends a little to the left
Two Shillings|That was the price, and it was fair
Pigeon|It always finds its way home
The Clerk|Thin, neat and good at finishing lines
Cold Porridge|Grey, plain, and better than nothing
Nobody’s Uncle|There are initials on it, and no one knows them
The Hem|It cuts cloth beautifully
Mud Lark|It came out of the river, and cleaned up well
Good Enough for Him|His last words, more or less
Short Notice|A short sword for a sudden sort of day
Tinker’s Pride|Mended in four places, and none of them show
Wet Wednesday|It was finished on one
Robin|Small, brave, and red at the front
The Yardstick|Exactly a yard long. It settles arguments
Old Buttons|There are three buttons set in the grip
Plough’s Cousin|It is made of the same iron, and works the same hours
Sixth Son|Nobody expected much of it
The Whistler|There is a nick near the point that sings
Market Day|Bought between a goose and a cheese
Hand-Me-Down|Four brothers have carried it, and three were careful
The Politely Asked|It is usually enough to show the handle
# sword 1
Swan’s Neck|It has a long, slow curve in the guard
Lawful Heir|It has been left to somebody in seven wills
The Second Verse|Everyone remembers the first one. This is worse
Frost Fair|The steel has a pattern like ice on a pond
Thin Excuse|Narrow, quick, and rarely believed
Seven Springs|It was cooled in seven different wells
The Ferry Toll|One way only
Black Bread|Dark, heavy, and it keeps you alive
Lady’s Mantle|There are green leaves along the blade
Curfew|It means that it is time to go home
The Red Margin|The groove has never come quite clean
Candle’s End|It has seen a good many people to bed
Night Errand|The scabbard is lined with wool, so that it makes no sound
Bishop’s Ransom|It was once accepted in place of a bishop
The Straight Furrow|It goes where you point it, and does not wander
Silver Tongue|There is a line of silver wire down the middle
Late Supper|People have waited up for it
Marsh Light|It seems to shine a little, over water
The Other Cheek|It takes them in turn
Pilgrim’s Shortcut|There is a cross on one side, and a map on the other
Hawk’s Errand|It goes up slowly
Quarter Day|What is owed is owed
The Magpie’s Tail|Black and white, and longer than you would think
Wolf Month|It was forged in January, by a man in two coats
Rood and Rafter|The hilt is oak from a burned church
# sword 2
The Unfinished Song|There are runes on it, and they stop halfway
Queen’s Silence|It belonged to her brother. She never spoke of it
Saint Oswald’s Reply|It is brief, and nobody has asked twice
The Long Memory|It has a notch for every promise that was broken near it
# axe 0
Splinter|It leaves them, and it gets under the skin
Woodpile|It still smells of the woodpile
The Hired Man|It turns up, does the work, and goes home
Chip|Off the old block, by the look of it
Dull Tuesday|You can put an edge on it by Thursday
Barn Door|It is hard to miss with, and hard to miss
Henwife|It has ended the careers of many hens
Little Nod|It drops forward when you walk
Gate Post|The handle was one
The Cooper’s Loan|He would quite like it back
Stump|Short, broad and rooted to the spot
Elm and Iron|Those are the two parts, and there is no third
Bad Neighbour|It took his hedge down first
Limping Jack|The head is on a little crooked
The Woodsman’s Lunch|He used it for the cheese as well
Knot|It has met every knot in Arden
Crumbs|Small pieces are what it leaves
Rainy Day|You were keeping it for one
The Handshake|It has a firm grip, and does not let go first
Magpie’s Hatchet|It was stolen, and then stolen back
Thick Ear|One corner of the blade has been folded over
Borrowed Time|The wedge is loose. It has been loose for years
Winter Fuel|It has kept eleven families warm
Bark|It is not worse than its bite
# axe 1
The Verderer|It has opinions about who may cut what
Broad Hint|The hint is nine inches wide
Wych Elm|The tree tried to keep it
Harrow Hill|It was dug out of one, beside its owner
Three Strokes|Nobody has counted a fourth
The Widow’s Gate|She keeps it behind the door, and now you do
Red Kite|It circles once, and then comes down
Cleft Oak|There is still one in the Forest with a hole that fits
The Shipwright|It has made eleven ships, and stopped a twelfth
Hard Frost|It rings when the air is cold
Copper Beech|The blade has gone a deep red-brown
Moot Point|It was laid on the table at the shire court, and the court rose
The Long Reach|You can hit a man who thinks that he is somewhere else
Beard of Saint Peter|A bearded axe, and a holy one, says the seller
Clearance|It makes room
The Tithe|It takes one in ten
Fenman’s Friend|Black bog oak and grey iron
Old Quarrel|It has been handed down with the quarrel
# axe 2
The King’s Woodcutter|It has cut down things that were not trees
Nine Men’s Work|There were ten men. It let one of them go
Silver Birch|The blade is laid with silver, in the shape of bare branches
# mace 0
Turnip Masher|It does turnips, and other things that are about that size
Cobblestone|A cobblestone, on a stick, with improvements
Bent Nail|It has hit the right thing at last
The Lump|That is all that anyone can say about it
Porridge Pot|It is as heavy as a full one
Table Leg|It came from a very good table
Knock Twice|It is only polite
Quince|Round, hard and sour
The Mallet|It used to put up tents
Goat’s Head|There are two small horns on it
Clod|A clod of iron, thrown in with a cartload of nails
Three Pounds Even|The smith weighed it for you
Dumpling|It sits heavily
Bung Starter|It has opened a great many barrels
Fence Post|A post from a fence that has gone
Blunt but Fair|It has been said of the owner as well
The Pestle|It worked for an apothecary, who was sorry to see it go
Hob Nail|It has a crown of boot nails, all the way round
Oak Gall|A brown, round knob that grew too big
The Door Knocker|People do come to the door
Heavy Sleeper|It is quite hard to wake
Miller’s Thumb|One side has been worn flat
# mace 1
Low Bell|You feel this one in your feet
Penance|It is best to get it over with
The Sexton|He rings, and then he digs
Bull’s Forehead|There is no sense in arguing with it
Six Sisters|Six ridges round the head, and they all agree
Keystone|Take it away, and things fall down
The Quarryman|It has made small stones out of large ones for forty years
Black Pudding|It is dark, and very filling
Verdict|You do not have to wait for it
The Anvil’s Son|He takes after his father
Thunder at Noon|There was not a cloud in the sky
Bronze Bishop|It has a small, disappointed face
Ram’s Welcome|It comes at you with its head down
The Full Stop|It goes at the end
Grindstone|It goes round and round, and never gets smaller
Tenth Hour|The bell has rung nine times already
Closing Argument|The other side has nothing to add
# mace 2
The Abbot’s Good Night|He kept it under the pillow, and slept very well
Domesday|Everything that it touches has been counted
# spear 0
Beanpole|It held up beans until last week
Long Tom|He is mostly handle
Hedge Stake|Someone put a point on it, and then a better one
The Goad|It is for oxen, and works on others
Eel Fork|It has lost the other two prongs
Ash Wednesday|Plain grey ash, and a serious point
Fishing Trip|It has caught two pike, and a tax man
Pitch and Toss|Better for the second than the first
Wash Line|It has held up a good many shirts
The Prompter|It helps people to remember where they should be
Sapling|It bends, but it comes back
Hay Weather|It smells of the loft that it was kept in
Boar’s Problem|It was made for boars, who did not care for it
Tall Order|It is a foot longer than it needs to be
Pointed Remark|It was only a small remark
Bargepole|You would not touch most things with it
Crow Scarer|It has stood in a field, in a hat
Shepherd’s Other Stick|This is the one that he does not show the sheep
# spear 1
Heron’s Beak|It waits, and waits, and then it is over
The Wall’s Edge|It has stood in a shield wall, and remembers how
Needle and Thread|It goes in first, and the rest follows
Winged Thing|There are two iron wings below the blade, so that it does not go too far
Reed in the Wind|It is never quite where they last saw it
The Surveyor|It measures men, and lays them out in rows
North Star|You always know which way it is pointing
Kingfisher|There is blue enamel on the socket, and then a splash
Pike’s Tooth|It is narrow, and set slightly backwards
The Usher|It shows people out
Long Division|There is usually a remainder
Whitethorn|It flowers in May, people say, if you leave it in the ground
First Rank|It has never seen the back of anybody
The Bee Sting|You notice it later on
# spear 2
Saint George’s Second|The first one broke. He never mentions it
Lark at Morning|It goes straight up, and everybody looks
# bow 0
Bent Twig|It is honestly not much more than that
Rook Scarer|It has frightened rooks, and hit one
Wet String|You should keep a dry one in your hat
The Learner|It forgives a good deal
Willow Wand|Willow is the wrong wood, but it does its best
Hare’s Breath|It misses by about that much
Poacher’s Friend|It has never been seen by daylight
Creaker|Everyone can hear that you are thinking about it
Short Ash|It is an ash bow, for a short man, or a tall boy
Sunday Practice|The grip is worn by somebody else’s Sundays
Duck Supper|It has provided several
The Hoop|It spent a winter strung, and has never got over it
Two Trees|It is made of halves that did not know each other
Grandfather’s Reach|He could hit the church from here. He was asked to stop
Cat Gut|The cat had nothing to do with it
Thrush|It is brown, plain, and has a good voice
Hedge Bow|It was cut, bent and sold in one afternoon
# bow 1
Heartwood|Red yew inside, and white yew outside
Long Shadow|It gets there before you do
The Whisperer|There is a tuft of otter fur on the string
Ninety Paces|It is happy at ninety, and hopeful at a hundred
Fen Goose|It carries a long way over flat country
Verger’s Yew|It grew in the churchyard, and it knows where people end up
Straight Answer|You will have it before you finish asking
Wild Geese|It is best in October
The Patient Wife|She can hold a thing against you all day
Harp|It has been used as one, on a slow evening
Leaf Fall|They come down quietly, all at once
Second Look|You will not get one
Moon and Willow|There is a small horn moon at each end
# bow 2
Rain from Nowhere|They look up. There is not a cloud
The Last Swallow|It leaves late, and it always arrives
# shield 0
Cart Wheel|It was one, and still has the hub
Bread Board|There are knife marks on the back
The Trapdoor|It has a ring in the middle that nobody can explain
Old Lid|It came off a barrel of herrings
Patchwork|There are more patches than shield
Muddy Boots|The paint has come off at the bottom
The Ale-Coloured One|It was white when it was new
Half a Gate|The other half is still in the field
Two Planks|And eleven nails
Duck Pond|It is green, round and rather flat
The Shy Lion|Whoever painted it had never seen one
Cheese Rind|It is thick, yellow and hard to finish
Something Blue|It was borrowed as well
Thick Skin|It is three layers of ox, and one of glue
Pot Belly|It bulges out in the middle
Bent but Willing|It has been stood on by a horse
Neighbour’s Door|He has not asked about it yet
Wooden Apology|It arrives before you do
The Tray|It has carried soup
Plain Lime|Limewood, with no paint, and no opinions
Bee Board|It came from the top of a hive, and it hums
Leaning Tower|It is a kite shield that will not stand up straight
The Fat Goose|There is a goose on it, looking the wrong way
Windbreak|It is good against arrows, and very good against drizzle
Elbow Room|It gives you about that much
Raft|It floats. That has been tested
Hob’s Table|Take the legs off, and there it is
The Turnip|It is white below, and purple at the top
Stable Door|You are usually just too late with it
Soup of the Day|Something was spilled on it that will not come off
The Drum|Everyone can hear it when it is hit
Broken Plough|Somebody painted it on, for luck
Three Coats|It has been red, then green, then red
Old Leather|It creaks when it is about to rain
The Boy’s Shield|It is a little small, but he has outgrown it
Hedge Sparrow|It is small, brown and always there
Bald Patch|There is no paint where the last man leaned on it
One-Eyed Cat|The boss has come off, and been put back crooked
Sack of Oats|It is about as heavy, and about as pretty
Pie Crust|The edge has been pinched all the way round
# shield 1
The Lych Gate|You stop under it for a moment, and then go on
Winter Coat|It is covered in bearskin, and it is warm to stand behind
Hill Fort|There are three rings on it, one inside another
Saint Wulfstan’s Porch|He let everybody stand in it
Red Hart|A red deer, running, and it has never been caught
The Innkeeper|He has heard it all before
Oak Before Ash|It has a layer of each, and they do not agree
Sea Wall|It has turned back worse things than you
Iron Daisy|There are sixteen petals, and all of them are nails
The Long Table|Six people have eaten off it, and lived
Blackthorn Hedge|You can get into it, but not through it
Boar’s Shoulder|It pushes back
The Lock Keeper|He opens it when he is ready
Tall Story|It reaches from your chin to your ankle
Chessboard|Red and white squares. It is your move
Watchdog|There is a dog on it, with one eye open
The Green Man|He looks out between the leaves, and says nothing
Snail|It is slow, but it is always at home
Mother Superior|She has never once been moved
House of Sighs|They come from the other side of it
The Moat|It is painted with blue water, all the way round
Bell and Candle|The book is on the back
Cross and Crown|It has a gold cross, on a white ground, with a dent
Weather Side|It has always been hung on the outside wall
The Quiet Dog|He does not bark first
Hollow Oak|A man hid in the tree once, and this is part of it
Wattle|It is woven like a fence, and gives like one
Tin Halo|There is a bright ring round the boss
Old Faithful|It has come home on its own, twice, on a cart
The Portcullis|It comes down when you want it to
# shield 2
The Closed Gate|It has never been opened from the outside
Mercy Seat|Five men have hidden behind it at one time
Nine Wells|There are nine blue circles on it, and it has never burned
The Raven’s Lodging|The bird on it belonged to a king, and still looks for him
Candle in the Window|There is gold at the centre, and it seems to stay lit
# helm 0
Porridge Bowl|It has been one, and you can tell
Cow Bell|It was made from a cracked one
The Colander|Those are not holes. They are for air
Turnip Top|There is a tuft of green wool in it
Dented Dignity|It is the owner’s that has the dent
Thimble|It is small, and pointed at the top
Half an Egg|It sits on you like the top half of one
Straw Lining|The straw is new. The rest is not
Old Sam|He left it to you, in a way
Mole|It is dark, and you cannot see much
Milk Pail|The handle goes under your chin
Pinch|It is a little tight above the ears
The Loose Tooth|The nose guard wiggles
Rust Bucket|It is mainly the first part
Boiled Leather|It has been boiled, and so have you
Cap and Bells|There were bells. They have been taken off
The Hand Basin|You may wash in it as well
Limpet|It takes two people to get it off
Penny Plain|There was a twopenny one too
Under the Bed|That is where it was
The Nut Bowl|It is empty at present
Sore Thumb|The last smith who mended it was in a hurry
Smoke Hole|It is tall, and there is soot in it
Wren|It is very small, with a tail at the back
The Sieve|One arrow has been through it, and out again
Low Beam|It has met them all
Cabbage Leaf|It curls at the edges
Tuppence|It was found on a scarecrow, who did not argue
Onion|There are layers, and it makes your eyes water
Cold Forehead|It is iron, and it is November
Hen’s Nest|Something has been living in it
The Funnel|Upside down, it is quite useful
Ear Ache|It has thick flaps, and it rings
Button Mushroom|It is round, and grows on you
Jug|There is almost a spout
Harvest Hat|Someone has sewn a straw brim to it
The Tilt|It always sits a little to one side
Cooking Lesson|There is a scorch mark inside
Squint|You will have to turn your head
Brother’s Old One|He says that he is not using it now
# helm 1
High Tide|There is a wavy line round it, as if left by the sea
The Steeple|Pointed, narrow and closer to God
Hart’s Tongue|There is a green fern cut into each side
Night Watch|It is painted black, inside and out
The Sober Judge|It makes you look as if you have already decided
Crowned Wren|She is the smallest of the birds, and the king of them
Quicksilver|Nothing seems to stay on it, not even rain
Good Counsel|It keeps your head where it belongs
The Iron Loaf|It is round, brown and solid all through
Hawk’s Hood|It keeps you calm until you are needed
Two Winters|It took that long, and he did nothing else
The Stern Archdeacon|People stop talking when you put it on
Flint|There are sparks when it is hit
Morning Star|It has one bright rivet at the front
Bell Founder|It was cast by one, who should not have, and it is perfect
Straight Face|The nose guard helps you to keep one
The Long View|It is cut away at the eyes, by somebody clever
Cloud Cap|It is padded with goose down, and it is grey
Saint Alban’s Trouble|He would have been glad of it
The Turned Page|There is a strip of old writing under the leather
Oak Apple Crown|There are bronze oak leaves round the brow
Hard Winter|It has been through one, on a man who has not
The Lookout|It stands a little taller than the rest
Quern Stone|It has been turned against a good many people
Fox at Bay|It has two small ears, and a bad temper
Red Plume|It has a red horsetail, which has never been caught
Cold Iron|It keeps away elves, and most arrows
Lead Us Not|The rest of the prayer is on the inside
The Schoolmaster|You find yourself sitting up straight
Mill Wheel|Blows go round it, and off the other side
# helm 2
The Hermit’s Roof|He lived under it for thirty years, and nothing touched him
Crown of Rain|There are silver drops round the edge, and they never fall
Saint Aldhelm’s Joke|He is the only saint who made them, and you will see it later
The Old Queen’s Thimble|It is far too large for a thimble. She was that sort of queen
Eagle’s Attic|It is high, bright, and the view is remarkable
# coat 0
Moth’s Dinner|They have left most of it
Sack Cloth|There are ashes in the pockets
Father’s Old Coat|You have nearly grown into it
Bacon Rind|It is leather, and it smells a little of bacon
Thirteen Buttons|There is one more than it needs
Damp Wool|It has never been completely dry
The Straw Man|It is stuffed with straw, and so was he
Cowhide|It was a good cow
String and Hope|One of them is quite strong
The Tight Fit|You should not breathe out suddenly
Rag and Ring|There are rings on the front, and rags on the back
Cousin’s Loan|He has made you promise to bring it back clean
Potting Shed|There is still earth in the seams
Short Sleeves|They were longer once
Boiled Shirt|It was boiled with wax, and stands up by itself
Mended Monday|It was torn on the Sunday
The Laundry|It has been washed too often, and too hot
Pig’s Ear|He was trying to make something else
Half Mail|It covers the half that you like best
Stuffed Goose|It is stuffed with what the goose left
The Creak|You will not surprise anybody
Bolster|It was made for a bed, and a bed is where you will wish you were
Tar and Canvas|It keeps out water, and some knives
Hop Sack|You sleep well in it
Knee Length|On a shorter man
Rat’s Lodging|He has moved out, most likely
Brown Study|It is made of brown leather, with a serious cut
Farm Gate|There are five iron bars sewn across the chest
The Tablecloth|It has eleven layers of linen, and one of gravy
Loose Threads|It is best not to pull any of them
Belt and Braces|It has a great many straps
The Horse Blanket|The horse has another one
Bailiff’s Leavings|He took the good one
Itch|It turns aside most blows, and all sleep
Pedlar’s Promise|He said that it was mail
Old Sail|It has been to Norway, and did not enjoy it
Second Helping|It has been let out at the sides
The Undershirt|It should go under something
Hen Netting|The rings are rather far apart
Six Pockets|They are full of iron plates, and one apple
Barrel Staves|There are nine of them, and you walk like a barrel
# coat 1
Fish Scale|It is small, bright, and all the scales overlap
Heavy Rain|That is the noise it makes when you run
The Notary|Every ring is signed and sealed
Ploughman’s Mail|It is wide in the shoulder, and plain
Dragon’s Laundry|It has been through a fire, and came out cleaner
Close Friends|The rings are so tight that nothing comes between them
The Deacon’s Doubt|He wore it under his robes, in case
Autumn Leather|It is red and gold, and it is waxed until it shines
Stone Curlew|It is speckled, and hard to see on a hill
Full Moon Mail|It was polished with sand every night for a year
River Bed|It is grey, smooth, and things slide over it
The Double Row|Every ring goes through six others
Bear Garden|There is bearskin on the shoulders, and it still looks cross
Marriage Bed|It is quilted, solid, and has lasted
The Horn Coat|It is made of slices of cow horn, laid like slates
Warden’s Wool|There is thick felt below, and iron above
Tenant’s Rights|It is very hard to get him out of it
The Slate Roof|It covers everything, and rattles in a wind
Black Ram|It is black wool, black leather and black iron
Old Soldier|It knows when to lie down
Hard Bargain|He would not go lower, and you see why
Twelve Apostles|There are twelve plates, and one has been replaced
The Smith’s Own|He made it for himself, and then he sold it
Winter Barley|It stands up in all weathers
Cloister|It is quiet inside, and the walls are thick
The Night Shirt|It is light enough to sleep in, and some have had to
Hedge Priest|It is poor on the outside, and faithful underneath
Good Fences|They make good neighbours
Boiled Oak|It is leather, tanned in oak bark for two years
The Long Coat|It reaches below the knee, and is split so that you can ride
Iron Fleece|It curls like wool, and is not at all soft
Eel Skin|Hands slide off it
# coat 2
The Cathedral|It took three smiths nine years, and one of them went blind
Snow on Snow|It is white mail over white linen, and arrows lose it
The Honest Thief|It has been stolen five times, and has always come back
Saint Edith’s Needlework|There is not one loose thread, and there never has been
Dark Before Dawn|The rings are blue-black, and the edge is gold
# mare 0
Buttercup|She is yellow in summer, and brown the rest of the year
Dumpling Kate|She is as wide as she is long
Goody Pottage|She has raised seven foals, and most of the stable boys
Clover|She stops for it, whoever is watching
Old Peg|She has one wooden shoe, for best
Daisy Chain|Her mother was Daisy, and so was hers
Moss|She is soft, slow and good on wet ground
Puddle|She walks round them all
Honeypot|Flies love her, and so does everyone else
Teasel|You cannot get a comb through her
Sweet Reason|She can be talked into nearly anything
Hazelnut|She is small, round and brown
Rosemary|She never forgets a gate
Dorcas|She is always doing good
Little Wet Foot|She crossed the ford first, and has been proud ever since
Sorrel|She is the same colour as the leaf in autumn
Thistledown|She goes wherever the wind does
Gammer Grey|She was grey when you were a child
Butter Churn|Nothing on her stays still
Plum|She is dark, sweet and a little soft
Ditchwater|She is not dull, whatever people say
Hopscotch|She has one white leg, and favours it
Pottle|She drinks four pints at a time
Sister Agnes|She disapproves, but she comes
Wheatear|There is a white flash when she leaves
Gingerbread|She is brown, with white at the corners
Half Past|She is always a little late
Mousie|She is grey, shy and very fond of cheese
Tansy|She is bitter in the morning, and better by noon
Applecart|She has upset three
Wagtail|You can tell what she thinks from behind
Sunday Goose|She is slow, but nobody would hurry her
Pepperpot|She is black at the ends, and makes people sneeze
Primrose|She is the first out, every spring
Low Gate|She has never jumped a high one
Linnet|She makes a small, pleased noise at supper
# grey 0
Ash Heap|He looks as if he has rolled in it, and he has
Dusty|He was white when you bought him
Fog|He is hard to see, and hard to find
Old Slate|He is as grey as a roof, and almost as fast
Pewter|He is dull, but he polishes up
Badger’s Cousin|He has a stripe, and bad manners
Drizzle|He goes on, steadily, all day
Goosefeather|He is lighter than he looks
Cobweb|He was found in a corner of the barn
Limekiln|He is grey, and warm to stand beside
# grey 1
Silver Penny|He turns up when you have given up looking
Winter Sky|He is grey all over, and there is snow in him
Ghost of Kenilworth|He is not one, but he does not mind the talk
Merlin’s Mule|He is no mule, and says so
The Deacon|He is thin and grey, and very sure of the road
Quarry Dust|There is a cloud behind him, wherever he goes
Heron Grey|He stands on three legs, and thinks
Iron Filing|He is always drawn to the same mare
Storm Petrel|He is cheerful only in bad weather
Oyster|He is grey outside, and nobody has seen the inside
Gull|He is loud, and he takes your bread
Sharp Frost|There is a crackle when he sets off
Milestone|He has passed a great many of them
Old Rope|He is tough, grey, and hard to break
Flint Hill|He was foaled on it, on the steep side
Dapple Dick|He has forty spots, and a boy has named each one
The Moon’s Brother|He is awake at the same hours
Steel Yard|He weighs everybody up
High Wind|He leans into it, and enjoys himself
The Grey Friar|He is quiet, and he asks for very little
Millpond|He is smooth on top, and deep
Hoar Apple|He is named for the tree on the hill where Harold stood
Pale Rider|The rider is you, after the first gallop
Tin Whistle|You can hear him breathe a mile away
Late Snow|Nobody was expecting him
# black 1
Tar Barrel|He is black, round, and likely to go up
Soot|He gets into narrow places, and comes out worse
Sloe|He is small, black, and bitter
Charcoal|He is black all over, and it comes off on you
Blackberry|He is sweet by October
Raven’s Wing|There is blue in his coat, when the sun is out
Midwinter|He is dark by the middle of the afternoon
Pitch|He sticks to a thing until it is done
The Undertow|You do not feel it until your feet have gone
Crow Hill|He came down it one night with no rider, and you kept him
# black 2
The Sheriff’s Mistake|He sold him in a temper, and has asked for him back every year
Hell for Leather|He has worn out six saddles, and one saddler
Black Monday|People remember where they were
The Drowned Bell|There is a low note in his chest when he runs
King of the Hedgerow|He has gone through every one between here and Wales
# charm 0
A Bent Pin|It was lucky for somebody, once
Rabbit’s Other Foot|He did not have much use for either of them
The Smooth Pebble|It fits your thumb exactly
Half a Horseshoe|You found the lucky half, you hope
A Goose Quill|It has written one good letter
The Knotted String|There are nine knots, and you have forgotten what for
A Dried Frog|It is supposed to be good for something
Cork from a Good Evening|You remember most of it
The Broken Comb|She laughed when it broke
A Wooden Spoon|It was given for coming last
Candle Stub|It has an hour left in it
An Acorn Cup|It is from the oldest oak in Arden
The Chipped Bead|It is blue, and it came a very long way
Baby’s Tooth|It is your own, your mother says
A Snail Shell|Nobody is at home
Fish Bone Cross|A child made it, very carefully
The Lead Soldier|He has lost his spear, but not his nerve
Sprig of Rowan|It is against witches, and it has worked so far
A Cold Key|It is always cold, even in July
Ribbon from a Fair|You won it, or she did
The Farthing|It is a quarter of a penny, and all of your luck
A Cat’s Whisker|He left it on your pillow
Salt in a Twist|You should throw it over the left one
A Cherry Stone|You counted, and it came out as lord
The Empty Purse|It can only get better
Owl’s Feather|It makes no noise at all
A Scrap of Sail|It has been further than you have
The Odd Glove|The other one is somewhere, thinking of it
Piece of the Old Bridge|You were on it at the time
A Clay Marble|It has beaten every other marble in the village
The Burned Wick|It went out just in time
Mole’s Paw|It is for toothache, and it does not work on that
A Hazel Nut|There are two in the one shell
Dog’s Collar|He was a very good dog
Last Year’s Holly|It is bad luck to throw it out
# charm 1
The Miller’s Honest Thumb|It is carved from bone. There has never been a real one
Saint Christopher in Tin|He is carrying somebody, and he looks tired
The Unlucky Penny|It has had all its bad luck already
Badger’s Tooth on a String|It has bitten the last three people who laughed
Bottle of Jordan Water|It was filled at Coventry, but blessed all the same
A Ring Too Small|It was hers, and it goes on your little finger
The Anchorite’s Crumb|She lived on one a day for forty years
Splinter of the Moot Oak|Every bargain in the shire was made under it
A Swift’s Egg|It has never broken, though you have fallen on it twice
The Gravedigger’s Wink|He put it in writing. It says not yet
Bee in Amber|She has been about to land for a very long time
The Third Candle|Two burned down that night, and this one did not
A Thread of Altar Cloth|It is gold, and it was a gift, you said
Hare’s Ear|You hear things a little sooner
The Hollow Coin|There is a very small prayer inside
A Smith’s Nail|It was the first that he ever made, and the best
Moonwort in Wax|It opens locks, and draws nails out of horseshoes
The Wise Woman’s Shrug|It is a small clay figure. That is as clear as she gets
A Blue Glass Eye|It does not blink first
Adder Stone|It has a hole in it. You can see trouble through it
Bell Clapper|The bell was stolen. It has been quiet ever since
A Page of Psalms|It is the one about the valley
The Drover’s Knot|It has never slipped
Swan Feather|It is said that they only sing the once
Jet Cross from Whitby|It grows warm, when you rub it
A King’s Button|It came off at Hastings, and somebody picked it up
Lodestone|It points north, and so you are never wholly lost
# charm 2
The Saint’s Left Sandal|The right one is in Rome. They are both a little worn
A Star That Fell|It is a small, black, heavy thing, and it was seen to land
Mother’s Thimble|It has stopped more sharp points than any shield in England
`;
  // the shapes that a piece of each kind can take. att, dmg, def, prot, shock and shoot are scaled, and so are hit and mor; the rest are fixed
  const S = {
    sword: ['att .6 hit 5', 'att .8 dmg .5', 'att .5 hit 8', 'att .6 hit 4 dmg .3', 'att .6 mor 4', 'att .8 hit 3', 'att .5 hit 6 mor 2', 'att .7 dmg .7 hit -2', 'att .6 dmg .3 mor 2'],
    axe: ['att .7 dmg 1', 'att .6 hit 4 dmg .6', 'att .8 dmg 1.2 hit -3', 'att .9 dmg .7', 'att .6 dmg .8 mor 2', 'att .7 dmg .8 shock .2'],
    mace: ['att .7 dmg .8', 'att .7 dmg .6 shock .2', 'att .6 hit 5 dmg .5', 'att .6 dmg .7 mor 3', 'att .8 dmg 1 hit -3', 'att .9 dmg .6'],
    spear: ['att .6 shock .5', 'att .6 hit 5', 'att .7 def .3', 'att .5 hit 4 shock .4', 'att .7 dmg .5', 'att .5 mor 3 shock .4'],
    bow: ['shoot .7', 'shoot .6 hit 3', 'shoot .6 mor 2', 'shoot .8 att .1', 'shoot .5 hit 4 mor 1'],
    shield: ['def .7 guard 1', 'def .8 mor 2', 'def .6 guard 1 mor 2', 'def .6 breath 1', 'def .9 guard 1 breath -1', 'def .6 prot .2', 'def .6 mor 4'],
    helm: ['def .4 prot .4', 'def .5 prot .3', 'def .4 prot .3 mor 3', 'def .4 prot .5', 'def .4 prot .3 hit 2', 'def .5 prot .3 mor 2'],
    coat: ['def .7 prot .7', 'def .6 prot .8', 'def .8 prot .6', 'def .8 prot .8 breath -1', 'def .6 prot .6 mor 3', 'def .5 prot .7 life 1', 'def .5 prot .6 breath 1'],
    horse: ['shock .7 att .2', 'shock .6 mor 3', 'shock .7 def .3', 'shock .9', 'shock .6 def .3 mor 2', 'shock .7 hit 3', 'shock .5 breath 1'],
    charm: ['mor 6', 'hit 5', 'life 1 mor 2', 'breath 1 mor 2', 'mor 4 hit 3', 'guard 1 mor 2', 'life 1 hit 2', 'def .3 mor 2', 'att .3 mor 2'],
  };
  const BAND = { sword: [[.7, 1], [1.05, 1.3], [1.45, 1.8], [2.02, 2.34]], axe: [[.95, 1.15], [1.3, 1.45], [1.8, 1.95], [2.18, 2.54]], mace: [[.85, 1.05], [1.25, 1.4], [1.6, 1.8], [2.02, 2.34]], spear: [[.75, 1.05], [1.2, 1.4], [1.6, 1.8], [2.02, 2.34]], bow: [[.5, .8], [.95, 1.2], [1.4, 1.6], [1.79, 2.08]], shield: [[.5, .9], [.95, 1.15], [1.35, 1.5], [1.68, 1.95]], helm: [[.45, .7], [.8, .95], [1.15, 1.3], [1.46, 1.69]], coat: [[.6, 1], [1.15, 1.35], [1.65, 1.8], [2.02, 2.34]], horse: [[.5, .85], [.95, 1.25], [1.5, 1.8], [2.02, 2.34]], charm: [[.25, .55], [.6, .8], [.9, 1.1], [1.23, 1.43]] };
  const WHOLE = ['guard', 'breath', 'life'], FEW = ['hit', 'mor'];
  const STEPS = []; for (let x = .1; x < 6; x += .02) STEPS.push(x);
  function buffs(kind, tier, n, of) { // the same piece always comes out the same
    const a = S[kind][n % S[kind].length].split(' '), base = {}, [lo, hi] = BAND[kind][tier], want = lo + (hi - lo) * ((n * 7) % of) / Math.max(1, of - 1); for (let i = 0; i < a.length; i += 2) base[a[i]] = +a[i + 1];
    // the sum is the one in Gear.sum, worked out without building every candidate, because this runs for a thousand pieces each time the game opens
    const K = Object.keys(base), V = Object.values(base), PER = K.map(k => Gear.PER[k] || 1), at = (v, k, x) => WHOLE.includes(k) || v < 0 ? v : FEW.includes(k) ? Math.max(1, Math.round(v * x)) : Math.max(.1, Math.round(v * x * 10) / 10);
    const N = STEPS.length, sum = n => { let t = 0; for (let i = 0; i < K.length; i++) t += at(V[i], K[i], STEPS[n]) * PER[i]; return t; }, first = (lo, hi, ok) => { while (lo < hi) { const m = lo + hi >> 1; if (ok(m)) hi = m; else lo = m + 1; } return lo; };
    // the sum only grows from step to step, so the best step is the first one that reaches it, or the first of those that fall just short
    const up = first(0, N, n => sum(n) >= want), low = up ? sum(up - 1) : 0, down = up ? first(0, up - 1, n => sum(n) >= low - 1e-9) : 0, best = STEPS[up === N || up && Math.abs(sum(up) - want) >= Math.abs(low - want) - 1e-9 ? down : up];
    return Object.fromEntries(K.map((k, i) => [k, at(V[i], k, best)]));
  }
  const SLOT = { sword: 'weapon', axe: 'weapon', mace: 'weapon', spear: 'weapon', bow: 'weapon', shield: 'shield', helm: 'helm', coat: 'body', mare: 'horse', grey: 'horse', black: 'horse', charm: 'charm' }, LIST = [];
  for (const part of TEXT.trim().split(/^# /m).slice(1)) {
    const [top, ...rows] = part.trim().split('\n'), [group, t] = top.split(' '), kind = SLOT[group] === 'horse' ? 'horse' : group, tier = +t;
    rows.forEach((l, n) => { const [name, what] = l.split('|'), i = { name, slot: SLOT[group], fx: buffs(kind, tier, n, rows.length), what, kind, tier }; LIST.push(SLOT[group] === 'horse' ? { ...i, group } : i); Gear.LIST.push(i); Trove.all.push(i); Trove.KINDS[group]?.push(i); });
  }
  // the colour of a horse, so that the picture agrees with the words
  const hair = name => { const i = LIST.find(x => x.name === name && x.kind === 'horse'); return !i ? null : i.group === 'mare' ? /^(Gammer Grey|Mousie|Thistledown)$/.test(name) ? 'grey' : 'brown' : i.group; };
  return { LIST, hair, SLOT, buffs };
})();
if (typeof module !== 'undefined') { module.exports = Hoard; globalThis.Hoard = Hoard; }
