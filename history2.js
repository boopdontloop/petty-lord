// Petty Lord: historical incidents, 1168 to 1267. The format is explained in history1.js.
var HISTORY = globalThis.HISTORY || (globalThis.HISTORY = []);
HISTORY.push(`
@1169 p | The Irish king’s offer ; at Wexford
Dermot of Leinster has been thrown out of his kingdom, and is in Bristol looking for hard men with nothing to lose. He is offering land, and a daughter to whoever comes first.
- Send {kin} to seek a fortune | p-40 st+3 kin20 | They write that it is just like Wales, only the Welsh are Irish.
- Hire out some of your men | p+90 me-1 | They come home rich, with one of them missing.
- Sell him horses | p+55 | He pays you in gold rings, by the ounce.
@1170 p r | The inquest of the sheriffs
The king has come home after four years, thrown out nearly every sheriff in England, and asked everybody to say on oath what was stolen from them.
- Say exactly what the sheriff took | p+45 st+3 lo+4 | You get two thirds of it back, along with the hatred of an unemployed sheriff.
- Ask to be sheriff | p-90 st+13 | “You will do no worse,” says the king. It is not quite a compliment.
- Say that you remember nothing | wits+1 | The new sheriff turns out to be the old one’s cousin.
@1170 w ! | Murder in the cathedral
Four knights have killed Archbishop Thomas in his own church, at dusk, four days after Christmas. The king had shouted something in a temper about being rid of him. Now the king is lying on the floor in sackcloth, and will not eat.
- Go to Canterbury at once | p-25 pi+12 st+2 | The monks are giving away water with a drop of him in it. By Easter the lame are walking.
- Stand by the king | st+9 pi-9 | You are the only one in the room who tells him to eat something.
- Hide one of the four knights | p+70 in+7 pi-8 | His name is Hugh. He says that he only stood at the door. He washes his hands a great deal.
- Say that he was a proud and difficult man | wits+1 lo-6 | It is quite true. Two years later he is a saint.
@1173 p r ! | The sons’ war ; at Fornham
The young king, Richard and Geoffrey have all risen against their father, with their mother’s help and France’s money. Half of the earls are out. The other half are in, for the present.
- Fight for the old king | st+11 arms+1 die8 | At Fornham the enemy’s Flemings are singing as they cross the marsh. The peasants finish them with pitchforks.
- Fight for the sons | p+80 | You change back in good time. | 35 | st-14 es-1 in+4 | The old king forgives his sons. He does not forgive you.
- Lock up your own heir for a month, to be safe | lo-2 wits+1 | They are very offended. That is no proof of anything.
@1174 u | The king is whipped
The king has walked barefoot to Becket’s tomb, and had the monks whip him. The same morning, far off in the mist at Alnwick, the King of Scots rode into the wrong troop of knights and was captured. Everyone agrees that this was not an accident.
- Make the pilgrimage too | p-20 pi+10 | You keep your shoes on, but you take off your hat.
- Buy a share in a Canterbury inn | p-60 | It is the soundest thing that your family ever owned. It pays you back twice in ten years, and all of it in small coins. | 80 | p-0 pi-2 | The cathedral burns down in September, and so does the inn.
- Light the bonfires | ti-3 lo+7 | They are for the king, or the saint, or the Scots. Nobody asks.
@1176 p | A bridge of stone
A priest called Peter means to build a bridge of stone across the Thames. It will take thirty-three years, and it will have a chapel in the middle, where he will be buried. He is collecting.
- Give | p-30 pi+7 st+4 | Your name is on a list that hangs in the chapel until King Henry the Eighth.
- Send stone, by river | ti-4 p-10 pi+5 st+3 | It goes into the fourth pier. You can still walk over it. You tell people so.
- Build one of your own, across the ford | p-45 ti-6 lo+9 hap+5 | It is not as long. But no one has drowned since.
@1178 u | The moon splits
Five men at Canterbury were sitting out after sunset in June, when the upper horn of the new moon split in two, and spat out fire and sparks. It writhed, they swear, like a wounded snake.
- Believe them | pi+3 wits+1 | You look up every clear night for a month. It has a dark smudge that you never saw before.
- Ask what they had been drinking | lo+4 | “Water,” they say, very stiffly.
- Move the hay in early | gr+5 | You cannot say why. It rains for a fortnight afterwards.
@1181 a r | The Assize of Arms
Every free man in England must now own weapons that fit his income: mail, helmet and lance for some, an iron cap and a spear for others. The king wants to see them.
- Buy arms for all your free men | p-55 st+6 arms+1 lo+3 | They look very fierce. One of them has the helmet on backwards.
- Borrow arms for the inspection | st+3 | They go out of the back door, and round to the next village in a cart. | 60 | p-40 st-6 | The inspector recognises a dent.
- Hold a drill every Sunday | arms+1 lo-3 st+4 | After the first month, nobody has hit himself.
@1184 p | Glastonbury in ashes
The oldest church in England has burned in a day, with everything that St Patrick, St Dunstan and possibly Joseph of Arimathea had left in it. The monks are going round the country with what is left, in a box.
- Give them a night’s rest, and silver | p-20 pi+8 | They let you look in the box. It is mostly nails.
- Sell them good stone, dear | p+50 pi-5 | They pay. Seven years later, by great good fortune, they dig up King Arthur.
- Tell them that you have a thorn from the holy bush | p+15 pi-3 | You have not. They write it down anyway.
@1185 p | The keys of Jerusalem
The Patriarch of Jerusalem has come all the way to Clerkenwell to lay the keys of the Holy Sepulchre at King Henry’s feet. The king has asked for a little time. The same month an earthquake splits Lincoln Cathedral from top to bottom.
- Offer to go | p-25 pi+8 st+4 | The king says no, for himself and for you. The Patriarch says some extraordinary things on his way out.
- Give for Lincoln | p-20 pi+5 | They hire a man from Burgundy, called Hugh, who keeps a swan.
- Look at your own chimney | ti-3 wits+1 | There is a crack in it. There was always a crack in it.
@1186 a | The end of the world, in September
A letter from Toledo says that all of the planets will meet in the Scales in September, and that there will be a wind to bury cities. People are digging holes. The Archbishop has ordered a fast.
- Dig a deep cellar | ti-4 lo+4 | The day is quite still and warm. You have an excellent cellar.
- Buy land cheaply from the frightened | p-120 es+1 pi-3 | They want it back in October.
- Hold a dance on the day | ale-2 lo+9 pi-2 | If the world must end, you say, it should not find you in a hole.
@1187 a ! | Jerusalem is lost
Saladin has destroyed the whole army of the kingdom beside a hill with two horns, and taken Jerusalem. He let the people go for a ransom. When the last Christians took the city there was no such offer. The Pope has died of the news.
- Pay the tithe, a tenth of everything | p-50 pi+9 st+4 | They are calling it after Saladin, who must be the only man in the world with an English tax named after him.
- Hide half of it from the tithe men | p-20 | They are in a hurry. | 60 | p-70 pi-8 | The parish priest is one of the tithe men. He gives you such a look.
- Vow to go yourself, one day | pi+6 st+3 | “One day” is a great comfort to many people that winter.
@1189 u r ! | Everything is for sale
King Richard has been crowned, and wants to be in Palestine. He is selling sheriffdoms, castles, forests, towns and bishoprics. “I would sell London,” he says, “if I could find a buyer.”
- Buy a village | p-160 es+1 | There is a queue, and a clerk who does not look up.
- Buy an office | p-90 st+13 | You are now Warden of something. You will find out what.
- Buy your way out of the crusade | p-40 st-2 lo+3 | It is the most popular thing on the list.
- Sail with him | p-60 st+9 pi+15 arms+2 die22 | You see Acre, and a lion, and the domes of Jerusalem from a hill, a long way off. Then you come home.
@1190 p ! | The king’s tower at York
In York, on the Friday before Palm Sunday, a mob led by men who owed them money drove the Jews of the city into the royal tower. A hundred and fifty people died there, most of them by their own hands sooner than be taken. The mob burned the bonds afterwards, in the Minster. Now there are men on the Coventry road, and a family at your gate.
- Bring them in, arm your people and hold the gate | lo-4 pi+6 st+7 fight.5:the mob | The mob sees spears, and a man who has not been drinking.
- Hide them, and send them on to Northampton by night | pi+6 wits+1 | You never learn their names. A year later somebody leaves a silver cup on your step.
- Say that they were never here | pi-10 in+4 | You say it so quietly that you have to say it again.
@1191 a r | The bishop in a dress
The king is on crusade, and his chancellor, Longchamp, has made everyone in England hate him. Prince John has chased him to Dover. He tried to slip away dressed as a woman selling cloth, until a fisherman tried to kiss him.
- Ride with Prince John’s party | st+4 p+40 | John remembers his friends. He remembers what they cost, as well.
- Speak up for the chancellor | st-2 wits+1 | He was only trying to keep the king’s kingdom for him, and nobody forgives that.
- Tell the story at every inn | lo+6 | It gains a petticoat at each of them.
@1191 p | King Arthur is dug up
Sixteen feet down between two old pillars, the monks of Glastonbury have found a hollow oak with a giant in it, a woman’s yellow hair that fell to dust when a monk grabbed at it, and a lead cross that says exactly who they are.
- Go and see him | p-18 pi+3 lo+4 | His shin bone comes up to three fingers above the tall man’s knee. You are very moved, and only slightly suspicious.
- Observe that they badly need a new church | wits+1 pi-3 | The abbot smiles at you for rather a long time.
- Name a child after him | lo+3 st+2 | There are four in the village by Christmas.
@1193 p r ! | The price of a king
King Richard is in prison. He was caught in a tavern near Vienna in a cook’s apron, with a ring that was too good for a cook. The Emperor wants a hundred and fifty thousand marks. That is a quarter of everybody’s income, all of the wool from the white monks, and the plate off every altar.
- Pay your quarter | p-75 st+7 | It goes off to St Paul’s in a barrel, with the seal of the king’s mother on it.
- Pay with wool | wo-10 st+5 | Nobody at the wool store can believe how much of it there is.
- Pay Prince John to leave him there | p-40 in+3 | John is very interested. | 30 | st-15 in+5 | “Look to yourself,” writes the King of France, “the devil is loose.”
- Pay half, and swear that it is all | p-38 | There are four separate collections, because everybody has had the same thought.
@1194 a | Tournaments by licence
King Richard says that the French fight better because they practise. There are five fields in England now where knights may break each other’s bones, if they have paid. One of them is between Warwick and Kenilworth.
- Buy a licence, and ride | p-20 joust5:a knight of the Marshal’s | He salutes you, shuts his helmet, and stops being polite.
- Sell pies by the gate | p+50 lo+3 | There is nothing like watching knights to make people hungry.
- Go and look for good men | p-35 me+1 | He was knocked down twice, and got up three times. You make him an offer.
@1196 p | Longbeard
William Longbeard has been telling the poor of London that he will be their saviour, and that they pay all of the taxes for the rich. Fifty thousand of them agreed with him. He was smoked out of a church and hanged, and people have carried off the earth from under the gallows.
- Lower a rent, quietly | p-20 lo+9 hap+4 | You do not say why. They all know why.
- Forbid all talk of him | st+3 lo-6 | He is talked about in whispers instead, and in whispers he is nine feet tall.
- Ask what they pay, and add it up | wits+1 lo+3 | He was right about the taxes.
@1197 a | One bushel for all England
After four years of famine, the king has ordered that there shall be one measure for corn, one for ale, and one width of cloth, two ells between the borders, through the whole country.
- Break the old short bushel in public | lo+9 p-8 | It has been in the family for a very long time. There is a cheer.
- Keep both, for buying and for selling | p+45 pi-3 | You keep one behind the door, and one under the bed. | 60 | p-50 st-6 lo-5 | Your miller’s wife measures the one against the other.
- Weave narrow, and pay the fine | wo+4 p-10 | Nobody has yet worked out how to arrest a loom.
@1199 p r ! | A boy with a frying pan
King Richard has been killed outside a castle of no importance by a man who was using a frying pan as a shield. He forgave him before he died. There are two heirs: his brother John, and his nephew Arthur, who is twelve.
- Declare for John | st+7 | He thanks you, and looks over your shoulder to see who else is there.
- Declare for Arthur | pi+5 st-5 wits+1 | He is a boy with large eyes, in the hands of the King of France. After four years nobody sees him again, and no one will say why.
- Wait for the Marshal to choose | wits+1 | William Marshal chooses John. “You will regret nothing so much,” says the archbishop. You write down both opinions.
@1203 p | What happened to Arthur
Prince Arthur went into the castle at Rouen, and he has not come out. The jailer’s wife has started to talk about a drunken evening after dinner, a heavy stone, and the river.
- Repeat it | st-7 lo+3 | It gets back to John within the week. He smiles at you all through supper.
- Forget that you heard it | wits+1 pi-4 | The jailer’s wife is starved to death in a cellar, with her son. You are very glad that you forgot it.
- Have a mass said for him, by name | p-10 pi+8 st-4 | The priest swallows, and says it.
@1204 u r ! | Normandy is lost
After a hundred and thirty-eight years, Normandy is gone. Anyone who holds land on both sides of the sea must choose. The great-aunt who has always lived at Falaise writes to ask if you are English now.
- Be English | st+3 lo+8 fg+6 | You say it aloud to see how it sounds. It sounds quite natural.
- Try to keep a foot on each shore | p+50 | It costs you two sets of lawyers, and pays for three. | 45 | st-8 p-40 | Two kings are now angry with you.
- Buy out your French cousins | p-130 es+1 | They need money, and they cry, and they count it.
@1204 w | The Thames is frozen
From January to March, no plough has gone into the ground. In London they are selling ale by the pound and wine by the block. A hundredweight of wheat costs what a horse did.
- Share the seed corn with your tenants | gr-18 lo+9 hap+4 | Everyone sows late, but everyone sows.
- Sell at the price | gr-14 p+75 lo-7 | You have never had such cold hands, or such a warm chest.
- Slide on it | p-6 lo+5 | You are really much too old. You go again.
@1207 p r | A thirteenth of everything
King John wants a thirteenth part of all that everyone owns: every cow, spoon and bed. People have been caught hiding their goods in monasteries. He has also taken against the new Archbishop, Langton, and the Pope has taken against him.
- Declare it honestly | p-55 st+5 | The clerk seems moved. He had begun to believe that he would never meet one.
- Hide the spoons with the monks | p-25 | The abbot says that he has never seen so many spoons. | 55 | p-70 st-5 | King John’s men search the monastery. They are not religious.
- Send a cow with a note round its neck | p-50 lo+5 st-1 | It is thirteen years old. You thought that it was about right.
@1208 p ! | The bells stop
The Pope has shut England. There will be no mass, no bells and no weddings in church, and the dead are to be buried in ditches with no prayers. It will go on for six years. King John has locked up all of the priests’ sweethearts, and is charging a ransom.
- Hold prayers in the barn | pi+8 lo+7 | The priest does not officially know. He officially stands behind the plough and mouths the words.
- Seize the church’s barns, as the king allows | p+70 gr+15 pi-12 | You are only looking after them. Everyone in England is only looking after them.
- Consecrate a corner of your own field | p-10 pi+6 lo+6 | It has a hawthorn hedge. Afterwards nobody ever ploughs it.
- Pay the ransom on the priest’s Alice | p-12 lo+6 | He has never been so embarrassed, or so grateful.
@1210 a r | The lady of Bramber
Matilda de Braose said aloud what had happened to Prince Arthur. King John has shut her up in a castle with her eldest son, a sheaf of wheat and a piece of raw bacon. On the eleventh day they opened the door again. One of her grandsons has got as far as your orchard.
- Hide him | pi+8 lo+5 st-2 | He is six, and he bites. In five years’ time he is a very useful friend.
- Hand him over | st+8 pi-14 in+8 | You have a letter of thanks from the king. You burn it, but it does not help.
- Give him a pony, and point west | p-15 pi+4 | He looks back once, from the top of the hill.
@1212 u | The bridge on fire
The new stone bridge at London had houses on it from end to end. The fire caught both ends of it at once, with the crowd in the middle. In Yorkshire a hermit called Peter says that John will not be king by next Ascension Day.
- Put a tub of water by every door | ti-2 lo+5 | It is the law in London from now on, and your cook thinks it is a wonderful place to keep eels.
- Ask the hermit about your own family | p-10 wits+1 | “Roses,” he says, and shuts the door.
- Lay money on Ascension Day | p-20 | You lose. The king spends the day at a picnic, and has the hermit hanged. | 30 | p+60 | He gave his crown to the Pope on the day before. Your bookmaker is a lawyer, and pays you.
@1214 u r | Bouvines ; at Bouvines
In one Sunday afternoon in Flanders, the King of France has beaten the Emperor, the Count of Flanders and all of King John’s money. John is coming home with nothing, and he wants to be paid for it by those who did not go.
- Say that you were there | st+5 | You describe the dust. Nobody asks you which side the river was on. | 60 | st-9 | “Which side was the river on?” says the Earl of Salisbury, who was captured there.
- Refuse to pay | lo+6 st-3 | “We did not owe service in Flanders,” you say, along with half of the north. It is remarkable how good it feels.
- Pay | p-60 st+3 | It buys you about eight months.
@1216 a ! | The crown jewels in the Wash
King John tried to cross the sands of the Wash with all of his baggage, and the tide came in. The crown, the plate and the relics went down with the horses. He has died at Newark, in the middle of a storm, after too many peaches and too much new cider. His son Henry is nine.
- Dig in the mud | p-15 pi-2 | You find a silver spoon and somebody’s boot. | 25 | p+120 | You find a cup. You melt it down the same night, and never tell a soul.
- Kneel to the boy | st+9 pi+4 | They crown him with one of his mother’s bracelets. Old William Marshal cries, and says that he will carry the boy on his shoulders from island to island if he has to.
- Hold out for the French prince | p+60 | London is his already, and he pays in advance. | 40 | st-12 es-1 | He goes home the next summer, with ten thousand marks. You do not get any of it.
@1217 p r ! | The Fair of Lincoln ; at Lincoln
William Marshal is seventy, and is going to fight the French in the streets of Lincoln to save a boy king. He was in such a hurry to charge that he forgot his helmet.
- Charge behind him | st+13 arms+1 die7 | You go up the hill in the noise. The old man goes through them like a plough. The looting is so good that people call it a fair.
- Hold the horses | st+4 p+30 | Somebody has to. One of them turns out to be the Count of Perche’s.
- Send your crossbowmen | st+6 | They shoot from the roofs, at the horses. It is horrible, and it works.
@1217 u | Eustace the monk
A pirate who used to be a monk, and who is said to be a wizard, was bringing the French army over by sea. The English threw powdered lime in his eyes off Sandwich and offered him a choice of places to have his head cut off: the rail, or the side of the ship.
- Buy a captured sail | p-15 wo+6 | It makes forty shirts. They all smell of wine.
- Take in a French ship’s boy | p-6 pi+4 lo+3 | He is called Perrin. He never goes near the river.
- Hold a feast on St Bartholomew’s day | ale-2 p-10 lo+7 | The war is over. It takes everyone a little while to believe it.

@1219 p | The best knight in the world
William Marshal is dying in his bed at Caversham. He has served five kings. He is giving away his robes to his household, and he told the clerk who thought that they should be sold to shut his mouth.
- Go to say goodbye | p-12 st+6 wits+1 | He does not know you, but he tells you about a tournament. “I won everything,” he says, “and it all went on other people.”
- Give away your own spare robes | p-20 lo+8 pi+4 | The miller looks magnificent in yours.
- Hire one of his men | p-45 me+1 | He is so well mannered that it frightens the kitchen.
@1220 u | The saint is moved
They are moving St Thomas of Canterbury from the crypt to a shrine of gold, with a ruby the size of a thumbnail. There is free hay for all comers along the road from London, and free wine in the gutters.
- Go, with the whole household | p-35 pi+9 lo+8 | It is mainly remembered for the wine.
- Sell hay to the Archbishop | p+50 | It is free to them. It is not free to him. He is in debt for the rest of his life, and so is the next one, and the next.
- Work through the holiday | gr+7 lo-6 | You have the only haystack in the shire, and it does not make you any friends.
@1222 u | The wrestling match
London beat Westminster at wrestling on St James’s day, and Westminster’s steward asked for a return match and hid armed men behind the hedge. For two days the London crowd shouted for the King of France and pulled down houses. The ringleader offered fifteen thousand marks for his life as they put the rope on him.
- Hold a match of your own, with fair rules | p-10 lo+9 | Your blacksmith is thrown by a dairymaid from Hensworth. It is talked about for thirty years.
- Forbid games on saints’ days | st+2 lo-6 | They play at wrestling behind the church instead.
- Wrestle in it yourself | duel4:the champion of the next village | There is oil, there is mud, and there is a very large man named Tib. It is agreed that swords are more dignified.
@1224 u r | Eighty men on a wall ; at Bedford
The brother of Falkes de Bréauté has kidnapped a judge, and shut him up in Falkes’s castle at Bedford. The boy king is sixteen, and has cut off his own supper until it falls. It takes eight weeks. He hangs all eighty of them.
- Take the outer court with the men of Dunstable | st+8 arms+1 p+35 die8 | You get in by the barn. There is still bacon hanging in it.
- Ask for mercy for the garrison | pi+7 st-3 | The young king looks at the archbishop, and shakes his head. He has been waiting for somebody to take him seriously.
- Buy the stones afterwards | p-25 st+2 ti+4 | They are good square ones. Somebody has carved a mill and a moon on one of them.
@1224 a | The barefoot friars
Nine men with no shoes, no money and no luggage have landed at Dover. They sit round a pan of old beer dregs, passing it from hand to hand, and laughing. Two of them have reached Coventry and are asking to live in the worst place in town.
- Give them the damp cottage by the ditch | pi+10 lo+4 | Every morning you can hear them singing in it. It leaks.
- Give them shoes | p-8 pi+4 | They thank you, and give the shoes to the first man they meet.
- Ask one of them to preach to you honestly | pi+6 wits+1 st-2 | He does. You do not ask him again until the year after.
@1224 w | The charter, again
The king needs a fifteenth of everybody’s goods for Gascony. The barons say that he may have it, if he will issue the great charter once more and mean it this time. A copy is to be read in every shire court.
- Have it read in English | lo+9 st-2 | Most of it is about fish weirs. But when they come to the line about free men and prison, nobody coughs.
- Pay your fifteenth and keep a copy | p-40 wits+1 st+3 | You put it in the chest with your own charters. It is not long before you need it.
- Point out that it does not mention serfs | lo-7 st+2 | “It does,” somebody says from the back. “It says that you can’t take his plough.”
@1226 w r | The king comes of age
King Henry is of age, and has announced that no charter he has granted so far is worth anything until it is confirmed again, for a fee.
- Pay the fee | p-45 st+4 | He is building something. You will discover that he is always building something.
- Say that you were given yours by his grandfather | wits+1 p-10 | “How old are you?” asks the clerk.
- Offer him an oak for his new chapel | ti-7 st+6 pi+3 | He writes back with two pages about the vaulting.
@1231 w | The masked men and the Pope’s corn
The Pope has filled English churches with Italian priests who have never seen England, and they send all of the tithe corn abroad. Men in masks have started to break open the barns, and sell the corn cheaply to the poor. There is a barn in the next parish.
- Ride with the masks | lo+11 in+3 pi-3 | “In whose name?” asks the priest. “The king’s,” says a voice that you know very well. | 75 | st-8 p-40 | Somebody knows your horse.
- Guard the barn | st+4 pi+3 lo-7 | It is very cold, and nobody comes, and your own people do not bring you any supper.
- Buy the cheap corn, and ask no questions | p-15 gr+20 | It is excellent corn.
@1232 u r | The fall of Hubert de Burgh
Hubert de Burgh, who has ruled England for the king for ten years, has been dragged from an altar in his nightshirt. They told a blacksmith to put him in chains. “Do what you like with me,” the smith said. “Is this not the man who saved us from the French?”
- Find that blacksmith, and give him work | p-15 lo+8 | He is a dreadful blacksmith. You keep him for life.
- Buy some of Hubert’s land | p-140 es+1 st-2 | It had been somebody else’s before it was Hubert’s, and somebody else’s before that.
- Notice how quickly it can happen | wits+1 | He had dined with the king on the Sunday.
@1233 p | Five suns
On the eighth of April, from dawn until noon, there were five suns in the sky over Worcester, in a ring of red. More than a thousand people saw it. The clerk who drew a picture of it cannot stop shaking.
- Have it painted on the chapel wall | p-15 pi+5 st+3 | The painter has room for only four.
- Say that it means five kings | st-3 wits+1 | The king wants to know which five.
- Go on ploughing | gr+6 lo+2 | “There’s plenty of light for it,” the ploughman says.
@1235 w r ! | A queen of twelve
King Henry has married Eleanor of Provence, and the whole of London has been hung with silk. There is a cook for every dish. The Thames has come up too, and they are going about in the great hall at Westminster in rowing boats.
- Serve at the feast | p-25 st+8 | You carry a towel for the man who carries the water. There is a long and bitter argument about who that should be.
- Notice how many uncles she has | wits+1 st-2 | There are eight of them. They all like England very much.
- Lend them a boat | st+6 lo+2 | The king himself is rowed in to dinner, and says that he wishes it were always like this.
@1236 a | The common and the hedge
A new law says that a lord may fence in the waste land, if he leaves enough for his people. It does not say how much is enough. They are all looking at you.
- Fence in a little | sh+5 lo-3 | You leave the good pond outside the fence. Everybody notices. It could have been worse.
- Fence in a lot | sh+12 wo+4 lo-11 hap-7 | It is legal. The fence burns very well on St John’s Eve.
- Leave it open, and have it written down | lo+10 hap+5 | It is still open. There is a football match there on Sundays.
@1238 a r | A man at the window ; at Woodstock
A madman climbed in at the king’s window at Woodstock with a knife. The king was not in bed. He was with the queen. One of her ladies was up late with a candle, saying her prayers, and screamed.
- Put bars on your own window | p-10 st+1 | You sleep worse, in fact, but you do sleep.
- Send the lady a present | p-12 st+6 pi+2 | Her name is Margaret Biset. She sends you back a very good prayer.
- Ask who sent him | wits+1 | “The pirates of Lundy,” he says, under the horses. You keep away from the subject of Lundy.
@1241 u | The young Marshal’s horse ; in the lists at Hertford
Gilbert Marshal should have been a priest. At a tournament in Hertford he wanted to show that he was as good as his brothers. The reins broke, he fell, and his foot stayed in the stirrup. That is three of the five brothers now. An Irish bishop had cursed them.
- Check your own harness | p-6 wits+1 | You find a strap half cut through with rust. You sit down for a while.
- Ride in his memory | joust6:a knight in mourning | Nobody is quite sure whether this is a tribute or a mistake.
- Pay a debt that you owe to a bishop | p-20 pi+8 | One never knows.
@1244 p | The prince on the rope
Gruffydd of Wales tried to leave the White Tower on St David’s day by a rope made of sheets and tablecloths. He was a very large man. They found his head driven down into his shoulders.
- Send a wreath to his wife | p-8 pi+4 fg+4 | She sends back the ribbon. It has a very polite curse on it.
- Look at your prisoners’ sheets | wits+1 | You have them changed for shorter ones.
- Take on a Welsh archer from his household | p-20 me+1 | He is a quiet man. The bow is taller than he is. He puts an arrow through your barn door and out of the other side.
@1245 u r | The king’s great church
King Henry is pulling down Edward the Confessor’s abbey, to build one like the French king’s, but more so. He will spend two years’ income on it, and pawn the jewels off the shrine to buy more glass.
- Give an oak and a week of carters | ti-8 st+5 pi+6 | In the north transept there is a small stone face that looks quite a lot like your carter.
- Go to work there, for one day, with a barrow | lo+5 pi+5 | The king is there as well. He is hopeless with a barrow, and as happy as a child.
- Mind your own roof | p-10 lo+3 | It keeps out the rain. That is all that you ever wanted of it.
@1247 p | Clipped pennies, and a cold spring
There is not a round penny left in England. They have been clipped until only the king’s nose remains. New ones are coming, with the cross stretched out to the edges. In February there was an earthquake, and it has hardly been warm since.
- Take in your coin to be weighed | p-25 st+3 | You leave with two thirds as many pennies, and they are quite beautiful.
- Do a little clipping while you still can | p+45 in+4 | It is a pleasant occupation for long evenings. | 65 | p-60 st-10 in+5 | “What are these?” says the sheriff, about the shears.
- Do your business in wool this year | wo-6 p+30 | Nobody has yet found a way to clip a fleece that has been clipped.
@1249 p | The honest men of Winchester
Some merchants were robbed on the road, and no jury in Winchester would say who had done it. The king lost his temper, locked the castle gate and picked another twelve. It turned out that half of the town was in it, and so was the king’s own household. They said that he had not paid them.
- Ask your own jurors a question or two | wits+1 lo-3 | They look at their feet, and then at each other’s feet.
- Pay everyone’s wages up to date | p-35 lo+9 | “What’s the matter?” your steward asks. You say that it is nothing.
- Go by another road | p-8 | It is longer. You arrive.
@1250 a ! | The storm, and the news from Egypt
On the first of October the moon was new, and swollen, and red, and the sea at Winchelsea came in twice without going out between. The news is that King Louis’s crusade is lost at Mansourah. William Longespée and nearly all of the English knights with him are dead in the streets.
- Take their widows’ business in hand, honestly | st+7 pi+6 p-15 | There are six of them. One of them turns out to be far better at it than you are.
- Buy salt meat and herring now | p-30 sa+5 mt+7 | There is no fish at all by the spring.
- Say a mass for them, with all of the names | p-10 pi+7 | It takes the priest a long while to read out the names.
@1252 u | The king’s white bear
The King of Norway has sent King Henry a white bear. It lives at the Tower, and swims in the Thames on a long rope to catch its own fish. The sheriffs of London have to pay for it.
- Take the children to see it | p-10 lo+4 hap+2 | It comes up out of the water, shakes itself, and looks at you all as if you were a poor sort of seal.
- Give King Henry something better | p-45 st+8 | In three years the King of France sends an elephant. Nobody can compete with that.
- Offer to sell it fish | p+25 | The sheriffs pay fourpence a day. It eats rather more than fourpence.
@1255 a | A well in Lincoln
A child has been found dead in a well at Lincoln. The old lie has been told again, and this time the king himself believed it. Nineteen Jews have been hanged without a trial, and there are ninety more in the Tower. The friars are begging for their lives. They want names on a letter.
- Sign it | pi+8 st-4 wits+1 | The friars lose the crowd’s charity for it, for a whole year. The ninety are let go.
- Sign it, and carry it to the king’s brother | p-15 pi+9 st+2 | He is a man who will listen to money, and he owns their debts. They are let go in May.
- Say that it is not your business | pi-7 | They sing a ballad about the well for four hundred years. It is a very pretty tune.
@1257 u r | A penny made of gold
King Henry has struck a penny of pure gold, worth twenty of the silver ones. He is also trying to buy the kingdom of Sicily for his second son, from the Pope, on credit. Nobody wants either.
- Take some gold pennies | p-20 st+5 | You give one to every child you have. No shop will change them.
- Ask who is going to pay for Sicily | wits+1 st-3 | It is a hundred and thirty-five thousand marks. The room goes very quiet, and then all of the bishops look at the king.
- Lend him the money for a month | p-90 st+10 | You get a charming letter. | 35 | p+130 st+6 | You are the only man in England who was ever paid back.
@1258 p ! | The Provisions of Oxford
There is ash in the sky from somewhere, the harvest failed last year, and there are dead in the streets of London. The barons have come to Oxford in full armour. “Are we prisoners, then?” asked the king. They have made him swear to rule by a council of fifteen.
- Swear with the barons | st+6 lo+6 | You swear with one hand on the book and the other on somebody’s shoulder. It is the first law ever sent out in English.
- Stay close to the king | st+3 pi+2 | He cries, and shows you a drawing of a tomb.
- Buy the German corn from the ships | p-40 gr+24 lo+7 | Fifty shiploads come in from Germany. You are waiting on the quay.
- Pay a clerk to add up your own wrongs | p-15 p+45 st+2 | Four knights from each shire are writing down every complaint. Yours goes on for three pages.
@1263 u r | Mud for the queen
Queen Eleanor tried to go up the river from the Tower to Windsor, and the Londoners stood on the bridge and threw down eggs, stones and mud. “Drown the witch,” they shouted. Prince Edward will not forget it.
- Send her a clean cloak | p-15 st+6 lo-2 | It is the only polite thing that anybody has done all week. She keeps it.
- Laugh | lo+5 st-4 | You heard about it at an inn. The man at the next table did not laugh.
- Double the guard on the next bridge | me+1 p-20 | He is a sensible man with a big nose, and he sees everything.
@1264 p r ! | The hill above Lewes ; at Lewes
Simon de Montfort has marched by night, and is on top of the Downs at dawn, with white crosses sewn on his men. The king is still in bed in the priory. Prince Edward has seen some Londoners on the left wing.
- Fight with Simon | st+6 lo+7 arms+1 die9 | The prince chases the Londoners for four miles, for his mother’s sake. When he comes back, there is no king’s army left to come back to.
- Fight with the king | st+5 arms+1 die11 | You end the day in a windmill with the king’s brother. “Come out, you bad miller!” they shout.
- Watch from the next hill | wits+1 | You see the exact moment when a prince’s temper loses a battle. He sees it too, later on.
@1265 u ! | Evesham ; at Evesham
Simon’s son was surprised in his bath at Kenilworth. Now Prince Edward is coming to Evesham under the son’s captured banners, and Simon is in the loop of the river with one bridge. “God have mercy on our souls,” he says, “for our bodies are theirs.” It is twenty miles from your door.
- Ride to Simon | pi+6 lo+10 die35 | It is thunder, and murder. You swim the Avon in your shirt.
- Ride with the prince | st+12 arms+1 die5 pi-4 | They cut the old man into pieces. The monks bring what is left in on a broken ladder.
- Open your barn to whoever gets away | lo+8 pi+7 st-3 | They come all night. Half of them are Welsh, and all of them are wet.
- Stay indoors | lo-4 | It is dark at nine in the morning. The hens go to bed.
@1266 u ! | Kenilworth will not open ; under Kenilworth
Twelve hundred rebels are shut up inside Kenilworth castle, behind its lake. The whole royal army is camped around it, and eating Warwickshire. When the king’s herald went in, he came out again with only one hand.
- Join the siege | st+7 arms+1 die7 | The two sides’ stones meet in the air. The Archbishop curses them from the bank, and a surgeon dresses up as an archbishop on the wall and curses him back.
- Sell to the army | gr-20 p+95 lo-3 | You have never seen so much money, or so little grass.
- Row in food by night | lo+9 pi+3 | You bring out two sick boys in the bottom of the boat. | 60 | st-14 p-60 | They have barges, brought over from Chester. One of them has a lantern.
- Ask for terms that people can live with | wits+1 st+5 | They may buy back their own land, at so many years’ rent. It is written at Kenilworth, and it works.
@1267 a | Nobody is above the law
At Marlborough they have turned most of what Simon asked for into law, now that he is safely dead. Nobody may take revenge without going to court first. Nobody at all.
- Take a neighbour to court | p-20 st+3 wits+1 | It lasts for eleven years. You become very fond of him.
- Forgive a neighbour | fe+14 lo+2 | He is terribly suspicious for a month, and then he sends you a pig.
- Have a copy made | p-6 wits+1 | Four of its chapters are still the law of England. The one about distraint is not very exciting.
`);
if (typeof module !== 'undefined') module.exports = HISTORY;
