// Only for the home screen version: saves the game on the phone, and says how to add it to the home screen.
(() => {
  const SOUNDS = {"sound/amb-birds.wav": "8eeabefcba09", "sound/amb-crowd.wav": "9a94d64942a5", "sound/amb-fire.wav": "5f73e868c3a5", "sound/amb-sea.wav": "a9b042c78322", "sound/amb-wind.wav": "b06d9f293537", "sound/autumn.mp3": "1705b2c7c712", "sound/baldwin.mp3": "89ef9e9722c0", "sound/battle.mp3": "860b5cb30423", "sound/boss.mp3": "9f29d8b36336", "sound/camp.mp3": "1d46a5d4ad5b", "sound/champion.mp3": "01d8b44c2689", "sound/chant.mp3": "615d8a8a4442", "sound/crown.mp3": "3fb15ebdde5b", "sound/dread.mp3": "a9e9f7853a0a", "sound/duel.mp3": "d111c7e2d714", "sound/evil.mp3": "06ac30b2ede8", "sound/fair.mp3": "2b5512b5cd2a", "sound/feast.mp3": "008f90f8daf2", "sound/field.mp3": "7ec023b3807e", "sound/home.mp3": "bcca2e028ecd", "sound/joust.mp3": "a41bcc1b103d", "sound/last.mp3": "e10d80508a5e", "sound/lost.mp3": "a66f72002844", "sound/meet.mp3": "238c4e140f8a", "sound/plot.mp3": "80bf60f85969", "sound/richard.mp3": "6156cbe3614d", "sound/road.mp3": "e8f6084460f8", "sound/saladin.mp3": "e588b7cdc37b", "sound/sfx.wav": "44482983ba43", "sound/slain.mp3": "8b75a845c7a7", "sound/spring.mp3": "def07848fd86", "sound/summer.mp3": "1ed862a20ccf", "sound/sun.mp3": "3845e64800e0", "sound/title.mp3": "6e0a454c1d77", "sound/vista.mp3": "dc2591925467", "sound/winter.mp3": "04c4e7ff3a44", "sound/won.mp3": "ab245aabd6dd"}, icon = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let box = null, timer = 0;
  function note(text, secs) {
    clearTimeout(timer); box?.remove(); box = document.createElement('div'); box.className = 'pa-note'; box.setAttribute('role', 'status');
    const p = document.createElement('p'), b = document.createElement('button'); p.textContent = text; b.textContent = 'OK'; b.addEventListener('click', () => box.remove());
    box.append(p, b); document.body.append(box); if (secs) timer = setTimeout(() => box.remove(), secs * 1000);
  }
  if (apple && !icon) note('To put Petty Lord on your home screen, tap Share (in newer versions of Safari it is behind the ••• button), then Add to Home Screen. Play from the new icon: a game started here in Safari stays in Safari.');
  if (!('serviceWorker' in navigator)) return;

  // An update is put in place by itself, but only before the first tap, so that it never interrupts a game.
  const old = navigator.serviceWorker.controller; let touched = false, going = false;
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true; }, { once: true, capture: true });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (old && !touched && !going) { going = true; location.reload(); } });
  const swap = w => { if (w && old && !touched) w.postMessage('go'); };
  const start = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  start.then(r => {
    swap(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') swap(w); }); });
    let last = Date.now(); // the iPhone often keeps the game open for days, so look again when the player comes back
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 36e5) { last = Date.now(); r.update().catch(() => {}); } });
  }, () => {});

  // The music is large, so it is fetched only once the game has its own icon. What is missing is fetched the next time.
  let busy = false;
  async function sounds() {
    if (busy) return; busy = true;
    try {
      await start; await navigator.serviceWorker.ready;
      const c = await caches.open('petty-lord-sound'), want = new Set(Object.entries(SOUNDS).map(([f, h]) => new URL(`${f}?${h}`, location.href).href)), have = new Set((await c.keys()).map(r => r.url)), need = [...want].filter(u => !have.has(u));
      if (need.length) {
        note('Saving the game and its music on this phone, about 30 MB. You can play meanwhile; please stay online until it says that it is finished.', 12);
        for (const u of need) { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw Error(u); await c.put(u, r); }
        note('Finished: Petty Lord is saved on this phone and can be played offline.', 12);
      }
      for (const u of have) if (!want.has(u)) await c.delete(u);
    } catch { /* offline or full: it goes on the next time */ } finally { busy = false; }
  }
  if (icon) { navigator.storage?.persist?.().catch(() => {}); sounds(); addEventListener('online', sounds); }
})();
