// Petty Lord: the fiefdom. Hamlets and villages around the manor, and how their people live and feel.
const Fief = (() => {
  const G = Game, S = Story, { add, stat, chance, pick, rnd, clamp } = G;
  const NAMES = ['Oakley', 'Brindle', 'Thornby', 'Withycombe', 'Ashwell', 'Mossford', 'Larkhill', 'Foxcote', 'Elmdon', 'Rushbrook', 'Cawdale', 'Netherton', 'Birchover', 'Hollowell', 'Stanway', 'Wexcombe', 'Copley', 'Harrowden', 'Swinford', 'Marlwood', 'Appleby Green', 'Kettleby', 'Dunmere', 'Otterbourne', 'Priorswell', 'Wormley', 'Hazelbeck', 'Greyfield', 'Tidmarsh', 'Barrowby'];
  const TAX = { light: { name: 'Light', rate: 4.5, mood: 9 }, fair: { name: 'Fair', rate: 7, mood: 0 }, heavy: { name: 'Heavy', rate: 10.5, mood: -20 } };
  const WORKS = {
    well:   { name: 'Well', cost: 40, time: 1, what: 'Happiness +7, and about one more household every seven years' },
    church: { name: 'Chapel', cost: 180, time: 4, what: 'Happiness +5 and loyalty +1 a year. For you, piety +5 now and +0.5 a year' },
    mill:   { name: 'Mill', cost: 220, time: 3, pay: 12, many: 1, what: 'The first gives +25% yearly income' },
    alehouse: { name: 'Alehouse', cost: 90, time: 2, pay: 5, many: 1, what: 'The first gives happiness +7' },
    weaver: { name: 'Clothing workshop', cost: 120, time: 2, many: 1, what: 'Turns up to 8 of your fleeces into 4 suits of clothing every season' },
    market: { name: 'Market charter', cost: 300, time: 2, what: '+50% yearly income, happiness +4, and room to grow from 30 households to 70. Needs 12 households', min: 12 },
    wall:   { name: 'Ditch and wall', cost: 160, time: 4, what: '+50% fighting men from this settlement' },
    manor:  { name: 'Second manor house', cost: 700, time: 8, what: 'A house for your kin to run. +20% yearly income, +30% fighting men, and loyalty +2 a year. Needs 10 households', min: 10 },
  };
  const HALLS = [
    { name: 'Timber hall', what: 'It lets in the rain.' },
    { name: 'Stone hall', cost: 420, timber: 8, stone: 12, what: '+6 standing, 3 more men, room for 6 more soldiers, +5% chance to hold your gates and +3 spirit when you ride out against raiders' },
    { name: 'Moated manor', cost: 1000, timber: 16, stone: 20, what: '+8 standing, 3 more men, room for 6 more soldiers, a second team of masons, +5% chance to hold your gates and +3 spirit when you ride out against raiders' },
    { name: 'Castle', cost: 2600, timber: 30, stone: 40, what: '+12 standing, 14 more men, room for 6 more soldiers, +5% chance to hold your gates and +3 spirit when you ride out against raiders. You must be a baron, or bold', rank: 2 },
  ];
  const kindOf = l => l.folk >= 40 ? 'Town' : l.folk >= 12 ? 'Village' : 'Hamlet';
  const land = (s, id) => s.lands.find(l => l.id === +id);
  const say = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const moodWord = n => n >= 75 ? 'happy' : n >= 55 ? 'content' : n >= 38 ? 'grumbling' : n >= 20 ? 'miserable' : 'desperate';
  const loyalWord = n => n >= 75 ? 'devoted' : n >= 55 ? 'loyal' : n >= 38 ? 'doubtful' : n >= 20 ? 'hostile' : 'close to revolt';
  function make(s, folk, happy, loyal) { const used = s.lands.map(l => l.name), a = NAMES.filter(n => !used.includes(n)), n = a.length ? pick(s, a) : `New ${pick(s, NAMES)}`; const l = { id: s.lid = (s.lid || 0) + 1, name: n, folk, happy, loyal, tax: 'fair', works: {}, since: G.year(s), done: -1 }; s.lands.push(l); return l; }
  // Events add or take land by changing s.estates; this makes the map agree with it.
  // Whoever has several and must give one up chooses which: settle puts 'which' first in the queue, once for each that has to go.
  // auto: nobody is there to be asked, so the least valuable goes
  const worth = l => l.loyal + l.folk, byWorth = s => s.lands.slice().sort((a, b) => worth(a) - worth(b));
  function drop(s, l) { s.lands = s.lands.filter(x => x !== l); s.log.push({ t: s.turn, text: `${l.name} was lost.`, big: 1 }); }
  function settle(s, auto) {
    s.estates = Math.max(0, Math.round(s.estates));
    while (s.lands.length < s.estates) make(s, 7 + Math.floor(rnd(s) * 7), 42, 36);
    for (const l of s.lands.filter(l => l.loyal <= -99)) if (s.lands.length > s.estates) drop(s, l); // this one has already gone its own way
    if (auto || s.over || !s.estates) while (s.lands.length > s.estates) drop(s, byWorth(s)[0]);
    const q = s.queue.find(q => /^which/.test(q)) || 'which'; s.queue = s.queue.filter(x => x !== q); if (s.lands.length > s.estates) s.queue.splice(s.queue[0] === 'heirs' ? 1 : 0, 0, q);
  }
  const income = l => Math.round(l.folk * TAX[l.tax].rate * (.55 + l.happy / 130) * (1 + (l.works.mill ? .25 : 0) + (l.works.market ? .5 : 0) + (l.works.manor ? .2 : 0)) * (l.fee ? .5 : 1));
  const menOf = l => l.loyal < 25 ? 0 : l.folk / 3 * (l.works.wall ? 1.5 : 1) * (l.works.manor ? 1.3 : 1) * (.6 + l.loyal / 160); // the fighting strength one settlement sends
  const men = s => Math.round(s.lands.reduce((n, l) => n + menOf(l), 0)) + (s.hall === 3 ? 20 : s.hall * 3);
  const target = (s, l) => clamp(50 + TAX[l.tax].mood + (l.works.well ? 7 : 0) + (l.works.church ? 5 : 0) + (l.works.alehouse ? 7 : 0) + (l.works.market ? 4 : 0) + (s.wx < .7 ? -18 : s.wx > 1.1 ? 8 : 0) + (s.loyalty - 50) * .15 - s.infamy * .12 + (s.flags.free ? 10 : 0) + Keep.fx(s, 'happy'), 0, 100);
  // households a year: children who grow up and set up house, and then people who come or go because of how the place is run
  const growth = l => { const born = l.folk * .012, moved = l.folk * ((l.happy - 42) / 900) + (l.works.well ? .15 : 0); return { born, moved, all: born + moved }; };
  function yearly(s) {
    const news = []; let tot = 0;
    for (const l of s.lands.slice()) {
      l.happy = Math.round(l.happy + (target(s, l) - l.happy) * .5 + (rnd(s) - .5) * 8); l.happy = clamp(l.happy, 0, 100);
      l.loyal = clamp(Math.round(l.loyal + (l.happy - l.loyal) * .22 + (l.works.church ? 1 : 0) + (l.works.manor ? 2 : 0)), 0, 100);
      const g = growth(l).all, was = kindOf(l), cap = l.works.market ? 70 : 30; l.grow = (l.grow || 0) + g; const w = Math.trunc(l.grow); l.grow -= w; l.folk = clamp(l.folk + w, 2, cap);
      if (kindOf(l) !== was) news.push(l.folk >= 12 ? `${l.name} has grown into a ${kindOf(l).toLowerCase()}.` : `${l.name} is dwindling.`);
      tot += income(l); if (l.works.church) stat(s, 'piety', .5);
    }
    if (tot) { add(s, 'silver', tot); news.push(`Your ${say(s.lands.length, s.lands.every(l => l.folk < 12) ? 'hamlet' : 'village')} paid ${G.coin(tot)} in rents and dues.`); }
    const angry = s.lands.filter(l => l.loyal < 22); if (angry.length && chance(s, .5)) s.queue.push(`rising~${pick(s, angry).id}`);
    else if (s.lands.length && chance(s, .22)) s.queue.push(`${pick(s, ['bounds', 'petition', 'drought', 'preacher', 'strangers', 'reeve'])}~${pick(s, s.lands).id}`);
    return news;
  }
  const foundPrice = s => 110 + s.lands.length * 28;
  function found(s) { const n = foundPrice(s); if (s.actions < 1) return 'You have no time left this season.'; if (s.lands.length >= 28) return 'There is no empty land left within a day’s ride.'; if (s.silver < n || s.timber < 4) return `A new hamlet needs ${G.coin(n)} and 4 loads of timber.`; s.actions--; add(s, 'silver', -n); add(s, 'timber', -4); s.estates++; const l = make(s, 4, 62, 60); s.log.push({ t: s.turn, text: `The hamlet of ${l.name} was founded.`, big: 1 }); return null; }
  // ---- building takes time. Each settlement can have two sites at once: one for its people, and one for its craft ----
  // l.sites: [{ kind: 'people' | 'craft' | 'copy', id, left (seasons), t (when it was ordered), paid }]
  const sites = l => l.sites || [], siteOf = (l, craft) => sites(l).find(x => (x.kind !== 'people') === !!craft), span = n => n >= 4 ? `${n % 4 ? Math.floor(n / 4) || '' : n / 4}${['', '¼', '½', '¾'][n % 4]} year${n > 4 ? 's' : ''}` : `${n} season${n > 1 ? 's' : ''}`;
  const siteName = x => x.kind === 'people' ? WORKS[x.id].name : Keep.CRAFT[x.id].name;
  function order(s, l, kind, id, time, cost) { add(s, 'silver', -cost); (l.sites ??= []).push({ kind, id, left: time, t: s.turn, paid: cost }); }
  function halt(s, id, craft) { const l = land(s, id), x = l && siteOf(l, +craft); if (!x) return null; l.sites = l.sites.filter(y => y !== x); const back = x.t === s.turn; if (back) add(s, 'silver', x.paid); return `Work on the ${siteName(x).toLowerCase()} at ${l.name} stops. ${back ? `You have your ${G.coin(x.paid)} back.` : 'What you spent is gone.'}`; }
  function raiseSites(s, say) { // as each season closes
    for (const l of s.lands) { for (const x of sites(l).slice()) if (--x.left <= 0) { l.sites = l.sites.filter(y => y !== x); if (x.kind === 'people') open(s, l, x.id); else Keep.openCraft(s, l, x); say(`${siteName(x)} at ${l.name}: finished!`, 'good'); } if (l.sites && !l.sites.length) delete l.sites; }
  }
  function open(s, l, k) { l.works[k] = WORKS[k].many ? count(l, k) + 1 : 1; l.happy = clamp(l.happy + 5, 0, 100); if (k === 'church') stat(s, 'piety', 5); s.log.push({ t: s.turn, text: k === 'manor' ? `A second manor house was built at ${l.name}.` : k === 'market' ? `${l.name} was granted a market.` : `The ${WORKS[k].name.toLowerCase()} at ${l.name} was finished.`, ...(k === 'manor' || k === 'market' ? { big: 1 } : {}) }); }
  function works(s, id, k) { const l = land(s, id), w = WORKS[k]; const no = l && w ? whyNot(s, l, k) : 'No such thing'; if (no) return no === 'Built' ? 'That is already there.' : no + '.'; order(s, l, 'people', k, WORKS[k].time, costOf(l, k)); return null; }
  // ---- several of the same building, and what they bring in each season ----
  const count = (l, k) => +l.works[k] || 0, ROOM = 5; // households needed for each copy
  const most = (l, k) => WORKS[k].many ? Math.max(1, Math.floor(l.folk / ROOM)) : 1;
  const costOf = (l, k) => Math.round(WORKS[k].cost * (1 + .3 * count(l, k)));
  const few = (l, n) => l.folk < n ? `${Math.ceil(n - l.folk)} household${Math.ceil(n - l.folk) === 1 ? '' : 's'}` : ''; // households still to come before there is room
  const whyNot = (s, l, k) => { const w = WORKS[k], n = count(l, k); if (n && !w.many) return 'Built'; const on = siteOf(l); if (on) return on.id === k ? 'Being built' : `The builders are busy with the ${WORKS[on.id].name.toLowerCase()}`; return G.missing(s, { silver: costOf(l, k) }, [few(l, Math.max(w.min || 0, n >= most(l, k) ? (n + 1) * ROOM : 0))]); };
  const FLEECE = 8, earns = l => Object.keys(WORKS).reduce((n, k) => n + (WORKS[k].pay || 0) * count(l, k), 0);
  function season(s, say) {
    raiseSites(s, say);
    const pay = s.lands.reduce((n, l) => n + earns(l) * (l.fee ? .5 : 1), 0); if (pay >= 1) { add(s, 'silver', Math.round(pay)); say(`Mills and alehouses in your settlements paid ${G.coin(pay)}.`, 'good'); }
    const shops = s.lands.reduce((n, l) => n + count(l, 'weaver'), 0); if (shops && s.weave !== 0) { const w = Math.min(shops * FLEECE, Math.floor(s.wool / 2) * 2); if (w) { add(s, 'wool', -w); add(s, 'clothes', w / 2); say(`Your clothing workshop${shops > 1 ? 's' : ''} turned ${w} fleeces into ${w / 2} suits of clothing.`, 'good'); } else say(`Your clothing workshop${shops > 1 ? 's have' : ' has'} no wool to work with.`, 'bad'); }
  }
  const DEEDS = {
    visit: { name: 'Visit and listen', about: 'One of your actions. Loyalty +10', no: (s, l) => s.actions < 1 ? 'No time left' : null, go: (s, l) => { s.actions--; l.loyal = clamp(l.loyal + 10, 0, 100); l.happy = clamp(l.happy + 4, 0, 100); return `You sit on a wall in ${l.name} for two days and hear about drains.`; } },
    feast: { name: 'Pay for a feast', about: '1½ pence a household. Happiness +14', no: (s, l) => G.missing(s, { silver: Math.ceil(l.folk * 1.5) }), go: (s, l) => { add(s, 'silver', -Math.ceil(l.folk * 1.5)); l.happy = clamp(l.happy + 14, 0, 100); return `${l.name} drinks your health, and then everyone else’s.`; } },
    grain: { name: 'Send 10 bushels of barley', about: 'Happiness +7, loyalty +6', no: s => G.missing(s, { barley: 10 }), go: (s, l) => { add(s, 'barley', -10); l.happy = clamp(l.happy + 7, 0, 100); l.loyal = clamp(l.loyal + 6, 0, 100); return 'The cart is empty before it has stopped.'; } },
    squeeze: { name: 'Demand extra dues', about: '4 pence a household. Happiness −20, loyalty −12', no: () => null, go: (s, l) => { const n = l.folk * 4; add(s, 'silver', n); l.happy = clamp(l.happy - 20, 0, 100); l.loyal = clamp(l.loyal - 12, 0, 100); return `${G.coin(n)}, counted out in silence.`; } },
    hang: { name: 'Hang the ringleaders', about: 'Stops a revolt for now. Happiness −15, infamy +8', no: (s, l) => l.loyal > 40 ? 'There are no ringleaders' : null, go: (s, l) => { l.loyal = clamp(l.loyal + 14, 0, 100); l.happy = clamp(l.happy - 15, 0, 100); s.infamy = clamp(s.infamy + 8, 0, 100); return `${l.name} is very quiet. It is not the good kind.`; } },
  };
  function deed(s, id, k) { const l = land(s, id), d = DEEDS[k]; if (!l || !d) return null; if (l.done === s.turn && k !== 'visit') return `${l.name} has had enough of your attention this season.`; if (d.no(s, l)) return d.no(s, l); if (k !== 'visit') l.done = s.turn; return d.go(s, l); }
  function raise(s) { const h = HALLS[s.hall + 1]; if (!h) return 'There is nothing grander to build.'; const short = G.missing(s, { silver: h.cost, timber: h.timber, stone: h.stone }); if (short) return short + '.'; add(s, 'silver', -h.cost); add(s, 'timber', -h.timber); add(s, 'stone', -h.stone); s.hall++; stat(s, 'standing', [0, 6, 8, 12][s.hall]); s.log.push({ t: s.turn, text: `The ${h.name.toLowerCase()} at ${s.manor} was finished.`, big: 1 }); if (h.rank && s.rank < h.rank && !s.crown) s.queue.push('licence'); return null; }

  // ================= VILLAGE EVENTS =================
  const EV = (id, name, text, choices, kind = 'land') => S.register(id, { name, kind, still: id === 'licence' ? undefined : (s, l) => !!land(s, l), text: (s, l) => text(s, land(s, l)), choices: (s, l) => choices(s, land(s, l)).filter(Boolean) });
  const up = (l, h, y) => { l.happy = clamp(l.happy + h, 0, 100); l.loyal = clamp(l.loyal + y, 0, 100); };
  EV('rising', 'A village in arms', (s, l) => [`${l.name} has thrown out your collector, rung the bell and blocked the road with a hay cart. There are ${l.folk * 2} of them on the other side of it, with flails.`, 'They would like to discuss the last few years.'], (s, l) => { return [
    { label: 'Climb onto the cart and hear them', hint: '12% chance that you are killed. If not, light dues, and they are much happier and more loyal', go: s => { if (chance(s, .12)) { Dynasty.fall(s, `at ${l.name}, by a thrown stone`); return 'You are doing well, until a stone comes from the back. Nobody afterwards will say who threw it, and several of them are crying.'; } l.tax = 'light'; up(l, 30, 40); return `It takes until dark. You promise light dues, and shake about sixty hands. ${l.name} moves the cart.`; } },
    { label: 'Lower their dues and pardon everyone', hint: 'Other villages will notice', go: s => { l.tax = 'light'; up(l, 25, 28); stat(s, 'standing', -4); return 'It is what they asked for, more or less. The lords round about think you weak.'; } },
    { label: 'Send in your men', hint: `A battle, and blood either way. ${War.about(s, Math.max(5, l.folk), .8)}`, go: s => { s.infamy = clamp(s.infamy + 12, 0, 100); War.battle(s, { foe: l.name, n: Math.max(5, l.folk), q: .8, style: 'fierce', then: ['rising', l.id], title: `The fight at ${l.name}` }); return 'Some of your men have cousins on the other side of the cart.'; } },
    { label: 'Let them go', hint: 'Lose the village', go: s => { s.estates = Math.max(0, s.estates - 1); l.loyal = -99; stat(s, 'loyalty', 3); return `${l.name} is no longer yours. It is surprising how little changes there, and how much here.`; } }]; }, 'dynasty');
  S.fights.rising = (s, r, id) => { const l = land(s, id); if (!l) return ''; if (r.win) { l.folk = Math.max(2, Math.round(l.folk * .75)); up(l, -15, 18); return `A quarter of the houses in ${l.name} have no smoke that night.`; } if (r.draw) { l.tax = 'light'; up(l, 10, 20); return 'In the morning both sides are ashamed. You settle it for light dues.'; } s.estates = Math.max(0, s.estates - 1); l.loyal = -99; return `They hold the lane, and your men run. ${l.name} swears itself to another lord before the week is out.`; };
  EV('bounds', 'The boundary stone', (s, l) => [`${l.name} says that the stone by the ford has moved forty paces in the night. The people on the other side say that stones do that.`], (s, l) => [
    { label: 'Walk the bounds with the oldest man alive', hint: 'Slow and fair', go: s => { up(l, 8, 8); return 'He is ninety, deaf and completely certain. The stone goes back.'; } },
    { label: `Find for ${l.name}`, hint: 'Your own people first', go: s => { up(l, 12, 10); stat(s, 'loyalty', -3); return 'They carry you home, which is alarming.'; } },
    { label: 'Fine both sides', hint: '+16 pence', go: s => { add(s, 'silver', 16); up(l, -8, -5); return 'Now they agree about something.'; } },
    { label: 'Leave the stone, and plant a hedge', hint: '6 pence', go: s => { add(s, 'silver', -6); up(l, 4, 6); return 'It will be there in a thousand years. You have no idea how true that is.'; } }]);
  EV('petition', 'A petition', (s, l) => [`Six people from ${l.name} are standing in the hall with their hats in their hands. They have clearly practised. They want ${l.works.well ? 'a year without dues, to mend their roofs' : 'a well'}.`], (s, l) => [
    { label: 'Grant it', hint: l.works.well ? `Costs you ${income(l)} pence` : '40 pence', no: G.missing(s, { silver: l.works.well ? income(l) : 40 }), go: s => { if (l.works.well) add(s, 'silver', -income(l)); else { add(s, 'silver', -40); l.works.well = 1; } up(l, 20, 14); return 'The one who was meant to speak forgets the speech of thanks, and just says thank you.'; } },
    { label: 'Offer half', hint: '20 pence', no: G.missing(s, { silver: 20 }), go: s => { add(s, 'silver', -20); up(l, 7, 4); return 'They look at each other. Half is more than they had expected.'; } },
    { label: 'Promise it for next year', hint: 'They will remember', go: s => { up(l, 2, -7); return '“Next year,” they repeat to each other on the way out, in your voice.'; } },
    { label: 'Tell them to work harder', hint: '', go: s => { up(l, -12, -14); return 'They put their hats back on before they have left the hall.'; } }]);
  EV('drought', 'Bad water', (s, l) => [`Children are sick in ${l.name}. ${l.works.well ? 'Somebody has let a dead sheep lie in the new well.' : 'They drink from the same pond as the cattle.'}`], (s, l) => [
    { label: 'Pay to put it right', hint: '30 pence', no: G.missing(s, { silver: 30 }), go: s => { add(s, 'silver', -30); l.works.well = 1; up(l, 10, 10); return 'Within a month the children are throwing things at each other again.'; } },
    { label: 'Cart water from the stream', hint: 'Work for your own people', go: s => { stat(s, 'loyalty', -4); up(l, 6, 9); return 'Two barrels a day, uphill. Nobody dies.'; } },
    { label: 'Send the priest', hint: '', go: s => { l.folk = Math.max(2, l.folk - 1); up(l, -5, -3); return 'He does what he can, which is to bury them kindly.'; } },
    { label: 'Burn the worst houses and build new ones', hint: '55 pence', no: G.missing(s, { silver: 55 }), go: s => { add(s, 'silver', -55); up(l, 14, 12); l.folk++; return 'It looks like a disaster in the morning and a village by the autumn.'; } }]);
  EV('preacher', 'A man on a barrel', (s, l) => [`A preacher in ${l.name} is telling people that lords are a human invention. He is drawing a crowd, and he is quite funny.`], (s, l) => [
    { label: 'Go and argue with him', hint: `Your wits are ${Dynasty.head(s).wits}`, go: s => { if (chance(s, .3 + Dynasty.head(s).wits * .06)) { up(l, 6, 14); return 'You win on points. He buys you a drink, and moves on to a village with a slower lord.'; } up(l, 8, -8); return 'He wins. It is the best afternoon that they have had in years.'; } },
    { label: 'Have him arrested', hint: 'Order, at a price', go: s => { up(l, -14, 3); stat(s, 'standing', 3); return 'He is still talking as they take him down the road.'; } },
    { label: 'Offer him a living in your church', hint: '15 pence a year is hard to preach against', no: G.missing(s, { silver: 15 }), go: s => { add(s, 'silver', -15); stat(s, 'piety', -3); up(l, 0, 7); return 'By Easter his sermons are about patience.'; } },
    { label: 'Let him talk', hint: 'It is only talk', go: s => { up(l, 5, chance(s, .5) ? -14 : 2); return 'He talks. They listen. You will find out later what they heard.'; } }]);
  EV('strangers', 'New hearths', (s, l) => [`Three families have come to ${l.name} with their goods on their backs. They say that their last lord was a beast. They would say that, of course.`], (s, l) => [
    { label: 'Give them land', hint: '+3 households', go: s => { l.folk += 3; up(l, -4, 2); return 'They have a roof up by Sunday, and an argument about chickens by Monday.'; } },
    { label: 'Settle them in a hamlet of their own', hint: `A new hamlet, for ${G.coin(70)}`, no: G.missing(s, { silver: 70 }), go: s => { add(s, 'silver', -70); s.estates++; const n = make(s, 5, 66, 70); s.log.push({ t: s.turn, text: `The hamlet of ${n.name} was founded by newcomers.`, big: 1 }); return `They stand in the empty clearing and cannot quite believe it. They name it ${n.name}.`; } },
    { label: 'Send them back', hint: 'Their lord will be grateful', go: s => { stat(s, 'standing', 5); up(l, -7, -6); return 'He sends a barrel of wine. The families do not look at you as they pass.'; } },
    { label: 'Take them, for a fee', hint: '+15 pence', go: s => { add(s, 'silver', 15); l.folk += 2; up(l, -2, -2); return 'It is all that they had. One family walks on.'; } }]);
  EV('reeve', 'A dishonest reeve', (s, l) => [`The accounts from ${l.name} are beautiful. They are the most beautiful accounts that you have ever seen, and your reeve there has a new horse.`], (s, l) => [
    { label: 'Dismiss him, and pay back what he took', hint: '20 pence', no: G.missing(s, { silver: 20 }), go: s => { add(s, 'silver', -20); up(l, 10, 16); return 'You read out the true sums from the church step. There is actual applause.'; } },
    { label: 'Take the horse, and keep him on', hint: '+25 pence', go: s => { add(s, 'silver', 25); up(l, -4, -6); return 'He is now the most careful thief in Warwickshire.'; } },
    { label: 'Let the village choose its own', hint: 'Unheard of', go: s => { up(l, 14, 12); stat(s, 'standing', -3); return 'They choose a widow called Marjory. The accounts are ugly, and correct.'; } },
    { label: 'Hang him', hint: 'He did steal', go: s => { up(l, 3, 6); s.infamy = clamp(s.infamy + 5, 0, 100); return 'He was not well liked. Even so, it is a long way to walk back afterwards.'; } }]);
  const has = l => [...Object.keys(WORKS).filter(k => count(l, k)).map(k => count(l, k) > 1 ? `${count(l, k)} × ${WORKS[k].name.toLowerCase()}` : WORKS[k].name.toLowerCase()), l.craft && `${Keep.CRAFT[l.craft].name.toLowerCase()}${l.shops > 1 ? ` × ${l.shops}` : ''}`, ...sites(l).map(x => `${siteName(x).toLowerCase()} (being built)`)].filter(Boolean);
  S.register('which', { name: 'Which one do you give up?', kind: 'dynasty', still: s => s.lands.length > s.estates && s.estates > 0,
    text: s => { const n = s.lands.length - s.estates; return [`You have ${s.lands.length} settlements, and ${n > 1 ? n : 'one'} of them must go. ${n > 1 ? 'You choose them one at a time.' : 'You choose which.'}`, 'You lose its people, its yearly dues, its fighting men and everything that is built there. The others stay as they are.']; },
    choices: (s, on) => byWorth(s).map(l => { const k = l.fee && s.ret.men.find(m => m.id === l.fee), h = has(l), m = Math.round(menOf(l)); return { label: `Give up ${l.name}`, hint: `${kindOf(l)}. ${say(l.folk, 'household')}, ${G.coin(income(l))} a year in dues, ${m} fighting ${m === 1 ? 'man' : 'men'}, happiness ${Math.round(l.happy)}, loyalty ${Math.round(l.loyal)}. ${h.length ? `Built there: ${h.join(', ')}` : 'Nothing is built there'}${k ? `. Sir ${k.name} holds it, and loses his land` : ''}`,
      go: s => { drop(s, l); const more = s.lands.length > s.estates; if (on && more) s.queue.unshift('which~on'); return `${l.name} is no longer yours.${on && !more && s.cross ? ` ${Crusade.onward(s)}` : ''}`.trim(); } }; }) });
  EV('licence', 'A castle without leave', s => [`Nobody builds a castle without the king’s leave, and nobody gave you leave. King ${Dynasty.king(s)}’s officer walks round it twice. “Well,” he says, “it is a very good one.”`], s => [
    { label: 'Pay for a licence now', hint: G.coin(400), no: G.missing(s, { silver: 400 }), go: s => { add(s, 'silver', -400); return 'It arrives with a great many seals on it, dated last year.'; } },
    { label: 'Pull it down to the old walls', hint: 'Safe, and bitter', go: s => { s.hall = 2; return 'It comes down faster than it went up. The stone makes excellent pigsties.'; } },
    { label: 'Offer the king its keys', hint: 'He may garrison it', go: s => { stat(s, 'standing', 6); s.infamy = Math.max(0, s.infamy - 5); return 'He is charmed. He keeps two knights and a very large dog in it.'; } },
    { label: 'Man the walls', hint: `Treason. ${Math.round(clamp((110 - Dynasty.men(s) - Dynasty.allies(s) - Keep.fx(s, 'def')) / 60, 0, 1) * 100)}% chance that you are hanged and the game ends. If not, standing +8`, go: s => { if (Dynasty.men(s) + Dynasty.allies(s) + Keep.fx(s, 'def') > 50 + rnd(s) * 60) { stat(s, 'standing', 8); return 'They camp outside until October, and then it rains. You are fined a hawk.'; } Dynasty.ruin(s, 'The castle that was not allowed', `It is a good castle, and it lasts eleven weeks. ${s.name} is hanged from the gate that everyone had admired, and ${s.manor} goes to the engineer who brought it down.`, 'on the gate of the castle'); return 'They have brought an engineer.'; } }], 'dynasty');
  const siteOk = l => l.sites === undefined || Array.isArray(l.sites) && l.sites.length <= 2 && l.sites.every(x => [x.left, x.t, x.paid].every(Number.isFinite) && (x.kind === 'people' ? x.id in WORKS : ['craft', 'copy'].includes(x.kind) && x.id in Keep.CRAFT));
  const valid = s => Array.isArray(s.lands) && s.lands.length <= 400 && Number.isInteger(s.hall) && s.hall >= 0 && s.hall < 4 && s.lands.every(l => siteOk(l) && typeof l.name === 'string' && Number.isFinite(l.folk) && Number.isFinite(l.happy) && Number.isFinite(l.loyal) && l.tax in TAX && Number.isInteger(l.id) && Object.entries(l.works).every(([k, n]) => k in WORKS && (n === true || Number.isFinite(+n) && +n >= 0 && +n < 60)) && (l.shops === undefined || Number.isInteger(l.shops) && l.shops > 0 && l.shops < 30));
  const households = s => s.serfs.length + s.lands.reduce((n, l) => n + l.folk, 0);
  const build = f => (...a) => G.as('Building and upgrades', () => f(...a));
  return { sites, siteOf, siteName, span, order, halt: (...a) => G.as('Building and upgrades', () => halt(...a)), growth, count, most, costOf, few, whyNot, season, ROOM, TAX, WORKS, HALLS, DEEDS, kindOf, land, moodWord, loyalWord, settle, income, men, menOf, yearly, foundPrice, found: build(found), works: build(works), deed, raise: build(raise), valid, households };
})();
if (typeof module !== 'undefined') { module.exports = Fief; globalThis.Fief = Fief; }
