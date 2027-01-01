/* Fredriks, the arcade mascot. Drawn with smooth shapes so he stays sharp at any size.
   drawMascot(ctx, dir, walk, time, bend, outfit): feet at 0,0 and about 150 units tall. dir is down, up, left or right. */
const drawMascot = (() => {
  const INK = '#20140d', FUR = ['#c9a679', '#9a7449', '#634527'], SKIN = ['#e6c096', '#cfa074', '#97683f'],
    OWN = ['#f4eee0', '#dcd3bf', '#a89c85'], WRAP = ['#ddcda9', '#b7a27a', '#81704f'];
  let c, wear = null; // wear: the outfit he has on, from outfits.js, or null for his own shirt
  // Shadow form recolours every part of him. Light colours become violet and dark ones nearly black.
  const tints = {}, tint = k => {
    if (!wear || !wear.shade || typeof k !== 'string') return k; if (tints[k]) return tints[k];
    const h = k.length < 6 ? k.slice(1).replace(/./g, '$&$&') : k.slice(1), v = i => parseInt(h.slice(i, i + 2), 16), l = (v(0) * .3 + v(2) * .59 + v(4) * .11) / 255;
    return tints[k] = '#' + [[12, 78], [7, 50], [28, 148]].map(([a, b]) => Math.round(a + (b - a) * l).toString(16).padStart(2, '0')).join('') + h.slice(6);
  };
  const edge = () => wear && wear.shade ? '#6a45cc' : INK;
  const fill = (cols, x, y, r) => { cols = cols.map(tint); const q = c.createRadialGradient(x - r * .35, y - r * .45, r * .1, x, y, r * 1.25); q.addColorStop(0, cols[0]); q.addColorStop(.55, cols[1]); q.addColorStop(1, cols[2]); return q; };
  const shape = (path, f, w = 2.4) => { const p = new Path2D(path); c.fillStyle = tint(f); c.fill(p); if (w) { c.strokeStyle = edge(); c.lineWidth = w; c.stroke(p); } return p; };
  const line = (path, col, w = 1.2) => { c.strokeStyle = tint(col); c.lineWidth = w; c.stroke(new Path2D(path)); };
  const oval = (x, y, rx, ry, f, w = 2.4, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fillStyle = tint(f); c.fill(); if (w) { c.strokeStyle = edge(); c.lineWidth = w; c.stroke(); } };
  // rows of little U-shaped feathers, clipped by the caller
  const feathers = (x0, y0, x1, y1, col, s = 7) => {
    let d = ''; for (let y = y0, i = 0; y < y1; y += s * .8, i++) for (let x = x0 + (i % 2) * s / 2; x < x1; x += s) d += `M${x} ${y}q${s / 2} ${s * .8} ${s} 0`;
    line(d, col, .9);
  };
  const clipped = (p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };

  function leg(x, lift, side) {
    c.save(); c.translate(x, -lift);
    for (const t of side ? [2, 9, 15] : [-9, 0, 9]) shape(`M${t - 5} -7Q${t - 6} 1 ${t} 2Q${t + 6} 1 ${t + 5} -7Z`, '#b98d5e', 1.8), shape(`M${t - 2.5} -1Q${t} 6 ${t + 2.5} -1Z`, '#2b211b', 1);
    const p = shape('M-17 -42Q-23 -16 -14 -5L-9 -9L-5 -4L0 -8L5 -4L9 -9L14 -5Q22 -18 17 -42Z', fill(FUR, 0, -26, 26));
    clipped(p, () => feathers(-22, -38, 22, -10, '#5b3e23', 8)); if (wear && wear.leg) wear.leg(c, side);
    c.restore();
  }
  // hangs from the shoulder at 0,0
  function arm(x, y, swing, flip, held) {
    c.save(); c.translate(x, y); c.scale(flip, 1); c.rotate(-swing);
    if (!wear || !wear.arm) shape('M16 14L26 38L17 34L21 46L12 38Z', FUR[2], 1.8);
    const up = shape('M-8 -2Q-6 -12 6 -9Q21 0 21 27L3 29Z', fill(FUR, 6, 10, 22));
    clipped(up, () => feathers(-8, 0, 24, 30, '#5b3e23', 7));
    if (held && wear && wear.hand) wear.hand(c, held); // whatever he holds goes behind his fingers
    for (const f of [[4, 56, .2], [9, 58, .05], [14, 56, -.15]]) { oval(f[0], f[1], 3.4, 6, SKIN[1], 1.6, f[2]); shape(`M${f[0] - 2.4} ${f[1] + 3}Q${f[0]} ${f[1] + 11} ${f[0] + 2.4} ${f[1] + 3}Z`, '#33271f', .8); }
    oval(10, 50, 9, 7, fill(SKIN, 10, 50, 10), 2);
    const w = shape('M1 25Q12 21 23 25L20 49Q11 53 2 49Z', fill(WRAP, 11, 36, 16));
    clipped(w, () => { line('M-1 31L25 27M-1 34L25 38M-1 41L25 36M-1 43L25 47M4 22L18 52', '#6b5a3d', 1.3); });
    if (wear && wear.arm) wear.arm(c);
    c.restore();
  }
  // A bent arm comes in two parts, so the thing he holds can go in front of his body.
  // The upper arm replaces arm() and hides under the sleeve. The forearm is drawn later with drawMascot.forearm.
  function upperArm(x, y, swing, flip) {
    c.save(); c.translate(x, y); c.scale(flip, 1); c.rotate(-swing);
    const up = shape('M-8 -2Q-6 -12 6 -9Q21 0 21 24Q20 36 10 36Q0 35 -1 25Z', fill(FUR, 6, 10, 24));
    clipped(up, () => feathers(-8, 0, 24, 36, '#5b3e23', 7)); c.restore();
  }
  // Elbow at 0,0 and the hand 33 above it. hold() draws the thing in his hand, between the palm and the fingers.
  function forearm(hold) {
    const fur = shape('M-10 -2Q-11 10 0 11Q11 10 10 -2L9 -12L-9 -12Z', fill(FUR, 0, 0, 16)); clipped(fur, () => feathers(-12, -6, 12, 12, '#5b3e23', 7));
    oval(0, -33, 9, 8, fill(SKIN, 0, -33, 10), 2);
    const w = shape('M-11 -5L-9 -28Q0 -32 9 -28L11 -5Q0 0 -11 -5Z', fill(WRAP, 0, -16, 16));
    clipped(w, () => line('M-13 -9L13 -13M-13 -15L13 -10M-13 -20L13 -24M-13 -25L13 -19M-6 -2L7 -31', '#6b5a3d', 1.3));
    hold();
    for (const [x, y, r] of [[-6.5, -37, -.22], [0, -39, 0], [6.5, -37, .22]]) { c.save(); c.translate(x, y); c.rotate(r); shape('M-2.4 -4Q0 -13 2.4 -4Z', '#33271f', .8); oval(0, 0, 3.6, 6.4, SKIN[1], 1.6); c.restore(); }
  }
  const stains = () => { oval(-23, -91, 3, 2, '#a9824f88', 0); oval(22, -78, 4, 2.4, '#a9824f77', 0, .4); oval(27, -85, 2, 1.6, '#a9824f88', 0); };

  function headFront(blink, back, look = [0, 0]) { // look moves the pupils, for the prize wheel
    const tuft = 'M-31 -124Q-36 -138 -33 -149Q-24 -146 -14 -138Z';
    shape(tuft, FUR[1]); c.save(); c.scale(-1, 1); shape(tuft, FUR[2]); c.restore();
    line('M-31 -143L-24 -134M31 -143L24 -134', '#4a3019', 1.4);
    const p = shape('M-33 -112Q-37 -144 0 -146Q37 -144 33 -112Q35 -103 27 -97L21 -96L16 -90L10 -92L4 -86L0 -88L-4 -86L-10 -92L-16 -90L-21 -96L-27 -97Q-35 -103 -33 -112Z', fill(FUR, 0, -118, 36));
    clipped(p, () => { feathers(-38, -146, 38, back ? -86 : -132, '#6b4a2b', 7); line('M-8 -143l2 6M0 -145v7M8 -143l-2 6M-16 -139l3 5M16 -139l-3 5', '#5b3e23', 1.6); });
    if (back) return;
    // pale face, sulky brow
    shape('M0 -124Q-9 -137 -24 -132Q-33 -118 -26 -105Q-16 -95 0 -91Q16 -95 26 -105Q33 -118 24 -132Q9 -137 0 -124Z', fill(['#efdcb9', '#d3b487', '#a27c4f'], 0, -114, 28), 0);
    line('M-25 -108l5 3M-22 -103l5 2M-16 -99l4 2M25 -108l-5 3M22 -103l-5 2M16 -99l-4 2', '#8b6840', 1.3);
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      if (!wear || !wear.fresh) { oval(13, -114, 10.5, 9.5, '#8d5548', 0); oval(13, -112, 9, 9, '#6f4038', 0); line('M6 -103Q13 -99 21 -105', '#6b4436', 1.2); } // tired bags
      oval(13, -116, 7.6, 7.4, fill(['#fff27a', '#f5c81e', '#b57a08'], 13, -116, 8), 1.8);
      oval(12.4 + look[0] * s, -115.5 + look[1], 3, 3.2, '#120c08', 0); c.restore();
      oval(13 * s - 2, -118.5, 1.5, 1.5, '#fff', 0);
      c.save(); c.scale(s, 1);
      if (blink) oval(13, -116, 8, 7.8, '#a87f55', 1.8);
      if (wear && wear.fresh) shape(s < 0 ? 'M4 -121Q12 -127 23 -123Q23 -118 20 -118Q12 -120 5 -117Z' : 'M4 -124Q13 -131 24 -125Q23 -121 20 -121Q12 -123 5 -120Z', '#a87f55', 1.6), shape(s < 0 ? 'M5 -127Q14 -133 26 -127Q14 -129 5 -124Z' : 'M5 -132Q15 -141 27 -132Q15 -135 5 -129Z', '#5b3e23', 1.2); else shape('M2 -118L25 -129Q24 -121 20 -121Q10 -121 2 -118Z', '#7a5630', 1.8);               // heavy lids
      c.restore();
    }
    shape('M-6 -114Q0 -121 6 -114Q8 -104 1 -94Q-1 -93 -2 -96Q-9 -104 -6 -114Z', fill(['#8c8378', '#4b443e', '#221d1a'], 0, -108, 11), 2);
    line('M-9 -101Q-4 -104 -1 -102M9 -101Q5 -104 2 -101', INK, 1.5); line('M-3 -113Q-1 -116 2 -115', '#c4bbae', 1.4);
  }

  function front(walk, sway, blink, bend) {
    const s = Math.sin(walk);
    shape('M-14 -30L-24 -8L-13 -13L-8 -3L0 -12L8 -3L13 -13L24 -8L14 -30Z', FUR[2], 1.8);
    leg(-19, Math.max(0, s) * 9); leg(19, Math.max(0, -s) * 9);
    arm(-36, -84, .12 + s * .22, -1); if (bend) upperArm(36, -84, .12, 1); else arm(36, -84, .12 - s * .22, 1, 'front');
    const b = shape(`M-37 -78Q-50 -50 -38 -33Q-24 ${-19 + sway} 0 ${-18 + sway}Q24 ${-19 + sway} 38 -33Q50 -50 37 -78Z`, fill(SKIN, 0, -50, 44));
    clipped(b, () => {
      for (const k of [-1, 1]) { c.save(); c.scale(k, 1); shape('M50 -80Q34 -60 37 -38Q30 -26 14 -14L50 -10Z', '#8f6a4299', 0); feathers(34, -66, 52, -22, '#5b3e23', 7); c.restore(); }
      line('M-22 -40l2 5M-15 -31l2 5M17 -34l-1 5M24 -43l-2 5M-6 -26l1 4M8 -27l0 4M-27 -51l2 5M27 -53l-2 5', '#8a5f3a', 1.1);
      line('M-30 -30Q0 -14 30 -30', '#a06d44', 1.6);
      oval(0, -40 + sway, 4, 2.4, '#5d3520', 1); line(`M-6 ${-43 + sway}Q0 ${-46 + sway} 6 ${-43 + sway}`, '#a06d44', 1.2);
    });
    shirt(false); headFront(blink, false); if (wear) wear.head(c, 'front');
  }
  function shirt(back) {
    const SHIRT = wear ? wear.shirt : OWN, bare = wear && wear.bare;
    for (const k of [-1, 1]) { c.save(); c.scale(k, 1); shape('M25 -96Q42 -93 49 -76L36 -66L30 -78Z', k < 0 ? SHIRT[1] : SHIRT[2]); line('M36 -88L34 -76M42 -84L38 -74', wear ? '#0004' : '#8d8069', 1); c.restore(); }
    const p = shape(back ? 'M-27 -97Q0 -90 27 -97Q38 -80 43 -58L36 -55L31 -57Q0 -46 -30 -56L-43 -58Q-38 -80 -27 -97Z' : 'M-27 -97Q0 -86 27 -97Q38 -82 41 -65L36 -61L33 -64Q0 -51 -31 -62L-41 -65Q-38 -82 -27 -97Z', fill(SHIRT, 0, -78, 44));
    if (bare) clipped(p, () => feathers(-44, -96, 44, -48, '#6b4a2b', 7));
    if (wear) { if (!bare) clipped(p, () => line('M-34 -70Q-20 -62 -8 -61M34 -70Q20 -61 10 -60M-32 -80Q-26 -76 -24 -70M31 -82Q27 -77 26 -71', '#0004', 1.3)); wear.body(c, back ? 'back' : 'front'); return; }
    clipped(p, () => { line('M-34 -70Q-20 -62 -8 -61M34 -70Q20 -61 10 -60M-32 -80Q-26 -76 -24 -70M31 -82Q27 -77 26 -71', '#9b8f79', 1.3); stains(); });
    oval(40, -80, 4.6, 3.8, '#c98d6d', 1, .5); line('M35 -84l3 2M45 -82l-2 2M37 -75l2 -2', '#6b4a2b', 1.2);
    if (back) { line('M0 -88Q2 -72 0 -58', '#b3a78f', 1.3); return; }
    c.fillStyle = '#3c2c22'; c.textAlign = 'center'; c.font = 'italic bold 10.5px "Chalkboard SE","Comic Sans MS",cursive,sans-serif';
    c.fillText('number 1', 0, -76); c.fillText('birb', 0, -66);
  }
  function rear(walk, sway) {
    const s = Math.sin(walk);
    leg(-19, Math.max(0, s) * 9); leg(19, Math.max(0, -s) * 9);
    arm(-36, -84, .12 + s * .22, -1, 'back'); arm(36, -84, .12 - s * .22, 1);
    const b = shape(`M-37 -78Q-49 -50 -38 -33Q-22 ${-20 + sway} 0 ${-19 + sway}Q22 ${-20 + sway} 38 -33Q49 -50 37 -78Z`, fill(FUR, 0, -50, 44));
    clipped(b, () => feathers(-50, -62, 50, -18, '#5b3e23', 9));
    shape('M-15 -36L-19 -7L-10 -13L-6 -3L0 -11L6 -3L10 -13L19 -7L15 -36Q0 -42 -15 -36Z', fill(FUR, 0, -24, 22), 2); line('M-8 -32L-10 -14M0 -34V-12M8 -32L10 -14', '#4a3019', 1.3);
    shirt(true); headFront(false, true); if (wear) wear.head(c, 'back');
  }
  function profile(walk, sway, blink, bend) { // facing right
    const s = Math.sin(walk), SHIRT = wear ? wear.shirt : OWN, bare = wear && wear.bare;
    c.save(); c.translate(s * 13 - 3, -Math.max(0, Math.cos(walk)) * 8); leg(0, 0, true); c.restore();
    shape('M-22 -44L-50 -20L-38 -23L-40 -12L-28 -20L-20 -28Z', FUR[2], 2);
    c.save(); c.translate(-s * 13 - 3, -Math.max(0, -Math.cos(walk)) * 8); leg(0, 0, true); c.restore();
    const b = shape(`M-24 -80Q-36 -50 -24 -34Q-6 -20 18 ${-22 + sway}Q45 ${-30 + sway} 43 -52Q40 -72 24 -82Z`, fill(SKIN, 8, -50, 40));
    clipped(b, () => { shape('M-40 -84L2 -84Q-8 -56 4 -16L-40 -16Z', '#8f6a42aa', 0); feathers(-36, -66, 2, -20, '#5b3e23', 8); line('M30 -34l-2 5M20 -30l-1 5M33 -45l-3 4M22 -42l-2 5', '#8a5f3a', 1.1); oval(39, -44 + sway, 1.8, 2.8, '#5d3520', 1); });
    const p = shape('M-20 -97Q4 -88 20 -96Q37 -84 42 -66L36 -62Q8 -56 -27 -62Q-32 -80 -20 -97Z', fill(SHIRT, 4, -78, 38));
    clipped(p, () => { if (bare) return feathers(-32, -96, 44, -56, '#6b4a2b', 7); line('M34 -72Q22 -64 10 -64M-22 -72Q-14 -66 -6 -64', wear ? '#0004' : '#9b8f79', 1.3); if (!wear) stains(); });
    if (wear) wear.body(c, 'side');
    if (bend) upperArm(-10, -84, -.1, 1); else arm(-6, -84, -s * .5 - .1, 1, 'side');
    shape('M-19 -93Q2 -94 13 -86L10 -68Q-2 -62 -14 -68Z', fill(SHIRT, -3, -80, 20)); if (wear && wear.sleeve) wear.sleeve(c); line('M4 -84L2 -72', wear ? '#0004' : '#9b8f79', 1.1);
    // head
    shape('M-20 -132Q-28 -142 -24 -152Q-12 -148 -4 -140Z', FUR[2]);
    const h = shape('M-27 -112Q-32 -145 4 -146Q31 -143 31 -118Q31 -104 25 -98L18 -97L12 -89L5 -92L-3 -87L-9 -92L-17 -91L-22 -99Q-27 -103 -27 -112Z', fill(FUR, 2, -118, 34));
    clipped(h, () => { feathers(-32, -144, 6, -90, '#6b4a2b', 7); });
    shape('M7 -130Q2 -112 9 -98Q22 -94 28 -104L30 -124Q22 -134 7 -130Z', fill(['#efdcb9', '#d3b487', '#a27c4f'], 18, -114, 20), 0);
    if (!wear || !wear.fresh) oval(17, -113, 8, 9.5, '#7b4a3f', 0);
    oval(18, -116, 6, 7.2, fill(['#fff27a', '#f5c81e', '#b57a08'], 18, -116, 8), 1.8); oval(20.4, -115.5, 2.4, 3.1, '#120c08', 0); oval(18.6, -118.4, 1.3, 1.4, '#fff', 0);
    if (blink) oval(18, -116, 6.5, 7.6, '#a87f55', 1.8);
    if (wear && wear.fresh) shape('M10 -123Q18 -129 26 -122L25 -119Q18 -123 11 -119Z', '#a87f55', 1.5), shape('M9 -130Q19 -137 29 -128Q18 -131 9 -127Z', '#5b3e23', 1.2); else shape('M8 -127L29 -119Q20 -119 12 -121Z', '#7a5630', 1.8);
    shape('M27 -115Q40 -114 39 -98Q38 -94 35 -98Q32 -103 25 -103Z', fill(['#8c8378', '#4b443e', '#221d1a'], 31, -106, 11), 2);
    shape('M-8 -134Q-12 -148 -6 -155Q6 -149 10 -139Q2 -132 -8 -134Z', FUR[1]); line('M-5 -148L1 -139', '#4a3019', 1.4);
    if (wear) wear.head(c, 'side');
  }
  const draw = (ctx, dir, walk, time, bend, outfit) => { // bend: the near arm bends at the elbow. Add its forearm afterwards
    c = ctx; wear = outfit || null; c.save(); c.lineJoin = c.lineCap = 'round';
    const moving = walk !== 0, blink = time % 3.7 < .13;
    const bob = moving ? Math.abs(Math.sin(walk)) * 3 : Math.sin(time * 2) * .6, sway = moving ? Math.sin(walk * 2) * 2 : Math.sin(time * 2);
    c.translate(0, -bob); c.rotate(moving && (dir === 'down' || dir === 'up') ? Math.sin(walk) * .035 : 0);
    const view = dir === 'up' ? 'back' : dir === 'down' ? 'front' : 'side'; if (dir === 'left') c.scale(-1, 1);
    if (wear && wear.behind) wear.behind(c, view, time);
    if (dir === 'up') rear(walk, sway);
    else if (dir === 'down') front(walk, sway, blink, bend);
    else profile(walk, sway, blink, bend);
    if (wear && wear.over) wear.over(c, view, time);
    c.restore(); wear = null;
  };
  draw.head = (ctx, blink, look) => { c = ctx; c.save(); c.lineJoin = c.lineCap = 'round'; headFront(blink, false, look); c.restore(); }; // the beak tip is at 0,-94
  draw.forearm = (ctx, x, y, turn, hold) => { c = ctx; c.save(); c.lineJoin = c.lineCap = 'round'; c.translate(x, y); c.rotate(turn); forearm(hold); c.restore(); };
  return draw;
})();
