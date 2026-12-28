// Petty Lord: turns the written history (history1.js to history6.js) into incidents, and brings each one up in its own season.
const Annals = (() => {
  const G = Game, S = Story, D = Dynasty, { add, stat, clamp, chance, pick, coin } = G, SEASON = { p: 0, u: 1, a: 2, w: 3 }, LIST = [], BY = {};
  const GOODS = { gr: 'grain', wo: 'wool', sh: 'sheep', ti: 'timber', sa: 'salt', ir: 'iron', ale: 'ale', ox: 'oxen', mt: 'meat' };
  const UNIT = { gr: n => `${n} bushels of grain`, wo: n => `${n} stone of wool`, sh: n => `${n} sheep`, ti: n => `${n} load${n > 1 ? 's' : ''} of timber`, sa: n => `${n} peck${n > 1 ? 's' : ''} of salt`, ir: n => `${n} bars of iron`, ale: n => `${n} barrel${n > 1 ? 's' : ''} of ale`, ox: n => n > 1 ? `${n} oxen` : 'an ox', mt: n => G.joints(n) };
  const sg = n => `${n < 0 ? '−' : '+'}${Math.abs(n)}`, FEEL = { st: n => `Standing ${sg(n)}`, lo: n => `Loyalty ${sg(n)}`, pi: n => `Piety ${sg(n)}`, hap: n => `Happiness ${sg(n)} in every hamlet`, fe: n => `One neighbour’s regard ${sg(n)}`, fn: n => `Every Norman lord’s regard ${sg(n)}`, fg: n => `Every English lord’s regard ${sg(n)}`, in: n => `Infamy ${sg(n)}`, arms: n => n > 0 ? `50% chance of Arms ${sg(n)}` : `Arms ${sg(n)}`, wits: n => `40% chance of wits ${sg(n)}`, es: n => `${Math.abs(n) === 1 ? 'A village' : `${Math.abs(n)} villages`} ${n > 0 ? 'gained' : 'lost'}` };
  function parse(t) {
    const out = []; t = (t || '').trim(); const f = t.match(/(fight|duel|joust)([\d.]+):(.+)$/); if (f) t = t.slice(0, f.index).trim();
    for (const w of t.split(/\s+/)) { const m = w.match(/^([a-z]+)([+-]?)(\d+)$/); if (!m) { if (w) throw Error('bad effect ' + w); continue; } const n = +m[3] * (m[2] === '-' ? -1 : 1); if (n) out.push([m[1], n]); }
    if (f) out.push([f[1], +f[2], f[3].trim()]); return out;
  }
  for (const block of HISTORY) for (const part of block.split(/\n(?=@)/)) {
    const [h, text, ...rest] = part.trim().split('\n'); if (!h) continue;
    const m = h.match(/^@(\d+) ([puaw]) ?([r! ]*)\| ([^;]+?)(?: ; (.+))?$/); if (!m) throw Error('bad header ' + h);
    const e = { id: `hx${m[1]}${m[2]}`, year: +m[1], q: SEASON[m[2]], royal: m[3].includes('r'), great: m[3].includes('!'), name: m[4], how: m[5] || 'in the troubles of that year', text };
    e.choices = rest.filter(Boolean).map(l => { const [label, fx, out, odds, fx2, out2] = l.replace(/^- /, '').split('|').map(x => x.trim()); if (!out) throw Error('bad choice ' + l); return { label, fx: parse(fx), out, odds: odds ? +odds : 100, fx2: parse(fx2), out2 }; });
    while (BY[e.id]) e.id += 'b'; BY[e.id] = e; LIST.push(e);
  }
  LIST.sort((a, b) => a.year - b.year || a.q - b.q);
  // Everything up to 1135 can fall within one lifetime, and all of it is told. After that only the long game goes on, and it hears every great event and about two thirds of the rest.
  let odd = 0; const TOLD = LIST.filter(e => e.year <= 1135 || e.great || odd++ % 3 < 2);

  // a relative who could be sent
  const relative = s => D.living(s).filter(p => p.id !== s.head && !p.away && D.adult(s, p) && D.age(s, p) < 55).sort((a, b) => (a.id === s.heir) - (b.id === s.heir))[0];
  // Sieges that you fight with your own hands: like the wall of Jerusalem, two captains and then their champion, but with only the incident's own rewards.
  // Each one belongs to the answer that begins with the words in `if`. tough: the champion's life
  const SIEGE = {
    hx1071a: { if: 'Bring your men', title: 'The causeway to Ely', hard: .72, tough: 25, look: 'fen', foe: 'the rebels of Ely', boss: 'Thurkil Redbeard, the champion of Ely', text: 'The planks are wet, and they move. At the other end there are men who were born here, and know how deep it is.', win: 'The way into Ely is open. The king walks over it afterwards with dry feet.', lose: 'The causeway goes down with half of the army on it. It is the monks who open the back door, in the end.' },
    hx1075a: { if: 'Bring your men', title: 'The siege of Norwich', hard: .78, tough: 26, look: 'castle', foe: 'the garrison of Norwich', boss: 'Wihenoc the Breton, the lady’s champion', text: 'The castle is new, and so is the mud. Most of the men on the wall are Bretons. The lady has come out to look at you, with a shawl round her.', win: 'You are standing in the gate when she asks for terms. She gives you a nod, as if you had come to supper.', lose: 'They throw you back into the ditch, twice. She holds out for three months, and leaves when she likes.' },
    hx1088p: { if: 'Bring your men', title: 'The wall of Rochester', hard: .85, tough: 30, look: 'castle', foe: 'Bishop Odo’s garrison', boss: 'Hamo de Tosny, the bishop’s champion', text: 'It is hot, and the flies have come out to meet you. The English go up the ladders first, because they have waited twenty-two years.', win: 'The English cheer when Odo comes out.', lose: 'You are carried back down the ladder. The flies finish the garrison without you.' },
    hx1093a: { if: 'Ride with Mowbray', title: 'The battle of Alnwick', hard: .88, tough: 30, look: 'moor', foe: 'the Scots at Alnwick', boss: 'Gilpatrick of Atholl, the champion of the Scots', call: 'You ride north through wet bracken. Mowbray looks your men over, says nothing, and points to a wood.', left: 'Mowbray watches you go. He says nothing, to a great many people.', text: 'They are on their way home, loaded with other people’s pots. Mowbray waits until half of them are across the river. Then he lifts one finger.', win: 'King Malcolm is dead in the grass, and his son is dying beside him. The man who killed him was godfather to his child. You are not sure what you have won.', lose: 'They break through you and get to the ford. It is other people who kill the king, a little further on.' },
    hx1095u: { if: 'Bring your men', title: 'The gate of Bamburgh', hard: .92, tough: 32, look: 'castle', foe: 'Mowbray’s garrison', boss: 'Morel, the earl’s nephew and steward', text: 'The rock is black, and the wind comes straight from Norway. Morel is on the gate. He is the man who killed the King of Scots.', win: 'You have the gate for as long as it takes to say a prayer, and the king sees it. By winter Morel has changed sides, and told him every name.', lose: 'You come down off the rock on your back. The king goes off to fight in Wales, and leaves the Bad Neighbour to do its work.' },
    hx1102u: { if: 'Bring your men', title: 'The siege of Bridgnorth', hard: .95, tough: 35, look: 'castle', foe: 'Bellême’s garrison', boss: 'Roger fitz Corbet, the captain of Bridgnorth', text: 'The castle stands on a red cliff over the river. They have very good crossbows, and you can hear them being wound.', win: 'The gate is opened from the inside. Bellême rides past you into exile, and looks at your face as if he means to remember it.', lose: 'They have very good crossbows. The garrison comes out in three weeks, but not because of you.' },
    hx1106a: { if: 'Go', title: 'The castle at Tinchebray', hard: 1, tough: 35, look: 'castle', foe: 'the men of Duke Robert', boss: 'Gervase de Mortain, the duke’s champion', text: 'The duke has come to save the castle, and has put his army between it and you. King Henry gets down from his horse, so everyone else has to.', win: 'Duke Robert is taken, and will not see the sky as a free man again. You have a Norman saddle.', lose: 'You win, or at least your side does.' },
    hx1136u: { if: 'Press him', title: 'The storming of Exeter', hard: 1, tough: 35, look: 'castle', foe: 'the garrison of Exeter', boss: 'Reynold Crocker, the baron’s champion', text: 'You go up a ladder. It is higher than it looks from below.', win: 'You find the wells. They are as dry as everybody said.', lose: 'You come down the ladder faster than you went up. The king goes back to waiting.' },
    hx1138u: { if: 'Ride north', title: 'The battle of the Standard', hard: 1, tough: 35, look: 'moor', foe: 'the Scots at Northallerton', boss: 'Ulgric of Galloway, the first man in the charge', call: 'You stand where the archbishop’s man puts you, in front of the cart.', left: 'You go home past the archbishop’s litter. He lifts the curtain to see who it is.', text: 'The men of Galloway have asked to go first. They have no armour on. They are shouting “Alban!”, and they are quick.', win: 'The Scots lose their king’s banner, and then their king, for three days. The saints go home on their cart.', lose: 'The cart holds without you. The arrows do most of it.' },
    hx1140w: { if: 'You were beside him', title: 'The battle of Lincoln', hard: 1.1, tough: 40, look: 'moor', foe: 'the Earl of Gloucester’s men', boss: 'William de Cahagnes, who means to take the king', call: 'The king gets down from his horse, and so do you. Six of his earls get back on theirs, and leave.', left: 'You leave with the earls. There is quite a crowd of them.', text: 'It is Candlemas, and very cold. The candle broke in the king’s hand at mass this morning, and everybody saw it.', win: 'They take the king all the same, but not from your side of him. Even his enemies ask your name.', lose: 'Somebody hits the king with a rock. You did not see it. You were already lying down.' },
    hx1224u: { if: 'Take the outer court', title: 'The outer court at Bedford', hard: 1, tough: 35, look: 'castle', foe: 'Falkes’s garrison', boss: 'William de Bréauté, the captain of Bedford', text: 'The men of Dunstable have a private quarrel with this castle, and they go in first.', win: 'You get in by the barn. There is still bacon hanging in it.', lose: 'The men of Dunstable take it without you, and mention it often.' },
    hx1266u: { if: 'Join the siege', title: 'The walls of Kenilworth', hard: 1.05, tough: 40, look: 'castle', foe: 'the rebels in Kenilworth', boss: 'Osbert Giffard, the rebels’ champion', text: 'The two sides’ stones meet in the air. The Archbishop curses them from the bank, and a surgeon dresses up as an archbishop on the wall and curses him back.', win: 'You hold a piece of the wall for long enough to matter. By Christmas they are ready to talk.', lose: 'The lake is deeper than it looked. They hold out until Christmas.' },
    hx1296p: { if: 'March with him', title: 'The ditch at Berwick', hard: 1, tough: 35, look: 'castle', foe: 'the garrison of Berwick', boss: 'Gilbert Rule, the champion of Berwick', text: 'The ditch is so low that the king has jumped it on his horse. Now everybody else has to.', win: 'There was a mill at Berwick that turned on blood, people say. You do not tell them that they are wrong.', lose: 'The town falls while you are lying in the ditch.' },
  };
  const siegeOf = (e, c) => { const g = SIEGE[e.id]; return g && c.label.startsWith(g.if) ? g : null; }, LOST = [['st', 3], ['me', -1]], LEFT = [['st', -5]];
  const ready = s => Math.min(10, s.ret.men.filter(m => !m.hurt).length), spoils = c => c.fx.filter(x => x[0] !== 'die'), beaten = c => c.odds < 100 && c.fx2.length ? c.fx2 : LOST;
  function siegeHint(s, c, g) { const say = fx => hint({ fx, fx2: [], odds: 100 }), low = t => t.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase()); return `A siege that you fight yourself. Two captains, then ${g.boss}, with ${10 * g.tough} life. The line starts at ${10 * (45 + ready(s))} of 1000: 450, and 10 for each fit soldier up to 10. Win: ${low(say(spoils(c)))}. Lose: ${low(say(beaten(c))).replace(/\. You lose/, ', and you lose')}. If you go down, a ${Math.round(Press.fatal(s) * 100)}% chance that you are killed`; }
  function storm(s, e, g) { Press.open(s, { title: g.title, text: g.text, hard: g.hard, look: g.look, foe: g.foe, chiefs: 2, boss: g.boss, tough: g.tough, bonus: ready(s) - 5, then: ['siege', e.id] }); return g.call || 'You bring your men. The king’s marshal looks them over, and points to the place where he wants you.'; }
  S.fights.siege = (s, r, id) => {
    const e = BY[id], g = SIEGE[id], c = e?.choices.find(c => siegeOf(e, c)); if (!c) return ''; if (r.slain) return '';
    return (r.win ? g.win : r.left ? g.left || 'The king has noticed where you were standing.' : g.lose) + apply(s, e, r.win ? spoils(c) : r.left ? LEFT : beaten(c), null);
  };
  function hint(c) {
    const cost = [], gain = [], risk = [];
    for (const [k, n] of c.fx) {
      if (k === 'p') n < 0 ? cost.push(coin(-n)) : gain.push('+' + coin(n)); else if (GOODS[k]) n < 0 ? cost.push(UNIT[k](-n)) : gain.push('+' + UNIT[k](n));
      else if (k === 'die') risk.push(`${n}% chance that you are killed`); else if (k === 'kin') risk.push(`${n}% chance that they do not come home`);
      else if (k === 'me') n > 0 ? gain.push(n === 1 ? 'A new soldier' : `${n} new soldiers`) : risk.push(`You lose ${-n === 1 ? 'a soldier' : `${-n} soldiers`}`); else if (k === 'kinwits') gain.push(`Their wits ${sg(n)}`); else if (k === 'fight') risk.push('A battle'); else if (k === 'duel') risk.push(`A duel. Skill ${n}`); else if (k === 'joust') risk.push(`A joust. Skill ${n}`);
      else if (FEEL[k]) (n > 0 && k !== 'in' ? gain : risk).push(FEEL[k](n));
    }
    const one = a => a.map((x, i) => i ? /^Arms/.test(x) ? x : x[0].toLowerCase() + x.slice(1) : x).join(', '), out = []; if (cost.length) out.push('Costs ' + cost.join(' and ')); if (gain.length) out.push(one(gain)); if (risk.length) out.push(one(risk));
    if (c.odds < 100) { const lose = c.fx2.find(x => x[0] === 'p' && x[1] < 0); out.push(`${c.odds}% chance to go well${lose ? `, or it costs ${coin(-lose[1])}` : ''}`); }
    return out.join('. ') || 'Nothing gained, and nothing lost';
  }
  const barred = (s, c) => { const need = {}; for (const [k, n] of c.fx) if (n < 0) { const g = k === 'p' ? 'silver' : k === 'gr' ? 'food' : GOODS[k]; if (g) need[g] = -n; } const no = G.missing(s, need); if (no) return no; return null; };
  function apply(s, e, fx, kin) { // returns anything that must be added to the story
    let more = ''; const me = D.head(s);
    for (const [k, n, who] of fx) {
      if (k === 'p') add(s, 'silver', n);
      else if (k === 'gr') { if (n > 0) add(s, 'barley', n); else Crops.eat(s, -n); }
      else if (GOODS[k]) add(s, GOODS[k], n);
      else if (k === 'st') stat(s, 'standing', n); else if (k === 'lo') stat(s, 'loyalty', n); else if (k === 'pi') stat(s, 'piety', n);
      else if (k === 'in') s.infamy = clamp(s.infamy + n, 0, 100); else if (k === 'es') s.estates = Math.max(0, s.estates + n);
      else if (k === 'arms') { if (n < 0 || chance(s, .5)) { me.arms = clamp(me.arms + n, 0, 10); s.arms = me.arms; } } else if (k === 'wits') { if (chance(s, .4)) me.wits = clamp(me.wits + n, 0, 10); }
      else if (k === 'hap') for (const l of s.lands) l.happy = clamp(l.happy + n, 0, 100);
      else if (k === 'fe') D.addRel(s, pick(s, s.houses), n); else if (k === 'fn' || k === 'fg') { for (const h of s.houses) if ((h.side === 'norman') === (k === 'fn')) D.addRel(s, h, n); }
      else if (k === 'me') { for (let i = 0; i < Math.abs(n); i++) if (n > 0) { if (s.ret.men.length < War.cap(s)) more += ` ${War.join(s, pick(s, ['spear', 'archer', 'maa']), { skill: 3 + Math.floor(G.rnd(s) * 4) }).name} joins your men.`; } else if (s.ret.men.length) { const m = pick(s, s.ret.men); War.gone(s, m); more += ` You have lost ${m.name}.`; } }
      else if (k === 'kinwits') { if (kin) kin.wits = clamp(kin.wits + n, 0, 10); }
      else if (k === 'kin') { if (kin) { if (chance(s, n / 100)) { D.die(s, kin, e.how); more += ` But ${kin.name} is not with them. ${kin.name} died there.`; Legacy.note(s, kin, /crusade|cross/.test(e.name) ? 'crusade' : 'battle', 'lose', e.name, { dead: 1 }); } else { Legacy.note(s, kin, /crusade|cross/.test(e.name) ? 'crusade' : 'battle', 'win', e.name); kin.arms = clamp(kin.arms + 1, 0, 10); kin.ambition = clamp(kin.ambition + 3, 0, 100); } } }
      else if (k === 'die') { if (chance(s, n / 100)) { D.die(s, me, e.how); s.queue = s.queue.filter(q => /^h(ist|x)/.test(q)); s.queue.unshift('heirs'); more += ' And that is the last thing that you ever see.'; } }
      else if (k === 'fight') War.battle(s, { foe: who, n: Math.max(6, Math.round(D.men(s) * n)), q: 1, then: ['history'], title: e.name }); else if (k === 'duel') War.duel(s, { foe: { name: who, arms: n }, then: ['history'], place: 'the lists' }); else if (k === 'joust') Joust.open(s, { foe: { name: who, arms: n }, then: ['history'], place: 'the lists' });
    }
    return more;
  }
  S.fights.history = (s, r) => { if (r.win) { stat(s, 'standing', 7); stat(s, 'loyalty', 3); add(s, 'silver', 50); return `People talk about it for years. You are ${coin(50)} the richer, as well.${chance(s, .5) ? ` You also bring something home. ${Gear.say(Gear.find(s, `Won in ${G.year(s)}`))}` : ''}`; } stat(s, 'standing', r.draw ? 2 : -3); return r.draw ? 'Both sides say that they won.' : 'It is not a story that you tell afterwards.'; };
  for (const e of LIST) {
    const fill = (s, t, k) => t.replace(/\{kin\}/g, k ? k.name : 'somebody');
    S.register(e.id, { name: e.name, kind: 'history', still: s => !(e.royal && s.crown), text: s => [e.text], choices: s => { const k = relative(s), list = e.choices.filter(c => k || !/\{kin\}/.test(c.label)).map(c => ({ label: fill(s, c.label, k), hint: siegeOf(e, c) ? siegeHint(s, c, siegeOf(e, c)) : hint(c), no: barred(s, c), go: s => { if (siegeOf(e, c)) return storm(s, e, siegeOf(e, c)); const kin = k && D.kin(s, k.id), good = c.odds >= 100 || chance(s, c.odds / 100); const more = apply(s, e, good ? c.fx : [...c.fx.filter(x => x[1] < 0 && (x[0] === 'p' || GOODS[x[0]])), ...c.fx2], /\{kin\}/.test(c.label) ? kin : null); return fill(s, good ? c.out : c.out2, k) + more; } })); if (typeof Third !== 'undefined') list.unshift(...Third.offer(s, e.id)); if (list.every(c => c.no)) list.push({ label: 'Let it go by', hint: 'You can afford nothing else', no: null, go: () => 'You stand at the gate and watch it go by. There are years like that.' }); return list; } });
  }

  // called as each season opens
  function begin(s) {
    if (typeof Third !== 'undefined') Third.call(s); if (typeof Cathedral !== 'undefined') Cathedral.call(s); if (typeof Revolt !== 'undefined') Revolt.call(s);
    const y = G.year(s), q = G.season(s), due = TOLD.filter(e => e.year === y && e.q === q && !(e.royal && s.crown) && !s.queue.includes(e.id) && !(typeof Third !== 'undefined' && Third.undone(s, e.id))); if (!due.length || s.over || s.queue.some(x => /^roses/.test(x))) return;
    s.queue = s.queue.filter(x => S.get(x, s)?.kind !== 'small'); s.queue.push(...due.map(e => e.id));
  }
  // events whose dates were corrected on 2026-12-27: a save that was waiting with one of them, or fighting in it, goes on under the new date
  const MOVED = {hx1070w: 'hx1069w', hx1079w: 'hx1078w', hx1084w: 'hx1083w', hx1096w: 'hx1095w', hx1121w: 'hx1120wb', hx1125w: 'hx1124wb', hx1127w: 'hx1126w', hx1141w: 'hx1140w', hx1166w: 'hx1165w', hx1205w: 'hx1204w', hx1225w: 'hx1224w', hx1227w: 'hx1226w', hx1236w: 'hx1235w', hx1238w: 'hx1237w', hx1308w: 'hx1307w', hx1327w: 'hx1326w', hx1332w: 'hx1331w', hx1344w: 'hx1343w', hx1355w: 'hx1354w', hx1362w: 'hx1361w', hx1401w: 'hx1400w', hx1414w: 'hx1413w', hx1419w: 'hx1418w', hx1426w: 'hx1425w', hx1430w: 'hx1429w', hx1437w: 'hx1436w', hx1445w: 'hx1444w', hx1447w: 'hx1446w', hx1452w: 'hx1452p', hx1402p: 'hx1402a', hx1441u: 'hx1441a', hx1444p: 'hx1445p', hx1118p: 'hx1119p', hx1138a: 'hx1138u', hx1147u: 'hx1147a'};
  function redate(s) { s.queue = s.queue.filter(id => id !== 'hist1381').map(id => MOVED[id] || id); // the revolt of 1381 is a run of incidents now (revolt.js), and begins in the summer
    const t = s.fight?.then; if (t?.[0] === 'siege') t[1] = MOVED[t[1]] || t[1]; }
  const isGreat = id => !!BY[id]?.great || /^r[vk]_/.test(id); // the lord answers these in person
  // the choice that a careful steward would make for you
  function safe(id, cs) { const e = BY[id]; if (!e) return cs.findIndex(c => !c.no); const score = c => { const w = e.choices.find(x => c.label === x.label) || { fx: [['kin', 9]], odds: 100 }; return (w.odds < 100 ? 30 : 0) + w.fx.reduce((a, [k, n]) => a + (['die', 'kin', 'fight', 'duel', 'joust'].includes(k) ? 100 : k === 'p' && n < 0 ? -n / 6 : k === 'in' ? n * 3 : ['lo', 'st', 'pi'].includes(k) ? -n : k === 'gr' && n < 0 ? -n / 3 : 0), 0); }; let b = -1, v = 1e9; cs.forEach((c, i) => { if (!c.no && score(c) < v) { v = score(c); b = i; } }); return b; }
  return { LIST, begin, isGreat, safe, redate, name: id => `${BY[id].year}, ${BY[id].name}` };
})();
if (typeof module !== 'undefined') { module.exports = Annals; globalThis.Annals = Annals; }
