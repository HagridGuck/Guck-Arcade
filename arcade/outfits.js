/* Fredriks's outfits, and the Wardrobe page. Names and numbers are in OUTFITS in data.js.
   mascot.js draws him and asks the outfit for its parts. Everything uses his own measurements: feet at 0,0, belt near -35, head from -146 to -88.
   shirt: three colours, light to dark. bare: no shirt, just feathers. body, head: called with 'front', 'back' or 'side' (facing right).
   leg: once for each leg. hand: the thing in his right hand, which is at 10,54. sleeve: extra on the near sleeve from the side. */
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

  const ART = {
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
    const c = cv.getContext('2d'), z = size * dpr / 186; c.translate(cv.width / 2, cv.height - 7 * z); c.scale(z, z); drawMascot(c, 'down', 0, 1, false, k && ART[k.id]);
    if (hide) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#33235a'; c.fillRect(0, 0, cv.width, cv.height); }
    return cv;
  }
  function show() {
    const n = won().length, on = Save.data.wearing;
    $('wardrobeCount').textContent = n === OUTFITS.length ? 'You won them all!' : `${n} of ${OUTFITS.length} outfits won. Spin the prize wheel for ${n ? 'more' : 'some'}.`;
    $('wardrobeGrid').replaceChildren(...[null, ...OUTFITS].map(k => {
      const b = document.createElement('button'), has = !k || Save.data.outfits[k.id] === true, name = document.createElement('b'), note = document.createElement('small'), worn = (k ? k.id : null) === on;
      name.textContent = !k ? 'Number 1 birb shirt' : has ? k.name : 'Not won yet'; note.textContent = !has ? '' : worn ? 'Wearing' : 'Tap to wear'; b.append(pic(k, 132, !has), name, note); b.disabled = !has; b.className = worn ? 'in' : '';
      if (has) { b.setAttribute('aria-pressed', worn); b.onclick = () => { const at = $('menu').scrollTop; wear(k && k.id); show(); $('menu').scrollTop = at; }; }
      return b;
    }));
    page('wardrobe');
  }
  return { ART, won, now, wear, pic, show };
})();
