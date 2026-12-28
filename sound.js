// Petty Lord: the music and the sounds. Loaded last. It listens to the game from outside: which screen is showing, and every blow that FX.screen shows.
// The files are in sound/. The score, and the scripts that play and record it, are in design/sound/ in the project files.
const Sound = (() => {
  const KEY = 'petty-lord-sound', DIR = 'sound/', q = x => document.querySelector(x), HOUSE = .75; // HOUSE: how loud the music is against the blows
  // name: [title, seconds before it comes round again]. The end of each round rings on over the start of the next. No seconds: it is played once
  // home is for the tabs, vista for the full-screen view, camp for the crusade camps, fair for a town. The four seasons, the field, the road, the sun and the chant are only played when they are picked in the menu
  const TUNES = {
    home: ['Hearth and Hall', 134.4], vista: ['From the Hill', 126.72], camp: ['Campfires', 109.12],
    title: ['Petty Lord', 55.68], spring: ['The Manor, in spring', 49.92], summer: ['The Manor, in summer', 44.16], autumn: ['The Manor, in autumn', 55.68], winter: ['The Manor, in winter', 50.4], field: ['Field and Furrow', 30.96], fair: ['Market Day', 31.68], joust: ['The Lists', 23.76],
    plot: ['Whispers', 60.48], feast: ['The Red Feast', 33.6], duel: ['Steel', 27.2], battle: ['The Shield Wall', 34.72], boss: ['The Champion', 40.896], road: ['The Long Road', 61.44], sun: ['Under a White Sun', 38.4], chant: ['Jerusalem', 41.28], crown: ['The Crown', 46.08], last: ['The Last Candle', 50.4],
    meet: ['A Great Name'], champion: ['The Champion Comes'], richard: ['The Lionheart'], saladin: ['Salah ad-Din'], baldwin: ['The Leper King'], won: ['Won'], lost: ['Lost'], slain: ['Slain'], evil: ['Blood on the Grass'], dread: ['Bad News'],
  };
  const FIGHTS = ['duel', 'battle', 'boss', 'joust', 'feast'];
  // where each effect starts in sfx.wav, and how long it is
  const AT = { hit1: [0.0, 0.284], hit2: [0.314, 0.284], hit3: [0.628, 0.284], big1: [0.942, 0.4639], big2: [1.4359, 0.49], block1: [1.9559, 0.3625], block2: [2.3484, 0.3367], block3: [2.715, 0.3449], miss1: [3.09, 0.2543], miss2: [3.3742, 0.2243], swing1: [3.6286, 0.1793], swing2: [3.8379, 0.1626], hurt1: [4.0305, 0.4979], hurt2: [4.5584, 0.487], kill: [5.0753, 0.9164], bolt: [6.0217, 3.4458], bad: [9.4975, 2.2153], anvil0: [11.7429, 0.4711], anvil1: [12.244, 0.5716], anvil2: [12.8456, 0.5526], anvil3: [13.4282, 0.5694], arrow: [14.0276, 0.2203], thunk: [14.278, 0.1882], lance: [14.4961, 0.6352], hoof1: [15.1613, 0.1799], hoof2: [15.3712, 0.1607], fall: [15.5619, 0.481], dog: [16.073, 1.1994], splash: [17.3024, 0.6263], coin1: [17.9587, 0.469], coin2: [18.4577, 0.4809], page1: [18.9687, 0.2585], page2: [19.2571, 0.2577], tap: [19.5449, 0.09], no: [19.6649, 0.25], hammer: [19.9449, 0.5856], bell: [20.5604, 2.4442], season: [23.0346, 1.7307], horn: [24.7953, 2.0097], draw: [26.835, 0.6673], quill: [27.5323, 0.4193], cheer: [27.9816, 2.5798], groan: [30.5914, 1.8878] };
  const MANY = {}; for (const k in AT) { const m = /^(\D+)(\d)$/.exec(k); if (m && m[1] !== 'anvil') (MANY[m[1]] ??= []).push(k); }

  // ---- what the player has chosen: kept apart from the save, so that it belongs to the device
  const set = { music: 60, fx: 80, on: 1, pick: '' };
  try { const o = JSON.parse(localStorage.getItem(KEY)); for (const k of ['music', 'fx', 'on']) if (Number.isFinite(o?.[k])) set[k] = o[k]; if (o?.pick in TUNES) set.pick = o.pick; } catch { /* the usual levels */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* only for this visit */ } };

  // ---- the desk ----
  let ctx = null, out, bus = {}, sheet = null, last = {}, log = null;
  const store = new Map(), get = f => { // a file, ready to play. The newest few are kept; a tune takes about 20 MB once it is opened up
    let p = store.get(f); if (p) { store.delete(f); store.set(f, p); return p; }
    p = fetch(DIR + f).then(r => { if (!r.ok) throw Error(f); return r.arrayBuffer(); }).then(b => new Promise((yes, no) => ctx.decodeAudioData(b, yes, no))); store.set(f, p); p.catch(() => store.delete(f));
    const big = [...store.keys()].filter(k => k.endsWith('.mp3')); for (const k of big.slice(0, Math.max(0, big.length - 5))) store.delete(k); return p;
  };
  const level = (node, v, t = .05) => { const g = node.gain, n = ctx.currentTime; g.cancelScheduledValues(n); g.setTargetAtTime(v, n, t); };
  function levels() { if (!ctx) return; level(bus.music, set.on * (set.music / 100) ** 1.6 * HOUSE); level(bus.fx, set.on * (set.fx / 100) ** 1.6); level(bus.air, set.on * (set.fx / 100) ** 1.6); }
  function wake() { // browsers only let a page make sound after a tap or a key
    if (!set.on && !ctx) return; const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return;
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* older phones */ } // an iPhone's silent switch is respected, and other music is not stopped
      ctx = new C({ latencyHint: 'interactive' }); out = ctx.createDynamicsCompressor(); out.threshold.value = -9; out.knee.value = 6; out.ratio.value = 6; out.attack.value = .004; out.release.value = .18; out.connect(ctx.destination);
      for (const k of ['music', 'fx', 'air']) { bus[k] = ctx.createGain(); bus[k].gain.value = 0; } bus.duck = ctx.createGain(); bus.duck.connect(bus.music); for (const k of ['music', 'fx', 'air']) bus[k].connect(out);
      levels(); get('sfx.wav').then(b => { sheet = b; }, () => {}); setInterval(tick, 200); tick();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume?.().catch(() => {});
  }

  // ---- effects ----
  function play(name, o = {}) {
    log?.push([performance.now(), 'fx', name]); if (!ctx || !sheet || !set.on || !set.fx || ctx.state !== 'running') return; let k = name; const L = MANY[name];
    if (L) { let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === last[name]) i = (i + 1) % L.length; last[name] = i; k = L[i]; } const a = AT[k]; if (!a) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sheet; s.playbackRate.value = (o.rate || 1) * (o.exact ? 1 : .96 + Math.random() * .08); g.gain.value = o.vol ?? 1; s.connect(g); g.connect(bus.fx); s.start(ctx.currentTime + (o.in || 0), a[0], a[1]); s.onended = () => g.disconnect();
  }

  // ---- music: one tune at a time, with short pieces laid over it ----
  let now = null, want = '', since = 0, over = null, held = null; // now: { name, next, gain, ends }
  const mark = {}; // where each loop was left, so that it goes on from there after a fight or another screen
  function strike(t, name, buf, at, from = 0) { const s = ctx.createBufferSource(); s.buffer = buf; s.connect(t.gain); s.start(at, from); t.src.push(s); s.onended = () => { t.src.splice(t.src.indexOf(s), 1); if (!t.src.length && t.dead) t.gain.disconnect(); }; }
  function drop(t, secs) { if (!t || t.dead) return; t.dead = true; const n = ctx.currentTime; t.gain.gain.cancelScheduledValues(n); t.gain.gain.setTargetAtTime(0, n, secs / 3); for (const s of t.src) try { s.stop(n + secs * 1.6); } catch { /* it had ended */ } }
  const leave = (t, secs) => { if (!t) return; leave(t.old, secs); t.old = null; if (t.buf && !t.dead && !FIGHTS.includes(t.name)) mark[t.name] = (ctx.currentTime - t.t0) % TUNES[t.name][1]; drop(t, secs); };
  function begin(name) { // the old tune plays on until the new one has arrived, so that it is never quiet in between
    const fight = FIGHTS.includes(name), old = now?.buf ? now : now?.old || null; if (now && now !== old) drop(now, .2); log?.push([performance.now(), 'tune', name]); if (!name) { leave(old, 1.5); now = null; return; }
    if (old?.name === name) { now = old; return; } // back before the new one came
    const t = now = { name, old, src: [], gain: ctx.createGain(), next: 0, buf: null }; t.gain.gain.value = 0; t.gain.connect(bus.duck);
    get(name + '.mp3').then(b => { if (now !== t) return; leave(t.old, fight ? .5 : 1.8); t.old = null; t.buf = b; const n = ctx.currentTime + .03; t.gain.gain.setValueAtTime(fight ? .9 : 0, n); t.gain.gain.linearRampToValueAtTime(1, n + (fight ? .1 : 1.2)); const from = mark[name] || 0; t.t0 = n - from; strike(t, name, b, n, from); t.next = t.t0 + TUNES[name][1]; }, () => { t.failed = performance.now(); });
  }
  function sting(name, o = {}) { // a short piece over the tune, which goes quiet for it
    log?.push([performance.now(), 'sting', name]); if (!ctx || !set.on || !set.music) return; if (over) drop(over, .25); const t = over = { name, src: [], gain: ctx.createGain(), t0: performance.now() }; t.gain.connect(bus.music);
    get(name + '.mp3').then(b => { if (over !== t) return; if (o.sharp && performance.now() - t.t0 > 400) { over = null; level(bus.duck, 1, .6); return; } level(bus.duck, name === 'dread' || name === 'meet' || OWN.includes(name) ? .25 : .06, .12); strike(t, name, b, ctx.currentTime); t.until = ctx.currentTime + Math.max(1, b.duration - 2.2); }, () => { if (over === t) { over = null; level(bus.duck, 1, .4); } });
  }
  let air = { k: '', node: null };
  function breath(k) { // birds, wind, water or a crowd, very low
    if (air.k === k) return; const old = air; air = { k, node: null }; if (old.node) { const { s, g } = old.node; level(g, 0, .5); s.stop(ctx.currentTime + 2.5); } if (!k) return; const mine = air;
    get(`amb-${k === 'embers' ? 'fire' : k}.wav`).then(b => { if (air !== mine) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(bus.air); s.start(); level(g, { birds: .11, wind: .16, sea: .3, crowd: .16, fire: .3, embers: .12 }[k], 1.2); air.node = { s, g }; s.onended = () => g.disconnect(); }, () => { if (air === mine) air = { k: '', node: null }; });
  }
  function tick() {
    if (!ctx || ctx.state !== 'running') return; const n = ctx.currentTime, P = performance.now(); if (over?.until && n > over.until) { over = null; level(bus.duck, 1, .7); }
    if (held && !q('.fx-kill')) { const h = held; held = null; sting(h); } // the killing was skipped with a tap
    if (dying && !q('.fx-kill')) { dying = false; choose(); }
    if (red && P > red) { red = 0; choose(); }
    if (far !== !!q('dialog.vw[open]')) { far = !far; choose(); }
    const w = set.pick && TUNES[set.pick][1] ? set.pick : want, off = !set.on || !set.music; breath(set.on && set.fx ? weather : '');
    if (off) { if (now) { leave(now, .4); now = null; } return; }
    if (now?.failed && P - now.failed > 8000) now = now.old; if (w !== (now?.name || '') && (P >= since || FIGHTS.includes(w) || !now)) begin(w);
    for (const t of [now, now?.old]) if (t?.buf && n > t.next - 3) { const at = Math.max(n, t.next); strike(t, t.name, t.buf, at); t.next = at + TUNES[t.name][1]; }
  }

  // ---- what is on the screen, and so what should be heard ----
  let s = null, view = {}, kind = '', kindAt = 0, was = null, weather = '', red = 0, far = false, ev = '', final = false, act = '', dying = false;
  // a great name comes in. A later incident only has to carry intro: 'saladin', or any other name, and is found by itself
  const INTRO = { open_william: 'meet', open_english: 'meet', open_heir: 'meet', tall4: 'meet', crowned: 'crown', summons: 'meet', champion: 'meet', hist1086: 'meet', oldlord: 'meet', dared: 'champion' }, OWN = ['champion', 'richard', 'saladin', 'baldwin'];
  const DREAD = new Set(['sg_night', 'sm_fire', 'sk_child', 'sk_last', 'dam', 'bandits', 'robbers', 'insects', 'sickness', 'murder', 'murrain', 'bandits2', 'creditors', 'hist1315', 'hist1348', 'rv_adam', 'rk_adam', 'hx1069w', 'justice', 'fallen', 'roses1', 'n_leper', 'refugees', 'road_robbers']), GRIM = new Set(['murder', 'justice', 'scheme', 'taken', 'bandits', 'bandits2', 'robbers', 'road_robbers', 'struggle', 'dam2', 'creditors', 'lender', 'roses1', 'roses2', 'hist1348', 'hist1139']), SAD = new Set(['funeral', 'heirs', 'roses3', 'fallen', 'hist1315', 'p_last', 'match_dead']);
  const root = id => String(id || '').split('~')[0];
  function choose() {
    let w; const f = view.result ? null : s?.fight, e = view.result ? '' : root(s?.queue[0]), sn = s ? Game.season(s) : 0; weather = '';
    if (!s) w = 'title';
    else if (s.over && !view.result && !f) w = ['jerusalem', 'cathedral'].includes(s.over) || s.firstCrown && s.over === 'life' ? 'crown' : 'last';
    else if (f) {
      w = { duel: 'duel', battle: 'battle', melee: 'battle', joust: 'joust', hunt: 'plot', feat: 'plot' }[f.kind] || 'battle'; if (f.kind === 'melee' && final || f.boss && f.kind !== 'melee') w = 'boss';
      if (f.kind === 'feat') { if (f.game === 'blaze') { w = 'duel'; weather = 'fire'; } else if (f.game === 'chant') w = ''; } if (['duel', 'joust'].includes(f.kind)) weather = 'crowd'; if (f.kind === 'hunt') weather = sn === 3 ? 'wind' : 'birds';
    } else if (red) w = 'feast';
    else if (s.mini) { w = want && want !== 'title' ? want : 'home'; weather = s.mini.k === 'forge' ? 'fire' : 'birds'; }
    else if (far) { w = 'vista'; weather = sn < 2 ? 'birds' : 'wind'; }
    else if (GRIM.has(e)) w = 'plot'; else if (SAD.has(e)) w = 'last'; else if (e === 'crowned') w = 'crown'; else if (/^open_(english|norman|home)/.test(e)) w = 'title';
    else if (Crusade.away(s)) { const at = root(s.queue[0]) === 'cross_camp' ? '' : Crusade.PLACE_OF(s); w = 'camp'; weather = at === 'sea' || at === 'port' ? 'sea' : at === 'road' || at === 'desert' ? 'wind' : 'embers'; } // one piece for both tabs, Camp and Gear, on every page of a crusade
    else if (view.tab === 'travel' && s.visit) { w = 'fair'; weather = 'crowd'; }
    else { w = 'home'; weather = sn < 2 ? 'birds' : 'wind'; }
    if (q('.fx-kill')) { weather = ''; if (held) w = want; dying = true; } // the fight goes on until the blow has fallen
    if (w !== want) { const P = performance.now(); if (!FIGHTS.includes(want) && !FIGHTS.includes(w)) since = P + (want ? 1400 : 0); want = w; } // a quick look at another page does not change the tune
  }
  const look = x => x && { silver: x.silver, turn: x.turn, fight: x.fight, wins: x.fought ? [...x.fought.duel, ...x.fought.battle] : [], over: x.over, head: x.head, vault: x.itemId || 0, dead: Dynasty.head(x)?.dead, plot: !!x.plot, work: JSON.stringify([x.project, x.keep?.work, x.lands?.map(l => [l.project, l.work, l.build, l.craft, l.shops])]) };
  function see(state, v) { // called by ui.js each time that it has drawn the page
    const old = was, same = s === state || !!(old && state && s && s.origin === state.origin && s.name === state.name); s = state; view = v; const n = was = s ? look(s) : null;
    if (s?.fight) { if (old?.fight !== s.fight) final = false; kind = s.fight.kind; kindAt = 0; } else if (s?.mini) { kind = s.mini.k; kindAt = 0; } else if (!kindAt) kindAt = performance.now();
    if (n && old && same) {
      if (n.turn > old.turn) play('season'); else if (n.silver !== old.silver && !n.fight && !old.fight && !['undo', 'w'].includes(act)) play('coin', { vol: Math.min(1, .5 + Math.abs(n.silver - old.silver) / 200) });
      if (n.work !== old.work && n.turn === old.turn && !['undo', 'unbuild', 'unkeep', 'halt'].includes(act)) play('hammer'); if (n.plot && !old.plot) { play('draw'); sting('dread'); }
      if (old.fight && !n.fight && v.result) ended(old, n);
    }
    if (n?.over && !old?.over && !['jerusalem', 'cathedral'].includes(n.over) && !held && !(over && /slain|lost|evil/.test(over.name))) sting(s.firstCrown && n.over === 'life' ? 'won' : 'slain');
    const e = v.result || s?.fight || !s ? '' : s.queue[0] || ''; if (e !== ev) { ev = e; if (e) { const k = root(e); let it; try { it = Story.get(e, s)?.intro; } catch { /* no such incident */ } const name = it ? (OWN.includes(it) ? it : 'meet') : INTRO[k]; if (name && TUNES[name] && !TUNES[name][1]) sting(name); else if (DREAD.has(k)) sting('dread'); else if (old) play('page'); } }
    if (s?.fight && !v.result && old?.fight !== s.fight) { if (s.fight.boss && s.fight.kind !== 'melee') sting('champion'); else if (['duel', 'battle', 'melee'].includes(s.fight.kind)) play('draw'); if (s.fight.kind === 'joust') play('horn'); }
    if (ctx && s?.fight && ['duel', 'battle', 'melee', 'joust'].includes(s.fight.kind)) for (const k of s.fight.stage === 'mercy' ? ['won', 'evil'] : s.fight.death ? ['slain', 'won'] : ['lost', 'won']) get(k + '.mp3').catch(() => {}); // ready before the last blow, so that the music falls with it
    act = ''; choose();
  }
  let fate = null; // how the last fight ended, as the rules have it
  function ended(old, n) {
    const f = old.fight, r = fate; fate = null; let k = '';
    if (n.dead || n.over || r?.slain) k = 'slain'; else if (['duel', 'battle', 'melee', 'joust'].includes(f.kind)) { const g = i => n.wins[i] > old.wins[i]; k = r ? r.draw ? '' : r.win ? 'won' : 'lost' : g(0) || g(3) ? 'won' : g(1) || g(4) ? 'lost' : ''; }
    if (!k) return; if (act === 'mercy-kill') k = 'evil'; if (q('.fx-kill')) held = k; else sting(k);
  }

  // ---- blows: the sound of whatever FX.screen has just shown, in the fight that it belongs to
  const MAP = {
    forge: { miss: ['anvil0'], block: ['anvil1'], hit: ['anvil2'], big: ['anvil3'] }, horse: { kill: ['cheer', 'hoof'], hurt: ['fall'] },
    joust: { big: ['lance', 'cheer'], hit: ['lance'], miss: ['miss', 'groan'], bad: ['fall', 'groan'], hurt: ['fall', 'groan'], kill: ['fall', 'cheer'] }, hunt: { hit: ['thunk'], big: ['thunk', 'fall'], bad: ['bad'], hurt: ['hurt'] },
    feat: { hit: ['thunk'], miss: ['miss'], block: ['splash'], kill: ['season'], bad: ['bad'] },
  };
  let army = 0; const fled = new WeakSet(); // fled: the units whose running away has been heard
  function blow(k) {
    log?.push([performance.now(), 'blow', k]); const box = q('.fx-kill');
    if (box) { // the killing scene: the thunder comes with the lightning, and the music with the thunder
      const h = held; if (k === 'bolt') { held = null; play('bolt', { exact: 1 }); sting('evil', { sharp: 1 }); choose(); return; }
      play('kill', { exact: 1 }); if (h) { held = null; sting(h); choose(); } return;
    }
    const at = s?.fight?.kind || s?.mini?.k || (performance.now() - kindAt < 1500 ? kind : ''); if (at === 'battle') army = performance.now(); const L = MAP[at]?.[k]; if (L) for (const x of L) play(x); else play(k);
    if (at === 'duel' && (k === 'big' || k === 'hurt')) play('cheer', { vol: .35 });
  }
  const wrap = (o, k, f) => { const g = o?.[k]; if (typeof g !== 'function') return; o[k] = function (...a) { const r = g.apply(this, a); try { f(r, a); } catch { /* a sound is never worth a stopped game */ } return r; }; };
  if (typeof document !== 'undefined') {
    wrap(FX, 'screen', (r, a) => blow(a[0]));
    wrap(War, 'end', (r, a) => { fate = a[1]; }); wrap(War, 'turn', () => { // a turn of the big battle: riders move, arrows fly, those who have met strike each other, and somebody may run
      const f = s?.fight || was?.fight; if (f?.kind !== 'battle' || performance.now() - army < 400) return; const U = f.units, met = U.filter(u => u.foe && !u.broke).length, one = L => L[Math.floor(Math.random() * L.length)];
      if (U.some(u => u.kind === 'horse' && u.ran)) for (const at of [0, .13, .26, .48, .61, .74]) play('hoof', { in: at, vol: .5 }); (f.shots || []).slice(0, 4).forEach((x, i) => { play('arrow', { in: i * .07, vol: .7 }); play('thunk', { in: .3 + i * .08, vol: .5 }); });
      for (let i = 0; i < Math.min(9, met * 2); i++) play(one(['hit', 'block', 'block', 'swing', 'big']), { in: .22 + i * .1 + Math.random() * .05, vol: .3 + Math.random() * .3 }); for (const [side, k] of [[0, 'groan'], [1, 'cheer']]) if (U.some(u => u.side === side && u.broke && !fled.has(u))) play(k, { in: .5, vol: .6 }); for (const u of U) if (u.broke) fled.add(u);
    });
    wrap(Press, 'step', (how, [p]) => { for (const [k] of p.ev) if (k === 'boss') { final = true; choose(); sting('champion'); } else if (k === 'head') play('kill'); else if (k === 'orbs') play('bad'); });
    wrap(Hunt, 'shoot', ok => ok && play('arrow')); wrap(Hunt, 'step', (how, [r]) => { for (const [k] of r.ev) if (k === 'dog') play('dog'); }); wrap(Feats, 'loose', () => play('arrow'));
    const beat = (a, b, step) => Math.floor(b / step) > Math.floor(a / step); let ridden = 0, kicked = -9;
    wrap(Joust, 'step', (done, [r]) => { if (r.t < ridden) ridden = 0; if (!done) for (const x of [0, .13, .26]) if (beat(ridden - x, r.t - x, .483)) play('hoof', { vol: .35 + r.d * .65 }); ridden = r.t; });
    wrap(Mini, 'step', (e, [r]) => { if (r.kicked > 0 && r.kicked !== kicked) { play('hoof'); play('hoof', { in: .11, vol: .7 }); } kicked = r.kicked; });

    // ---- the hands: taps, keys and the settings
    for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend?.(); else wake(); });
    addEventListener('pointerdown', e => { const b = e.target.closest?.('button'); if (b?.disabled && b.dataset.a) play('no'); }, true);
    addEventListener('click', e => { const b = e.target.closest?.('[data-a]'); if (!b || b.disabled) return; const { a, k } = b.dataset; act = a === 'mercy' && k === 'kill' ? 'mercy-kill' : a; if (a === 'choose' && /bar the doors/i.test(b.textContent)) { red = performance.now() + 33000; play('draw'); play('hurt', { in: .5 }); } if (['end', 'pass'].includes(a)) play('horn', { vol: .6 }); else if (['tab', 'view', 'menu', 'fold', 'brief', 'place', 'wing', 'camp'].includes(a)) play('page'); else if (a === 'save' || a === 'copy') play('quill'); else if (!['blow', 'strike', 'choose', 'ok', 'phase', 'mercy', 'huntgo', 'jride', 'pfight'].includes(a)) play('tap'); }, true);
    const paint = () => { for (const b of document.querySelectorAll('[data-snd=on]')) { b.setAttribute('aria-pressed', !!set.on); b.setAttribute('aria-label', set.on ? 'Turn the sound off' : 'Turn the sound on'); b.title = set.on ? 'Sound on' : 'Sound off'; } const m = q('#snd-music-n'), f = q('#snd-fx-n'); if (m) m.textContent = pc(set.music); if (f) f.textContent = pc(set.fx); };
    document.addEventListener('click', e => { const b = e.target.closest?.('[data-snd=on]'); if (!b) return; set.on = set.on ? 0 : 1; keep(); wake(); levels(); if (set.on) play('tap'); else if (over) { drop(over, .2); over = null; level(bus.duck, 1); } tick(); paint(); });
    document.addEventListener('input', e => { const k = e.target.dataset?.snd; if (k !== 'music' && k !== 'fx') return; set[k] = +e.target.value; if (!set.on) set.on = 1; wake(); levels(); keep(); paint(); });
    document.addEventListener('change', e => { const k = e.target.dataset?.snd; if (k === 'fx') play('hit'); if (k !== 'pick') return; const v = e.target.value; if (v && !TUNES[v][1]) { wake(); sting(v); e.target.value = set.pick; return; } set.pick = v; if (v && !set.on) { set.on = 1; paint(); } since = 0; wake(); levels(); keep(); tick(); });
  }
  const pc = n => n ? `${n}%` : 'off';
  const button = () => `<button data-snd="on" class="snd" aria-pressed="${!!set.on}" aria-label="${set.on ? 'Turn the sound off' : 'Turn the sound on'}" title="${set.on ? 'Sound on' : 'Sound off'}"><span aria-hidden="true">♪</span></button>`;
  const slide = (k, name) => `<label class="slide"><span>${name} <b id="snd-${k}-n">${pc(set[k])}</b></span><input type="range" min="0" max="100" step="5" value="${set[k]}" id="snd-${k}" data-snd="${k}"></label>`;
  const opts = f => Object.entries(TUNES).filter(([, t]) => f === !!t[1]).map(([k, t]) => `<option value="${k}" ${set.pick === k ? 'selected' : ''}>${t[0]}</option>`).join('');
  const menu = () => `<h3>Sound</h3><p>The ♪ button at the top turns all of it on and off.</p><div class="sound">${slide('music', 'Music')}${slide('fx', 'Effects')}<label>What the orchestra plays<select id="snd-pick" data-snd="pick"><option value="">Whatever fits the moment</option><optgroup label="Always this">${opts(true)}</optgroup><optgroup label="Hear it once">${opts(false)}</optgroup></select></label></div><p class="quiet">Instruments: VSCO 2 Community Edition by Versilian Studios, and Fluid R3 by Frank Wen.</p>`;
  return { see, play, button, menu, blow, bell: hz => play('bell', { rate: hz / 196, exact: 1, vol: .8 }), set, TUNES, test: () => { log = []; return { log, get now() { return now?.name || ''; }, get want() { return want; }, get over() { return over?.name || ''; }, get air() { return air.k; }, get ctx() { return ctx; }, get out() { return out; }, bus }; } };
})();
if (typeof module !== 'undefined') module.exports = global.Sound = Sound;
