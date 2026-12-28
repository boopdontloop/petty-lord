// Petty Lord: the picture of the creeping minigame: the night, the ground between you and the man on watch, and what you came for. The rules are in feats.js.
const Creep = (() => {
  const W = 240, H = 104, FOOT = 91, hash = (a, b) => Stir.hash(a, b);
  let R = null, steps = 0, was = 0, walk = 0, calm = 0, turn = 0, sheep = [];
  const start = () => { steps = was = walk = calm = turn = 0; sheep = [0, 0, 0]; };

  // a limb: small squares along a line, so that arms and legs bend instead of sliding
  function limb(x1, y1, x2, y2, w, f) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)))); for (let i = 0; i <= n; i++) R(x1 + (x2 - x1) * i / n - w / 2, y1 + (y2 - y1) * i / n - w / 2, w, w, f); }
  // where the knee is, for a hip and a foot: it bends the way he faces
  function knee(hx, hy, fx, fy, l, way) { const dx = fx - hx, dy = fy - hy, d = Math.min(l * 2 - .1, Math.hypot(dx, dy)) || 1, b = Math.sqrt(l * l - d * d / 4); return [hx + dx / 2 + dy / d * b * way, hy + dy / 2 - dx / d * b * way]; }
  function leg(hx, hy, fx, fy, l, way, hose, boot) { const [kx, ky] = knee(hx, hy, fx, fy, l, way); limb(hx, hy, kx, ky, 4, hose); limb(kx, ky, fx, fy - 2, 3, hose); R(way > 0 ? fx - 2 : fx - 4, fy - 2, 6, 2, boot); R(fx - 2, fy - 4, 3, 2, boot); }

  // you: bent low, one hand ahead, the cloak hanging down your back
  function sneak(x, y, t, low, tool) {
    const s = Math.sin(walk), c = Math.cos(walk), go = 1 - calm, dip = low * 2 + (go > .5 ? Math.abs(c) * 1.2 : Math.sin(t * 2.4) * .4), hx = x - 5, hy = y - 11 + dip, sx = x + 4, sy = y - 18 + dip * 1.4;
    const a = [x - 1 + s * 6 * go + 4 * calm, y - Math.max(0, c) * 3 * go], b = [x - 1 - s * 6 * go - 6 * calm, y - Math.max(0, -c) * 3 * go], hand = [sx + 8 - s * 2 * go, sy + 7 - calm * 3];
    R(x - 11, y - 1, 24, 2, '#00000055');
    leg(hx - 1, hy, ...b, 7, 1, '#2a2430', '#17120f'); limb(sx - 1, sy + 1, sx + 5 + s * 3 * go, sy + 9, 3, '#23406b');
    leg(hx + 1, hy, ...a, 7, 1, '#4a4050', '#2c1f17');
    if (tool) { limb(sx + 3, sy + 7, sx - 13, sy - 8, 1.5, '#9a7040'); if (tool === 'axe') { R(sx - 13, sy - 13, 3, 4, '#7d8791'); R(sx - 14, sy - 16, 6, 4, '#aab3bd'); R(sx - 15, sy - 17, 8, 1, '#e8eef2'); } else { R(sx - 19, sy - 14, 7, 7, '#7a6a5a'); R(sx - 20, sy - 15, 7, 1, '#c9d0d6'); R(sx - 20, sy - 15, 1, 7, '#c9d0d6'); } } // over the shoulder
    limb(hx, hy, sx, sy + 2, 9, '#2f5f8f'); limb(hx - 1, hy - 3, sx - 2, sy - 1, 4, '#3f77ab'); limb(hx + 2, hy + 2, sx + 2, sy + 5, 2, '#24486e'); limb(hx - 1, hy + 3, hx + 4, hy, 1, '#6e4526');
    const flap = go * Math.sin(t * 9) * 1.2; for (let i = 0; i < 6; i++) { const k = i / 5; R(sx - 4 - k * 8 - (k > .6 ? flap : 0), sy - 2 + k * 7, 6, 4 + k * 3, i % 2 ? '#3c4a35' : '#46573d'); } // the cloak
    limb(sx, sy + 2, sx + 4, sy + 6, 3, '#3f77ab'); limb(sx + 4, sy + 6, ...hand, 3, '#3f77ab'); R(hand[0], hand[1] - 1, 3, 3, '#e3b18a'); R(sx - 2, sy - 1, 5, 3, '#5a6e4d');
    const nx = sx + 1, ny = sy - 8 + low; R(nx, ny, 8, 8, '#e3b18a'); R(nx + 7, ny + 3, 2, 2, '#d49c74'); R(nx - 1, ny - 2, 8, 4, '#46573d'); R(nx - 2, ny, 4, 8, '#46573d'); R(nx - 3, ny + 2, 2, 5, '#3c4a35'); R(nx + 5, ny - 1, 3, 2, '#5a6e4d'); R(nx + 2, ny + 2, 1, 4, '#4b2e1e'); if (t % 3.1 > .12) { R(nx + 4, ny + 3, 2, 2, '#f4efe6'); R(nx + 5, ny + 3, 1, 2, '#1d1510'); } R(nx + 5, ny + 6, 2, 1, '#9a5f48');
  }

  // the man on watch: his back to you, half round, or looking straight at you
  const COAT = { dam: ['#7c3b34', '#5d2a26', '#8b8f9a'], dam2: ['#7c3b34', '#5d2a26', '#8b8f9a'], d_hoard: ['#5d5a3c', '#45432c', '#8b8f9a'], p_tree: ['#6a4a2c', '#4c341e', '#4b2e1e'], levy: ['#7a5a34', '#5b4226', '#4b2e1e'] };
  function watch(x, y, t, look, ev, high) {
    const [a, b, hat] = COAT[ev] || COAT.levy, d = turn > .5 ? -1 : 1, P = (p, q, w, h, f) => R(d > 0 ? x + p : x - p - w, y + q, w, h, f), br = Math.sin(t * 1.7) * .5, spear = ev !== 'p_tree' && ev !== 'levy', L = (x1, y1, x2, y2, w, f) => limb(x + x1 * d, y + y1, x + x2 * d, y + y2, w, f);
    R(x - 9, y - 1, 20, 2, '#00000055'); P(-5, -12, 4, 11, '#38405e'); P(1, -12, 4, 11, '#454e70'); P(-5, -2, 6, 2, '#241812'); P(1, -2, 6, 2, '#2f2018');
    if (spear) { P(-9, -41, 1, 41, '#8a6238'); P(-10, -46, 3, 6, '#c9d2da'); P(-9, -48, 1, 3, '#eef3f6'); }
    P(-6, -27 + br, 12, 17, a); P(-6, -27 + br, 4, 17, b); P(-6, -14, 12, 2, '#3b2617'); P(0, -14, 2, 2, '#d9b35a'); P(-7, -12, 14, 4, a); P(-7, -10, 5, 2, b); if (spear) { P(-8, -28 + br, 6, 18, '#3f4a38'); P(-9, -14, 4, 7, '#36402f'); L(-3, -24, -8, -18, 3, b); P(-10, -20, 3, 3, '#e3b18a'); }
    P(-2, -29 + br, 5, 3, '#c9936d'); const h = -38 + br; P(-4, h, 9, 10, '#e3b18a');
    if (look === 'here') { P(2, h + 4, 2, 2, '#fff8ec'); P(3, h + 4, 1, 2, '#17110d'); P(-1, h + 4, 2, 2, '#fff8ec'); P(0, h + 4, 1, 2, '#17110d'); P(-1, h + 3, 2, 1, '#4b2e1e'); P(2, h + 3, 3, 1, '#4b2e1e'); P(1, h + 8, 3, 2, '#7a3b2c'); P(5, h + 5, 1, 2, '#d49c74'); } else { P(3, h + 4, 1, 2, '#17110d'); P(5, h + 4, 1, 3, '#d49c74'); P(1, h + 8, 4, 2, '#6b4a2c'); P(-4, h + 1, 5, 8, '#4b2e1e'); }
    if (hat === '#8b8f9a') { P(-5, h - 3, 11, 5, hat); P(-3, h - 5, 7, 2, hat); P(-4, h - 3, 3, 2, '#c5cbd3'); P(5, h + 1, 1, 4, '#6f7480'); } else { P(-6, h - 1, 13, 2, '#8a6a35'); P(-4, h - 4, 8, 3, '#a5803f'); }
    const up = look === 'here' ? 1 : 0, lx = 10 + up * 2, ly = -21 - up * 5 + (up ? 0 : Math.sin(t * 2) * .6); L(4, -24, 8, up ? -24 : -19, 3, a); L(8, up ? -24 : -19, lx, ly, 3, a); P(lx - 1, ly - 1, 3, 3, '#e3b18a'); lamp(x + lx * d, y + ly + 2);
    return [x + lx * d, y + ly + 7];
  }
  function lamp(x, y) { R(x - 1, y, 2, 2, '#5b5148'); R(x - 3, y + 2, 7, 1, '#3a332d'); R(x - 3, y + 3, 7, 6, '#ffd76a'); R(x - 1, y + 4, 3, 4, '#fff6cf'); R(x - 3, y + 9, 7, 1, '#3a332d'); R(x - 3, y + 3, 1, 6, '#6b5a40'); R(x + 3, y + 3, 1, 6, '#6b5a40'); }
  function glow(c, x, y, r, f, a) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, f); g.addColorStop(1, '#00000000'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }
  function beam(c, x, y) { for (const [k, a] of [[1, .13], [.62, .15]]) { const g = c.createLinearGradient(x, 0, 0, 0); g.addColorStop(0, '#ffe9a0'); g.addColorStop(1, '#ffd05a40'); c.globalAlpha = a * 1.5; c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(0, y + 4 - 34 * k); c.lineTo(0, y + 6 + 30 * k); c.fill(); } c.globalAlpha = 1; }

  // ---- what lies behind him ----
  const BACK = {
    dam(t) { for (let i = 0; i < 7; i++) R(204 + i * 6, 58 - hash(i, 3) * 4, 5, 32, i % 2 ? '#5a4030' : '#6b4d38'); R(202, 66, 38, 3, '#43301f'); R(202, 80, 38, 3, '#43301f'); for (let i = 0; i < 5; i++) R(207 + i * 7, 69 + (t * 14 + i * 5) % 20, 1, 5, '#8fb6d8'); R(200, 89, 40, 3, '#5f86ad'); },
    d_hoard(t) { for (let j = 0; j < 14; j++) R(196 + j * .8, 90 - j, 50, 1, j % 3 ? '#3f5136' : '#34452e'); R(214, 73, 9, 4, '#7a5230'); R(214, 75, 9, 1, '#d9b35a'); for (const [x, k] of [[136, 0], [86, 1]]) { R(x, 81, 17, 4, k ? '#6b4a3a' : '#4f5a48'); R(x + 3, 79, 11, 3, k ? '#7d5846' : '#5d6a55'); R(x - 4, 80, 5, 4, '#d9a27c'); R(x - 5, 79, 3, 3, k ? '#b9692f' : '#d8b35c'); } },
    p_tree(t) { R(219, 8, 9, 84, '#5a4230'); R(219, 8, 3, 84, '#6f543c'); R(200, 30, 24, 4, '#5a4230'); R(214, 86, 19, 5, '#4a3526'); for (let i = 0; i < 26; i++) R(188 + hash(i, 1) * 50, 2 + hash(i, 2) * 21, 12, 7, i % 3 ? '#2f4a30' : '#3c5c3a'); const k = Math.sin(t * 2.2) * 1.5; R(204, 19, 9, 12, '#2a2530'); R(206, 12, 6, 7, '#e3b18a'); R(205, 11, 8, 3, '#8a5a34'); R(207, 10, 4, 1, '#e3b18a'); R(207, 15, 1, 2, '#17110d'); R(210, 15, 1, 2, '#17110d'); R(208, 18 - (t % 4 < .5 ? 1 : 0), 2, 1, '#7a3b2c'); R(206, 21, 5, 1, '#d9b35a'); limb(206, 30, 205 + k, 39, 3, '#2a2530'); limb(211, 30, 211 - k, 40, 3, '#2a2530'); limb(236, 91, 229, 36, 1, '#a77d49'); limb(231, 91, 224, 36, 1, '#a77d49'); for (let i = 0; i < 9; i++) R(225 + i * .8, 40 + i * 6, 6, 1, '#a77d49'); },
    levy() { R(190, 52, 50, 39, '#c79a5c'); R(190, 52, 50, 2, '#4a3020'); for (const x of [190, 207, 226]) R(x, 52, 2, 39, '#4a3020'); R(190, 86, 50, 5, '#6d6a66'); for (let j = 0; j < 26; j++) R(184 + j * .9, 52 - j, 60, 1, j % 4 === 3 ? '#8f6530' : '#b0823e'); R(229, 66, 11, 25, '#3a2418'); },
    free() { for (let i = 0; i < 4; i++) R(212 + i * 8, 74, 2, 17, '#6e4a2a'); R(209, 77, 31, 2, '#7d5836'); R(209, 83, 31, 2, '#7d5836'); },
  };
  // the clerk, who looks out of his window
  function clerk(t, look) { R(204, 57, 20, 19, '#4a3020'); R(206, 59, 16, 15, look === 'here' ? '#ffe08a' : '#d89a48'); const h = 63, x = look === 'here' ? 210 : 213; R(x - 3, 70, 13, 4, '#2c2a38'); R(x, h, 7, 8, '#e3b18a'); R(x - 1, h - 2, 9, 3, '#33303e'); if (look === 'here') { R(x + 1, h + 3, 2, 2, '#17110d'); R(x + 5, h + 3, 1, 2, '#17110d'); R(x + 2, h + 6, 3, 1, '#7a3b2c'); } else { R(x + 3, h, 5, 7, '#6b4a2c'); if (look === 'stir') R(x, h + 3, 1, 2, '#17110d'); } R(213, 59, 1, 4, '#4a3020'); R(203, 76, 22, 2, '#5d3e28'); R(219, 68, 2, 5, '#f4efe0'); R(219, 66 + Math.sin(t * 9) * .5, 2, 2, '#fff6cf'); return [213, 67]; }
  function ewe(x, y, k, i) { const b = Math.sin(k * 2 + i) * 1.4; R(x - 7, y, 14, 1, '#00000050'); for (const [p, q] of [[-4, 1], [-1, -1], [3, 1]]) R(x + p + b * q, y - 4, 2, 4, '#2d2624'); R(x - 6, y - 11, 11, 8, '#d9d4c4'); R(x - 5, y - 12, 9, 2, '#efeadb'); R(x - 6, y - 5, 11, 2, '#a9a494'); R(x + 4, y - 12, 5, 5, '#3a302c'); R(x + 3, y - 11, 2, 2, '#2d2624'); R(x + 7, y - 11, 1, 1, '#f4efe0'); }
  function fire(c, x, y, t) { glow(c, x, y - 4, 34, '#ff9a3c', .5); limb(x - 6, y, x + 6, y - 2, 2, '#4a3020'); limb(x - 6, y - 2, x + 6, y, 2, '#3a2418'); for (let i = 0; i < 5; i++) { const h = 6 + Math.sin(t * (7 + i) + i * 2) * 3 - Math.abs(i - 2) * 1.5; R(x - 5 + i * 2, y - 2 - h, 3, h, '#f0762a'); R(x - 4 + i * 2, y - 2 - h * .6, 1, h * .6, '#ffe07a'); } }
  function tufts(t, front) { for (let i = 0; i < (front ? 15 : 24); i++) { const x = (i + hash(i, front ? 41 : 17) * .8) * (front ? 16 : 8), y = front ? H + 1 : FOOT - 3 + hash(i, 9) * 4, n = front ? 10 : 6, sway = Math.sin(t * 1.4 + x * .06) * (front ? 1.6 : 1); for (let j = 0; j < 4; j++) limb(x + j * 2, y, x + j * 2 + (j - 1.5) * 1.3 + sway, y - n * (.6 + hash(i, j) * .5), 1, front ? (j % 2 ? '#25472f' : '#2f5a3a') : (j % 2 ? '#35563a' : '#28452f')); } }

  function draw(c, pen, t, run, hold, f, wood) {
    R = pen; const dt = Math.min(.05, Math.max(0, t - was)), ev = f.ev, free = f.free, inside = ev === 'levy' && !free, here = run.look === 'here', stir = run.look === 'stir', hurt = run.t - run.seen < .8 && run.seen > 0; was = t;
    const to = (a, b, k) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt * k); calm = to(calm, hold ? 0 : 1, 7); turn = to(turn, here ? 1 : 0, 9); if (hold) { walk += dt * 7; steps += dt; }
    wood(); if (!ev.startsWith('dam') || free) { R(182, 9, 11, 11, '#f2eccb'); R(184, 7, 7, 15, '#f2eccb'); R(180, 11, 15, 7, '#f2eccb'); R(186, 11, 3, 3, '#d8d0ab'); R(190, 15, 2, 2, '#d8d0ab'); }
    R(0, FOOT - 7, W, 20, '#1d3528'); R(0, FOOT - 3, W, 7, '#4a4a3c'); R(0, FOOT - 3, W, 1, '#5c5b49'); R(0, FOOT + 3, W, 1, '#2f2f28'); for (let i = 0; i < 26; i++) R(hash(i, 5) * W, FOOT - 1 + hash(i, 6) * 4, 3, 1, i % 2 ? '#64634f' : '#38382f');
    const kind = free ? 'free' : ev === 'dam2' ? 'dam' : ev; (BACK[kind] || BACK.free)(t); R(0, FOOT - 7, W, 20, '#0a123838'); tufts(t, false);
    const gx = ev === 'p_tree' ? 200 : 206, at = inside ? clerk(t, run.look) : null; if (kind === 'd_hoard') fire(c, 116, 86, t);
    const x = 14 + run.x / 100 * 174; if (inside) sheep.forEach((q, i) => { const want = x - 21 - i * 15; sheep[i] = q ? q + Math.max(-60 * dt, Math.min(60 * dt, want - q)) : want; if (sheep[i] > -12) ewe(sheep[i], FOOT, walk, i); });
    const tip = at || watch(gx, FOOT, t, run.look, free ? 'levy' : ev); glow(c, tip[0], tip[1], here ? 40 : 26, '#ffd873', here ? .55 : .38); if (here) beam(c, tip[0], tip[1]);
    sneak(x, FOOT, t, here || !hold ? 1 : .3, kind === 'dam' ? 'axe' : kind === 'd_hoard' ? 'spade' : '');
    if (hold) for (let i = 0; i < 3; i++) { const k = (steps * 2.2 + i / 3) % 1; R(x - 10 - k * 7 - i * 2, FOOT - 1 - k * 5, 1, 1, k < .6 ? '#8d8a6d' : '#5c5b49'); }
    for (let i = 0; i < 5; i++) if (Math.sin(t * 1.3 + i * 2) > .1) R(20 + i * 37 + Math.sin(t * .7 + i) * 8, 66 + Math.cos(t * .9 + i * 3) * 9, 1, 1, '#d8f08a');
    tufts(t, true); const say = (w, px, py, col, n) => { c.font = `bold ${n}px 'Lord Text',sans-serif`; c.textAlign = 'center'; c.fillStyle = '#0d1230'; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.fillText(w, px + i, py + j); c.fillStyle = col; c.fillText(w, px, py); };
    if (stir) say('?', at ? 213 : gx, at ? 55 : 41, '#ffe28a', 16); else if (here) say('!', at ? 213 : gx, at ? 55 : 41, '#ff9a3c', 18); else if (kind === 'd_hoard') say('z', 122 + Math.sin(t) * 2, 74 - t % 2 * 4, '#b9c4e8', 9);
    if (hurt) say('Heard!', Math.max(24, x), 60, '#ffb08a', 12);
    R(0, 0, W, 6, '#1d1510'); R(1, 1, (W - 2) * run.x / 100, 4, '#ffd75e'); R(1, 1, (W - 2) * run.x / 100, 1, '#fff0b0');
  }
  return { start, draw };
})();
