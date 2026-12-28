// Petty Lord: family trees for everybody. Your kin, your serfs and the rival houses have real families that marry, bear children and die.
// For everyone else the family is worked out from their name, so it is always the same and takes no room in a save. Nothing here changes the game.
const Tree = (() => {
  const G = Game, NAMES = {
    english: { m: ['Aldred', 'Alwin', 'Beorn', 'Cuthbert', 'Dunstan', 'Eadric', 'Edmund', 'Edwy', 'Elfric', 'Godwin', 'Harding', 'Leofwin', 'Ordric', 'Osgar', 'Oswald', 'Saewin', 'Siward', 'Swithin', 'Thurstan', 'Ulf', 'Wiglaf', 'Wulfstan'], f: ['Aldgyth', 'Aelswith', 'Bebbe', 'Cwen', 'Eadburh', 'Ebba', 'Edith', 'Estrild', 'Goda', 'Godiva', 'Golda', 'Hild', 'Leofrun', 'Merewen', 'Mildred', 'Osyth', 'Saegifu', 'Tate', 'Wulfrun', 'Wynn'] },
    norman: { m: ['Alan', 'Baldwin', 'Bernard', 'Drogo', 'Eudo', 'Fulk', 'Geoffrey', 'Gerard', 'Guy', 'Hamo', 'Hugh', 'Ivo', 'Miles', 'Odo', 'Ralph', 'Ranulf', 'Reynold', 'Richard', 'Roger', 'Serlo', 'Turold', 'Walter'], f: ['Adela', 'Agnes', 'Alice', 'Avice', 'Beatrice', 'Cecily', 'Constance', 'Emma', 'Ermengard', 'Felicia', 'Hawise', 'Isabel', 'Judith', 'Mabel', 'Matilda', 'Maud', 'Muriel', 'Petronilla', 'Rohese', 'Sibyl'] },
    irish: { m: ['Brian', 'Cormac', 'Donal', 'Fergal', 'Murchad', 'Niall', 'Conor', 'Tadg'], f: ['Aine', 'Brigid', 'Derbail', 'Gormla', 'Mor', 'Sadb', 'Una', 'Orla'] },
  };
  const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const int = (t, a, b) => a + Math.floor(hash(t) * (b - a + 1)), nameOf = (t, side, x, not = []) => { const L = (NAMES[side] || NAMES.english)[x].filter(n => !not.includes(n)); return L[Math.floor(hash(t) * L.length)]; };
  const node = (n, x, b, d = 0, o = {}) => ({ n, x, b, d, sp: [], kids: [], ...o }), lives = (t, b) => b + (hash(t + 'die') < .16 ? int(t + 'c', 0, 5) : int(t + 'a', 34, 76));

  // everyone who came after somebody, up to this year
  function below(p, seed, side, y, deep = 3) {
    if (!deep || p.sp.length || p.kids.length) return p; const at = p.b + int(seed + 'wed', 19, 27); if (at > y || p.d && p.d < at || hash(seed + 'single') < .12) return p;
    const x = p.x === 'f' ? 'm' : 'f', b = p.b + int(seed + 'gap', -3, 4), w = { n: nameOf(seed + 'sp', side, x), x, b, d: Math.max(at + 1, b + int(seed + 'spd', 34, 76)) }; p.sp.push(w);
    const mum = p.x === 'f' ? p : w, end = Math.min(y, mum.b + 42, p.d || y, w.d), used = []; let t = at + 1, i = 0; while (t <= end && i < 6) { const s2 = `${seed}/${i}`, kx = hash(s2 + 'x') < .5 ? 'f' : 'm', n = nameOf(s2, side, kx, used); used.push(n); p.kids.push(below(node(n, kx, t, lives(s2, t)), s2, side, y, deep - 1)); t += int(s2 + 'next', 2, 6); i++; }
    return p;
  }
  // parents, brothers, sisters and grandparents for a group of brothers and sisters. dad may be somebody who is already known
  function above(sibs, seed, side, y, dad, more = true) {
    const first = Math.min(...sibs.map(k => k.b)), f = dad || node(nameOf(seed + 'pa', side, 'm', sibs.map(k => k.n)), 'm', first - int(seed + 'pag', 22, 32)); if (!dad) f.d = Math.max(first + 1, f.b + int(seed + 'pad', 44, 78));
    if (!f.sp.length) { const b = first - int(seed + 'mag', 18, 27); f.sp.push({ n: nameOf(seed + 'ma', side, 'f', sibs.map(k => k.n)), x: 'f', b, d: Math.max(first + 1, b + int(seed + 'mad', 40, 78)), from: `daughter of ${nameOf(seed + 'mpa', side, 'm')} and ${nameOf(seed + 'mma', side, 'f')}` }); }
    const n = more ? int(seed + 'sibs', 0, 3) : 0, used = [...sibs.map(k => k.n), f.n]; for (let i = 0; i < n; i++) { const s2 = `${seed}s${i}`, b = first + (hash(s2 + 'w') < .4 ? -int(s2, 1, 4) : int(s2, 1, 9)); if (b > y || b < f.sp[0].b + 15) continue; const x = hash(s2 + 'x') < .5 ? 'f' : 'm', nm = nameOf(s2, side, x, used); used.push(nm); f.kids.push(node(nm, x, b, lives(s2, b))); }
    f.kids.push(...sibs); f.kids.sort((a, b) => a.b - b.b); const g = node(nameOf(seed + 'gpa', side, 'm', [f.n]), 'm', f.b - int(seed + 'gg', 22, 33)); g.d = Math.max(f.b + 1, g.b + int(seed + 'gd', 42, 76)); const gb = f.b - int(seed + 'gmg', 18, 27); g.sp.push({ n: nameOf(seed + 'gma', side, 'f'), x: 'f', b: gb, d: Math.max(f.b + 1, gb + int(seed + 'gmd', 40, 76)) }); g.kids.push(f); return g;
  }

  // last names for a whole tree. Whoever has one keeps it. Up to 1230 it belongs to one person, and afterwards the children take their father's
  const LATE = 1230;
  function surnames(top, side, seed, fam = '') {
    const not = new Set(), all = [], each = (p, f) => { f(p); p.kids.forEach(k => each(k, f)); }; each(top, p => { for (const q of [p, ...p.sp]) if (q.last) not.add(q.last); all.push(p); });
    const has = all.find(p => p.last && p.b >= LATE), kept = fam || has?.last || (all.some(p => p.b >= LATE) ? Names.pick(seed, { born: LATE, sex: 'm', side, seed }, not) : '');
    const one = (q, x, o) => { if (!q.last && !/\s/.test(q.n)) { q.last = Names.pick(q.n, { sex: x, born: q.b, side, seed, ...o }, not); not.add(q.last); } };
    (function name(p, dad, line) {
      if (!p.last && !/\s/.test(p.n)) if (fam) p.last = fam; else if (p.b >= LATE) p.last = line; else one(p, p.x, dad && hash(seed + p.n + p.b) < .5 ? { of: dad } : {});
      for (const w of p.sp) one(w, w.x, w.b >= LATE && w.x === 'f' ? { wed: p } : {}); const w = p.sp[0], pa = p.x === 'f' && w ? w : p; for (const k of p.kids) name(k, pa, pa.last && pa.b >= LATE ? pa.last : kept);
    })(top, null, kept); return top;
  }

  // ---- where each family comes from ----
  function mine(s) {
    const L = s.kin, by = Object.fromEntries(L.map(p => [p.id, node(p.name, p.sex, p.born, p.dead, { me: p.id === s.head, id: p.id, crown: s.crown && p.id === s.head, tag: p.id === s.head ? 'You' : p.id === s.heir ? 'Your heir' : p.away || '', sp: [...(p.late || []), ...(p.spouse ? [p.spouse] : [])].map(w => ({ n: w.name, x: p.sex === 'f' ? 'm' : 'f', b: w.born, d: w.dead || 0 })) })])), tops = [];
    for (const p of L) { const q = by[p.dad] || by[p.mum]; if (q) q.kids.push(by[p.id]); else tops.push(by[p.id]); } for (const k in by) by[k].kids.sort((a, b) => a.b - b.b);
    const t = tops.find(function has(p) { return p.me || p.kids.some(has); }) || tops[0]; return surnames(above([t], 'me' + s.origin + s.manor, s.origin, G.year(s), null, false), s.origin, 'me' + s.manor, `of ${s.manor}`);
  }
  const plain = (p, o = {}) => node(p.n, p.x, p.b, p.d, { last: p.last, sp: p.sp ? [{ ...p.sp, x: p.x === 'f' ? 'm' : 'f' }] : [], ...o });
  function serf(s, f) {
    Folk.home(s, f); const y = G.year(s), me = node(f.name, f.sex, f.born, 0, { last: f.last, me: true, tag: f.kind === 'villein' ? 'Villein' : 'Cottager', sp: f.sp ? [{ ...f.sp, x: f.sex === 'f' ? 'm' : 'f' }] : [] }), child = k => node(k.n, k.x, k.b, k.d, { last: k.last, tag: k.to ? `Lives at ${k.to}` : '' }); me.kids = f.kids.map(child); let top = me;
    for (const p of f.line.slice().reverse()) { const q = plain(p), of = p.of && s.serfs.find(x => x.id === p.of && x.name === p.n); if (of) q.d = 0; q.kids = p.kids.map(k => k.held && k.n === top.n ? top : child(k)); if (!q.kids.includes(top)) q.kids.push(top); top = q; }
    return surnames(above([top], 'serf' + f.id + top.n + top.b, 'english', y, f.id === 'tovi' && f.born === 1044 ? node('Wistan', 'm', 1007, 1075) : null), 'english', 'serf' + f.id);
  }
  function link(h) { // who is whose child in a rival house
    const a = h.people[0]; if (!a) return h; for (const p of h.people) if (p.pa === undefined && p !== a) { const g = p.born - a.born; p.pa = g >= 16 && g <= (a.sex === 'f' ? 44 : 60) ? a.id : g < 16 ? a.pa || 0 : (h.people.find(q => q !== p && p.born - q.born >= 16 && p.born - q.born < 44) || {}).id || 0; } a.pa ??= 0; return h;
  }
  function house(s, h) {
    link(h); const all = [...(h.past || []), ...h.people], y = G.year(s), seed = 'house' + h.id, by = {}; for (const p of all) by[p.id] = node(p.name, p.sex, p.born, p.dead || 0, { id: p.id, me: p === h.people[0], tag: p === h.people[0] ? 'Head of the house' : s.captives.some(c => c.pid === p.id) ? 'Your hostage' : '' });
    for (const p of all) if (by[p.pa] && p.pa !== p.id) by[p.pa].kids.push(by[p.id]); const inside = new Set(all.filter(p => by[p.pa]).map(p => p.id)), now = new Set(h.people.map(p => p.id)), has = p => now.has(p.id) || p.kids.some(has), tops = all.filter(p => !inside.has(p.id)).map(p => by[p.id]).filter(has);
    for (const p of tops.slice().sort((a, b) => a.b - b.b)) { const first = Math.min(...tops.map(q => q.b)); if (p.b - first > 24) { const q = Object.values(by).filter(q => p.b - q.b >= 17 && p.b - q.b <= 44 && (!q.d || q.d >= p.b)).sort((a, b) => a.b - b.b)[0]; let up = q; tops.splice(tops.indexOf(p), 1); if (q) q.kids.push(p); else for (up = p; up.b - first > 24;) { const s2 = seed + up.n + up.b, c = up, b = c.b - int(s2, 22, 32); up = node(nameOf(s2, h.side, 'm', [c.n]), 'm', b, Math.max(c.b + 1, b + int(s2 + 'd', 44, 70))); up.kids.push(c); by['x' + s2] = up; if (up.b - first <= 24) tops.push(up); } } } // too young to be a brother or sister, so a nephew or niece
    for (const k in by) { const p = by[k]; p.kids.sort((a, b) => a.b - b.b); if (p.kids.length) { const x = p.x === 'f' ? 'm' : 'f', b = p.b + int(seed + k, -4, 4); p.sp.push({ n: nameOf(seed + k + 'sp', h.side, x), x, b, d: Math.max(p.kids.at(-1).b + 1, b + int(seed + k + 'd', 40, 74)) }); } } return surnames(above(tops, seed + tops[0].n, h.side, y), h.side, seed, /^(de|fitz)/.test(h.name) ? h.name : `of ${h.seat}`);
  }
  const wild = (seed, side, n, x, b, y, o, single) => { const p = node(n, x, b, 0, { me: true, ...o }); return surnames(above([single ? p : below(p, seed, side, y)], seed, side, y), side, seed); };
  const soldier = (s, m) => wild(`man${m.first || m.name}${m.born}`, m.pat ? 'irish' : /^(Ordgar|Edric|Alwin|Wulf|Ead|Leof|God|Os|Ael|Æ|Thur|Beorn|Os)/.test(m.name) ? 'english' : 'norman', m.first || m.name, 'm', m.born, G.year(s), { last: m.last, tag: m.pat ? 'Legendary knight' : War.KINDS[m.kind].name, tall: m.pat }, m.pat || hash((m.first || m.name) + m.born) < .4);
  const sired = s => { const era = Math.floor(G.year(s) / 34) * 34; return wild('sired' + s.folk.sired.name, 'english', s.folk.sired.name, 'm', era - 32, G.year(s), { tag: 'Merchant of Warwick' }); };
  function cottage(s, l, i) { // one household in a hamlet or village. When the last of a family dies, another family takes the house
    const y = G.year(s); let b = l.since - int(`h${l.id}/${i}`, 21, 44); for (let g = 0; ; g++) { const seed = `h${l.id}${l.name}/${i}/${g}`, x = hash(seed + 'x') < .2 ? 'f' : 'm', p = node(nameOf(seed, 'english', x), x, b, b + int(seed + 'd', 45, 74)), top = below(p, seed, 'english', y, 6); let head = null; (function find(q) { if (!head && q.d > y && y - q.b >= 16) head = q; q.kids.forEach(find); })(top); if (head || b + 30 > y) { head ??= top; head.me = true; head.tag = 'Head of the household'; return { head, root: surnames(above([top], seed, 'english', y), 'english', seed) }; } b += 38; }
  }
  const ROYAL = `Robert, Duke of Normandy|m|1000|1035|Herleva|1003|1050
>William the Conqueror|m|1028|1087|Matilda of Flanders|1031|1083
>>Robert Curthose|m|1051|1134|Sibyl of Conversano|1080|1103
>>Richard|m|1054|1070
>>William Rufus|m|1056|1100
>>Cecilia|f|1058|1126
>>Adela|f|1067|1137|Stephen of Blois|1045|1102
>>>Stephen|m|1096|1154|Matilda of Boulogne|1103|1152
>>Henry the First|m|1068|1135|Matilda of Scotland|1080|1118
>>>Empress Matilda|f|1102|1167|Geoffrey of Anjou|1113|1151
>>>>Henry the Second|m|1133|1189|Eleanor of Aquitaine|1122|1204
>>>>>Richard the Lionheart|m|1157|1199|Berengaria of Navarre|1165|1230
>>>>>John|m|1166|1216|Isabella of Angouleme|1188|1246
>>>>>>Henry the Third|m|1207|1272|Eleanor of Provence|1223|1291
>>>>>>>Edward the First|m|1239|1307|Eleanor of Castile|1241|1290
>>>>>>>>Edward the Second|m|1284|1327|Isabella of France|1295|1358
>>>>>>>>>Edward the Third|m|1312|1377|Philippa of Hainault|1314|1369
>>>>>>>>>>Edward the Black Prince|m|1330|1376|Joan of Kent|1328|1385
>>>>>>>>>>>Richard the Second|m|1367|1400|Anne of Bohemia|1366|1394
>>>>>>>>>>John of Gaunt|m|1340|1399|Blanche of Lancaster|1342|1368
>>>>>>>>>>>Henry the Fourth|m|1367|1413|Mary de Bohun|1369|1394
>>>>>>>>>>>>Henry the Fifth|m|1386|1422|Catherine of Valois|1401|1437
>>>>>>>>>>>>>Henry the Sixth|m|1421|1471|Margaret of Anjou|1430|1482
>>>William Adelin|m|1103|1120`;
  function royal(s) {
    const y = G.year(s), at = [], k = Dynasty.king(s); let root; for (const line of ROYAL.split('\n')) { const n = line.match(/^>*/)[0].length, [nm, x, b, d, w, wb, wd] = line.slice(n).split('|'); if (+b > y) { at.length = n; continue; } if (n && !at[n - 1]) continue; const p = node(nm, x, +b, +d, { me: nm === k, crown: nm === k, tag: nm === k ? 'King of England' : '', sp: w && y - b > 17 && +wb + 14 <= y ? [{ n: w, x: x === 'f' ? 'm' : 'f', b: +wb, d: +wd }] : [] }); at[n] = p; at.length = n + 1; if (n) at[n - 1].kids.push(p); else root = p; }
    (function trim(p) { if (p.me) return true; const L = p.kids.map(trim); if (y > 1180) p.kids = p.kids.filter((q, i) => L[i] || q.d > y); return L.some(Boolean); })(root); return root;
  }

  // ---- the list to choose from, and finding one ----
  function groups(s) {
    const near = ['osbern', 'godgifu', 'thorkill'], hs = { osbern: 'ashbrook', godgifu: 'hensworth', thorkill: 'arden' };
    return [['You', [['me', `Your own family`]]], [`The serfs of ${s.manor}`, s.serfs.map(f => [`f:${f.id}`, Names.full(f)])], ['Neighbours', [...near.filter(k => Dynasty.house(s, hs[k])).map(k => [`h:${hs[k]}`, `${s.folk[k].name} of ${s.folk[k].of}`]), ['n:sired', `${s.folk.sired.name} of Warwick`]]], ['Rival houses', s.houses.filter(h => h.people.length && !Object.values(hs).includes(h.id)).map(h => [`h:${h.id}`, Dynasty.hfull(h)])], ['Your soldiers', s.ret.men.map(m => [`m:${m.id}`, `${m.kind === 'knight' ? 'Sir ' : ''}${m.name}`])], ['The crown', s.crown ? [] : [['r', `King ${Dynasty.king(s)}`]]], ['Your hamlets and villages', s.lands.map(l => [`l:${l.id}`, `${l.name}, ${l.folk} households`])]].filter(g => g[1].length);
  }
  function get(s, key, i = 0) {
    const [k, id] = String(key).split(':'), find = (L, f) => L.find(x => String(x.id) === id) && f(L.find(x => String(x.id) === id));
    return (k === 'f' ? find(s.serfs, f => serf(s, f)) : k === 'h' ? find(s.houses, h => h.people.length ? house(s, h) : null) : k === 'm' ? find(s.ret.men, m => soldier(s, m)) : k === 'n' ? sired(s) : k === 'r' ? s.crown ? null : royal(s) : k === 'l' ? find(s.lands, l => cottage(s, l, Math.min(i, l.folk - 1)).root) : null) || mine(s);
  }
  const homes = (s, id) => { const l = s.lands.find(l => String(l.id) === String(id)); return l ? Array.from({ length: l.folk }, (_, i) => Names.full(cottage(s, l, i).head)) : []; };
  // who lives under one roof in a settlement today: the head first, then the husband or wife, then the children still at home
  function household(s, l, i) {
    const y = G.year(s), { head } = cottage(s, l, i), alive = p => p.b <= y && !(p.d && p.d <= y), of = (p, x, tie) => ({ n: Names.full(p), x, age: y - p.b, tie, i }), mate = head.sp.find(alive);
    return [of(head, head.x, ''), ...(mate ? [of(mate, mate.x, `${mate.x === 'f' ? 'wife' : 'husband'} of ${head.n}`)] : []), ...head.kids.filter(k => alive(k) && !k.sp.length).map(k => of(k, k.x, `${k.x === 'f' ? 'daughter' : 'son'} of ${head.n}`))];
  }
  return { get, groups, homes, household, link, hash };
})();
if (typeof module !== 'undefined') module.exports = global.Tree = Tree;
