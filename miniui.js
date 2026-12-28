// Petty Lord: the screens, pictures and timing of the two minigames. The rules are in mini.js.
// Each minigame's explanation can be skipped for the rest of the save, and brought back. Your choices, your odds and the risk of death always stay
const Tutor = {
  NAMES: { forge: 'smithing', horse: 'horse-taming', joust: 'jousting', melee: 'hand-to-hand', battle: 'army battle', blaze: 'fire', bow: 'bow shot', hush: 'creeping', chant: 'chant', hunt: 'hunting' },
  on: (s, k) => !s.tutor?.[k],
  flip(s, k) { if (Object.hasOwn(Tutor.NAMES, k)) (s.tutor ??= {})[k] = Tutor.on(s, k) ? 1 : 0; },
  btn: (s, k) => `<div class="btns" style="margin:10px 0"><button class="plain sm" data-a="tutor" data-k="${k}">${Tutor.on(s, k) ? `Skip the ${Tutor.NAMES[k]} explanation from now on` : `Show the ${Tutor.NAMES[k]} explanation`}</button></div>`,
};
const MiniUI = (() => {
  const M = Mini, $ = q => document.querySelector(q), now = () => performance.now() / 1000, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, t0 = now(), key = '', struck = -9, last = 0, tap = null, run = null, over = null, prev = now(), mark = null, shown = [], drawn = 0;
  const pct = p => `${Math.round(p * 100)}%`, bar = (n, bad) => `<div class="meter"><i class="${bad ? 'lo' : ''}" style="width:${n}%"></i></div>`;
  const canvas = (label, act = '') => `<canvas id="mini-cv" class="scene" ${act} width="240" height="96" style="aspect-ratio:240/96" role="img" aria-label="${label}"></canvas>`;
  const HIT = 'data-a="blow"'; // a press on the picture or on the bar strikes, like the button
  const place = (at = now()) => { const t = (Math.max(0, at - t0) / M.sweep(cur)) % 2; return (t < 1 ? t : 2 - t) * 100; }; // where the marker is, 0 to 100
  // A blow is judged by where the marker was drawn on the screen, not by where it ought to have been. shown keeps what each frame drew: [when, place].
  // A frame reaches the eye when the next one has begun, and the screen needs a moment more. On a slow computer that can be a quarter of a second, so it is looked up and never guessed
  const SCREEN = .014, STEP = 5, FAR = 40, KEY = 'petty-lord-forge'; // the player can move every blow by STEP hundredths of a second, up to FAR
  let shift = (() => { try { const n = Math.round(+localStorage.getItem(KEY)); return Number.isFinite(n) ? Math.max(-FAR, Math.min(FAR, n)) : 0; } catch { return 0; } })();
  const seen = e => { const stamp = e.timeStamp / 1000, n = now(), at = stamp > n - 1 && stamp <= n ? stamp : n; if (shift) return place(eye(at)[0] - shift / 100); return eye(at)[1]; };
  const eye = at => { for (let i = shown.length - 2; i >= 0; i--) if (shown[i + 1][0] + SCREEN <= at) return shown[i]; return shown[0] || [at, place(at)]; };
  const timing = () => `<div class="timing"><small>Blows land ${shift ? `${Math.abs(shift) / 100} s ${shift > 0 ? 'earlier' : 'later'} than you press` : 'when you press'}</small><button class="plain sm" data-late="1" ${shift >= FAR ? 'disabled' : ''}>Earlier</button><button class="plain sm" data-late="-1" ${shift <= -FAR ? 'disabled' : ''}>Later</button></div>`;

  const odds = k => Trove.TIERS.map(t => `${t.name} ${t[k]}%`).join(', ') + '.';

  function lastBlow(m) { // a small still picture of where the blow before this one landed
    const k = m.blows.length, g = mark && k && mark.n === k ? mark : null, z = (a, c) => `<i class="${c}" style="left:${Math.max(0, g.zone - a)}%;right:${Math.max(0, 100 - g.zone - a)}%"></i>`;
    return `<div class="lastb"><small>Last blow</small><div class="aim">${g ? `${z(g.w * 1.7, 'near')}${z(g.w, 'good')}${z(g.w * .4, 'best')}<b style="left:${g.at}%"></b>` : ''}</div></div>`;
  }

  function view(s) {
    cur = s; const m = s.mini, tu = Tutor.on(s, m.k), tb = Tutor.btn(s, m.k);
    if (m.stage === 'pick' && m.k === 'forge') return `<h2>At the forge</h2><p>The smith hands you his second-best hammer. Choose what to make.${tu ? ' You strike six times, and each good blow counts.' : ''}</p>${tb}<p class="quiet">It costs one action, the iron, and 1 load of timber. You have ${s.iron} iron and ${s.timber} timber.</p><div class="opts wide">${Object.entries(M.PIECES).map(([k, p]) => { const no = M.lacks(s, k); return `<button data-a="forge" data-k="${k}" ${no ? 'disabled' : ''}><b>${p.name}: ${p.iron} iron</b><small>${p.what}. ${M.range(k)}</small><small>${no ? no : `${Trove.KINDS[k].length} different ones to discover`}</small></button>`; }).join('')}</div><div class="btns"><button class="plain" data-a="minileave">Not today</button></div>`;
    if (m.stage === 'pick') return `<h2>Wild horses</h2><p>A herd has come down off the hill, and three of them have stayed. You can try to tame one.${tu ? ` Win its trust, then get on, and stay on for ${M.RIDE} seconds.` : ''}</p>${tb}<p class="quiet">It costs one action. If you fall: 25% chance of Arms −1, and 4% chance that you are killed.</p><div class="opts wide">${Object.entries(M.HORSES).map(([k, h]) => `<button data-a="herd" data-k="${k}"><b>${h.name}</b><small>${h.what}.</small><small>${M.range(k)}. Fear starts at ${h.fear}</small></button>`).join('')}</div><div class="btns"><button class="plain" data-a="minileave">Leave them be</button></div>`;
    if (m.k === 'forge') {
      const w = M.width(s), n = M.sum(m), z = (a, c) => `<i class="${c}" style="left:${Math.max(0, m.zone - a)}%;right:${Math.max(0, 100 - m.zone - a)}%"></i>`;
      return `<h2>${M.PIECES[m.piece].name}: blow ${m.blows.length + 1} of ${M.BLOWS}</h2>${canvas('A glowing piece of iron on an anvil', HIT)}<div class="aim" ${HIT} aria-hidden="true">${z(w * 1.7, 'near')}${z(w, 'good')}${z(w * .4, 'best')}<b id="needle"></b></div>${lastBlow(m)}${timing()}
      <div class="btns"><button class="go big" id="strike" data-a="blow">Strike!</button><button class="plain big" data-a="reheat" ${m.fires && m.heat <= 90 ? '' : 'disabled'}>Back in the fire (${m.fires} left)</button></div>
      ${tu ? '<p style="margin-top:12px">Strike when the marker is on the bright gold. You can also press the picture or the bar. Gold is 3 points, orange is 2, and brown is 1.</p>' : ''}<div class="two" style="margin-top:12px"><div>Heat ${m.heat} of 100${bar(m.heat, m.heat < 45)}${tu ? '<p class="quiet">As the iron cools, the target shrinks and the marker speeds up. Each blow cools it by 20, and the fire gives back 50.</p>' : ''}</div><div><b>${n} points</b>${m.blows.length ? `, from ${m.blows.join(' + ')}` : ''}${bar(n / (M.BLOWS * 3) * 100)}${tu ? `<p class="quiet">Under ${M.SOUND} it cracks. ${M.SOUND} or more sells for 36 pence. ${M.FINE} or more is special gear, and ${M.MASTER} or more is a masterpiece, with buffs 30% better.</p>` : ''}</div></div>${tu ? `<p class="quiet">${odds('odds')} A masterpiece: ${odds('great').toLowerCase()}</p>` : ''}
      <div class="btns"><button class="plain sm" data-a="smith">Let the smith finish it (0 to 3 points a blow, 1.4 on average)</button></div>${tb}`;
    }
    const H = M.HORSES[m.horse], md = M.MOODS[m.mood], d = M.hard(s), ask = `Ride: ${d < .3 ? 'gentle' : d < .45 ? 'lively' : d < .65 ? 'rough' : 'terrible'}, ${Math.round(d * 100)} of 100`;
    if (m.stage === 'near') return `<h2>${H.name}</h2>${canvas(`A horse, ${md.name.toLowerCase()}`)}${m.said ? `<p aria-live="polite">${m.said}</p>` : ''}<p><b>${md.name}.</b> ${md.what}.</p><div class="two"><div>Trust ${m.trust}${bar(m.trust)}</div><div>Fear ${m.fear}${bar(m.fear, 1)}${tu ? '<p class="quiet">At 100 it runs, and is gone.</p>' : ''}</div></div>
      <div class="opts wide">${Object.entries(M.MOVES).map(([k, v]) => { const e = M.effect(s, k), no = m.left < 1 ? 'The light is going. Get on, or go home' : k === 'apple' && !m.apples ? 'No apples left' : ''; return `<button data-a="near" data-k="${k}" ${no ? 'disabled' : ''}><b>${v.name}</b><small>${no || `${e.trust ? `Trust +${e.trust}, f` : 'F'}ear ${e.fear > 0 ? '+' : '−'}${Math.abs(e.fear)}${m.fear + e.fear >= 100 ? '. It will run!' : ''}${k === 'apple' ? `. ${m.apples} left` : ''}`}</small></button>`; }).join('')}</div>
      <div class="btns"><button class="go big" data-a="mount">Get on</button></div><p class="quiet" style="margin-top:8px">${m.left} more thing${m.left === 1 ? '' : 's'} before dark. ${ask}.${tu ? ' More trust and less fear make it easier.' : ''}</p>${tb}`;
    return `<h2>Stay on!</h2>${canvas('You are on the back of a bucking horse')}<div class="aim ride" aria-hidden="true"><i class="near" style="left:0;right:0"></i><i class="good" style="left:20%;right:20%"></i><i class="best" style="left:40%;right:40%"></i><b id="needle" style="left:50%"></b></div><p id="ridesay" role="status">${ask}.${tu ? ' Tap the side opposite to the way you are falling, or use the left and right arrow keys. If the marker reaches either end, you are off.' : ''}</p>
      <div class="lean"><button data-lean="-1" ${run ? '' : 'disabled'}>◀ Lean left</button><button data-lean="1" ${run ? '' : 'disabled'}>Lean right ▶</button></div><div class="btns" id="ridego">${run ? '' : `<button class="go big" data-a="ridestart">Let go of the rope</button><button class="plain" data-a="fate">Shut your eyes and hold on: ${pct(M.luck(s))} chance</button>`}</div>${tu ? `<p class="quiet" style="margin-top:8px">Keep near the middle for the whole ${M.RIDE} seconds, and the horse’s buffs are 30% better.</p>` : ''}${run ? '' : tb}`;
  }

  // ---- pictures ----
  const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function drawForge(c, m, t) {
    const hot = m.heat / 100, glow = m.heat > 70 ? '#ffe28a' : m.heat > 40 ? '#ff9a3c' : m.heat > 15 ? '#c8452e' : '#6b5a5e', f = Math.floor(t * 8), swing = Math.max(0, 1 - (t - struck) * 5);
    R(c, 0, 0, 240, 96, '#2a2030'); for (let y = 0; y < 72; y += 8) for (let x = (y / 8 % 2) * 8; x < 240; x += 16) R(c, x, y, 15, 7, '#33283a'); R(c, 0, 72, 240, 24, '#4a3a34'); for (let x = 4; x < 240; x += 14) R(c, x, 78 + x % 11, 6, 1, '#3c2f2b');
    R(c, 14, 22, 58, 54, '#5d5560'); R(c, 18, 26, 50, 4, '#726977'); R(c, 24, 38, 38, 32, '#1a1218'); for (let i = 0; i < 9; i++) { const h = 6 + ((i * 7 + f * (3 + i % 3)) % 14) * (.5 + hot * .5); R(c, 26 + i * 4, 70 - h, 4, h, i % 2 ? '#e8622c' : '#f6a33a'); R(c, 27 + i * 4, 70 - h / 2, 2, h / 2, '#ffe28a'); }
    R(c, 128, 58, 56, 8, '#8b8f9a'); R(c, 118, 58, 12, 4, '#8b8f9a'); R(c, 128, 58, 56, 2, '#b8bcc6'); R(c, 142, 66, 28, 6, '#6a6e79'); R(c, 134, 72, 44, 6, '#6a6e79'); R(c, 130, 78, 52, 14, '#6e4a2c'); R(c, 130, 78, 52, 2, '#86603c');
    const n = m.blows.length, P = { sword: [[132, 54, 26 + n * 4, 4], [126, 55, 6, 2]], axe: [[140, 48, 12 + n, 10], [152, 52, 18, 3]], mace: [[138, 48, 10 + n, 10], [148 + n, 52, 22, 3]], shield: [[138, 50 - n, 30, 8 + n]], helm: [[144, 52 - n, 20, 6 + n], [140, 56, 28, 2]], coat: [[136, 50, 36, 8], [132, 52, 4, 5], [172, 52, 4, 5]] }[m.piece];
    if (hot > .2) { c.globalAlpha = .18 * hot + .05; R(c, 120, 38, 72, 22, '#ff9a3c'); c.globalAlpha = 1; } for (const [x, y, w, h] of P) { R(c, x, y, w, h, glow); R(c, x, y, w, 1, '#fff3c4'); }
    const up = swing > 0 ? 0 : 16 + Math.sin(t * 3) * 2; R(c, 196, 34, 12, 38, '#7c3b34'); R(c, 197, 22, 10, 11, '#e3b18a'); R(c, 196, 19, 12, 4, '#4b2e1e'); R(c, 197, 72, 4, 12, '#38405e'); R(c, 203, 72, 4, 12, '#38405e'); R(c, 176, 44 - up, 24, 4, '#e3b18a'); R(c, 160, 44 - up, 20, 3, '#8a6238'); R(c, 154, 40 - up, 10, 11, '#9da2ad'); R(c, 154, 40 - up, 10, 2, '#d3d7df');
    if (swing > 0) for (let i = 0; i < 4 + last * 7; i++) { const a = i * 2.4, r = (1 - swing) * (14 + i * 2 % 17); R(c, 158 + Math.cos(a) * r, 52 - Math.abs(Math.sin(a)) * r, 2, 2, i % 2 ? '#ffe28a' : '#ff9a3c'); }
  }
  const COAT = { mare: ['#8a5a34', '#6e4526', '#3b2417'], grey: ['#a9adb3', '#878c95', '#5a5f69'], black: ['#34323f', '#24222d', '#121118'] };
  function horse(c, x, y, k, mood, t, tilt = 0) {
    const [a, b, d] = COAT[k]; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(tilt);
    R(c, -24, -10, 44, 17, a); R(c, -24, 3, 44, 4, b); R(c, -26, -8, 4, 12, a); R(c, 12, -22, 10, 18, a); R(c, 16, -30, 9, 12, a); R(c, 22, -27, 13, 8, a); R(c, 31, -24, 5, 5, b); R(c, 11, -28, 5, 22, d); R(c, 25, -26, 2, 2, '#fff'); R(c, 26, -26, 1, 2, '#111');
    if (mood === 'angry') { R(c, 11, -31, 6, 3, b); R(c, 33, -20, 3, 1, '#fff'); } else if (mood === 'wary') { R(c, 16, -35, 3, 5, b); R(c, 20, -32, 4, 3, b); } else { R(c, 19, -36, 3, 6, b); R(c, 23, -35, 3, 5, b); }
    const sw = Math.round(Math.sin(t * 3) * 2); R(c, -30 - sw, -8, 5, 16, d); const L = mood === 'angry' ? Math.round(Math.max(0, Math.sin(t * 9)) * 4) : 0; for (const [q, lift] of [[-22, 0], [-14, 0], [8, 0], [15, L]]) { R(c, q, 7 - lift, 5, 14, b); R(c, q, 19 - lift, 5, 3, d); }
    if (k === 'mare') R(c, 15, 15 - L, 5, 4, '#efe6d8'); c.restore();
  }
  function person(c, x, y, tilt = 0, seat = false) { c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(tilt); R(c, -5, -18, 10, 14, '#7c3b34'); R(c, -4, -27, 8, 9, '#e3b18a'); R(c, -5, -30, 10, 4, '#4b2e1e'); R(c, 4, -15, 9, 3, '#e3b18a'); if (seat) R(c, -3, -4, 6, 11, '#38405e'); else { R(c, -4, -4, 3, 10, '#38405e'); R(c, 1, -4, 3, 10, '#38405e'); } c.restore(); }
  function field(c, t, move = 0) { Pix.sky((...a) => R(c, ...a), 0, 0, 240, 58, Scene.P[1].sky, { key: 'mini', clouds: Scene.P[1].cloud, far: Scene.vista(1, 52, 240, .6), t, deep: 8 }); Scene.earth(1, 'mini', 54, 240, 42, () => 1); for (let i = 0; i < 26; i++) R(c, (((i * 37 - move) % 250) + 250) % 250 - 5, 62 + i * 13 % 32, 4, 1, '#5d8a30'); for (let i = 0; i < 9; i++) { const x = (((i * 30 - move * .6) % 270) + 270) % 270 - 15; R(c, x, 50, 3, 12, '#8a6238'); R(c, x, 53, 30, 2, '#a37a4a'); } }
  function draw() {
    const cv = $('#mini-cv'), m = cur?.mini; if (!cv || !m) return; const c = Pix.ctx(cv, 2, true), t = calm() ? 0 : now();
    if (m.k === 'forge') return drawForge(c, m, now());
    if (m.stage === 'near') { field(c, t); person(c, 40 + m.trust * .75, 80); if (m.apples && m.mood !== 'angry') R(c, 54 + m.trust * .75, 62, 4, 4, '#c0392b'); horse(c, 175, 66, m.horse, m.mood, t); return; }
    const r = run || M.newRide(), jump = run ? Math.max(0, 1 - (r.t - r.kicked) * 2.2) : 0, tilt = run ? Math.sign(r.kick) * jump * -.22 : 0; field(c, t, run ? r.t * 46 : 0); R(c, 88, 88, 66, 3, '#5d8a30'); horse(c, 118, 66 - jump * 16, m.horse, run ? 'angry' : 'wary', t, tilt); person(c, 118 + r.x * 16, 57 - jump * 16, r.x * .9 + tilt, true);
  }

  // ---- time ----
  function frame() {
    requestAnimationFrame(frame); const m = cur?.mini, gap = now() - prev, dt = Math.min(.05, gap); prev = now(); if (!m || !$('#mini-cv')) { if (!m) run = null; return; }
    const k = m.k === 'forge' ? `${m.blows.length}:${m.fires}` : ''; if (k !== key) { key = k; t0 = now() - Math.random() * M.sweep(cur) * .4; shown = []; }
    const nd = $('#needle'); if (m.stage === 'work' && nd) { const t = now(), at = place(t); nd.style.left = at + '%'; shown.push([t, at]); if (shown.length > 90) shown.shift(); if (t - drawn < 1 / 15 && t - struck > .4) return; drawn = t; } // the picture behind needs 15 frames a second, so that the marker gets the rest
    if (m.stage === 'ride' && run) {
      const e = document.hidden ? null : M.step(run, M.hard(cur), dt); if (nd) nd.style.left = Math.max(0, Math.min(100, 50 + run.x * 50)) + '%'; const say = $('#ridesay'), left = Math.ceil(M.RIDE - run.t), text = `${left} second${left === 1 ? '' : 's'} to go`; if (say && say.textContent !== text) say.textContent = text;
      if (e) { const r = run; run = null; draw(); FX.screen(e === 'done' ? 'kill' : 'hurt', $('#mini-cv')); over?.(e === 'done', r.sway / M.RIDE < .2); return; }
    }
    draw();
  }
  const nudge = n => { shift = Math.max(-FAR, Math.min(FAR, shift + n * STEP)); try { localStorage.setItem(KEY, shift); } catch { /* it lasts until the page is closed */ } const e = $('.timing'); if (e) e.outerHTML = timing(); };
  const lean = w => { if (run) M.lean(run, w); };
  if (typeof document !== 'undefined') {
    requestAnimationFrame(frame);
    document.addEventListener('pointerdown', e => { tap = null; const b = e.target.closest?.('[data-a="blow"],[data-lean]'); if (!b) return; if (b.dataset.lean) { e.preventDefault(); lean(+b.dataset.lean); } else if (cur?.mini?.stage === 'work') tap = seen(e); }); // the moment of the press counts, not the release
    document.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && cur?.mini?.stage === 'work' && e.target.closest?.('[data-a="blow"]')) tap = seen(e); });
    document.addEventListener('keydown', e => { if (run && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); if (!e.repeat) lean(e.key === 'ArrowLeft' ? -1 : 1); } });
    document.addEventListener('click', e => { const b = e.target.closest?.('[data-late]'); if (b) nudge(+b.dataset.late); });
    document.addEventListener('click', e => { const b = e.target.closest?.('[data-lean]'); if (b && e.detail === 0) lean(+b.dataset.lean); }); // from a keyboard
  }
  return {
    view, blow(s) { const at = tap ?? place(eye(now())[0]); tap = null; const was = s.mini.blows.length, w = M.width(s), zone = s.mini.zone; mark = { n: was + 1, at, w, zone }; const before = s.mini.blows.reduce((a, b) => a + b, 0), r = M.blow(s, at); struck = now(); last = s.mini ? s.mini.blows.at(-1) : 2; setTimeout(() => FX.screen(['miss', 'block', 'hit', 'big'][last] || 'hit', $('#mini-cv')), 20); return [r, s.mini && s.mini.blows.length > was ? last : null, before]; },
    start(done) { over = done; run = M.newRide(); },
  };
})();
