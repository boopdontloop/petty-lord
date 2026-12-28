// Petty Lord: the screens, pictures and timing of the small games inside incidents. The rules are in feats.js.
const FeatsUI = (() => {
  const F = Feats, $ = q => document.querySelector(q), now = () => performance.now() / 1000, W = 240, H = 104;
  let cur = null, run = null, over = null, prev = now(), hold = false, play = null, held = null, parts = [], mark = 0, shown = null;
  const HOW = {
    blaze: `Tap whatever is burning to throw a bucket of water on it. You have ${F.MOST} buckets, and they take a moment to fill again. A THING that burns too long is lost, and fire spreads to the THINGs beside it. Keep it going for ${F.SPARKS} seconds, until nothing burns. If 5 THINGs are lost, it gets away.`,
    bow: `It runs, stops, and runs again. The arrow lands in the middle of the picture, just under half a second after you let go. Hit it ${F.NEED} times. You have ${F.ARROWS} arrows, and after ${F.LATE} seconds it is gone.`,
    hush: `Hold the button to creep forward, and let go to stand still. When he stirs, he may be about to look round. If he sees you move, the first time costs you some ground, and the second time you are caught. You have ${F.DAWN} seconds until it gets light.`,
    chant: 'Four singers, with one note each: a higher square on the page is a higher note. Listen to the line, and then give it back in the same order. A note fades from the page once it has been sung, and comes back when you sing it right. There are three lines, each longer than the one before. One mistake is forgiven, and there is no hurry.',
  };
  const GO = { blaze: 'Take the first bucket', bow: 'Draw the bow', hush: 'Set off', chant: 'Listen' }, TONE = [262, 294, 349, 440];
  const cv = label => `<canvas id="feat-cv" class="scene" width="${W}" height="${H}" style="aspect-ratio:${W}/${H}" role="img" aria-label="${label}"></canvas>`;

  function view(s) {
    cur = s; const f = s.fight, k = f.game, tu = Tutor.on(s, k), p = Math.round(f.p * 100);
    if (!run) return `<div class="story"><h2>${F.NAMES[k]}</h2><p>${F.say(f)}</p>${tu ? `<p>${HOW[k].replace(/THING/g, Thatch.thing(f.ev))}</p>` : ''}${Tutor.btn(s, k)}<p class="quiet">${f.free ? `This is practice: nothing comes of it. It is as hard as it would be with odds of ${p}%.` : `The better your odds would have been, the easier this is. Here they were ${p}%.`}</p><div class="btns"><button class="go big" data-a="featgo">${GO[k]}</button><button class="plain" data-a="featluck">${f.free ? 'Leave it' : `Leave it to chance: ${p}%`}</button></div></div>`;
    if (k === 'blaze') return `<h2>${F.NAMES[k]}</h2><p id="featsay" role="status"></p>${Thatch.view(run, f.ev)}`;
    if (k === 'bow') return `<h2>${F.NAMES[k]}</h2>${cv('Something is running from side to side in front of you')}<p id="featsay" role="status"></p><div class="lean one"><button data-loose="1">Let go!</button></div>`;
    if (k === 'hush') return `<h2>${F.NAMES[k]}</h2>${cv('You are creeping past a man with a lantern')}<p id="featsay" role="status"></p><div class="lean one"><button data-creep="1">Hold to creep</button></div>`;
    return `<h2>${F.NAMES[k]}</h2><p id="featsay" role="status"></p>${Chant.view()}`;
  }

  // ---- the chant, note by note ----
  const sound = i => Sound.bell(TONE[i]);
  const bells = on => document.querySelectorAll('[data-note]').forEach(b => { b.disabled = !on; });
  const flash = (i, n) => { const b = $(`[data-note="${i}"]`); if (!b) return; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), n); sound(i); };
  function sayLine(first) { bells(false); play = { i: 0, t: first, gap: .62 - .14 * (1 - run.e) }; tell(`Line ${run.round + 1} of 3: listen.`); }
  function chantFrame(dt) { Chant.frame(run, !!play); if (!play) return; play.t -= dt; if (play.t > 0) return; if (play.i < run.tune.length) { if (!play.i) Chant.line(run.tune.length); flash(run.tune[play.i], play.gap * 620); Chant.sung(run.tune[play.i], play.i, play.gap * .62, 'heard'); play.i++; play.t = play.gap; } else { play = null; bells(true); tell(`Line ${run.round + 1} of 3: your turn. ${run.tune.length} notes.${run.slips ? '' : ' No more mistakes.'}`); } }
  function note(n) { if (!run || play || cur?.fight?.game !== 'chant') return; flash(n, 240); Chant.sung(n, run.at, .34, run.tune[run.at] === n ? 'mine' : 'bad'); const r = F.sing(run, n); if (r === 'won' || r === 'lost') return done(r); if (r === 'line') sayLine(.9); else if (r === 'again') { sayLine(1.1); tell('That was not it. Listen again.'); } else tell(`Line ${run.round + 1} of 3: ${run.at} of ${run.tune.length} notes.`); }

  // ---- pictures ----
  const R = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function roof() {
    Thatch.frame(run, cur);
    const left = Math.ceil(F.SPARKS - run.t); tell(`Buckets: ${Math.floor(run.water)} of ${F.MOST}. Lost: ${run.ash} of 5. ${left > 0 ? `${left} second${left === 1 ? '' : 's'} to go` : 'Put out what is left!'}`);
  }
  function wood(c, night, snow) { const q = snow ? 3 : 1, P = Scene.P[q]; Pix.sky((...a) => R(c, ...a), 0, 0, W, 60, night ? ['#141a38', '#25305a', '#3a4a78'] : P.sky, { key: 'wood', clouds: night ? ['#7c86b4', '#4f5a8c', '#38427a', '#2a3462'] : P.cloud, far: Scene.vista(q, 56, W, .5), deep: 6 }); for (let i = 0; i < 22; i++) Scene.fir(q, i * 12 - 4, 61, 13, 30 + i * 7 % 14, i); Scene.earth(q, 'wood', 59, W, H - 59, () => 1); for (let i = 0; i < 9; i++) (i % 3 ? Scene.fir : Scene.wood)(q, i * 29 + i % 3 * 4, 66 + i % 4 * 3, i % 3 ? 22 : 30, i % 3 ? 54 : 44, i); if (night) R(c, 0, 0, W, H, '#0c143cb0'); }
  function beast(c, x, y, way, dog, t, still) { const g = still ? 0 : Math.sin(t * 22) * 3, a = dog ? '#7a4a2a' : '#6d7480', b = dog ? '#5b3520' : '#4d535e', P = (p, q, w, h, k) => R(c, way > 0 ? x + p : x - p - w, y + q, w, h, k); P(-11, -11, 20, 8, a); P(-11, -5, 20, 2, b); P(7, -16, 9, 8, a); P(15, -13, 4, 4, b); P(8, -19, 2, 4, b); P(12, -19, 2, 4, b); P(-17, -11, 7, 3, b); for (const [p, k] of [[-10, 1], [-5, -1], [3, 1], [6, -1]]) P(p + g * k * .6, -3, 3, 7, b); P(13, -14, 1, 1, '#ffe28a'); }
  function drawBow(c, t) {
    wood(c, false, Game.season(cur) === 3); const mid = W / 2, half = run.w / 100 * W, dog = cur.fight.ev === 't_maddog'; R(c, mid - half, 86, half * 2, 4, '#b0342c'); R(c, mid - 1, 82, 2, 12, '#1d1510'); const way = run.rest > 0 ? (run.x > 50 ? -1 : 1) : Math.sign(run.to - run.x) || 1; beast(c, run.x / 100 * W, 80, way, dog, t, run.rest > 0);
    for (const a of run.air) { const k = 1 - a.t / F.FLY; R(c, mid - 1, H - k * (H - 74), 2, 9, '#5b3520'); R(c, mid - 1, H - k * (H - 74), 2, 3, '#d3d7df'); } if (run.last && run.last !== shown) { shown = run.last; FX.screen(run.last.hit ? 'hit' : 'miss', $('#feat-cv')); FX.spray(parts, run.last.hit ? 'blood' : 'dust', mid, run.last.hit ? 72 : 78, { n: 12, v: 60 }); } FX.fly(parts, c, (...a) => R(c, ...a), Math.min(.05, Math.max(0, t - mark))); mark = t; if (run.last && run.t - run.last.t < .7) { c.fillStyle = run.last.hit ? '#8e2219' : '#1d1510'; c.font = "bold 12px 'Lord Text',sans-serif"; c.textAlign = 'center'; c.fillText(run.last.hit ? 'Hit!' : 'Missed', mid, 58); }
    tell(`Hits: ${run.hits} of ${F.NEED}. Arrows: ${run.left}. ${Math.max(0, Math.ceil(F.LATE - run.t))} seconds.`);
  }
  function drawHush(c, t) {
    const here = run.look === 'here', stir = run.look === 'stir'; Creep.draw(c, (...a) => R(c, ...a), t, run, hold, cur.fight, () => wood(c, true));
    const left = Math.max(0, Math.ceil(F.DAWN - run.t)); tell(`${here ? 'He is looking!' : stir ? 'He stirs.' : 'He is looking away.'} ${run.luck ? '' : 'He has heard you once. '}${left} second${left === 1 ? '' : 's'} until light.`);
  }
  const tell = t => { const e = $('#featsay'); if (e && e.textContent !== t) e.textContent = t; };

  // ---- time ----
  function done(r) { const won = r === 'won'; FX.screen(won ? 'kill' : 'bad', $('#feat-cv')); run = null; play = null; hold = false; held = null; over?.(won); }
  function frame() {
    requestAnimationFrame(frame); const dt = Math.min(.05, now() - prev); prev = now(); if (cur?.fight?.kind !== 'feat') { run = null; return; } if (!run || document.hidden || !$('#featsay')) return; const k = cur.fight.game;
    if (k === 'chant') return chantFrame(dt); const r = k === 'blaze' ? F.blazeStep(run, dt) : k === 'bow' ? F.bowStep(run, dt) : F.hushStep(run, hold, dt); if (r) return done(r);
    if (k === 'blaze') return roof(); const e = $('#feat-cv'); if (!e) return; const c = Pix.ctx(e, 2, true); (k === 'bow' ? drawBow : drawHush)(c, run.t);
  }
  const press = b => { if (b.dataset.cell) { if (F.douse(run, +b.dataset.cell)) { Thatch.splash(run, +b.dataset.cell); FX.screen('block', b); } } else if (b.dataset.loose) F.loose(run); else if (b.dataset.note) note(+b.dataset.note); };
  if (typeof document !== 'undefined') {
    requestAnimationFrame(frame); const mine = e => run && e.target.closest?.('[data-cell],[data-loose],[data-note],[data-creep]'), stop = () => { hold = false; held = null; };
    document.addEventListener('pointerdown', e => { const b = mine(e); if (!b || b.disabled) return; e.preventDefault(); if (b.dataset.creep) { hold = true; held = e.pointerId; } else press(b); });
    for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (held === e.pointerId) stop(); }); addEventListener('blur', stop);
    document.addEventListener('contextmenu', e => { if (mine(e)) e.preventDefault(); });
    document.addEventListener('click', e => { const b = mine(e); if (b && e.detail === 0 && !b.dataset.creep) press(b); }); // from a keyboard
    document.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && mine(e)?.dataset.creep) { e.preventDefault(); hold = true; } }); document.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hold = false; });
  }
  return { view, busy: () => !!run, start(s, fn) { over = fn; hold = false; parts = []; mark = 0; shown = null; Thatch.start(); Creep.start(); const k = s.fight.game; run = F[k](F.ease(s)); Chant.start(run.tune?.length); }, begin() { if (cur?.fight?.game === 'chant') sayLine(.6); $('[data-loose],[data-creep]')?.focus({ preventScroll: true }); const box = $('.thatch,.chant,.lean.one')?.getBoundingClientRect(); if (box && ($('main h2').getBoundingClientRect().top < 0 || box.bottom > innerHeight)) $('main h2').scrollIntoView({ block: 'start' }); } };
})();
