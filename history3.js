// Petty Lord: historical incidents, 1229 to 1367. The format is explained in history1.js.
var HISTORY = globalThis.HISTORY || (globalThis.HISTORY = []);
HISTORY.push(`
@1229 a r | Not enough ships
King Henry has brought an army to Portsmouth to win back Normandy, and there are only enough ships for half of it. He has drawn his sword on his own justiciar and called him an old traitor. The army is eating Hampshire.
- Take your men home before they are asked to pay | st-2 lo+5 | You are the first on the road, so there is still bread at the inns.
- Lend him a ship’s hire | p-50 st+8 | He goes the next year, marches about in the sun, and comes home again.
- Sell off your bacon to the army | gr-10 p+55 | “It is better than France,” says a sergeant, and he has been to France.
@1237 w r | A secret wedding
Simon de Montfort has married the king’s sister, in the king’s own small chapel, with almost nobody told. She had sworn an oath to be a nun of a sort. The king’s brother has called out his men.
- Say that they look happy | st+3 pi-2 | They do. They look expensive, as well.
- Say what everyone is thinking | st-3 wits+1 | “He came here with nothing,” you say. He is standing behind you.
- Send a wedding gift late, and an apology early | p-20 st+5 | It is exactly the right order.
@1242 u r | Thirty barrels of silver ; at Taillebourg
King Henry has sailed to win back Poitou with thirty barrels of silver, and seven earls who told him not to go. His mother has promised him allies at every crossroads. She is not a truthful woman.
- Go too | p-25 st+6 arms+1 die7 | You hold a bridge for an hour at Taillebourg, while the king of England runs away from the King of France very fast.
- Send {kin} | st+4 kin8 | They come home with a barrel. It is empty, but it is a good barrel.
- Agree with the earls | wits+1 st-1 | All eight of you are right, and none of you is thanked.

@1270 u ! | Edward takes the cross ; at Acre
Prince Edward is going to the Holy Land with a thousand men. He is thirty-one, he can cut a man in half, and he has promised that if everybody else turns back he will go on to Acre with only his groom.
- Go with him | p-70 st+13 pi+13 arms+2 die20 | In a hot dark room at Acre, an assassin stabs him with a poisoned knife. He kills the man with a stool. You are the one who runs for the surgeon.
- Send {kin} | p-45 st+8 pi+8 kin25 | The letters are short, and full of sand.
- Give to the box in the church | p-20 pi+6 | It is a very large box this time.
@1272 w r | A king who is not here
King Henry is dead, in the bed next to the church that he loved, and his son is in Sicily. For the first time in history nobody has rushed for the treasury. The lords have sworn to the new king without his being there.
- Swear | st+5 | It feels most peculiar to kneel to a chair.
- Go to look at the old king’s tomb | p-10 pi+5 | The gold leaf is still wet. There is a scaffold round the rest of the church, and there will be for three hundred years.
- Use the quiet two years to mend things | ti-4 lo+6 gr+8 | It takes him until August of 1274 to come home. He stops for a tournament.
@1274 a r | The hundred rolls
King Edward has been crowned, with five hundred horses set loose in the crowd for whoever could catch them. Now his men are in every hundred, asking who has been taking what belongs to him. The parchments are so covered with seals that people call them ragman rolls.
- Answer everything | st+6 wits+1 | It takes three days. The clerk’s ink freezes, and he borrows yours.
- Catch a horse first, and answer afterwards | p+40 | It is a grey mare that belonged to the Earl of Gloucester.
- Tell them about your neighbour | st+3 fe-14 | He is telling them about you in the next room.
@1275 p | Half a mark on the sack
From now on every sack of wool that leaves England pays the king half a mark. The merchants have agreed. They have agreed to pay you less for it, as well.
- Sell your wool now at the old price | wo-8 p+36 | It is on a boat at Boston before the ink is dry.
- Row it out to a Flemish ship by night | wo-8 p+60 in+2 | The Fleming does not ask your name, and you do not give it. | 65 | wo-8 p-40 st-5 | There is a second boat, and there is a man with a lantern in it.
- Have it woven here instead | wo-6 p+15 lo+4 hap+3 | The cloth is a little thick, and a little brown, and it is yours.
@1277 u r | The road to Conwy ; in Gwynedd
Llywelyn, Prince of Wales, has been sent for five times to do homage, and has not come. King Edward has set fifteen hundred woodcutters to cut a road through the forest, a bowshot wide, and he is taking the harvest of Anglesey away in boats.
- March along the road | st+8 arms+1 die5 | Nobody jumps out of any trees. There are no trees.
- Send woodcutters | ti+5 p+20 st+4 | They earn threepence a day, and are roped together so that they will stay.
- Ride to Rhuddlan to see how it is done | wits+1 p-12 | He has moved a river to get his boats to the castle. You look at it for a long time.
@1278 w | Shears in the night
Every Jew in England has been arrested on the same night for clipping coins, and every goldsmith too. In London nearly three hundred people have been hanged, and hardly any of them are the Christians who did just the same. An old pawnbroker from Warwick has left a box with you.
- Keep the box shut and give it back to his daughter | pi+7 wits+1 | She counts it, because he taught her to. It is all there. She cannot speak for some time.
- Speak for him to the justices | p-20 pi+5 st-3 | They let him out in May. He is an old man now.
- Open the box | p+70 pi-10 in+3 | There is silver in it, and a child’s shoe.
@1278 u r | By what warrant?
The king’s lawyers want to know by what warrant you hold your court, your market and your gallows. The Earl of Warenne has shown them his grandfather’s rusty sword. “This is my warrant!” he said.
- Show them parchment | p-20 st+5 | They are almost disappointed.
- Show them a rusty sword | lo+6 st+2 | They have seen eleven since Tuesday, but yours is easily the rustiest. | 60 | p-60 st-4 | “Very nice,” says the lawyer. “And the parchment?”
- Give up the gallows and keep the market | p+25 lo+5 | It was in the way of the cheese stall in any case.
@1279 p | The sheep scab
A rich man brought a sheep from Spain as big as a two-year-old calf, and it was rotten with scab. Now there is scab from one end of England to the other. Bacon grease helps. So does verdigris. So does burning them.
- Grease every sheep by hand | p-15 lo-2 sh+3 | You all smell of bacon, and the dogs will not leave you alone.
- Kill the whole of the sick flock | sh-8 | It is over in a day, and nobody wants supper.
- Buy cheaply from men who are giving up | p-30 sh+14 | You wash them in the river yourself, one at a time. | 60 | p-30 sh-6 | They were giving up for a very good reason.
@1282 w r ! | The last prince of Wales ; at Irfon Bridge
Llywelyn is dead. He was run through in a wood by a man who did not know who he was. His head is on the Tower of London with a crown of ivy, and all of Wales, a poet says, should be beaten down by the sea.
- Take land there | p-60 es+1 lo-3 | It is mostly vertical. The people are polite to you, in a way that you will think about.
- Take in a Welsh harper | p-10 lo+8 | He sings after supper, and you do not know the words, but the dogs all lie down.
- Enlist masons for the new castles | p+45 st+4 | There are eight castles, each better than the last. One man in ten in the whole building trade of England is in Wales that summer.
@1284 p r | A prince born at Caernarfon
The queen has had a son in the middle of a building site. They say that the king promised the Welsh a prince who spoke no English, and then held up a baby. In summer there will be a Round Table by the sea at Nefyn, and the floor will give way.
- Go and dance | p-20 st+7 | You are there when the floor goes. Everybody agrees that it was the best part.
- Send Welsh honey back to the Welsh | p-10 fg+3 lo+2 | It seems to amuse them.
- Remark that a baby speaks no Welsh, either | wits+1 st-2 | “No,” says the king, “but he will be able to say that he was born there.”
@1285 a | Two hundred feet
Robbers have been hiding by the king’s highways. By the new statute, every ditch, bush and hollow within two hundred feet of the road must be cleared, every town must lock its gates at sunset, and every village must raise the hue and cry, or pay.
- Clear the road | ti+6 lo-4 st+5 | It is a fine, wide, dull road, and people start to use it.
- Clear one hundred feet, and pace it out in public | ti+3 lo+2 | “What size are your feet?” asks the coroner. | 65 | p-35 st-3 | He has brought a rod.
- Practise the hue and cry | arms+1 lo+4 | The whole village chases your steward for two miles. He had volunteered. You think that he had.
@1287 w | The sea takes the old towns
Winchelsea has drowned. So have three hundred houses there, and half of Dunwich, and a good deal of Norfolk. In one village on the Broads they climbed on the roofs, and the roofs went. There are people on the inland roads with fish baskets, and nothing in them.
- Take in a family who know salt | gr-10 sa+4 lo+4 pi+4 | They stare at your stream. “Is that all of it?” the little one asks.
- Send grain to the coast | gr-20 pi+9 st+3 | It comes back as a barrel of the best herrings that you ever tasted.
- Raise the mill dam by a yard | ti-3 p-8 wits+1 | You are forty miles further inland than anyone needs to be to worry about it. You do sleep better.
@1289 a r | The crooked judges
King Edward was in Gascony for three years, and while he was away nearly every judge in England took bribes. He has thrown out ten of them. The chief justice ran off to a friary, and then, starving, walked barefoot into exile. The king will hear complaints.
- Complain | p+55 st+2 | You get your money back, and the judge’s second-best hat.
- Say nothing about the goose | wits+1 | You had once sent a judge a goose. You sit very still through the whole hearing. | 70 | p-45 st-6 | “And the goose?” says the king.
- Buy the chief justice’s books | p-25 wits+1 | They are very well thumbed at the bits about oaths.
@1290 a ! | The expulsion
The king has ordered every Jew out of England by All Saints’ Day. He gets a tax for it, the largest of his reign. There are perhaps two thousand of them, and they are walking to the ports. At one tide, a captain in the Thames told his passengers to stretch their legs on the sand, and left them there to drown. A family has stopped at your ford.
- Take them to the coast yourself, with your own men | p-30 pi+13 st-1 wits+1 | You find an honest captain at Dover, and stand on the beach until the sail is out of sight.
- Pay the full price for what they must leave | p-60 pi+6 lo+1 | There are a table, a good lamp and some books that you cannot read. You keep the books.
- Buy what they must leave, cheaply | p-15 p+80 pi-12 in+2 | They do not argue. That is not something you had expected to mind.
- Watch them go by | pi-4 | The youngest one waves.
@1290 w r | Twelve crosses
Queen Eleanor has died near Lincoln. The king is walking back to London behind her, and wherever she rests for a night he will put up a cross of stone. They are stopping tonight at Geddington.
- Stand at the roadside with a candle | p-4 pi+4 st+5 | He looks straight ahead. He looks a hundred years old.
- Offer stone for a cross | ti-3 p-10 st+7 | It is still there. She is looking down, and somebody always leaves a flower.
- Go home early, to your own wife or husband | lo+3 pi+2 | You do not explain it.
@1294 u r ! | The king takes the wool
There is a war with France. The king has seized every sack of wool in England, and will sell it back to its owners at forty shillings a sack. They call it the evil toll. Then he asked the clergy for half of everything. The Dean of St Paul’s fell down dead on the spot.
- Buy your own wool back | p-50 st+2 | It does not even look like the same wool.
- Hide the fleeces in the church tower | wo+4 pi-2 lo+3 | For a month the bells sound as if they had a cold. | 65 | wo-10 st-6 | A tuft of it floats past the king’s man at noon.
- Pay up, and ask for a title in return | p-75 st+10 | He looks up. “What did you say your name was?”
@1295 a r | What touches all
King Edward has called a parliament with two knights from every shire and two men from every town. “What touches all should be approved by all,” says the letter, which means that he needs a great deal of money.
- Go as knight of the shire | p-20 st+8 wits+1 | You say one thing, in November, about bridges. It is written down.
- Send your neighbour | fe+8 | He is delighted, until he finds out what the inns cost.
- Stay at home and pay what they agree | p-40 lo+2 | They agreed very quickly.
@1296 p r ! | The stone from Scone ; at Berwick
King Edward has taken Berwick, and the killing went on for two days. Then he marched all through Scotland, broke the seal of its king, and brought home the stone that they crown them on. “A man does good business,” he said, “when he gets rid of a turd.”
- March with him | st+9 arms+1 p+50 pi-6 die6 | There was a mill at Berwick that turned on blood, people say. You do not tell them that they are wrong.
- Carry the stone | st+6 lo+2 | It is an ordinary piece of sandstone. It is astonishingly heavy.
- Ask what the Scots will do now | wits+1 st-3 | There is a tall man called Wallace who has been in some trouble in Lanark.
@1297 u r | By God, Sir Earl
“By God, Sir Earl,” said the king to his Marshal, “you shall either go or hang.” “By the same oath, Sir King,” said the Earl, “I shall neither go nor hang.” There are fifteen hundred knights on his side of the room. They want the charters confirmed.
- Stand on the Earl’s side | lo+7 st+3 | You neither go nor hang. It becomes a family motto.
- Stand on the king’s | st+7 lo-4 | He sails for Flanders with a small army, in a dreadful temper, and leaves a boy to sign the charters.
- Bring wine for both of them | p-15 wits+1 st+3 | They drink it on opposite sides of the hall.
@1298 u r | Falkirk ; at Falkirk
William Wallace has cut an English army to pieces at Stirling Bridge, and made a sword-belt out of the treasurer’s skin. The king has two broken ribs, because his horse trod on him in the night, and he is getting back on it.
- Ride with the cavalry | st+7 arms+1 die12 | The Scots stand in rings, like four great hedgehogs. The knights cannot get in. Then the archers come up.
- Bring your longbowmen | st+9 p-15 | You see what they can do to men who are standing still. You put money into arrows from that day.
- Stay, and hold the harvest | gr+10 lo+4 | You hear that they call him the Hammer of the Scots. You hear it from a man with one arm.
@1303 p | The great robbery
Somebody has been into the king’s treasury under Westminster Abbey, and taken nearly all of it. A wool merchant called Richard of Pudlicott spent a hundred days digging in through the wall, and planted hemp in the churchyard to hide the hole. The monks saw nothing. Fishermen are netting silver cups in the Thames, and a pedlar has something to show you.
- Buy the ring | p-25 st+2 | It is a very good ring. You wear it on the inside of your glove. | 65 | p-60 st-9 | It is the ring of St Dunstan, and it is on a list.
- Send the pedlar to the sheriff | st+8 | The king sends you sixpence.
- Ask to hear how it was done | wits+1 lo+4 | “Hemp,” he says. “You have got to admire the hemp.”
@1305 a | The clubmen’s court
There are gangs all over England who beat men for money: threepence for an arm. The king has sent judges to deal with them, and the clubmen are writing songs about how unfair it is. Wallace has been taken as well, and dragged through London.
- Give the judges names | st+6 lo-3 | They hang four. One of them had once mended your cart for you.
- Learn the song | lo+7 st-1 | It is a very good song. “I will stay in the greenwood, in the pleasant shade.”
- Hire a clubman, to stand by the door | p-20 me+1 in+2 | He asks what you pay for arms.
@1306 p r ! | The feast of the swans ; at Methven
Robert Bruce has stabbed his rival in a church at Dumfries and had himself crowned King of Scots. King Edward is sixty-six. At Whitsun he knighted his son and two hundred and sixty-six others, and had two swans in gold nets brought in, and swore on them.
- Swear on the swans | st+8 p-20 | You swear by God and the swans to avenge John Comyn. In the morning it seems an odd thing to have sworn by.
- Have {kin} knighted with the prince | p-50 st+7 kin8 | They stay up all night in the Temple church, and somebody faints.
- Say that Bruce will be hard to catch | wits+1 st-3 | Somewhere on an island there is a man looking at a spider.
@1308 p r | The king’s friend
The old king has died at Burgh by Sands, looking across the water at Scotland. The new one is tall, strong, likes thatching and rowing, and cannot see anybody in the room but Piers Gaveston. Piers wore purple at the coronation. He calls the Earl of Warwick the Black Dog.
- Laugh at the nicknames | st+4 | He is really very funny. He has one for you, too.
- Stand with the Black Dog | st+3 wits+1 | “Let him take care,” says the Earl of Warwick quietly, “or the dog will bite.”
- Help the king to thatch a barn | lo+4 st+6 | He is good at it. He would have been a happy man, with a barn.
@1307 w | The Templars’ barn
The Knights Templar have been arrested, all over Christendom, on the same charges in the same words. The ones at your nearest house are three old men who keep bees. The sheriff wants somebody to look after their barns.
- Look after them properly | st+5 pi+5 gr+5 | You take the old men some of their own honey.
- Look after them for yourself | p+75 gr+18 pi-8 | By the time that the Pope decides who should have it, there is not much to decide about.
- Ask the old men what they did | wits+1 pi+3 | “We lost Jerusalem,” one says. “I think that it was that, really.”
@1312 u r ! | Blacklow Hill
The Earl of Warwick, the Black Dog, took Gaveston out of his bed at Deddington and brought him to Warwick with a band playing. Now they are walking him up Blacklow Hill, a mile outside the town. You can see it from your upper field.
- Go to the hill, and speak for him | st+4 pi+7 fn-6 | They hear you out. Then one Welshman runs him through, and another cuts off his head. The Earl has stayed at home, so that he can say he was not there.
- Be there | st+3 pi-5 in+4 | It was the law, you say. You are asked which law.
- Close the shutters | wits+1 | The king never forgets it. It takes him ten years.
- Give the four shoemakers a cart | p-6 pi+6 | They find him in the road, and bring him to Warwick on a ladder. The Earl will not have him in. They have to take him back.
@1314 u r ! | Bannockburn ; at Bannockburn
The king is leading the greatest army that has ever left England to save Stirling castle. The baggage alone would stretch for twenty leagues. Between them and the castle there are a burn, a bog and Robert Bruce, on a small grey pony.
- Ride in the vanguard | st+6 arms+1 die22 | Young de Bohun charges the king of Scots alone. Bruce splits his head. “I have broken my good axe,” he says. By noon the burn is so full that you can cross it without getting your feet wet.
- Stay close to the king | st+9 arms+1 die9 | He fights like a lion, and you have to drag him away by the bridle. You ride sixty miles without stopping to pass water.
- Send your men, and a good excuse | me-2 st+1 lo-3 | You get a list back.
- Buy ransomed armour cheaply afterwards | p-40 arms+1 | Somebody has to scrub it.
@1316 p | The hunger goes on
It is the second year of rain. Wheat is at six times its price. In the prisons, says a chronicler, the new thieves are eaten by the old ones. The king himself could not find bread at St Albans.
- One bowl a day for everyone, and the same for you | gr-24 lo+12 pi+7 | It is the thinnest that you have ever been, and the best that you have ever been liked.
- Slaughter the plough oxen | ox-2 lo+3 mt+14 | You have eaten next year.
- Send them away to find what they can | lo-14 hap-8 | Some of them find it.
@1317 a | Two cardinals in their shirts
Two cardinals on their way to Durham with the Pope’s peace have been robbed by a knight called Gilbert de Middleton, and left in the road in their shirts. The north has no law at all. The same thing has begun nearer home.
- Ride the roads with your men | arms+1 st+6 fight.7:a knight turned robber | He is very polite about it, right up to the last minute.
- Lend a cardinal some trousers | p-10 pi+6 | He blesses the trousers. You have never dared to wear them since.
- Rob somebody | p+75 in+9 pi-6 | You find out how easy it is. That turns out to be the worst of it. | 65 | st-14 me-1 | It was the sheriff’s brother-in-law.

@1318 u r | The tanner’s son
A tall man with one ear has walked into the king’s hall at Oxford, and said that he is the real king, and was swapped in the cradle after a sow bit him. “Welcome, brother,” said Edward. The queen is not laughing.
- Laugh | lo+3 | He was a clerk called John of Powderham, and his cat told him to do it. They hang both of them.
- Look hard from the one to the other | wits+1 st-4 | One of them certainly looks more like the old king.
- Ask the king to spare the cat | st-1 lo+5 pi+2 | He would have done, he says. It was the lawyers.
@1319 a | The great cattle death
There is a sickness among the cattle, and it has come all the way from the east. They stand and low, and then they lie down. The dogs and crows that eat them swell up and die. Two out of three oxen in England are dead.
- Plough with horses, and with men | ox-3 lo-4 gr+6 | The men take turns in the harness. You take a turn, and that is remembered.
- Keep your herd on the hill, away from everyone | lo-2 ox-1 | You lose only one. You had quite a serious talk with it beforehand.
- Buy from somebody who has some left | p-70 ox+2 | You walk them home by moonlight, like stolen goods. | 70 | p-70 ox-1 | They were coughing by Wednesday.
@1321 p r | The Despensers
The king has a new favourite, Hugh Despenser. This one is no joker: he wants all of South Wales. He has gone to sea as a pirate for the summer, while the barons burn his manors. They are asking you to bring a torch.
- Bring a torch | p+60 lo+3 in+3 | You take away a bath, a chess set and forty flitches of bacon. | 60 | st-12 p-60 | He comes back, and he has kept a list of the bacon.
- Warn him | st+6 in+2 | He thanks you, and asks what your own land is worth.
- Hold your gate against them all | me+1 p-15 lo+4 | You take in the neighbours’ cows. By August you know all of their names.
@1322 p r ! | The bridge at Boroughbridge ; at Boroughbridge
Thomas of Lancaster, the greatest earl in England, is running for Scotland, with the king behind him. At Boroughbridge there is a narrow bridge, and a man who has put pikemen on it. One of the rebel lords is stabbed from underneath, through the planks.
- Fight for the king | st+11 arms+1 die7 | Six days later the Earl of Lancaster goes to the block on an old grey pony, with children throwing snowballs at him.
- Fight for Lancaster | lo+4 | You get off the bridge, and into the river, and out of the river. | 40 | st-16 es-1 p-80 | They sell you your life in instalments.
- Pray at his tomb afterwards | pi+6 lo+5 st-4 | He was a greedy, sulky man, and there are miracles by the end of the week.
@1323 u r | Over the wall of the Tower
Roger Mortimer has drugged the whole garrison of the Tower at a feast, climbed out by the kitchen chimney, and is on a ship for France. There is a reward of a thousand marks.
- Look for him | st+3 p-5 | You search the hen house with great energy.
- Say that you saw a man riding west | wits+1 in+2 | He was riding south. You think of him now and then on your way past the kitchen.
- Have your own chimney measured | p-6 | You are perfectly safe from anyone who has already had dinner.
@1326 a r ! | The queen lands ; with the Despensers
Queen Isabella went to France to make peace, and has come back with Roger Mortimer, an army and her son. London has cut off a bishop’s head with a bread knife. The king is running for Wales with twenty-nine thousand pounds and almost nobody.
- Join the queen | st+10 p-15 | She pays for everything that her soldiers eat. Nobody has ever seen that before.
- Stay with the king | pi+4 st-10 die12 | It is raining at Neath. He has a Welsh harper, his bad friend and you. He gives you a cup.
- Let them all go by | lo+4 | It takes three days, and does the road no good.
- Take the Despenser manor, in the confusion | es+1 in+6 | You are only looking after it for the crown, you say. Which one, nobody asks you.
@1326 w r ! | A king unmade
They stood in front of him at Kenilworth and gave him back their homage, and his steward broke his staff. No king of England has ever been put off his throne before. He fainted. He is to be kept at Berkeley.
- Break your oath with the rest | st+5 pi-4 | It makes no sound at all. You had thought that it would.
- Help the men who want to rescue him | p-35 pi+6 | You get him out for a week, in the woods, and he thanks you like a gentleman. Then you lose him again. | 45 | st-15 p-60 in+3 | They hang the friar. You were only the man who lent him a horse.
- Listen out for news from Berkeley | wits+1 | In September there is a great cry in the night, that people hear in the town. A letter from Italy, years later, says that it was somebody else.
@1327 u | Three thousand against the abbey
At Bury the townspeople have broken down the abbey gate, drunk the cellar, and made the monks sign a charter. The abbot is on his way home, and they have asked what he weighs. Your own town tenants at the market have started to ask what is in the charters.
- Read them out | lo+10 hap+5 st-2 | It takes all day. They find three good points, and you find two.
- Let them have a market court of their own | p-20 lo+8 hap+6 | They fine you in the first week, for a pig.
- Lock the charters up | lo-7 st+2 | They now think that there is far more in them than there is.
- Order a carpet | p-12 wits+1 | Next year they roll the abbot up in one, and smuggle him to Brabant. It is as well to have your own.
@1330 a r ! | The tunnel at Nottingham
Mortimer rules England, sits down in front of the king, and has hanged the king’s own uncle. The young king is seventeen. Tonight there is a side door open under Nottingham castle, and a tunnel in the rock. You have been asked if you mind the dark.
- Go up the tunnel | st+15 arms+1 die7 | “Fair son, have pity on gentle Mortimer!” the queen cries out in the dark. Nobody has.
- Hold the horses at the bottom | st+7 | You see them bring him down. You have never been so cold.
- Tell Mortimer | p+90 in+6 | He laughs, and pays you. | 15 | st-20 in+6 es-1 | It is over before he can thank you. The new king asks who came to see Mortimer that evening.
- Say that you mind the dark | lo+2 | It is quite true.
@1331 w | The Folville brothers
The Folvilles are the parson of Teigh and his five brothers, and they rob people for a living. They have kidnapped a judge, Sir Richard Willoughby, and are walking him round the woods until someone pays thirteen hundred marks for him. Respectable people pay them to do odd jobs.
- Give them a night’s lodging | lo+4 st-2 in+2 | The parson says a very decent grace.
- Send for the sheriff | st+5 | He finds that he has a cold. The Folvilles hear about it, and send you a fish.
- Pay them to frighten someone | p-40 fe-10 in+7 | Somebody’s haystack burns down. It is the wrong somebody.
- Go after the judge yourself | st+10 fight.7:the Folville brothers | The parson sees you coming, and folds up his napkin.
@1333 u r | Halidon Hill ; at Halidon Hill
Young King Edward has taken up the family quarrel. He is waiting on a hill near Berwick with his men on foot, and archers on both wings. The Scots have to come up through a bog. A giant called Turnbull comes out in front with a very big dog.
- Stand in the line | st+9 arms+1 die5 | The arrows come over your head, as thick as motes in a sunbeam. They never get to you.
- Fight Turnbull | duel7:Turnbull and his dog | Someone else, luckily, has agreed to see to the dog.
- Send archers | me-1 st+7 p+20 | They come back talking about angles.
@1336 a | The Flemish weavers
King Edward has stopped the wool going to Flanders until the Flemings come to their senses. Their weavers have no wool, and are coming here instead. “They will feed on fat beef and mutton,” the king’s men tell them, “and their beds will be good, and their bedfellows better.” One of them has brought his loom.
- Set him up in a cottage | p-35 lo-2 wo+4 hap+4 | He is rude about your sheep, and makes cloth that you can see your face in.
- Hold back your wool until the ban ends | wo+6 | You sleep on it, more or less.
- Take his loom to pieces and copy it | p-10 ti-2 wits+1 | It has one more pedal than anyone here can account for.
@1337 a r ! | King of France
King Edward says that he is the rightful King of France, through his mother. Some young knights have put on eye patches and sworn to their ladies not to take them off until they have fought there. One keeps walking into the furniture. Everyone else is to learn the bow.
- Set up butts behind the church | p-12 arms+1 lo+3 | By spring your tenants can hit a barn. You have to move the barn.
- Lend to the king | p-90 st+9 | His lace is Flemish, his army is German, and his promise is English. | 50 | p+150 | He pays. His Florentine bankers are not so fortunate.
- Play football instead | lo+8 st-2 | It goes on until dark, and nobody ever finds out the score.
- Say that it will be a short war | st+3 | There are a hundred and sixteen years of it.
@1338 a | The French burn Southampton
Fifty galleys came into Southampton on a Sunday morning, while everybody was at mass. They have hanged men in their own doorways and burned the wool store, with your wool in it.
- Send men to the coast | me-1 st+6 lo+2 | They spend the winter on a beach, looking at the fog.
- Pay for a beacon on the hill | p-12 ti-3 lo+5 | There is a line of them, from the Channel to the Peak. Yours is lit by mistake at a wedding.
- Send the next wool through Bristol | wo-5 p+25 wits+1 | It is a longer way round, and nobody burns it.
@1340 u r ! | Sluys ; at Sluys
The French fleet is chained together across the harbour at Sluys like a line of castles. “I have long wished to fight the French,” says the king, “and now I shall.” The sun is in their eyes.
- Go aboard | st+10 arms+1 p+60 die9 | The fish drink so much French blood, they say after, that if God gave them speech they would speak French. It takes a jester to tell the French king.
- Rent the king your barges | p+70 st+2 | They come back with arrows in them. You sell the arrows.
- Pray for a wind | pi+5 | It turns at noon. You are not going to say anything, but it did.
@1340 w r | The king comes home at midnight
The king has pawned his crown, his queen and the Archbishop of Canterbury’s good name. Tonight he rowed up to the Tower without any warning at midnight, and found nobody on guard except three nurses. He is sacking everyone. They will want accounts.
- Sit up all night with the accounts | wits+1 st+5 | They are finished by dawn, and they are nearly true.
- Remember an urgent matter in the country | st-3 | You pass the chief justice on the road. He has remembered it as well.
- Offer yourself for one of the empty places | p-30 st+10 | There are a great many of them.
@1343 p | The bankers of Florence
The King of England owes the Bardi nine hundred thousand gold florins, and the Peruzzi six hundred thousand. He has decided not to pay. The greatest banks in the world are falling down, one after another, like a row of old barns.
- Get your money out | p+30 | You are quick. There is a very pale young Italian behind the table, and he is writing poems.
- Give the pale Italian a job | p-15 wits+1 | He puts everything down twice, once on each side. You do not see why. Then you do.
- Buy their wool, which nobody can pay for | p-50 wo+16 | It fills the barn and most of the chapel.
@1343 w r | The round table at Windsor
The king has sworn to bring back King Arthur’s round table, with a building two hundred feet across to keep it in. Three hundred ladies have been invited. The jousting goes on for days.
- Joust | p-25 joust6:a knight with a swan on his shield | “Hay, hay, the white swan!” shouts the crowd. “By God’s soul, I am thy man!” He looks quite a lot like the king.
- Work out what the table will cost | wits+1 | He stops building it in the autumn. A smaller club is thought of later, with garters.
- Send oak for the table | ti-6 st+7 | There is a big round one at Winchester. Your oak is in the third plank along from the king.
@1346 u r ! | Crécy ; at Crécy
The army is on a hillside in Picardy at vespers, with its bowstrings kept dry under its hats. All of France is coming up the road. The King of Bohemia, who is blind, has asked to be led in far enough to strike one blow.
- Stand with the Prince of Wales | st+12 arms+1 p+70 die10 | “Let the boy win his spurs,” says his father from the windmill. He is sixteen, and he goes down twice. You help him up.
- Command the archers | st+9 p+40 die4 | It is like snow, somebody says. They come fifteen times.
- Stay, and guard the north | st+5 arms+1 die5 | The Scots come over the border, as expected. You take the King of Scots under a bridge at Neville’s Cross. He knocks out two of a man’s teeth first.
- Follow the camp with a wagon | p+110 pi-5 | There is not a woman in England that winter, people say, without something from Caen.
@1347 u r | Six men in their shirts
Calais has held out for eleven months. They have eaten the horses, the dogs and the rats. The king says that he will spare them if six of their chief men come out barefoot, with ropes round their necks and the keys in their hands. Then he sends for the headsman.
- Kneel beside the queen, and ask with her | st+4 pi+7 | She is very pregnant. “Lady,” he says, “I wish that you were anywhere but here.” He gives them to her, and she finds them some clothes.
- Say nothing | wits+1 | You see how he looked at her first, before he gave the order. You are almost sure that you did.
- Rent a shop in Calais | p-60 p+0 st+2 | Everything that England sells to the world will go through this one gate for two hundred years. | 75 | st-1 | It has a hole in the roof, and a plague in the cellar.
@1349 u ! | The Ordinance of Labourers
Half of the country is dead. A reaper wants eightpence a day, and his dinner, and he gets it. The king has made it a crime to ask for more than you were paid in 1346. There is a pair of stocks to be set up in every village.
- Pay what they ask, and call it a gift | p-45 lo+11 hap+6 | Your harvest is in. Your neighbour’s is lying in the rain, quite legally.
- Hold them to the old wage | lo-14 st+4 | By Michaelmas four of the houses are empty. They have not died. They have gone to your neighbour.
- Turn the land over to sheep | sh+14 lo-4 | One boy and a dog can do the work of twenty men. You will hear that said again.
- Lease the land to them for rent | p+30 lo+8 hap+5 | The word serf is not used. After a while nobody uses it.
@1349 a | The whippers
Six score men have come over from Flanders. Twice a day they walk through London in a line, bare to the waist, with crosses on their hoods, beating each other with knotted ropes until the blood runs, to turn away the plague. The Londoners are watching politely.
- Join the line for one day | pi+9 arms-1 | It hurts in just the way that you would expect, and it does not turn anything away.
- Give them bandages | p-5 pi+4 lo+2 | “Thank you,” says one of them, in Flemish, and picks up his rope.
- Ask them to do it further down the road | st+2 | Nobody in England ever takes it up. It is thought to be a bit much.
@1354 w | St Scholastica’s day
Two Oxford students did not like the wine at the Swindlestock Tavern, and told the landlord so, and threw it at him. The town rang one bell and the university rang another. After three days there are sixty-three scholars dead. Your nephew is a scholar.
- Ride to Oxford | lo+4 die4 st+3 | He is up a chimney. He has been reading.
- Send money for candles for the dead | p-12 pi+5 | The mayor has to pay a penny for each of them, every year, for four hundred and seventy years.
- Ask how bad the wine was | wits+1 lo+3 | “Indifferent,” he says, when he is able to talk about it.
@1356 a r ! | Poitiers ; at Poitiers
The Black Prince is on his way home from robbing half of France, and the King of France has caught up with him near Poitiers, with twice as many men. The prince has offered to give everything back. They have refused.
- Stand and fight | st+12 arms+1 p+120 die12 | “You lie, you miserable coward, if you say that we can be conquered while I live!” the prince tells somebody. It might have been you. By evening he is serving the King of France his supper on his knees.
- Go for the king’s ransom | p+160 | Ten men all say that they are the one who took him, and they nearly pull him to bits. You get a glove. | 25 | p-10 st+2 me-1 | You do not get near him.
- Hold the hedge with your archers | st+9 me-1 | The arrows run out at last. They go back out among the wounded to pull them out, and shoot them again.
@1360 p | Black Monday ; in the hailstorm at Chartres
The day after Easter, the king’s army was in the fields outside Chartres. It went dark, and froze, and hailstones as big as goose eggs killed a thousand men and six thousand horses, sitting where they were. The king knelt down in it, and swore to make peace.
- Give thanks for the peace | pi+6 p-10 | A third of France is English now, and the King of France costs three million crowns.
- Search for your own men | die5 lo+6 st+4 | You find them all, under a cart. The cart is ruined.
- Put a slate roof on the hall | p-35 lo+3 st+3 | You cannot stop thinking about the goose eggs.
@1361 u ! | The children’s plague ; of the second pestilence
It has come back. This time it takes the young, the ones who were born since the last one. The priest, who lived through that, sits down on the church step and cannot be made to get up.
- Send all of the children up to the hill farms | lo+9 pi+4 gr-10 | They stay up there until Christmas, and run quite wild. They come down again, nearly all of them.
- Nurse them in the hall | pi+10 lo+12 die8 | You lose nine. You tell everyone six, until spring.
- Bar the gate again | lo-6 gr-6 | It worked before, or nothing worked, and you were lucky. There is no way of telling.
@1361 w | The wind of St Maur
On a Saturday in January, at vespers, a wind came out of the south-west and blew for days. Church towers are down from Kent to Norwich, and whole orchards are lying with their roots in the air. There is a beech through the roof of the barn.
- Mend everybody’s roof before yours | ti-8 lo+11 hap+4 | You sleep under a sail for three weeks. You can see the stars.
- Saw it all up, and sell it | ti+14 p+15 | You have never had so much timber. Neither has anyone else.
- Put your prices up for tiles | p+45 lo-6 st-2 | The king has to send out an order against people like you. By name, nearly.
@1362 a | English, please
The law courts have been held in French since the Conquest, and hardly anybody can follow it. From now on pleading is to be in English, says the king. The statute that says so is in French.
- Plead your next case yourself | st+2 wits+1 | You speak for an hour, and everyone understands you, which turns out to be a mixed blessing. | 60 | p-30 | The other man’s lawyer goes on using French, and wins.
- Have the manor court speak English | lo+9 | “We always did,” says the reeve. “It was just you.”
- Teach the children French all the same | p-10 st+3 | They use it to be rude about people at table.
@1363 u | Every holiday, with the bow
All able men are to practise with the bow on feast days, by order of the king, and are not to waste their time on handball, football, stick-ball, hockey, cock-fighting or other such games of no value.
- Give a prize, a live ram | sh-1 arms+1 lo+7 | It is won by a grandmother.
- Enforce it to the letter | arms+1 lo-5 st+3 | There is some extremely sullen archery.
- Play hockey after dark | lo+6 | You are caught by the priest. He was in goal.
@1367 p r | The road over the mountains ; at Nájera
The Black Prince is taking an army through the pass of Roncesvalles, in the snow, to put a king called Pedro the Cruel back on the throne of Castile. Pedro has promised to pay for everything.
- Go with the prince | st+7 arms+1 die12 | You win a great battle, and then you sit in the sun and wait for the money. Four men out of five get sick. So does the prince. There is no money.
- Ask how he came by his name | wits+1 | People tell you. It takes most of an evening.
- Hire men who are coming home | p-30 me+1 | He has a cough, a tan, and a very low opinion of kings.
`);
if (typeof module !== 'undefined') module.exports = HISTORY;
