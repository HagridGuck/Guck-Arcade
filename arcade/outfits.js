/* Fredriks's outfits, and the Wardrobe page. Names and numbers are in OUTFITS in data.js.
   mascot.js draws him and asks the outfit for its parts. Everything uses his own measurements: feet at 0,0, belt near -35, head from -146 to -88.
   shirt: three colours, light to dark. bare: no shirt, just feathers. body, head: called with 'front', 'back' or 'side' (facing right).
   leg: once for each leg. hand: the thing in his right hand, which is at 10,54. sleeve: extra on the near sleeve from the side.
   arm: a long sleeve over each arm. fresh: no bags under his eyes. shade: recolours all of him. behind, over: drawn under and over him, and can move. */
const Wardrobe = (() => {
  const INK = '#20140d';
  const P = (c, d, f, w = 2, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } return p; };
  const O = (c, x, y, rx, ry, f, w = 1.6, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const G = (c, x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
  const T = (c, t, x, y, size, f) => { c.font = `900 ${size}px ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y); };
  const star = (c, x, y, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; } P(c, d + 'Z', f, 1.3); };
  const inside = (c, p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
  const BELT = { front: 'M-41 -41Q0 -23 41 -41L40 -31Q0 -13 -40 -31Z', back: 'M-41 -41Q0 -24 41 -41L40 -31Q0 -14 -40 -31Z', side: 'M-28 -45Q-8 -31 18 -32Q36 -35 43 -46L42 -37Q34 -25 18 -22Q-8 -21 -25 -36Z' };
  const mirror = (c, fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } };

  const flipped = c => { const m = c.getTransform(); return m.a * m.d - m.b * m.c < 0; }; // is the drawing mirrored? Words need turning back
  // one curling ribbon of shadow. `lean` is which way it drifts
  function wisp(c, x, y, tall, wide, lean, t, col) {
    const L = [], Q = [], N = 12; for (let j = 0; j <= N; j++) { const u = j / N, w = wide * Math.sin(Math.PI * Math.min(1, u * .8 + .2) ** .8) * (1 - u * .55), px = x + lean * Math.sin(u * 2.3) + Math.sin(t * 1.9 + x + u * 6.5) * 10 * u, py = y - tall * u; L.push([px - w, py]); Q.unshift([px + w, py]); }
    const all = [...L, ...Q]; c.beginPath(); c.moveTo(...all[0]); for (let i = 1; i < all.length; i++) { const [a, b] = all[i - 1], [p, q] = all[i]; c.quadraticCurveTo(a, b, (a + p) / 2, (b + q) / 2); } c.closePath(); c.fillStyle = col; c.fill();
  }
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  const ART = {
    shadow: {
      shirt: ['#6a6080', '#3a3350', '#1c182c'], shade: true,
      behind(c, v, t) {
        if (calm.matches) t = 1; c.save();
        const g = c.createRadialGradient(0, -78, 20, 0, -78, 92); g.addColorStop(0, '#7a3cff88'); g.addColorStop(.6, '#4a1fb04a'); g.addColorStop(1, '#2a0f7000'); c.fillStyle = g; c.fillRect(-92, -170, 184, 184);
        for (let i = 0; i < 7; i++) { const k = i - 3, beat = Math.sin(t * 1.3 + i * 2.1); wisp(c, k * 15, -6, 46 + beat * 10 + (3 - Math.abs(k)) * 6, 13, k * 13, t + i, '#140a2ccc'); }
        for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, y = -18 - (i >> 1) * 25, beat = Math.sin(t * 1.5 + i * 1.7); wisp(c, s * (i > 7 ? 17 : 33), y, 44 + beat * 9, 11, s * (i > 7 ? 8 : 27), t * 1.1 + i * 1.9, i % 3 ? '#3a1f86cc' : '#6a3fe0b0'); }
        c.restore();
      },
      body(c, v) { if (v !== 'front') return; c.fillStyle = '#b48cff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = 'italic bold 10.5px "Chalkboard SE","Comic Sans MS",cursive,sans-serif'; c.fillText('number 1', 0, -76); c.fillText('birb', 0, -66); },
      head(c, v) {
        const eye = (d, x, y) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, 17); g.addColorStop(0, '#c070ffcc'); g.addColorStop(1, '#6020ff00'); c.fillStyle = g; c.fillRect(x - 17, y - 17, 34, 34); c.restore(); P(c, d, G(c, 0, y - 7, 0, y + 7, '#ffffff', '#e2b8ff', '#a050ff'), 0); };
        if (v === 'front') mirror(c, () => eye('M4 -118L23 -125Q23 -110 14 -108.5Q5 -109 4 -118Z', 13, -115)); else if (v === 'side') eye('M12 -121L26 -118Q26 -110 19 -108.5Q12 -110 12 -121Z', 19, -115);
      },
      over(c, v, t) { // a few thin wisps in front, and sparks drifting up
        if (calm.matches) t = 1; c.save();
        for (const [x, y, h, l, i] of [[-34, -2, 40, -10, 0], [31, -4, 46, 12, 1], [-6, 4, 26, -4, 2], [14, 3, 30, 5, 3]]) wisp(c, x, y, h + Math.sin(t * 1.4 + i * 2) * 8, 7, l, t * 1.2 + i * 2.3, '#4a28a8a6');
        for (let i = 0; i < 9; i++) { const q = (t * .32 + i * .137) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .9; c.beginPath(); c.arc(((i * 37) % 104) - 52 + Math.sin(t + i) * 6, 2 - q * 150, 1.7 - q * .7, 0, 7); c.fillStyle = '#c9a4ff'; c.fill(); }
        c.restore();
      }
    },
    rough: {
      shirt: ['#8a8f72', '#62674c', '#3c402e'],
      hand(c, v) { // a cardboard sign
        c.save(); c.translate(v === 'side' ? 12 : 31, 72); c.rotate(.07); P(c, 'M-23 -13L-10 -14L24 -13L23 14L4 13L-23 15Z', G(c, -23, -14, 23, 14, '#d9b07a', '#b5874e'), 1.8); P(c, 'M-22 -4L23 -4M-9 -13L-9 14', null, .8, '#8f683877');
        if (v !== 'back') { if (flipped(c)) c.scale(-1, 1); T(c, 'WILL HOOT', 0, -2, 6.6, '#3a2410'); T(c, 'FOR SNACKS', 0, 7, 6.6, '#3a2410'); } c.restore();
      },
      arm(c) {
        P(c, 'M-9 -2Q-6 -13 7 -10Q24 0 24 26L23 42L18 40L14 45L9 41L4 45L0 41L1 26Z', G(c, -6, 0, 24, 0, '#7f6a4c', '#a88d66', '#6b573c'), 2); P(c, 'M6 22L17 20L18 31L7 33Z', '#a5503f', 1.3); P(c, 'M4 24l4 1M5 30l4 0M16 24l4 -1M17 29l3 0', null, 1, '#efe0c0');
      },
      body(c, v) {
        const wool = G(c, -44, 0, 44, 0, '#7f6a4c', '#a88d66', '#7f6a4c'), stitch = (d, k = '#efe0c0') => P(c, d, null, 1.1, k);
        if (v === 'front') {
          P(c, 'M-14 -76l7 1l-1 6l-7 -1Z', '#3c402e', 1); // a hole in the shirt
          mirror(c, s => { P(c, s < 0 ? 'M13 -95Q40 -90 44 -66Q52 -42 47 -16L41 -19L37 -12L31 -17L26 -11L22 -15Q28 -48 13 -95Z' : 'M13 -95Q40 -90 44 -66Q52 -42 47 -13L42 -18L36 -14L31 -9L27 -15L21 -12Q28 -48 13 -95Z', wool, 2.1); P(c, 'M13 -95L26 -91L29 -72L20 -75Z', '#8f7654', 1.6); });
          P(c, 'M28 -46L42 -48L43 -35L30 -33Z', '#4f7f9a', 1.4); stitch('M27 -43l4 0M28 -37l4 0M41 -44l4 -1M41 -38l4 0M34 -49l0 4M38 -35l0 4'); P(c, 'M-41 -62L-30 -64L-29 -54L-40 -52Z', '#b5853f', 1.4); stitch('M-43 -59l4 0M-31 -58l4 0M-36 -66l0 4M-35 -55l0 4');
          P(c, 'M-27 -96Q0 -82 27 -96L29 -87Q0 -70 -29 -87Z', '#a33f4a', 1.9); P(c, 'M-13 -82L-2 -80L-5 -56L-8 -59L-11 -55L-14 -59L-17 -56Z', '#a33f4a', 1.8); stitch('M-24 -91L-22 -83M-12 -87L-11 -79M2 -85L2 -77M15 -88L17 -80M-13 -72L-3 -71M-14 -65L-4 -64', '#e0b070');
        } else if (v === 'back') {
          P(c, 'M-27 -97Q0 -90 27 -97Q42 -84 46 -60Q52 -38 48 -13L41 -18L34 -10L26 -16L17 -9L8 -15L0 -8L-9 -14L-18 -9L-27 -16L-35 -10L-42 -17L-48 -14Q-52 -38 -46 -60Q-42 -84 -27 -97Z', wool, 2.2); P(c, 'M0 -60V-14', null, 1.6, '#5a482f');
          P(c, 'M-28 -74L-11 -77L-9 -60L-26 -57Z', '#4f7f9a', 1.5); stitch('M-30 -69l5 0M-29 -62l5 0M-12 -71l5 -1M-11 -65l5 0M-21 -79l1 5M-18 -61l0 5'); P(c, 'M14 -42L30 -44L31 -30L16 -28Z', '#a5503f', 1.4); stitch('M12 -39l5 0M13 -33l5 0M28 -39l5 0M28 -34l5 0');
          P(c, 'M-27 -97Q0 -85 27 -97L29 -88Q0 -75 -29 -88Z', '#a33f4a', 1.9);
        } else {
          P(c, 'M-20 -97Q0 -90 14 -93Q24 -72 20 -46Q20 -28 24 -12L17 -16L10 -9L3 -15L-5 -8L-13 -14L-21 -9L-32 -15Q-34 -40 -30 -62Q-30 -84 -20 -97Z', wool, 2.1); P(c, 'M5 -40L19 -41L19 -28L6 -27Z', '#4f7f9a', 1.4); stitch('M3 -37l4 0M4 -31l4 0M12 -43l0 4M13 -30l0 4');
          P(c, 'M-20 -98Q2 -86 24 -96L27 -87Q4 -74 -21 -89Z', '#a33f4a', 1.9);
        }
      },
      sleeve(c) { P(c, 'M-19 -93Q2 -94 13 -86L10 -66Q-2 -61 -15 -66Z', G(c, -18, 0, 12, 0, '#8f7654', '#a88d66', '#7f6a4c'), 2); },
      head(c, v) {
        const x = v === 'side' ? 3 : 0, p = P(c, v === 'side' ? 'M-22 -134Q-25 -164 4 -166Q29 -164 27 -135Z' : 'M-29 -135Q-31 -166 0 -167Q31 -166 29 -135Z', G(c, 0, -166, 0, -136, '#7d8fa0', '#4a5868'), 2.2);
        inside(c, p, () => { for (let i = -5; i <= 5; i++) P(c, `M${x + i * 6} -136Q${x + i * 5} -156 ${x + i * 1.5} -167`, null, 1, '#36424f'); });
        P(c, v === 'side' ? 'M-25 -139Q3 -147 30 -139L29 -129Q3 -137 -24 -129Z' : 'M-32 -139Q0 -149 32 -139L31 -129Q0 -138 -31 -129Z', '#5d6e7e', 2); for (let i = -4; i <= 4; i++) P(c, `M${x + i * 6} ${-143 + i * i * .25}v8`, null, 1, '#36424f');
        P(c, `M${x + 9} -158l7 1l1 6l-7 1Z`, '#c9a679', 1.2); P(c, `M${x + 11} -156l3 -8l1 8`, '#9a7449', 1.2); // a feather pokes through a hole
      }
    },
    biker: {
      shirt: ['#c9a679', '#9a7449', '#634527'], bare: true,
      leg(c, side) {
        P(c, side ? 'M-15 -19L14 -19L16 -9Q27 -7 26 3L-14 3Q-17 -6 -15 -19Z' : 'M-16 -19L16 -19L19 -3Q19 4 12 4L-12 4Q-19 4 -19 -3Z', G(c, 0, -19, 0, 4, '#4a4556', '#191620'), 2); P(c, side ? 'M-15 2H26' : 'M-17 2H17', null, 3, '#0c0a10'); P(c, 'M-15 -12H15', null, 2.4, '#8f8aa0'); P(c, 'M-3 -15H4V-9H-3Z', '#ffd23f', 1.1);
      },
      body(c, v) {
        const roll = v === 'back' ? ['#b8925f', '#8a6740'] : ['#ecc99e', '#c48f60'], jean = G(c, 0, -38, 0, -8, '#6fa3e0', '#3a62a8'), SKIN = '#e6bd92';
        // flesh pushing out where a seam gave up, with the last threads holding on
        const burst = (x, y, h, tilt) => { c.save(); c.translate(x, y); c.rotate(tilt); P(c, `M0 ${-h}Q8 0 0 ${h}Q-8 0 0 ${-h}Z`, v === 'back' ? '#b8925f' : SKIN, 1.6); for (let i = -1; i <= 1; i++) P(c, `M-5 ${i * h * .5 - 1}L5 ${i * h * .5 + 1}`, null, 1.1, '#fff3c8'); c.restore(); };
        if (v === 'side') {
          P(c, 'M-27 -40Q-6 -26 18 -28Q36 -31 42 -42L39 -24Q30 -10 14 -9Q-10 -8 -25 -16Z', jean, 2); P(c, 'M-25 -14Q-8 -6 14 -8Q24 -9 31 -15', null, 2, '#e9f2ff'); burst(14, -17, 7, .2);
          P(c, 'M-27 -47Q-31 -37 -23 -34Q-4 -22 18 -25Q40 -27 47 -40Q48 -46 43 -50', G(c, 0, -46, 0, -24, ...roll), 2); P(c, 'M-20 -40Q0 -30 20 -32Q34 -34 41 -42', null, 1.2, '#8f5f3a88');
          P(c, 'M-21 -97Q-2 -90 13 -93Q20 -74 14 -47L-26 -49Q-32 -80 -21 -97Z', G(c, -28, 0, 16, 0, '#16131c', '#4a4556', '#242029'), 2); return;
        }
        P(c, 'M-40 -38Q0 -18 40 -38L42 -17Q32 -8 20 -8Q8 -8 0 -15Q-8 -8 -20 -8Q-32 -8 -42 -17Z', jean, 2); P(c, 'M0 -24V-15', null, 1.5, '#27457d'); for (const s of [-1, 1]) P(c, `M${s * 41} -15Q${s * 30} -7 ${s * 20} -7Q${s * 8} -7 ${s * 2} -13`, null, 2, '#e9f2ff'); // frayed hems
        burst(-33, -19, 7.5, .25); burst(33, -19, 7.5, -.25); burst(-14, -14, 5, -.1);
        P(c, 'M-42 -51Q-52 -38 -41 -33Q-20 -19 0 -19Q20 -19 41 -33Q52 -38 42 -51', G(c, 0, -48, 0, -18, ...roll), 2.1); P(c, 'M-36 -42Q0 -24 36 -42', null, 1.3, '#8f5f3a88'); // it all has to go somewhere
        if (v === 'front') {
          O(c, 0, -37, 4.2, 2.4, '#5d3520', 1); P(c, 'M-18 -33l1 4M16 -34l-1 4M26 -39l-1 4M-29 -40l1 4', null, 1, '#8a5f3a');
          mirror(c, s => { P(c, 'M12 -95Q33 -94 41 -74L42 -60L29 -50L19 -58Q24 -76 12 -95Z', G(c, 10, 0, 42, 0, '#4a4556', '#1d1a24'), 2); P(c, 'M12 -95L27 -89L25 -76L19 -78Z', '#5c566a', 1.5); for (const y of [-71, -65, -59]) O(c, 26 + (y + 59) * .1, y, 1.3, 1.3, '#d9dbe6', .6); });
          star(c, -32, -70, 5.5, '#e0443a'); P(c, 'M27 -70L38 -72L38 -66L27 -64Z', '#ffd23f', 1.1);
          P(c, 'M5 -5L9 -9', null, 1.4, '#fff'); O(c, 53, -11, 3, 2.6, '#d8a02e', 1.2); P(c, 'M46 -15L49 -13M46 -9L49 -10', null, 1.3, '#fff'); // the button has left
        } else {
          P(c, 'M-27 -97Q0 -90 27 -97Q40 -82 42 -60L36 -50Q0 -44 -36 -50L-42 -60Q-40 -82 -27 -97Z', G(c, -42, 0, 42, 0, '#1d1a24', '#4a4556', '#1d1a24'), 2.1);
          T(c, 'NIGHT OWLS', 0, -76.5, 7.6, '#ffb54a'); c.save(); c.translate(0, 4.5); P(c, 'M-10 -75L-7 -70H7L10 -75L9 -62Q0 -54 -9 -62Z', '#efe6d4', 1.4); O(c, -4, -66, 2.6, 2.6, '#e0443a', .8); O(c, 4, -66, 2.6, 2.6, '#e0443a', .8); P(c, 'M-2 -63H2L0 -59Z', '#3a3040', 0);
          for (const s of [-1, 1]) P(c, `M${s * 12} -68L${s * 30} -75L${s * 26} -69L${s * 31} -66L${s * 23} -63L${s * 25} -59L${s * 12} -62Z`, '#efe6d4', 1.2);
          c.restore();
        }
      },
      sleeve(c) { P(c, 'M-19 -93Q2 -94 13 -86L11 -76Q-2 -80 -17 -76Z', '#3a3546', 1.8); for (const x of [-12, -4, 4]) O(c, x, -84, 1.4, 1.4, '#d9dbe6', .6); },
      head(c, v) {
        if (v === 'side') {
          P(c, 'M12 -123L29 -121Q29 -109 20 -109Q11 -111 12 -123Z', G(c, 0, -123, 0, -108, '#3a3f5c', '#0f1018'), 1.8); P(c, 'M13 -120L-16 -122', null, 2.4, '#d8a02e'); P(c, 'M16 -119L20 -113', null, 1.6, '#ffffffaa');
          P(c, 'M-25 -133Q-27 -165 4 -166Q31 -165 30 -134Q3 -142 -25 -133Z', G(c, 0, -166, 0, -134, '#565064', '#16131c'), 2.2); P(c, 'M24 -136Q16 -144 20 -150Q8 -148 10 -155Q-4 -150 -12 -157Q-8 -146 -18 -143Q2 -146 24 -136Z', '#ff8a3c', 1.3); P(c, 'M-18 -134Q-14 -110 -2 -96', null, 2.6, '#1d1a24'); return;
        }
        P(c, 'M-32 -132Q-34 -166 0 -167Q34 -166 32 -132Q0 -144 -32 -132Z', G(c, 0, -167, 0, -132, '#565064', '#16131c'), 2.3);
        if (v === 'back') { P(c, 'M-20 -149Q0 -155 20 -149L19 -142Q0 -148 -19 -142Z', '#ff8a3c', 1.3); return; }
        mirror(c, () => P(c, 'M30 -137Q20 -139 21 -147Q12 -144 12 -152Q4 -147 0 -155V-144Q16 -144 30 -137Z', '#ff8a3c', 1.3)); mirror(c, () => P(c, 'M0 -144Q14 -143 24 -138Q12 -146 7 -146Q3 -146 0 -150Z', '#ffd23f', 0));
        mirror(c, s => { P(c, 'M3 -122Q14 -126 26 -121Q27 -107 16 -106Q5 -106 3 -122Z', G(c, 0, -124, 0, -106, '#3a3f5c', '#0f1018'), 2); }); P(c, 'M-4 -121Q0 -124 4 -121', null, 2.4, '#d8a02e'); for (const x of [-20, 9]) P(c, `M${x} -119L${x + 5} -111`, null, 1.8, '#ffffffaa'); mirror(c, () => P(c, 'M31 -131Q31 -110 23 -98', null, 2.4, '#1d1a24'));
      }
    },
    tux: {
      shirt: ['#4a4f70', '#262a42', '#131524'], fresh: true,
      leg(c, side) {
        P(c, 'M-18 -42Q-22 -18 -16 -6L16 -6Q22 -18 18 -42Z', G(c, -18, 0, 18, 0, '#1a1d30', '#3a3f5c', '#1a1d30'), 2); P(c, 'M0 -38V-8', null, 1, '#0d0f1c');
        P(c, side ? 'M-13 -7L12 -8Q27 -6 27 3L-14 3Z' : 'M-15 -7Q0 -11 15 -7Q19 4 12 4L-12 4Q-19 4 -15 -7Z', G(c, 0, -9, 0, 4, '#4a4556', '#0c0a10'), 1.8); P(c, side ? 'M8 -4Q17 -4 21 -1' : 'M-8 -5Q-3 -7 3 -6', null, 1.5, '#fff');
      },
      hand(c) { P(c, 'M10 50L12 87', null, 5.4); P(c, 'M10 50L12 87', null, 3, '#2a2536'); P(c, 'M11.7 81L12 87', null, 3, '#ffd23f'); O(c, 10, 47, 5, 4.6, '#ffd23f', 1.5); },
      arm(c) {
        P(c, 'M2 41H22L21 50Q12 53 3 50Z', '#fff', 1.5); O(c, 18, 46, 1.7, 1.7, '#ffd23f', .8); P(c, 'M-9 -2Q-6 -13 7 -10Q24 0 24 26L23 43Q12 47 0 43L1 26Z', G(c, -6, 0, 24, 0, '#262a42', '#4a4f70', '#1a1d30'), 2); P(c, 'M8 8Q14 20 12 34', null, 1.2, '#0d0f1c88');
      },
      body(c, v) {
        const cloth = G(c, -46, 0, 46, 0, '#1a1d30', '#3a3f5c', '#1a1d30'), rose = (x, y) => { P(c, `M${x} ${y + 3}l-3 8`, null, 1.5, '#3f8a4a'); O(c, x, y, 5, 4.7, '#e0304a', 1.3); P(c, `M${x - 2.5} ${y}q2.5 -4 4.5 0q-2 3.5 -4 .5`, null, 1, '#8a1228'); };
        if (v === 'front') {
          P(c, 'M-23 -96Q0 -86 23 -96Q34 -60 33 -28Q0 -12 -33 -28Q-34 -60 -23 -96Z', G(c, 0, -94, 0, -20, '#ffffff', '#dfe3f2'), 1.8); P(c, 'M-10 -84Q-13 -60 -12 -36M10 -84Q13 -60 12 -36', null, 1, '#b9c0d8'); for (const y of [-72, -61, -50]) O(c, 0, y, 2, 2, '#1a1d30', .6);
          P(c, 'M-37 -42Q0 -27 37 -42L36 -28Q0 -10 -36 -28Z', G(c, 0, -42, 0, -16, '#b8304a', '#6a1228'), 1.8); P(c, 'M-34 -36Q0 -21 34 -36M-34 -32Q0 -16 34 -32', null, 1, '#4a0c1c');
          mirror(c, () => { P(c, 'M22 -96Q40 -92 45 -68Q52 -46 42 -28Q34 -19 24 -18Q36 -56 22 -96Z', cloth, 2.1); P(c, 'M12 -95L26 -95Q36 -78 29 -52Q22 -74 12 -95Z', '#5d638a', 1.6); });
          P(c, 'M0 -87L-12 -94V-80Z', '#14162a', 1.6); P(c, 'M0 -87L12 -94V-80Z', '#14162a', 1.6); O(c, 0, -87, 3, 3.4, '#2e3250', 1.3); rose(35, -74); P(c, 'M-38 -66L-29 -67L-33 -74L-35 -70L-38 -74Z', '#fff', 1.2);
        } else if (v === 'back') {
          P(c, 'M-27 -97Q0 -90 27 -97Q42 -84 46 -60Q50 -40 42 -28L27 -24L22 -3Q12 -1 3 -5L0 -34L-3 -5Q-12 -1 -22 -3L-27 -24L-42 -28Q-50 -40 -46 -60Q-42 -84 -27 -97Z', cloth, 2.2); P(c, 'M0 -88V-34', null, 1.2, '#0d0f1c'); for (const x of [-9, 9]) O(c, x, -40, 2.2, 2.2, '#ffd23f', 1); P(c, 'M-20 -95Q0 -88 20 -95L18 -91Q0 -85 -18 -91Z', '#fff', 1.2);
        } else {
          P(c, 'M12 -95Q36 -86 42 -64Q48 -44 36 -30Q24 -20 8 -21Z', G(c, 0, -94, 0, -20, '#ffffff', '#dfe3f2'), 1.8); P(c, 'M8 -42Q32 -36 45 -50L42 -34Q28 -18 8 -21Z', G(c, 0, -46, 0, -20, '#b8304a', '#6a1228'), 1.6);
          P(c, 'M-20 -97Q0 -92 16 -95Q30 -76 30 -56Q26 -34 14 -22L-14 -18L-24 -2Q-34 -2 -38 -8Q-34 -34 -32 -58Q-32 -84 -20 -97Z', cloth, 2.1); P(c, 'M14 -95L22 -93Q36 -76 31 -56Q26 -78 14 -95Z', '#5d638a', 1.5); P(c, 'M20 -91L31 -92L29 -80Z', '#14162a', 1.5);
        }
      },
      head(c, v) {
        const gel = G(c, 0, -162, 0, -138, '#6b4a2b', '#2f1f12');
        if (v === 'side') { P(c, 'M26 -136Q30 -154 14 -161Q-14 -166 -27 -142Q-32 -128 -28 -114Q-20 -132 -6 -139Q10 -145 26 -136Z', gel, 2); P(c, 'M-20 -140Q-8 -156 12 -155M-23 -131Q-16 -142 -4 -147', null, 1.8, '#c49a6a'); O(c, 19, -115, 9.5, 9.5, '#dff4ff33', 0); O(c, 19, -115, 9.5, 9.5, null, 3.2); c.beginPath(); c.arc(19, -115, 9.5, 0, 7); c.strokeStyle = '#ffd23f'; c.lineWidth = 1.7; c.stroke(); P(c, 'M12 -108Q6 -98 9 -88', null, 1.1, '#ffd23f'); return; }
        P(c, v === 'back' ? 'M-31 -132Q-32 -162 2 -163Q33 -161 31 -132Q0 -120 -31 -132Z' : 'M-30 -133Q-33 -153 -14 -159Q10 -167 25 -154Q32 -148 30 -134Q24 -144 10 -145Q-4 -146 -13 -151Q-24 -146 -30 -133Z', gel, 2.1);
        if (v === 'back') { P(c, 'M-20 -138Q-14 -154 0 -157M-6 -134Q0 -150 12 -154M10 -134Q15 -144 22 -147', null, 1.7, '#c49a6a'); return; }
        P(c, 'M-10 -155Q8 -161 21 -151M-5 -151Q10 -154 24 -145', null, 1.8, '#c49a6a');
        P(c, 'M-13 -99Q-18 -98 -20 -103M13 -99Q18 -98 20 -103', null, 1.5, '#8b6840'); // very nearly a smile
        c.beginPath(); c.arc(13, -115.5, 10.5, 0, 7); c.fillStyle = '#dff4ff2e'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#ffd23f'; c.lineWidth = 1.9; c.stroke(); P(c, 'M23 -112Q31 -100 27 -86', null, 1.1, '#ffd23f');
      },
      over(c, v, t) { if (v === 'back') return; const q = calm.matches ? 1 : Math.max(0, Math.sin(t * 1.5)) ** 6, x = v === 'front' ? 21 : 26; if (q < .02) return; c.save(); c.translate(x, -124); c.scale(q, q); P(c, 'M0 -10L2 -2L10 0L2 2L0 10L-2 2L-10 0L-2 -2Z', '#fff', 0); c.restore(); }
    },
    police: {
      shirt: ['#5f86cc', '#31539a', '#1c3266'],
      body(c, v) {
        P(c, BELT[v], '#1d1a26', 1.8);
        if (v === 'front') {
          P(c, 'M0 -92L-13 -96L-9 -84Z', '#6f95d8', 1.4); P(c, 'M0 -92L13 -96L9 -84Z', '#6f95d8', 1.4);
          P(c, 'M-3 -91H3L4 -86L7 -71L1 -66L-4 -71L-3 -86Z', '#15203f', 1.4); // tie, far too short
          O(c, 12, -66, 2, 2, '#ffd23f', 1); P(c, 'M12 -61Q15 -57 11 -54', null, 1, '#e9e2d0'); // one button left, and a loose thread
          star(c, -21, -79, 9.5, '#ffd23f'); T(c, 'BIRB', -21, -78.4, 4, '#5c3000');
          P(c, 'M18 -84H31L30 -75H19Z', '#31539a', 1.1);
          P(c, 'M-7 -32H7V-21H-7Z', '#ffd23f', 1.5); P(c, 'M-3 -29H3V-24H-3Z', '#1d1a26', 0);
          O(c, 25, -27, 8.5, 8, '#d9a05a', 1.6); O(c, 25, -27.5, 7, 6.3, '#ff8ab8', 0); O(c, 25, -27, 2.6, 2.4, '#1d1a26', 1); for (const [x, y, k] of [[20, -30, '#fff'], [25, -32.5, '#ffd23f'], [30, -29, '#7af0ff'], [28, -23, '#fff'], [21, -24, '#ffd23f']]) O(c, x, y, 1, .8, k, 0); // emergency donut
        } else if (v === 'side') { O(c, 26, -28, 4.5, 7.5, '#d9a05a', 1.5); O(c, 27, -28, 3, 6, '#ff8ab8', 0); }
        else { P(c, 'M-26 -35l10 3l-1 9l-9 -3Z', '#3a3546', 1.3); O(c, 24, -27, 5, 5, null, 2.2); O(c, 24, -27, 5, 5, null, 0); }
      },
      sleeve(c) { P(c, 'M-10 -85L0 -87L2 -77L-4 -72L-10 -76Z', '#ffd23f', 1.2); },
      head(c, v) {
        if (v === 'side') { P(c, 'M14 -138Q34 -140 41 -131Q28 -133 14 -131Z', '#12141f', 1.8); P(c, 'M-20 -134Q-30 -152 -14 -158Q8 -166 24 -153L20 -133Q0 -139 -20 -134Z', G(c, 0, -162, 0, -132, '#4a6fb5', '#1c3266'), 2.2); P(c, 'M-20 -139Q0 -145 20 -139L20 -133Q0 -139 -20 -133Z', '#12141f', 1.4); star(c, 15, -148, 5, '#ffd23f'); return; }
        P(c, 'M-25 -137Q-40 -153 -24 -158Q0 -168 24 -158Q40 -153 25 -137Q0 -144 -25 -137Z', G(c, 0, -164, 0, -136, '#4a6fb5', '#1c3266'), 2.2);
        P(c, 'M-25 -142Q0 -149 25 -142L25 -135Q0 -142 -25 -135Z', '#12141f', 1.6);
        if (v === 'front') { P(c, 'M-25 -136Q0 -143 25 -136Q16 -129 0 -131Q-16 -129 -25 -136Z', '#1d2030', 1.8); P(c, 'M-15 -135Q0 -139 12 -136', null, 1.3, '#7a86a8'); star(c, 0, -152, 7, '#ffd23f'); }
      }
    },
    fire: {
      shirt: ['#ff7a66', '#cf3a2c', '#8a1e1a'],
      leg(c) { const p = P(c, 'M-18 -42Q-24 -17 -18 -9Q0 -5 18 -9Q24 -17 18 -42Z', G(c, -20, 0, 20, 0, '#c99a2e', '#f0c650', '#a8781c'), 2); inside(c, p, () => { c.fillStyle = '#e9edf2'; c.fillRect(-26, -22, 52, 5); c.fillStyle = '#d8ff5a'; c.fillRect(-26, -24, 52, 2); c.fillRect(-26, -17, 52, 2); }); },
      hand(c) { // a very small water pistol
        P(c, 'M6 50H14V60L30 62L31 68L13 68L8 64Z', '#37c46a', 1.6); O(c, 16, 58, 5, 4, '#ff9a2e', 1.4); P(c, 'M30 63L35 64L35 67L31 67Z', '#ff9a2e', 1.2); P(c, 'M39 68Q42 73 39 75Q36 73 39 68Z', '#8fe0ff', .9);
      },
      body(c, v) {
        P(c, v === 'side' ? 'M-29 -47Q-8 -33 18 -34Q36 -37 44 -48L41 -34Q34 -20 18 -17Q-8 -17 -24 -33Z' : 'M-43 -44Q0 -24 43 -44L39 -27Q0 -8 -39 -27Z', G(c, 0, -44, 0, -14, '#f0c650', '#b8871f'), 2);
        const strap = (d, w = 6) => { P(c, d, null, w + 2.6); P(c, d, null, w, '#f4c93e'); P(c, d, null, 1.2, '#a8781c'); };
        if (v === 'front') { mirror(c, () => { strap('M17 -95Q31 -66 28 -34'); P(c, 'M23 -40H33V-31H23Z', '#c9d0dc', 1.4); }); T(c, 'HOT', 0, -79, 8.5, '#fff3d0'); T(c, 'STUFF', 0, -70, 8.5, '#fff3d0'); }
        else if (v === 'back') { strap('M-18 -95Q6 -68 24 -36'); strap('M18 -95Q-6 -68 -24 -36'); P(c, 'M0 -76L7 -68L0 -60L-7 -68Z', '#c9d0dc', 1.4); }
        else { strap('M14 -93Q37 -72 31 -38'); P(c, 'M26 -43H36V-34H26Z', '#c9d0dc', 1.4); }
      },
      head(c, v) {
        const red = G(c, 0, -174, 0, -138, '#ff6a52', '#a81e1a');
        if (v === 'side') { P(c, 'M-34 -131Q-20 -143 4 -143Q24 -143 33 -138Q20 -135 4 -136Q-16 -137 -34 -131Z', '#8a1a18', 2); P(c, 'M-18 -140Q-19 -165 3 -167Q23 -165 22 -141Q2 -146 -18 -140Z', red, 2.2); P(c, 'M-12 -146Q-10 -170 4 -171Q13 -170 15 -158', null, 2.6, '#ffb09a'); P(c, 'M15 -160L27 -157L24 -142L17 -144Z', '#ffd23f', 1.6); return; }
        P(c, 'M-36 -137Q-20 -146 0 -146Q20 -146 36 -137Q20 -133 0 -135Q-20 -133 -36 -137Z', '#8a1a18', 2); P(c, 'M-20 -141Q-22 -169 0 -170Q22 -169 20 -141Q0 -147 -20 -141Z', red, 2.2);
        P(c, 'M-11 -145Q-12 -160 -6 -167M11 -145Q12 -160 6 -167', null, 1.5, '#7a1614');
        if (v === 'front') { P(c, 'M-10 -164Q0 -168 10 -164L9 -147L0 -141L-9 -147Z', '#ffd23f', 1.7); T(c, '1', 0, -154, 12, '#8a1a18'); } else P(c, 'M0 -169V-146', null, 3, '#ff8f78');
      }
    },
    maid: {
      shirt: ['#565064', '#2b2636', '#14111c'],
      hand(c) { // a feather duster. The feathers look familiar
        P(c, 'M8 44L12 72', null, 5.4); P(c, 'M8 44L12 72', null, 3, '#c98a4a');
        for (const [a, k] of [[-.9, '#9a7449'], [.9, '#9a7449'], [-.5, '#c9a679'], [.5, '#c9a679'], [0, '#e0c398']]) { c.save(); c.translate(12, 70); c.rotate(-a); P(c, 'M0 -2Q-8 10 0 23Q8 10 0 -2Z', k, 1.4); P(c, 'M0 3V17', null, 1, '#634527'); c.restore(); }
        O(c, 12, 70, 4.5, 3, '#ff8ab8', 1.3);
      },
      body(c, v) {
        const frill = (x0, x1, y, drop, r, f) => { const n = Math.round((x1 - x0) / (r * 2)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w, t = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); O(c, x, y + drop * (1 - t * t), w * .58, r * .9, f, 1.3); } };
        if (v === 'side') {
          P(c, 'M-28 -46Q-8 -33 18 -34Q36 -37 43 -47L50 -23Q20 -6 -38 -17Z', '#2b2636', 2); frill(-36, 49, -18, 6, 5, '#fff');
          P(c, 'M16 -35Q34 -37 43 -47L48 -26Q34 -16 18 -15Z', '#fff', 1.7); P(c, 'M-26 -43L-46 -57L-46 -33Z', '#fff', 1.7); P(c, 'M-28 -40L-42 -22L-30 -20Z', '#f0ecf8', 1.5); O(c, -27, -41, 4, 4, '#fff', 1.4);
          P(c, 'M12 -95Q28 -92 36 -79L26 -82L22 -89Z', '#fff', 1.5); O(c, 31, -80, 3.4, 3, '#ff5a9c', 1.2); return;
        }
        P(c, 'M-42 -45Q0 -26 42 -45L53 -19Q0 3 -53 -19Z', '#2b2636', 2); frill(-52, 52, -18, 10, 5, '#fff');
        if (v === 'front') {
          const p = P(c, 'M-25 -37Q0 -29 25 -37L29 -16Q0 -2 -29 -16Z', '#fff', 1.8); inside(c, p, () => P(c, 'M-24 -18Q0 -8 24 -18', null, 1.2, '#c9c2da')); P(c, 'M0 -21Q-7 -29 -7 -23Q-7 -18 0 -14Q7 -18 7 -23Q7 -29 0 -21Z', '#ff8ab8', 1.2); // heart pocket
          mirror(c, () => P(c, 'M0 -92Q12 -98 24 -95Q23 -84 10 -82Q3 -84 0 -92Z', '#fff', 1.6)); P(c, 'M0 -88L-9 -94V-81Z', '#ff5a9c', 1.4); P(c, 'M0 -88L9 -94V-81Z', '#ff5a9c', 1.4); O(c, 0, -88, 2.8, 2.8, '#ff8ab8', 1.2);
        } else {
          P(c, 'M-8 -38L-16 -10L-3 -14Z', '#f0ecf8', 1.6); P(c, 'M8 -38L16 -10L3 -14Z', '#f0ecf8', 1.6); P(c, 'M0 -40Q-26 -60 -27 -40Q-26 -24 0 -38Z', '#fff', 1.8); P(c, 'M0 -40Q26 -60 27 -40Q26 -24 0 -38Z', '#fff', 1.8); O(c, 0, -39, 5, 5, '#fff', 1.6);
        }
      },
      sleeve(c) { for (const x of [-10, -3, 4]) O(c, x, -67 + Math.abs(x + 3) * -.15, 4.4, 3.6, '#fff', 1.2); },
      head(c, v) {
        if (v === 'side') { for (const [x, y] of [[-9, -147], [-3, -151], [4, -152], [11, -151], [17, -147]]) O(c, x, y, 5.2, 6, '#fff', 1.5); P(c, 'M-13 -142Q4 -150 21 -141', null, 5.4); P(c, 'M-13 -142Q4 -150 21 -141', null, 3, '#2b2636'); return; }
        for (let i = -3; i <= 3; i++) O(c, i * 7.2, -149 + i * i * .7, 5.4, 6.6, '#fff', 1.5); P(c, 'M-27 -138Q0 -149 27 -138', null, 5.8); P(c, 'M-27 -138Q0 -149 27 -138', null, 3.2, '#2b2636');
        if (v === 'front') { P(c, 'M0 -144L-9 -150V-138Z', '#ff5a9c', 1.3); P(c, 'M0 -144L9 -150V-138Z', '#ff5a9c', 1.3); O(c, 0, -144, 2.6, 2.6, '#ff8ab8', 1.1); }
      }
    },
    bikini: {
      shirt: ['#c9a679', '#9a7449', '#634527'], bare: true,
      body(c, v) {
        const PINK = '#ff4f8e', dots = (p, x0, y0, x1, y1) => inside(c, p, () => { for (let y = y0, r = 0; y < y1; y += 5.5, r++) for (let x = x0 + (r % 2) * 4; x < x1; x += 8) O(c, x, y, 1.6, 1.6, '#fff', 0); });
        const tie = d => { P(c, d, null, 4); P(c, d, null, 1.9, PINK); }, bow = (x, y) => { P(c, `M${x} ${y}l-8 -5v10Z`, PINK, 1.2); P(c, `M${x} ${y}l8 -5v10Z`, PINK, 1.2); O(c, x, y, 2.2, 2.2, '#ff8ab8', 1.1); };
        dots(P(c, v === 'side' ? 'M-28 -43Q-8 -29 18 -30Q36 -33 43 -44L40 -32Q32 -19 12 -17Q-12 -18 -25 -35Z' : 'M-41 -39Q0 -21 41 -39L37 -29Q20 -15 0 -13Q-20 -15 -37 -29Z', PINK, 1.9), -44, -46, 46, -10);
        if (v === 'front') { tie('M-38 -72Q0 -63 38 -72'); tie('M-17 -84L-9 -96M17 -84L9 -96'); mirror(c, s => dots(P(c, 'M17 -86Q21 -75 29 -67Q17 -63 5 -66Q12 -75 17 -86Z', PINK, 1.8), 2, -86, 32, -60)); bow(0, -66); bow(-38, -35); bow(38, -35); }
        else if (v === 'back') { tie('M-39 -70Q0 -62 39 -70'); bow(0, -66); bow(-38, -35); bow(38, -35); }
        else { tie('M-27 -71Q6 -64 40 -74'); tie('M25 -85L19 -95'); dots(P(c, 'M26 -87Q34 -79 41 -71Q30 -66 16 -67Q23 -76 26 -87Z', PINK, 1.8), 12, -88, 44, -62); }
      },
      head(c, v) {
        const straw = G(c, 0, -170, 0, -132, '#ffe9a8', '#d9a548');
        const weave = (p, x) => inside(c, p, () => { for (let y = -168; y < -128; y += 4) P(c, `M${-x} ${y}Q0 ${y - 6} ${x} ${y}`, null, .8, '#b07f2c'); });
        const tube = d => { P(c, d, null, 7.6); P(c, d, null, 5, '#23c4d8'); };
        if (v === 'side') { tube('M37 -90Q28 -82 14 -92Q4 -102 2 -120L-2 -172'); P(c, 'M-2 -172L-3 -162', null, 5, '#ffd23f'); const b = P(c, 'M-40 -129Q-16 -147 6 -147Q30 -146 46 -134Q24 -137 4 -137Q-18 -137 -40 -129Z', straw, 2); weave(b, 50); const t = P(c, 'M-18 -140Q-16 -166 4 -167Q24 -166 25 -141Q4 -146 -18 -140Z', straw, 2); weave(t, 30); P(c, 'M-18 -147Q4 -153 24 -148L25 -141Q4 -146 -18 -140Z', '#ff4f8e', 1.5); return; }
        if (v === 'front') tube('M2 -89Q20 -82 34 -94Q41 -102 41 -118L42 -174'); else tube('M-39 -108L-42 -174');
        P(c, v === 'front' ? 'M42 -174V-163' : 'M-42 -174V-163', null, 5, '#ffd23f');
        const b = P(c, 'M-53 -133Q-28 -149 0 -149Q28 -149 53 -133Q28 -135 0 -137Q-28 -135 -53 -133Z', straw, 2.1); weave(b, 56); const t = P(c, 'M-23 -141Q-22 -169 0 -170Q22 -169 23 -141Q0 -147 -23 -141Z', straw, 2.1); weave(t, 30);
        P(c, 'M-23 -149Q0 -155 23 -149L23 -141Q0 -147 -23 -141Z', '#ff4f8e', 1.6); if (v === 'front') { for (let i = 0; i < 5; i++) { const a = i * 1.257; O(c, 13 + Math.cos(a) * 4.2, -150 + Math.sin(a) * 4.2, 3.2, 3.2, '#fff', 1); } O(c, 13, -150, 2.4, 2.4, '#ffd23f', 1); }
      }
    }
  };

  const won = () => OUTFITS.filter(k => Save.data.outfits[k.id]), now = () => ART[Save.data.wearing] || null;
  function wear(id) { Save.change(d => { d.wearing = id && d.outfits[id] ? id : null; }); portrait(); }
  function pic(k, size, hide) {
    const cv = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1); cv.width = cv.height = Math.round(size * dpr);
    const c = cv.getContext('2d'), z = size * dpr / 204; c.translate(cv.width / 2, cv.height - 7 * z); c.scale(z, z); drawMascot(c, 'down', 0, 1, false, k && ART[k.id]);
    if (hide) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#33235a'; c.fillRect(0, 0, cv.width, cv.height); }
    return cv;
  }
  function show() {
    const n = won().length, on = Save.data.wearing;
    $('wardrobeCount').textContent = n === OUTFITS.length ? 'You won them all!' : `${n} of ${OUTFITS.length} outfits won. Spin the prize wheel for ${n ? 'more' : 'some'}.`;
    $('wardrobeGrid').replaceChildren(...[null, ...OUTFITS].map(k => {
      const b = document.createElement('button'), has = !k || Save.data.outfits[k.id] === true, name = document.createElement('b'), note = document.createElement('small'), worn = (k ? k.id : null) === on;
      name.textContent = !k ? 'Number 1 birb shirt' : has ? k.name : k.rare ? 'Rare outfit' : 'Not won yet'; note.textContent = !has ? (k.rare ? 'Not won yet' : '') : worn ? 'Wearing' : 'Tap to wear'; b.append(pic(k, 132, !has), name, note); b.disabled = !has; b.className = worn ? 'in' : '';
      if (has) { b.setAttribute('aria-pressed', worn); b.onclick = () => { const at = $('menu').scrollTop; wear(k && k.id); show(); $('menu').scrollTop = at; }; }
      return b;
    }));
    page('wardrobe');
  }
  return { ART, won, now, wear, pic, show };
})();
