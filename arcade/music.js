/* The arcade's background music: an original tune, played live from the notes below.
   Each section is 8 bars. A bar is [chord, melody]. Melody notes are name:length, 16 lengths to a bar, and r is a rest.
   To add a track later, add it to TRACKS with the same shape. */
const Music = (() => {
  const KEY = 'guck-arcade-music', LEVEL = .3;
  const TRACKS = {
    arcade: {
      bpm: 132, order: ['a', 'a2', 'b', 'c'],
      a: [['F', 'A5:3 G5:3 A5:2 C6:4 A5:2 G5:2'], ['G', 'B5:3 A5:3 G5:2 D5:6 r:2'], ['Em', 'G5:3 E5:3 G5:2 B5:4 A5:2 G5:2'], ['Am', 'A5:3 E5:3 C5:2 E5:6 r:2'],
        ['F', 'A5:3 G5:3 A5:2 C6:4 D6:2 C6:2'], ['G', 'B5:3 G5:3 B5:2 D6:6 r:2'], ['C', 'E6:3 D6:3 C6:2 G5:4 A5:2 B5:2'], ['C', 'C6:6 r:2 G5:2 A5:2 C6:4']],
      a2: [['F', 'A5:3 G5:3 A5:2 C6:4 A5:2 G5:2'], ['G', 'B5:3 A5:3 G5:2 D5:6 r:2'], ['Em', 'G5:3 E5:3 G5:2 B5:4 A5:2 G5:2'], ['Am', 'A5:3 E5:3 C5:2 E5:6 r:2'],
        ['F', 'A5:3 G5:3 A5:2 C6:4 D6:2 C6:2'], ['G', 'B5:3 G5:3 B5:2 D6:6 r:2'], ['C', 'E6:3 D6:3 C6:2 G5:3 E5:3 G5:2'], ['C', 'C6:3 C6:3 C6:2 C6:4 r:4']],
      b: [['Am', 'C5:2 E5:2 A5:2 E5:2 C6:3 B5:3 A5:2'], ['F', 'A5:4 r:2 F5:2 A5:3 G5:3 F5:2'], ['C', 'G5:2 E5:2 G5:2 C6:2 E6:3 D6:3 C6:2'], ['G', 'D6:6 r:2 B5:3 A5:3 B5:2'],
        ['Am', 'C6:3 A5:3 E5:2 A5:3 B5:3 C6:2'], ['F', 'D6:3 C6:3 A5:2 F5:4 A5:2 C6:2'], ['G', 'B5:2 B5:2 r:2 B5:2 D6:3 B5:3 G5:2'], ['G', 'G5:2 A5:2 B5:2 D6:2 G6:4 r:4']],
      c: [['F', 'C5:8 A4:8'], ['G', 'D5:8 B4:8'], ['Am', 'E5:12 r:4'], ['Am', 'E5:4 D5:4 C5:8'], ['F', 'A4:4 C5:4 F5:8'], ['G', 'G5:8 D5:8'], ['C', 'E5:8 G5:8'], ['G', 'G5:2 r:2 G5:2 r:2 G5:2 A5:2 B5:2 r:2']],
      calm: ['c'] // sections with a softer lead and lighter drums
    }
  };
  const CHORD = { C: [48, 52, 55], F: [41, 57, 60], G: [43, 55, 59], Em: [40, 55, 59], Am: [45, 57, 60] }; // [bass, two more tones]
  const THIRD = { C: 60, F: 65, G: 62, Em: 64, Am: 64 };
  const midi = n => 12 * (+n.slice(-1) + 1) + 'C D EF G A B'.indexOf(n[0]), hz = m => 440 * 2 ** ((m - 69) / 12);

  // Turn a track into one list per step: what starts there.
  function read(t) {
    const steps = [];
    for (const id of t.order) for (const [i, [chord, tune]] of t[id].entries()) {
      const bar = steps.length, calm = t.calm.includes(id); for (let s = 0; s < 16; s++) steps.push({ s, chord, calm, fill: i === 7 });
      let at = bar; for (const w of tune.split(' ')) { const [n, len] = w.split(':'); if (n !== 'r') steps[at].lead = [midi(n), +len]; at += +len; }
    }
    return steps;
  }
  let noise;
  function voice(ac, out, type, m, t, len, vol, cut) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.setTargetAtTime(vol * .55, t + .02, .09); g.gain.setTargetAtTime(0, t + len * .82, .025);
    if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f).connect(g); } else o.connect(g);
    g.connect(out); o.start(t); o.stop(t + len + .12); return o;
  }
  function hit(ac, out, t, low, vol, len) { // hats and snare
    if (!noise) { noise = ac.createBuffer(1, 22050, 44100); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = low;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len + .02);
  }
  function kick(ac, out, t) {
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .11);
    g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(out); o.start(t); o.stop(t + .22);
  }
  function step(ac, out, x, t, d) {
    const { s, chord, calm } = x, [root, b, c] = CHORD[chord];
    if (x.lead) {
      const [m, n] = x.lead, len = n * d;
      if (calm) voice(ac, out, 'triangle', m, t, len, .26);
      else { const o = voice(ac, out, 'square', m, t, len, .115, 3600); if (n >= 4) { const v = ac.createOscillator(), a = ac.createGain(); v.frequency.value = 6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(hz(m) * .008, t + len); v.connect(a).connect(o.frequency); v.start(t); v.stop(t + len + .12); } voice(ac, out, 'square', m, t + d * 3, len * .6, .025, 2200); } // the second one is a quiet echo
    }
    if ([0, 3, 6, 8, 11, 14].includes(s)) voice(ac, out, 'triangle', root + (s === 3 || s === 11 || s === 14 ? 12 : 0), t, d * 1.8, .32); // bouncing bass
    if (calm || s % 4 === 2) { const tones = [root + (root < 45 ? 24 : 12), b, c, THIRD[chord]]; if (calm) voice(ac, out, 'square', tones[s % 4] + 12, t, d * .9, .035, 2600); else for (const m of tones.slice(1)) voice(ac, out, 'sawtooth', m, t, d * 1.1, .035, 1800); }
    if (calm ? s === 0 || s === 8 : s === 0 || s === 8 || s === 10) kick(ac, out, t);
    if (!calm && (s === 4 || s === 12) || x.fill && s > 11) hit(ac, out, t, 1500, .16, .13);
    if (s % 2 === 0) hit(ac, out, t, 7500, s % 4 === 2 ? .07 : .035, .05);
  }

  let on = true, now = read(TRACKS.arcade), tempo = 60 / TRACKS.arcade.bpm / 4, at = 0, next = 0, vol = null, playing = false;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) {}
  // wanted() is set by main.js: false while a cabinet or the start of the cutscene is on screen
  const api = { wanted: () => true, get on() { return on; }, get playing() { return playing; }, toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} if (on) Sound.wake(); tick(); return on; }, tick,
    get length() { return now.length * tempo; }, write(ac, out, from = 0) { now.forEach((x, i) => step(ac, out, x, from + i * tempo, tempo)); } };
  function tick() {
    const ac = Sound.ctx, go = on && !!ac && ac.state === 'running' && !document.hidden && api.wanted();
    if (!go) { if (playing) { playing = false; try { vol.gain.cancelScheduledValues(ac.currentTime); vol.gain.setTargetAtTime(0, ac.currentTime, .05); } catch (e) {} } return; }
    if (!playing) { // start on a bar line, with its own volume so leftovers from before stay silent
      playing = true; at -= at % 16; next = ac.currentTime + .08; const old = vol; if (old) setTimeout(() => old.disconnect(), 600);
      vol = ac.createGain(); vol.gain.setValueAtTime(0, next); vol.gain.linearRampToValueAtTime(LEVEL, next + .5); vol.connect(ac.destination);
    }
    if (next < ac.currentTime) next = ac.currentTime + .03; // the phone was busy: carry on instead of rushing to catch up
    while (next < ac.currentTime + .28) { step(ac, vol, now[at], next, tempo); next += tempo; at = (at + 1) % now.length; }
  }
  setInterval(tick, 70);
  return api;
})();
