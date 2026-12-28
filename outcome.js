// Petty Lord: what really happened. After an answer, the result page lists every change that the numbers of G.snap do not cover, and says of each stated chance whether it came true.
// look(s) is a small photograph of the game, kept inside G.snap(s) as $. lines(a, b) compares two of them. Rolls are written down by G.chance and G.lot while somebody listens, and odds() finds the ones that the hint names
const Outcome = (() => {
  const FEW = 4, sg = n => (n > 0 ? '+' : '−') + Math.abs(n), one = n => Math.round(n * 10) / 10, cap = t => t.replace(/^\p{L}/u, x => x.toUpperCase()), and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
  const table = (list, f) => { const o = {}; for (const x of list || []) if (x) o[x.id ?? x.pid] = f(x); return o; };
  function look(s) {
    const h = Dynasty.head(s), c = s.cross; return { t: s.turn, head: s.head, me: [h.name, one(h.wits), Math.round((1 - (h.wnd || 0)) * 100)], acts: s.actions, days: Game.swing(s), favour: Math.round(s.favour || 0),
      cross: c ? [c.men, c.food, c.spirit, c.fame, c.wins] : null, things: table(s.vault, x => x.name), kin: table(s.kin, p => [p.name, p.dead ? 1 : 0, Math.round(p.love), p.spouse?.name || '', p.away ? 1 : 0]),
      men: table(s.ret?.men, m => [m.name, Math.round(m.loyal), m.hurt || 0, one(m.skill)]), lands: table(s.lands, l => [l.name, l.folk, Math.round(l.happy), Math.round(l.loyal)]), houses: table(s.houses, x => [`the ${x.name} family`, Math.round(x.rel), x.feud ? 1 : 0]),
      serfs: table(s.serfs, f => [f.name, Math.round(f.health), Math.round(f.mood)]), held: table(s.captives, x => x.name), built: Object.keys(s.built || {}).filter(k => s.built[k]), knows: (s.secrets || []).length };
  }
  // the same number changed for several people: one line for each amount. All of them by the same amount: they are not named
  function numbers(a, b, i, word, all) {
    const by = new Map(), both = Object.keys(a).filter(k => b[k]); for (const k of both) { const n = one(b[k][i] - a[k][i]); if (n) (by.get(n) || by.set(n, []).get(n)).push(a[k][0]); }
    return [...by].map(([n, who]) => who.length > 1 && who.length === both.length ? `${all}: ${word} ${sg(n)}` : `${cap(who.length > FEW ? `${who.slice(0, FEW).join(', ')} and ${who.length - FEW} more` : and(who))}: ${word} ${sg(n)}`);
  }
  const came = (a, b) => Object.keys(b).filter(k => !(k in a)).map(k => b[k]), gone = (a, b) => came(b, a), names = l => and(l.map(x => Array.isArray(x) ? x[0] : x));
  function lines(a, b) {
    if (!a || !b) return []; const L = [], say = (n, word) => { if (n) L.push(`${word} ${sg(n)}`); }, same = a.head === b.head, late = a.t !== b.t, away = !!b.cross;
    if (a.cross && b.cross) ['Followers', 'Supplies', 'Spirit', 'Renown', 'Great battles won'].forEach((w, i) => say(b.cross[i] - a.cross[i], w));
    if (same) { say(one(b.me[1] - a.me[1]), 'Wits'); const n = b.me[2] - a.me[2]; if (n && !b.kin[b.head]?.[1]) L.push(n < 0 ? `You are wounded: ${b.me[2]}% of your life is left` : `Your wound heals: you have ${b.me[2]}% of your life`); }
    const lost = gone(a.things, b.things); if (lost.length) L.push(`Lost: ${names(lost)}`);
    const dead = Object.keys(b.kin).filter(k => b.kin[k][1] && a.kin[k] && !a.kin[k][1] && (!away || +k === b.head)); if (dead.length) L.push(`Dead: ${names(dead.map(k => b.kin[k]))}`);
    if (away) return L; // on a crusade, only a letter tells you how home is
    if (!late) { say(b.acts - a.acts, 'Actions this season'); say(Math.round(b.days - a.days), 'Man-days this season'); }
    say(b.favour - a.favour, 'Royal favour'); say(b.knows - a.knows, 'Secrets that you know');
    const born = came(a.kin, b.kin); if (born.length) L.push(`New in the family: ${names(born)}`);
    for (const k in b.kin) { const p = a.kin[k], q = b.kin[k]; if (!p || q[1]) continue; if (p[3] !== q[3]) L.push(q[3] ? `${q[0]} is married to ${q[3]}` : `${q[0]} is no longer married`); if (p[4] !== q[4]) L.push(q[4] ? `${q[0]} is away from home` : `${q[0]} is home again`); }
    const joined = came(a.men, b.men), left = gone(a.men, b.men); if (joined.length) L.push(`Joined your army: ${names(joined)}`); if (left.length) L.push(`Lost from your army: ${names(left)}`);
    for (const k in b.men) if (a.men[k] && b.men[k][2] > a.men[k][2]) L.push(`${b.men[k][0]} is wounded for ${b.men[k][2]} season${b.men[k][2] > 1 ? 's' : ''}`);
    const taken = came(a.held, b.held), freed = gone(a.held, b.held); if (taken.length) L.push(`Your prisoner now: ${names(taken)}`); if (freed.length) L.push(`No longer your prisoner: ${names(freed)}`);
    const up = b.built.filter(k => !a.built.includes(k)), down = a.built.filter(k => !b.built.includes(k)), N = k => Game.BUILDINGS[k]?.name || k; if (up.length) L.push(`Built: ${and(up.map(N))}`); if (down.length) L.push(`Destroyed: ${and(down.map(N))}`);
    for (const k in b.houses) if (a.houses[k] && a.houses[k][2] !== b.houses[k][2]) L.push(b.houses[k][2] ? `You are now at feud with ${b.houses[k][0]}` : `Your feud with ${b.houses[k][0]} is over`);
    if (late) return L; // seasons went by, and every one of these moves by itself
    L.push(...numbers(a.kin, b.kin, 2, 'love for you', 'The whole family'), ...numbers(a.men, b.men, 1, 'loyalty', 'All your soldiers'), ...numbers(a.men, b.men, 3, 'skill', 'All your soldiers'), ...numbers(a.houses, b.houses, 1, 'regard for you', 'Every great family'));
    L.push(...numbers(a.lands, b.lands, 1, 'households', 'Every settlement'), ...numbers(a.lands, b.lands, 2, 'happiness', 'Every settlement'), ...numbers(a.lands, b.lands, 3, 'loyalty', 'Every settlement'), ...numbers(a.serfs, b.serfs, 1, 'health', 'All your villagers'), ...numbers(a.serfs, b.serfs, 2, 'feeling towards you', 'All your villagers'));
    return L;
  }
  // rolls: [chance, came true]. Each chance in the hint is matched with the first roll of the same size, or with one for the opposite. A chance that nobody rolled for is left out: better no word than a wrong one
  function odds(hint, rolls) {
    const left = rolls.slice(), out = [], take = p => { let i = left.findIndex(r => Math.abs(r[0] * 100 - p) < .51); if (i >= 0) return left.splice(i, 1)[0][1]; i = left.findIndex(r => Math.abs(100 - r[0] * 100 - p) < .51); return i >= 0 ? !left.splice(i, 1)[0][1] : null; };
    for (const m of String(hint || '').matchAll(/(\d+(?:\.\d+)?)(% chance\b| in 100\b|% likely\b|%(?= of (?:a|an|one|wits|Arms|standing|loyalty|piety|infamy)\b)):?([^.;]*(?:\.\d[^.;]*)*)/g)) { const grows = /^,? and \d+% more\b.*?, of ((?:[^.;]|\.\d)*)/.exec(m[3]); if (grows) { const r = left.shift(); if (r) out.push([`${Math.round(r[0] * 100)}% chance of ${grows[1]}`, r[1]]); continue; } // it rises with something: the page gives the chance that you really had
      const ok = take(+m[1]); if (ok !== null) out.push([m[1] + (m[2] === ' in 100' ? ' in 100 chance' : m[2] === '%' ? '% chance' : m[2]) + m[3].replace(/^( of (?:wits|arms) \+\d),(?! or \+).*/i, '$1').replace(/,?(?: (?:and|or))? (?:an? )?\d+(?:\.\d+)?% (?:of|chance|that|to)\b.*$/, '').replace(/[\s,:]+$/, ''), ok]); }
    return out;
  }
  return { look, lines, odds };
})();
if (typeof module !== 'undefined') module.exports = global.Outcome = Outcome;
