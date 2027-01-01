/* Arcade sounds, made in code. Browsers only allow sound after a tap, so wake() runs on every tap. */
const Sound = (() => {
  const KEY = 'guck-arcade-sound';
  let ac, noise, tearing, on = true;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  function wake() {
    if (!on && !Music.on) return;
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
  /* ---- the cutscene ---- */
  function puff(at, len, type, from, to, vol) { // one shaped breath of noise
    const t = ac.currentTime + at, s = hiss(), f = ac.createBiquadFilter(), v = ac.createGain(); f.type = type; f.Q.value = 1; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.001, t); v.gain.exponentialRampToValueAtTime(vol, t + len * .25); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(v).connect(ac.destination); s.start(t); s.stop(t + len + .02);
  }
  function note(at, len, type, from, to, vol) {
    const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  }
  const SCENE = {
    crunch() { for (const at of [0, .09, .3, .38, .62]) puff(at, .07, 'bandpass', 2600, 1200, .5); },
    yell() { note(0, .5, 'sawtooth', 520, 90, .16); note(0, .7, 'square', 370, 62, .09); note(0, .35, 'triangle', 120, 40, .5); puff(0, .3, 'bandpass', 1800, 500, .3); },
    sigh() { puff(0, 1.15, 'bandpass', 1500, 380, .3); note(.05, .9, 'triangle', 235, 130, .07); },
    jingle() { [523, 659, 784, 1047].forEach((f, i) => note(i * .09, .3, 'triangle', f, f - 1, .2)); },
    jackpot() { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => { note(i * .1, .34, 'square', f, f - 1, .07); note(i * .1, .4, 'triangle', f, f - 1, .2); }); },
    chime() { note(0, .7, 'sine', 988, 986, .22); note(.2, 1.1, 'sine', 784, 782, .22); }
  };
  // the wheel's beak hitting a peg. `speed` runs from 0 to 1
  function clack(speed) { if (ready()) { note(0, .045, 'square', 900 + speed * 500, 260, .05 + speed * .04); puff(0, .03, 'bandpass', 2400, 1400, .25); } }
  // Waits for the sound to switch on, but not for long: a late sound is worse than none.
  function scene(id) {
    if (!on || !ac) return; if (ready()) return SCENE[id](); // no ac means nobody has tapped yet
    const asked = Date.now(); ac.resume().then(() => { if (ready() && Date.now() - asked < 400) SCENE[id](); }).catch(() => {});
  }
  function toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} if (on) wake(); else quiet(); return on; }
  for (const n of ['click', 'touchend', 'keydown']) addEventListener(n, wake, true); // before the button's own action, so its sound is ready
  document.addEventListener('visibilitychange', () => { try { if (ac) document.hidden ? ac.suspend() : ac.resume(); } catch (e) {} });
  return { tear, quiet, snap, clack, scene, wake, toggle, get ctx() { return ac; }, get on() { return on; } };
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
