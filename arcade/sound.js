/* Arcade sounds, made in code. Browsers only allow sound after a tap, so wake() runs on every tap. */
const Sound = (() => {
  const KEY = 'guck-arcade-sound';
  let ac, noise, tearing, on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  function wake() {
    if (!on) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {}
  }
  const ready = () => on && ac && ac.state === 'running';
  function hiss() { // one second of crackly noise, reused by every paper sound
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .12 ? 1 : .35); }
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s;
  }
  // speed runs from 0 (still) to 1 (fast). The tear gets louder and sharper with it, and fades when it stops.
  function tear(speed) {
    if (!ready()) return;
    if (!tearing) { const src = hiss(), band = ac.createBiquadFilter(), vol = ac.createGain(); band.type = 'bandpass'; band.Q.value = .8; vol.gain.value = 0; src.connect(band).connect(vol).connect(ac.destination); src.start(); tearing = { src, band, vol }; }
    const t = ac.currentTime, g = tearing.vol.gain; tearing.band.frequency.setTargetAtTime(1500 + speed * 3800, t, .03);
    g.cancelScheduledValues(t); g.setTargetAtTime(.05 + speed * .22, t, .012); g.setTargetAtTime(0, t + .06, .04);
  }
  function quiet() { if (tearing) { const { src, vol } = tearing; tearing = null; try { vol.gain.setTargetAtTime(0, ac.currentTime, .02); src.stop(ac.currentTime + .15); } catch (e) {} } }
  function snap() {
    quiet(); if (!ready()) return;
    const t = ac.currentTime, s = hiss(), f = ac.createBiquadFilter(), v = ac.createGain(); f.type = 'highpass'; f.frequency.value = 1800; v.gain.setValueAtTime(.35, t); v.gain.exponentialRampToValueAtTime(.001, t + .16); s.connect(f).connect(v).connect(ac.destination); s.start(t); s.stop(t + .18);
    const o = ac.createOscillator(), w = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(55, t + .14); w.gain.setValueAtTime(.3, t); w.gain.exponentialRampToValueAtTime(.001, t + .17); o.connect(w).connect(ac.destination); o.start(t); o.stop(t + .2);
  }
  function toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} if (on) wake(); else quiet(); return on; }
  for (const n of ['click', 'touchend', 'keydown']) addEventListener(n, wake);
  return { tear, quiet, snap, toggle, get on() { return on; } };
})();

/* A buzz you can feel. Android vibrates. iPhone browsers have no vibration control, but flipping a
   hidden native switch gives a small tick on some versions, so tick() tries that. Never rely on it. */
const Feel = (() => {
  let flip;
  const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  function tick(ms) {
    if (navigator.vibrate) return buzz(ms);
    try {
      if (!flip) { flip = document.createElement('label'); flip.style.display = 'none'; flip.setAttribute('aria-hidden', 'true'); flip.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(flip); }
      flip.click();
    } catch (e) {}
  }
  return { buzz, tick };
})();
