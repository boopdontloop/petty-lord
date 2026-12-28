// Petty Lord: the fine brushes. Skies, clouds, mountains, trees, grass and water are painted here once, at the full size of the picture, and kept.
// Measures are in the dots of the picture, as everywhere else; k is how many fine dots go into one of them. Light falls from the top left; shade is cool.
const Paint = (() => {
  const int = c => { if (typeof c === 'number') return c; const n = parseInt(c.slice(1, 7), 16); return (0xff000000 | (n & 255) << 16 | n & 0xff00 | n >> 16) >>> 0; };
  const mix = (a, b, f) => { f = f < 0 ? 0 : f > 1 ? 1 : f; const g = 1 - f; return (0xff000000 | ((a >> 16 & 255) * g + (b >> 16 & 255) * f) << 16 | ((a >> 8 & 255) * g + (b >> 8 & 255) * f) << 8 | (a & 255) * g + (b & 255) * f) >>> 0; };
  const hash = (a, b = 0) => { let n = Math.imul((a | 0) + 1, 374761393) + Math.imul((b | 0) + 7, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 8 & 0xffff) / 65536; };
  const noise = (x, y, s = 0) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), r = Y * 57 + s * 131, p = hash(X, r), q = hash(X, r + 57); return (p + (hash(X + 1, r) - p) * u) * (1 - v) + (q + (hash(X + 1, r + 57) - q) * u) * v; };
  const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const ramp = (...c) => c.map(x => typeof x === 'string' ? int(x) : x);

  function make(w, h, k, draw) {
    const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), B = new Uint32Array(W * H), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    draw(brushes(B, W, H, k)); const c = cv.getContext('2d'), im = c.createImageData(W, H); new Uint32Array(im.data.buffer).set(B); c.putImageData(im, 0, 0); return cv;
  }

  function brushes(B, W, H, k) {
    const dot = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = c; };
    const box = (x, y, w, h, c) => { if (typeof c === 'string') c = int(c); const X = Math.round(x * k), Y = Math.round(y * k), x1 = Math.min(W, X + Math.max(1, Math.round(w * k))), y1 = Math.min(H, Y + Math.max(1, Math.round(h * k))); for (let j = Math.max(0, Y); j < y1; j++) for (let i = Math.max(0, X); i < x1; i++) B[j * W + i] = c; };
    // the sky: bands of colour that melt into each other dot by dot
    function sky(cols, y1, bands = 22) { const C = cols.map(int), n = C.length - 1, E = Math.round(y1 * k), T = Array.from({ length: bands + 1 }, (_, i) => { const p = i / bands * n, j = Math.min(n - 1, p | 0); return mix(C[j], C[j + 1], p - j); }); for (let y = 0; y < Math.min(H, E); y++) { const p = y / E * bands, i = p | 0, f = (p - i) * 16; for (let x = 0; x < W; x++) B[y * W + x] = T[f > DITHER[(y & 3) << 2 | x & 3] ? i + 1 : i]; } }
    function sun(cx, cy, r, core, glow, far) { const X = cx * k, Y = cy * k, R = r * k, G = far * k, a = int(core), b = int(glow); for (let y = Math.max(0, Y - G | 0); y < Math.min(H, Y + G); y++) for (let x = Math.max(0, X - G | 0); x < Math.min(W, X + G); x++) { const d = Math.hypot(x - X, (y - Y) * 1.15); if (d > G) continue; const i = y * W + x; if (d < R) B[i] = a; else { const f = 1 - (d - R) / (G - R), q = Math.floor(f * f * 9 + DITHER[(y & 3) << 2 | x & 3] / 16) / 9; B[i] = mix(B[i], b, q * .85); } } }
    // one round lump, lit from the top left. pal runs from light to dark
    function lump(cx, cy, rx, ry, pal, seed = 0, rough = .3, lift = 0, fine = 2.2, floor = 1e9) {
      const X = cx * k, Y = cy * k, P = rx * k, Q = ry * k, n = pal.length, e = 1 + rough; floor *= k;
      for (let y = Math.max(0, Math.floor(Y - Q * e)); y <= Math.min(H - 1, Y + Q * e, floor); y++) for (let x = Math.max(0, Math.floor(X - P * e)); x <= Math.min(W - 1, X + P * e); x++) {
        const a = (x - X) / P, b = (y - Y) / Q, d = a * a + b * b; if (d > e * e) continue; const g = noise(x / fine, y / fine, seed); if (d > (1 + (g - .5) * 2 * rough) ** 2) continue;
        const l = -a * .38 - b * .72 + (g - .5) * .75 + lift; let i = Math.floor((.56 - l * .62) * n); B[y * W + x] = pal[i < 0 ? 0 : i >= n ? n - 1 : i];
      }
    }
    // a heap of cloud on a flat foot. pal: light, body, shade, deep shade
    function heap(cx, foot, w, h, pal, seed = 1) {
      const n = Math.max(5, Math.round(w / h * 5)), L = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, top = (1 - u * u) ** .7 * (.55 + hash(i, seed) * .55); for (let j = 0; j < 3; j++) { const v = j / 3, r = h * (.17 + hash(i * 3 + j, seed + 5) * .15) * (1.15 - v * .35); L.push([cx + u * w / 2 + (hash(i + j * 9, seed + 9) - .5) * h * .3, foot - Math.max(r * .4, top * h * (.25 + v * .75) - r * .3), r, v]); } }
      L.sort((a, b) => a[1] - b[1]); for (const [x, y, r, v] of L) lump(x, y, r * 1.18, r, pal, seed + Math.round(x), .1, (foot - y) / h * .5 - .28, 3.4 * k / 3 + r * k * .16, foot);
      for (let i = 0; i < w / 5; i++) box(cx - w / 2 + hash(i, seed + 3) * w * .9, foot + hash(i, seed + 4) * h * .12, 3 + hash(i, seed + 6) * w * .12, 1 / k + (i % 2) / k, pal[pal.length - 1 - i % 2]);
    }
    // a long thin evening cloud
    function wisp(cx, cy, w, h, pal, seed = 1) { for (let i = 0; i < 7; i++) { const u = hash(i, seed) - .5, r = w * (.16 + hash(i, seed + 1) * .2); lump(cx + u * w * .75, cy + (hash(i, seed + 2) - .5) * h, r, h * (.2 + hash(i, seed + 3) * .2), pal, seed + i, .22, .1, 4); } }
    // a mountain of broken faces. haze: the colour of the air, thicker towards the foot
    function peak(cx, foot, w, h, pal, haze, seed = 1, thick = .75) {
      const X = cx * k, F = foot * k, P = w * k / 2, Q = h * k, n = pal.length; haze = typeof haze === 'string' ? int(haze) : haze;
      for (let x = Math.max(0, X - P | 0); x < Math.min(W, X + P); x++) { const a = (x - X) / P, top = F - Q * ((1 - Math.abs(a)) ** 1.25 * .86 + (noise(x / (P * .13), 1, seed) - .5) * .2 * (1 - Math.abs(a)) + (noise(x / (P * .035), 2, seed) - .5) * .07);
        for (let y = Math.max(0, Math.floor(top)); y < Math.min(H, F); y++) { const d = y - (F - Q), spine = (noise(d / (Q * .11), 3, seed) - .5) * P * .32 + (noise(d / (Q * .03), 5, seed) - .5) * P * .06, s = x - X - spine < 0 ? 1 : -1, g = noise((x + s * d * .75) / (P * .1), d / (Q * .34), seed + 7), t = noise((x - s * d * .5) / (P * .045), d / (Q * .12), seed + 9), i = Math.floor((.5 - s * .24 + (g - .5) * .62 + (t - .5) * .34) * n); B[y * W + x] = mix(pal[i < 0 ? 0 : i >= n ? n - 1 : i], haze, Math.max(0, d / Q) ** 1.5 * thick); } }
    }
    // rolling ground. top(x) is its edge. pal: rim, light, body, shade
    function land(top, foot, pal, seed = 1, o = {}) {
      const [rim, lit, body, dim, deep = dim] = pal, z = k * (o.grain || 1); for (let x = 0; x < W; x++) { const t = top(x / k) * k + (o.shaggy ? (noise(x / 2.3, 4, seed) - .5) * o.shaggy * k : 0), E = Math.min(H, foot * k); for (let y = Math.max(0, Math.round(t)); y < E; y++) { const d = (y - t) / k, D = (y - t) / Math.max(1, foot * k - t), g = noise(x / (13 * z), y / (4 * z), seed) * .42 + noise(x / (2.4 * z), y / (.9 * z), seed + 1) * .38 + hash(x >> 1, y >> 1) * .2, v = g + (o.fade ?? .18) * (D - .4); B[y * W + x] = d < .45 ? rim : v > .8 ? deep : v > .63 ? dim : v > .36 ? body : lit; } }
      for (let i = 0; i < W * (o.tufts ?? 1) / 5; i++) { const x = hash(i, seed + 21) * W / k, t = top(x), y = t + 1.5 + hash(i, seed + 22) ** .8 * (Math.min(foot, H / k) - t - 1), s = .7 + (y - t) / (foot - t) * .7; tuft(x, y, s * 1.5, [rim, lit, dim], i); }
    }
    function tuft(x, y, h, c, n = 0) { const X = Math.round(x * k), Y = Math.round(y * k), z = h * k; for (let i = -2; i <= 2; i++) { const l = z * (.55 + hash(i + n, 31) * .55) * (1 - Math.abs(i) * .14); for (let j = 0; j < l; j++) dot(X + i * Math.max(1, k >> 1) + Math.round(i * j / l * 1.3), Y - j, c[j > l * .6 ? 0 : j > l * .25 ? 1 : 2]); } }
    // tall grass and leaves close to the eye, along the lower edge
    function front(y, h, pal, seed = 1, gap = () => 1) { for (let i = 0; i < W / 1.6; i++) { const X = hash(i, seed) * W, l = h * k * (.35 + hash(i, seed + 1) * .75) * gap(X / k), b = (hash(i, seed + 2) - .5) * 1.5, c = pal[Math.floor(hash(i, seed + 3) * pal.length)]; for (let j = 0; j < l; j++) { const x = Math.round(X + b * j * j / (l + 1)); dot(x, Math.round(y * k) - j, c); if (j < l * .55) dot(x + 1, Math.round(y * k) - j, c); } } }
    function trunk(x, foot, w, h, pal, lean = 0) { const a = Math.round((x - w / 2) * k), n = Math.max(2, Math.round(w * k)); for (let j = 0; j < h * k; j++) { const f = 1 - j / (h * k), g = Math.round(f < .12 ? 0 : 0) + (j < k ? k - j >> 1 : 0), o = Math.round(lean * j / h); for (let i = -g; i < n + g; i++) { const u = i / n; dot(a + i + o, Math.round(foot * k) - 1 - j, pal[u < .3 ? 0 : u < .66 || hash(a + i, j >> 2) < .3 ? 1 : 2]); } } }
    // a leafy tree in clumps: pal has five greens, bark three browns. Bare in winter, with snow on the boughs
    function tree(x, foot, w, h, pal, bark, seed = 1, bare = false, snow = '#eef4f8') {
      if (bare) { const sn = int(snow), arm = (X, Y, a, l, t) => { const n = Math.max(1, Math.round(l * k)); for (let j = 0; j < n; j++) { const px = Math.round(X * k + Math.cos(a) * j), py = Math.round(Y * k + Math.sin(a) * j), r = Math.max(1, Math.round(t * k * (1 - j / n * .5))); for (let i = 0; i < r; i++) dot(px + i, py, bark[i ? 2 : 1]); if (Math.abs(Math.cos(a)) > .45 && hash(j >> 1, seed) < .8) dot(px, py - 1, sn); } const ex = X + Math.cos(a) * l, ey = Y + Math.sin(a) * l; if (l > 1.6) { const s = hash(Math.round(ex * 9), Math.round(ey * 9) + seed); arm(ex, ey, a - .32 - s * .35, l * .68, t * .6); arm(ex, ey, a + .6 - s * .3, l * .62, t * .6); if (s > .4) arm(X + (ex - X) * .55, Y + (ey - Y) * .55, a + (s > .7 ? .9 : -.9), l * .5, t * .5); } }; trunk(x, foot, w * .13, h * .3, bark); arm(x - w * .05, foot - h * .28, -1.57, h * .26, w * .11); return; }
      trunk(x, foot, w * .13, h * .5, bark); for (const s of [-1, 1]) for (let j = 0; j < h * .2 * k; j++) { const X = Math.round((x + s * j / k * .7) * k), Y = Math.round((foot - h * .28) * k - j); for (let i = 0; i < Math.max(1, w * .05 * k); i++) dot(X + i, Y, bark[s < 0 ? 1 : 2]); }
      const n = 13, L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hash(i, seed) * .6, q = i < 8 ? .62 + hash(i, seed + 1) * .3 : hash(i, seed + 1) * .45; L.push([x + Math.cos(a) * q * w * .4, foot - h * .64 + Math.sin(a) * q * h * .3, .155 + hash(i, seed + 2) * .06]); } L.push([x, foot - h * .7, .25]); L.sort((a, b) => a[1] - b[1]);
      lump(x, foot - h * .62, w * .42, h * .32, pal.slice(-2), seed + 50, .22, -.2); for (const [X, Y, r] of L) lump(X, Y, r * w * 1.08, r * h * .86, pal, seed + Math.round(X * 3), .24, (foot - h * .62 - Y) / h * 1.25 + (x - X) / w * .5, 1.9 * k / 3 + .6);
    }
    function bush(x, foot, w, h, pal, seed = 1, spots) { const n = Math.max(3, Math.round(w / h * 3)); for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, j = i % 2; lump(x + u * w * .8, foot - h * (.3 + (.25 - u * u) * 1.1 + j * .1), h * .34, h * .36, pal, seed + i, .26, j * .15 - .05, 2, foot); } for (let i = 0; i < w; i++) { box(x - w * .45 + hash(i, seed + 7) * w * .9, foot - 1 / k, 2 / k, 1 / k, pal[pal.length - 1]); if (spots && i % 2) box(x - w * .4 + hash(i, seed + 8) * w * .8, foot - h * (.25 + hash(i, seed + 9) * .5), 1 / k + .2, 1 / k + .2, spots); } }
    // a fir: boughs in layers, light on their tops, dark under them
    function pine(x, foot, w, h, pal, seed = 1, snow) {
      const X = x * k, F = Math.round(foot * k), Q = h * k, P = w * k / 2, rows = Math.max(4, Math.round(h / 2.6)), n = pal.length; for (let j = 0; j < Q * .1; j++) for (let i = -1; i < Math.max(1, P * .16); i++) dot(Math.round(X + i), F - j, pal[n - 1]);
      for (let y = 0; y < Q * .94; y++) { const u = y / (Q * .94), r = u * rows, f = r - Math.floor(r), half = P * (.06 + u * .8) * (.45 + f * .75); for (let x1 = Math.floor(-half - 2); x1 <= half + 2; x1++) { const e = noise((X + x1) / 1.7, y / 2.6 + Math.abs(x1) * .16, seed); if (Math.abs(x1) > half * (.62 + e * .62)) continue; const i = Math.floor((.32 + f * .42 + x1 / (half + 1) * .26 + (e - .5) * .55) * n); dot(Math.round(X + x1), Math.round(F - Q + y), snow && f > .28 && f < .72 && e > .38 ? snow : pal[i < 0 ? 0 : i >= n ? n - 1 : i]); } }
    }
    function water(y0, y1, pal, seed = 1) { const [glint, lit, body, deep] = pal; for (let y = Math.max(0, Math.round(y0 * k)); y < Math.min(H, y1 * k); y++) { const u = (y / k - y0) / (y1 - y0); for (let x = 0; x < W; x++) { const g = noise(x / (k * (3 + u * 5)), y / (k * (.35 + u * .5)), seed); B[y * W + x] = g > .83 ? glint : g > .62 ? lit : g > .3 - u * .06 ? body : deep; } } }
    // a strip of ploughland, leaning by lean dots. kind: 0 standing corn, 1 bare earth in furrows. ear: the colour of the tips
    function strip(x, y, w, h, lean, col, ear, kind) { col = int(col); ear = int(ear); const dim = mix(col, 0xff4a2438, .34), deep = mix(col, 0xff4a2438, .58), lit = mix(col, 0xffc8f4ff, .32); for (let j = 0; j < h * k; j++) { const X = Math.round((x + lean * (1 - j / (h * k))) * k), Y = Math.round(y * k) + j, n = Math.round(w * k); for (let i = 0; i < n; i++) { const e = i < 1 || i > n - 2; let c; if (kind) { const f = i % (k + 2); c = f === 0 ? deep : f === 1 ? dim : f === 2 && hash(i, j >> 1) < .6 ? lit : col; } else { const g = noise(i / 1.6, j / (k * .9), X & 7), b = j % (k * 3) / (k * 3); c = g > .74 - (b < .4 ? .16 : 0) ? ear : g + b * .42 > .92 ? deep : g + b * .42 > .72 ? dim : g < .28 ? lit : col; } dot(X + i, Y, e ? deep : c); } } }
    // melt everything painted so far towards one colour, between two heights
    function mist(c, y0, y1, a, b) { c = int(c); for (let y = Math.max(0, Math.round(y0 * k)); y < Math.min(H, y1 * k); y++) { const u = (y / k - y0) / (y1 - y0), q = a + (b - a) * u; for (let x = 0; x < W; x++) { const i = y * W + x; if (B[i] >>> 24) B[i] = mix(B[i], c, Math.floor(q * 12 + DITHER[(y & 3) << 2 | x & 3] / 16) / 12); } } }
    return { W, H, k, w: W / k, h: H / k, B, dot, box, strip, sky, sun, lump, heap, wisp, peak, land, tuft, front, trunk, tree, bush, pine, water, mist };
  }

  // ---- colours for the four seasons: leaves from light to dark, firs, bark ----
  const LEAF = [ramp('#d7ec7a', '#a5cf58', '#6ba650', '#3d7a4c', '#235148'), ramp('#c9df62', '#8dbb4a', '#548e47', '#2c6549', '#184443'), ramp('#ffd873', '#f0a044', '#d06a35', '#93403a', '#572c42'), ramp('#ffffff', '#dfe9f2', '#a9bccf', '#7288a4', '#4a5d7e')];
  const PINE = [ramp('#7fb87c', '#4c8f6c', '#2c6a5e', '#1b4a4d', '#12343f'), ramp('#6fa873', '#3f8066', '#245e5a', '#174449', '#0f2f3b'), ramp('#a8925c', '#74703f', '#4a5445', '#353c47', '#282a3d'), ramp('#7d9aa8', '#557687', '#3b5a70', '#2b445d', '#1f3249')];
  const BARK = [ramp('#a87a56', '#6f4a3c', '#3f2c33'), ramp('#a87a56', '#6f4a3c', '#3f2c33'), ramp('#b0704c', '#6b3f38', '#3b2433'), ramp('#8d7f80', '#5a5160', '#38344a')];
  return { make, int, mix, hash, noise, ramp, LEAF, PINE, BARK };
})();
if (typeof module !== 'undefined') { module.exports = Paint; globalThis.Paint = Paint; }
