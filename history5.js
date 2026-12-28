// Petty Lord: more historical incidents, 1370 to 1448. The format is explained in history1.js.
var HISTORY = globalThis.HISTORY || (globalThis.HISTORY = []);
HISTORY.push(`
@1379 w r | Sir John Arundel’s fleet
Sir John Arundel took sixty women out of a convent by force to keep his sailors company, on his way to Brittany. Then came a storm. He threw the women overboard, to lighten the ship, and drowned a day later himself, with all twenty-five of his ships and fifty-two new suits of clothes.
- Give a home to a nun who hid in the bell tower | gr-6 pi+9 lo+3 | She is seventy, and she rang the bell all night. She teaches your daughters to write, and to climb.
- Buy the wreck timber | p-18 ti+10 pi-3 | It has been to the bottom of the Irish Sea. It creaks in the night, on dry land.
- Speak of it in parliament | st-3 lo+5 wits+1 | They change the subject. It is written in a chronicle, all the same, by a monk who is as angry as you are.
@1404 a r | The parliament with no lawyers
King Henry has called parliament to Coventry, a morning’s ride from your door, and has ordered that nobody who knows any law is to be sent to it. He thinks that it will be quicker. It asks at once for a year’s income from the whole Church. The Archbishop is on his knees, and there are soldiers in the road outside, laughing.
- Put up some members, at Coventry prices | gr-8 p+60 | They sleep three to a bed. Not one of them can find the way to adjourn.
- Speak for the Church | pi+7 st+3 | “You would do better to give us a prayer,” says a soldier. “It is cheaper,” says the Archbishop, and for once he wins.
- Speak for taking it | p+30 pi-8 lo+3 | It would feed a hundred and fifty lords and fifteen hundred knights, somebody has worked out. The idea is put away in a drawer for a hundred and thirty years.
- Smuggle in a lawyer | wits+1 st+4 | You say that he is your cook. He finds nine mistakes before dinner, and burns the dinner.
@1388 p r ! | The Merciless Parliament
Five lords in cloth of gold walked into the parliament arm in arm. Since then they have hanged the chief justice, who was found hiding in a gutter with a false beard, and the king’s old tutor, Sir Simon Burley, though the queen went down on her knees for three hours. There is a list. People you know are on it.
- Beg for Burley beside the queen | st-4 pi+8 | “Pray for yourself, my dear,” one of the lords says to her. King Richard is looking at the floor, and his lips are moving. He is learning the names.
- Vote with the lords | st+7 in+2 | It is only a raised hand. It goes on being raised, somehow, for years.
- Hide a clerk who is on the list | lo+4 pi+3 | He lives in the dovecote until June, and puts your whole archive in order. | 70 | st-9 p-45 | He sneezes.
- Go home, and plant something | lo+3 gr+4 | You plant forty walnuts. You will not see them fruit. It seems to be the right sort of thing to be doing.
@1423 a | The king’s first tantrum
The king is not quite two. On a Sunday, on the way to open parliament, he shrieked and cried and sprang, and would not be carried any further, so they had to stop for the night at Staines. On the Monday he was merry. The pious say that he was keeping the Sabbath.
- Tell your own small ones that even kings must wait | lo+3 | “Why?” they say.
- Send him an apple | p-3 st+4 | The nurse, Dame Joan, has been given the king’s written permission to smack him. She signs for the apple.
- Ask who really rules, then | wits+1 | There is a council of seventeen. You learn all of their names, and which of them do not speak to each other.
@1429 w r | Forty shillings
There were too many people of no worth at the last election, says parliament, each of them thinking that his voice was as good as a knight’s. From now on nobody may vote for the shire without land that is worth forty shillings a year. Half of your tenants have been voting for as long as anyone remembers.
- Give your best tenants land enough | p-30 lo+11 hap+4 | You make eleven voters with one signature. They come to the election in clean shirts, and vote against your cousin.
- Say that it is quite right | st+5 lo-6 | It is the law for four hundred years. Forty shillings gets to be less and less, and nobody notices.
- Take them all to the election regardless | lo+7 st-2 | They shout very well. The sheriff counts them slowly, and then he counts their acres.
@1440 a r | A college by the Thames
King Henry is eighteen, and wears round-toed boots like a farmer. He has started a school at Eton for seventy poor boys, and he goes down to see them, and gives them money, and tells them to be good boys, and gentle, and teachable, and never to come near his court.
- Send a clever serf’s son | p-20 lo+9 pi+4 | He comes home at Christmas and corrects the priest’s Latin, in front of everyone, very kindly.
- Send {kin}, and pay | p-45 kinwits+2 st+3 | They learn to be cold, to be hungry, and to make verses about it.
- Give stone for the chapel | p-20 pi+5 st+4 | It was going to be twice as long. The street has half of the foundations under it still.
@1448 u r | A coat with badges
Two gentlemen’s servants met in the street at Stafford and one would not give way, and now four men are dead, and nobody at all will come to court about it, for they are wearing some lord’s coat, every one of them. If you have a great man’s badge, no jury will touch you. The Earl of Warwick’s man has come with a coat for you.
- Put it on | st+7 p+30 lo-4 | It has a white bear on it, on a chain. It is warm. You wonder who else is in there with you.
- Say that you have a coat | wits+1 lo+5 st-3 | He looks at it. “So I see,” he says, and he folds up the other one very neatly.
- Give out badges of your own | p-35 me+1 in+2 | It is only a small badge. Everybody wants to know what it is supposed to be.
- Swear in a jury that will do it | lo+8 fight.8:a gang in livery | They find both of them guilty, and then somebody bars the door from the outside.
`);
if (typeof module !== 'undefined') module.exports = HISTORY;
