// Petty Lord: what you see when a blow lands, misses or is stopped, and the people who do the hitting. Shared by every kind of fight.
const FX = (() => {
  const node = typeof document === 'undefined', now = () => (node ? 0 : performance.now() / 1000), calm = !node && matchMedia('(prefers-reduced-motion: reduce)').matches, K = '#1b1420';
  // ---- the whole screen: a coloured edge, and a jolt of the picture. Never more than three flashes a second
  const EDGE = { hurt: ['#c0201a', .75, 420], hit: ['#f2c14e', .3, 200], big: ['#ffdf8a', .55, 300], kill: ['#f2c14e', .6, 480], block: ['#8fb7d8', .5, 260], miss: ['#dfe6e9', .18, 200], bad: ['#5a2a7a', .55, 420] }, JOLT = { hurt: 7, hit: 2.5, big: 5, kill: 5, block: 3, bad: 5 };
  let edge = null, last = 0;
  function screen(kind, cv) {
    if (node || !EDGE[kind]) return; const [col, a, ms] = EDGE[kind]; if (!edge) { edge = document.createElement('div'); edge.className = 'fx-edge'; edge.setAttribute('aria-hidden', 'true'); document.body.append(edge); }
    const t = performance.now(); if (kind === 'hurt' || kind === 'kill' || t - last > 330) { last = t; edge.getAnimations?.().forEach(x => x.cancel()); edge.style.color = col; edge.animate([{ opacity: calm ? a * .5 : a }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }
    const j = JOLT[kind]; if (cv && j && !calm) cv.animate([0, 1, -1, .6, -.4, 0].map((k, i) => ({ transform: `translate(${k * j}px,${(i % 2 ? .4 : -.3) * k * j}px)` })), { duration: 60 + j * 32 }); if (cv && kind === 'miss' && !calm) cv.animate([{ transform: 'none' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 170 });
  }
  // ---- bits that fly about, and words that rise. Each picture keeps its own list
  const COLS = { blood: ['#c0201a', '#8e1414', '#e5483b'], spark: ['#fff3c4', '#f2c14e', '#ff9a3c'], dust: ['#cdbb93', '#b39f74', '#e2d6b8'], wood: ['#a9793f', '#6b4a2f', '#e2c08a'], leaf: ['#5a9b45', '#33682f', '#b98a25'], ash: ['#ff9a3c', '#6b7078', '#f2c14e'] };
  const R1 = Math.random;
  function spray(list, kind, x, y, o = {}) { const n = Math.min(o.n || 12, 90 - list.length), d = o.dir || 0, v = o.v || 60; for (let i = 0; i < n; i++) { const a = R1() * 6.28, q = v * (.3 + R1() * .8), life = (o.life || .6) * (.6 + R1() * .6); list.push({ x, y, vx: Math.cos(a) * q + d * v * .8, vy: Math.sin(a) * q * .8 - v * .5, g: kind === 'dust' ? 30 : 230, t: life, s: R1() > .6 ? 2 : 1, c: COLS[kind][i % 3] }); } }
  const say = (list, w, x, y, col = '#fff', z = 14) => { for (const p of list) if (p.w && Math.abs(p.x - x) < 40 && Math.abs(p.y - y) < 14) p.y -= 14; list.push({ w, x, y, vx: 0, vy: -20, g: 0, t: 1, c: col, z }); };
  function fly(list, c, R, dt) { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.t -= dt; if (p.t <= 0) { list.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (!p.w) R(p.x, p.y, p.s, p.s, p.c); } for (const p of list) if (p.w) { c.font = `bold ${p.z}px 'Lord Text',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { c.fillStyle = K; c.fillText(p.w, p.x + a, p.y + b); } c.fillStyle = p.c; c.fillText(p.w, p.x, p.y); } }

  // ---- a fighter seen from the side. (x, y) are the feet, d the way that they face, z the size
  // o: col, dark, type, armour, guard, swing (0 to 1, or null), thrust, raise (weapon held up to strike down), hurt, step, bleed (0 to 1), kneel, t
  function fighter(R, x, y, d, o) {
    const z = o.z || 1, t = o.t || 0, br = Math.sin(t * 2.6 + (d > 0 ? 0 : 1.4)) * .7, kn = o.kneel ? 11 : 0, s = o.swing, back = (o.hurt || 0) * 5, lunge = s != null ? Math.sin(Math.min(1, s * 1.15) * Math.PI) * 6 : 0, X0 = x + d * (lunge - back) * z;
    const r = (a, b, w, h, c) => R(d > 0 ? X0 + a * z : X0 - (a + w) * z, y - b * z, w * z, h * z, c), rod = (a, b, ang, from, to, w, c) => { for (let i = from; i < to; i += w * .5) r(a + Math.cos(ang) * i - w / 2, b + Math.sin(ang) * i + w / 2, w, w, c); };
    const col = o.col, dark = o.dark, mail = o.armour > 1, pad = o.armour === 1, M = mail ? ['#a3abb3', '#7a828b'] : pad ? ['#d2b98a', '#a78c5c'] : [col, dark], walk = Math.sin((o.step || 0) * 9) * (o.step ? 4 : 0), skin = '#efc39a', shade = '#c98f63', b0 = br - kn;
    R(x - 13 * z, y - z, 27 * z, 2 * z, '#00000038');
    if (o.kneel) { r(-10, 4, 9, 4, '#4a3423'); r(-3, 9, 5, 9, '#5a4230'); r(3, 6, 9, 5, '#5a4230'); r(9, 4, 4, 4, '#2b1d14'); } else for (const [a, c] of [[-6 - walk * .5 - lunge * .4, '#4a3423'], [2 + walk * .5 + lunge * .4, '#5f4633']]) { r(a, 13, 4, 11, c); r(a, 10, 4, 1, '#8a6b4c'); r(a, 7, 4, 1, '#8a6b4c'); r(a - .5, 3, 6, 3, '#2b1d14'); r(a + 4, 3, 1, 1, '#6b4a2f'); }
    // the coat: skirt, body, belt
    r(-7, 18 + b0, 14, 4, M[0]); r(-8, 15 + b0, 16, 4, M[0]); r(-8, 15 + b0, 4, 4, M[1]); if (mail || pad) { r(-8, 11.5 + b0, 16, 2, col); r(-8, 11.5 + b0, 4, 2, dark); }
    r(-6, 29 + b0, 12, 12, M[0]); r(-6, 29 + b0, 3, 12, M[1]); if (mail) for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) r(-5 + i * 2, 28 + b0 - j * 2, 1, 1, M[1]); if (pad) for (let i = -3; i < 6; i += 3) r(i, 28 + b0, 1, 11, M[1]); if (!mail && !pad) { r(-1, 29 + b0, 3, 3, '#f4efe0'); r(3, 25 + b0, 1, 9, dark); }
    r(-6, 18 + b0, 12, 2, '#3b2617'); r(1, 18.5 + b0, 3, 3, '#f2c14e'); for (let i = 0; i < Math.round((o.bleed || 0) * 6); i++) r(-4 + (i * 5) % 9, 27 + b0 - (i * 3) % 14, 2, i % 2 ? 3 : 2, '#a81c18');
    // head and helmet
    const nod = o.kneel ? 2 : 0, h = b0 - nod; r(-2, 31 + b0, 5, 3, shade); r(-3 + nod, 38 + h, 8, 8, skin); r(-3 + nod, 38 + h, 2, 8, shade); r(5 + nod, 35 + h, 1, 2, skin); r(3 + nod, 36 + h, 1, 1, K); if (o.sex !== 'f') { r(1 + nod, 33 + h, 4, 3, o.hair || '#5c3a22'); r(3 + nod, 33 + h, 2, 1, '#8d4a3a'); } else r(-5 + nod, 37 + h, 3, 9, o.hair || '#a5642b');
    if (o.armour) { const S = ['#c3cad1', '#8a929b']; for (let i = 0; i < 7; i++) r(-4 + nod + i * .6, 39 + h + i, 10 - i * 1.25, 1.2, i % 3 === 2 ? '#e6ebef' : S[0]); r(-4 + nod, 39 + h, 10, 2, S[1]); r(-4 + nod, 42 + h, 2, 3, S[1]); r(4.5 + nod, 38 + h, 1.4, 5, S[1]); if (mail) { r(-5 + nod, 37 + h, 3, 8, M[0]); r(-5 + nod, 35 + h, 3, 1, M[1]); r(-5 + nod, 32 + h, 3, 1, M[1]); } } else { r(-4 + nod, 41 + h, 9, 3, o.hair || '#5c3a22'); r(-4 + nod, 39 + h, 2, 5, o.hair || '#5c3a22'); }
    // the arm and the weapon
    const T = o.type || 'sword', hold = T === 'spear' && !o.raise; let ang = hold ? .06 : 1.05 + Math.sin(t * 2.1) * .05, ext = 0; if (o.raise != null) ang = 1.9 * o.raise - .5 * (1 - o.raise); else if (s != null) { if (hold || o.thrust) { ang = o.thrust && !hold ? .1 : .04; ext = Math.sin(Math.min(1, s * 1.1) * Math.PI) * 11 - 3; } else ang = s < .4 ? 1.05 + s * 3.6 : 2.5 - Math.min(1, (s - .4) / .22) * 3.1; }
    const sx = -2, sy = 27 + b0, reach = 8 + Math.max(0, ext * .6), lift = hold || o.thrust || o.raise != null ? ang * .75 : (ang - 1.05) * (ang > 1.05 ? .8 : .3), arm = hold || o.thrust || o.raise != null ? reach : 10, ha = sx + Math.cos(lift) * arm + (hold ? ext * .5 : 0), hb = sy - 3 + Math.sin(lift) * arm * .9; // lift: how high the hand is. At rest it is in front of the chest, clear of the face
    const dx = ha - sx, dy = hb - sy, L = Math.hypot(dx, dy) || 1; for (let i = 0; i <= L; i += 1.5) r(sx + dx * i / L - 1.5, sy + dy * i / L + 1.5, 4, 4, i > L * .55 ? shade : M[0]); r(ha - 1, hb + 2, 4, 4, skin);
    const tip = (n, w, c) => rod(ha + 1, hb, ang, n[0], n[1], w, c);
    if (T === 'sword') { tip([3, 24], 2.2, '#e6ecf0'); rod(ha + 1 + Math.cos(ang) * 3, hb + Math.sin(ang) * 3, ang + 1.57, -4, 5, 1.8, '#f2c14e'); tip([-4, 0], 2, '#5c3a22'); }
    else if (T === 'spear') { tip([-14, 32], 1.7, '#8a5a34'); tip([32, 40], 2.6, '#dfe6ea'); tip([39, 43], 1.4, '#ffffff'); }
    else if (T !== 'none') { const n = T === 'mace' ? 15 : T === 'dane' ? 32 : 18; tip([-5, n], 2, '#7a5230'); const ex = ha + 1 + Math.cos(ang) * (n - 1), ey = hb + Math.sin(ang) * (n - 1); if (T === 'mace' || T === 'club') { r(ex - 3, ey + 3, 7, 7, '#9aa2ab'); r(ex - 4, ey + 1, 9, 2, '#dfe6ea'); r(ex - 1, ey + 4, 2, 9, '#dfe6ea'); } else for (let i = 0; i < 8; i++) rod(ex - Math.cos(ang) * i, ey - Math.sin(ang) * i, ang - 1.57, 1, 5 + Math.abs(i - 3.5) * .8, 1.6, i < 1 || i > 6 ? '#aab4bd' : '#dfe6ea'); }
    if (s != null && s > .4 && s < .72 && !hold && !o.thrust) for (let i = 0; i < 10; i++) { const q = 2.3 - (s - .4) / .22 * 3 + i * .14; r(ha + Math.cos(q) * 23, hb + Math.sin(q) * 23, 2, 2, i < 5 ? '#ffffffcc' : '#ffffff66'); }
    // a kite shield
    if (!o.bare) { const g = o.guard || 0, up = g * 2.2 + (o.block ? 3 : 0), a0 = 5 + (o.block ? 3 : 0), b1 = 25 + b0 + up; for (let i = 0; i < 21; i++) { const w = i < 3 ? 7 + i * 1.6 : i < 9 ? 11 : 11 - (i - 9) * .85; r(a0 + (11 - w) / 2, b1 - i, w, 1.2, i < 1 ? '#f4efe0' : col); r(a0 + (11 - w) / 2, b1 - i, 1.4, 1.2, dark); r(a0 + (11 + w) / 2 - 1, b1 - i, 1, 1.2, '#f4efe0'); } r(a0 + 5, b1 - 2, 2, 16, '#f4efe0'); r(a0 + 2, b1 - 6, 8, 2, '#f4efe0'); r(a0 + 4, b1 - 5, 4, 4, '#aab4bd'); }
    return { x: X0, hand: [d > 0 ? X0 + ha * z : X0 - ha * z, y - hb * z] };
  }
  // somebody lying on the ground, with the feet towards (x, y) and the head the other way
  function fallen(R, x, y, d, o) {
    const z = o.z || 1, r = (a, b, w, h, c) => R(d > 0 ? x + a * z : x - (a + w) * z, y - b * z, w * z, h * z, c), mail = o.armour > 1, M = mail ? ['#a3abb3', '#7a828b'] : o.armour ? ['#d2b98a', '#a78c5c'] : [o.col, o.dark], b = o.dead ? 0 : Math.sin((o.t || 0) * 4) * .5;
    if (o.pool) r(-16, 1.5, 34 * o.pool, 2.5, '#8e1414'); r(-25, 1, 44, 2, '#00000038'); r(14, 4, 9, 4, '#4a3423'); r(12, 6, 8, 3, '#5f4633'); r(21, 6, 4, 5, '#2b1d14'); r(0, 8 + b, 14, 7, M[0]); r(0, 3 + b, 14, 2, M[1]); r(8, 8 + b, 6, 7, o.col); r(-10, 9 + b, 11, 8, M[0]); r(-10, 3 + b, 11, 2, M[1]); if (mail) for (let i = 0; i < 10; i++) r(-9 + i * 2, 7 + b - (i % 3) * 2, 1, 1, M[1]); r(-1, 9 + b, 2, 8, '#3b2617'); r(-17, 8, 7, 7, '#efc39a'); r(-17, 3, 7, 2, '#c98f63'); r(-14, 7, 1, 1, K); r(-20, 8, 4, 7, o.hair || '#5c3a22'); r(-6, 3, 3, 3, '#efc39a'); for (let i = 0; i < 3; i++) r(-7 + i * 5, 8 + b - i, 2, 2, '#a81c18');
    r(-29, 5, 7, 4, '#c3cad1'); r(-31, 3, 3, 2, '#8a929b'); r(4, 1, 20, 1.5, '#dfe6ea'); // the helmet and the sword have gone their own way
  }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pen = c => (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  return { esc, pen, screen, spray, say, fly, fighter, fallen, calm, now };
})();
if (typeof module !== 'undefined') module.exports = global.FX = FX;
