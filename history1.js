// Petty Lord: historical incidents, 1068 to 1167.
// Header: @year season(p u a w) flags(r = only while you are not king, ! = great event) | name | how anyone dies of it
// Then one line of text, then choices: - label | effects | outcome [| chance% | effects if it fails | outcome if it fails]
var HISTORY = globalThis.HISTORY || (globalThis.HISTORY = []);
HISTORY.push(`
@1068 u r | The queen is crowned
Matilda has come over from Normandy at last, and is to be crowned at Westminster at Whitsun. Everyone with a clean cloak is going.
- Go, and be seen | p-20 st+6 | You stand behind a pillar. Several people see you standing there.
- Send a gift of honey and wool | wo-3 st+3 | A clerk writes it down. In this kingdom that is how things become real.
- Stay, and shear the sheep | wo+4 lo+2 | The sheep have no opinion about the queen.
@1069 a | The Danes are in the Humber
Two hundred and forty Danish ships have come to the Humber, York castle has fallen, and the smoke can be smelled in Lincolnshire. Half the north has risen against the king.
- March north with the king | st+8 arms+1 die7 | You ride for three weeks through rain. The Danes take the king’s silver and go back to their ships. | 80 | st+3 me-1 | You are ambushed at a river crossing, and leave a good man there.
- Send word to the rebels that you wish them well | lo+6 fg+6 | The messenger comes back with a ring and no promises. | 60 | st-12 p-40 | The messenger is stopped at Warwick. You explain at length, and then you pay.
- Hide the grain and wait | lo+3 | Nobody comes. The grain tastes of mud until February.
@1069 w ! | The harrying of the north ; of the hunger on the roads
The king has burned the north, from York to Durham: ploughs, seed, beasts and barns. Those who are left are coming down the roads this winter. Some of them have stopped at your gate and cannot get up again.
- Take in everyone who can walk | gr-30 lo+10 pi+10 hap+3 | You bury nine. The others are still here in spring, and they work as if somebody were chasing them.
- Feed them for a week, and send them on | gr-12 pi+4 | They thank you. That is the worst part of it.
- Take only the strong ones | gr-8 me+1 pi-5 | He was a smith’s son from Pickering. He never tells you what he had to leave.
- Shut the gate | pi-10 lo-8 | In the morning the road is quiet. Your own people do not look at you.
@1070 u | Hereward at Peterborough
An outlaw called Hereward has robbed Peterborough Abbey with a gang of Danes, down to the gold crown on the crucifix. He says that he was keeping it safe from the new French abbot. One of his men wants to sell you a cup.
- Buy the cup | p-30 pi-6 | It has a saint on the bottom. He looks at you whenever you finish your drink.
- Buy it and give it back to the abbey | p-30 pi+8 st+5 | The French abbot has a hundred and sixty armed men and no sense of humour, but he does say thank you.
- Arrest him | st+6 fg-5 | He is hanged at Warwick, whistling. | 65 | me-1 st-2 | He has friends in the wood. One of your men does not come home.
- Give him supper and hear the story | lo+5 | It takes him until dawn. By the end of it there were forty Normans on the bridge.
@1071 a | The causeway to Ely ; in the fen at Ely
The rebels have gone to ground on the Isle of Ely. The king is building a causeway across the marsh, and wants men, planks and people who can swim.
- Bring your men to the causeway | st+9 arms+1 die8 | The first causeway sinks with everyone on it. You were on the second one. | 75 | me-1 st+3 | You were on the first one. You can swim. Not everyone could.
- Sell him the planks | ti-8 p+70 | He pays promptly, for once. The witch he has put in a tower to curse the rebels costs extra.
- Smuggle bread to the island | lo+7 pi+3 | You go by punt, at night, through the reeds, to people who have been eating reeds. | 60 | st-14 p-50 | The punt is seen. It is only a fine, and a long look from the king.
- Stay out of it | | The monks open the back door in the end. They generally do.
@1072 u r | The king goes to Scotland
The king is taking an army and a fleet to teach the King of Scots who is who. It will be a long walk.
- Go with him | st+7 arms+1 p-15 | At Abernethy the Scottish king kneels, gives up his son and goes home. Nobody was killed, which feels like cheating.
- Send {kin} | st+5 kin8 | A letter arrives about midges.
- Sell salt meat to the fleet | p+45 sa-3 | Sailors complain about it as far as the Tay.
@1073 p r | Men wanted for Maine
The king is off to conquer Maine, for the second time, and this time he wants Englishmen to do it for him.
- Lead a company over | st+6 p+60 die6 | You burn vineyards. It seems a pity, and you do it anyway. | 80 | p-20 me-1 | A Frenchman with a crossbow is very sorry to have missed you, and hits the man beside you.
- Let the young men go, and hope | me+1 lo-3 | Two go. One comes back, able to swear in French.
- Say that the harvest needs them | st-4 lo+5 | It does, too.
@1075 u r ! | The wedding of the three earls
At a wedding in Norfolk, over the third barrel, three earls have agreed to divide England between them. One of them has written to you while still a little drunk.
- Take the letter to the king’s justice | st+12 fe-5 | “You have done well,” says the archbishop’s man, and writes down that you waited two days.
- Join them | es+1 lo+3 | They lose everything, but in the muddle you gain a village and nobody can prove it. | 25 | st-20 es-1 in+8 | The bishop of Worcester himself blocks the Severn with an army. You go home by a different road, with less land.
- Burn the letter and say nothing | wits+1 | It burns with a small green flame. You think about that wedding for years.
- Write back asking for better terms | p+80 | They send silver to hold you. By the time you have counted it they are all in exile. | 50 | st-10 | Your letter is found among the bride’s linen.
@1076 u | The head of Waltheof
Earl Waltheof, the last great English lord, told the king about the plot and was beheaded for it all the same, early one morning at Winchester, before the town was awake. They say that the head finished his prayer after it was off.
- Go to pray at his grave in Crowland | pi+6 lo+6 st-3 | There are candles, and people who do not give their names.
- Say in public that it was just | st+6 lo-8 | The Normans nod. The cook burns your supper for a week.
- Draw the lesson from it | wits+1 | He confessed. You make a note of that.
@1077 u ! | The summer of wildfire
It has not rained since April. Fire is running through the thatch of whole towns this summer, and London has burned worse than anybody can remember. There is a brown line of smoke to the west.
- Cut a firebreak through your own barley | gr-16 lo+6 | It comes to the edge of the cut, looks at you, and goes round.
- Set everyone to carrying water | lo+3 | Four days and nights of buckets. You keep all but two roofs. | 60 | ti-8 gr-15 lo-2 | The wind gets up on the third night. You keep the church.
- Pray in the field with the relics | pi+6 | It rains. You are as surprised as anyone. | 35 | gr-24 | It does not rain.
- Take the oxen and go up the hill | lo-8 | From up there it is almost beautiful.
@1078 w r | The king’s son ; at Gerberoi
Robert, the king’s eldest, is fighting his own father outside a castle in Normandy. They say he unhorsed the old man without knowing who he was, until he heard him swear.
- Send your loyalty to the king | st+5 | It is noted. He has a bandage on his hand and is not in a good temper.
- Send your compliments to the son | st-2 p+40 | He is delighted. He borrows money from the messenger, and then sends back a horse.
- Take your own family to dinner | lo+3 pi+2 | You look round the table for a while before you say grace.
@1080 p r | A bishop killed at Gateshead
The Bishop of Durham went to settle a quarrel in Gateshead. The crowd shouted “good rede, short rede, slay the bishop,” burned the church, and did. The king’s brother is going north to punish everyone within reach.
- Ride with Odo | p+55 pi-8 in+6 st+4 | You take what the army takes. It comes home in sacks, and you do not unpack all of it.
- Settle every open quarrel in your own court this week | lo+8 p-15 | You are very fair, very fast.
- Give shelter to two families from the Tyne | gr-10 lo+4 pi+4 | They do not say which side they were on, and you do not ask.
@1082 a | A hungry year, and a bishop in prison
The harvest has failed across the country. The king, to general surprise, has arrested his own brother Odo, who is both a bishop and an earl. He says that he is only arresting the earl.
- Lend grain to your tenants | gr-20 lo+9 hap+3 | You write nothing down, and get nearly all of it back.
- Sell at the hungry price | gr-20 p+70 lo-8 | Business is business. You say it twice.
- Eat less, and wait | lo+2 | Everybody’s belt has a new hole in it.
@1083 w | Six shillings on the hide
The king has laid a tax of six shillings on every hide of land in England, three times the old rate. The collector has brought a chair with him.
- Pay for everybody | p-60 lo+12 | He counts it twice, looking for something wrong with it.
- Collect it from the tenants | lo-9 hap-5 | It comes in farthings, in eggs, and in silence.
- Argue that half of it is bog | | He walks out to look, and comes back wet to the thigh. You pay very little. | 50 | p-75 st-4 | He is from Lincolnshire. He knows all about bog.
@1085 a | The mercenaries in the barn
The King of Denmark is coming to conquer England, with the Count of Flanders to help him. King William has filled the country with hired soldiers, and shared them out among the landholders to be fed. You have been given eleven.
- Feed them well | gr-22 st+5 | They mend the roof out of boredom. The Danes never come.
- Drill your own men with them | gr-14 p-15 arms+1 lo+2 | The Bretons fight dirty. It is a valuable education.
- Put them in the damp barn | gr-8 lo+4 | They complain in four languages. | 60 | st-6 p-25 | They break up the damp barn for firewood, and then the dry one.
- Hire one to stay | p-30 me+1 | His name cannot be written down, so everyone calls him Tuesday.
@1086 a r | The oath at Salisbury
On the first of August every landholding man of any account in England must come to Salisbury and swear to be the king’s man, against all others. All others includes your own lord.
- Swear in a clear voice | st+7 | There are thousands of you, in rows, on the old hill fort. It sounds like the sea.
- Swear, and tell your overlord that you did not mean it | fn+6 | He told the king the same thing about his own.
- Fall ill at Marlborough | st-7 lo+2 | It is a very good inn to be ill in.
@1087 a ! | The king is dead
The Conqueror is dead at Rouen, thrown against his own saddle in a burning town. They could not get him into the coffin. In London, St Paul’s has burned down, and every second man in the country has the fever.
- Nurse the sick yourself | pi+8 lo+9 die6 | You sit up with them, and change the straw. Most of them live.
- Ride to the new king first | p-20 st+8 | William Rufus has a red face, a loud voice and the keys to the treasury at Winchester. He is giving things away.
- Remember the old king honestly | wits+1 lo+3 | “He was a hard man,” the priest says, “and a man could cross his kingdom with a bosom full of gold.” You all drink to about half of that.
- Collect what the old king’s men owe you | p+45 fn-6 | They are too shocked to refuse.
@1088 p r | Odo’s rebellion ; in the siege of Rochester
Bishop Odo is out of prison and has raised half the barons for Duke Robert. King Rufus has turned to the English for help. He promises them good laws, light taxes and their hunting back.
- Bring your men to Rochester | st+10 arms+1 die7 | You sit outside in the summer heat while the flies kill the garrison. The English cheer when Odo comes out.
- Hold out for the promises in writing | st-2 wits+1 | “Who is there,” he says later, “who can keep all that he promises?” You had a feeling.
- Join Odo | p+60 | You choose the wrong side, but profitably, and leave early. | 30 | st-15 p-70 in+5 | The king uses a rude word for men who did not come. You did come, to the wrong camp, which is worse.
@1089 u | The earthquake
In August the whole of England jumped, says the monk, and then sat down again. The apples fell off the trees all at once. The harvest will not ripen until November.
- Prop up the barn before anything else | ti-5 lo+3 | It leans until your grandchildren’s time.
- Send the frightened to church, with candles | p-8 pi+6 | It is the best attended Tuesday in memory.
- Reap everything green, now | gr+8 lo-3 | It is hard, and sour, and it keeps you alive until spring.
- Make cider | ale+4 lo+4 | It would be a pity to waste them.
@1091 a | The great wind in London
A wind has knocked down six hundred houses in London, and most of the churches. It lifted the roof of St Mary-le-Bow and drove its beams twenty feet long so far into the street that only a hand’s breadth shows. They need timber.
- Sell them timber | ti-10 p+95 | There has never been such a price for an oak.
- Give timber for the church | ti-8 pi+10 st+4 | It is in there somewhere, holding up a corner.
- Go and look at it | p-10 wits+1 | You put your palm on the top of a buried beam. It hums.
@1092 u r | Peasants for Carlisle
King Rufus has taken Carlisle from the Scots, built a castle in it, and found that there is nobody there. He wants families to go north, with their cattle and wives, and farm it.
- Let those go who want to | lo+7 hap+3 p-10 | Two households leave on a cart, waving. The rest are kinder to each other afterwards.
- Send the troublemakers | lo-6 p+20 | It is wonderfully quiet, and then you start to miss them.
- Offer them land here instead | p-30 lo+10 | You match the king of England, acre for acre. You will be paying for it until spring.
@1093 p | The king repents ; at Alnwick
The king thought he was dying, and has promised to free prisoners, forgive debts and behave. He has pushed a bishop’s staff into the hand of old Anselm, whose fist had to be opened by force. Now the king feels better.
- Claim your forgiven debt quickly | p+45 | You are paid on a Tuesday. He recovers on the Wednesday.
- Ask Anselm for his blessing | p-10 pi+9 | “They have yoked an old sheep to a wild bull,” he says. He means himself.
- Tell the king that he looks well | st+7 pi-3 | He laughs until he coughs.
@1094 a | Ten shillings each
Twenty thousand men were called to Hastings to cross to Normandy, each with ten shillings from his village for food. The king’s chaplain, Flambard, has taken the ten shillings and sent everybody home.
- Write off the money | lo+5 p-25 | Your men walk home from the sea, sunburned, and you give them their supper.
- Go to law about it | st-3 | The court is run by the chaplain. | 20 | p-20 st-3 | The court is run by the chaplain, and there is a fee.
- Admire the idea | wits+1 pi-3 | He will be a bishop within five years. He is.
@1095 p | The night the stars fell
On the fourth of April the stars came down, not by ones and twos but so thick that nobody could count them. By morning the whole village is in the churchyard.
- Say that it means victory | lo+6 st+3 | You say it well. By noon you half believe it.
- Say that it means repentance | pi+9 p-6 | The box for the poor is full for the first time since it was made.
- Say that you do not know | wits+1 lo+2 | “Well,” says an old woman, “it was pretty.”
@1095 w | The trial of William of Eu
The Count of Eu was accused of treason, fought the matter out in front of the king at Salisbury, and lost. They have blinded him, and worse. Your own cousin’s name was on a list, a long way down.
- Swear in court that you know nothing | p-15 st+3 | They have the look of men who have done enough for one week.
- Offer to prove it with your body | duel5:the king’s accuser | The marshal clears a space on the grass.
- Give your cousin a horse and an hour | lo+4 p-20 | He sends you a cheese every year from Flanders, and never signs it.
@1097 a | The wall, the bridge and the hall
The king is building a wall round the Tower, a bridge over the Thames and a hall at Westminster bigger than any in Europe. The shires around London are worked half to death, and there has been a comet for a week.
- Send men and carts | st+7 lo-8 | They come back in Advent with new coughs.
- Pay instead | p-55 lo+3 | The clerk has a column for it already.
- Go to see the new hall | p-12 wits+1 | When the king sees it he says that it is half as big as it should be. You can hear your own footsteps come back to you.
@1098 u | The pool of blood
At Finchampstead, in Berkshire, a pool has bubbled blood for a fortnight. Men have put their hands in it and shown them round. The clerk at Warwick would like the opinion of a reasonable person.
- Go and look | p-6 wits+1 | It is red. There is red clay under it. You say so, and nobody thanks you.
- Say that it is a warning to the king | pi+5 st-5 lo+4 | He roars with laughter when he hears. That is the last summer but one that he has to laugh in.
- Sell small bottles of it | p+30 pi-7 | By Michaelmas there is far more of it in Warwickshire than there ever was in the pool.
@1099 w | The sea comes in
On St Martin’s day the sea came up higher than anyone alive had seen, and drowned villages from Kent to Holland. The same week, news: the pilgrims have taken Jerusalem, and waded in it to the ankles.
- Give for the drowned villages | p-25 pi+7 | A bishop you have never met writes to thank you, on damp parchment.
- Hold a feast for Jerusalem | p-20 ale-2 pi+5 lo+5 | Nobody asks what they were wading in until the next morning.
- Buy the salt that was saved | p-20 sa+8 | The price will double by spring. It does.
@1100 u r ! | An arrow in the New Forest
The king is dead, with an arrow in him, in the New Forest. The man who shot it is on a ship. The king’s brother Henry was in the same wood, and did not stop to look. He was in Winchester with the treasure before dark.
- Ride to Henry tonight | p-20 st+12 | You are the ninth man to kneel. He is counting.
- Ask who was standing where | wits+1 st-8 | You notice several people not answering.
- Pay a carter for his story | p-15 lo+3 | His name is Purkis. The blood dripped all the way to Winchester, he says, and nobody else would touch him.
- Shut the gate until somebody is crowned | lo+3 | It takes three days. That is some kind of record.
@1101 u r | Duke Robert lands
Robert is back from Jerusalem, a hero, and has landed at Portsmouth to take the crown from his little brother. The two armies are looking at each other near Alton. You are somewhere in the middle.
- Stand with Henry | st+9 | The brothers embrace, and share it out. Henry keeps a list of who stood where.
- Stand with Robert | p+50 | He pays you, hugs you, and goes home with a pension. | 35 | st-16 p-60 | Robert goes home with a pension. You do not.
- Sell bread to both | gr-15 p+50 | Everyone agrees that it was the best part of the war.
@1102 u r ! | Robert of Bellême ; at Bridgnorth
The worst man in England has been called to answer forty-five charges, and has gone back to Shropshire to load his crossbows. The king is besieging Bridgnorth, two days’ ride from you.
- Bring your men to the siege | st+10 arms+1 die7 | The garrison comes out in three weeks. Bellême rides past you into exile, and looks at your face as if he means to remember it. | 80 | st+4 me-1 | They have very good crossbows.
- Cut the forest road for the king | ti+6 st+7 lo-2 | Six thousand men with axes open up Wenlock Edge. You keep some of the trees.
- Hide a tenant who ran from Bellême | pi+7 lo+7 | He sleeps with his boots on for a year.
@1103 a | A year when nothing thrived
The corn is thin, the cattle are dying, and the king has taxed everybody for a war in Normandy. The chronicler at Peterborough says that he could not easily describe the misery of this land.
- Let the rents go this year | p-35 lo+10 hap+5 | It is written on no roll at all, and remembered for sixty years.
- Slaughter early and salt it | sa-3 sh-5 mt+10 | You eat mutton until nobody can look at it.
- Take what is owed | p+35 lo-9 hap-6 | You take it. There is a cow in it that somebody had named.
@1106 a r ! | Tinchebray ; at Tinchebray
Forty years to the day after William landed at Pevensey, an English army has met a Norman one in Normandy. King Henry wants every man who can come, and there may be a duke for the taking.
- Go | st+10 arms+1 p+90 die9 | It is over in an hour. Duke Robert is taken, and will not see the sky as a free man again. You have a Norman saddle. | 85 | st+4 me-2 | You win, or at least your side does.
- Send {kin} | st+6 kin12 | A letter comes, and most of a tent.
- Send silver | p-40 st+3 | It pays for a trumpet.
@1110 p | A dowry for the emperor
The king is marrying his daughter to the Emperor of Germany. She is eight. The dowry is ten thousand marks, and the way to pay it is three shillings from every hide in England. The storms have already taken half of the crop.
- Pay it | p-40 st+2 | You try to imagine ten thousand marks, and then an eight-year-old carrying it.
- Pay it late | p-44 lo+3 | There is a small fine, and a small satisfaction.
- Offer honey for the wedding table | p-15 st+5 | It goes all the way to Mainz. The child is said to have liked it.
@1111 w | The long frost
The winter began in November and is still here in March. The seed is dead in the ground, and birds are falling off the hedges.
- Burn the timber store to keep people warm | ti-10 lo+10 | They all sleep in your hall for a month. You learn who snores.
- Bring the ewes indoors | sh+4 lo-2 | The hall smells of it until midsummer.
- Hunt on the frozen marsh | mt+5 arms+1 | You can walk where you have never walked. You find a deer, and a boot. | 75 | p-15 | The ice has a thin place. You live, but the horse does not.
@1114 a | The day the Thames went away
On the tenth of October there was so little water in the Thames that men, women and children waded across it below the bridge, for a whole day and night. Your own stream has stopped as well.
- Dig out the mill pool while it is dry | lo-3 p+25 | There are three axe heads down there, and a helmet with somebody in it.
- Wade the Avon, just to have done it | lo+5 | Everybody comes. It is a sort of holiday, and nobody can say of what.
- Ask the priest what it means | pi+4 | “It means that there was a wind,” he says, and then he remembers himself.
@1116 a | No acorns
It has rained since Lent, and there are no acorns or beechnuts in all England or Wales. The pigs are standing under the trees and looking up.
- Feed them barley | gr-14 lo+3 | They get through it. So does the barley.
- Kill most of them now | sa-2 mt+8 | The smokehouse is so full that you cannot shut the door.
- Drive them to the king’s forest at night | in+4 gr+6 | The king’s trees have nothing either, but at least you tried. | 60 | p-40 st-5 | The forester counts them for you, aloud.
@1117 w | Lightning in Advent
In December there has been thunder, lightning, hail and rain such as nobody remembers, and then the moon turned to blood. In Italy, says the friar, a whole city fell down.
- Ring the bell until it stops | pi+5 | It stops. The ringer cannot hear you tell him so.
- Give the roofs a second rope | ti-3 lo+5 | You lose only the henhouse, which flies further than any hen in it ever did.
- Buy up fallen oak | p-20 ti+12 | The storm has done half of the work.

@1119 p | Poor knights of the Temple
Nine French knights in Jerusalem have sworn to protect pilgrims, own nothing and sleep in their belts. It is a new idea, and one of your men has caught it.
- Let him go, with a horse | p-30 pi+9 me-1 | He sends one letter. It is mostly about the heat.
- Offer him land to stay | p-35 lo+4 | He thinks it over for a night, under the stars, and unsaddles.
- Tell him that it will never last | wits+1 | It lasts for two hundred years, and then you turn out to have been right.
@1119 u r | The battle at Brémule ; at Brémule
King Henry is fighting the King of France near a village called Brémule. It is said to be a very polite war. They wear so much mail now that it is hard to hurt anybody.
- Go for the ransoms | p+90 st+5 arms+1 | There are nine hundred knights in the field, and three are killed. You sell a Frenchman back to his mother. | 75 | p-50 | You are the one who is sold back.
- Send {kin} to learn manners | st+4 kin5 | They come home with a French haircut.
- Stay, and mend the mill | gr+8 | Nobody writes a song about it, but there is bread.
@1120 w ! | The White Ship ; in the White Ship
The king’s only true-born son is dead. His ship left Barfleur after dark, with a drunken crew and three hundred of the best-born young people in two countries, and struck a rock. One man lived, a butcher from Rouen. No one had dared to tell the king.
- Say that you refused a berth, because everyone was drunk | wits+1 st+3 | It is even true. You still smell the wine on that quay sometimes.
- Go to the king, and say nothing clever | p-15 st+9 | They say that he never smiled again. He does put his hand on your arm for a moment.
- Work out who will rule now | wits+1 | There is a daughter in Germany. There is a nephew called Stephen, who got off the ship at the last minute with a bad stomach. You do not like it at all.
- Pray for the butcher | pi+7 | He had only gone to collect a debt.
@1120 w r | A young wife for an old king
King Henry has married again, in a hurry. She is Adeliza of Louvain, very young and very beautiful, and everyone is watching her waist.
- Send a cradle | p-15 st+4 | It is put away in a chest. It is never needed.
- Send a harper | p-20 st+6 | She likes poets more than cradles, as it turns out.
- Send nothing, and make friends with Stephen | st+2 fn+5 | He is very easy to like. That is what is wrong with him.
@1122 p | Gloucester burns
While the monks were singing the gospel, the fire caught the top of the tower, and all of Gloucester Abbey went with everything in it, except a few books and three robes. Then came a gale, and earthquakes.
- Send carts and carpenters | ti-6 p-10 pi+8 | They sing for you every year on a day that you can never remember.
- Offer to store what was saved | pi+4 st+3 | You have a bishop’s spare robe in your barn all summer. Nobody tries it on. Nearly nobody.
- Move your own hearth out from under the thatch | p-20 lo+4 | It is the least exciting thing you do all year, and the best.
@1124 w | Forty-four thieves
At Hundehoge in Leicestershire the king’s judge, Ralph Basset, has hanged forty-four men in a day and mutilated six more. Many of them, says the monk who wrote it down, were hanged very unjustly. The judge will be in Warwickshire next.
- Speak for the poor men on the list | st-5 lo+11 pi+5 | He lets off two, to be rid of you.
- Give him dinner and stay out of the way | p-15 st+5 | He has a good appetite.
- Slip him a name you would like to be rid of | st+3 in+10 pi-10 | He does not even ask what the man had done.
- Warn the woods | lo+8 | On the day of the court there is hardly anyone at home. | 70 | st-10 p-30 | He asks who has been out walking.
@1124 w | The moneyers’ Christmas
The pennies are so bad that a pound at market will not buy twelve pennies’ worth. The king has called every moneyer in England to Winchester for Christmas, and had their right hands cut off, and more than that. There are ninety-four of them.
- Weigh every penny you own | p-15 wits+1 | You throw some of them in the pond. Some of them float.
- Spend the bad ones quickly | p+30 st-4 | It works until about Epiphany.
- Shelter a one-handed moneyer | p-10 pi+6 wits+1 | He was honest, he says. You find that he was. He teaches you to hear bad silver when it rings.
@1125 u | The flood on St Laurence’s day
The river came up in the night, carried off bridges, houses, mills and sleepers, and set them down in other people’s parishes. Bread is at a price that nobody has heard of.
- Take a boat out | lo+9 pi+4 die6 | You bring eleven people off a church roof, and a very angry goose.
- Open the granary | gr-20 lo+9 hap+4 | It is wet through anyway, but nobody says so.
- Claim whatever washes up on your bank | p+35 lo-4 | There are two tables, a loom, half a mill and a boundary stone.
@1126 w r | The oath to Matilda
The king has made every baron and bishop in England swear to have his daughter as their queen after him. Stephen argued about who should have the honour of swearing first.
- Swear | st+5 | “I will,” you say, along with everyone else. You can hear in the room how much it is worth.
- Swear, and mean it | st+4 pi+4 | You are perhaps one of six.
- Ask what will happen if he has a son | st-3 wits+1 | There is a terrible silence, and the young queen looks at the floor.
@1127 p | The wild hunt
Since Lent, twenty or thirty huntsmen have been riding through the woods of Peterborough by night, huge, black and ugly, on black goats, with staring hounds. The monks hear the horns. Now somebody has heard them in Arden.
- Ride out and look | arms+1 lo+5 | You find nothing but a frightened charcoal burner, who says that you are the first sensible devil he has met.
- Keep everybody in after dark | lo+2 pi+3 | It passes over in the night. Or it was geese.
- Let it be known that they work for you | in+6 st+3 lo-4 | It is a year before anybody poaches again.
@1128 u | White monks
Some very thin monks from France have settled at Waverley. They wear undyed wool, eat no meat, own no serfs, and want the worst land that you have.
- Give them the bad valley | pi+12 st+3 | In ten years it is the best sheep land in the shire, and you try not to go and look at it.
- Sell them the bad valley | p+60 | They pay without a word. The silence costs you some sleep.
- Copy what they do with the sheep | sh+6 wo+3 wits+1 | They are happy to show you. They do it in signs.
@1130 a r | The sheriff’s great roll
The king’s accountants sit at a chequered cloth in Westminster and push counters around on it. Every sheriff in England is afraid of them. This year they have found your grandfather’s fine.
- Pay it | p-40 st+3 | They cut a notched stick in two, and give you half. It is oddly satisfying.
- Learn how the cloth works | p-15 wits+1 | It is only a table. But you have never seen numbers held still before.
- Say that he paid it in Normandy | | There is no way to check. They write “pardoned”. | 45 | p-55 st-4 | There is a way to check.
@1131 a | The cattle plague
It has never been so bad in living memory. In a town where ten or twelve ploughs were going, not one is left. After the oxen went the pigs, and then the hens.
- Kill your sick beasts and burn them | ox-1 lo+2 | The smoke is terrible. The plague stops at your hedge.
- Hide them, and hope | | They get better. You never tell anyone how close it was. | 40 | ox-3 sh-6 lo-4 | By the end of the month there is nothing left to hide.
- Lend your ploughs to the neighbours | lo+4 fe+10 st+4 | You plough until Christmas by the light of the moon, and four villages eat because of it.
@1133 u | The sun goes out
At noon on the second of August, as the king was going aboard his ship, the sun became like a three-night-old moon, with stars around it. Everyone said that something great would follow. He never comes back alive.
- Keep the harvesters working by torchlight | gr+6 lo-3 | It lasts a few minutes. You find that you have been holding somebody’s hand.
- Kneel down in the stubble with them | pi+6 lo+4 | When the light comes back, a cock crows, and everyone laughs much too loudly.
- Write down the hour | wits+1 | Six hundred years later someone will be very glad that people did.
@1135 w ! | A surfeit of lampreys
King Henry is dead in Normandy of eating lampreys, which his doctor had forbidden. Everyone swore to his daughter. Stephen has crossed the Channel in a storm, and is already in London asking to be king.
- Hurry to Stephen | p-15 st+9 | He is generous, handsome and very glad to see you. He forgets your name by the door.
- Remember your oath | pi+6 st-6 | There are about four of you. The Empress is told your name, and does not forget names.
- Bring in the grain and strengthen the gate | ti-4 gr+4 lo+5 | “Every man who could robbed another,” the monk writes. Not here. Not this month.
- Rob the royal forest while there is no law | ti+10 in+4 lo+3 | Everybody is doing it. You meet the priest in there.
@1136 u r | The siege at Exeter ; outside Exeter
A baron has seized Exeter castle and laughed at the king. Stephen has sat outside it for three months. The wells inside are dry, and they are baking bread with wine.
- Press him to storm it | st+4 arms+1 die8 | You go up a ladder. It is higher than it looks from below.
- Advise him to make an example of them | st-3 wits+1 | He lets them all go, with their goods. From then on everyone knows what kind of king he is.
- Sell him wine at a siege price | p+50 | It is not a good year for it, but nobody is tasting.
@1137 w | The devils and the castles
“They filled the land with castles,” writes a monk at Peterborough, “and when the castles were made they filled them with devils and wicked men.” Three miles from your gate, somebody whom you do not know is digging a ditch.
- Drive him off before the wall is up | fight.6:the castle-builder | You go at dawn, while they are still carrying earth.
- Buy him | p-70 me+1 | He was only a younger son with a shovel. He fills in the ditch himself.
- Charge him for the stone | p+45 lo-9 hap-6 | He pays, and then he starts on your tenants.
- Go to the king about it | st+2 lo-3 | The king is sorry. He is always sorry.
@1138 u ! | The battle of the Standard ; at Northallerton
The King of Scots has come down as far as Yorkshire with twenty-six thousand men. The old archbishop is too ill to walk, and is raising an army from his litter. They have tied the banners of the saints to a ship’s mast on a cart.
- Ride north and stand by the cart | st+9 pi+5 arms+1 die8 | The men of Galloway run at you with no armour on, shouting “Alban!”, and the arrows make hedgehogs of them.
- Send your archers | st+5 pi+3 | They come back very quiet, and rather proud.
- Send a saint’s finger from the church | pi+7 lo-3 | It goes up on the mast with the others. It comes back in the wrong box.
@1140 p | Dark at dinner time
In Lent the sun and the day went dark around noon, when men were eating, and they had to light candles to eat by. They were very much astonished, says the monk. There is still no news of who is king this week.
- Finish your dinner | lo+4 | “Pass the salt,” you say in the dark, and the whole table breathes out.
- Take it as a judgement on perjurers | pi+5 | You look round to see who has stopped chewing.
- Buy the candle-maker’s whole stock | p-12 st+3 | Now you are the only bright window in the valley.
@1140 w ! | The king taken at Lincoln ; at Lincoln
On Candlemas day the king fought on foot outside Lincoln, with an axe until it broke, and then with a sword until that broke. Somebody hit him with a rock. King Stephen is in chains at Bristol, and the Empress is on her way to London.
- You were beside him | st+10 arms+1 die12 | You will be able to say so for the rest of your life, and you do.
- Kneel to the Empress at Winchester | st+5 | She does not get up for you. She does not get up for her uncle, the King of Scots, either.
- Wait for London to make up its mind | wits+1 | She asks the Londoners for money and shouts at them. They ring every bell in the city, and she leaves her dinner on the table.
- Raid the losers on their way home | p+85 in+10 | You have never seen so many earls on foot.
@1142 w ! | White on white
The Empress was starving in Oxford castle, with the king’s army all round it. Last night she put on a white cloak and walked out over the frozen river, in the snow, straight through his pickets, with three knights. She has to be somewhere on the road.
- Leave a lantern in the window | lo+3 pi+4 fg+4 | At four in the morning somebody knocks. She does not say thank you. She does eat all of the cheese.
- Search the road for her | st+7 | You find four sets of footprints, and stop a while before you decide which way to say that they went.
- Go to Oxford and see the rope | p-8 wits+1 | It is still hanging from the tower. It is a very long way down.
@1143 a | The abbey of robbers
Geoffrey de Mandeville, twice a traitor, has thrown the monks out of Ramsey and made the abbey his fort. He sends men dressed as beggars from door to door, to see who has any money. There is a beggar at your door.
- Feed him, and show him your empty chest | gr-3 wits+1 | He is so sorry for you that he leaves a penny.
- Follow him home | arms+1 st+5 | You bring the king’s men to the camp by a dry path. | 60 | me-1 p-20 | There is no dry path.
- Send a message with him: come and try | fight.8:Mandeville’s robbers | They come on a Thursday.
- Pay for protection | p-60 lo-4 | It protects you from the people you pay.
@1144 p | The boy in Thorpe Wood
A boy has been found dead in a wood near Norwich. A monk there has begun to say that the Jews did it, though he has no proof, and the sheriff says that it is a lie. It is a new kind of lie, and it is spreading. A Jewish merchant on the Coventry road asks if he may sleep in your hall.
- Take him in, and bar the door | pi+4 lo-3 wits+1 st+3 | He sits up all night with his boots on. In the morning he pays for his supper, though you have told him not to. The sheriff hears of it, and thinks better of you.
- Speak against the story at the shire court | st-3 pi+5 wits+1 | Some people will not meet your eye. The sheriff shakes your hand.
- Say that you want no trouble | pi-6 | He nods, as if he had heard it before, and goes on in the dark.
@1147 a ! | The second crusade ; on the road to Damascus
Edessa has fallen, and there is a new crusade. Kings are going. A crowd of Englishmen on the way there by sea has stopped in Portugal and captured Lisbon, almost by accident.
- Let {kin} take the cross | p-50 pi+14 st+6 kin35 | They come home brown, and silent about Damascus.
- Go in on a share in a Lisbon ship | p-60 | Oranges, dates and a carpet. You make twice your money. | 60 | | The ship is last seen off Finisterre.
- Take over the farm of a man who is leaving | p-90 es+1 | He says that he will be back. You say of course.
@1147 p | A boy with no money
Henry, the Empress’s son, is fourteen. He has invaded England on his own idea, with a handful of hired men and nothing to pay them. He has written to everyone for a loan, including the king whom he came to overthrow. He has also written to you.
- Send him the money | p-45 st+3 fg+5 | You are not the only one. King Stephen sends some too. The boy goes home, and forgets nothing.
- Send him a pair of dry boots | p-6 lo+3 | Years later, a king with sandy hair looks down at his feet, then at you, and grins.
- Hand the letter to Stephen | st+4 | “Poor lad,” says the king, and gets out his purse. You will never understand him.
@1150 u | Two green children
At Woolpit in Suffolk the reapers have found a boy and a girl in a pit, with green skin, talking no language that anyone knows and eating only raw beans. The lord who has them wants somebody clever to look.
- Go to see them | p-15 wits+1 pi+2 | The girl has learned to say “twilight”. There was no sun where she came from, she says, but there was a bright country across a river.
- Send beans | gr-3 pi+3 | It seems the practical thing to do.
- Offer the girl a place | p-20 lo+4 | She turns pink within a year, and marries a man at Lynn. She is said to be rather bold.
@1152 a r | The child in the catapult ; at Newbury
At Newbury, King Stephen holds a five-year-old hostage while the boy’s father breaks his word. “I have the hammer and the anvil to make more and better sons,” says the father. They have put the child in the sling of a catapult, and he wants to know if it is a swing.
- Beg the king for his life | st+5 pi+8 | Stephen lifts him down and carries him to his tent. They play at knights with plantain stalks. The boy’s name is William Marshal.
- Look away | wits+1 pi-5 | You hear laughter. When you look back, the king is losing at a game of straws.
- Ask to have the boy to foster | p-40 st+3 | “He is mine,” says the king. “He cheats.”
@1153 a ! | Peace, of a kind
It is agreed. Stephen will be king until he dies, and then Henry, the Empress’s son. The new castles must come down, and the hired soldiers must go home. Nineteen winters are over.
- Pull down whatever you built without leave | st+7 lo+5 | It comes down faster than it went up. The children help.
- Keep the wall, and call it a barn | ti-4 st-3 arms+1 | It is the only barn in England with arrow slits.
- Plough | gr+16 lo+6 | There are fields here that have not been turned since your people were children. You turn up nails, a cooking pot, and a shoe.
- Hire a soldier who has nowhere to go | p-25 me+1 | He does not know what to do in a quiet house. He learns.
@1154 w r ! | Henry, son of the Empress
Henry the Second is king, at twenty-one, from the Scottish border to the Pyrenees. He never sits down. He wears out his horses, his clerks and his friends, and he has just asked to see your charters.
- Show him everything | st+8 | He reads it himself, standing up, eating an apple, and he finds a mistake in line four.
- Show him everything that is genuine | st+4 wits+1 | It makes a much smaller pile.
- Hire a monk to improve the charters first | p-35 es+1 | They are beautiful. They are the oldest-looking new things you have ever seen. | 55 | st-12 p-60 | “Interesting,” says the king. “This was sealed by a man who had been dead for a year.”
@1155 u r | A thousand castles
King Henry is pulling down every castle that was built without leave. He has brought his new chancellor, Thomas Becket, a merchant’s son who dresses better than the king.
- Help him to do it | st+7 ti+8 fn-5 | You take home the beams.
- Buy your licence from the chancellor | p-60 st+5 | It comes with a magnificent seal, and he has remembered your children’s names.
- Give the chancellor a cloak | p-30 st+8 | Later the king tries to pull it off him in the street, and give it to a beggar. They fight like boys.
@1157 u r | Into the Welsh woods ; at Ewloe
The king is marching on Owain Gwynedd, along the shore of the Dee. He has decided to take a short cut through the trees.
- Go with the advance guard | st+7 arms+1 die12 | Someone shouts that the king is dead, and drops the royal banner. The king turns up, very much alive and very angry.
- Point out that there are Welshmen in trees | wits+1 st+2 | You are told not to worry. You keep to the beach, and so you keep your men.
- Buy Welsh cattle afterwards | p-40 ox+2 | They are small, black and disobedient, and they never seem to die.
@1158 p | New pennies
There is a new coin with a cross on it, and all of the old ones must come in to be changed. The mint at Coventry gives you eleven for twelve.
- Change it all, quickly | p-20 st+3 | For the first time in twenty years a penny is worth a penny.
- Bury the old ones | p-12 | They are found in 1807 by a man digging a drain.
- Lend new pennies for old, at ten for twelve | p+40 lo-5 | Everybody calls you something. You are fairly sure that you know what.
@1159 u r | Shield money
The king wants Toulouse. He does not want his knights, who go home after forty days. He would rather have two marks from each of them and hire somebody keen. They are calling it scutage.
- Pay it, and stay at home | p-45 lo+3 | It rains all summer in Warwickshire. It is wonderful.
- Go in person all the same | st+8 arms+1 p-20 | The chancellor rides out in front with seven hundred knights of his own, and unhorses a Frenchman. Nobody takes Toulouse.
- Hire yourself out as somebody keen | p+80 arms+1 in+3 die7 | It turns out to be the same war, but with wages.
@1162 u r ! | The new archbishop
The king has made his friend Thomas the Archbishop of Canterbury, so that the Church will do as it is told. Thomas has resigned as chancellor, put on a hair shirt, and begun to say no.
- Take the king’s part | st+6 pi-6 | “I made him,” the king keeps saying. “I made him.”
- Take the archbishop’s part | st-5 pi+9 | He thanks you gravely. He used to be much better company.
- Tell them both that they are friends | wits+1 st-2 | They both look at you with the same expression. It is the last thing that they do together.
@1165 u | Rain in the Berwyns ; in the Berwyn mountains
The king has brought men from Scotland, Flanders and Anjou to crush the Welsh for good. He is on top of a mountain, and it is August, and it has not stopped raining.
- Send bread up the mountain | gr-14 st+7 | Half of it arrives. It is the only thing about that war which anybody remembers kindly.
- Go up with the army | st+5 arms+1 die9 | You see no Welshmen, but you feel them looking.
- Buy the tents on the way back | p-20 st-2 lo+4 | They make very good hay covers.
@1165 w ! | Twelve lawful men
There is a new rule, from Clarendon. In every hundred, twelve lawful men must swear to the king’s judges who the thieves and murderers are. Whoever they name goes to the water, and if he floats he loses a foot.
- Choose twelve honest men | lo+6 st+6 | They take all day, and argue, and name two. You find that you agree with them.
- Choose twelve of your own men | st+3 lo-7 wits+1 | They name whoever you were thinking of. It is terribly convenient.
- Serve on it yourself | lo+4 wits+1 | You say a man’s name aloud. It is the heaviest thing that you ever lift.
@1167 a | The scholars come home
King Henry has quarrelled with France, and called all of the English scholars back from Paris. They have settled in Oxford, because it has taverns. A younger son of your house wants to join them.
- Send {kin} to learn Latin | p-35 kinwits+2 | The letters home are in beautiful Latin, and they are all about money.
- Lend books | p-10 pi+4 wits+1 | You own two. One comes back.
- Sell the scholars bad ale | ale-3 p+40 lo+2 | They write a poem about it. It is still sung.
`);
if (typeof module !== 'undefined') module.exports = HISTORY;
