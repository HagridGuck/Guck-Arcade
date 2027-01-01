/* Draws the arcade itself: walls, carpet, lights, cabinets and props. */
const Room = (() => {
  const FONT = 'ui-rounded,"Arial Rounded MT Bold","Avenir Next",system-ui,sans-serif';
  const box = (c, x, y, w, h, r, f, s, lw = 2.5) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
  const grad = (c, x0, y0, x1, y1, ...cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
  const glow = (c, x, y, rx, ry, col, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  const neon = (c, draw, col, blur) => { c.save(); c.lineCap = c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = blur; c.strokeStyle = col; c.lineWidth = 7; draw(); c.shadowBlur = 0; c.strokeStyle = '#fff'; c.lineWidth = 2; draw(); c.restore(); };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---- things you walk around: x middle, y floor line, w and d are the solid part ---- */
  const props = [
    { x: 90, y: 338, w: 108, d: 44, draw: vending }, { x: ROOM.w - 68, y: 338, w: 64, d: 34, draw: plant },
    { x: 60, y: ROOM.h - 50, w: 64, d: 34, draw: plant }, { x: ROOM.w - 60, y: ROOM.h - 50, w: 64, d: 34, draw: plant },
    { x: STATIONS[0].x, y: STATIONS[0].y, w: 132, d: 62, glow: '#7a5bff', draw: machine },
    { id: 'case', x: STATIONS[1].x, y: STATIONS[1].y, w: 280, d: 54, wide: 330, draw: showcase },
    { id: 'wheel', x: STATIONS[2].x, y: STATIONS[2].y, w: 140, d: 44, glow: '#ff5a9c', draw: c => { shadow(c, 100); Wheel.stand(c); } },
    ...DECOR.map(k => ({ id: 'decor-' + k.id, decor: k.id, x: k.x, y: k.y, w: k.w || 0, d: k.d || 0, wide: k.wide, draw: c => { if (k.w) shadow(c, k.w * .8); Decor.draw(k.id, c); } })),
    ...CABINETS.map(k => ({ x: k.x, y: k.y, w: 132, d: 62, cab: k, draw: c => cabinet(c, k) }))
  ];
  const there = p => !p.decor || Decor.on(p.decor); // decorations only count once won and switched on
  const solids = props.filter(p => p.w).map(p => ({ there: () => there(p), x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.d, y1: p.y + 6 }));

  function shadow(c, w) { c.save(); c.scale(1, .22); const g = c.createRadialGradient(0, 0, w * .2, 0, 0, w * .75); g.addColorStop(0, '#000b'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); }

  function cabinet(c, k) {
    const on = !!k.url, main = on ? k.color : '#37304a', dark = on ? k.dark : '#1c1828', trim = on ? k.trim : '#595070', INK = '#0c0913';
    shadow(c, 100);
    c.lineJoin = 'round';
    // side panels lean back at the top like a real upright cabinet
    const body = new Path2D('M-64 0L-64 -82L-70 -92L-60 -128L-60 -168L-66 -176L-66 -212Q-66 -218 -60 -218L60 -218Q66 -218 66 -212L66 -176L60 -168L60 -128L70 -92L64 -82L64 0Z');
    c.fillStyle = grad(c, -66, 0, 66, 0, dark, main, main, dark); c.fill(body); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(body);
    c.strokeStyle = trim; c.lineWidth = 2; c.stroke(new Path2D('M-58 -4L-58 -80M58 -4L58 -80'));
    // marquee
    box(c, -60, -213, 120, 38, 5, on ? grad(c, 0, -213, 0, -175, '#ffe98a', '#ff9d2e', '#d8461c') : '#241f33', INK, 3);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (on) { c.font = `900 16px ${FONT}`; c.lineWidth = 4; c.strokeStyle = '#3a0d08'; k.marquee.forEach((t, i) => { c.strokeText(t, 0, -202 + i * 17, 108); c.fillStyle = '#fff6d8'; c.fillText(t, 0, -202 + i * 17, 108); }); }
    else { c.font = `900 22px ${FONT}`; c.fillStyle = '#4b4363'; c.fillText('? ? ?', 0, -193); }
    // screen surround and glass
    c.fillStyle = '#0b0911'; const sur = new Path2D('M-56 -171L56 -171L56 -104L-56 -104Z'); c.fill(sur);
    box(c, -49, -167, 98, 60, 6, on ? '#140f1c' : grad(c, -49, -167, 49, -107, '#262138', '#120f1b'), '#000', 2);
    if (!on) { c.save(); c.translate(0, -137); c.rotate(-.07); box(c, -39, -15, 78, 30, 2, grad(c, 0, -15, 0, 15, '#e9dfc4', '#c5b893'), '#6b6148', 1.2); c.fillStyle = '#3a3020'; c.font = `900 12.5px ${FONT}`; c.fillText('COMING', 0, -6); c.fillText('SOON', 0, 7); box(c, -8, -20, 16, 9, 1, '#b8c7c999'); c.restore(); }
    // control deck
    const deck = new Path2D('M-60 -104L60 -104L71 -88L71 -78L-71 -78L-71 -88Z'); c.fillStyle = grad(c, 0, -104, 0, -78, on ? '#4a4152' : '#2d273c', on ? '#211b29' : '#17131f'); c.fill(deck); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(deck);
    c.strokeStyle = trim; c.lineWidth = 1.5; c.stroke(new Path2D('M-69 -84L69 -84'));
    const btn = (x, y, col) => { c.beginPath(); c.ellipse(x, y + 1.5, 5.5, 3.8, 0, 0, 7); c.fillStyle = '#000'; c.fill(); c.beginPath(); c.ellipse(x, y, 5, 3.4, 0, 0, 7); c.fillStyle = on ? col : '#4a425c'; c.fill(); c.beginPath(); c.ellipse(x - 1.2, y - 1, 1.8, 1, 0, 0, 7); c.fillStyle = '#ffffff70'; c.fill(); };
    c.strokeStyle = '#8d8799'; c.lineWidth = 3; c.stroke(new Path2D('M-36 -93L-36 -106')); c.beginPath(); c.arc(-36, -109, 6, 0, 7); c.fillStyle = on ? '#e2341d' : '#4a425c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.arc(-38, -111, 1.8, 0, 7); c.fillStyle = '#ffffffa0'; c.fill();
    btn(4, -95, '#ffd23f'); btn(19, -98, '#38c6f4'); btn(34, -95, '#ff4fa3'); btn(48, -92, '#62e06b');
    // lower front and coin door
    if (on) { c.save(); c.beginPath(); c.rect(-54, -74, 108, 70); c.clip(); c.fillStyle = '#ffffff10'; for (let i = -4; i < 5; i++) { c.beginPath(); c.moveTo(i * 26, 0); c.lineTo(i * 26 + 13, 0); c.lineTo(i * 26 + 53, -80); c.lineTo(i * 26 + 40, -80); c.fill(); } c.restore(); }
    box(c, -26, -64, 52, 48, 4, grad(c, 0, -64, 0, -16, '#4b4656', '#24212c'), INK, 2);
    for (const x of [-13, 13]) { box(c, x - 8, -57, 16, 18, 2, '#17141d', '#6a6478', 1); box(c, x - 1.2, -53, 2.4, 9, 1, on ? '#ffcf4a' : '#3d374b'); }
    box(c, -9, -33, 18, 11, 2, '#0d0b12', '#6a6478', 1);
    box(c, -64, -8, 128, 8, 1, '#0d0a13');
  }
  function machine(c) {
    shadow(c, 100); const INK = '#0c0913'; c.lineJoin = 'round';
    box(c, -64, -206, 128, 204, 14, grad(c, -64, 0, 64, 0, '#3b1a86', '#7e4bf0', '#3b1a86'), INK, 4); box(c, -58, -200, 116, 192, 10, '#0000', '#ffd23f', 2);
    box(c, -58, -216, 116, 36, 8, grad(c, 0, -216, 0, -180, '#fff3b0', '#ffc53a', '#e08a1c'), INK, 3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 17px ${FONT}`; c.lineWidth = 4; c.strokeStyle = '#4a1d00'; c.strokeText('CARD PACKS', 0, -197, 104); c.fillStyle = '#fff'; c.fillText('CARD PACKS', 0, -197, 104);
    box(c, -50, -172, 100, 94, 6, grad(c, 0, -172, 0, -78, '#2c1a5c', '#120b28'), INK, 3);
    const pic = CardArt.pack(SETS[0], 1), card = CardArt.back(1); for (const [x, r, p] of [[-26, -.16, card], [26, .16, card], [0, 0, pic]]) { c.save(); c.translate(x, -125); c.rotate(r); c.drawImage(p, -28, -39, 56, 78); c.restore(); }
    c.fillStyle = '#ffffff1c'; c.beginPath(); c.moveTo(-10, -170); c.lineTo(20, -170); c.lineTo(-20, -80); c.lineTo(-48, -80); c.fill();
    box(c, -50, -70, 62, 34, 6, '#120b28', INK, 2.5); box(c, -44, -62, 50, 20, 4, '#000', '#ffd23f', 1.5);
    box(c, 22, -70, 28, 34, 5, grad(c, 0, -70, 0, -36, '#ffe07a', '#d8901c'), INK, 2.5); box(c, 34, -63, 4, 14, 2, '#3a1d00'); c.beginPath(); c.arc(36, -43, 3.5, 0, 7); c.fillStyle = '#ff2f92'; c.fill();
    box(c, -50, -28, 100, 14, 4, '#2a1262'); box(c, -64, -8, 128, 8, 2, INK);
  }
  function showcase(c) {
    const INK = '#0c0913', on = Display.cards(); shadow(c, 190); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
    box(c, -138, -46, 276, 44, 7, grad(c, 0, -46, 0, -2, '#8a4a2a', '#4d2413'), INK, 4); box(c, -128, -38, 256, 28, 4, grad(c, 0, -38, 0, -10, '#a8623a', '#6b3520'), '#ffc53a', 1.6);
    c.font = `900 14px ${FONT}`; c.fillStyle = '#ffe9b0'; c.fillText(on.length ? 'MY BEST CARDS' : 'DISPLAY CASE', 0, -23);
    box(c, -132, -134, 264, 90, 6, grad(c, 0, -134, 0, -44, '#2b1a55', '#4b2f86'), INK, 4); glow(c, 0, -60, 150, 60, '#ffe0a0', .35);
    for (let i = 0; i < DISPLAY.spots; i++) {
      const k = on[i]; c.save(); c.translate((i - (DISPLAY.spots - 1) / 2) * 51, -88);
      if (k) { if (DISPLAY.bonus[k.rarity]) glow(c, 0, 0, 40, 46, RARITY[k.rarity].color, .5); c.drawImage(CardArt.canvas(k, 1), -24, -33.6, 48, 67.2); }
      else { c.setLineDash([5, 4]); c.beginPath(); c.roundRect(-21, -30, 42, 60, 4); c.strokeStyle = '#ffffff40'; c.lineWidth = 1.8; c.stroke(); c.setLineDash([]); }
      c.restore();
    }
    c.fillStyle = '#ffffff1a'; for (const x of [-96, 34]) { c.beginPath(); c.moveTo(x, -131); c.lineTo(x + 26, -131); c.lineTo(x - 12, -47); c.lineTo(x - 38, -47); c.fill(); }
    box(c, -138, -142, 276, 11, 4, grad(c, 0, -142, 0, -131, '#ffe07a', '#c9820e'), INK, 3);
  }
  function vending(c) {
    shadow(c, 80); box(c, -52, -190, 104, 188, 6, grad(c, -52, 0, 52, 0, '#0f4a5c', '#1c8ba0', '#0f4a5c'), '#0c0913', 4);
    box(c, -44, -182, 88, 24, 4, '#0b2f3c'); c.font = `900 17px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe98a'; c.fillText('SNACKS', 0, -169);
    box(c, -44, -152, 62, 104, 4, grad(c, 0, -152, 0, -48, '#d6f5ff', '#6fb2c4'), '#07202a', 2);
    const cols = ['#e2543a', '#ffd23f', '#62c96b', '#b565e0', '#f08bc0', '#ff9d2e'];
    for (let r = 0; r < 4; r++) { for (let i = 0; i < 4; i++) box(c, -40 + i * 14.5, -147 + r * 25, 11, 17, 2, cols[(r * 5 + i * 2) % 6], '#0006', 1); box(c, -43, -129 + r * 25, 60, 3, 0, '#3c6c7a'); }
    box(c, 24, -140, 20, 34, 2, '#0b2f3c'); for (let i = 0; i < 6; i++) box(c, 27 + i % 2 * 8, -136 + (i >> 1) * 9, 6, 6, 1, '#9adbe8');
    box(c, -40, -38, 80, 20, 4, '#07202a', '#0c0913', 2);
  }
  function plant(c) {
    shadow(c, 50);
    for (let i = 0; i < 13; i++) { c.save(); c.translate(0, -44); c.rotate((i % 2 ? 1 : -1) * (13 - i) * .13); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-15, -38, 0, -72 + i); c.quadraticCurveTo(15, -38, 0, 0); c.fillStyle = grad(c, 0, 0, 0, -72, '#144d33', i % 3 ? '#2f9a58' : '#58c274'); c.fill(); c.strokeStyle = '#0a2a1c'; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -60); c.lineWidth = .8; c.stroke(); c.restore(); }
    const p = new Path2D('M-25 -46L25 -46L18 0L-18 0Z'); c.fillStyle = grad(c, -25, 0, 25, 0, '#6d3cb0', '#a56ce8', '#4d2683'); c.fill(p); c.strokeStyle = '#0c0913'; c.lineWidth = 3; c.stroke(p); box(c, -29, -52, 58, 10, 3, '#8a50cf', '#0c0913', 2.5);
  }

  /* ---- the still picture behind everything ---- */
  function backdrop(c, blurK) {
    const { w, h, wall } = ROOM, rnd = seeded(77), m = w / 2; // m is the middle, where the sign hangs
    // carpet: classic arcade squiggles
    c.fillStyle = grad(c, 0, wall, 0, h, '#1a1240', '#241656', '#1b1145'); c.fillRect(0, wall, w, h - wall);
    c.save(); c.beginPath(); c.rect(0, wall, w, h - wall); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
    const cols = ['#ff4fa3', '#23c4d8', '#ffc53a', '#7e5bef', '#4fd37a'];
    for (let gy = 0, n = 0; gy < (h - wall) / 68; gy++) for (let gx = 0; gx < w / 80 + 1; gx++, n++) {
      c.save(); c.translate(gx * 80 + (gy % 2) * 40 + rnd() * 26 - 13, wall + 28 + gy * 68 + rnd() * 22 - 11); c.scale(1, .72); c.rotate(rnd() * 6.3); c.globalAlpha = .5; c.strokeStyle = c.fillStyle = cols[(gx + gy * 2) % 5]; c.lineWidth = 5;
      const t = n * 7 % 5; c.beginPath();
      if (t === 0) { c.moveTo(-18, 0); c.bezierCurveTo(-10, -18, -4, 18, 4, 0); c.bezierCurveTo(8, -14, 14, 6, 18, -4); c.stroke(); }
      else if (t === 1) { c.arc(0, 0, 9, 0, 5); c.stroke(); }
      else if (t === 2) { c.moveTo(0, -11); c.lineTo(10, 8); c.lineTo(-10, 8); c.closePath(); c.stroke(); }
      else if (t === 3) { c.moveTo(-14, 5); c.lineTo(-5, -6); c.lineTo(4, 5); c.lineTo(13, -6); c.stroke(); }
      else { c.arc(-7, 0, 4, 0, 7); c.moveTo(11, 0); c.arc(7, 0, 4, 0, 7); c.fill(); }
      c.restore();
    }
    c.restore();
    // wall
    c.fillStyle = grad(c, 0, 0, 0, wall, '#150f2b', '#33205c', '#4a2a72'); c.fillRect(0, 0, w, wall);
    c.strokeStyle = '#0d081c66'; c.lineWidth = 2; for (let y = 0, r = 0; y < 232; y += 23, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); for (let x = (r % 2) * 28; x < w; x += 56) { c.moveTo(x, y); c.lineTo(x, y + 23); } c.stroke(); }
    for (let i = 0; i < w / 24; i++) { const r = Math.floor(rnd() * 10); c.fillStyle = rnd() > .5 ? '#ffffff0b' : '#00000022'; c.fillRect((r % 2) * 28 + Math.floor(rnd() * w / 56) * 56 + 1, r * 23 + 1, 54, 21); }
    c.fillStyle = grad(c, 0, 232, 0, wall, '#2b1740', '#1a0d2a'); c.fillRect(0, 232, w, wall - 232); c.fillStyle = '#6d3f8f'; c.fillRect(0, 228, w, 6); c.fillStyle = '#0e0718'; c.fillRect(0, wall - 9, w, 9);
    c.strokeStyle = '#0d061688'; for (let x = 0; x < w; x += 44) { c.beginPath(); c.moveTo(x, 236); c.lineTo(x, wall - 10); c.stroke(); }
    // neon trim
    neon(c, () => { c.beginPath(); c.moveTo(0, 128); c.lineTo(m - 254, 128); c.lineTo(m - 228, 102); c.lineTo(m + 228, 102); c.lineTo(m + 254, 128); c.lineTo(w, 128); c.stroke(); }, '#19c7e6', 18 * blurK);
    // sign
    box(c, m - 224, 14, 448, 74, 16, '#120b22', '#4b3370', 4);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 52px ${FONT}`; c.lineJoin = 'round';
    c.shadowColor = '#ff2f92'; c.shadowBlur = 26 * blurK; c.strokeStyle = '#ff2f92'; c.lineWidth = 7; c.strokeText('GUCK ARCADE', m, 53, 416); c.shadowBlur = 8 * blurK; c.fillStyle = '#fff0f8'; c.fillText('GUCK ARCADE', m, 53, 416); c.restore();
    // posters
    poster(c, m - 155, 146, 58, 76, '#ffd23f', () => { c.fillStyle = '#3a1a08'; c.font = `900 17px ${FONT}`; c.fillText('FEED', 0, -20); c.fillText('ME', 0, 0); c.fillText('MORE', 0, 20); });
    poster(c, m + 155, 146, 74, 92, '#e9dfc4', () => { c.save(); c.beginPath(); c.rect(-29, -32, 58, 52); c.fillStyle = '#4f8fa0'; c.fill(); c.clip(); c.translate(0, 84); c.scale(.78, .78); drawMascot(c, 'down', 0, 1); c.restore(); c.fillStyle = '#3a3020'; c.font = `900 8px ${FONT}`; c.fillText('EMPLOYEE OF', 0, 28); c.fillText('THE MONTH', 0, 37); });
    // floor edge, side walls, doormat
    c.fillStyle = grad(c, 0, wall, 0, wall + 60, '#000a', '#0000'); c.fillRect(0, wall, w, 60);
    box(c, m - 120, h - 92, 240, 74, 8, grad(c, 0, h - 92, 0, h - 18, '#5b1733', '#3d0e22'), '#ffc53a', 4); c.fillStyle = '#ffc53a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 30px ${FONT}`; c.fillText('WELCOME', m, h - 53);
    // coloured light spilling on the floor
    const [packs, , wheel] = STATIONS, seat = DECOR.find(k => k.id === 'beanbag');
    glow(c, m, 430, 280, 150, '#ff8a3c', .42); glow(c, m, 60, 420, 150, '#ff2f92', .28); glow(c, 90, 390, 150, 90, '#2fc4e0', .4); glow(c, packs.x, packs.y + 60, 200, 110, '#9a6bff', .45);
    glow(c, wheel.x, wheel.y, 300, 170, '#ff5a9c', .3); glow(c, seat.x + 100, seat.y - 20, 340, 190, '#22b8b0', .26);
    glow(c, 0, 760, 330, 330, '#7b3cff', .3); glow(c, w, 700, 330, 330, '#ff2f92', .22); glow(c, m, 760, 460, 300, '#5a6cff', .24);
    const v = c.createRadialGradient(m, h / 2, Math.min(w, h) * .36, m, h / 2, Math.hypot(w, h) * .56); v.addColorStop(0, '#0000'); v.addColorStop(1, '#05020ccc'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  }
  function poster(c, x, y, w, h, col, inner) { c.save(); c.translate(x, y + h / 2); box(c, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 3, '#1a1020', '#0c0913', 2); box(c, -w / 2, -h / 2, w, h, 1, col); c.textAlign = 'center'; c.textBaseline = 'middle'; inner(); c.restore(); }

  /* ---- drawn once per screen size, then reused every frame ---- */
  const bake = (w, h, k, draw) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(cv.width / w, cv.height / h); draw(c); return cv; };
  let still, scale = 1, screens = {};
  const width = p => p.wide || 200, bakeProp = p => { p.pic = bake(width(p), 250, scale, c => { c.translate(width(p) / 2, 235); p.draw(c); }); };
  const redraw = id => { for (const p of props) if (p.id === id && p.pic) bakeProp(p); };
  for (const k of CABINETS) if (k.screens) { const i = new Image(); i.src = k.screens; screens[k.id] = i; }
  function prepare(k) {
    scale = Math.min(k, 3); // the floor may have to be softer than the machines on very sharp screens
    k = Math.min(k, Math.sqrt(1.1e7 / (ROOM.w * ROOM.h)));              // stay inside iPhone canvas limits
    if (still) still.width = still.height = 0;
    still = bake(ROOM.w, ROOM.h, k, c => backdrop(c, k));
    for (const p of props) if (there(p)) bakeProp(p); else p.pic = null;
  }
  function drawProp(c, p, time) {
    if (!there(p)) return; if (!p.pic) bakeProp(p);
    c.drawImage(p.pic, p.x - width(p) / 2, p.y - 235, width(p), 250);
    if (p.glow) glow(c, p.x, p.y - 125, 100, 90, p.glow, .3 + Math.sin(time * 2.4) * .07);
    if (p.decor) { c.save(); c.translate(p.x, p.y); Decor.live(p.decor, c, time); c.restore(); }
    const k = p.cab; if (!k || !k.url) return;
    const img = screens[k.id], x = p.x - 47, y = p.y - 165;
    if (img && img.complete && img.naturalWidth) {
      const f = Math.floor(time / 1.6) % k.frames, fw = img.naturalWidth / k.frames;
      c.save(); c.beginPath(); c.roundRect(x, y, 94, 56, 4); c.clip(); c.imageSmoothingEnabled = false; c.drawImage(img, f * fw, 0, fw, img.naturalHeight, x, y, 94, 56);
      c.imageSmoothingEnabled = true; c.fillStyle = '#ffffff16'; c.beginPath(); c.moveTo(x + 50, y); c.lineTo(x + 80, y); c.lineTo(x + 50, y + 56); c.lineTo(x + 20, y + 56); c.fill(); c.restore();
    }
    glow(c, p.x, p.y - 137, 95, 70, '#ffb054', .2 + Math.sin(time * 5) * .03);
  }
  return { kit: { FONT, box, grad, glow, neon }, prepare, redraw, props, solids, drawProp, drawStill: c => c.drawImage(still, 0, 0, ROOM.w, ROOM.h) };
})();
