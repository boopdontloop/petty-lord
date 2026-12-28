// Petty Lord: the joust on screen: both riders from the side, and the other rider as you see them over the lance. The rules are in joust.js.
const JoustUI = (() => {
  const J = Joust, $ = q => document.querySelector(q), now = () => performance.now() / 1000, W = 240, H = 156, TOP = 58, Y = h => H - 4 - h * .92, CX = 112;
  const { esc } = FX, big = t => esc(t).replace(/^./, c => c.toUpperCase()), pct = p => `${Math.round(p * 100)}%`;
  let cur = null, run = null, crash = null, parts = [], mark = 0, over = null, prev = now(), hands = new Map();
  const push = () => { let n = 0; for (const v of hands.values()) n += v; return Math.sign(n); };

  function view(s) {
    cur = s; const tu = Tutor.on(s, 'joust'), f = s.fight, H0 = J.HABITS[f.foe.habit], y = f.you, o = f.foe, own = f.who === s.head && !f.champ;
    const table = `<div class="sides"><div><h3>${big(y.name)}</h3><p class="quiet">Arms ${y.arms}. Force ${y.force}. Seat ${y.seat}</p></div><div><h3>${big(o.name)}</h3><p class="quiet">Arms ${o.arms}. Force ${o.force}. Seat ${o.seat}</p></div></div>`;
    if (f.stage === 'ready') { const men = f.champOk ? War.ready(s) : [];
      return `<div class="story"><h2>A joust in ${esc(f.place)}</h2>${table}<p>${big(o.name)} ${H0.tell}. <b>${H0.what}.</b></p>${Tutor.btn(s, 'joust')}${tu ? `<p>You ride at each other three times, and guide the point of the lance yourself. Knock them off their horse to win at once. If nobody falls, whoever has more points wins.</p><ul class="lines"><li>Helmet 3 points, the middle of the shield 2, the rest of the shield 1. Hitting the horse is −1.</li><li>Force makes it likelier that you throw them. Seat keeps you on. A special horse, special armour and horse upgrades raise them, and Arms raises your seat.</li></ul>` : ''}<p>If you are thrown, there is a ${(J.deadly(s, f) * 100).toFixed(1)}% chance that it kills you.</p><h3>Who rides?</h3><div class="opts"><button data-a="jbegin" data-k="0"><b>${own ? 'Ride yourself' : `${big(y.name)} rides`}</b><small>Force ${y.force}, seat ${y.seat}</small></button>${men.map(m => { const r = J.rider(s, null, m); return `<button data-a="jbegin" data-k="${m.id}"><b>Send ${esc(m.name)}</b><small>Force ${r.force}, seat ${r.seat}. You guide his lance. He could die for you</small></button>`; }).join('')}</div><div class="btns"><button class="plain" data-a="jleave">Hand back the lance, and lose</button></div></div>`; }
    const q = J.odds(f), title = `Course ${f.course}${f.course > J.COURSES ? ', to settle a tie' : ` of ${J.COURSES}`}: ${f.score.map(n => n < 0 ? `−${-n}` : n).join(' to ')}`, cv = `<canvas id="joust-cv" class="scene" width="${W}" height="${H}" style="aspect-ratio:${W}/${H}" role="img" aria-label="Two riders with lances, and a close view of ${esc(o.name)}"></canvas>`;
    if (run) return `<h2>${title}</h2>${cv}<div class="lance"><button data-tip="1">▲<br>Raise</button><button data-spur="1">Spurs<br>Force +${J.SPUR}</button><button data-tip="-1">▼<br>Lower</button></div>${tu ? '<p class="quiet" style="margin-top:8px">Hold Raise or Lower to move the point. Spurs make the horse 45% faster, and the lance shakes 35% more. On a keyboard: up, down and space.</p>' : ''}`;
    return `<h2>${title}</h2>${cv}${f.lines.length ? `<p aria-live="polite">${esc(f.lines[0])}</p>` : `<p>${big(o.name)} ${H0.tell}. <b>${H0.what}.</b></p>`}
      <div class="opts">${Object.entries(J.SEATS).map(([k, x]) => `<button data-a="jsit" data-k="${k}" aria-pressed="${f.sit === k}" class="${f.sit === k ? 'on' : ''}"><b>${x.name}${f.sit === k ? ', chosen' : ''}</b><small>${x.what}</small></button>`).join('')}</div>
      <p><b>To throw them:</b> ${pct(q.throwHelm)} with a hit on the helmet, ${pct(q.throwBoss)} on the middle of the shield, ${pct(q.throwShield)} elsewhere on it. <b>To be thrown:</b> ${pct(q.off)} each course.</p>
      <div class="btns"><button class="go big" data-a="jride">Lower your lance, and ride</button></div><div class="btns"><button class="plain sm" data-a="jtrain">Ride with your eyes shut (${pct(J.TRAINED.helm)} helmet, ${pct(J.TRAINED.boss)} middle, ${pct(J.TRAINED.shield)} shield)</button><button class="plain sm" data-a="jleave">Hand back the lance, and lose</button></div>${f.lines.length > 1 ? `<ul class="lines">${f.lines.slice(1).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`;
  }

  // ---- pictures ----
  const COATS = [['#7a3a9c', '#e9c34a'], ['#2b62a0', '#f1ece0'], ['#2f7a4a', '#f1ece0'], ['#26242e', '#c8452e']], HORSE = [['#8a5a34', '#6e4526', '#3b2417'], ['#a9adb3', '#878c95', '#5a5f69'], ['#4a3a34', '#38291f', '#1e1613'], ['#d8cbb0', '#b9a985', '#7d6a50']], ME = ['#b0342c', '#f1ece0'];
  const COL = { horse: '#8e3227', low: '#5a4a44', shield: '#d9772b', boss: '#ffd75e', high: '#5a4a44', helm: '#5d8a3a', air: '#38405e' };
  function draw() {
    const cv = $('#joust-cv'), f = cur?.fight; if (!cv || f?.kind !== 'joust') return; const c = Pix.ctx(cv, 2, true), R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, past = crash ? Math.min(.55, (now() - crash.at) * .6) : 0, d = run ? Math.min(1, run.d) + past : 0, t = run ? run.t + (crash ? now() - crash.at : 0) : now() * .3, h = run ? J.tip(run) : 92;
    // from the side
    Pix.sky(R, 0, 0, W, 30, Scene.P[1].sky, { t, key: 'lists', clouds: Scene.P[1].cloud }); R(0, 20, W, 12, '#7a4a2a'); for (let i = 0; i < 48; i++) { const b = Math.round(Math.abs(Math.sin(t * 7 + i * 1.7)) * (run ? 1.6 : 0)); R(i * 5, 19 - b, 4, 4, ['#e3b18a', '#d29a72', '#f0c7a4'][i % 3]); R(i * 5, 23 - b, 4, 5, ['#b0342c', '#2b62a0', '#2f7a4a', '#c79a2e', '#7a3a9c'][i * 7 % 5]); } R(0, 28, W, 3, '#5b3520');
    for (let i = 0; i < 6; i++) { R(14 + i * 42, 6, 1, 24, '#3b2417'); R(15 + i * 42, 6, 9, 5, i % 2 ? '#b0342c' : '#e9c34a'); } Scene.earth(1, 'lists', 31, W, TOP - 31, () => 0);
    const mount = (x, dir, hc, col, low) => { const g = Math.sin(t * 13 + (dir < 0 ? 1 : 0)) * (run ? 1.6 : 0), P = (a, b, w, k, q) => R(dir > 0 ? x + a : x - a - w, 53 + b + g * .5, w, k, q); // a rider and a horse, facing along dir
      P(-13, -14, 22, 8, hc[0]); P(-13, -8, 22, 2, hc[1]); P(6, -20, 5, 9, hc[0]); P(8, -21, 8, 4, hc[0]); P(5, -20, 2, 9, hc[2]); P(-16, -13, 3, 7, hc[2]); for (const [a, k] of [[-12, 0], [-8, 1], [3, 1], [6, 0]]) { const m = run ? Math.sin(t * 13 + k * 3) * 3 : 0; P(a + m, -7, 2, 7, hc[1]); }
      P(-9, -14, 14, 5, col[0]); P(-5, -25, 7, 11, col[0]); P(-4, -31, 5, 6, '#b8bcc6'); P(1, -29, 1, 3, '#5d6470'); P(-2, -24, 6, 8, col[1]); P(0, -22, 2, 4, col[0]); const q = low; for (let i = 0; i < 26; i++) P(1 + i, -20 - Math.round(q * i / 26), 1, 1, i > 23 ? '#f1ece0' : '#a37a4a'); };
    mount(16 + d * 92, 1, HORSE[0], ME, run ? (h - 50) * .22 : 22); mount(W - 16 - d * 92, -1, HORSE[f.foe.coat % 4], COATS[f.foe.coat % 4], run ? 2 - d * 2 : 20);
    // over the lance: the height of the point decides what you hit
    Pix.stamp('tiltsky', 0, TOP, W, 42, g => { g.sky(Scene.P[1].sky, 42); for (let i = 0; i < 6; i++) g.heap(i * 48 + 6, 40, 44 + i % 3 * 12, 14 + i * 5 % 9, Scene.P[1].cloud.map(Paint.int), i); }); for (let i = 0; i < 20; i++) Scene.fir(1, i * 13 + 2, TOP + 37, 11, 13 + i * 7 % 8, i); Scene.earth(1, 'tilt', TOP + 34, W, H - TOP - 34, () => 1); for (let i = 0; i < 26; i++) R(i * 53 % W, TOP + 40 + ((i * 17 + d * 60) % 54), 5, 1, '#5d8a30'); R(0, TOP, W, 2, '#1d1510');
    const F = COATS[f.foe.coat % 4], K = HORSE[f.foe.coat % 4], sway = run ? Math.round(Math.sin(t * 6.5) * 1.5) : 0, x = CX + sway, B = (a, lo, hi, w, col) => R(x + a - w / 2, Y(hi), w, Y(lo) - Y(hi), col);
    B(-15, -4, 20, 8, K[1]); B(15, -4, 20, 8, K[1]); B(0, 4, 32, 38, F[0]); for (let i = -2; i < 3; i++) B(i * 8, 4, 9, 4, F[1]); B(0, 0, 29, 15, K[0]); B(0, 0, 9, 11, K[1]); B(-6, 28, 33, 3, K[0]); B(6, 28, 33, 3, K[0]); B(-4, 18, 21, 2, '#111'); B(4, 18, 21, 2, '#111'); B(0, 22, 29, 3, K[2]);
    B(-17, 22, 46, 7, F[0]); B(17, 22, 46, 7, F[0]); B(0, 32, 72, 26, F[0]); B(-15, 52, 70, 8, '#8b8f9a'); B(15, 52, 70, 8, '#8b8f9a'); B(0, 69, 75, 10, '#8b8f9a'); B(0, 73, 81, 13, '#b8bcc6'); B(0, 80, 84, 7, '#d3d7df'); B(0, 74, 78, 9, '#e3b18a'); B(0, 74, 81, 2, '#6a6e79'); B(-3, 77, 78.5, 2, '#111'); B(3, 77, 78.5, 2, '#111');
    B(0, 40, 64, 28, '#1d1510'); B(0, 34, 40, 16, '#1d1510'); B(0, 41, 63, 26, F[1]); B(0, 36, 41, 14, F[1]); B(0, 41, 63, 4, F[0]); B(0, 45, 54, 26, F[0]); B(0, 46, 53, 9, '#ffd75e'); B(0, 48, 51, 4, '#fff3c4');
    R(W - 30, TOP + 2, 30, H, '#1d1510'); let lo = 0; for (const z of J.ZONES) { R(W - 27, Y(Math.min(100, z.to)), 24, Y(lo) - Y(Math.min(100, z.to)) - 1, COL[z.k]); lo = z.to; } c.fillStyle = '#1d1510'; c.font = "bold 9px 'Lord Text',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [a, n] of [[78.5, '3'], [59, '1'], [49.5, '2'], [39.5, '1']]) c.fillText(n, W - 15, Y(a) + .5); c.fillStyle = '#fff'; c.fillText('−1', W - 15, Y(12));
    const ty = Y(h), tx = CX; for (let i = 0; i <= 60; i++) { const k = i / 60, w = 7 - k * 5; R(26 + (tx - 26) * k - 1, H + 10 + (ty - H - 10) * k - w / 2, 3, w, i % 10 < 5 ? '#b0342c' : '#f1ece0'); } R(tx - 3, ty - 3, 7, 7, '#1d1510'); R(tx - 2, ty - 2, 5, 5, '#fff'); R(tx + 5, ty, W - 30 - tx - 5, 1, '#ffffff66'); R(W - 30, ty - 1, 30, 3, '#1d1510'); R(W - 30, ty, 30, 1, '#fff');
    if (run) { R(4, TOP + 6, 60, 6, '#1d1510'); R(5, TOP + 7, 58 * Math.min(1, d), 4, d > .75 ? '#e8622c' : '#ffd75e'); } FX.fly(parts, c, R, Math.min(.05, now() - mark)); mark = now();
  }

  // ---- time ----
  function frame() {
    requestAnimationFrame(frame); const dt = Math.min(.05, now() - prev); prev = now(); if (cur?.fight?.kind !== 'joust') { run = null; return; } if (!$('#joust-cv')) return;
    if (crash) { draw(); if (now() - crash.at > .95) { const { r, f } = crash; crash = run = null; over(J.tip(r), r.spur); if (f.last?.[3]) FX.screen('hurt', $('#joust-cv')); else if (f.last?.[2]) FX.screen('kill', $('#joust-cv')); } return; }
    if (run && !document.hidden && J.step(run, push(), cur.fight.you.wob, dt)) { // the lances meet: a moment to see where yours went
      hands.clear(); const h = J.tip(run), z = J.ZONES.find(z => h <= z.to) || { k: 'air' }, [say, kind, bits] = { helm: ['The helmet!', 'big', 'spark'], boss: ['The middle of the shield!', 'big', 'wood'], shield: ['The shield', 'hit', 'wood'], horse: ['You hit the horse', 'bad', 'blood'] }[z.k] || ['Miss', 'miss', 'dust']; crash = { at: now(), r: run, f: cur.fight, hit: !['air', 'low', 'high'].includes(z.k) }; parts = [];
      FX.spray(parts, bits, CX, Y(h), { n: 26, v: 95, life: .8 }); if (crash.hit) FX.spray(parts, 'wood', W / 2, 34, { n: 26, v: 80, life: .9 }); FX.say(parts, say, CX, Math.max(TOP + 18, Y(h) - 12), kind === 'miss' || kind === 'bad' ? '#e9e2cf' : '#ffe27a', 16); FX.screen(kind, $('#joust-cv'));
    } draw();
  }
  function spur() { if (!run || run.spur) return; run.spur = true; const b = $('[data-spur]'); if (b) { b.disabled = true; b.textContent = 'Faster!'; } }
  if (typeof document !== 'undefined') {
    requestAnimationFrame(frame); const KEY = { ArrowUp: 1, ArrowDown: -1 };
    document.addEventListener('pointerdown', e => { if (!run) return; const b = e.target.closest?.('[data-tip],[data-spur]'); if (!b) return; e.preventDefault(); if (b.dataset.spur) spur(); else hands.set(e.pointerId, +b.dataset.tip); });
    for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => hands.delete(e.pointerId)); addEventListener('blur', () => hands.clear());
    document.addEventListener('contextmenu', e => { if (run && e.target.closest?.('[data-tip],[data-spur]')) e.preventDefault(); });
    document.addEventListener('keydown', e => { if (!run) return; if (KEY[e.key]) { e.preventDefault(); hands.set(e.key, KEY[e.key]); } else if (e.key === ' ') { e.preventDefault(); spur(); } }); document.addEventListener('keyup', e => hands.delete(e.key));
  }
  return { view, start(done) { over = done; crash = null; parts = []; hands.clear(); run = J.start(); } };
})();
