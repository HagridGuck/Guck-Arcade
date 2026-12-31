/* The opening cutscene: four drawn slides with text. Intro.play(done) shows it and calls done() at the end.
   Each picture is 400 by 400 units. back and front are drawn once, live(t) is drawn every frame between them, top(t) goes over everything. */
const Intro = (() => {
  const INK = '#1a100c', FONT = 'ui-rounded,"Arial Rounded MT Bold","Avenir Next",system-ui,sans-serif', SIZE = 400, el = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let c;
  const lin = (x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
  const rad = (x, y, r, ...k) => { const g = c.createRadialGradient(x, y, 0, x, y, r); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
  const P = (d, f, w = 3, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } return p; };
  const O = (x, y, rx, ry, f, w = 3, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const B = (x, y, w, h, r, f, lw = 3, s = INK) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (lw) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
  const at = (x, y, fn, rot = 0, sx = 1, sy = sx) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); fn(); c.restore(); };
  const light = (x, y, r, col, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = rad(x, y, r, col, '#0000'); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  const T = (text, x, y, size, f, edge, w = 5, max) => { c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.strokeText(text, x, y, max); } c.fillStyle = f; c.fillText(text, x, y, max); };
  const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647; // the same "random" mess every time

  /* ---------- the mess ---------- */
  function bottle(col, label) { P('M-9 0Q-12 0 -12 -5V-40Q-12 -50 -5 -56V-68H5V-56Q12 -50 12 -40V-5Q12 0 9 0Z', col); B(-12, -38, 24, 18, 0, label, 2); B(-6, -74, 12, 8, 2, '#e8e2d4', 2); P('M-7 -46V-8', null, 3, '#ffffff66'); }
  function can(col) { B(-11, -36, 22, 36, 4, lin(-11, 0, 11, 0, col, '#ffffff', col)); O(0, -36, 11, 3.4, '#b9bec9', 2); T('POP', 0, -17, 9, '#1a100c'); }
  function crushed(col) { P('M-13 0L-10 -10L-14 -17L-8 -25L9 -23L13 -15L9 -9L13 0Z', lin(-13, 0, 13, 0, col, '#ffffffcc', col)); P('M-9 -11L7 -8M-7 -19L10 -16', null, 1.6); }
  function chips(col) { P('M-30 0L-34 -56L-24 -62L-14 -56L-4 -63L8 -56L19 -62L30 -55L27 0Q0 6 -30 0Z', lin(-34, 0, 30, 0, col[0], col[1], col[2])); O(-2, -28, 19, 14, '#ffe9a0', 2); T('CRUNCH', -2, -28, 10, '#a51f1a', 0, 0, 32); }
  function slice() { P('M-24 -8Q0 -20 24 -8L2 38Z', '#f6c04a'); P('M-26 -8Q0 -24 26 -8Q24 0 18 -3Q0 -12 -18 -3Q-25 0 -26 -8Z', '#c47a34'); O(-6, 4, 5, 4.5, '#c8321f', 1.6); O(7, 5, 4.5, 4, '#c8321f', 1.6); O(1, 18, 4, 4, '#c8321f', 1.6); }
  function box() { P('M-60 0L-48 -22H52L62 0Z', '#caa06a'); P('M-48 -22L-54 -72H46L52 -22Z', '#e2bd88'); T('PIZZA', -1, -47, 20, '#b32a1c', 0, 0, 80); P('M-60 0H62V8H-60Z', '#a97f4d'); at(-14, -9, slice, .5, .5, .3); at(24, -10, slice, -.7, .5, .3); }
  function cup() { P('M-14 -44L-10 0H10L14 -44Z', '#e7413a'); P('M-13 -34L-12 -20H12L13 -34Z', '#fff', 0); B(-16, -50, 32, 7, 3, '#f6efe0', 2.4); P('M3 -50L9 -74L17 -77', null, 4, '#fff'); }

  function room(big) { // shared by slide 1
    c.fillStyle = lin(0, 0, 0, 400, '#0b0918', '#1c1438', '#120c22'); c.fillRect(0, 0, 400, 400);
    B(286, 34, 84, 96, 4, lin(0, 34, 0, 130, '#16244e', '#2c3f78'), 5, '#0a0714'); O(340, 62, 13, 13, '#e9ecd2', 0); for (let y = 44; y < 128; y += 12) { c.fillStyle = '#0a0714aa'; c.fillRect(288, y, 80, 5); }
    at(66, 72, () => { B(-30, -36, 60, 72, 2, '#2b2150', 2); T('SNACK', 0, -20, 13, '#6d5ca8'); T('HARD', 0, -4, 13, '#6d5ca8'); O(0, 18, 11, 8, '#4a3a80', 2); }, -.06);
    at(178, 46, () => { B(-22, -26, 44, 52, 2, '#241c45', 2); T('zzz', 0, 0, 16, '#54458a'); }, .05);
  }
  const pal = (x, y, s, t) => at(x, y, () => drawMascot(c, 'down', 0, t % 3), 0, s);

  /* ---------- slide 1: snacks in the dark ---------- */
  const snacks = {
    back() {
      room();
      for (const [x, y, s, r, col, lab] of [[352, 300, 1.2, .04, '#2f7a4a', '#e9e2c8'], [380, 304, 1.3, -.05, '#8a4a1e', '#ffd23f'], [322, 298, 1, -.03, '#3a5fae', '#fff']]) at(x, y, () => bottle(col, lab), r, s);
      at(238, 300, () => P('M-92 60V-60Q-88 -130 0 -132Q88 -130 92 -60V60Z', lin(-90, 0, 90, 0, '#3a2a5e', '#241a3e'), 4)); // chair
    },
    live(t) {
      const chew = calm ? 0 : Math.max(0, Math.sin(t * 9)) * (Math.sin(t * 1.1) > -.5 ? 1 : 0);
      pal(238, 392 + chew * 1.5, 1.95, t + 1);
      at(238, 392 + chew * 1.5, () => {
        const sk = () => rad(-2, -4, 13, '#ecd2a6', '#a87c4c'); for (const k of [-1, 1]) at(k * 15, -98, () => O(0, 0, 10 + chew, 8.5 + chew, sk(), 1.5)); // cheeks full of food
        for (const [x, y] of [[-15, -100], [18, -95], [-9, -91], [12, -102]]) O(x, y, 1.3, 1, '#ffb545', 0);
        O(0, -92, 6, 4 + chew * 2, '#3a1210', 1.6); P('M-6 -103Q0 -110 6 -103Q7 -96 1 -90Q-7 -96 -6 -103Z', '#4b443e', 1.6);
      }, 0, 1.95);
      light(120, 200, 230, '#3fc6ff', .3 + (calm ? 0 : Math.sin(t * 23) * .02 + Math.sin(t * 7) * .035)); // the screen lights up everything
    },
    front() {
      P('M-10 306H410V410H-10Z', lin(0, 306, 0, 400, '#5a3822', '#2c1a12')); c.fillStyle = '#8fd8ff33'; c.fillRect(0, 308, 210, 4); // desk
      // keyboard and monitor
      at(76, 316, () => { P('M-30 0H34L28 -12H-22Z', '#20242e'); B(-4, -40, 14, 32, 2, '#2b303c'); });
      P('M14 134L140 158V262L14 286Z', '#1a1d27', 4); P('M23 145L132 166V254L23 274Z', lin(23, 0, 132, 0, '#bff3ff', '#4fc7f5'), 0);
      P('M23 236L132 224V254L23 274Z', '#3aa35c', 0); P('M40 190h16v13h-16zM64 194h14v11h-14zM96 184l16 2v12l-16 0z', '#e8842a', 0); O(74, 226, 7, 9, '#c23a5a', 0); P('M30 158L70 164', null, 4, '#fff');
      P('M94 330L190 322L204 338L100 348Z', '#2b303c'); P('M102 334L188 327M104 341L196 333', null, 2.6, '#8fd8ff88');
      at(334, 372, box, 0, .95); at(30, 372, () => chips(['#d6402c', '#ff8a4c', '#8e1c18']), -.12, 1.1); at(82, 384, () => can('#4aa3e0'), .05); at(112, 392, () => crushed('#7bc043'), -.1); at(146, 384, () => at(0, 0, () => can('#e05a9a'), 1.5));
      at(246, 384, () => bottle('#7a3fae', '#fff'), 1.62, .95); at(388, 332, cup, .04, .9); at(268, 338, () => crushed('#e05a5a'), .2, .9);
      const r = rnd(7); for (let i = 0; i < 46; i++) O(170 + r() * 210, 316 + r() * 78, 1.4 + r() * 1.8, 1.3 + r(), r() < .5 ? '#ffb545' : '#e9cf9a', 0);
    },
    top(t) {
      const m = calm ? 0 : Math.sin(t * 2.2) * 4;
      at(318, 342, () => { // wing with a slice of pizza on its way in
        P('M12 6Q34 -44 8 -84L-26 -108L-42 -92L-18 -62Q-22 -28 -22 6Z', lin(-20, 0, 26, 0, '#9a7449', '#634527'), 4); P('M2 -88L-26 -108L-42 -92L-20 -66Z', '#d3c39b', 3); P('M-34 -100L-12 -76M-24 -106L-4 -84', null, 2, '#81704f');
        O(-44, -104, 13, 10, '#cfa074', 3, .7); at(-62, -112, slice, 1.65, 1.05); O(-50, -112, 5, 8, '#cfa074', 2.4, .9); O(-44, -100, 5, 8, '#cfa074', 2.4, .9);
      }, -.04 + m * .008);
      if (!calm) for (let i = 0; i < 9; i++) { const q = (t * .7 + i * .371) % 1; O(222 + ((i * 47) % 40) + Math.sin(i) * q * 8, 216 + q * 96, 2.2, 1.8, i % 2 ? '#ffb545' : '#f0dcae', 0); }
      c.fillStyle = rad(190, 210, 290, '#0000', '#0000', '#05030cdd'); c.fillRect(0, 0, 400, 400);
    }
  };

  /* ---------- slide 2: Mom ---------- */
  const mom = {
    back() {
      c.fillStyle = rad(200, 240, 300, '#a3243f', '#4a0f35', '#170618'); c.fillRect(0, 0, 400, 400);
      c.fillStyle = '#ff5a5a22'; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; c.beginPath(); c.moveTo(200, 270); c.lineTo(200 + Math.cos(a) * 420, 270 + Math.sin(a) * 420); c.lineTo(200 + Math.cos(a + .13) * 420, 270 + Math.sin(a + .13) * 420); c.fill(); }
    },
    live(t) {
      const j = calm ? 0 : Math.max(0, 1 - t / .9) * 9 + .9, x = 200 + Math.sin(t * 71) * j, y = 238 + Math.cos(t * 59) * j;
      at(x, y + 112 * 4.1, () => {
        drawMascot(c, 'down', 0, 1);
        for (const k of [-1, 1]) at(0, 0, () => {
          P('M1 -128Q14 -139 29 -124Q34 -108 24 -97Q10 -94 2 -104Z', '#8d5548', 0);
          O(14, -114, 13.5, 15, '#fffbe8', 1.2); O(14, -114, 13.5, 15, rad(14, -114, 15, '#0000', '#0000', '#e0686855'), 0);
          P('M26 -108l-5 1l-2 2M25 -121l-4 1l-1 -2M5 -104l3 -1', null, .5, '#d8413f');
          O(13 + Math.sin(t * 47) * (calm ? 0 : .35), -113.5, 4.4, 4.6, '#f5c81e', .9); O(13 + Math.sin(t * 47) * (calm ? 0 : .35), -113.5, 1.7, 1.8, '#120c08', 0); O(11.6, -116, 1.2, 1.2, '#fff', 0);
          P('M3 -134Q14 -141 28 -131Q15 -135 4 -129Z', '#5b3e23', 1); // brows shoot up
        }, 0, k, 1);
        P('M-10 -101Q-12 -82 0 -78Q12 -82 10 -101Q0 -108 -10 -101Z', '#3a0d12', 1.3); P('M-6.5 -84Q0 -91 6.5 -84Q3 -79 0 -78.5Q-3 -79 -6.5 -84Z', '#e0637a', .7);
        P('M-9 -101Q0 -117 9 -101Q5 -103 2 -98L0 -94L-2 -98Q-5 -103 -9 -101Z', rad(-2, -108, 11, '#8c8378', '#332c28'), 1.2); P('M-10 -88Q-9 -76 0 -75Q9 -76 10 -88Q7 -79 0 -78.5Q-7 -79 -10 -88Z', '#4b443e', 1.1);
        for (const [a, b, s] of [[-13, -90, 1.4], [13, -88, 1.7], [-15, -96, 1], [16, -97, 1.1]]) O(a, b, s, s * .8, '#ffb545', .4);
      }, 0, 4.1);
      c.fillStyle = lin(0, 60, 0, 240, '#2a1a6600', '#2a1a6677', '#2a1a6600'); c.fillRect(0, 60, 400, 180); // the colour drains from his face
      if (!calm) for (const [sx, sy, o] of [[56, 230, 0], [346, 216, .45], [76, 300, .7]]) { const q = (t * .75 + o) % 1; c.globalAlpha = Math.min(1, (1 - q) * 2); at(sx, sy + q * 70, () => P('M0 -13Q9 2 0 7Q-9 2 0 -13Z', '#bfeaff', 2)); c.globalAlpha = 1; }
      if (!calm) for (let i = 0; i < 7; i++) { const q = Math.min(1, t / 1.3); O(200 + (i - 3) * 14 * (1 + q), 300 + q * q * 110 - q * 20, 5 - i % 3, 4 - i % 3 * .7, '#ffb545', 1.4); }
    },
    front() {},
    top(t) {
      const pop = calm ? 1 : Math.min(1, t * 6), j = calm ? 0 : Math.max(0, 1 - t / .7) * 5;
      at(200 + Math.sin(t * 83) * j, 72 + Math.cos(t * 67) * j, () => {
        const pts = []; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, out = i % 2 ? .93 : 1.06 + (i % 4 ? .02 : 0); const sq = v => Math.sign(v) * Math.abs(v) ** .55; pts.push([sq(Math.cos(a)) * 178 * out, sq(Math.sin(a)) * 58 * out]); }
        P('M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z', '#fff', 5, '#c21f2f'); P('M120 48L196 104L156 44Z', '#fff', 0); P('M120 52L196 104L158 48', null, 5, '#c21f2f');
        ['You better get your life', 'together or you are', 'out of this house!'].forEach((s, i) => T(s, 0, -28 + i * 29, i === 2 ? 28 : 24, i === 2 ? '#c21f2f' : '#1a100c', 0, 0, 320));
      }, 0, .7 + pop * .3);
    }
  };

  /* ---------- slide 3: the job application ---------- */
  const street = {
    back() {
      c.fillStyle = lin(0, 0, 0, 330, '#0a0b26', '#2b1a52'); c.fillRect(0, 0, 400, 400); const r = rnd(11); for (let i = 0; i < 40; i++) O(r() * 400, r() * 60, .6 + r(), .6 + r(), '#ffffffaa', 0);
      B(-10, 28, 420, 306, 0, lin(0, 28, 0, 334, '#4a2a58', '#33203f'), 4); c.strokeStyle = '#1e122a88'; c.lineWidth = 1.6; c.beginPath(); for (let y = 42, i = 0; y < 330; y += 14, i++) { c.moveTo(0, y); c.lineTo(400, y); for (let x = i % 2 * 16; x < 400; x += 32) { c.moveTo(x, y); c.lineTo(x, y + 14); } } c.stroke();
      B(-10, 20, 420, 14, 3, '#6b4380');
      B(34, 48, 332, 74, 14, '#170c26', 5); B(41, 55, 318, 60, 10, null, 3, '#ffc53a');
      // window full of cabinets
      B(158, 158, 104, 116, 6, lin(0, 158, 0, 274, '#ff5ab8', '#7e3bd6', '#2f1a68'), 6, '#1a0f28'); for (const [x, k] of [[176, '#19c7e6'], [246, '#ffd23f']]) { B(x - 11, 214, 22, 58, 3, '#1c1036', 2); B(x - 8, 222, 16, 14, 2, k, 0); }
      at(210, 206, () => { B(-39, -25, 78, 50, 4, '#fff6dc', 3); T('HELP', 0, -10, 20, '#c21f2f'); T('WANTED', 0, 11, 17, '#1a100c'); }, -.05);
      // doors
      B(284, 144, 98, 190, 6, '#1a0f28', 4); for (const x of [290, 335]) { B(x, 151, 41, 183, 3, lin(0, 151, 0, 334, '#fff0b8', '#ffb04a', '#ff5a8a'), 2); P(`M${x + 6} 320L${x + 34} 160`, null, 7, '#ffffff44'); } B(326, 230, 4, 34, 2, '#1a0f28', 0); B(337, 230, 4, 34, 2, '#1a0f28', 0); at(312, 190, () => { B(-17, -9, 34, 18, 4, '#170c26', 2); T('OPEN', 0, .5, 11, '#7dffb0'); });
      c.fillStyle = lin(0, 334, 0, 400, '#4b4766', '#25223a'); c.fillRect(0, 334, 400, 70); P('M0 334H400', null, 4); P('M70 336L40 400M190 336L186 400M310 336L334 400', null, 2, '#1c1930');
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lin(0, 334, 0, 400, '#ff9a4a77', '#0000'); c.beginPath(); c.moveTo(284, 336); c.lineTo(382, 336); c.lineTo(400, 400); c.lineTo(236, 400); c.fill(); c.restore();
    },
    live(t) {
      const lit = calm || t % 3.1 > .12 && (t % 5.3 < 4.9 || t % .16 > .08); light(200, 85, 210, '#ff2f92', lit ? .38 : .08); T('GUCK ARCADE', 200, 87, 43, lit ? '#fff0f8' : '#7a4a68', lit ? '#ff2f92' : '#4a1a3a', 6, 296);
      const sag = calm ? 0 : Math.sin(Math.min(1, t / 1.6) * 3.14) * .02;
      at(98, 374, () => { c.save(); c.scale(1, .2); c.fillStyle = rad(0, 0, 80, '#000c', '#0000'); c.fillRect(-80, -80, 160, 160); c.restore(); });
      at(92, 372, () => {
        drawMascot(c, 'right', 0, t % 3 + .3);
        at(26, -40, () => { B(-15, -21, 32, 42, 2, '#fffdf2', 1.8); T('JOB', 1, -14, 7, '#c21f2f'); P('M-10 -7H12M-10 -1H12M-10 5H6M-10 12H9', null, 1.3, '#8a86a0'); O(-13, 5, 4, 6, '#cfa074', 1.5, .3); }, .1);
        P('M11 -127L28 -121Q22 -114 10 -118Z', '#8a6238', 1.6); // a very tired eyelid
      }, .06 + sag, 1.62, 1.57 - sag * 2);
    },
    front() {},
    top(t) {
      const q = calm ? .4 : Math.min(1, t / 2.6), a = calm ? 1 : Math.min(1, t * 2.5);
      c.globalAlpha = a; at(176 + q * 14, 150 - q * 10, () => { c.fillStyle = '#ffffffe8'; c.beginPath(); for (const [x, y, r] of [[-30, 2, 13], [-12, -8, 17], [12, -8, 18], [32, 1, 14], [10, 9, 14], [-14, 9, 14]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill(); O(-26, 29, 6, 5, '#ffffffe8', 0); O(-36, 41, 4, 3.5, '#ffffffe8', 0); T('*sigh*', 0, 0, 20, '#4a3a6a'); }, 0, .85 + q * .2); c.globalAlpha = 1;
      c.fillStyle = rad(220, 210, 300, '#0000', '#0000', '#05030cbb'); c.fillRect(0, 0, 400, 400);
    }
  };

  /* ---------- slide 4: first shift ---------- */
  const shift = {
    back() {
      c.fillStyle = lin(0, 0, 0, 330, '#3a2a78', '#5a3f9e'); c.fillRect(0, 0, 400, 400); light(200, 40, 260, '#ffe9b0', .3);
      for (let i = 0; i < 5; i++) { const x = 4 + i * 80, open = i === 3; B(x, 58, 74, 266, 4, open ? '#140d28' : lin(x, 0, x + 74, 0, '#2f9ab8', '#1d6a88'), 4); if (open) { P(`M${x + 6} 78H${x + 68}`, null, 4, '#8a86a0'); at(x + 24, 80, () => P('M0 0L-15 14L-8 50H14L18 12Z', '#e8408a')); at(x + 52, 318, () => box(), 0, .3); continue; } for (let k = 0; k < 3; k++) B(x + 20, 76 + k * 9, 34, 3, 1, '#12405a', 0); B(x + 58, 176, 7, 22, 3, '#ffd23f', 2); }
      at(94, 30, () => { B(-72, -16, 144, 32, 6, '#170c26', 3); B(-68, -12, 136, 24, 4, null, 2, '#ffd23f'); T('STAFF ONLY', 0, 1, 18, '#ffd23f'); });
      c.fillStyle = lin(0, 324, 0, 400, '#2c1f55', '#1a1238'); c.fillRect(0, 324, 400, 80); P('M0 324H400', null, 4); P('M60 326L20 400M200 326V400M340 326L380 400M0 356H400', null, 2, '#120b2888');
    },
    live(t) {
      at(200, 384, () => { c.save(); c.scale(1, .2); c.fillStyle = rad(0, 0, 130, '#000c', '#0000'); c.fillRect(-130, -130, 260, 260); c.restore(); });
      const bob = calm ? 0 : Math.sin(t * 2);
      at(82, 388, () => { P('M0 -6L14 -300', null, 13); P('M0 -6L14 -300', null, 8, '#d9a05a'); P('M-30 0Q-34 -34 -6 -40H10Q36 -34 32 0Q26 6 20 0Q12 7 6 0Q-2 7 -8 0Q-18 7 -30 0Z', '#e9e4f4'); P('M-14 -4Q-14 -22 -4 -36M4 -4V-36M18 -4Q18 -22 8 -36', null, 2, '#a49cc0'); B(-9, -48, 24, 11, 3, '#e8408a'); }, 0, .92);
      at(200, 380, () => {
        drawMascot(c, 'down', 0, t);
        c.translate(0, -Math.sin(t * 2) * .6);
        // belt
        P('M-41 -39Q0 -22 41 -39L40 -30Q0 -13 -40 -30Z', '#6a3d1e', 1.8); B(-6, -29, 12, 11, 2, '#ffd23f', 1.5); at(-25, -29, () => { P('M4 -14L1 -2M1 -16l3 3l3 -2', null, 3, '#b9bec9'); B(-7, -4, 14, 15, 2, '#8a5228', 1.5); }, .2); at(25, -29, () => { B(-4, -14, 8, 11, 2, '#5ad0f0', 1.2); B(-7, -4, 14, 15, 2, '#8a5228', 1.5); }, -.2);
        // name tag
        at(29, -93, () => { B(-14, -6, 28, 13, 2, '#fff', 1.3); c.fillStyle = '#e8408a'; c.fillRect(-13.3, -5.3, 26.6, 4.3); T('HELLO', 0, -3, 3.4, '#fff'); T('FREDRIKS', 0, 3.2, 5, '#1a100c', 0, 0, 24); }, .12);
        // cap
        P('M-26 -135Q-27 -160 0 -161Q27 -160 26 -135Q0 -144 -26 -135Z', rad(-8, -152, 34, '#ff7ab8', '#c2206e'), 2.2); P('M-33 -132Q-28 -143 0 -144Q28 -143 33 -132Q16 -138 0 -138Q-16 -138 -33 -132Z', '#8e1450', 2.2); T('GUCK', 0, -150, 11, '#fff', '#8e1450', 2);
        // keys
        at(47, -24, () => { O(0, 7, 7, 7, null, 2.6); O(0, 7, 7, 7, null, 1.4); c.strokeStyle = '#ffd23f'; c.lineWidth = 1.5; c.stroke(); for (const [r, k] of [[-.5, '#ffd23f'], [0, '#c9d0dc'], [.5, '#ff9a4a']]) at(0, 13, () => { B(-1.5, 4, 3, 13, 1, k, 1); B(1, 12, 4, 2.5, 0, k, .8); O(0, 3, 4, 4, k, 1.2); }, r + bob * .13); });
      }, 0, 1.95);
      if (!calm) for (const [x, y, o] of [[300, 110, 0], [118, 130, .4], [318, 250, .7]]) { const q = Math.sin((t * .6 + o) % 1 * 3.14); at(x, y, () => P('M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z', '#fff6c8', 0), 0, q); }
    },
    front() {}, top() {}
  };

  const SLIDES = [
    { pic: snacks, sound: 'crunch', text: 'This is Fredriks. He has been "taking a short break" for three years.' },
    { pic: mom, sound: 'yell', cls: 'shout', text: 'Mom, from down the hall: "You better get your life together or you are out of this house!"' },
    { pic: street, sound: 'sigh', text: 'Only one place in town was hiring. They did not ask many questions.' },
    { pic: shift, sound: 'chime', cls: 'jobs', text: 'First shift. Here is the job:' }
  ];
  let open = false, at4 = 0, since = 0, shown = 0, done = null, layers = [], scale = 0;
  const cv = el('introPic'), g = cv.getContext('2d');
  function bake() {
    const s = Math.max(1, Math.round((cv.clientWidth || 350) * Math.min(3, devicePixelRatio || 1))); if (s === scale) return;
    scale = s; cv.width = cv.height = s;
    layers = ['back', 'front'].map(k => { const b = document.createElement('canvas'); b.width = b.height = s; c = b.getContext('2d'); c.scale(s / SIZE, s / SIZE); c.lineJoin = c.lineCap = 'round'; SLIDES[at4].pic[k](); return b; });
  }
  function paint(t) {
    const p = SLIDES[at4].pic, zoom = calm ? 1 : 1 + Math.min(.05, t * .006), k = scale / SIZE; c = g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.translate(scale / 2, scale / 2); g.scale(zoom, zoom); g.translate(-scale / 2, -scale / 2);
    g.lineJoin = g.lineCap = 'round'; g.drawImage(layers[0], 0, 0); g.save(); g.scale(k, k); p.live(t); g.restore(); g.drawImage(layers[1], 0, 0); g.save(); g.scale(k, k); p.top(t); g.restore();
  }
  function frame(now) { if (!open) return; bake(); paint(Math.max(0, (now - since) / 1000)); requestAnimationFrame(frame); }
  function show(n) {
    at4 = n; const s = SLIDES[n]; shown = Date.now(); since = performance.now(); scale = 0;
    el('intro').className = s.cls || ''; el('introLine').textContent = s.text; Sound.scene(s.sound);
  }
  function play(then) { if (open) return; letGo(); open = menuOpen = true; done = then; el('intro').hidden = false; show(0); requestAnimationFrame(frame); }
  function finish() { if (!open) return; open = menuOpen = false; el('intro').hidden = true; layers = []; scale = 0; if (document.activeElement) document.activeElement.blur(); const d = done; done = null; if (d) d(); }
  const next = () => { if (open && at4 < SLIDES.length - 1 && Date.now() - shown > 350) show(at4 + 1); }; // the pause stops a double tap skipping a slide
  el('intro').onclick = e => { if (!e.target.closest('button')) next(); };
  el('introSkip').onclick = finish; el('introGo').onclick = () => { if (Date.now() - shown > 350) finish(); };
  addEventListener('keydown', e => {
    if (!open) return;
    e.stopImmediatePropagation(); if (e.repeat) return; // nothing behind the cutscene should react
    if (e.code === 'Escape') finish();
    else if (['Space', 'Enter', 'ArrowRight'].includes(e.code) && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); if (at4 === SLIDES.length - 1) el('introGo').click(); else next(); }
  });
  return { play, get open() { return open; }, get quiet() { return open && at4 < SLIDES.length - 1; } }; // music waits for the last slide
})();
