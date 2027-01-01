/* Decorations won from the prize wheel: their pictures, and the Decorations page.
   Each picture stands on 0,0 and goes up from there. What they are and where they go is in data.js. */
const Decor = (() => {
  const { FONT, box, grad, glow, neon } = Room.kit, INK = '#0c0913';
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const fill = (c, d, f, w = 3, s = INK) => { const p = new Path2D(d); c.fillStyle = f; c.fill(p); if (w) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } return p; };
  const line = (c, d, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(new Path2D(d)); };
  const oval = (c, x, y, rx, ry, f, w = 3, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fillStyle = f; c.fill(); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const ball = (c, x, y, r, ...cols) => { const g = c.createRadialGradient(x - r * .4, y - r * .45, r * .05, x, y, r * 1.15); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
  const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };

  /* ---- string lights: where each bulb hangs, kept clear of the arcade sign ---- */
  const BULB = ['#ff4fa3', '#ffd23f', '#3fd0e8', '#7ee06a', '#ff8a3c'];
  const SIGN = 232, EACH = (ROOM.w / 2 - SIGN) / 3, SWAGS = [-1, 1].flatMap(s => [0, 1, 2].map(i => [s * (SIGN + i * EACH), s * (SIGN + (i + 1) * EACH)].sort((a, b) => a - b))), sag = (a, b, t) => ({ x: a + (b - a) * t, y: -88 + 30 * 4 * t * (1 - t) });
  const bulbs = (list, n) => list.flatMap(([a, b]) => Array.from({ length: n }, (_, i) => sag(a, b, (i + .5) / n)));
  const ALL = bulbs(SWAGS, 6);
  function lights(c, list, each) {
    for (const [a, b] of list) line(c, `M${a} -88Q${(a + b) / 2} -28 ${b} -88`, '#0a0712', 3);
    bulbs(list, each).forEach((p, i) => { box(c, p.x - 3.5, p.y - 2, 7, 7, 1.5, '#2c2638', INK, 1); oval(c, p.x, p.y + 11, 5.5, 7.5, BULB[i % 5], 1.8); oval(c, p.x - 1.8, p.y + 8, 1.5, 2.4, '#fffc', 0); });
  }

  const ART = {
    neon(c) {
      box(c, -42, -86, 84, 84, 12, '#150c26', '#3c2a5c', 3);
      for (const x of [-32, 32]) oval(c, x, -79, 2, 2, '#77689a', 0);
      neon(c, () => { c.beginPath(); c.moveTo(-24, -74); c.lineTo(-26, -38); c.quadraticCurveTo(-25, -14, 0, -12); c.quadraticCurveTo(25, -14, 26, -38); c.lineTo(24, -74); c.quadraticCurveTo(12, -62, 0, -62); c.quadraticCurveTo(-12, -62, -24, -74); c.stroke(); }, '#ff9a2e', 12);
      neon(c, () => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 19, -46); c.arc(s * 11, -46, 8, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : 0, s < 0); c.closePath(); c.stroke(); } }, '#ffe23f', 9); // half-shut, as always
      neon(c, () => { c.beginPath(); c.moveTo(-5, -35); c.lineTo(5, -35); c.lineTo(0, -25); c.closePath(); c.stroke(); }, '#ff3f8e', 8);
    },
    disco(c) {
      line(c, 'M0 -122L0 -72', '#8f88a8', 2.5); box(c, -7, -76, 14, 9, 2, '#8f88a8', INK, 2);
      const p = new Path2D(); p.arc(0, -38, 32, 0, 7); c.fillStyle = ball(c, 0, -38, 32, '#ffffff', '#b9c4e6', '#5d5f92', '#26244a'); c.fill(p);
      inside(c, p, () => {
        for (let r = -4; r <= 4; r++) { const y = -38 + r * 7.4, half = Math.sqrt(Math.max(0, 1 - (r * 7.4 / 33) ** 2)) * 33; for (let i = -4; i <= 4; i++) { const n = (i * 7 + r * 11 + 90) % 9; if (n < 3) { c.fillStyle = ['#ff7ac899', '#7af0ff99', '#ffffffbb'][n]; const x0 = Math.sin(i * .36 - .18) * half, x1 = Math.sin(i * .36 + .18) * half; c.fillRect(x0, y - 3.7, x1 - x0, 7.4); } } }
        c.strokeStyle = '#1a183a99'; c.lineWidth = 1.1;
        for (let r = -4; r <= 5; r++) { c.beginPath(); c.moveTo(-34, -41.7 + r * 7.4); c.lineTo(34, -41.7 + r * 7.4); c.stroke(); }
        for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(0, -38, Math.abs(Math.sin(i * .36 + .18)) * 33, 33, 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); }
      });
      c.strokeStyle = INK; c.lineWidth = 3; c.stroke(p);
      for (const [x, y, s] of [[-13, -51, 9], [15, -28, 5]]) fill(c, `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`, '#fff', 0);
    },
    lights(c) { lights(c, SWAGS, 6); },
    lava(c) {
      // a crate for a table
      box(c, -30, -44, 60, 42, 3, grad(c, 0, -44, 0, 0, '#a8623a', '#5f2f1a'), INK, 3.5); for (const y of [-31, -17]) line(c, `M-28 ${y}L28 ${y}`, '#3d1c0e', 2.5); box(c, -34, -50, 68, 9, 3, '#c07a48', INK, 3);
      fill(c, 'M-15 -50L-10 -66L10 -66L15 -50Z', grad(c, -15, 0, 15, 0, '#8f88a8', '#efeaff', '#6a6486'));
      fill(c, 'M-10 -66Q-18 -84 -8 -108L8 -108Q18 -84 10 -66Z', grad(c, 0, -108, 0, -66, '#5a1fb0', '#a02fd0', '#ff4f9a'));
      fill(c, 'M-8 -108L-5 -119L5 -119L8 -108Z', grad(c, -8, 0, 8, 0, '#8f88a8', '#efeaff', '#6a6486'));
    },
    gumball(c) {
      box(c, -22, -10, 44, 9, 3, '#7a1420', INK, 3); box(c, -6, -44, 12, 36, 2, grad(c, -6, 0, 6, 0, '#7a1420', '#e8503f', '#7a1420'), INK, 3);
      const p = new Path2D(); p.arc(0, -98, 31, 0, 7); c.fillStyle = '#cfeaf5'; c.fill(p);
      inside(c, p, () => { const cols = ['#ff4fa3', '#ffd23f', '#3fb8e8', '#62c96b', '#ff7a2e', '#f4f0ff']; for (let r = 0, n = 0; r < 6; r++) for (let i = 0; i < 7; i++, n++) { const x = -31 + i * 10.4 + (r % 2) * 5, y = -69 - r * 8.6 + Math.abs(i - 3) * (r === 5 ? 2.4 : 0); oval(c, x, y, 5.6, 5.6, cols[(n * 5 + r) % 6], 1.2); oval(c, x - 1.8, y - 2, 1.4, 1.4, '#fffc', 0); } });
      c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(p); line(c, 'M-21 -109Q-16 -121 -4 -123', '#fff', 4);
      fill(c, 'M-25 -72L25 -72L20 -42L-20 -42Z', grad(c, -25, 0, 25, 0, '#8a1a24', '#f0604a', '#8a1a24')); box(c, -10, -66, 20, 14, 3, '#d9d3ea', INK, 2); line(c, 'M0 -64L0 -54', '#55506a', 3); box(c, -7, -49, 14, 7, 2, '#1a0d12');
      fill(c, 'M-14 -126Q0 -140 14 -126Z', '#e0443a');
    },
    beanbag(c) {
      const p = fill(c, 'M-58 -4Q-72 -22 -56 -44Q-50 -74 -18 -84Q8 -90 20 -70Q34 -50 54 -42Q72 -26 58 -6Q0 6 -58 -4Z', ball(c, -12, -46, 62, '#62e0d0', '#1f9e98', '#0d5660'), 3.5);
      inside(c, p, () => { fill(c, 'M-24 -56Q6 -34 48 -38Q40 -16 0 -18Q-32 -22 -24 -56Z', '#0b4b5588', 0); });
      line(c, 'M-16 -82Q-32 -50 -58 -6M-14 -82Q-4 -60 -24 -54M14 -76Q12 -50 42 -38M-20 -16Q-6 -8 10 -10', '#0b4b55', 2.2);
      c.save(); c.translate(36, -22); c.rotate(.14); box(c, -13, -9, 26, 15, 1, '#b9b4c6', '#6d6880', 1.2); line(c, 'M-4 -9L-4 6M5 -9L5 6', '#9a94ab', 1); c.restore(); // duct tape
      oval(c, -17, -84, 5, 4, '#1f9e98', 2.5);
    },
    plushie(c) {
      const G = ['#b6e07a', '#6fae3c', '#37692a'];
      line(c, 'M-12 -100Q-28 -128 -48 -124M12 -100Q26 -132 50 -120', INK, 6); line(c, 'M-12 -100Q-28 -128 -48 -124M12 -100Q26 -132 50 -120', '#6fae3c', 2.5); oval(c, -49, -123, 5, 5, '#ffd23f', 2); oval(c, 51, -119, 5, 5, '#ffd23f', 2);
      for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fill(c, 'M26 -34Q50 -72 58 -50Q60 -30 46 -4L32 -4Q46 -30 42 -40Q36 -30 28 -18Z', ball(c, 44, -36, 30, ...G)); oval(c, 42, -6, 14, 7, G[1]); oval(c, 30, -50, 7, 15, G[1], 3, -.9); c.restore(); }
      oval(c, 0, -34, 33, 33, ball(c, 0, -34, 36, ...G)); oval(c, 0, -30, 21, 23, '#e9f2b8', 1.5); line(c, 'M0 -52L0 -8', '#8fae5a', 1.6); for (let y = -48; y < -8; y += 7) line(c, `M-3.5 ${y}L3.5 ${y}`, '#8fae5a', 1.4);
      oval(c, 0, -80, 30, 26, ball(c, 0, -82, 32, ...G));
      // one button eye, one that fell off
      oval(c, -12, -84, 8.5, 8.5, '#2a2036', 2.5); for (const [x, y] of [[-14.5, -86.5], [-9.5, -86.5], [-14.5, -81.5], [-9.5, -81.5]]) oval(c, x, y, 1.3, 1.3, '#efe6ff', 0);
      line(c, 'M6 -90L18 -78M18 -90L6 -78', '#2a2036', 3.5); line(c, 'M12 -78Q15 -72 12 -66', '#2a2036', 1.3);
      line(c, 'M-10 -68Q0 -61 10 -68', INK, 2.5); oval(c, -21, -73, 4, 2.6, '#ff8fa0aa', 0); oval(c, 22, -73, 4, 2.6, '#ff8fa0aa', 0);
    },
    cone(c) {
      box(c, -33, -12, 66, 11, 3, grad(c, 0, -12, 0, 0, '#ff8a3c', '#b8441a'), INK, 3.5);
      const p = fill(c, 'M-22 -12L-6 -72Q0 -77 6 -72L22 -12Z', grad(c, -22, 0, 22, 0, '#c84a16', '#ff8f45', '#c84a16'), 0);
      inside(c, p, () => { for (const [y, h] of [[-34, 13], [-58, 10]]) { c.fillStyle = '#f4f0ff'; c.fillRect(-30, y, 60, h); } c.fillStyle = '#0002'; c.fillRect(7, -80, 30, 80); });
      c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(p);
      c.save(); c.translate(0, -5.8); c.font = `900 6.5px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a1606'; c.fillText('CITY PROPERTY', 0, 0); c.restore();
    }
  };

  /* ---- the parts that move. Runs every frame, so only cheap shapes here ---- */
  const ball0 = DECOR.find(k => k.id === 'disco'), DANCE = { x: ROOM.w / 2 - ball0.x, y: 680 - ball0.y }; // its light lands on the open floor in the middle
  const LIVE = {
    neon(c, t) { glow(c, 0, -44, 84, 78, '#ff8a3c', t % 7.3 > 7.12 || (t % 7.3 > 6.9 && t % 7.3 < 6.96) ? .04 : .34); }, // a loose wire
    disco(c, t) { // spots of light drifting over the carpet
      const cols = ['#ff7ac8', '#7af0ff', '#fff3a8', '#b79aff'];
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2;
      for (let i = 0; i < 16; i++) { const a = i * 2.4 + t * .16, r = 130 + (i * 97) % 330; c.beginPath(); c.ellipse(DANCE.x + Math.cos(a) * r, DANCE.y + Math.sin(a) * r * .62, 19, 11, a, 0, 7); c.fillStyle = cols[i % 4]; c.fill(); }
      c.restore();
    },
    lights(c, t) {
      c.save(); c.globalCompositeOperation = 'lighter';
      ALL.forEach((p, i) => { c.globalAlpha = .2 + .14 * Math.sin(t * 1.7 + i * 2.1); c.fillStyle = BULB[i % 5]; c.beginPath(); c.arc(p.x, p.y + 11, 15, 0, 7); c.fill(); });
      c.restore();
    },
    lava(c, t) {
      c.save(); c.beginPath(); c.moveTo(-8, -68); c.quadraticCurveTo(-15, -84, -6, -106); c.lineTo(6, -106); c.quadraticCurveTo(15, -84, 8, -68); c.clip(); c.fillStyle = '#ffb03f';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(Math.sin(t * .5 + i * 2) * 4, -87 + Math.sin(t * (.34 + i * .07) + i * 1.9) * 16, 5.5 - i * .6, 6.5 - i * .7, 0, 0, 7); c.fill(); }
      c.beginPath(); c.ellipse(0, -66, 11, 4, 0, 0, 7); c.fill(); c.restore(); glow(c, 0, -86, 58, 62, '#ff4fc0', .3);
    }
  };

  const on = id => Save.data.decor[id] === true, won = () => DECOR.filter(k => k.id in Save.data.decor);
  // A picture for menus. Ones not won yet are just a dark shape.
  function pic(k, size, hide) {
    const cv = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1), [x, y, w, h] = k.box, z = size * dpr / Math.max(w, h); cv.width = cv.height = Math.round(size * dpr);
    const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.translate(cv.width / 2, cv.height / 2); c.scale(z, z); c.translate(-x - w / 2, -y - h / 2);
    if (k.id === 'lights') lights(c, [[-62, 62]], 5); else ART[k.id](c);
    if (LIVE[k.id] && ['neon', 'lava'].includes(k.id)) LIVE[k.id](c, 1);
    if (hide) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#33235a'; c.fillRect(0, 0, cv.width, cv.height); }
    return cv;
  }

  /* ---- the Decorations page ---- */
  function show() {
    $('decorCount').textContent = won().length === DECOR.length ? 'You won them all!' : `${won().length} of ${DECOR.length} won. ${won().length ? 'Tap one to put it out or away.' : 'Spin the prize wheel near the front door to win some.'}`;
    $('decorGrid').replaceChildren(...DECOR.map(k => {
      const b = document.createElement('button'), has = k.id in Save.data.decor, name = document.createElement('b'), note = document.createElement('small');
      name.textContent = has ? k.name : 'Not won yet'; note.textContent = has ? (on(k.id) ? 'On show' : 'Put away') : ''; b.append(pic(k, 96, !has), name, note); b.disabled = !has; b.className = has && on(k.id) ? 'in' : '';
      if (has) { b.setAttribute('aria-pressed', on(k.id)); b.onclick = () => { const at = $('menu').scrollTop; Save.change(d => { if (k.id in d.decor) d.decor[k.id] = !d.decor[k.id]; }); unstick(); show(); $('menu').scrollTop = at; }; }
      return b;
    }));
    page('decor');
  }
  return { on, won, pic, show, draw: (id, c) => { c.lineJoin = c.lineCap = 'round'; ART[id](c); }, live: (id, c, t) => { if (LIVE[id]) LIVE[id](c, still.matches ? 1 : t); } };
})();
