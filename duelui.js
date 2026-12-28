// Petty Lord: the duel on screen. The rules are in duel.js, which says what each fighter did; this shows it.
const DuelUI = (() => {
  const { hash } = Scene, now = FX.now, W = 320, H = 104, K = '#1b1420', ME = ['#3b6ea5', '#24466e'], THEM = ['#c0392b', '#7f2320'], LEN = .62, GO = { in: .4, back: .4, circle: .5, guard: .35, rest: .45, rise: .6, shove: .5 };
  let cur = null, q = [], ev = null, parts = [], gap = null, cheer = 0, prev = 0, step = 0, hurt = [0, 0], seen = null;
  const brush = c => (x, y, w, h, col) => { c.fillStyle = col; const X = Math.round(x), Y = Math.round(y); c.fillRect(X, Y, Math.max(1, Math.round(x + w) - X), Math.max(1, Math.round(y + h) - Y)); };
  // the meadow, or a yard inside the walls, and everybody who has come to watch
  function field(R, s, t, w, h, o = {}) {
    const sn = Game.season(s), p = Scene.P[sn], yard = /yard|castle|court/.test(s.fight?.place || o.place || ''), top = h * .46, foot = h * .62;
    Pix.sky(R, 0, 0, w, top + 1, o.storm ? ['#1c2036', '#3a3a60', '#6d5a80', '#b07a86'] : p.sky, { t, key: 'duel' + sn, clouds: o.storm ? ['#8f86a8', '#625c86', '#3f3d64', '#282a4a'] : p.cloud, sun: sn === 2 && !o.storm ? [48, top - 22, 8, '#fff6cf', '#ffe08a', 50] : null, far: yard ? null : Scene.vista(sn, top - 6, w, .62), deep: 10 }); if (!o.storm) { Pix.cloud(R, (40 + t * 3) % (w + 60) - 40, yard ? 7 : 10); Pix.cloud(R, (210 + t * 2) % (w + 60) - 40, yard ? 9 : 17); } else for (let i = 0; i < 9; i++) { const x = (i * 47 + t * 14) % (w + 90) - 60; R(x, 2 + (i % 3) * 6, 60, 9, i % 2 ? '#262b44' : '#3d4260'); R(x + 9, (i % 3) * 6, 38, 5, '#2f3550'); }
    if (yard) { R(0, top - 27, w, 40, '#a79d8b'); for (let i = 0; i < w / 14; i++) R(i * 14, top - 33, 8, 7, '#a79d8b'); for (let j = 0; j < 5; j++) for (let i = 0; i < w / 15 + 1; i++) R(i * 15 - (j % 2) * 7, top - 23 + j * 7, 13, 1, '#857d70'); for (const x of [36, w - 60]) { R(x, top - 44, 24, 58, '#b5ab99'); R(x + 18, top - 44, 6, 58, '#857d70'); for (let i = 0; i < 3; i++) R(x + i * 9, top - 49, 6, 6, '#b5ab99'); R(x + 9, top - 34, 4, 10, '#2c1b12'); } }
    else { Scene.earth(sn, 'duel', Math.round(top) - 12, w, 26, x => 6 - 3 * Math.sin(x / 21), { pal: p.hills, tufts: 0 }); for (let i = 0; i < 12; i++) (i % 3 ? Scene.wood : Scene.fir)(sn, hash(i, 21) * w, Math.round(top + 2 + hash(i, 22) * 3), i % 3 ? 17 : 11, 21, i);
      for (const [x, c] of [[26, '#c0392b'], [w - 58, '#3b6ea5']]) { for (let i = 0; i < 17; i++) R(x + 16 - i, top - 15 + i, i * 2, 1, i % 6 < 3 ? '#f4efe0' : c); R(x + 13, top - 6, 6, 9, '#2c1b12'); R(x + 15, top - 22, 1, 8, K); R(x + 16, top - 22 + Math.sin(t * 6) * .8, 7, 3, c); } }
    R(0, top + 4, w, h - top, yard ? '#b3a27c' : p.g); // the crowd, in two rows
    for (let row = 0; row < 2; row++) for (let i = 0; i < w / 7; i++) { const a = hash(i, 3 + row), b = hash(i, 5 + row), x = i * 7 + a * 3 - 2, up = Math.max(0, Math.sin(t * (7 + a * 4) + i * 1.7)) * cheer * 4 + (Math.sin(t * 1.3 + i * 2.1) > .8 ? 1 : 0), y = top + 6 + row * 6 + b * 2 - up; R(x, y, 5, 9, ['#7f2320', '#24466e', '#5b3570', '#8a5a34', '#33682f', '#8f7a3a'][(i * 5 + row) % 6]); R(x + 1, y - 4, 3, 4, a > .5 ? '#efc39a' : '#dba77c'); R(x + (a > .7 ? 0 : 1), y - 5, a > .7 ? 5 : 3, 1, ['#5c3a22', '#b9852c', '#1b1420', '#f4efe0'][Math.floor(b * 4)]); if (cheer > .3 && i % 3 === 0) { R(x - 1, y - 5 - up, 1, 6, '#efc39a'); R(x + 5, y - 5 - up, 1, 6, '#efc39a'); } }
    for (let i = 0; i <= w / 20; i++) { R(i * 20, foot - 6, 2, 10, '#5c3a22'); R(i * 20, foot - 6, 1, 1, '#a9793f'); } R(0, foot - 4, w, 1, '#a9793f'); R(0, foot, w, 1, '#8a5a34');
    for (let i = 0; i < 90; i++) { const x = hash(i, 1) * w, y = foot + 6 + hash(i, 2) * (h - foot - 8); if (yard) R(x, y, 2 + i % 3, 1, i % 2 ? '#9c8b66' : '#c9b98f'); else { R(x, y, 1, 2, p.g2); R(x + 1, y + 1, 1, 1, p.t3); if (sn < 2 && i % 9 === 0) R(x + 2, y, 1, 1, i % 2 ? '#f4efe0' : '#f2c14e'); } }
    for (let i = 0; i < 9; i++) { const q = w * (.19 - Math.abs(i - 4) ** 2 * .009); R(w / 2 - q - hash(i, 31) * 9, h - 15 + i, q * 2 + hash(i, 32) * 18, 1, yard ? '#a5936a' : sn === 3 ? '#c4c6bb' : '#94a552'); } // where the grass has been worn away
  }
  const looks = (x, C) => ({ col: C[0], dark: C[1], type: x.type, armour: x.armour, sex: x.sex, guard: x.guard, bleed: x.w / x.max, z: 1.3, hair: ['#5c3a22', '#a5642b', '#1f1a1c', '#d9a441'][(x.id || 0) % 4] });
  function draw(cv, s, t = now()) {
    const F = s.fight; if (F?.kind !== 'duel') return; const c = Pix.ctx(cv, 2, true), R = brush(c), dt = Math.min(.05, Math.max(0, t - prev)); prev = t; if (seen !== F) { seen = F; gap = null; q = []; ev = null; parts = []; cheer = 0; }
    if (!ev && q.length) { ev = q.shift(); ev.t = t; ev.done = false; } const e = ev, k = e ? Math.min(1, (t - e.t) / (Duel.ATTACK.includes(e.k) ? LEN : GO[e.k] || .4)) : 1, want = e ? e.d : F.d ?? 2, goal = 19 + want * 17; gap ??= goal; const move = goal - gap; gap += move * Math.min(1, dt * 7); step = Math.abs(move) > 1 ? step + dt : 0; cheer = Math.max(0, cheer - dt * .8); hurt = hurt.map(h => Math.max(0, h - dt * 4));
    const X = [160 - gap, 160 + gap], G0 = 98;
    if (e && !e.done && k >= .58) { e.done = true; const a = e.you ? 0 : 1, b = 1 - a, x = X[b], y = G0 - 34, dir = a ? -1 : 1; // the moment that it lands
      if (e.hit) { hurt[b] = 1; cheer = Math.min(1, cheer + (e.n >= 5 ? 1 : .6)); FX.spray(parts, 'blood', x - dir * 3, y, { n: 6 + e.n * 2, dir, v: 45 + e.n * 5 }); FX.spray(parts, 'spark', x - dir * 6, y, { n: 5, v: 70, life: .3 }); FX.say(parts, `−${e.n}${e.n >= 5 ? '!' : ''}`, x, y - 26, b ? '#ffe27a' : '#ff8a78', e.n >= 5 ? 20 : 16); FX.screen(b ? e.n >= 5 ? 'big' : 'hit' : 'hurt', cv); }
      else if (e.miss) { const stopped = e.miss === 'block'; if (stopped) FX.spray(parts, 'spark', x - dir * 10, y + 2, { n: 12, dir: -dir, v: 80, life: .35 }); FX.say(parts, stopped ? 'Stopped' : 'Miss', x, y - 26, stopped ? '#bcd9ee' : '#e9e2cf', 14); FX.screen(stopped ? 'block' : 'miss', cv); }
      else if (e.shoved) { hurt[b] = 1; FX.spray(parts, 'dust', x, G0 - 2, { n: 12, v: 40 }); FX.say(parts, e.shoved === 2 ? 'Down!' : 'Shoved', x, y - 26, '#f4efe0'); FX.screen('block', cv); } else if (e.k === 'shove') FX.say(parts, 'Holds', x, y - 26, '#e9e2cf');
      if (e.stop) { hurt[a] = 1; FX.spray(parts, 'blood', X[a], y, { n: 10, dir: -dir }); FX.say(parts, `−${e.stop}`, X[a], y - 26, a ? '#ffe27a' : '#ff8a78', 16); FX.screen(a ? 'hit' : 'hurt', cv); } if (e.k === 'rest') FX.spray(parts, 'dust', X[a] + dir * 5, G0 - 34, { n: 5, v: 14, life: .7 }); }
    if (e && k >= 1) ev = null;
    field(R, s, t, W, H); const hit = e && Duel.ATTACK.includes(e.k), man = (i, x, C) => { const u = i ? F.foe : F.you, d = i ? -1 : 1, mine = e && !!e.you === !i, down = u.down && !(e && !mine && k < .58) || i && F.stage === 'mercy' && !q.length && !e; if (down) return FX.fallen(R, x, G0 + 3, -d, { ...looks(u, C), t }); FX.fighter(R, x, G0, d, { ...looks(u, C), t, swing: mine && hit ? k : mine && e.k === 'shove' ? k * .5 : null, thrust: mine && (e.k === 'thrust' || e.k === 'shove'), hurt: hurt[i], step: step || (mine && e.k === 'circle' ? t : 0), block: !mine && e?.miss === 'block' && k > .4, guard: mine && e.k === 'guard' ? 3 : u.guard }); };
    const first = e?.you ? 1 : 0; man(first, X[first], first ? THEM : ME); man(1 - first, X[1 - first], first ? ME : THEM); FX.fly(parts, c, R, dt);
  }

  // ---- the end of somebody: over the whole screen, for about three seconds. A tap ends it at once
  // evil: you could have spared them, and the sky has seen it
  function finish(s, f, { evil, me }) {
    document.querySelector('.fx-kill')?.remove(); const box = document.createElement('div'); box.className = 'fx-kill'; const w = 240, h = 135, name = (me ? f.you : f.foe).name, big = name.replace(/^./, x => x.toUpperCase()); box.innerHTML = `<canvas width="${w}" height="${h}" role="img"></canvas><p></p><small>Tap to go on</small>`; const cv = box.firstChild, line = box.children[1]; cv.setAttribute('aria-label', `${big} is killed`); document.body.append(box);
    const t0 = now(), A = { ...looks(me ? f.foe : f.you, me ? THEM : ME), bleed: .4, z: 1.7 }, B = { ...looks(me ? f.you : f.foe, me ? ME : THEM), bleed: .9, z: 1.7 }, list = [], end = evil ? 4.2 : 3, hitAt = evil ? 1.25 : .85; let old = t0, thunder = false, struck = false, gone = false, view = { fight: null, turn: s.turn, flags: s.flags }; const place = f.place;
    const close = () => { if (gone) return; gone = true; removeEventListener('keydown', key); box.remove(); }, key = e => { if ([' ', 'Enter', 'Escape'].includes(e.key)) { e.preventDefault(); close(); } }; setTimeout(() => { box.addEventListener('pointerdown', e => { e.preventDefault(); }); box.addEventListener('click', close); addEventListener('keydown', key); }, 350);
    const bolt = (R, x, n) => { let y = 0, X = x; for (let i = 0; y < 74; i++) { const dx = (hash(i, n) - .5) * 17, dy = 6 + hash(i, n + 1) * 8; for (let j = 0; j < dy; j++) { R(X + dx * j / dy - 2, y + j, 6, 1, '#6f7fd8'); R(X + dx * j / dy, y + j, 2, 1, '#ffffff'); } if (i % 3 === 1) for (let j = 0; j < 16; j++) R(X + (hash(i, n) > .5 ? j : -j), y + j * .8, 2, 1, '#6f7fd8'); X += dx; y += dy; } };
    const frame = () => {
      if (gone) return; const T = now(), t = T - t0, dt = Math.min(.05, T - old); old = T; if (t > end) { if (!box.dataset.out) { box.dataset.out = 1; const a = box.animate([{ opacity: 1 }, { opacity: 0 }], 280); a.onfinish = close; } }
      const c = Pix.ctx(cv, 2, true), R = brush(c), G0 = h - 12, up = Math.min(1, t / (hitAt - .15)), k = Math.max(0, Math.min(1, (t - hitAt) / .16)), lit = evil && !FX.calm && (t > hitAt - .13 && t < hitAt + .1 ? 1 : t > hitAt + .5 && t < hitAt + .58 ? 2 : 0);
      if (lit === 1) { if (!thunder) { thunder = true; FX.screen('bolt', cv); } R(0, 0, w, h, '#eef4ff'); bolt(R, 172, 7); R(0, G0 - 34, w, 60, '#aeb9d4'); } else { field(R, view, T, w, h, { storm: evil, place }); if (evil) { c.fillStyle = 'rgba(14,16,40,.42)'; c.fillRect(0, 0, w, h); if (lit) bolt(R, 60, 23); } }
      const black = lit === 1 ? { col: '#0c0a14', dark: '#0c0a14' } : {}, pen = lit === 1 ? (x, y, a, b) => R(x, y, a, b, '#0c0a14') : R, sink = Math.min(1, Math.max(0, (t - hitAt - .25) / .45));
      if (sink < .5) FX.fighter(pen, 142, G0, -1, { ...B, ...black, t: T, kneel: 1, bare: 1, armour: B.armour, hurt: k * .8, type: 'none', swing: null }); else FX.fallen(pen, 158, G0 + 3, -1, { ...B, t: T, dead: 1, pool: Math.min(1, (sink - .5) * 2) });
      FX.fighter(pen, 98, G0, 1, { ...A, ...black, t: T, raise: k ? 1 - k : Math.max(.25, up), guard: 0, bare: 1, type: A.type === 'spear' ? 'sword' : A.type });
      if (!struck && k > .6) { struck = true; cheer = evil ? 0 : 1; FX.spray(list, 'blood', 136, G0 - 44, { n: 40, dir: 1, v: 90, life: .9 }); FX.screen(evil ? 'bad' : me ? 'hurt' : 'kill', cv); line.textContent = evil ? `${big} had already yielded.` : `${big} is dead.`; line.className = 'on'; }
      if (evil) for (let i = 0; i < 60; i++) { const y = (hash(i, 8) * h + T * 210) % h; R((hash(i, 9) * w + y * -.25 + w) % w, y, 1, 5, lit === 1 ? '#8d98b8' : '#7f8db4'); }
      FX.fly(list, c, R, dt); requestAnimationFrame(frame);
    }; if (FX.calm) line.textContent = `${big} is dead.`; requestAnimationFrame(frame);
  }

  // ---- what the rules have just done
  function play(list) { q.push(...list); if (q.length > 4) q.splice(0, q.length - 4); }
  function loop() { requestAnimationFrame(loop); if (document.hidden || cur?.fight?.kind !== 'duel' || FX.calm && !ev && !q.length && !parts.length) return; const cv = document.querySelector('canvas[data-px=duel]'); if (!cv) return; const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { if (!q.length && !ev) return; } draw(cv, cur); }
  if (typeof document !== 'undefined') requestAnimationFrame(loop);
  return { draw: (cv, s) => { cur = s; draw(cv, s); }, play, finish };
})();
if (typeof module !== 'undefined') module.exports = global.DuelUI = DuelUI;
