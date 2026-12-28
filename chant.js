// Petty Lord: the picture of the chant minigame. A church by candlelight with four singers, one for each note, a priest, and the lord at the lectern; and under it the line in the old way of writing music: square notes on four lines.
// The rules are in feats.js. A note of the choir fades from the page once it has been sung, so that it still has to be remembered; the notes that the player gets right stay.
const Chant = (() => {
  const W = 240, H = 124, SW = 240, SH = 50, FLOOR = 90;
  const $ = q => document.querySelector(q), hash = (a, b) => Stir.hash(a, b), brush = c => (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const COL = ['#c2503a', '#d79a2e', '#4f9a5c', '#4c7cc4'], PALE = ['#f0a08c', '#ffd98a', '#a6dba8', '#a9c8f4'], NAME = ['Do', 'Re', 'Fa', 'La'];
  const SAID = { 3: 'Ky ri e', 4: 'Mi se re re', 5: 'Glo ri a Pa tri', 6: 'Do na no bis pa cem', 7: 'Ky ri e e le i son' }, words = n => (SAID[n] || Array(n).fill('a').join(' ')).split(' ');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, time = () => performance.now() / 1000;
  let len = 3, voice = [], page = [], motes = [], wrong = -9, drawn = '';

  // ---- the church, painted once ----
  const BAYS = [[30, 23], [120, 32], [210, 23]], PILLARS = [62, 178];
  function church(g) {
    const { k, dot, mix, int } = { ...g, mix: Paint.mix, int: Paint.int }, stone = ['#a79a94', '#8d8285', '#746b76', '#5c5566', '#443f54'].map(int), dark = int('#1a1730'), warm = int('#ffb45e');
    const lamps = [[62, 60, 44], [178, 60, 44], [108, 66, 30], [132, 66, 30]], glow = (x, y) => Math.min(.55, lamps.reduce((n, [a, b, r]) => n + Math.max(0, 1 - Math.hypot(x - a, y - b) / r) * .5, 0));
    for (let Y = 0; Y < g.H; Y++) for (let X = 0; X < g.W; X++) {
      const x = X / k, y = Y / k; let c;
      if (y < FLOOR) {
        const bay = BAYS.find(([m, r]) => Math.abs(x - m) < r), [m, r] = bay || [0, 1], top = 46 - (m === 120 ? 12 : 8), d = bay ? y > top ? 0 : Math.hypot(x - m, y - top) - r : 9, inside = bay && (y > top || d < 0), edge = bay && !inside && d < 5 || bay && inside && y > top && r - Math.abs(x - m) < 0;
        const row = Math.floor(y / 6), off = row % 2 * 5.5, col = Math.floor((x + off) / 11), seam = y % 6 < .5 || (x + off) % 11 < .5, tone = hash(col, row + (inside ? 40 : 0)), grain = Paint.noise(X / 3, Y / 3, 4);
        let i = (inside ? 2.4 : 1.2) + tone * .9 + (grain - .5) * 1.1 + (seam ? 1.2 : 0) - (y < 14 ? -1 + y / 14 : 0);
        if (edge) { const a = Math.atan2(y - top, x - m), v = Math.floor(a * r / 5.2); i = .5 + (v % 2 ? .7 : 0) + (d < 1 ? 1.5 : 0); }
        if (inside && y <= top && d > -2.5) i += 1; c = stone[Math.max(0, Math.min(4, Math.round(i)))]; c = mix(c, dark, inside ? .42 : .3); c = mix(c, warm, glow(x, y) * .5);
      } else { // the floor: tiles that run towards the altar
        const v = (y - FLOOR) / (H - FLOOR), z = 1 / (.25 + v), u = Math.floor((x - 120) * z / 14 + 50), w = Math.floor(z * 7), odd = (u + w) % 2; c = mix(int(odd ? '#8a6a5c' : '#5d5060'), dark, .42 - v * .16 + Paint.noise(X / 2, Y / 2, 9) * .12); c = mix(c, warm, Math.max(0, .3 - Math.abs(x - 120) / 500 - v * .16));
      }
      dot(X, Y, c);
    }
    // the windows: a tall one over the altar, and one in each side bay
    const pane = (m, y0, w, h, seed) => { for (let Y = 0; Y < h * k; Y++) for (let X = 0; X < w * k; X++) { const x = X / k - w / 2, y = Y / k, r = w / 2; if (y < r && Math.hypot(x, y - r) > r) continue; const rim = Math.abs(x) > r - 1.2 || y < r && Math.hypot(x, y - r) > r - 1.2 || y > h - 1.2, lead = Math.abs(x) < .3 || y % 6 < .5 || Math.abs((x + y) % 7) < .45, n = Math.floor(hash(Math.floor((x + 20) / 3), Math.floor(y / 6) * 3 + (Math.floor((x + y) / 7) & 3) + seed) * 6); dot(Math.round((m - w / 2) * k) + X, Math.round(y0 * k) + Y, rim ? int('#2a2438') : lead ? int('#332b4a') : mix(int(['#3f74d8', '#d8483c', '#f0b83c', '#48a868', '#7d58c0', '#bfe0f4'][n]), 0xffffffff, .12 + .3 * (1 - y / h))); } };
    pane(120, 9, 20, 40, 1); pane(30, 26, 11, 28, 7); pane(210, 26, 11, 28, 13);
    // figure of a saint in the great window
    for (const [x, y, w, h, c] of [[115, 17, 10, 9, '#2a2438'], [115.5, 17.5, 9, 8, '#ffd75e'], [117.5, 19, 5, 6, '#7a4a2e'], [118.5, 19.5, 3, 4, '#f3c9a2'], [118, 23, 4, 2.5, '#7a4a2e'], [114, 26, 12, 20, '#2a2438'], [114.5, 26, 11, 19.5, '#c23a3a'], [117.5, 26, 5, 19.5, '#f0e4c8'], [119.5, 26, 1, 19.5, '#c9b48c'], [115, 32, 4, 3, '#f3c9a2'], [121, 31, 4, 5, '#fff3c0'], [122.5, 32, 1, 3, '#c23a3a'], [121.5, 33, 3, 1, '#c23a3a']]) g.box(x, y, w, h, c);
    // light that falls through it
    for (let Y = 40 * k; Y < H * k; Y++) for (let X = 0; X < g.W; X++) { const y = Y / k, u = (X / k - 120 - (y - 40) * .34) / (9 + (y - 40) * .2); if (Math.abs(u) > 1) continue; const i = Y * g.W + X, a = .13 * (1 - Math.abs(u)) + (y > FLOOR ? .09 : 0), c = int(['#d8685c', '#f0c86c', '#8fb4f0'][Math.floor((u + 1) * 1.49)]); g.B[i] = mix(g.B[i], c, a); }
    // pillars
    for (const m of PILLARS) { for (let Y = 18 * k; Y < (FLOOR + 3) * k; Y++) for (let X = -5 * k; X < 5 * k; X++) { const u = X / k / 5, i = Math.max(0, Math.min(4, Math.round(1.4 + u * 1.7 + (Paint.noise(X / 2, Y / 5, m) - .5) * 1.4 + (Y % (13 * k) === 0 ? 1 : 0)))); dot(m * k + X, Y, mix(mix(stone[i], dark, .14), warm, glow(m, Y / k) * .4)); } for (const [y, w, h, c] of [[16, 16, 3, '#b8aaa0'], [19, 13, 2, '#7d7280'], [FLOOR, 14, 2, '#95898c'], [FLOOR + 2, 17, 3, '#6d6473']]) g.box(m - w / 2, y, w, h, c); }
    // the altar
    g.box(97, 85, 46, 4, '#6d6170'); g.box(93, 88, 54, 4, '#584e60'); g.box(103, 73, 34, 13, '#e9dfcb'); g.box(103, 73, 34, 2, '#fff8e6'); g.box(116, 75, 8, 11, '#a5342c'); g.box(119, 77, 2, 7, '#ffd75e'); g.box(117, 79, 6, 1, '#ffd75e'); for (let x = 104; x < 137; x += 3) g.box(x, 84, 1, 2, '#c9a24a'); g.box(119, 62, 2, 11, '#e0b040'); g.box(116, 65, 8, 2, '#ffd75e');
    // the beams of the roof
    g.box(0, 0, W, 3, '#231a22'); for (let x = 6; x < W; x += 19) g.box(x, 0, 5, 6, '#3a2920');
  }

  // ---- what moves ----
  const CANDLES = [[104.5, 66, 7], [111, 68, 5], [128, 68, 5], [134.5, 66, 7], [62, 57, 0], [178, 57, 0]];
  function candles(R, c, t) {
    for (const [i, [x, y, h]] of CANDLES.entries()) { const a = still ? 0 : Math.sin(t * 7 + i * 2) * .5 + Math.sin(t * 11.3 + i) * .5; if (h) { R(x - 1, y, 2, h, '#f4e9cf'); R(x - 2, y + h, 4, 1, '#c9a24a'); } else { R(x - 6, y + 4, 12, 2, '#c9a24a'); R(x - 1, y + 6, 2, 3, '#8a6a30'); for (const q of [-5, 0, 4]) R(x + q, y, 2, 4, '#f4e9cf'); }
      for (const q of h ? [0] : [-4, 1, 5]) { const z = 3 + (a + q * .1 > .3 ? 1 : 0); R(x - 1 + q, y - z, 2, z, '#ff9a3c'); R(x - 1 + q + (a > 0 ? 1 : 0), y - z + 1, 1, z - 1, '#ffe9a0'); }
      c.globalAlpha = .1 + a * .015; c.fillStyle = '#ffc870'; for (const r of [6, 11]) { c.beginPath(); c.arc(x, y - 1, h ? r : r + 4, 0, 7); c.fill(); } c.globalAlpha = 1; }
  }
  const X0 = [30, 86, 154, 210], HAIR = ['#4b2e1e', '#c9c2b4', '#a8622c', '#2a2024'], SKIN = ['#e3b18a', '#edc4a0', '#e8b890', '#c98f66'], ROBE = ['#4a3a34', '#5a5a6a', '#6a4a34', '#3a3a52'], DIM = ['#32262a', '#43435a', '#4c342a', '#28283e'];
  // one singer, seen from the front, with a book. k: how loud (0 to 1)
  function monk(R, c, i, t, k) {
    const x = X0[i], up = k > 0 ? 1 : 0, y = FLOOR + 20 - (still ? 0 : Math.round(Math.sin(t * 1.3 + i * 1.7) * .5)), s = SKIN[i], low = DIM[i], r = ROBE[i];
    if (k > 0) { c.globalAlpha = .1 * k; c.fillStyle = PALE[i]; for (const q of [12, 16, 20, 24, 28]) { c.beginPath(); c.ellipse(x, y - 24, q, q * 1.15, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
    R(x - 11, y + 1, 23, 2, '#16122480');
    R(x - 9, y - 24, 19, 25, r); R(x - 7, y - 26, 15, 3, r); R(x - 10, y - 8, 21, 9, r); R(x + 6, y - 24, 4, 25, low); R(x - 6, y - 7, 1, 8, low); R(x, y - 9, 1, 10, low); R(x - 3, y - 24, 1, 6, low); // the habit
    R(x - 5, y - 27, 11, 4, low); R(x - 4, y - 24, 9, 2, r); R(x - 5, y - 23, 3, 22, COL[i]); R(x + 3, y - 23, 3, 22, COL[i]); R(x - 5, y - 3, 3, 1, '#ffd75e'); R(x + 3, y - 3, 3, 1, '#ffd75e'); // the hood, and a stole in the colour of the note
    const h = y - 41 - up; R(x - 5, h + 2, 11, 12, s); R(x - 4, h + 13, 9, 2, s); R(x + 4, h + 4, 2, 9, '#00000022'); R(x - 6, h + 6, 1, 3, s); R(x + 6, h + 6, 1, 3, s); // the head
    R(x - 6, h + 2, 13, 3, HAIR[i]); R(x - 6, h + 4, 2, 3, HAIR[i]); R(x + 5, h + 4, 2, 3, HAIR[i]); R(x - 4, h, 9, 2, s); R(x - 3, h - 1, 7, 1, s); // the tonsure
    const lid = up || !still && (t * .37 + i * .31) % 1 < .04; for (const q of [-3, 2]) { R(x + q, h + 6, 2, 1, HAIR[i]); if (lid) R(x + q, h + 8, 2, 1, '#7a4a38'); else { R(x + q, h + 7, 2, 2, '#fff6e6'); R(x + q + (q < 0 ? 1 : 0), h + 7, 1, 2, '#2a2030'); } }
    R(x, h + 8, 1, 2, '#b97a5a'); if (i === 1) { R(x - 5, h + 11, 11, 3, HAIR[i]); R(x - 4, h + 14, 9, 3, HAIR[i]); } if (i === 3) R(x - 4, h + 11, 9, 3, '#8a6250');
    if (up) { const o = k > .5 ? 3 : 2; R(x - 1, h + 11, 3, o, '#4a1518'); R(x - 1, h + 11 + o - 1, 3, 1, '#b8524a'); } else R(x - 1, h + 12, 3, 1, '#8c4a3e');
    const b = y - 17 - up * 2; R(x - 10, b + 2, 4, 5, r); R(x + 7, b + 2, 4, 5, low); R(x - 8, b, 8, 7, '#7a3b2c'); R(x + 1, b, 8, 7, '#7a3b2c'); R(x - 7, b, 7, 5, '#f3e8cc'); R(x + 1, b, 7, 5, '#f3e8cc'); for (const q of [1, 3]) { R(x - 6, b + q, 5, 1, '#b5a684'); R(x + 2, b + q, 5, 1, '#b5a684'); } R(x - 8, b + 5, 2, 2, s); R(x + 7, b + 5, 2, 2, s); // the book
  }
  // the priest at the altar: his hand goes as high as the note
  function priest(R, n, t) { const x = 120, y = FLOOR + 2; R(x - 7, y - 19, 15, 19, '#efe6d2'); R(x - 8, y - 17, 17, 12, '#a83a30'); R(x - 1, y - 17, 3, 12, '#ffd75e'); R(x - 3, y - 20, 7, 2, '#ffd75e'); R(x - 3, y - 28, 7, 8, '#e3b18a'); R(x - 4, y - 29, 9, 3, '#8d8a88'); R(x - 4, y - 27, 1, 3, '#8d8a88'); R(x + 4, y - 27, 1, 3, '#8d8a88'); R(x - 2, y - 25, 1, 1, '#2a2030'); R(x + 2, y - 25, 1, 1, '#2a2030'); R(x - 1, y - 22, 3, 1, '#8c4a3e');
    const a = n < 0 ? 6 : 10 + n * 5; R(x + 7, y - 16 - Math.max(0, a - 10), 3, Math.max(5, a - 5), '#c24a3e'); R(x + 7, y - 19 - Math.max(0, a - 10), 3, 3, '#e3b18a'); R(x - 11, y - 14, 4, 3, '#c24a3e'); R(x - 13, y - 14, 2, 3, '#e3b18a'); }
  // the lord, from behind, at the lectern
  function lord(R, sings, bad) { const x = 120, y = H + 5; R(x - 13, y - 21, 26, 3, '#7d5232'); R(x - 11, y - 25, 22, 4, '#f3e8cc'); R(x - 1, y - 25, 1, 4, '#b5a684'); R(x - 9, y - 17, 19, 18, '#2f4a80'); R(x - 11, y - 14, 23, 15, '#2f4a80'); R(x + 6, y - 15, 5, 16, '#22365f'); R(x - 8, y - 18, 17, 3, '#e9dfcb'); for (const q of [-6, -1, 4]) R(x + q, y - 17, 1, 2, '#3a3040'); const h = y - 30 + (bad ? 2 : sings ? -1 : 0); R(x - 5, h, 11, 12, '#6e4526'); R(x - 6, h + 2, 13, 7, '#6e4526'); R(x - 4, h + 1, 5, 1, '#94643a'); R(x - 6, h + 3, 13, 2, '#e0b040'); R(x - 3, h + 3, 1, 1, '#c2503a'); R(x + 3, h + 3, 1, 1, '#4c7cc4'); }
  // a square note
  const neume = (R, x, y, c, d) => { R(x - 2, y - 2, 5, 5, c); R(x - 2, y - 2, 5, 1, d); };

  function frame(run, listening) {
    const cv = $('#feat-cv'); if (!cv || !run) return; const c = Pix.ctx(cv, 2, true), R = brush(c), t = Stir.now(), T = time(); c.clearRect(0, 0, W, H); Pix.stamp('church', 0, 0, W, H, church);
    voice = voice.filter(v => T < v.t + v.d + .12); const loud = i => voice.reduce((m, v) => v.n === i ? Math.max(m, Math.min(1, (v.t + v.d + .12 - T) / .16, (T - v.t) / .05 + .4)) : m, 0), now = voice[voice.length - 1];
    candles(R, c, t); priest(R, now ? now.n : -1, t); for (let i = 0; i < 4; i++) monk(R, c, i, t, loud(i)); lord(R, !listening && !!now, T - wrong < .7);
    motes = motes.filter(m => T - m.t < 1.5); for (const m of motes) { const v = (T - m.t) / 1.5, x = X0[m.n] + 9 + v * 9 + (still ? 0 : Math.sin(v * 7 + m.t) * 3), y = FLOOR - 16 - v * 40; c.globalAlpha = Math.min(1, (1 - v) * 1.6); neume(R, x, y, m.bad ? '#b0342c' : COL[m.n], m.bad ? '#f0857a' : PALE[m.n]); if (m.t * 10 % 2 < 1) { R(x + 3, y - 4, 5, 5, m.bad ? '#b0342c' : COL[m.n]); R(x + 2, y - 4, 1, 6, m.bad ? '#b0342c' : COL[m.n]); } c.globalAlpha = 1; }
    score(run, T, listening);
  }

  // ---- the page ----
  const LINE = [27, 21, 15, 9], AT = [30, 27, 21, 15], INK = '#3a1f1c', LEAF = '#f0e2bd', blend = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  function score(run, t, listening) {
    const cv = $('#chant-page'); if (!cv) return; const n = len, L = page.map(p => { const age = t - p.t, f = p.kind === 'heard' ? Math.max(0, Math.min(1, 1 - (age - p.d) / .35)) : p.kind === 'bad' ? Math.max(0, Math.min(1, 1 - (age - .6) / .4)) : 1; return { ...p, f: Math.round(f * 8) / 8 }; }).filter(p => p.f > 0), key = [n, run.round, listening, run.at, ...L.map(p => [p.i, p.n, p.kind, p.f].join(':'))].join('|'); if (key === drawn && cv.dataset.on) return; drawn = key; cv.dataset.on = 1;
    const c = Pix.ctx(cv, 3, true), R = brush(c); c.clearRect(0, 0, SW, SH); Pix.stamp('leaf', 0, 0, SW, SH, g => { const A = ['#f7ecca', '#efe0b8', '#e4d0a0', '#cfb582'].map(Paint.int); for (let y = 0; y < g.H; y++) for (let x = 0; x < g.W; x++) { const e = Math.min(x, y, g.W - 1 - x, g.H - 1 - y) / g.k, v = Paint.noise(x / 17, y / 11, 3) * .7 + Paint.noise(x / 3, y / 2, 5) * .5 + Math.max(0, 1 - e / 5) * .7; g.dot(x, y, A[v > 1.25 ? 3 : v > .85 ? 2 : v > .5 ? 1 : 0]); } });
    for (const y of LINE) R(10, y, SW - 20, 1, '#b8483a'); R(10, 9, 1, 19, '#b8483a'); R(SW - 11, 9, 1, 19, '#b8483a'); // four red lines
    R(15, 17, 2, 9, INK); R(18, 18, 3, 3, INK); R(18, 22, 3, 3, INK); // the clef: the line between its two dots is Fa
    const w = words(n), step = (SW - 52) / n, X = i => Math.round(38 + step * (i + .5) - step * .15); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = "600 9px 'Lord Text',sans-serif";
    w.forEach((q, i) => { const on = L.find(p => p.i === i); c.fillStyle = on?.kind === 'bad' ? '#b0342c' : on ? INK : '#9a8460'; c.fillText(q, X(i), 45); if (i < n - 1 && !/^[A-Z]/.test(w[i + 1]) && !(n === 6 && [1, 3].includes(i)) && !(n === 7 && i === 2)) R((X(i) + X(i + 1)) / 2 - 1, 42, 3, 1, '#9a8460'); if (!listening && i === run.at) R(X(i) - 4, 47, 9, 1, '#b8483a'); });
    for (const p of L) { const ink = p.kind === 'bad' ? '#c2281e' : INK, a = blend(LEAF, ink, p.f), x = X(p.i), y = AT[p.n]; R(x - 4, y - 2, 8, 6, a); R(x - 4, y - 3, 2, 1, a); R(x + 2, y + 4, 2, 1, a); if (p.kind !== 'bad') R(x - 3, y - 1, 6, 4, blend(LEAF, COL[p.n], p.f)); }
  }
  // the same note, small, for its button
  const glyph = n => `<svg viewBox="0 0 38 30" width="57" height="45" aria-hidden="true" shape-rendering="crispEdges"><path d="M0 0h38v30H0z" fill="#f0e2bd"/>${[4, 10, 16, 22].map(y => `<path d="M2 ${y}h34" stroke="#b8483a"/>`).join('')}<path d="M5 12v8M8 14h3M8 18h3" stroke="${INK}" stroke-width="2"/><rect x="20" y="${[22, 19, 13, 7][n]}" width="8" height="6" fill="${COL[n]}" stroke="${INK}"/></svg>`;
  const view = () => `<div class="chant"><canvas id="feat-cv" class="scene" width="${W}" height="${H}" role="img" aria-label="Four singers in a church by candlelight. Each of them holds one note"></canvas><canvas id="chant-page" width="${SW}" height="${SH}" aria-hidden="true"></canvas><div class="bells">${NAME.map((n, i) => `<button data-note="${i}" style="--note:${COL[i]}" disabled>${glyph(i)}<b>${n}</b></button>`).join('')}</div></div>`;
  return { view, frame, start(n = 3) { len = n; voice = []; page = []; motes = []; wrong = -9; drawn = ''; },
    line(n) { len = n; page = []; }, // the choir begins: a new line, or the same one again
    // note n sounds for d seconds in place i of the line. kind: 'heard' from the choir, 'mine' from the player, 'bad' if it was the wrong one
    sung(n, i, d, kind) { const t = time(); voice.push({ n, t, d }); motes.push({ n, t, bad: kind === 'bad' }); page = page.filter(p => p.i !== i); page.push({ n, i, t, d, kind }); if (kind === 'bad') wrong = t; } };
})();
