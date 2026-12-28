// Petty Lord: the 32-bit look. Every picture is still drawn as small coloured blocks, on a hidden canvas. This file then develops it onto the visible one at two or three times the size:
// slanted edges are rounded off, close colours melt into each other, and every shape gets light from the top left, shade below, and a little grain. Writing is added last, sharp.
const Pix = (() => {
  const kept = new WeakMap(), node = typeof document === 'undefined';
  const GRAIN = new Int8Array(64 * 64); for (let i = 0, n = 7; i < GRAIN.length; i++) { n = Math.imul(n ^ n >>> 13, 1274126177) + i | 0; GRAIN[i] = ((n >>> 9) & 15) - 7; }
  const NEAR = 26; // two colours whose red, green and blue differ by no more than this altogether belong to the same surface
  const far = (a, b) => { const r = (a & 255) - (b & 255), g = (a >> 8 & 255) - (b >> 8 & 255), l = (a >> 16 & 255) - (b >> 16 & 255); return (r < 0 ? -r : r) + (g < 0 ? -g : g) + (l < 0 ? -l : l) > NEAR; };

  // enlarge by 2 or 3, and round off the steps in slanted lines (the Scale2x and Scale3x rules)
  function grow(src, w, h, k) {
    const W = w * k, out = new Uint32Array(W * h * k);
    for (let y = 0; y < h; y++) { const up = y ? -w : 0, dn = y < h - 1 ? w : 0;
      for (let x = 0; x < w; x++) {
        const i = y * w + x, E = src[i], L = x ? -1 : 0, Q = x < w - 1 ? 1 : 0, B = src[i + up], D = src[i + L], F = src[i + Q], H = src[i + dn]; let o = y * k * W + x * k;
        if (B === H || D === F) { for (let j = 0; j < k; j++, o += W) for (let n = 0; n < k; n++) out[o + n] = E; continue; }
        if (k === 2) { out[o] = D === B ? D : E; out[o + 1] = B === F ? F : E; out[o + W] = D === H ? D : E; out[o + W + 1] = H === F ? F : E; continue; }
        const A = src[i + up + L], C = src[i + up + Q], G = src[i + dn + L], I = src[i + dn + Q];
        out[o] = D === B ? D : E; out[o + 1] = D === B && E !== C || B === F && E !== A ? B : E; out[o + 2] = B === F ? F : E; o += W;
        out[o] = D === B && E !== G || D === H && E !== A ? D : E; out[o + 1] = E; out[o + 2] = B === F && E !== I || H === F && E !== C ? F : E; o += W;
        out[o] = D === H ? D : E; out[o + 1] = D === H && E !== I || H === F && E !== G ? H : E; out[o + 2] = H === F ? F : E;
      } }
    return out;
  }
  // join dots of nearly the same colour into shapes, so that light falls over a whole roof or face and not over each column by itself.
  // kind: 0 a thing, 1 a speck, 2 ground or wall, 3 sky. fall: the light at the top left and shade at the bottom right of a thing. dark: the shadow at its foot
  // what a thing is made of, by its colour: 1 stone, 2 tiles, 3 wood or thatch, 4 grass, 5 water
  function stuff(e) { const r = e & 255, g = e >> 8 & 255, b = e >> 16 & 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b); return hi < 70 || lo > 214 ? 0 : b > r * 1.6 && g > b * .68 ? 5 : g > r * 1.05 && g > b * 1.12 ? 4 : hi - lo < 52 && r >= b - 22 ? 1 : r > g * 1.42 ? 2 : r > g && g > b * 1.12 ? 3 : hi - lo < 40 ? 1 : 0; }
  let room = 0, up, num, own, x0, x1, y0, y1, kind, fall, dark, mat;
  // own: how many of a shape's dots have a colour of the ground. soil: the colours of the ground, walls and sky in this picture. A corner of the ground that somebody cuts off by walking past is still ground, or its light would jump
  function shapes(src, w, h, soil, pale, near) {
    const n = w * h; if (n > room) { room = n; up = new Int32Array(n); num = new Int32Array(n); own = new Int32Array(n); x0 = new Int16Array(n); x1 = new Int16Array(n); y0 = new Int16Array(n); y1 = new Int16Array(n); kind = new Uint8Array(n); fall = new Int8Array(n); dark = new Uint8Array(n); mat = new Uint8Array(n); }
    for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const e = src[i]; up[i] = i; num[i] = own[i] = 0; if (!(e >>> 24)) continue; const l = x ? src[i - 1] : 0, u = y ? src[i - w] : 0; let r = i;
      if (l === e || l >>> 24 && !far(l, e)) r = up[i] = up[i - 1];
      if ((u === e || u >>> 24 && !far(u, e)) && !(r !== i && src[i - w - 1] === e && l === e && u === e)) { let p = i - w; while (up[p] !== p) p = up[p] = up[up[p]]; let q = r; while (up[q] !== q) q = up[q] = up[up[q]]; if (p < q) up[q] = up[i] = p; else up[p] = up[i] = q; }
    }
    for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { let r = i; while (up[r] !== r) r = up[r]; up[i] = r; if (!num[r]++) { x0[r] = x1[r] = x; y0[r] = y1[r] = y; } else { if (x < x0[r]) x0[r] = x; else if (x > x1[r]) x1[r] = x; y1[r] = y; } }
    if (soil.size > 3000) soil.clear(); for (let i = 0; i < n; i++) if (up[i] === i && num[i] > n * .04 && x1[i] - x0[i] + 1 > w * .45) for (let j = i, k = y0[i] < 4 ? 3 : 2, was = 0; j < n; j += 3) if (src[j] !== was && up[j] === i) { was = src[j]; if (!soil.has(was)) soil.set(was, k); }
    for (let i = 0, was = 0, hit = 0; i < n; i++) { const e = src[i]; if (e !== was) { was = e; hit = soil.has(e) ? 1 : 0; } if (hit) own[up[i]]++; }
    for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const r = up[i], W = x1[r] - x0[r] + 1, H = y1[r] - y0[r] + 1, k = kind[i] = num[r] < 3 ? 1 : own[r] * 2 > num[r] && (soil.get(src[r]) || 2) || (W > w * .45 && num[r] > n * .04 ? y0[r] < 4 ? 3 : 2 : 0); dark[i] = 0;
      mat[i] = k === 3 || num[r] < 46 && k !== 2 || H < 4 || near && !k ? 0 : stuff(src[r]); if (mat[i] === 3) { if (pale && (k !== 2 || y1[r] < h * .8) && (src[r] & 255) + (src[r] >> 8 & 255) > 330) mat[i] = 1; else if (k === 2) mat[i] = 4; } else if (k === 2 && mat[i] === 1 && y1[r] > h - 9 && (src[r] & 255) > (src[r] >> 16 & 255) + 30) mat[i] = 4; fall[i] = k ? 0 : (H > 2 ? 24 - 50 * (y - y0[r]) / H : 0) + (W > 2 ? 12 - 26 * (x - x0[r]) / W : 0); if (k === 2 && y) { const j = i - w; dark[i] = !kind[j] && num[up[j]] > 5 ? 60 : kind[j] === 2 && up[j] === r && dark[j] > 15 ? dark[j] - 18 : 0; }
    }
  }
  const laid = {}, noise = (x, y, z) => { const X = x / z | 0, Y = y / z | 0, fx = x / z - X, fy = y / z - Y, g = (a, b) => GRAIN[(b * 37 & 63) << 6 | a * 11 + b & 63], p = g(X, Y) + (g(X + 1, Y) - g(X, Y)) * fx, q = g(X, Y + 1) + (g(X + 1, Y + 1) - g(X, Y + 1)) * fx; return p + (q - p) * fy; };
  const cloth = (W, H, k) => laid[W + ',' + H] ??= (() => { const g = new Int8Array(W * H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) g[i] = noise(x, y, 14 * k) * 1.6 + noise(x + 99, y, 5 * k) * 1.1 + GRAIN[(y & 63) << 6 | x & 63] * .9; return g; })(); // the unevenness of grass, earth and walls
  // the grain of each stuff, one map for the whole picture, so that it stands still when things walk past
  const worn = {}, grain = (W, H, k, m) => worn[W + ',' + H + ',' + m] ??= (() => { const g = new Int8Array(W * H), u = (a, b) => GRAIN[(b * 29 & 63) << 6 | a * 7 + b * 3 & 63];
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { let v = 0;
      if (m === 1) { const c = k * 2, j = y / c | 0, w = k * 4, X = x + (j & 1) * (w >> 1) + (u(j, 3) & 1), n = X / w | 0; v = u(n, j) * 2.6 + (y % c === c - 1 || X % w === w - 1 ? -34 : y % c === 0 ? 14 : 0) + noise(x, y, 9 * k) * 1.5; }
      else if (m === 2) { const c = Math.max(3, k + 1), j = y / c | 0, w = k + 2, X = x + (j & 1) * (w >> 1), n = X / w | 0; v = u(n, j) * 2.4 + (y % c === c - 1 ? -30 : y % c === 0 ? 16 : 0) + (X % w === 0 ? -14 : 0); }
      else if (m === 3) v = noise(x * 3, y / 2, 3 * k) * 2.6 + (GRAIN[(y >> 2 & 63) << 6 | x & 63]) * 2.2 + noise(x, y, 8 * k);
      else if (m === 5) { const a = noise(x, y * 5, 9 * k), b = noise(x + 40, y * 6, 4 * k); v = a * 3 + b * 4 + (b > 3.6 ? 40 : b < -4 ? -20 : 0); }
      else v = noise(x, y * 2.4, 7 * k) * 3.6 + noise(x + 31, y * 1.8, 2.4 * k) * 2.4 + (GRAIN[(y >> 1 & 63) << 6 | x & 63] > 6 ? 34 : 0);
      g[i] = Math.max(-60, Math.min(60, v)); } return g; })();
  // light and shade from the top left, and the melting of close colours into each other
  function light(px, W, H, k, out) {
    const w0 = W / k, rough = cloth(W, H, k), wear = [null, 1, 2, 3, 4, 5].map(m => m && grain(W, H, k, m)), far1 = 2 * k, R2 = W * far1;
    for (let y = 0, i = 0; y < H; y++) { const row = (y / k | 0) * w0, rU = ((y ? y - 1 : 0) / k | 0) * w0, rD = ((y < H - 1 ? y + 1 : y) / k | 0) * w0;
      for (let x = 0; x < W; x++, i++) {
        const e = px[i]; if (!(e >>> 24)) { out[i] = 0; continue; } const X = x / k | 0, K = kind[row + X], U = y ? px[i - W] : e, L = x ? px[i - 1] : e, Dn = y < H - 1 ? px[i + W] : e, Rt = x < W - 1 ? px[i + 1] : e; let m = 256;
        if (K === 3) m += GRAIN[(y & 63) << 6 | x & 63] * .3; else if (K === 2) m += rough[i] - dark[row + X] + (mat[row + X] ? wear[mat[row + X]][i] * .8 : 0);
        else if (!K) { m += fall[row + X] + (mat[row + X] ? wear[mat[row + X]][i] : GRAIN[(y & 63) << 6 | x & 63]); const fu = U !== e && kind[rU + X] !== 1 && far(U, e), fd = Dn !== e && kind[rD + X] !== 1 && far(Dn, e); if (fu !== fd) m += fu ? 30 : -34; const fl = L !== e && kind[row + ((x - 1) / k | 0)] !== 1 && far(L, e), fr = Rt !== e && kind[row + ((x + 1) / k | 0)] !== 1 && far(Rt, e); if (fl !== fr) m += fl ? 14 : -24; }
        let a = e & 255, b = e >> 8 & 255, c = e >> 16 & 255, n = 1, q;
        if (U !== e && !far(U, e)) { a += U & 255; b += U >> 8 & 255; c += U >> 16 & 255; n++; } if (Dn !== e && !far(Dn, e)) { a += Dn & 255; b += Dn >> 8 & 255; c += Dn >> 16 & 255; n++; } if (L !== e && !far(L, e)) { a += L & 255; b += L >> 8 & 255; c += L >> 16 & 255; n++; } if (Rt !== e && !far(Rt, e)) { a += Rt & 255; b += Rt >> 8 & 255; c += Rt >> 16 & 255; n++; }
        if (y >= far1 && (q = px[i - R2]) !== e && !far(q, e)) { a += q & 255; b += q >> 8 & 255; c += q >> 16 & 255; n++; } if (y < H - far1 && (q = px[i + R2]) !== e && !far(q, e)) { a += q & 255; b += q >> 8 & 255; c += q >> 16 & 255; n++; }
        if (x >= far1 && (q = px[i - far1]) !== e && !far(q, e)) { a += q & 255; b += q >> 8 & 255; c += q >> 16 & 255; n++; } if (x < W - far1 && (q = px[i + far1]) !== e && !far(q, e)) { a += q & 255; b += q >> 8 & 255; c += q >> 16 & 255; n++; }
        const f = m / (256 * n), w = m > 256 ? (m - 256) * .2 : 0, z = m < 256 ? (256 - m) * .2 : 0; a = a * f + w + z * .1; b = b * f + w * .7; c = c * f + z; // warm light, cool shade
        out[i] = (a > 255 ? 255 : a) | (b > 255 ? 255 : b) << 8 | (c > 255 ? 255 : c) << 16 | e & 0xff000000;
      } }
  }
  // a sky that runs smoothly through its colours, one row at a time. R(x, y, w, h, colour) is the caller's brush
  function cloud(R, x, y, z = 1) { if (cur?.fine) return; for (const [cx, cy, r] of [[7, 0, 4.5], [13, -3, 6], [20, -1, 5], [25, 1, 3]]) for (let j = -r; j <= r; j++) { const Y = cy + j; if (Y > 3) continue; const q = Math.sqrt(Math.max(0, r * r - j * j)); R(x + (cx - q) * z, y + Y * z, q * 2 * z, z, j < -r * .3 ? '#ffffff' : '#f3f1ea'); } R(x + 4 * z, y + 3 * z, 23 * z, z, '#cdd8dd'); }
  // ---- what is painted finely, under the blocks: a sky with clouds that drift, and stamps such as land and trees. A stamp wipes out the blocks behind it, so whatever is drawn later still passes in front
  let cur = null; const store = new Map(), masks = new WeakMap();
  function kept_(key, make) { let v = store.get(key); if (v) { store.delete(key); store.set(key, v); return v; } v = make(); store.set(key, v); let sum = 0; for (const x of store.values()) sum += x.width * x.height; for (const [n, x] of store) { if (sum < 14e6 || n === key) break; sum -= x.width * x.height; store.delete(n); } return v; } // the oldest go first when there are too many
  function mask(cv, k) { let m = masks.get(cv); if (m) return m; m = document.createElement('canvas'); const w = m.width = Math.round(cv.width / k), h = m.height = Math.round(cv.height / k), a = new Uint32Array(cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.buffer), c = m.getContext('2d'), im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) if (a[(y * k + j) * cv.width + x * k + i] >>> 24) n++; if (n * 2 >= k * k) im.data[(y * w + x) * 4 + 3] = 255; } c.putImageData(im, 0, 0); masks.set(cv, m); return m; }
  // paint(g) is called once for each key; g is the set of brushes in paint.js
  function stamp(key, x, y, w, h, paint, shift = 0) {
    const o = cur; if (node || !o) return; const k = o.k, cv = kept_(`${key}|${w}|${h}|${k}`, () => Paint.make(w, h, k, paint)), m = o.c.getTransform(); x = Math.round(x + m.e); y = Math.round(y + m.f);
    if (!shift) { o.c.save(); o.c.setTransform(1, 0, 0, 1, 0, 0); o.c.globalCompositeOperation = 'destination-out'; o.c.globalAlpha = 1; o.c.drawImage(mask(cv, k), x, y); o.c.restore(); } o.under.push([cv, x * k + shift, y * k]);
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  // cols: the colours from the top down. o: clouds (light to dark), far (a function that paints the distance), sun [x, y, r, core, glow, reach], calm (no clouds), pale (pale walls are of sandstone, not of clay and wood)
  function sky(R, x, y, w, h, cols, o = {}) {
    if (node || !cur || x || y || w < cur.low.width) { const C = cols.map(hex); for (let i = 0; i < h; i++) { const p = i / Math.max(1, h - 1) * (C.length - 1), n = Math.min(C.length - 2, p | 0), f = p - n; R(x, y + i, w, 1, '#' + C[n].map((v, j) => Math.round(v + (C[n + 1][j] - v) * f).toString(16).padStart(2, '0')).join('')); } return; }
    cur.c.save(); cur.c.setTransform(1, 0, 0, 1, 0, 0); cur.c.clearRect(0, 0, cur.low.width, cur.low.height); cur.c.restore(); cur.under = []; cur.fine = true; cur.pale = !!o.pale; const k = cur.k, name = cols.join() + (o.key || '') + (o.sun || ''), top = cols[0], low = cols[cols.length - 1];
    stamp('sky' + name, 0, 0, w, h + 2, g => { g.sky(cols, h + 2); if (o.sun) g.sun(...o.sun); }); if (o.calm) return;
    const M = (a, b, f) => Paint.mix(Paint.int(a), Paint.int(b), f), pal = (o.clouds || [M(low, '#ffffff', .8), M(low, '#ffffff', .45), M(M(low, top, .45), '#d9c8dc', .35), M(top, '#a99ac4', .4)]).map(c => typeof c === 'string' ? Paint.int(c) : c), L = w + 60, cloudy = h > 26;
    const s = -Math.floor((o.t ?? performance.now() / 1000) * .7 * k) % (L * k); for (const at of [s, s + L * k]) if (at < w * k) stamp('cloud' + name, 0, 0, L, h, g => { const n = Math.round(L / (h * 1.5)); for (let i = 0; i < n; i++) { const H1 = h * (.3 + Paint.hash(i, w) * .3), W1 = H1 * (1.8 + Paint.hash(i, 5) * 1.3), X = Math.max(W1 * .62, Math.min(L - W1 * .62, (i + .5) / n * L)); if (cloudy) g.heap(X, h * (.93 + Paint.hash(i, 6) * .05), W1, H1, pal, i * 7 + 3); } for (let i = 0; i < L / 75; i++) g.wisp(30 + (i + .2 + Paint.hash(i, 8) * .5) / (L / 75) * (L - 60), h * (.1 + Paint.hash(i, 9) * .32), 22 + Paint.hash(i, 10) * 26, Math.min(4, h * .1), pal, i * 5 + 11); }, at || 1e-6);
    if (o.far) stamp('far' + name + h, 0, 0, w, h + (o.deep || 2), o.far);
  }
  function develop(low, k, to, words = [], soil = new Map(), under = [], pale = false, near = false) {
    const w = low.width, h = low.height, W = w * k, H = h * k; if (!w || !h) return to; const src = new Uint32Array(low.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data.buffer);
    if (to.width !== W || to.height !== H) { to.width = W; to.height = H; } const c = to.getContext('2d'), im = c.createImageData(W, H); shapes(src, w, h, soil, pale, near); light(grow(src, w, h, k), W, H, k, new Uint32Array(im.data.buffer)); if (under.length) { scrap ??= document.createElement('canvas'); if (scrap.width < W || scrap.height < H) { scrap.width = Math.max(W, scrap.width); scrap.height = Math.max(H, scrap.height); } scrap.getContext('2d').putImageData(im, 0, 0); c.clearRect(0, 0, W, H); for (const [cv, x, y] of under) c.drawImage(cv, Math.round(x), y); c.drawImage(scrap, 0, 0, W, H, 0, 0, W, H); } else c.putImageData(im, 0, 0);
    for (const t of words) { c.save(); c.scale(k, k); Object.assign(c, t.how); c.fillText(...t.args); c.restore(); } return to;
  }
  let scrap = null;
  const show = (o, cv) => { const t = performance.now(); develop(o.low, o.k, cv, o.words, o.soil, o.under, o.pale, o.near); o.W = cv.width; o.H = cv.height; o.last = performance.now(); o.cost = o.cost * .8 + (o.last - t) * .2; }; // a slow telephone shows every other picture
  // use this in place of canvas.getContext('2d'). The picture is developed by itself once the drawing is finished. near: a picture with people and beasts so close that their skin and hides must not get the grain of bricks and planks
  function ctx(cv, k = 3, near = false) {
    if (node) return cv.getContext('2d'); let o = kept.get(cv);
    if (!o || cv.width !== o.W || cv.height !== o.H) { const low = document.createElement('canvas'); low.width = cv.width; low.height = cv.height; const c = low.getContext('2d', { willReadFrequently: true }); o = { low, c, k, W: cv.width, H: cv.height, words: [], due: false, cost: 0, last: 0, late: 0, soil: new Map(), under: [], fine: false }; c.fillText = (...args) => { o.words.push({ args, how: { fillStyle: c.fillStyle, font: c.font, textAlign: c.textAlign, textBaseline: c.textBaseline, globalAlpha: c.globalAlpha } }); }; kept.set(cv, o); }
    cur = o; o.near = near; if (!o.due) { o.due = true; o.words = []; o.under = []; o.fine = false; queueMicrotask(() => { o.due = false; const t = performance.now(); if (o.cost > 11 && t - o.last < 30) { o.late ||= setTimeout(() => { o.late = 0; if (!o.due) show(o, cv); }, 30); return; } clearTimeout(o.late); o.late = 0; show(o, cv); }); } return o.c;
  }
  const size = cv => kept.get(cv)?.low || cv; // the size that drawings are measured in
  return { ctx, develop, size, sky, cloud, stamp };
})();
if (typeof module !== 'undefined') { module.exports = Pix; globalThis.Pix = Pix; }
