// Petty Lord: the picture of the fire minigame. Fifteen cottages (or stooks of corn, when a strip is burnt against the insects) at night, each in its own square, with flames, smoke, sparks, water and the chain of buckets.
// The rules are in feats.js. Three pictures lie on top of each other: the village, painted again only when a house changes; the fire, on every frame; and the people in front.
const Thatch = (() => {
  const W = 240, TOP = 24, ROW = 52, COL = 48, LANE = 20, H = TOP + ROW * 3 + LANE, K = 2;
  const hash = (a, b) => Stir.hash(a, b);
  const $ = q => document.querySelector(q), brush = c => (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  let was = '', state = [], drops = [], falls = [], corn = false;

  // where a house stands: the middle of its foot, its width, the height of its walls and of its roof
  const place = i => { const x = i % 5, y = Math.floor(i / 5); return corn ? { x: x * COL + 24 + Math.round(hash(i, 3) * 4 - 2), y: TOP + y * ROW + 47, w: 22, wall: 0, roof: 27, tip: 0 } : { x: x * COL + 24 + Math.round(hash(i, 3) * 4 - 2), y: TOP + y * ROW + 47, w: 31 + Math.floor(hash(i, 5) * 4), wall: 12 + Math.floor(hash(i, 6) * 3), roof: 17, tip: 7 }; };
  // how wide the roof is, j dots above its eaves
  const wide = (p, j) => corn ? Math.max(3, p.w * (1 - j / p.roof) ** .6) : p.w + 6 - (p.w - p.tip) * j / p.roof;

  // ---- the village ----
  const LOOK = { sky: ['#0d1330', '#1d2550', '#4a3a5e'], clouds: ['#6a6a96', '#474c7c', '#323a68', '#252c56'] };
  function house(R, i, k, snow) {
    const p = place(i), l = p.x - (p.w >> 1), e = p.y - p.wall, burnt = k >= 2 && k <= 4 ? k - 1 : 0, wet = k === 6, mud = hash(i, 8) > .5; R(l - 3, p.y, p.w + 7, 2, '#00000050');
    if (k === 5) { // a ruin
      R(l, p.y - 4, p.w, 4, '#2e2527'); R(l, p.y - 11, 3, 11, '#1a1315'); R(l + p.w - 3, p.y - 14, 3, 14, '#1a1315'); R(l + 11, p.y - 7, 2, 7, '#1a1315'); for (let j = 0; j < 12; j++) R(l + 2 + j, p.y - 13 + Math.floor(j * .8), 2, 2, '#241a1b'); R(l + 15, p.y - 6, 12, 3, '#3a2e2f'); for (let j = 0; j < 6; j++) R(l + 2 + hash(i, j + 20) * (p.w - 5), p.y - 3 + hash(j, i) * 3, 2, 1, j % 2 ? '#d8541f' : '#8c2f1a'); return;
    }
    const wall = burnt > 2 ? '#7a5238' : mud ? '#c79a5c' : '#d2a868', side = burnt > 2 ? '#553626' : '#94693a'; R(l, e, p.w, p.wall, wall); R(l + p.w - 4, e, 4, p.wall, side); for (const q of [0, 11, p.w - 5, p.w - 1]) R(l + q, e, 1, p.wall, '#4a3020'); R(l, e + 5, p.w, 1, '#4a3020');
    const d = hash(i, 9) > .5 ? 4 : p.w - 11; R(l + d, p.y - 9, 5, 9, '#241812'); const v = d < 9 ? p.w - 10 : 4; R(l + v, e + 3, 4, 4, '#3a2418'); R(l + v + 1, e + 3, 2, 3, '#1a1a2c');
    const a = wet ? '#5c5a50' : ['#b0823e', '#94682f', '#6b4524', '#3b2620'][burnt], b = wet ? '#4b4b48' : ['#8f6530', '#744d24', '#4d301b', '#2a1b1a'][burnt];
    for (let j = 0; j < p.roof; j++) { const w = Math.round(wide(p, j)); R(p.x - w / 2, e - j, w, 1, snow && !burnt && !wet && j > 3 ? (j % 5 ? '#aebcd0' : '#8d9cb8') : j % 4 === 3 ? b : a); if (j % 4 === 1) for (let n = 0; n < 4; n++) R(p.x - w / 2 + 3 + hash(i * 7 + j, n) * (w - 7), e - j, 1, 2, b); }
    R(p.x - p.tip / 2 - 1, e - p.roof - 1, p.tip + 2, 2, wet ? '#6d7f8c' : burnt > 1 ? '#1f1416' : '#6e4c26'); R(p.x - wide(p, 0) / 2, e + 1, wide(p, 0), 1, '#3a2618'); if (wet) for (let j = 0; j < 7; j++) R(l + 1 + hash(i, j + 30) * (p.w - 4), e - hash(j, i + 5) * 11, 2, 1, '#a9cfe4');
  }
  // the doors and windows that shine: somebody is awake, or the house is burning
  function lamp(R, i, k) { const p = place(i), l = p.x - (p.w >> 1), e = p.y - p.wall, d = hash(i, 9) > .5 ? 4 : p.w - 11, v = d < 9 ? p.w - 10 : 4, lit = k > 0 && k < 5; if (lit) R(l + d, p.y - 9, 5, 9, k > 1 ? '#ffc35a' : '#e8923a'); if (lit || k !== 5 && hash(i, 11) > .5) R(l + v + 1, e + 3, 2, 3, lit ? '#ffe07a' : '#e2a44a'); }
  // what stands between the houses
  function yard(R, i) { const p = place(i), x = p.x + (p.w >> 1) + 4, y = p.y, k = Math.floor(hash(i, 14) * 5); if (i % 5 === 4) return; if (k === 0) { R(x, y - 6, 5, 6, '#7a5230'); R(x, y - 5, 5, 1, '#3a2a20'); R(x, y - 2, 5, 1, '#3a2a20'); } else if (k === 1) for (let j = 0; j < 3; j++) R(x - 1 + j, y - 2 - j * 2, 8 - j * 2, 2, j % 2 ? '#8a6238' : '#6e4a2a'); else if (k === 2) { for (let j = 0; j < 3; j++) R(x + j * 3, y - 6, 1, 6, '#6e4a2a'); R(x - 1, y - 5, 9, 1, '#7d5836'); R(x - 1, y - 2, 9, 1, '#7d5836'); } else if (k === 3) { R(x + 2, y - 7, 2, 7, '#5a3c26'); R(x - 1, y - 13, 8, 7, '#3f6238'); R(x, y - 15, 5, 3, '#4d7442'); } }
  function stook(R, i, k) {
    const p = place(i), burnt = k >= 2 && k <= 4 ? k - 1 : 0, wet = k === 6; R(p.x - 13, p.y, 27, 2, '#00000050'); if (k === 5) { R(p.x - 11, p.y - 3, 22, 4, '#241a1b'); for (let j = 0; j < 7; j++) { R(p.x - 9 + j * 3, p.y - 4 - hash(i, j) * 5, 1, 5, '#1a1315'); if (j % 2) R(p.x - 9 + j * 3, p.y - 2, 2, 1, '#d8541f'); } return; }
    const a = wet ? '#6f6b56' : ['#d2a548', '#a87a34', '#6f4a26', '#3b2620'][burnt], b = wet ? '#56564c' : ['#a87c34', '#7d5626', '#4d301b', '#2a1b1a'][burnt]; for (let j = 0; j < 27; j++) { const w = j < 18 ? 22 - j * .75 : 9 + (j - 18) * .9; R(p.x - w / 2, p.y - j, w, 1, a); for (let n = 0; n < 5; n++) R(p.x - w / 2 + (n + .5) * w / 5, p.y - j, 1, 1, b); } R(p.x - 5, p.y - 18, 10, 2, '#6e4526'); if (wet) for (let j = 0; j < 6; j++) R(p.x - 7 + hash(i, j) * 14, p.y - 3 - hash(j, i) * 16, 2, 1, '#a9cfe4');
  }
  function village(cv, s) {
    const c = Pix.ctx(cv, K), R = brush(c), q = Game.season(s), snow = q === 3; Pix.sky(R, 0, 0, W, TOP + 12, LOOK.sky, { key: 'thatch', clouds: LOOK.clouds, t: 0, far: Scene.vista(q, TOP + 8, W, .4), deep: 4 });
    Scene.earth(q, 'thatch' + corn, TOP + 6, W, H - TOP - 6, () => 1); R(0, 0, W, H, '#0c143c5c'); R(0, TOP + 5, W, 4, '#182428');
    for (let y = 0; y < 3; y++) { const Y = TOP + y * ROW + 48; for (let x = 0; x < W; x += 3) R(x, Y + Math.round(hash(x, y) * 1.4), 3, 4, corn ? (x % 2 ? '#75612f' : '#6a572b') : snow ? '#77839f' : '#5d4a3c'); }
    R(0, H - 7, W, 7, '#2c5570'); for (let x = 0; x < W; x += 13) R(x + hash(x) * 6, H - 6 + hash(x, 2) * 4, 6, 1, '#6fa3bd'); R(0, H - 8, W, 1, '#2b3a2c'); // the stream
    state.forEach((k, i) => { if (corn) return stook(R, i, k); yard(R, i); house(R, i, k, snow); }); R(0, TOP + 7, W, H - TOP - 7, '#0c143c50'); if (!corn) state.forEach((k, i) => lamp(R, i, k));
  }

  // ---- the fire ----
  let puff = null, steam = null, gleam = null; const round = (n, stops) => { const v = document.createElement('canvas'); v.width = v.height = n; const c = v.getContext('2d'), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [a, k] of stops) g.addColorStop(a, k); c.fillStyle = g; c.fillRect(0, 0, n, n); return v; };
  const FLAME = [['#c22d12', 1], ['#f0641c', .8], ['#ffa62b', .57], ['#ffe07a', .32]];
  // a tongue of fire is as high as the highest of a few waves that run upwards at different speeds
  const wave = (i, x, t) => { const a = Math.sin(x * .55 + t * 7.3 + i * 2.1), b = Math.sin(x * .93 - t * 9.7 + i * 1.3), d = Math.sin(x * .31 + t * 4.1 + i * 4.7); return .62 + .2 * a + .16 * b + .14 * d; };
  function flames(R, i, u, t) { // u: 0 just caught, 1 nearly lost
    const p = place(i), e = p.y - p.wall, half = wide(p, 0) / 2, from = hash(i, 12) * 1.2 - .6, reach = half * Math.min(1, .3 + u * 1.5), mid = from * half * (1 - Math.min(1, .3 + u * 1.5)), tall = 7 + 24 * Math.min(1, u * 1.35);
    for (const [col, k] of FLAME) for (let x = Math.ceil(mid - reach); x < mid + reach; x++) {
      const o = (x - mid) / reach, m = Math.abs(x) * 2, j = corn ? p.roof * .5 : m > wide(p, p.roof - 1) ? Math.max(0, (p.w + 6 - m) / (p.w - p.tip) * p.roof) : p.roof - 1, h = tall * (1 - o * o * .8) * wave(i, x, t) * k, down = Math.min(j + (corn ? 8 : 1), (3 + u * 12) * k) * (corn ? 1 - o * o * .8 : 1); if (h > 1) R(p.x + x, e - j - h + down * .3, 1, h + down * .7, col);
    }
    if (u > .55 && !corn) for (const q of [-1, 1]) for (const [col, k] of FLAME) for (let x = 0; x < 5; x++) { const h = 11 * u * k * wave(i + 9, x + q * 5, t) * (1 - Math.abs(x - 2) / 4); R(p.x + q * 9 - 2 + x, p.y - 2 - h, 1, h, col); } // out of the door and the window
  }
  function smoke(c, i, u, t, n) { const p = place(i), top = p.y - p.wall - p.roof - 4; for (let j = 0; j < n; j++) { const v = (t * .34 + j / n + hash(i, 40)) % 1, z = 9 + v * 24, x = p.x + v * 26 + Math.sin(v * 5 + i + j) * 4; c.globalAlpha = Math.sin(v * Math.PI) * .72 * u; c.drawImage(puff, x - z / 2, top - v * 48 - z / 2, z, z); } c.globalAlpha = 1; }
  function sparks(R, i, t, n) { const p = place(i); for (let j = 0; j < n; j++) { const v = (t * (.5 + hash(j, i) * .4) + hash(i, j + 50)) % 1; R(p.x - 12 + hash(j, i + 60) * 24 + v * 22 + Math.sin(v * 9 + j) * 3, p.y - p.wall - 14 - v * 50, 1, 1, v < .5 ? '#ffe07a' : v < .8 ? '#ff8a2c' : '#a8401e'); } }
  function fire(cv, run, t) {
    const c = cv.getContext('2d'); if (cv.width !== W * K) { cv.width = W * K; cv.height = H * K; } puff ??= round(48, [[0, '#8b8590f0'], [.5, '#6d6876b8'], [1, '#54506000']]); steam ??= round(32, [[0, '#f2f6fae0'], [.5, '#dfe7eea0'], [1, '#d0dae400']]); gleam ??= round(96, [[0, '#ff9a3cb0'], [.4, '#ff6a1e58'], [1, '#ff5a1400']]);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(K, 0, 0, K, 0, 0); const R = brush(c), on = run.c.map(v => v > 0 ? Math.min(1, v / run.burn) : 0);
    on.forEach((u, i) => { if (!u) return; const p = place(i), z = 46 + u * 48; c.globalAlpha = .45 + u * .3 + Math.sin(t * 5 + i) * .03; c.drawImage(gleam, p.x - z / 2, p.y - 16 - z / 2, z, z); }); c.globalAlpha = 1;
    on.forEach((u, i) => { if (u) { smoke(c, i, .45 + u * .55, t, 7); flames(R, i, u, t); sparks(R, i, t, Math.round(2 + u * 6)); } else if (run.c[i] < 0) smoke(c, i, .6, t, 4); });
    for (const f of falls) { const v = (run.t - f.t) / .8, p = place(f.i); for (let j = 0; j < 22; j++) { const a = hash(j, f.i) * 6.28, r = v * (10 + hash(f.i, j) * 24); R(p.x + Math.cos(a) * r, p.y - 10 - Math.abs(Math.sin(a)) * r + v * v * 14, 1 + (v < .4), 1 + (v < .4), v < .5 ? '#ffd75e' : '#e0561f'); } } falls = falls.filter(f => run.t - f.t < .8);
    for (const d of drops) { const v = run.t - d.t, p = place(d.i), y = p.y - p.wall - 14; if (v < .5) for (let j = 0; j < 26; j++) { const a = -Math.PI * hash(j, d.i), s = 34 + hash(d.i, j) * 40; R(p.x + Math.cos(a) * s * v, y + Math.sin(a) * s * v + 130 * v * v, 2, j % 3 ? 2 : 3, j % 3 ? '#8fc6e6' : '#e6f4fb'); } for (let j = 0; j < 5; j++) { const z = 8 + v * 22; c.globalAlpha = Math.max(0, .85 - v * .77); c.drawImage(steam, p.x - 12 + j * 6 + v * 5 - z / 2, y - v * 26 - hash(j, 4) * 8 - z / 2, z, z); } c.globalAlpha = 1; } drops = drops.filter(d => run.t - d.t < 1.1);
  }

  // ---- the chain, along the stream ----
  const COATS = ['#8e5aa0', '#a5542f', '#4672a8', '#5a9b45', '#b98338', '#7c3b34', '#6b7a8c', '#c0693a'];
  function chain(cv, t) { const c = Pix.ctx(cv, K, false), R = brush(c); c.clearRect(0, 0, W, LANE); for (let i = 0; i < 9; i++) { const x = 8 + i * 27; Stir.man(R, x, 13, COATS[i % 8], i % 3 === 1 ? 'gown' : '', t, 1, false, i + 1); const v = (t * .9 + i * .37) % 1; if (i < 8) { const a = x + 5 + v * 18, y = 9 - Math.sin(v * Math.PI) * 3; R(a, y, 4, 3, '#8a5a34'); R(a, y, 4, 1, '#8fc6e6'); } } }

  const stage = (run, i) => { const v = run.c[i]; return v < 0 ? 5 : v > 0 ? 1 + Math.min(3, Math.floor(v / run.burn * 4)) : run.wet[i] > 0 ? 6 : 0; }; // 0 whole, 1 to 4 on fire, 5 lost, 6 wet
  const SAY = ['', 'on fire', 'on fire', 'on fire, nearly lost', 'on fire, nearly lost', 'lost', 'wet'], thing = f => f === 'insects' ? 'stook' : 'cottage';
  const name = (i, k) => `${corn ? 'Stook' : 'Cottage'} ${i % 5 + 1} in row ${Math.floor(i / 5) + 1}${SAY[k] ? `, ${SAY[k]}` : ''}`;
  function view(run, ev) { corn = ev === 'insects'; was = ''; state = run.c.map((_, i) => stage(run, i)); return `<div class="thatch"><canvas id="feat-cv" class="scene" width="${W}" height="${H}" role="img" aria-label="${corn ? 'Fifteen stooks of corn' : 'Fifteen cottages with thatched roofs'}, at night"></canvas><canvas id="thatch-fire" width="${W * K}" height="${H * K}" aria-hidden="true"></canvas><canvas id="thatch-men" width="${W}" height="${LANE}" aria-hidden="true"></canvas><div class="roofs">${run.c.map((_, i) => `<button data-cell="${i}" aria-label="${name(i, state[i])}"></button>`).join('')}</div></div>`; }
  function frame(run, s) {
    const cv = $('#feat-cv'), f = $('#thatch-fire'), m = $('#thatch-men'); if (!cv || !f || !m) return; const t = Stir.now(), now = run.c.map((_, i) => stage(run, i)), key = now.join();
    if (key !== was || !cv.dataset.on) { now.forEach((k, i) => { if (k === state[i] && was) return; if (k === 5 && was) falls.push({ i, t: run.t }); const b = $(`[data-cell="${i}"]`); if (b) b.setAttribute('aria-label', name(i, k)); }); state = now; was = key; cv.dataset.on = 1; village(cv, s); }
    fire(f, run, t); chain(m, t);
  }
  return { view, frame, thing, splash: (run, i) => drops.push({ i, t: run.t }), start() { was = ''; drops = []; falls = []; } };
})();

