// Petty Lord: faces. Every person is painted at 64 by 64 fine dots, in the colours of paint.js: light from the top left, five or six steps from light to dark, warm lights and cool shade.
// A look is a small object of choices, such as { hair: 3, beard: 5 }. What it does not say comes from the person's number, so the same person always looks the same. The player's own choices are kept in person.look.
const Portrait = (() => {
  const N = 64, { int, mix, hash, noise } = Paint, ramp = Paint.ramp, clamp = (x, a, b) => x < a ? a : x > b ? b : x, DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // from light to dark
  const SKIN = [['Fair', '#ffe9cc', '#f9cfa6', '#e9ac86', '#cb8572', '#9c5f62', '#693f54'], ['Rosy', '#ffe2cf', '#f8c0a4', '#e59a84', '#c37170', '#935162', '#623753'], ['Weathered', '#fbdcae', '#e9b987', '#cf9467', '#a96d58', '#7f4c50', '#523347'], ['Olive', '#f3d6a2', '#dcb27c', '#bd8b5d', '#956650', '#6d484a', '#463145'], ['Brown', '#dcae7c', '#bd8659', '#9a6547', '#754a42', '#53353f', '#362638'], ['Dark', '#b98762', '#945f48', '#73473e', '#553539', '#3c2733', '#281c2c']].map(([n, ...c]) => [n, ramp(...c)]);
  const HAIR = [['Dark brown', '#97694a', '#6d4636', '#4b2f2d', '#321f29', '#211724'], ['Brown', '#c08a56', '#95623f', '#6b4334', '#48302f', '#2f2029'], ['Chestnut', '#e09a5a', '#b76a3b', '#883f2f', '#5d2c30', '#3b1e2b'], ['Golden', '#ffe597', '#edbd5a', '#c28a3f', '#8b5c38', '#5a3a35'], ['Black', '#6d6b84', '#454258', '#2e2a3e', '#1f1b2d', '#151220'], ['Red', '#ffad62', '#e4703a', '#ad4230', '#742930', '#481c2b'], ['Grey', '#dcdbe0', '#b3b1bd', '#87859a', '#605e78', '#403e58'], ['White', '#ffffff', '#e6e6ec', '#bcbfd0', '#8e92ad', '#626686']].map(([n, ...c]) => [n, ramp(...c)]);
  const EYE = [['Blue', '#6fb4ee', '#28508f'], ['Brown', '#a8693c', '#4a2826'], ['Green', '#86c26a', '#2f6248'], ['Black', '#5d4a50', '#241a28'], ['Grey', '#b8c8d4', '#56677f'], ['Amber', '#efb04a', '#8a4f28']].map(([n, ...c]) => [n, ramp(...c)]);
  const DYE = [['Blue', '#7fb0e8', '#4a7cc4', '#335692', '#263a68', '#1c2746'], ['Red', '#f08a68', '#c94a42', '#94303c', '#632338', '#3f1a30'], ['Green', '#a5cf58', '#5f9a48', '#3a7048', '#264f46', '#1a353a'], ['Purple', '#c69ae0', '#9062b4', '#664488', '#453062', '#2d2145'], ['Gold', '#ffe08a', '#e2ac48', '#b07a38', '#7a5034', '#4c3230'], ['Slate', '#a9b4c6', '#78849c', '#555f7a', '#3b425a', '#272b40'], ['White', '#ffffff', '#e9e4dc', '#c2bccb', '#9490ae', '#666485'], ['Black', '#6a6a84', '#454560', '#2f2e46', '#201f33', '#151424'], ['Brown', '#c89a68', '#9a6c48', '#6d4838', '#4a3030', '#302028']].map(([n, ...c]) => [n, ramp(...c)]);
  const GOLD = ramp('#fff3b0', '#ffd45e', '#d99a38', '#9a6034', '#5e3a34'), STEEL = ramp('#f4f8ff', '#c3cede', '#8d9bb4', '#606d8b', '#414a68', '#2a2f48'), LINEN = DYE[6][1], FUR = ramp('#d8b890', '#a88462', '#7a5a4c', '#523c3c', '#35282f');
  const LIP = ramp('#e58f80', '#c06462', '#8b4350', '#5c2d42'), WHITE = int('#fbf6ee'), DIM = int('#c9c3d2'), NIGHT = int('#231a2e');
  const SKY = [['Dusk', ['#5b4a86', '#a35f8f', '#e88478', '#ffb867', '#ffe0a0'], '#4b3a62'], ['Dawn', ['#6fa6d8', '#a9c9e6', '#f3d3c0', '#ffe6bc'], '#6f7fa6'], ['Noon', ['#2f7fb0', '#55a4c8', '#9bd0dc', '#d9f0e6'], '#3b7a78'], ['Night', ['#141a3a', '#232c5a', '#3d4680', '#6a68a0'], '#171a36'], ['Storm', ['#363a55', '#565b78', '#7d8198', '#a8a6b2'], '#2f3247']];
  const NAMES = {
    face: ['Oval', 'Square', 'Long', 'Round', 'Gaunt', 'Heart-shaped'], brows: ['Level', 'Heavy', 'Arched', 'Stern', 'Worried', 'Thin'], lids: ['Open', 'Narrow', 'Heavy-lidded', 'Keen'], nose: ['Straight', 'Hooked', 'Broad', 'Short', 'Long', 'Broken'], mouth: ['Firm', 'Slight smile', 'Grim', 'Full', 'Crooked'],
    style: ['Bald', 'Cropped', 'Bowl cut', 'Curls', 'To the ears', 'To the shoulders', 'Long', 'Swept back', 'Parted', 'Monk’s crown', 'Braids', 'Wild'],
    beard: ['None', 'Stubble', 'Moustache', 'Chin beard', 'Short beard', 'Full beard', 'Long beard', 'Forked beard'], mark: ['None', 'Scar on the cheek', 'Scar over the eye', 'Freckles', 'Eyepatch', 'Mole', 'Burn'],
    hat: ['None', 'Linen cap', 'Hood', 'Circlet', 'Mail hood', 'Helmet', 'Felt hat', 'Veil', 'Turban', 'Crown', 'Bandages'], wear: ['Tunic', 'Cloak and brooch', 'Fur collar', 'Mail', 'Surcoat with a cross', 'Habit', 'Embroidered robe', 'Leather coat'],
    back: ['Dusk', 'Dawn', 'Noon', 'Night', 'Storm', 'Castle at dusk', 'Forest', 'Stained glass', 'Stone wall'],
  };
  const PARTS = { face: ['Face', NAMES.face], skin: ['Skin', SKIN.map(x => x[0])], style: ['Hair', NAMES.style], hair: ['Hair colour', HAIR.map(x => x[0])], brows: ['Eyebrows', NAMES.brows], lids: ['Eyes', NAMES.lids], eye: ['Eye colour', EYE.map(x => x[0])], nose: ['Nose', NAMES.nose], mouth: ['Mouth', NAMES.mouth], beard: ['Beard', NAMES.beard], mark: ['Mark', NAMES.mark], hat: ['Headwear', NAMES.hat], wear: ['Clothes', NAMES.wear], dye: ['Cloth colour', DYE.map(x => x[0])], back: ['Background', NAMES.back] };

  // the look of a person who has chosen nothing. h gives the same numbers as the old small faces did, so nobody changes skin, hair or eyes
  const old = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  function born(p) {
    const id = +p.id || 0, f = p.sex === 'f', h = n => old(id, n), of = (n, list) => list[Math.floor(h(n) * list.length)];
    return { face: of(21, f ? [0, 0, 3, 5, 5, 2] : [0, 1, 1, 2, 3, 4, 0]), skin: of(1, [0, 2, 1, 0]), hair: of(2, [0, 1, 2, 3, 4, 5]), eye: of(9, [0, 1, 2, 3]), brows: of(22, f ? [0, 2, 2, 5] : [0, 1, 1, 3, 4, 0]), lids: of(23, [0, 0, 1, 2, 3]), nose: of(24, f ? [0, 0, 3, 4] : [0, 1, 2, 3, 4, 5]), mouth: of(25, f ? [0, 1, 3, 3] : [0, 0, 1, 2, 4]),
      style: of(26, f ? [5, 6, 6, 8, 10, 10] : [1, 2, 2, 3, 4, 4, 5, 7, 8, 11]), beard: h(5) > .35 ? of(27, [2, 3, 4, 4, 5, 5, 6, 7]) : of(27, [0, 0, 1]), mark: h(28) < .8 ? 0 : of(29, f ? [3, 3, 5] : [1, 2, 3, 5, 1]), hat: f ? 0 : of(30, [0, 0, 0, 0, 0, 1, 2, 6]), wear: of(31, f ? [0, 1, 2, 6] : [0, 0, 1, 1, 2, 7]), dye: of(3, [0, 1, 2, 3, 4, 5]), back: of(4, [0, 1, 2, 4, 6, 8]), ...blood(p) };
  }

  // ================= THE LEPER KING =================
  // the one face with a painting of its own: a silver mask, engraved all over, in a white headcloth. John's own picture of him was the model
  const MASK = ramp('#f2fbff', '#c3d5dd', '#8fa3ae', '#64757f', '#434f59', '#2b343c', '#1a2027'), CLOTH = ramp('#fbf8ff', '#dedaea', '#b9b4ca', '#918ba6', '#686480', '#45425a', '#2e2c3f'), COPPER = ramp('#ffcfa0', '#ee9a62', '#c06c3f', '#7f4634', '#4e2f2c');
  function leper() {
    const B = new Uint32Array(N * N), at = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) B[(y | 0) * N + (x | 0)] = c; }, every = (x0, x1, y0, y1, go) => { for (let y = Math.max(0, y0); y <= Math.min(N - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(N - 1, x1); x++) go(x, y); };
    const line = (P, y) => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], q = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * q; }, tone = (pal, l, x, y) => pal[clamp(Math.floor((1 - l) * pal.length + (DITHER[(y & 3) << 2 | x & 3] / 16 - .5) * .45), 0, pal.length - 1)];
    // a dark room, with a little fire in it, on coarse canvas
    const D = ['#17100f', '#251814', '#38231a', '#4f2d20', '#663a26'].map(int); every(0, 63, 0, 63, (x, y) => { const w = noise(x / 9, y / 11, 3) * 2.4 + noise(x / 4, y / 5, 8) * .8 + Math.max(0, 1 - Math.hypot(x - 7, (y - 24) * .8) / 17) * 2.2 + Math.max(0, 1 - Math.hypot(x - 60, y - 14) / 15) * .9 - .5; at(x, y, D[clamp(Math.floor(w + (x + y & 1) * .35), 0, 4)]); });
    // edges, as [row, column]: the cloth outside, its opening, and the mask in it
    const L0 = [[4, 29], [5, 24], [7, 20], [10, 17], [16, 15], [30, 15], [40, 14], [46, 9], [52, 4], [63, 0]], R0 = [[4, 34], [5, 39], [7, 43], [10, 46], [16, 48], [28, 50], [38, 53], [46, 58], [52, 62], [63, 65]], LI = [[10, 19], [30, 19], [44, 20], [63, 25]], RI = [[10, 43], [28, 44], [38, 43], [48, 40], [63, 37]], ML = [[16, 19], [22, 19], [30, 20], [36, 21.4], [40, 24], [43, 28]], MR = [[16, 42], [25, 42], [32, 41], [37, 39], [41, 36], [43, 32]];
    every(0, 63, 4, 63, (x, y) => { const a = line(L0, y), b = line(R0, y); if (x < a || x > b) return; const li = line(LI, y), ri = line(RI, y), in0 = x >= li && x <= ri && y > 9; let l;
      if (!in0) { const left = x < 31, u = left ? (x - a) / Math.max(1, li - a) : (x - ri) / Math.max(1, b - ri), fold = Math.sin((left ? x + Math.max(0, y - 40) * .45 : x - y * .24 - Math.max(0, y - 40) * .4) * .85 + noise(x / 7, y / 18, 6) * 2.2); l = (left ? .84 : .74) + fold * .13 - (left ? .1 : .34) * u - Math.max(0, y - 44) / 75; if (y < 11) l = .97 - Math.hypot((x - 30) / 26, (y - 4) / 26) * .7; if (y > 10 && (left ? li - x < 1.3 : x - ri < 1.6)) l = .04 + (y > 50 ? .1 : 0); }
      else if (y > 42) l = .5 + Math.sin(y * 1.5 + (x - 31) * .16) * .1 - Math.abs(x - 28) / 34 - (y < 46 ? .2 : 0); // the wrapped throat
      else l = .12;
      at(x, y, tone(CLOTH, l, x, y)); });
    // the band across the forehead, bent like the head
    every(19, 43, 9, 18, (x, y) => { const top = 10.2 + (x - 30) ** 2 / 90, d = y - top; if (d < 0 || d > 6 || x < line(LI, y) || x > line(RI, y)) return; at(x, y, d < 1 ? CLOTH[3] : d > 5 ? MASK[5] : tone(MASK, .92 - Math.abs(x - 33) / 17 - (d > 4 ? .16 : 0) + noise(x / 3, y, 4) * .12, x, y)); });
    // the mask
    const inside = (x, y) => y >= 16 + (x - 30) ** 2 / 90 && y <= 43 && x >= line(ML, y) && x <= line(MR, y);
    every(18, 43, 15, 43, (x, y) => { if (!inside(x, y)) return; const a = line(ML, y), b = line(MR, y), u = (x - (a + b) / 2) / ((b - a) / 2), glow = (cx, cy, r, k) => Math.max(0, 1 - Math.hypot(x - cx, (y - cy) * 1.1) / r) * k;
      let l = .4 - Math.max(0, u - .1) ** 2 * .34 - Math.max(0, -u - .55) * .3 + glow(31, 18, 6, .5) + glow(22, 33, 5, .4) + glow(35, 32, 6, .42) + glow(29.5, 41, 4, .45) - glow(24, 26, 4, .2) - glow(35, 25, 5, .2); l += (noise(x / 2, y / 2, 12) - .5) * .1; at(x, y, tone(MASK, l, x, y)); });
    const put = (c, P) => { for (const [x, y, n = 1] of P) for (let i = 0; i < n; i++) if (inside(x + i, y)) at(x + i, y, c); }, H = MASK[0], G = MASK[1], M = MASK[2], S = MASK[5], K = MASK[6];
    // engraving: curls and leaves, each a bright line with its shadow
    const scroll = P => { put(S, P.map(([x, y]) => [x + 1, y + 1])); put(M, P); put(G, P.slice(0, 1)); }; scroll([[38, 29], [39, 28], [40, 29], [39, 31], [38, 32]]); scroll([[36, 34], [37, 33], [38, 35], [36, 37]]); scroll([[20, 31], [21, 30], [22, 31]]); scroll([[23, 36], [24, 37]]); scroll([[35, 19], [36, 18], [37, 19], [39, 20]]); scroll([[21, 19], [22, 18], [23, 19]]); scroll([[33, 39], [34, 38]]);
    // brows, eyes, nose and mouth. The eyes behind the mask are alive
    put(K, [[21, 21, 5], [20, 22, 3], [25, 22, 2], [32, 21, 7], [31, 22, 3], [38, 22, 3]]); put(M, [[21, 20, 4], [32, 20, 6]]);
    put(G, [[21, 24, 4], [20, 25], [33, 24, 5], [38, 25]]); put(K, [[21, 25, 5], [21, 26, 5], [32, 25, 6], [32, 26, 7]]); put(int('#5a3b2c'), [[22, 25, 2], [22, 26, 2], [34, 25, 2], [34, 26, 2]]); put(NIGHT, [[23, 26], [35, 26]]); put(int('#d8c6b0'), [[22, 25], [34, 25]]); put(M, [[21, 27, 4], [33, 27, 5]]); put(MASK[4], [[21, 28, 3], [34, 28, 4]]);
    put(S, [[30, 23], [30, 24], [30, 25], [30, 26], [31, 27], [31, 28], [32, 29], [32, 30]]); put(M, [[29, 22, 2], [29, 23], [29, 24], [29, 25], [29, 26], [30, 27], [30, 28], [30, 29, 2], [31, 30]]); put(G, [[28, 23], [28, 24], [28, 25], [28, 26], [28, 27, 2], [28, 28, 2], [27, 29, 3], [26, 30], [30, 30]]); put(H, [[28, 29], [27, 30, 3]]); put(MASK[4], [[27, 24], [27, 25], [26, 31, 6]]); put(K, [[27, 31], [30, 31]]);
    put(MASK[4], [[27, 33, 4], [25, 34, 3], [30, 34, 4]]); put(M, [[28, 33, 2]]); put(G, [[24, 35, 2], [23, 34], [33, 35, 2], [35, 34], [35, 33]]); put(MASK[3], [[26, 35, 7]]); put(K, [[25, 36, 8]]); put(G, [[27, 37, 5]]); put(H, [[28, 37, 2]]); put(MASK[4], [[27, 38, 5]]);
    every(18, 43, 16, 43, (x, y) => { if (inside(x, y) && !inside(x, y + 1)) at(x, y, K); });
    // the robe: copper leaves on white
    const LEAF = ['..c...b.a.b...c.', '.b....ab.ba....b', '.c..b.baaab.b..c', '..ccb..bab..bcc.', '.....bb.a.bb....', '..bc...bab...cb.', '.b..c.cbabc.c..b', '.b..cc..b..cc..b', '..bb...cbc...bb.', '.....c.cbc.c....', '...cc...c...cc..', '..c...dcccd...c.', '..d..d..c..d..d.', '...dd..ddd..dd..'];
    every(21, 41, 50, 63, (x, y) => { if (x < line(LI, y) + 1 || x > line(RI, y) - 1) return; const c = LEAF[y - 50][x - 23]; at(x, y, tone(CLOTH, .8 - (y - 50) / 40 - Math.abs(x - 30) / 40 - (y < 52 ? .25 : 0), x, y)); if (c && c !== '.') at(x, y, COPPER['abcd'.indexOf(c) + (hash(x, y) < .2 ? 1 : 0)]); });
    return B;
  }

  // ================= THE PAINTING =================
  // o: { sex, age, look, wed, crown, dead, id }
  function paint(o) {
    if (o.own === 'leper') return leper();
    const B = new Uint32Array(N * N), L = { ...born(o), ...o.look }, f = o.sex === 'f', age = o.age ?? 30, seed = (+o.id || 0) % 997, kid = age < 14 ? (14 - Math.max(0, age)) / 14 : 0;
    if (f && !(o.look?.hat >= 0) && age > 13 && (o.wed || age > 40)) L.hat = 7; if (kid) { L.beard = 0; if (!(o.look?.hat >= 0)) L.hat = 0; } else if (age < 19 && L.beard > 2) L.beard = 1; if (f && !o.look?.beard) L.beard = 0; if (o.crown) L.hat = 9; if (o.look?.hat === undefined && L.wear === 3) L.hat = 4;
    const skin = SKIN[L.skin][1], eye = EYE[L.eye][1], dye = DYE[L.dye][1], grey = clamp((age - 42) / 24, 0, 1), base = HAIR[L.hair][1], hair = L.hair > 5 ? base : base.map((c, i) => mix(c, HAIR[age > 66 ? 7 : 6][1][i], grey)), old1 = clamp((age - 34) / 32, 0, 1);
    const at = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) B[y * N + x] = c; }, get = (x, y) => B[clamp(y | 0, 0, N - 1) * N + clamp(x | 0, 0, N - 1)];
    const tone = (pal, l) => pal[clamp(Math.floor((1 - l) * pal.length), 0, pal.length - 1)]; // l: 1 full light, 0 deep shade
    const dim = (x, y, f) => at(x, y, mix(get(x, y), NIGHT, f)), rows = (x, y, art, key) => art.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = key[r[i]]; if (c !== undefined) at(x + i, y + j, c); } });
    const every = (x0, x1, y0, y1, go) => { for (let y = Math.max(0, y0 | 0); y <= Math.min(N - 1, y1); y++) for (let x = Math.max(0, x0 | 0); x <= Math.min(N - 1, x1); x++) go(x, y); };

    ground(B, at, every, L.back, seed);

    // the measures of the head: A half the width, T the crown of the skull, C the chin
    const X = 31.5, shape = [[12.4, 47, 2.1], [13, 47, 3.3], [11.6, 49, 2.3], [13.6, 46, 2.5], [11.9, 48, 1.75], [13, 47, 1.6]][L.face], A = shape[0] - (f ? .7 : 0) + kid * .6, C = shape[1] - (f ? 1 : 0) - kid * 4, E = shape[2] - (f ? .25 : 0), T = 13 + kid * 2, M = 29 + kid * 2;
    const half = y => y < T || y > C ? -1 : y <= M ? A * Math.sqrt(1 - ((M - y) / (M - T + 1)) ** 2.3) : A * (1 - ((y - M) / (C - M + .8)) ** E * .98) ** .62;
    const strand = (x, y, z = 1) => (noise(x / 1.3, y / (7 * z), seed + 3) - .5) * .5 + (noise(x / 3.1, y / (13 * z), seed + 5) - .5) * .35;
    const S = L.style, covered = [2, 4, 5, 7, 8, 10].includes(L.hat), long = { 4: 40, 5: 50, 6: 64, 8: 47, 10: 0, 11: 46, 3: 38 }[S] || 0, wide = { 3: 4.2, 11: 4.4, 6: 4, 5: 3.6 }[S] || 3;
    // long hair behind the neck
    if (long && !covered) every(X - 19, X + 19, 22, long, (x, y) => { const w = A + wide + (y > 40 ? Math.min(2, (y - 40) * .12) : 0) - (y > long - 4 ? (y - long + 4) * .9 : 0) + strand(x * 3, y) * (S === 11 || S === 3 ? 5 : 1.6); if (Math.abs(x - X) < w) at(x, y, tone(hair, .42 - (x - X) / A * .16 + strand(x, y) * .7 - (Math.abs(x - X) < 9 ? .3 : 0))); });

    if ([2, 4, 7].includes(L.hat)) { const p = L.hat === 2 ? dye : L.hat === 4 ? STEEL : LINEN; every(X - A - 3, X + A + 3, 30, 62, (x, y) => at(x, y, mix(p[p.length - 1], NIGHT, .35 + (x - X) / 60))); } // the inside of a hood or veil
    // ---- neck, shoulders and clothes ----
    const thin = f ? 5.4 : 7.2 - kid * 2, up = f || kid ? 51 : 49, broad = (f ? 21 : 25) - kid * 5;
    every(X - 9, X + 9, 40, 58, (x, y) => { const a = (x - X) / (thin + Math.max(0, y - 51) * .5); if (Math.abs(a) < 1) at(x, y, tone(skin, .56 - a * .26 - (y < C + 5 ? .3 : .06))); });
    const cloth = (x, y) => { const d = Math.abs(x - X), top = up + (d / broad) ** 2.2 * 8 - (d < 9 ? (9 - d) * .25 : 0); return y >= top && d < broad + (y - up) * .35 ? y - top : -1; }, neck = L.wear === 5 ? 6 : 8;
    every(0, 63, 46, 63, (x, y) => { const d = cloth(x, y); if (d < 0) return; const a = (x - X) / broad, open = Math.hypot((x - X) / neck, (y - up + 2) / 6); if (open < 1) return;
      const fold = (noise(x / 4.5, y / 11, seed + 11) - .5) * .45, l = .66 - a * .42 - d * .018 + fold; let pal = dye, m = l;
      if (L.wear === 3 || L.wear === 4 && open < 1.6) { pal = STEEL; const r = (x + (y & 1)) % 2 ? .14 : -.12; m = l * .8 + r; }
      if (L.wear === 7) { pal = DYE[8][1]; if ((x + y * 2) % 9 === 0) m -= .25; }
      if (L.wear === 5) pal = DYE[L.dye === 7 ? 7 : 8][1];
      if (open < 1.22 && L.wear !== 3 && L.wear !== 4) { if (L.wear === 6 || L.wear === 0) pal = L.wear === 6 || L.dye !== 4 ? GOLD : LINEN; m = l + ((x + y) % 3 ? 0 : -.3); }
      at(x, y, tone(pal, m)); if (d < 1 && a < .2) at(x, y, mix(get(x, y), pal[0], .5)); });
    if (L.wear === 1 || L.wear === 2) every(0, 63, 46, 63, (x, y) => { const d = cloth(x, y), a = Math.abs(x - X); if (d < 0 && !(L.wear === 2 && cloth(x, y + 3) >= 0)) return; const edge = 7.5 + (y - up) * (L.wear === 1 ? .55 : .3), out = L.wear === 2 ? edge + 8 : 40; if (a < edge || a > out) return; const g = noise(x / 1.6, y / 2.2, seed + 13); if (L.wear === 2) at(x, y, tone(FUR, .75 - (x - X) / 60 + (g - .5) * .8 - (a - edge) * .03)); else at(x, y, tone(DYE[(L.dye + 5) % 9][1], .62 - (x - X) / 55 + (noise(x / 3, y / 9, seed) - .5) * .5 - (a < edge + 1.3 ? -.3 : 0))); });
    if (L.wear === 1) rows(24, 57, ['.12.', '1RR3', '2RR4', '.34.'], { 1: GOLD[0], 2: GOLD[1], 3: GOLD[2], 4: GOLD[3], R: DYE[1][1][1] });
    if (L.wear === 4) { every(29, 34, 57, 63, (x, y) => at(x, y, DYE[L.dye === 1 ? 6 : 1][1][x < 31 ? 1 : 2])); every(23, 40, 59, 62, (x, y) => at(x, y, DYE[L.dye === 1 ? 6 : 1][1][y < 60 ? 1 : 2])); }
    if (L.wear === 6) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = X + s * (4 + i * 2.2), y = 63 - Math.abs(i - 3); at(x, y, GOLD[1]); at(x + 1, y, GOLD[2]); }

    // ---- the head ----
    const hollow = L.face === 4 ? .2 : .06, ex = 6 - kid * .3 + (L.face === 3 ? .5 : 0), ey = 30 + kid * 2.4 | 0;
    for (const s of [-1, 1]) every(X + s * (A + 1) - 3, X + s * (A + 1) + 3, ey - 1, ey + 7, (x, y) => { const a = (x - X - s * (A + .6)) / 2.3, b = (y - ey - 3) / 3.9; if (a * a + b * b < 1) at(x, y, tone(skin, s < 0 ? .62 - (a * a + b * b < .3 ? .3 : 0) : .3)); });
    every(X - 15, X + 15, T, C, (x, y) => { const w = half(y), a = (x - X) / w; if (w < 0 || Math.abs(a) > 1) return;
      const b = (y - (T + C) / 2) / ((C - T) / 2), z = Math.sqrt(Math.max(0, 1 - a * a * .82 - b * b * .5)); let l = .02 - a * .3 - b * .16 + z * .72, u = Math.abs(x - X), v = y - ey;
      l -= Math.max(0, 1 - Math.hypot((u - ex) / 4.4, (v + .5) / 3)) * .3; // the sockets of the eyes
      l += Math.max(0, 1 - Math.hypot((x - X + ex + 1.5) / 4, (v - 6) / 3)) * .16; l -= Math.max(0, 1 - Math.hypot((u - ex - 2.5) / 3.6, (v - 10.5) / 4.6)) * (hollow + old1 * .1); // cheekbone and hollow
      if (y > C - 3) l -= .1; if (a > .72) l -= (a - .72) * .55; l += (noise(x / 5, y / 5, seed + 17) - .5) * .07;
      at(x, y, tone(skin, l)); if (v > 4 && v < 9 && (f || kid || L.skin === 1)) { const q = 1 - Math.hypot((u - ex - 1.4) / 3.6, (v - 6.5) / 2.6); if (q > .1) at(x, y, mix(get(x, y), LIP[0], q * .5)); } });
    if (L.mark === 3) for (let i = 0; i < 15; i++) { const x = X + (hash(i, seed) - .5) * 18, y = ey + 4 + hash(i, seed + 1) * 4; if (Math.abs(x - X) > 1.5) at(x, y, skin[3]); }

    // nose: a lit ridge on the left, shade on the right, and the foot
    { const [len, w, hook] = [[8, 2, 0], [9, 2, 1], [8, 3, 0], [6, 2, 0], [10, 2, 0], [8, 2, 2]][L.nose], n = Math.round(len * (1 - kid * .35)), y0 = ey, x0 = 31;
      for (let j = 0; j < n; j++) { const q = hook === 1 && j > 2 && j < 6 ? 1 : 0, k = hook === 2 && j > 2 ? 1 : 0, t = j > n - 3 ? 1 : 0; at(x0 + k, y0 + j, skin[j > 2 ? 0 : 1]); at(x0 + 1 + k, y0 + j, skin[1]); at(x0 + 2 + k + q + t * (w - 2), y0 + j, skin[j > 0 ? 3 : 2]); if (j > n - 5) at(x0 + 3 + k + t * (w - 2), y0 + j, skin[j > n - 3 ? 4 : 3]); }
      const y = y0 + n, k = hook === 2 ? 1 : 0; for (let i = -w; i <= w + 1; i++) at(x0 + i + k, y - 1, i < 0 ? skin[1] : skin[2]); at(x0 - w + k, y - 1, skin[2]); at(x0 + w + 1 + k, y - 1, skin[3]); for (let i = -w + 1; i <= w; i++) at(x0 + i + k, y, skin[3]); at(x0 - w + 1 + k, y, skin[5]); at(x0 + w + k, y, skin[5]); if (hook === 1) at(x0 + 1, y + 1, skin[4]); }

    // eyes and eyebrows
    const lidc = mix(skin[5], NIGHT, .55), brow = hair.map(c => mix(c, NIGHT, .2));
    for (const s of [-1, 1]) {
      const x0 = Math.round(X + s * ex - 2.5), flip = r => s < 0 ? r : [...r].reverse().join(''), blind = (L.mark === 4 || L.mark === 2 && false) && s > 0;
      const art = [['.kkkkk', 'kwiPww', '.wiPw.', '..ss..'], ['......', '.kkkkk', 'kwiPw.', '..ss..'], ['..sss.', '.kkkkk', 'kdiPd.', '..ssss'], ['.kkkkk', 'kwiPw.', '..ss..', '......']][kid ? 0 : L.lids];
      rows(x0, ey - 1, art.map(flip), { k: lidc, w: s < 0 ? WHITE : DIM, d: DIM, i: eye[0], P: eye[1], s: skin[3] }); { const j = art.findIndex(r => r.includes('i')), i = flip(art[j]).indexOf('P'); at(x0 + i, ey - 1 + j, NIGHT); at(x0 + flip(art[j]).indexOf('i'), ey - 1 + j, mix(eye[0], WHITE, .55)); }
      if (f && !kid) { at(x0 + (s < 0 ? -1 : 6), ey - 1, lidc); }
      const b = [['.11111.', '2222222'], ['1111111', '2222222', '.22222.'], ['..111..', '.2...22', '2......'], ['.....11', '..11222', '222....'], ['11.....', '22211..', '...222.'], ['.11111.']][L.brows], by = ey - 5 - (L.brows === 1 ? 1 : 0) + (L.lids === 1 && !kid ? 1 : 0); rows(x0 - (s < 0 ? 1 : 0), by, b.map(flip), { 1: brow[1], 2: brow[3] });
      if (old1 > .35) { at(x0 + 1, ey + 4, skin[3]); at(x0 + 2, ey + 4, skin[3]); at(x0 + 3, ey + 4, skin[3]); at(x0 + (s < 0 ? -2 : 7), ey, skin[3]); at(x0 + (s < 0 ? -3 : 8), ey + (old1 > .6 ? 1 : 0), skin[3]); }
      if (blind) { every(x0 - 1, x0 + 6, ey - 3, ey + 4, (x, y) => { if (Math.hypot((x - x0 - 2.5) / 4.2, (y - ey - .3) / 4) < 1) at(x, y, DYE[8][1][x < x0 + 2 ? 3 : 4]); }); for (let i = -20; i < 12; i++) { const x = x0 + 2 - i, y = ey - 3 - i * .32; if (i > 2 && Math.abs(x - X) < half(y | 0)) at(x, y, DYE[8][1][4]); } }
    }
    if (old1 > .5) for (let i = -4; i <= 4; i++) { at(X + i, ey - 9, mix(get(X + i, ey - 9), skin[3], .7)); if (old1 > .8) at(X + i * .8 + 1, ey - 11, mix(get(X + i, ey - 11), skin[3], .6)); }
    if (old1 > .3) for (let j = 0; j < 4; j++) { at(X - 5 - j * .5, ey + 8 + j, skin[3]); at(X + 6 + j * .5, ey + 8 + j, skin[4]); }

    // mouth
    const my = Math.round(ey + 12.5 - kid * 2.5 + (L.nose === 4 ? 1 : 0) + (L.face === 2 ? 1 : 0)), red = f || L.mouth === 3 ? LIP : [skin[2], mix(LIP[1], skin[3], .5), mix(LIP[2], skin[4], .4), skin[5]];
    rows(27, my - 1, [['..11111..', '.3333333.', '..12222..', '...444...'], ['...111...', '3.11112.3', '.3333333.', '..12222..', '...44....'], ['.........', '.3333333.', '3.12222.3', '...444...'], ['..11.11..', '.1122222.', '333333333', '.1112222.', '..12222..', '...444...'], ['.......3.', '.3333333.', '..12222..', '...444...']][L.mouth], { 1: red[0], 2: red[1], 3: red[3], 4: skin[3] });

    // ---- beard ----
    if (L.beard) {
      // the beard hangs from the jaw: as wide as the head and a little more down to J, and from there it narrows to its end. The chin is always covered
      const b = L.beard, end = [0, C, 0, C + 3, Math.max(C + 2, my + 6), Math.max(C + 4, my + 7), C + 13, C + 12][b], thick = [0, 0, 0, 0, .5, 1, 1.2, 1.2][b], J = C - 5, jaw = half(J) + thick;
      const edge = y => { if (y <= J) return half(y) + thick; const q = (y - J) / (end - J + .5), hang = q >= 1 ? -1 : jaw * (b > 5 ? (1 - q * .3) * Math.sqrt(1 - q ** 3) : Math.sqrt(1 - q ** 2.4)); return y <= C ? Math.max(hang, half(y) + thick) : hang; };
      every(X - 16, X + 16, my - 5, Math.max(my + 2, end), (x, y) => { const u = Math.abs(x - X), g = strand(x, y); let on;
        const lip = y >= my - 3 && y <= my - 1 && u < 6.5 + (y - my) * .5 + g * 2 && u > .4, tail = y >= my - 1 && y <= my + 4 && u > 5 && u < Math.min(7.6 + g, half(Math.min(y, C - 1))); if (b === 2) on = lip || tail;
        else if (b === 3) on = lip || tail || y > my + 2 && u < 5.4 + (y - my) * .15 - Math.max(0, y - C) * .9;
        else { const line = my - 1 - Math.max(0, u - 7) * 1.5 - (b > 4 ? 1.5 : 0); on = lip || tail || y > line + g * 3 && u <= edge(y) + (b > 3 && y > C ? g * 1.6 : 0) && !(u < 4.8 && y >= my - 1 && y < my + (b > 4 ? 2.4 : 3.2)); if (b === 7 && y > C + 5 && u < (y - C - 5) * .6) on = false; }
        if (!on) return; if (b === 1) { if ((x * 3 + y * 5) % 4 < 2 || g > .1) at(x, y, mix(get(x, y), hair[3], .42)); return; }
        at(x, y, tone(hair, .56 - (x - X) / 34 + g * .95 - (y > C ? (y - C) * .025 : 0) - (y === my - 1 ? .12 : 0))); });
      if (b > 1) rows(28, my, [['.33333.', '.12222.'], ['3333333', '.12222.'], ['3333333', '.12222.'], ['3333333', '1112222'], ['3333333', '.12222.']][L.mouth], { 1: red[0], 2: red[1], 3: red[3] });
    }

    // ---- marks ----
    if (L.mark === 1) for (let j = 0; j < 9; j++) { at(X - 10 + j * .6, ey + 5 + j, skin[0]); at(X - 9 + j * .6, ey + 5 + j, skin[4]); }
    if (L.mark === 2) for (let j = -8; j < 9; j++) if (j < -2 || j > 2) { at(X + ex + 2 - j * .25, ey + j, skin[1]); at(X + ex + 3 - j * .25, ey + j, skin[4]); }
    if (L.mark === 5) { at(X - 7, my - 3, skin[5]); at(X - 6, my - 3, skin[4]); }
    if (L.mark === 6) every(X + 3, X + 14, ey + 2, C, (x, y) => { if (Math.abs(x - X) < half(y) && noise(x / 2.6, y / 2.6, 5) > .42 && Math.hypot((x - X - 10) / 6, (y - ey - 8) / 7) < 1) at(x, y, mix(get(x, y), noise(x / 1.4, y / 1.4, 9) > .5 ? LIP[0] : LIP[2], .55)); });

    // ---- hair ----
    if (S && !(covered && L.hat !== 5) || S && L.hat === 5 && long) {
      const top = T - (S === 3 || S === 11 ? 4 : S === 1 ? 1.4 : 2.6), W = A + (S === 1 ? .7 : wide - 1), line = u => ({ 1: ey - 10 + u * u * .012, 2: ey - 7, 3: ey - 9 + Math.sin(u * 1.4 + seed) * 1.4, 4: ey - 9 + Math.abs(u + 3) * .1, 5: ey - 11 + Math.abs(u) * .28, 6: ey - 11 + Math.abs(u) * .3, 7: ey - 12 + Math.abs(u) * .06, 8: ey - 12 + Math.abs(u + 5) * .5, 9: ey - 9, 10: ey - 11 + Math.abs(u) * .3, 11: ey - 9 + Math.sin(u * 2.3 + seed) * 2.4 }[S]);
      const ends = { 1: ey, 2: ey + 5, 3: ey + 8, 4: ey + 11, 5: ey + 19, 6: 60, 7: ey + 4, 8: ey + 16, 9: ey + 4, 10: ey + 9, 11: ey + 15 }[S];
      every(X - 20, X + 20, top, ends, (x, y) => { const u = x - X, d = Math.abs(u), g = strand(x, y), rag = S === 3 || S === 11 ? strand(x * 2, y * 3) * 5 : g * 1.2, w = y < M ? (W + rag) * Math.sqrt(Math.max(0, 1 - ((M - y) / (M - top + 1)) ** 2.4)) : W + rag * .8 + (y > ey + 10 ? .8 : 0); if (d > w) return;
        const side = d > (y < M ? half(Math.max(y, T + 3)) - (S === 1 ? 1.6 : 2.4) : Math.max(half(Math.min(y, C - 1)), y > C - 6 ? 8 + (y - C) * .3 : 0) - (long || S === 10 ? 1.4 : -.2)) && y < ends + g * 5; if (!(y < line(u) + g * 1.6 || side && y >= line(u) - 3)) return; if (S === 9 && y < T + 4 - g * 2 && d < 9) return;
        const ring = 1 - Math.min(1, Math.abs(y - (T + 3 + d * d * .035)) / 3); let l = .5 - u / 40 + g * 1.05 + ring * .24 - (y > M ? (y - M) * .008 : 0); if (S === 3) l += (noise(x / 2.2, y / 2.2, seed) - .5) * .7; if (S === 8 && Math.abs(u + 5) < 1 && y < ey - 9) l -= .4; if (S === 7) l += (noise(x / 9, y / 1.6, seed) - .5) * .4; at(x, y, tone(hair, l)); });
      every(X - A, X + A, ey - 12, ey - 4, (x, y) => { if (y > line(x - X) + 1 && y < line(x - X) + 2.4 && Math.abs(x - X) < half(y) - 2 && skin.includes(get(x, y))) at(x, y, mix(get(x, y), skin[4], .22)); }); // the shadow that the hair throws
      if (S === 10) for (const s of [-1, 1]) for (let y = ey + 9; y < 63; y++) { const q = (y - ey) % 5, w = 2.6 - Math.abs(q - 2) * .5, m = X + s * (A + .5 - Math.max(0, y - 50) * .15); for (let x = Math.round(m - w); x <= m + w; x++) at(x, y, tone(hair, .62 - (x - m) * s * .06 - (q === 0 ? .45 : 0) - (s > 0 ? .14 : 0) + ((x + y) % 3 ? 0 : -.12))); if (y > 59 && y < 62) for (let x = Math.round(m - 2); x <= m + 2; x++) at(x, y, dye[1]); }
    }

    // ---- headwear ----
    const cap = (top, w, line, pal, z = {}) => every(X - 22, X + 22, top, z.sides || line(0) + 6, (x, y) => { const u = x - X, d = Math.abs(u), W = y < M ? w * Math.sqrt(Math.max(0, 1 - ((M - y) / (M - top + 1)) ** (z.e || 2.3))) : w + (z.flare || 0) * (y - M); if (d > W || y > line(u) && !(z.sides && d > Math.max(half(clamp(y, T + 3, C - 1)) - 1 + (z.gap || 0), y > C - 4 ? z.neck || 0 : 0) && y < z.sides)) return; const l = .62 - u / (w * 2.6) - (y - M) * .012 + (noise(x / (z.fx || 4), y / (z.fy || 9), seed + 23) - .5) * (z.rough ?? .4); at(x, y, tone(pal, z.tex ? z.tex(x, y, l) : l)); });
    const H = L.hat;
    if (H === 1) { cap(T - 2.5, A + 1.8, () => ey - 9, LINEN, { sides: ey + 11, rough: .3 }); for (let j = 0; j < 6; j++) { at(X - A + j * 1.6, ey + 11 + j, LINEN[1]); at(X + A - j * 1.6, ey + 11 + j, LINEN[3]); } }
    if (H === 2) { cap(T - 5, A + 6, u => ey - 13 + u * u * .06, dye, { sides: 60, flare: .16, gap: 1.6, neck: 9 }); every(X - A - 2, X + A + 2, T, ey - 2, (x, y) => { const d = Math.abs(x - X), w = half(y); if (w > 0 && d < w && d > w - 3) dim(x, y, .3); }); }
    if (H === 4) cap(T - 3, A + 3, () => ey - 9, STEEL, { sides: 58, flare: .22, neck: 7, rough: .1, gap: .4, tex: (x, y, l) => l * .85 + ((x + (y & 1)) % 2 ? .13 : -.13) });
    if (H === 5) { cap(T - 6, A + 2.4, u => ey - 8, STEEL, { e: 1.7, rough: .12, tex: (x, y, l) => l + (Math.abs(x - X + 6) < 1.4 ? .3 : 0) }); every(X - A - 2, X + A + 2, ey - 10, ey - 7, (x, y) => at(x, y, tone(y > ey - 8 ? STEEL : GOLD, .7 - (x - X) / 36 - (y === ey - 8 ? .25 : 0)))); every(30, 33, ey - 8, ey + 6, (x, y) => at(x, y, STEEL[x - 29 + (y > ey + 5 ? 1 : 0)])); every(30, 33, ey + 7, ey + 7, (x, y) => dim(x, y, .4)); if (!long) for (const s of [-1, 1]) every(X + s * (A + 1) - 1.5, X + s * (A + 1) + 1.5, ey - 7, C + 1, (x, y) => at(x, y, STEEL[(s > 0 ? 3 : 1) + (x + (y & 1)) % 2])); }
    if (H === 6) { cap(T - 7, A + 2, () => ey - 10, DYE[8][1], { e: 2.8 }); every(X - 19, X + 19, ey - 13, ey - 8, (x, y) => { const u = (x - X) / 19, m = ey - 11 + u * u * 2.4; if (Math.abs(y - m) < 2.2 * Math.sqrt(1 - u * u * .9)) at(x, y, tone(DYE[8][1], .7 - u * .3 - (y > m ? .35 : 0))); }); for (let i = 0; i < 13; i++) { at(X + 9 + i * .5, ey - 13 - i, dye[i % 3 ? 1 : 2]); at(X + 10 + i * .6, ey - 13 - i, dye[0]); } }
    if (H === 7) cap(T - 3.5, A + 3.6, u => ey - 11 + u * u * .022, L.dye === 7 ? DYE[7][1] : LINEN, { sides: 63, flare: .2, neck: age > 40 || o.wed ? 5.5 : 9.5, gap: .4, fx: 3, fy: 14 });
    if (H === 8) { const t = DYE[L.dye === 6 ? 6 : 6][1]; cap(T - 8, A + 4.5, u => ey - 9 + Math.abs(u) * .06, t, { e: 2.6, rough: .1, tex: (x, y, l) => l + Math.sin((x - X) * .22 + (y - T) * .95) * .24 }); rows(30, ey - 14, ['.11.', '1RR2', '2RR3', '.23.'], { 1: GOLD[0], 2: GOLD[1], 3: GOLD[3], R: dye[1] }); }
    if (H === 3 || H === 9) { const y0 = H === 9 ? ey - 13 : ey - 11, w = A + (S && S !== 1 ? 2 : 1); every(X - w, X + w, H === 9 ? y0 - 7 : y0, y0 + (H === 9 ? 4 : 1), (x, y) => { const u = (x - X) / w, dy = y - y0 - Math.round((1 - u * u) * 1.6); if (dy > (H === 9 ? 3 : 1)) return; if (dy < 0) { if (H !== 9) return; const q = Math.abs(((x - X + 40) % 8) - 4); if (-dy > 6 - q * 2) return; } at(x, y, tone(GOLD, .74 - u * .42 + (dy === 0 ? .2 : 0) - (dy === 3 ? .3 : 0))); if (H === 9 && dy === 1 && (x - 3) % 6 === 0) { at(x, y, DYE[(x / 6 | 0) % 2][1][1]); at(x, y + 1, DYE[(x / 6 | 0) % 2][1][2]); } }); }
    if (H === 10) { every(X - 15, X + 15, T - 2, C + 1, (x, y) => { const w = y < T + 2 ? half(T + 2) - (T + 2 - y) * 2 : half(Math.min(y, C - 1)) + 1.2, u = x - X; if (Math.abs(u) > w || y >= ey - 2 && y <= ey + 3 && Math.abs(u) > 1.5 && Math.abs(u) < 10.5) return; const q = Math.sin((y + u * .3) * 1.1); at(x, y, tone(LINEN, .66 - u / 30 + (q > .75 ? -.35 : q * .08) - (y > my - 1 && y < my + 1 && Math.abs(u) < 5 ? .35 : 0))); }); every(X - 13, X + 13, ey - 13, ey - 11, (x, y) => at(x, y, tone(GOLD, .8 - (x - X) / 36 - (y === ey - 11 ? .3 : 0)))); for (const i of [-10, -5, 0, 5, 10]) { at(X + i, ey - 14, GOLD[1]); at(X + i + 1, ey - 14, GOLD[2]); at(X + i, ey - 15, GOLD[0]); at(X + i, ey - 16, GOLD[1]); } }

    if (o.dead) for (let i = 0; i < B.length; i++) { const c = B[i], g = (c & 255) * .3 + (c >> 8 & 255) * .55 + (c >> 16 & 255) * .15; B[i] = mix(c, (0xff000000 | (g * .92 + 16) << 16 | (g * .86 + 6) << 8 | g * .86 + 8) >>> 0, .82); }
    return B;
  }

  // what is behind the head
  function ground(B, at, every, k, seed) {
    const sky = SKY[k < 5 ? k : k === 5 ? 0 : 1], C = sky[1].map(int), n = C.length - 1, far = int(sky[2]);
    if (k === 8 || k === 7) { const wall = k === 8 ? ramp('#8d8798', '#716b82', '#575270', '#403c5a', '#2c2944') : ramp('#5f5670', '#483f5e', '#352e4c', '#26213a', '#1a172b'); every(0, 63, 0, 63, (x, y) => { const r = y / 8 | 0, u = (x + (r % 2) * 7 + (hash(r, seed) * 5 | 0)) % 14, v = y % 8, i = (x + (r % 2) * 7) / 14 | 0; at(x, y, u === 0 || v === 0 ? wall[4] : wall[clamp(Math.floor(1 + hash(i, r + seed) * 1.6 + noise(x / 3, y / 3, 4) + (x + y) / 75 - (v === 1 || u === 1 ? .8 : 0)), 0, 3)]); }); }
    if (k === 7) { const G = ['#e2543f', '#f3a43c', '#3f7fd0', '#6a4ab0', '#38a06a', '#f6d767', '#b8386a'].map(int); for (const m of [9, 54]) every(m - 7, m + 7, 3, 63, (x, y) => { const d = Math.abs(x - m); if (y < 14 && (d + 2) ** 2 + (14 - y) ** 2 > 90) return; if (d === 7 || y % 15 === 0 || d === 0) return at(x, y, NIGHT); const c = G[Math.floor(hash((x - m + 9) / 3 | 0, (y / 3 | 0) + seed * 3) * 7)]; at(x, y, (x + y) % 3 ? c : mix(c, d < 4 ? WHITE : NIGHT, .28)); }); return; }
    if (k === 8) return;
    every(0, 63, 0, 63, (x, y) => { const p = y / 50 * 14, i = p | 0, t = Math.min(1, (i + ((p - i) * 16 > DITHER[(y & 3) << 2 | x & 3] ? 1 : 0)) / 14) * n, j = Math.min(n - 1, t | 0); at(x, y, mix(C[j], C[j + 1], t - j)); });
    if (k === 3) for (let i = 0; i < 26; i++) at(hash(i, seed) * 64, hash(i, seed + 1) * 40, mix(C[n], WHITE, hash(i, 3))); else if (k !== 6) for (let i = 0; i < 4; i++) { const cx = hash(i, seed + 2) * 64, cy = 8 + hash(i, seed + 3) * 26, r = 7 + hash(i, 4) * 8; every(cx - r, cx + r, cy - 4, cy + 3, (x, y) => { const d = Math.hypot((x - cx) / r, (y - cy) / 3.6) + (noise(x / 3, y / 2, seed + i) - .5) * .7; if (d < .9) at(x, y, mix(C[n], y < cy ? WHITE : C[Math.max(0, n - 2)], y < cy ? .35 : .5)); }); }
    if (k === 6) { const P = Paint.PINE[0], Q = Paint.LEAF[0]; for (let i = 0; i < 9; i++) { const m = i * 8 + hash(i, seed) * 5 - 2, top = 6 + hash(i, seed + 1) * 16; every(m - 8, m + 8, top, 63, (x, y) => { const r = (y - top) % 7, w = 1 + (y - top) * .13 + r * .6; if (Math.abs(x - m) < w + noise(x, y, i) * 1.5) at(x, y, P[clamp(Math.floor(1 + r * .3 + (x - m) / 7 + noise(x, y, 2) * 1.5), 0, 4)]); }); } every(0, 63, 42, 63, (x, y) => { const g = noise(x / 3.5, y / 3, seed + 6); if (y > 46 + noise(x / 7, 1, seed) * 9 - 4) at(x, y, Q[clamp(Math.floor(g * 5 + (y - 48) / 14), 0, 4)]); }); return; }
    every(0, 63, 34, 63, (x, y) => { const t = 46 + (noise(x / 9, 1, seed) - .5) * 12; if (y > t) at(x, y, mix(far, C[n], y - t < 1 ? .35 : clamp((56 - y) / 30, 0, .25))); });
    if (k === 5) { const t = (x0, w, top) => { every(x0, x0 + w - 1, top, 58, (x, y) => at(x, y, mix(far, NIGHT, (x - x0) / w * .5 + .12))); for (let j = 0; j < w; j++) { const h = w - Math.abs(j - (w - 1) / 2) * 2; every(x0 + j, x0 + j, top - h, top, (x, y) => at(x, y, mix(int('#4a66a8'), NIGHT, j / w * .6))); } at(x0 + w / 2, top + 5, GOLD[1]); at(x0 + w / 2, top + 6, GOLD[2]); }; t(2, 7, 22); t(10, 5, 32); t(50, 9, 16); t(44, 5, 30); t(59, 5, 28); every(0, 63, 38, 60, (x, y) => { if (y > 38 + (x % 4 < 2 ? 0 : 2)) at(x, y, mix(far, NIGHT, .3)); }); }
  }

  // ---- the great names: how the chronicles describe them, or as near as anybody can guess ----
  // key: [name, look, year of birth or an age below 100, the words that call for the picture, from year, to year, woman]
  const l = (face, skin, style, hair, brows, lids, eye, nose, mouth, beard, mark, hat, wear, dye, back) => ({ face, skin, style, hair, brows, lids, eye, nose, mouth, beard, mark, hat, wear, dye, back });
  const GREAT = {
    patrick: ['Sir Patrick the Tall', l(2, 0, 5, 5, 0, 0, 0, 0, 1, 5, 0, 0, 4, 6, 5), 31, /Patrick the Tall|Sir Patrick/],
    // kings of England
    william1: ['King William the Conqueror', l(1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 0, 9, 2, 1, 5), 1028, /King William/, 1066, 1087], rufus: ['King William Rufus', l(3, 1, 8, 3, 3, 0, 4, 3, 4, 2, 0, 9, 6, 1, 0), 1057, /King (William|Rufus)|William Rufus/, 1087, 1100],
    henry1: ['King Henry the First', l(0, 0, 7, 4, 0, 0, 1, 0, 0, 4, 0, 9, 1, 0, 7), 1068, /King Henry/, 1100, 1135], stephen: ['King Stephen', l(0, 0, 4, 1, 4, 0, 0, 0, 1, 4, 0, 9, 1, 2, 4), 1094, /King Stephen/, 1135, 1154],
    henry2: ['King Henry the Second', l(1, 1, 1, 5, 3, 3, 4, 2, 0, 4, 3, 9, 1, 2, 5), 1133, /King Henry/, 1154, 1189], richard: ['King Richard the Lionheart', l(1, 1, 5, 5, 3, 3, 0, 0, 0, 4, 0, 9, 4, 1, 0), 1157, /King Richard|the Lionheart/, 1189, 1199],
    john: ['King John', l(3, 0, 5, 0, 3, 1, 1, 3, 4, 4, 0, 9, 6, 3, 4), 1166, /King John|Prince John/, 1185, 1216], henry3: ['King Henry the Third', l(0, 0, 4, 3, 4, 2, 0, 0, 1, 4, 0, 9, 6, 0, 7), 1207, /King Henry/, 1216, 1272],
    edward1: ['King Edward the First', l(2, 0, 5, 0, 3, 2, 1, 4, 2, 4, 0, 9, 3, 1, 4), 1239, /King Edward|Prince Edward/, 1258, 1307], edward2: ['King Edward the Second', l(0, 0, 3, 3, 2, 0, 0, 0, 1, 4, 0, 9, 6, 1, 1), 1284, /King Edward/, 1307, 1327],
    edward3: ['King Edward the Third', l(2, 0, 5, 3, 0, 0, 0, 0, 0, 7, 0, 9, 2, 0, 5), 1312, /King Edward/, 1327, 1377], richard2: ['King Richard the Second', l(5, 0, 4, 3, 2, 0, 4, 0, 3, 0, 0, 9, 6, 1, 7), 1367, /King Richard/, 1377, 1399],
    henry4: ['King Henry the Fourth', l(3, 1, 4, 5, 1, 0, 1, 2, 0, 7, 0, 9, 2, 1, 4), 1367, /King Henry/, 1399, 1413], henry5: ['King Henry the Fifth', l(2, 0, 2, 1, 0, 3, 1, 4, 0, 0, 1, 9, 6, 1, 5), 1386, /King Henry|Prince Hal/, 1400, 1422],
    henry6: ['King Henry the Sixth', l(0, 0, 2, 0, 4, 2, 1, 0, 1, 0, 0, 9, 2, 7, 7), 1421, /King Henry/, 1430, 1471], edgar: ['Edgar the Atheling', l(5, 0, 5, 3, 0, 0, 0, 0, 1, 0, 0, 3, 1, 2, 6), 1051, /Edgar the Atheling|the Atheling/, 1066, 1120],
    // others at home
    hereward: ['Hereward', l(1, 2, 11, 3, 1, 3, 4, 5, 0, 5, 1, 0, 7, 8, 6), 1035, /Hereward/, 1066, 1100], anselm: ['Archbishop Anselm', l(4, 0, 9, 6, 0, 0, 0, 0, 1, 0, 0, 0, 6, 6, 7), 1033, /Anselm/, 1090, 1110], wulfstan: ['Bishop Wulfstan', l(0, 1, 9, 7, 4, 0, 4, 2, 1, 0, 0, 0, 5, 8, 7), 1008, /Wulfstan/, 1066, 1095, 0, 'bishop'],
    matilda: ['The Empress Matilda', l(0, 0, 10, 2, 3, 3, 1, 0, 2, 0, 0, 9, 6, 1, 4), 1102, /Queen Matilda|the Empress|Matilda/, 1135, 1155, 1], eleanor: ['Queen Eleanor', l(5, 0, 6, 2, 2, 0, 4, 0, 1, 0, 0, 9, 6, 2, 7), 1122, /Queen Eleanor/, 1154, 1204, 1],
    becket: ['Archbishop Thomas Becket', l(2, 0, 9, 0, 0, 3, 1, 1, 0, 0, 0, 0, 6, 6, 7), 1119, /Becket|Archbishop Thomas/, 1154, 1171], montfort: ['Simon de Montfort', l(1, 2, 4, 0, 3, 3, 1, 1, 0, 4, 0, 4, 4, 1, 4), 1208, /Montfort/, 1238, 1266],
    tyler: ['Wat Tyler', l(1, 2, 11, 1, 1, 3, 1, 5, 2, 1, 1, 2, 7, 8, 0), 1341, /Wat Tyler|\bTyler\b/, 1378, 1382], ball: ['John Ball', l(4, 2, 9, 0, 3, 0, 2, 1, 4, 1, 0, 0, 5, 8, 8), 1338, /John Ball/, 1360, 1382],
    // the First Crusade
    godfrey: ['Duke Godfrey', l(2, 0, 5, 3, 0, 0, 0, 0, 0, 4, 0, 0, 4, 6, 0), 1060, /Godfrey/, 1095, 1100, 0, 'cross'], bohemond: ['Bohemond', l(1, 0, 1, 3, 0, 3, 0, 0, 1, 0, 0, 0, 3, 1, 5), 1054, /Bohemond/, 1095, 1111, 0, 'cross'],
    raymond: ['Count Raymond', l(4, 2, 7, 6, 3, 1, 1, 1, 2, 5, 4, 0, 4, 1, 0), 1041, /Raymond/, 1095, 1105, 0, 'cross'], curthose: ['Duke Robert', l(3, 1, 3, 1, 0, 0, 1, 3, 1, 4, 0, 5, 4, 6, 1), 1051, /Duke Robert/, 1087, 1106], hermit: ['Peter the Hermit', l(4, 2, 11, 6, 4, 0, 1, 4, 4, 6, 0, 0, 5, 8, 8), 1050, /Peter the Hermit/, 1095, 1115],
    alexius: ['The Emperor Alexius', l(0, 3, 5, 4, 2, 0, 1, 0, 0, 5, 0, 9, 6, 3, 7), 1056, /Alexius/, 1081, 1118], kerbogha: ['Kerbogha', l(1, 4, 5, 4, 3, 3, 1, 1, 2, 5, 0, 8, 6, 1, 0), 45, /Kerbogha/, 1096, 1102], firouz: ['Firouz', l(4, 3, 1, 4, 4, 1, 1, 1, 4, 4, 5, 8, 0, 2, 3), 40, /Firouz/, 1096, 1100], nasir: ['Nasir', l(1, 4, 5, 4, 3, 3, 5, 5, 2, 5, 2, 8, 7, 7, 0), 38, /Nasir/, 1095, 1100, 0, 'cross'],
    // the Third Crusade
    baldwin: ['King Baldwin the Leper', l(4, 0, 5, 3, 4, 0, 0, 0, 0, 0, 0, 10, 6, 6, 0), 1161, /King Baldwin|the Leper|\b[Tt]he King\b/, 1174, 1185, 0, 'cross'], saladin: ['Salah ad-Din', l(2, 3, 1, 4, 2, 2, 1, 1, 1, 4, 0, 8, 6, 2, 0), 1137, /Saladin|Salah ad-Din/, 1171, 1194], guy: ['Guy of Lusignan', l(0, 0, 5, 2, 4, 0, 4, 0, 1, 4, 0, 9, 4, 0, 1), 1150, /\bGuy\b/, 1180, 1195, 0, 'cross'],
    conrad: ['Conrad of Montferrat', l(1, 3, 7, 0, 3, 3, 1, 1, 4, 4, 0, 0, 6, 1, 5), 1146, /Conrad/, 1187, 1193, 0, 'cross'], balian: ['Balian of Ibelin', l(2, 2, 4, 0, 0, 0, 1, 0, 0, 5, 0, 4, 4, 4, 0), 1143, /Balian/, 1180, 1194, 0, 'cross'], tripoli: ['Count Raymond of Tripoli', l(4, 3, 4, 4, 0, 0, 1, 1, 0, 4, 0, 0, 1, 2, 0), 1140, /Raymond/, 1174, 1188, 0, 'cross'],
    adil: ['Al-Adil, the sultan’s brother', l(3, 3, 1, 4, 0, 0, 1, 1, 1, 5, 0, 8, 6, 0, 0), 1145, /[Aa]l-Adil/, 1174, 1195], sibylla: ['Queen Sibylla', l(5, 0, 6, 1, 2, 0, 2, 0, 0, 0, 0, 9, 6, 0, 7), 1160, /Sibylla/, 1180, 1191, 1], joan: ['Joan of Sicily', l(0, 0, 6, 5, 2, 0, 4, 0, 1, 0, 0, 3, 6, 2, 1), 1165, /\bJoan\b/, 1189, 1194, 1, 'cross'],
    berengaria: ['Berengaria of Navarre', l(5, 3, 10, 4, 2, 0, 1, 0, 0, 0, 0, 3, 6, 6, 7), 1165, /Berengaria/, 1190, 1200, 1], isabella: ['Queen Isabella', l(0, 0, 10, 3, 4, 0, 0, 3, 0, 0, 0, 9, 6, 4, 7), 1172, /Isabella/, 1188, 1195, 1, 'cross'], champagne: ['Henry of Champagne', l(0, 0, 4, 1, 0, 0, 0, 0, 1, 1, 0, 0, 4, 0, 1), 1166, /King Henry|Henry of Champagne/, 1191, 1197, 0, 'cross'],
    barbarossa: ['The Emperor Frederick', l(1, 1, 4, 5, 1, 0, 0, 2, 0, 6, 0, 9, 2, 1, 4), 1122, /Emperor Frederick/, 1155, 1190],
  };
  const order = Object.keys(GREAT);
  // the picture of somebody great, in a given year
  const great = (k, y) => { const g = GREAT[k]; return g && { id: 7000 + order.indexOf(k), sex: g[6] ? 'f' : 'm', age: g[2] < 100 ? g[2] : clamp(y - g[2], 16, 80), name: g[0], look: g[1], wed: 0, crown: 0, own: k === 'baldwin' ? 'leper' : '' }; };

  // who comes into an incident: great names first, then the heads of the other houses, the family, the soldiers and the villagers. At most three.
  // Static texts have Ediths and Walters of their own, so one of the family counts only if the incident is about them by number, or says "your son Edric" or "Edric, your brother"
  const RULED = order.slice(1, 16), PRINCE = /Prince (John|Edward|Hal)/, plain = n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), word = n => new RegExp(`(?<![\\w’])${plain(n)}(?!\\w)`), TIES = 'father|mother|son|daughter|brother|sister|wife|husband|grandfather|grandmother|grandson|granddaughter|uncle|aunt|nephew|niece|cousin|heir|kinsman|kinswoman';
  function cast(s, text, id = '', intro = '', most = 3) {
    const y = Game.year(s), out = [], D = Dynasty, now = RULED[D.reign(s)], add = p => { if (out.length < most && !out.some(x => x.name === p.name)) out.push(p); };
    for (const k of order) {
      const g = GREAT[k], at = text.search(g[3]); if (k !== intro && (at < 0 || g[4] && (y < g[4] || y > g[5]) || g[7] === 'cross' && !s.cross || g[7] === 'bishop' && !/[Bb]ishop/.test(text))) continue;
      if (RULED.includes(k) && k !== intro && (s.crown || k !== now && !(GREAT[now][3].test(text) ? '' : PRINCE.test(text) || y <= g[5]))) continue; add({ ...great(k, y), great: k, at: Math.max(0, at) });
    }
    for (const h of s.houses || []) { const p = h.people?.[0]; if (!p) continue; const n = D.styled(h, p), f = s.folk[{ ashbrook: 'osbern', hensworth: 'godgifu', arden: 'thorkill' }[h.id]]?.name, at = [n, f && (/ /.test(f) || text.includes(h.seat)) && f].filter(Boolean).map(x => text.search(word(x))).filter(i => i >= 0); if (at.length) add({ ...p, age: y - p.born, wed: 1, name: f || n, at: at[0] }); }
    const arg = String(id).split('~').slice(1), of = p => arg.includes(String(p.id));
    for (const p of s.kin || []) { if (p.id === s.head || y < p.born) continue; const at = text.search(of(p) ? word(p.name) : new RegExp(`\\b[Yy]our (?:\\w+ )?(?:${TIES}),? ${plain(p.name)}\\b|(?<![\\w’])${plain(p.name)}, your (?:\\w+ )?(?:${TIES})`)); if (at >= 0) add({ ...p, age: (p.dead || y) - p.born, wed: !!p.spouse, at }); }
    for (const m of s.ret?.men || []) if (!m.pat && of(m)) { const at = text.search(word(m.name)); if (at >= 0) add({ id: m.id + 500, sex: 'm', age: y - m.born, name: m.name, wed: 1, role: m.kind === 'knight' ? 'knight' : 'man', at }); }
    for (const f of s.serfs || []) if (of(f)) { const at = text.search(word(f.name)); if (at >= 0) add({ ...villager(s, f), name: f.name, at }); }
    return out.sort((a, b) => a.at - b.at);
  }
  const villager = (s, f) => ({ id: Math.floor(Tree.hash(f.name + (f.born || f.id)) * 9999), sex: f.sex, age: Folk.age(s, f), wed: !!f.sp, role: 'folk' });

  // ---- onto the screen. A face is painted once and kept ----
  const kept = new Map();
  function draw(cv) {
    const d = cv.dataset, key = `${d.id}|${d.sex}|${d.age}|${d.wed}|${d.crown}|${d.dead || ''}|${d.look || ''}|${d.great || ''}`; if (cv.done === key) return; cv.done = key;
    let im = kept.get(key); if (!im) { if (kept.size > 400) kept.clear(); const o = d.great ? { ...great(d.great, 1100), age: +d.age } : { id: +d.id, sex: d.sex, age: +d.age, wed: d.wed === '1', crown: d.crown === '1', dead: !!d.dead, look: d.look ? unpack(d.look) : null }; im = new ImageData(N, N); new Uint32Array(im.data.buffer).set(paint(o)); kept.set(key, im); }
    cv.width = cv.height = N; cv.getContext('2d').putImageData(im, 0, 0);
  }
  const KEYS = Object.keys(PARTS), pack = l => l ? KEYS.map(k => l[k] >= 0 ? l[k].toString(36) : '-').join('') : '', unpack = t => { const l = {}; KEYS.forEach((k, i) => { if (t[i] && t[i] !== '-') l[k] = parseInt(t[i], 36); }); return l; };
  // only choices that exist: a save can hold anything
  const clean = l => { const out = {}; if (l && typeof l === 'object') for (const k of KEYS) if (Number.isInteger(l[k]) && l[k] >= 0 && l[k] < PARTS[k][1].length) out[k] = l[k]; return Object.keys(out).length ? out : null; };
  // what people of a trade wear, unless they have a look of their own
  const ROLE = { folk: (p, b, h) => ({ wear: [0, 0, 5, 7][h % 4], hat: p.sex === 'f' ? [0, 7, 2, 7][h % 4] : [0, 0, 1, 2, 6][h % 5], dye: [2, 5, 8, 8, 0, 1][h % 6], back: [2, 6, 1, 6, 8][h % 5] }), man: (p, b, h) => ({ wear: [3, 3, 7, 0][h % 4], hat: [5, 4, 5, 0, 1][h % 5], back: [5, 4, 8, 0][h % 4] }), knight: (p, b, h) => ({ wear: [3, 4][h % 2], hat: [4, 5, 0][h % 3], back: 5 }) };
  // a face for the page. o: age, wed, dead, crown, great (a key of GREAT), role, big, alt
  function html(p, o = {}) {
    const look = p.face || p.look ? clean({ ...blood(p), ...p.look }) : null, own = look || !ROLE[o.role] ? look : (b => ({ ...b, ...ROLE[o.role](p, b, Math.floor(hash(p.id, 77) * 60)) }))(born(p));
    const who = o.great ? `data-great="${o.great}" data-id="0" data-age="${o.age}"` : `data-id="${p.id}" data-sex="${p.sex === 'f' ? 'f' : 'm'}" data-age="${Math.max(0, Math.round(o.age ?? 30))}" data-wed="${o.wed ? 1 : 0}" ${o.dead ? 'data-dead="1"' : ''} data-crown="${o.crown ? 1 : 0}" data-look="${pack(own)}"`;
    return `<canvas class="face${o.big ? ' large' : ''}" width="${N}" height="${N}" data-px="face" ${who} ${o.alt ? `role="img" aria-label="${o.alt}"` : 'aria-hidden="true"'}></canvas>`;
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // the people of an incident, with their names
  const row = (s, text, id, intro) => { const all = cast(s, text, id, intro); return all.length ? `<div class="cast">${all.map(p => `<figure>${html(p, p)}<figcaption>${esc(p.name)}</figcaption></figure>`).join('')}</div>` : ''; };

  // ---- what runs in the family ----
  // person.face holds eight figures, one for each of KIN: what the person has from a parent. It is written once, the first time that the person is seen
  const KIN = ['face', 'skin', 'hair', 'brows', 'lids', 'eye', 'nose', 'mouth'], blood = p => typeof p.face === 'string' && p.face.length === KIN.length ? clean(Object.fromEntries(KIN.map((k, i) => [k, parseInt(p.face[i], 36)]))) : null;
  function inherit(kin) {
    for (const p of kin) if (!p.face) give(p, 0);
    function give(p, deep) {
      const from = [p.dad, p.mum].map(id => id && kin.find(q => q.id === id)).filter(Boolean); if (deep < 40) for (const q of from) if (!q.face) give(q, deep + 1);
      const own = born(p), of = from.map(q => full(q)); // the other parent, who came from another house, gives the rest
      p.face = KIN.map((k, i) => { const q = of[Math.floor(old(p.id, 51 + i) * (of.length > 1 ? of.length : 1.6))], v = q ? q[k] : own[k]; return (k === 'hair' && v > 5 ? own[k] : v).toString(36); }).join('');
    }
  }

  // ---- the player's own choices ----
  const full = (p, o = {}) => ({ ...born(p), ...clean(p.look) }), shows = (p, k, age) => k === 'beard' ? age < 19 ? 'A beard shows from the age of 19' : '' : '';
  const turn = (p, k, n) => { const L = full(p), m = PARTS[k][1].length; L[k] = (L[k] + n + m) % m; return L; }, chance = (sex, n) => born({ id: n, sex });
  function editor(p, o = {}) { // o.top and o.end: the buttons above and below
    const L = full(p); return `${o.top || ''}<div class="mirror"><div class="pane">${html({ ...p, look: L }, { ...o, big: 1, alt: `Portrait of ${esc(p.name || 'your lord')}` })}</div><div class="traits">${KEYS.map(k => `<div><span>${PARTS[k][0]}</span><button class="plain sm" data-a="face" data-k="${k}" data-n="-1" aria-label="${PARTS[k][0]}: the one before">‹</button><b aria-live="polite">${PARTS[k][1][L[k]]}</b><button class="plain sm" data-a="face" data-k="${k}" data-n="1" aria-label="${PARTS[k][0]}: the next one">›</button>${shows(p, k, o.age ?? 30) ? `<small>${shows(p, k, o.age ?? 30)}</small>` : ''}</div>`).join('')}</div>
      <div class="btns"><button class="plain" data-a="face" data-k="any">Random face</button><button class="plain" data-a="face" data-k="first">${o.first || 'The first face again'}</button></div>${o.crown ? '<p class="quiet">While you wear the crown, it covers the headwear.</p>' : ''}</div>${o.end || ''}`;
  }
  return { N, PARTS, KEYS, GREAT, born, paint, draw, html, great, cast, row, villager, full, turn, chance, editor, inherit, KIN, pack, unpack, clean };
})();
if (typeof module !== 'undefined') { module.exports = Portrait; globalThis.Portrait = Portrait; }
