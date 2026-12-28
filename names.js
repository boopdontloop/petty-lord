// Petty Lord: last names, so that two people with the same first name can be told apart.
// Before about 1250 a last name belongs to one person: a father, a trade, a home, or something that everybody has noticed. After that it is handed down, and a wife takes her husband's.
// A name is chosen from the person's own numbers, never from the game's dice, so old saves and equal seeds play on as before.
const Names = (() => {
  const LATE = 1250, words = t => t.split(' '), many = t => t.split('|');
  const PLACE = words('Alcester Arrow Aston Barford Bidford Brailes Claverdon Compton Coughton Cubbington Dunchurch Ettington Haseley Hatton Henley Honiley Ilmington Kineton Ladbroke Lapworth Loxley Luddington Marton Napton Offchurch Packwood Pillerton Preston Radford Rowington Ryton Shotteswell Snitterfield Southam Studley Tachbrook Tanworth Tysoe Ufton Warmington Wasperton Welford Wellesbourne Whitnash Wilmcote Wolverton Wootton');
  const TRADE = words('Smith Miller Shepherd Carter Cooper Turner Weaver Baker Thatcher Mason Fowler Fisher Hunter Tanner Potter Wheelwright Ploughman Beekeeper Woodward Ferryman Tiler Sawyer Charcoal-burner Swineherd Cowherd Hayward Roper Skinner Saddler Tinker'), HERS = words('Weaver Brewer Baker Spinner Dairymaid Shepherd Candlemaker Goose-girl Beekeeper Midwife Laundress Dyer Embroiderer Cook Seamstress Alewife Herb-wife Milkmaid');
  const LOOK = words('Red Black White Tall Short Strong Quiet Bald Young Bold Grey Lame Merry Stout Swift Left-handed Freckled Wise Careful Loud Patient Curly Thin Early Thirsty Lucky Stubborn Broad'), HERLOOK = words('Red Black Fair Tall Short Quiet Young Bold Grey Merry Swift Left-handed Freckled Wise Careful Loud Patient Curly Lucky Stubborn Small Proud Kind Early');
  const BY = many('Hill|Mill|Ford|Brook|Bridge|Green|Wood|Church|Well|Marsh|Oak|Heath|Cross|Pond|Gate|Ash Tree|Long Field|Lane End|Quarry|Orchard');
  const DE = words('Avranches Bayeux Bernay Breteuil Brionne Caen Carteret Coutances Dieppe Domfront Eu Falaise Gisors Gournay Honfleur Lisieux Montgomery Mortain Pontorson Rouen Tosny Valognes Verneuil Vernon Vire Argentan Alençon Barfleur Bolbec Carentan Conches Évreux Fécamp Laigle Lillebonne Louviers');
  const KEPT = words('Archer Arrowsmith Atwell Atwood Baker Barker Baxter Bennett Bishop Blackwell Bolton Bowyer Bradford Brewer Bridges Brook Brown Butcher Butler Carpenter Carter Chandler Chapman Clark Clifton Cole Cooper Croft Cross Dawson Dean Dyer Farmer Fielder Fisher Fletcher Ford Forester Foster Fowler Fox Fuller Gardener Glover Goodman Green Gregory Hardy Harper Harris Hart Hawkins Hayward Heath Hewitt Hill Hobbs Holloway Holt Hooper Horner Hudson Hughes Hunt Jackson Johnson Judd Kemp Kitchener Knight Lamb Lambert Lane Langley Lawson Lock Long Marsh Marshall Martin Mason Mercer Miller Moody Moore Nicholson Nash Norris Osborne Page Palmer Parker Parsons Pearson Perkins Piper Pope Potter Pratt Pritchard Randall Read Reeve Roberts Robinson Roper Russell Sadler Sawyer Shaw Shepherd Skinner Slater Smith Spencer Stone Strong Swift Tanner Taylor Thatcher Thompson Tucker Turner Tyler Underhill Wade Wainwright Walker Waller Ward Watson Weaver Webb Wells West Wheeler White Wilkins Wilson Wood Woodward Wright Young');
  const GENTLE = words('Arundel Audley Basset Beauchamp Berkeley Blount Bracebridge Burdet Camville Cantilupe Clinton Corbet Courtenay Daubeny Devereux Ferrers Fitzalan Giffard Grandison Greville Harcourt Lestrange Lisle Lovell Lucy Maltravers Mauduit Montfort Mortimer Mowbray Neville Paynel Peche Percy Poyntz Stafford Talbot Trussell Tregoz Verdon Zouche');
  // what somebody does for a living, as a name before and after the change. Keys are the words that the game uses
  const JOB = { smith: ['Smith'], miller: ['Miller'], weaver: ['Weaver', 'Webb'], brewer: ['Brewer'], goldsmith: ['Goldsmith', 'Goldsmith'], reeve: ['Reeve'], shepherd: ['Shepherd'], carpenter: ['Carpenter'], mason: ['Mason'], baker: ['Baker'], ploughman: ['Ploughman', 'Plowman'], archer: ['Bowman', 'Archer'], hunter: ['Hunter', 'Hunt'], potter: ['Potter'], tanner: ['Tanner'], merchant: ['Merchant', 'Chapman'] };
  const NORMAN = /^(Alan|Baldwin|Bernard|Drogo|Eudo|Fulk|Geoffrey|Gerard|Gilbert|Guy|Hamo|Hugh|Ivo|Miles|Odo|Ralf|Ralph|Ranulf|Reynold|Richard|Robert|Roger|Serlo|Tancred|Turold|Walter|William|Adela|Agnes|Alice|Avice|Beatrice|Cecily|Constance|Emma|Ermengard|Felicia|Hawise|Isabel|Judith|Mabel|Matilda|Maud|Muriel|Petronilla|Rohese|Sibyl)$/;
  const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const first = p => p.first || p.name || p.n || '', full = p => p.last && !p.first ? `${first(p)} ${p.last}` : p.name || p.n || '', sideOf = n => NORMAN.test(n) ? 'norman' : 'english';
  // the last names that somebody may have, best first. o: { sex, born, side, job, rank: 'knight', of: father or mother, wed: husband }
  function choices(n, o, seed) {
    const f = o.sex === 'f', born = o.born || 1050, late = born >= LATE - 20, side = o.side || sideOf(n), out = [], add = (L, k) => { const i = Math.floor(hash(seed + k) * L.length); for (let j = 0; j < L.length; j++) out.push(L[(i + j) % L.length]); };
    if (late) { const from = o.wed || o.of; if (from?.last && !/^(the|of|at|by) /.test(from.last)) out.push(from.last); if (JOB[o.job]) out.push(JOB[o.job].at(-1)); add(o.rank === 'knight' ? GENTLE : KEPT, 'k'); return out; }
    if (JOB[o.job]) out.push(`the ${JOB[o.job][0]}`); const dad = o.of && first(o.of); if (dad && !/[aeou]$|\s/.test(dad)) out.push(dad + (f ? 'sdaughter' : 'son').replace(/^s(?=daughter)/, /s$/.test(dad) ? '' : 's'));
    if (o.rank === 'knight' || side === 'norman' && hash(seed + 'way') < .5) { add(DE.map(p => /^[AEÉ]/.test(p) ? `d’${p}` : `de ${p}`), 'd'); return out; }
    const w = hash(seed + 'kind'); const lists = [[(f ? HERLOOK : LOOK).map(x => `the ${x}`), .3], [(f ? HERS : TRADE).map(x => `the ${x}`), .62], [PLACE.map(x => `of ${x}`), .84], [BY.map(x => `at the ${x}`), 1]], at = lists.findIndex(l => w < l[1]); for (let i = 0; i < 4; i++) add(lists[(at + i) % 4][0], 'l' + i); return out;
  }
  // everybody who has a last name now: soldiers, those who are looking for a lord, villagers and their families
  function used(s) {
    const all = new Set(), add = p => { if (p?.last) { all.add(full(p)); all.add(p.last); } }; for (const m of [...(s.ret?.men || []), ...(s.ret?.pool || [])]) add(m); for (const f of s.serfs || []) { add(f); add(f.sp); for (const k of f.kids || []) add(k); } return all;
  }
  // the last name for a first name. `not` holds the full names and last names that are taken; a last name comes twice only inside a family
  function pick(n, o = {}, not = new Set()) {
    const L = choices(n, o, `${n}${o.born || ''}${o.seed || ''}`), kin = (o.wed || o.of)?.last; return L.find(l => !not.has(`${n} ${l}`) && (l === kin || !not.has(l))) || L.find(l => !not.has(`${n} ${l}`)) || L[0];
  }
  // gives a person a last name, once. The person has { name } or { n }, and gets { last }
  function give(s, p, o = {}, not = used(s)) { if (!p || p.last || !first(p)) return p; p.last = pick(first(p), { sex: p.sex || p.x || 'm', born: p.born || p.b, ...o }, not); not.add(p.last); not.add(full(p)); return p; }

  // ---- soldiers ---- a soldier's name is his full name, because every text about him uses it, and `first` keeps the first one. Nicknames stay as they are
  const NICK = /[\s-]|^Milestone$/;
  function enlist(s, m, not) { if (m.last || m.pat || NICK.test(m.name)) return m; give(s, m, { sex: 'm', seed: m.id, rank: m.kind === 'knight' ? 'knight' : '', job: m.kind === 'archer' && hash(m.name + m.born + 'job') < .12 ? 'archer' : '' }, not); m.first = m.name; m.name = `${m.first} ${m.last}`; return m; }
  function army(s) { if (!s.ret) return; let not; for (const m of [...s.ret.men, ...s.ret.pool]) if (!m.last) enlist(s, m, not ||= used(s)); }
  return { give, full, first, pick, used, enlist, army, hash };
})();
if (typeof module !== 'undefined') module.exports = global.Names = Names;
