/* Draws the collectible cards and the pack. Every picture is drawn in code, so it stays sharp at any size.
   Card names, rarity and words live in data.js. Pictures live here, listed by the card's id at the bottom.
   CardArt.canvas(card, scale) gives a finished card. Its size is 240 by 336 units. */
const CardArt = (() => {
  const INK = '#1c120e', FONT = 'ui-rounded,"Arial Rounded MT Bold","Avenir Next",system-ui,sans-serif', W = 240, H = 336;
  let c;
  const rg = (x, y, r, ...k) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r * 1.2); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
  const lg = (x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
  const P = (d, f, w = 2.6, s = INK) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (w) { c.strokeStyle = s; c.lineWidth = w; c.stroke(p); } return p; };
  const O = (x, y, rx, ry, f, w = 2.6, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); } };
  const L = (d, col = INK, w = 2) => P(d, null, w, col);
  const B = (x, y, w, h, r, f, lw = 2.6) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
  const at = (x, y, s, fn, rot = 0, flip = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s); fn(); c.restore(); };
  const both = fn => { fn(1); c.save(); c.scale(-1, 1); fn(-1); c.restore(); };
  const glow = (x, y, r, col, a = .8) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  const inside = (p, fn) => { c.save(); c.clip(p); fn(); c.restore(); };
  const shade = (w, y = 0) => { c.save(); c.translate(0, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, '#000a'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); };
  const tube = (d, col, w) => { L(d, INK, w + 5); L(d, col, w); };

  /* ---------- places. The picture area is 212 by 170, centred on 0,0. The floor is at y 62 ---------- */
  const rays = (a, b, n = 14) => { c.fillStyle = a; c.fillRect(-106, -85, 212, 170); c.fillStyle = b; for (let i = 0; i < n; i++) { const t = i / n * 6.283; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(t) * 190, Math.sin(t) * 190); c.lineTo(Math.cos(t + 3.14 / n) * 190, Math.sin(t + 3.14 / n) * 190); c.fill(); } };
  function living(dark) {
    c.fillStyle = lg(0, -85, 0, 48, dark ? '#1d1533' : '#43336b', dark ? '#33224c' : '#7a5b88'); c.fillRect(-106, -85, 212, 133);
    c.fillStyle = '#ffffff0b'; for (let x = -100; x < 106; x += 26) c.fillRect(x, -85, 12, 133);
    c.fillStyle = lg(0, 48, 0, 85, '#a8693a', '#5e3520'); c.fillRect(-106, 46, 212, 40); c.fillStyle = '#d99a5a'; c.fillRect(-106, 46, 212, 3);
    L('M-106 66H106M-60 49V66M10 49V66M80 49V66M-90 66V85M-24 66V85M46 66V85', '#4a2816', 1.6);
  }
  function kitchen(dark) {
    c.fillStyle = lg(0, -85, 0, 48, dark ? '#122c36' : '#3c6a74', dark ? '#1f4650' : '#8fb8b0'); c.fillRect(-106, -85, 212, 133);
    let d = ''; for (let x = -106; x < 107; x += 26) d += `M${x} -85V48`; for (let y = -85; y < 48; y += 22) d += `M-106 ${y}H106`; L(d, '#0002', 1.4);
    for (let r = 0; r < 3; r++) for (let i = -7; i < 8; i++) { c.fillStyle = (i + r) & 1 ? '#e7dcc4' : '#4c5f66'; const y0 = 46 + r * 13, k0 = 1 + r * .22, k1 = 1.22 + r * .22; c.beginPath(); c.moveTo(i * 20 * k0, y0); c.lineTo((i + 1) * 20 * k0, y0); c.lineTo((i + 1) * 20 * k1, y0 + 13); c.lineTo(i * 20 * k1, y0 + 13); c.fill(); }
    c.fillStyle = '#fff5'; c.fillRect(-106, 45, 212, 2);
  }

  /* ---------- bugs. Feet at 0,0 ---------- */
  function cricket(big) {
    const A = ['#e0a55c', '#a5662c', '#5d3414'];
    shade(80);
    L('M-52 -52Q-78 -92 -98 -84M-46 -54Q-60 -100 -78 -108', INK, 3.4);
    tube('M-22 -18L-30 -8L-40 -1M2 -16L-2 -7L-12 0M24 -16L26 -7L18 0', A[1], 4);
    P('M-20 -46Q20 -64 62 -44Q88 -32 92 -16Q66 -8 24 -12Q-16 -10 -26 -24Z', rg(20, -36, 60, ...A));
    L('M20 -52Q14 -30 20 -12M40 -50Q36 -30 40 -12M60 -44Q58 -28 60 -12M78 -34Q76 -22 78 -13', '#5d3414', 2);
    P('M-14 -50Q30 -72 76 -46Q52 -34 10 -36Z', lg(0, -60, 0, -36, '#7fbf4a', '#35702a')); L('M-6 -48Q34 -56 68 -46M4 -42Q34 -46 56 -42', '#235019', 1.8);
    P('M34 -30Q44 -84 60 -88Q74 -86 66 -66L52 -28Q42 -20 34 -30Z', rg(54, -56, 34, ...A)); tube('M62 -82L88 -34L84 -2L98 0', A[1], 5); L('M72 -64l7 -3M77 -52l7 -3M82 -42l7 -2', INK, 2.4);
    if (big) P('M-24 -56Q-6 -72 16 -58Q12 -38 -14 -36Z', rg(-6, -52, 24, '#c98b47', '#8a5020', '#4b290f'));
    O(-42, -40, 23, 21, rg(-42, -40, 23, ...A)); O(-50, -46, 11, 12, rg(-50, -46, 12, '#ff8a70', '#d6281c', '#6d0d0d')); O(-54, -51, 3.2, 3.6, '#fff', 0);
    L(big ? 'M-62 -62L-38 -56' : 'M-60 -60L-42 -60', INK, big ? 5 : 3);
    L('M-60 -28Q-50 -20 -38 -26', INK, 3); P('M-56 -26l2 7l5 -5ZM-46 -23l2 6l4 -6Z', '#fff', 1.4);
  }
  function spider(k = ['#8a5bb0', '#4d2c74', '#241038'], mark) {
    both(() => { tube('M20 -44Q46 -86 60 -74L84 -20M24 -38Q58 -64 70 -44L78 -2M22 -30Q48 -38 54 -22L52 2', k[1], 5.5); tube('M16 -28Q32 -26 34 -12L24 4', k[1], 5.5); });
    O(0, -58, 38, 34, rg(0, -58, 38, ...k)); if (mark) mark(); else L('M-20 -74L0 -62L20 -74M-24 -60L0 -48L24 -60', '#c79be8', 3);
    O(0, -28, 25, 21, rg(0, -28, 25, ...k));
    for (const [x, y, r] of [[-9, -32, 7], [9, -32, 7], [-19, -38, 3.6], [19, -38, 3.6], [-6, -43, 2.8], [6, -43, 2.8]]) { O(x, y, r, r, rg(x, y, r, '#ffd0c0', '#e8301e', '#7a0c0c'), 1.8); O(x - r * .3, y - r * .35, r * .28, r * .28, '#fff', 0); }
    P('M-11 -15Q-14 -4 -6 2Q-2 -6 -4 -14ZM11 -15Q14 -4 6 2Q2 -6 4 -14Z', '#f3e6cf', 2);
  }
  function fly(k = ['#8fa8c4', '#40546e', '#18222f']) {
    const wing = (r, d) => { c.save(); c.rotate(r); P(d, lg(0, -80, 0, 0, '#dff6ffcc', '#8fc8e6aa'), 2.2); L('M0 -6Q4 -40 0 -70M2 -20L16 -48M0 -24L-12 -50', '#4f8fb0', 1.4); c.restore(); };
    both(() => { c.save(); c.translate(12, -8); wing(1, 'M0 0Q-26 -40 0 -86Q28 -48 0 0Z'); c.restore(); tube('M12 14Q30 20 28 36M8 20Q18 30 12 44', k[1], 3.6); });
    P('M-18 -2Q-24 34 0 46Q24 34 18 -2Z', rg(0, 18, 28, ...k)); L('M-18 14Q0 22 18 14M-16 26Q0 34 16 26', '#0c131b', 2.4);
    O(0, -6, 22, 18, rg(0, -6, 22, ...k)); both(() => { O(14, -24, 16, 17, rg(14, -24, 17, '#ff9a80', '#d6281c', '#650b0b')); L('M6 -34l16 14M4 -26l14 12M14 -38l12 12', '#7d1010', 1.2); O(9, -31, 3.6, 4.4, '#ffffffcc', 0); });
    P('M-5 -12L0 8L5 -12Z', '#2a3442', 2);
  }

  /* ---------- things ---------- */
  function flame(s = 1) { at(0, 0, s, () => { glow(0, -20, 70, '#ff7b25', .55); P('M-26 6Q-38 -22 -20 -44Q-16 -28 -8 -32Q-10 -62 8 -78Q6 -56 20 -44Q24 -52 22 -60Q42 -30 26 6Z', lg(0, -76, 0, 6, '#c8202c', '#ff6a1e', '#ffb52e'), 2.6); P('M-13 6Q-20 -14 -8 -26Q-4 -16 0 -18Q0 -36 8 -44Q8 -28 15 -20Q22 -8 13 6Z', lg(0, -42, 0, 6, '#ff9a2a', '#fff0a0'), 0); }); }
  function maul() { // standing on its handle, head at the top
    P('M-6 0L-5 -88L5 -88L6 0Z', lg(-6, 0, 6, 0, '#a8703c', '#5c3418')); L('M-6 -14L6 -20M-6 -24L6 -30M-6 -34L6 -40', '#e0b078', 2.4);
    at(0, -112, .9, () => flame(1));
    B(-34, -122, 68, 38, 4, lg(0, -122, 0, -84, '#f2f5fb', '#a7b0c4', '#6d7690')); B(-46, -128, 16, 50, 4, lg(-46, 0, -30, 0, '#ffe07a', '#e09a18')); B(30, -128, 16, 50, 4, lg(30, 0, 46, 0, '#ffe07a', '#c77f10'));
    P('M-10 -112H10L4 -103L10 -94H-10L-4 -103Z', '#ff8a2a', 1.8); glow(0, -103, 24, '#ff9a3a', .6);
  }
  function qbox(s) { at(0, 0, s, () => { P('M-46 -86L-34 -98H58L46 -86Z', '#fff0a0'); P('M46 -86L58 -98V-8L46 6Z', '#a8630c'); B(-46, -86, 92, 92, 5, lg(0, -86, 0, 6, '#ffe26a', '#f2a41c', '#c87810'), 3); for (const [x, y] of [[-37, -77], [37, -77], [-37, -3], [37, -3]]) O(x, y, 4, 4, '#7a4408', 1.6); c.font = `900 74px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 9; c.strokeStyle = '#6a3806'; c.strokeText('?', 0, -37); c.fillStyle = '#fff'; c.fillText('?', 0, -37); }); }
  const cookieShape = () => { O(0, 0, 40, 36, rg(0, 0, 40, '#f2c98a', '#cc8b48', '#8a5222'), 3); for (const [x, y, r] of [[-20, -12, 6], [8, -20, 5], [22, 2, 6], [-8, 14, 6], [-26, 10, 4], [12, 20, 5]]) O(x, y, r, r * .9, rg(x, y, r, '#8a5a3a', '#4a2614', '#26110a'), 1.6); };

  /* ---------- heroes. Feet at 0,0 and about 150 tall ---------- */
  const SK = ['#f8cfa4', '#e2a372', '#a96a42'];
  function eyes(x, y, col, gap = 11, mood = 0) { for (const s of [-1, 1]) { O(x + gap * s, y, 5.4, 6.2, '#fff', 2); O(x + gap * s + 1, y + .6, 2.8, 3.4, col, 0); O(x + gap * s - .4, y - 1.4, 1.1, 1.2, '#fff', 0); if (mood) L(`M${x + gap * s - 7 * s} ${y - 6 + mood}L${x + gap * s + 7 * s} ${y - 9 - mood}`, INK, 3.4); } }
  function james() {
    shade(62);
    at(52, -30, .95, maul, .32);
    both(() => { P('M8 -34H32L30 -10H10Z', lg(0, -34, 0, -10, SK[1], SK[2])); P('M6 -4Q6 -14 20 -14Q36 -12 36 0H6Z', '#eef1f8'); });
    P('M-38 -56H38L42 -26Q22 -20 4 -26L0 -34L-4 -26Q-22 -20 -42 -26Z', lg(0, -56, 0, -22, '#3a3a48', '#15151d'));
    P('M-32 -98Q-62 -90 -60 -62Q-58 -50 -50 -50Q-42 -54 -44 -66L-30 -80Z', rg(-46, -74, 24, ...SK)); O(-51, -50, 9, 9, rg(-51, -50, 9, ...SK));
    const b = P('M-36 -102Q-54 -72 -42 -52Q-22 -36 0 -36Q22 -36 42 -52Q54 -72 36 -102Q0 -114 -36 -102Z', rg(0, -74, 48, ...SK), 3);
    inside(b, () => { L('M-30 -84Q-16 -74 -3 -84M30 -84Q16 -74 3 -84', '#a96a42', 2.4); O(-17, -88, 2.6, 2, '#b06a52', 0); O(17, -88, 2.6, 2, '#b06a52', 0); O(0, -58, 3.4, 4, '#7a4527', 1); L('M-24 -48Q0 -40 24 -48M-10 -70l2 5M8 -72l-1 5M0 -78v4', '#a96a42', 1.8); });
    P('M32 -98Q60 -92 64 -70Q64 -58 54 -56L40 -60Q46 -72 34 -80Z', rg(50, -76, 24, ...SK)); O(54, -58, 10, 9, rg(54, -58, 10, ...SK));
    const G = ['#f2f4fa', '#b3b7c6', '#6f7386'], curl = (x, y, r) => { O(x, y, r, r, rg(x, y, r, ...G), 2.4); L(`M${x - r * .4} ${y + r * .1}Q${x} ${y - r * .6} ${x + r * .4} ${y}`, '#7d8194', 1.4); };
    curl(-26, -122, 11); curl(26, -122, 11); O(0, -120, 25, 25, rg(0, -120, 26, ...SK)); eyes(0, -124, '#3a2a1c', 10, 2);
    P('M-24 -116Q-27 -88 0 -84Q27 -88 24 -116Q14 -106 0 -109Q-14 -106 -24 -116Z', rg(0, -102, 26, ...G)); L('M-9 -101Q0 -96 9 -101M-14 -94Q-10 -90 -6 -90M14 -94Q10 -90 6 -90', '#5e6274', 2); O(0, -113, 6, 5, SK[1], 2);
    for (const [x, y, r] of [[-24, -136, 11], [24, -136, 11], [-13, -146, 12], [13, -146, 12], [0, -151, 12]]) curl(x, y, r);
    P('M-15 -157L-18 -174L-8 -166L0 -178L8 -166L18 -174L15 -157Q0 -152 -15 -157Z', lg(0, -178, 0, -154, '#fff0a0', '#e09a18')); O(0, -162, 3, 3, '#d6281c', 1.4);
  }
  function jared() {
    shade(52); const K = ['#565080', '#2b2748', '#121022'];
    both(() => { P('M4 -26H20L18 -8H6Z', '#1b1828'); P('M3 -2Q3 -11 14 -11Q26 -10 26 0H3Z', '#2a2233'); });
    P('M-46 -96Q-66 -50 -52 -10L-40 -18L-30 -6L-16 -16L0 -8L16 -16L30 -6L40 -18L50 -10Q58 -52 38 -92Z', lg(-50, -96, 50, -10, ...K), 3);
    P('M-40 -88Q-58 -118 -28 -122Q0 -126 14 -104L6 -74Z', rg(-24, -100, 34, ...K)); // the hunch
    P('M-14 -78H22L26 -20Q6 -12 -14 -20Z', lg(0, -78, 0, -18, '#383256', '#18152a'), 2.2); B(-16, -46, 44, 8, 2, '#7a5230', 2); B(0, -48, 12, 12, 2, '#ffc53a', 2);
    P('M-26 -72Q-46 -58 -34 -42Q-20 -36 -8 -42L-10 -54L-22 -56Z', rg(-28, -56, 20, ...K)); O(-8, -47, 7, 6, rg(-8, -47, 7, '#f1d9c6', '#c9a48c', '#8a6654'), 2);
    P('M28 -74Q52 -70 56 -86Q58 -94 50 -96L36 -92Z', rg(44, -82, 18, ...K)); O(54, -96, 7.5, 7, rg(54, -96, 8, '#f1d9c6', '#c9a48c', '#8a6654'), 2);
    at(56, -101, 1, () => { P('M-3 0L-5 -26H5L3 0Z', '#f4ecd8', 2); P('M-5 -26H5L4 -32H-4Z', '#ff7b25', 2); glow(0, -30, 20, '#ff8a3a', .9); L('M0 -36Q-10 -48 0 -58Q10 -68 0 -80', '#d9e4ee99', 4); }, .35);
    P('M-20 -76Q-34 -110 -6 -134Q8 -142 22 -128Q42 -104 28 -74Q4 -62 -20 -76Z', rg(4, -104, 38, ...K), 3); O(6, -100, 20, 23, '#0b0914', 2); O(7, -98, 15, 18, rg(7, -98, 18, '#e8d6cb', '#b99c8c', '#6f564c'), 0);
    for (const s of [-1, 1]) { O(7 + 7 * s, -101, 4.6, 4, '#ffd9d0', 1.4); O(8 + 7 * s, -100.6, 2, 2.2, '#c22', 0); L(`M${7 + 2 * s} -103L${7 + 13 * s} -105`, INK, 3); L(`M${7 + 4 * s} -94Q${7 + 8 * s} -92 ${7 + 11 * s} -95`, '#7d5a52', 1.6); } L('M0 -87Q8 -84 15 -89', INK, 2.2);
  }
  const HAIR = ['#a56a3c', '#6d3d1c', '#38200f'];
  function cedes() { // riding her tuxedo cat
    shade(76); const K = ['#6a6a80', '#30303e', '#121219'];
    tube('M-52 -46Q-84 -50 -78 -84Q-76 -98 -84 -106', K[1], 12); O(-84, -108, 9, 9, '#f2f4fa');
    for (const x of [-44, -24, 26, 44]) { P(`M${x - 9} -40H${x + 9}L${x + 8} -8H${x - 8}Z`, lg(0, -40, 0, -6, K[1], K[2])); P(`M${x - 10} 0Q${x - 11} -13 ${x + 1} -13Q${x + 13} -12 ${x + 12} 0Z`, '#f2f4fa'); }
    P('M-58 -56Q-60 -78 -30 -74H30Q58 -78 58 -50Q58 -28 34 -26H-40Q-58 -30 -58 -56Z', rg(0, -52, 60, ...K), 3); P('M20 -28Q24 -52 46 -52Q56 -44 54 -32Q40 -24 20 -28Z', '#f2f4fa', 0);
    P('M-26 -146Q-44 -110 -34 -72Q-22 -66 -14 -78L-6 -122Z', rg(-24, -108, 40, ...HAIR));
    P('M-18 -104Q-24 -78 -18 -66H16Q20 -84 10 -104Z', rg(-2, -88, 26, '#6fd08c', '#2f8a52', '#175030')); B(-19, -74, 36, 8, 2, '#7a4a26', 2); B(-4, -76, 11, 12, 2, '#ffc53a', 2);
    P('M-14 -68Q14 -74 20 -60L16 -36Q8 -30 0 -36L2 -52L-12 -52Z', rg(4, -54, 24, '#b57a48', '#7a4a26', '#43260f')); P('M-2 -36H18Q24 -26 14 -24H-2Z', '#43260f');
    P('M4 -100Q26 -92 36 -72L28 -64Q14 -76 0 -84Z', rg(18, -82, 20, '#6fd08c', '#2f8a52', '#175030')); O(33, -67, 6.5, 6, rg(33, -67, 7, ...SK), 2);
    O(2, -122, 22, 23, rg(2, -122, 23, ...SK)); eyes(6, -122, '#4a2a14', 9); L('M2 -110Q8 -104 14 -110', INK, 2.4); O(-6, -113, 4, 2.4, '#f08a7a88', 0); O(18, -113, 4, 2.4, '#f08a7a88', 0);
    P('M-22 -112Q-30 -148 2 -150Q30 -148 26 -118Q20 -134 6 -136Q-14 -134 -16 -112Z', rg(0, -136, 28, ...HAIR)); L('M-10 -144Q-18 -134 -19 -122M4 -147Q16 -144 22 -132', '#c98a58', 1.8);
    at(56, -72, 1, () => { P('M-20 -14L-22 -38L-6 -24ZM20 -14L22 -38L6 -24Z', K[1]); P('M-17 -20L-18 -31L-10 -24ZM17 -20L18 -31L10 -24Z', '#f09ab0', 0); O(0, -6, 25, 21, rg(0, -6, 25, ...K), 3); P('M0 -14Q-4 -4 -16 0Q-14 14 0 14Q14 14 16 0Q4 -4 0 -14Z', '#f7f8fc', 0); both(() => { O(10, -9, 6.4, 6.8, rg(10, -9, 7, '#e6ff8a', '#7fdc3a', '#3c8a18'), 2); O(10, -9, 1.8, 5, INK, 0); L('M8 4L28 1M8 7L27 9', '#fffc', 1.4); L('M4 -17L17 -18', INK, 3); }); P('M-4 0H4L0 5Z', '#f06a90', 1.4); L('M0 5Q-4 10 -8 7M0 5Q4 10 8 7', INK, 1.8); });
    L('M36 -53Q54 -44 74 -52', '#c22a36', 6); O(56, -44, 6, 6, '#ffc53a', 2);
  }
  function coco() {
    shade(56); const J = ['#b4c4ff', '#7188e0', '#3f4f9c'];
    P('M-30 -128Q-52 -90 -44 -44Q-28 -34 -18 -46L18 -46Q30 -34 42 -46Q48 -92 28 -128Z', rg(0, -92, 50, ...HAIR));
    both(() => { P('M5 -34H25L24 -8H7Z', lg(0, -34, 0, -8, J[1], J[2])); P('M3 0Q2 -13 16 -13Q32 -12 31 0Z', rg(16, -7, 14, '#ffc2dc', '#ee7fb0', '#a84a78')); O(16, -10, 4, 3, '#fff', 0); });
    P('M-26 -96Q-60 -86 -52 -56L-38 -54L-30 -70Z', rg(-42, -76, 22, ...J)); O(-45, -51, 7.5, 7, rg(-45, -51, 8, ...SK), 2);
    const b = P('M-28 -98Q-38 -60 -36 -28Q0 -20 36 -28Q38 -60 28 -98Q0 -106 -28 -98Z', rg(0, -64, 48, ...J), 3);
    inside(b, () => { for (const [x, y] of [[-22, -78], [18, -84], [-8, -60], [24, -56], [-26, -44], [6, -40], [28, -34], [-4, -90]]) P(`M${x} ${y - 5}L${x + 1.6} ${y - 1.4}L${x + 5} ${y - 1}L${x + 2.4} ${y + 1.4}L${x + 3} ${y + 5}L${x} ${y + 3}L${x - 3} ${y + 5}L${x - 2.4} ${y + 1.4}L${x - 5} ${y - 1}L${x - 1.6} ${y - 1.4}Z`, '#ffe06a', 0); L('M0 -92V-24', '#3f4f9c', 1.8); O(0, -72, 2.4, 2.4, '#fff', 1); O(0, -54, 2.4, 2.4, '#fff', 1); });
    P('M-14 -99L0 -90L14 -99L8 -104H-8Z', '#e6ecff', 2);
    P('M26 -96Q56 -98 60 -114L50 -122L38 -108L24 -104Z', rg(44, -106, 20, ...J)); O(56, -121, 7.5, 7, rg(56, -121, 8, ...SK), 2);
    at(58, -124, 1, () => { P('M-3 4L-2 -22H2L3 4Z', '#a8703c', 2); O(0, -32, 9, 12, rg(0, -32, 12, '#fff', '#b7bfd0', '#6d7690')); glow(0, -34, 34, '#b57aff', .9); for (const [x, y] of [[-20, -44], [18, -52], [22, -26], [-4, -62]]) P(`M${x} ${y - 6}L${x + 2} ${y - 2}L${x + 6} ${y}L${x + 2} ${y + 2}L${x} ${y + 6}L${x - 2} ${y + 2}L${x - 6} ${y}L${x - 2} ${y - 2}Z`, '#ffe9ff', 0); }, .2);
    O(0, -160, 15, 14, rg(0, -160, 15, ...HAIR)); O(0, -120, 26, 26, rg(0, -120, 27, ...SK)); eyes(0, -118, '#4a2a14', 10); L('M-8 -105Q0 -97 8 -105', INK, 2.6); O(-17, -108, 5, 3, '#f08a7aaa', 0); O(17, -108, 5, 3, '#f08a7aaa', 0);
    P('M-27 -112Q-36 -150 0 -152Q36 -150 27 -112Q24 -132 6 -138Q-14 -132 -27 -112Z', rg(0, -140, 32, ...HAIR)); L('M-8 -148Q-22 -140 -25 -126M8 -148Q22 -142 25 -128', '#c98a58', 1.8); B(-11, -152, 22, 6, 3, '#f59ac0', 1.8);
  }
  const crown = (x, y, s) => at(x, y, s, () => { P('M-20 0L-24 -24L-10 -12L0 -30L10 -12L24 -24L20 0Q0 6 -20 0Z', lg(0, -28, 0, 4, '#fff0a0', '#e09a18')); O(0, -5, 3.6, 3.6, '#d6281c', 1.6); });

  /* ---------- one picture per card id ---------- */
  const ART = {
    cricket: () => { living(); at(8, 60, .92, () => cricket()); },
    spider: () => { living(); P('M52 -85V-60', null, 3); P('M26 -30Q52 -84 78 -30Z', lg(0, -70, 0, -30, '#ffe9a8', '#e5a53c')); glow(52, -20, 80, '#ffcf6a', .5); at(-8, 62, 1.12, () => spider()); },
    fly: () => { kitchen(); L('M-96 40Q-70 -10 -44 24T-14 0', '#fff8', 2.4); at(12, 4, 1.25, () => fly(), .12); },
    couch: () => { living(); shade(96, 66); P('M-84 16Q-86 -34 -66 -38H66Q86 -34 84 16Z', lg(0, -38, 0, 16, '#d64a62', '#8c1f3a'), 3); L('M0 -34V10', '#6d1329', 2.4); for (const x of [-52, -26, 26, 52]) O(x, -16, 3, 3, '#6d1329', 0); P('M-70 8H-2V32H-70ZM2 8H70V32H2Z', lg(0, 8, 0, 32, '#e6627a', '#a82a48')); P('M-94 2Q-94 -14 -80 -14Q-66 -14 -66 2V52H-94ZM94 2Q94 -14 80 -14Q66 -14 66 2V52H94Z', lg(0, -14, 0, 52, '#d64a62', '#7a1830'), 3); P('M-68 32H68V52H-68Z', '#7a1830'); P('M-86 52h12v10h-10ZM86 52h-12v10h10Z', '#3a2010', 2); at(-34, 4, 1, () => B(-20, -20, 36, 26, 5, '#ffc53a'), -.2); both(() => { O(16, 21, 4.4, 4.4, '#fff06a', 0); }); L('M30 -28L48 -4M38 -30L54 -10', '#4d0c1d', 2.6); at(60, -34, .34, () => cricket()); },
    fridge: () => { kitchen(); shade(60, 66); B(-44, -76, 88, 142, 9, lg(-44, 0, 44, 0, '#f7fafc', '#c3d0d8', '#8b9ba6'), 3); L('M-44 -26H44', INK, 3); B(26, -64, 7, 28, 3, '#6d7c88', 2); B(26, -14, 7, 44, 3, '#6d7c88', 2); B(-32, -62, 16, 14, 2, '#d6432f', 1.6); B(-10, -52, 14, 12, 2, '#ffc53a', 1.6); at(-16, 6, 1, () => { B(-14, -17, 28, 34, 1, '#fffdf2', 1.6); L('M-8 -8H8M-8 -1H8M-8 6H3', '#7a8a96', 1.8); }, -.08); P('M-44 48Q-60 54 -70 66H-20Q-30 54 -40 58Z', '#79c94acc', 2); L('M-40 58V40M-34 62V50', '#79c94a', 3.4); both(() => 0); glow(0, -26, 70, '#b8f0ff', .35); L('M52 -60l12 -6M54 -44h14M52 -28l12 6M-52 -60l-12 -6M-54 -44h-14M-52 -28l-12 6', '#eaffff', 2.6); },
    pipe: () => { kitchen(true); const K = ['#ffc08a', '#d8763c', '#7a3614']; L('M-70 -90V-20Q-70 4 -46 4H20Q44 4 44 28V38', INK, 37); L('M-70 -90V-20Q-70 4 -46 4H20Q44 4 44 28V38', K[1], 31); L('M-77 -90V-18Q-77 -5 -62 -4H18Q36 -3 37 12', K[0], 5); for (const [x, y, w, h] of [[-93, -58, 46, 14], [-14, -19, 14, 46], [21, 34, 46, 14]]) B(x, y, w, h, 3, lg(x, y, x + w, y + h, ...K)); P('M28 48Q30 66 24 85H66Q58 66 60 48Z', lg(0, 48, 0, 85, '#b8f060', '#5fa82a'), 2.4); P('M-30 85Q-20 68 10 72Q40 64 74 74Q98 76 100 85Z', '#79c94a', 2.4); for (const [x, y, r] of [[4, 56, 5], [84, 58, 6], [72, 46, 3], [-12, 66, 3]]) O(x, y, r, r * 1.2, '#a8e860', 1.8); glow(44, 66, 60, '#9aff4a', .4); O(38, 60, 3, 3, INK, 0); O(50, 60, 3, 3, INK, 0); L('M40 69Q44 73 49 69', INK, 2.2); },
    box: () => { rays('#4b2d86', '#6a45b0'); glow(0, 0, 110, '#ffc83a', .55); at(-4, 44, 1, () => qbox(1), -.08); for (const [x, y, r] of [[-80, -40, .2], [76, -52, -.3], [82, 20, .3], [-78, 36, -.2]]) at(x, y, 1, () => { O(0, 0, 11, 13, rg(0, 0, 13, '#fff6b0', '#ffc53a', '#c9820e')); O(0, 0, 6, 8, null, 1.6); }, r); },
    cookie: () => { kitchen(); shade(70, 60); P('M-60 58Q-58 40 -40 40H40Q58 40 60 58Q0 72 -60 58Z', lg(0, 40, 0, 64, '#59617a', '#262b3b'), 3); O(0, 50, 5, 4, '#ff3b2a', 1.8); glow(0, 50, 26, '#ff3b2a', .9); at(0, 6, 1.18, cookieShape, -.1); L('M26 -30Q38 -52 54 -50', '#e7dcc4', 4); P('M54 -62L58 -53L68 -54L61 -47L66 -38L56 -42L49 -35L49 -45L40 -49L50 -52Z', '#ffd23f', 2); glow(55, -49, 30, '#ff9a2a', .9); O(-14, 2, 4, 5, INK, 0); O(12, 0, 4, 5, INK, 0); L('M-22 -8L-8 -4M20 -10L6 -6', INK, 3.4); L('M-9 17Q0 11 9 16', INK, 3); },
    jumbo: () => { living(true); glow(0, 10, 110, '#ff8a3a', .35); at(10, 66, 1.12, () => cricket(true)); L('M-98 70L-86 62L-92 78M92 74L80 64L96 62', '#d99a5a', 2.6); },
    dropper: () => { living(true); L('M0 -85V-22', '#f0f4ffcc', 2.6); L('M-106 -85Q-60 -60 0 -85Q60 -60 106 -85M-106 -58Q-70 -60 -50 -85M106 -58Q70 -60 50 -85M-80 -85L-92 -52M80 -85L92 -52', '#f0f4ff55', 1.8); glow(0, 14, 90, '#8a5bff', .35); at(0, -28, 1, () => spider(['#7fd0c0', '#2a7a74', '#0e3636']), 3.1416); },
    widow: () => { living(true); L('M-106 -85L0 -10L106 -85M-106 -20L0 -10L106 -20M0 -85V-10M-60 -85L0 -10L60 -85', '#fff3', 1.6); L('M-60 -52Q0 -20 60 -52M-34 -34Q0 -14 34 -34', '#fff3', 1.6); glow(0, 20, 110, '#ff2f5a', .4); at(0, 64, 1.2, () => { spider(['#5a4a66', '#221a2c', '#08060c'], () => P('M-14 -78H14L4 -64L14 -50H-14L-4 -64Z', '#ff2f3f', 2)); crown(0, -88, .8); }); },
    buzz: () => { kitchen(true); glow(0, 0, 110, '#ffcf3a', .4); at(0, 14, 1.35, () => { P('M-20 -6Q-46 24 -38 54L-18 44L0 54L18 44L38 54Q46 24 20 -6Z', lg(0, 0, 0, 54, '#c82a4a', '#5c0f28')); fly(['#c6e07a', '#5f8a2a', '#253a10']); O(14, -24, 18, 19, null, 5); L('M14 -24', INK); c.beginPath(); c.arc(14, -24, 18, 0, 7); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.stroke(); L('M28 -12Q36 6 28 20', '#ffd23f', 1.8); P('M-13 -7Q-6 -12 0 -7Q6 -12 13 -7Q20 -8 22 -14Q16 0 0 -2Q-16 0 -22 -14Q-20 -8 -13 -7Z', '#3a2416', 1.6); crown(0, -38, .78); }); },
    maul: () => { rays('#3a1320', '#5c1d28'); glow(0, -10, 120, '#ff6a1e', .6); at(-40, 78, 1.16, maul, .5); for (const [x, y] of [[-70, -50], [-84, 6], [84, 30], [70, 60], [-20, -66]]) O(x, y, 2.6, 3.4, '#ffc53a', 0); },
    pie: () => { kitchen(); glow(0, 0, 110, '#ff5a3a', .4); at(0, 18, 1.1, () => { P('M-62 0H62L50 34Q0 44 -50 34Z', lg(0, 0, 0, 38, '#d6dde8', '#7c869a'), 3); L('M-44 4L-38 34M-22 4L-19 38M0 4V40M22 4L19 38M44 4L38 34', '#59617a', 2); O(0, -2, 66, 22, rg(0, -2, 66, '#f6c97e', '#d08f42', '#8a5222'), 3); O(0, -5, 52, 15, '#a3142a', 2); inside(new Path2D('M-52 -5A52 15 0 1 0 52 -5A52 15 0 1 0 -52 -5Z'), () => { for (let i = -3; i < 5; i++) { L(`M${i * 20 - 30} -24L${i * 20 + 10} 14`, INK, 10); L(`M${i * 20 - 30} -24L${i * 20 + 10} 14`, '#eab765', 6); } }); O(0, -28, 25, 24, rg(0, -28, 25, '#ff8a90', '#d1182f', '#5c0716'), 3); O(-9, -38, 6, 4.4, '#ffffffbb', 0, -.6); O(-7, -26, 3, 4, INK, 0); O(8, -26, 3, 4, INK, 0); L('M-13 -34L-4 -30M14 -34L5 -30', INK, 3); L('M-6 -16Q1 -21 8 -16', INK, 2.6); L('M2 -52Q6 -70 24 -70', '#5a8a2a', 4.4); P('M24 -84L29 -74L40 -76L32 -67L38 -57L27 -61L20 -52L19 -64L9 -68L19 -73Z', '#ffd23f', 2); glow(24, -68, 32, '#ff9a2a', .9); }); },
    james: () => { rays('#5a1a14', '#7e2a18'); glow(0, 10, 120, '#ff8a2a', .5); at(-12, 82, .88, james); },
    jared: () => { rays('#1c1a38', '#2c2856'); glow(20, 0, 110, '#7a5aff', .45); at(-6, 80, 1.1, jared); },
    cedes: () => { rays('#143a2c', '#1f5a40'); glow(0, 0, 110, '#6affa0', .35); at(2, 80, 1.02, cedes); },
    coco: () => { rays('#3a1c5c', '#57308a'); glow(20, -10, 110, '#d07aff', .45); at(-6, 82, .92, coco); },
    fredriks: () => { rays('#8a5a10', '#d39a22', 18); glow(0, -10, 130, '#fff0a0', .7); at(0, 80, 1, () => { shade(60); const keep = c; drawMascot(keep, 'down', 0, 1); }); for (const [x, y, s] of [[-82, -54, 1], [80, -60, 1.3], [88, 10, .8], [-88, 20, 1.2], [-60, -76, .7]]) at(x, y, s, () => P('M0 -10L2.6 -2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6 -2.6Z', '#fffbe0', 0)); },
    crew: () => { rays('#7a1c5a', '#b0327a', 18); glow(0, 0, 130, '#ffd23f', .55); at(-74, 70, .72, jared); at(-22, 74, .74, james); at(78, 70, .72, coco); at(28, 84, .56, cedes); }
  };

  /* ---------- the card around the picture ---------- */
  const rarity = k => RARITY[k.rarity];
  function wrap(text, max) { const out = ['']; for (const w of text.split(' ')) { const t = out[out.length - 1]; if (t && c.measureText(t + ' ' + w).width > max) out.push(w); else out[out.length - 1] = t ? t + ' ' + w : w; } return out; }
  function face(k) {
    const r = rarity(k), set = SETS.find(s => s.id === k.set), all = CARDS.filter(x => x.set === k.set);
    B(2, 2, W - 4, H - 4, 18, lg(0, 0, W, H, ...r.edge), 3); B(9, 9, W - 18, H - 18, 12, lg(0, 0, 0, H, '#2a1c44', '#150d26'), 2);
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#fff6e6'; c.font = `900 19px ${FONT}`; c.fillText(k.name, W / 2, 28, 206);
    c.save(); c.beginPath(); c.roundRect(14, 46, 212, 170, 8); c.clip(); c.translate(120, 131); c.lineCap = c.lineJoin = 'round'; ART[k.id](); c.restore();
    c.beginPath(); c.roundRect(14, 46, 212, 170, 8); c.strokeStyle = r.color; c.lineWidth = 2.5; c.stroke();
    B(70, 206, 100, 21, 10.5, r.color, 2); c.fillStyle = r.ink; c.font = `900 12px ${FONT}`; c.fillText(r.name.toUpperCase(), W / 2, 217);
    c.fillStyle = '#e6dbf6'; c.font = `600 14px ${FONT}`; const lines = wrap(k.text, 196); lines.forEach((t, i) => c.fillText(t, W / 2, 265 + (i - (lines.length - 1) / 2) * 18));
    c.fillStyle = '#a897c8'; c.font = `700 10.5px ${FONT}`; c.fillText(`${set.name} · ${all.indexOf(k) + 1}/${all.length}`, W / 2, 312, 200);
  }
  function back() {
    B(2, 2, W - 4, H - 4, 18, lg(0, 0, W, H, '#ffd23f', '#c9820e'), 3); B(9, 9, W - 18, H - 18, 12, lg(0, 0, W, H, '#3a2468', '#1a1036'), 2);
    const p = new Path2D(); p.roundRect(12, 12, W - 24, H - 24, 10); inside(p, () => { let d = ''; for (let i = -10; i < 24; i++) d += `M${i * 24} 0L${i * 24 + H} ${H}M${i * 24 + H - 120} 0L${i * 24 - 120} ${H}`; L(d, '#ffffff10', 2); });
    c.save(); c.translate(W / 2, H / 2 + 62); c.scale(.92, .92); O(0, -66, 92, 92, '#120b22', 4); c.beginPath(); c.arc(0, -66, 86, 0, 7); c.strokeStyle = '#ff2f92'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, -66, 83, 0, 7); c.clip(); c.translate(0, 66); c.scale(1.35, 1.35); drawMascot(c, 'down', 0, 1); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff0f8'; c.font = `900 24px ${FONT}`; c.fillText('GUCK ARCADE', W / 2, 42); c.fillStyle = '#ffd23f'; c.font = `900 13px ${FONT}`; c.fillText('COLLECTIBLE CARD', W / 2, H - 38);
  }
  function missing(k) {
    const r = rarity(k), n = CARDS.filter(x => x.set === k.set).indexOf(k) + 1;
    B(3, 3, W - 6, H - 6, 18, '#171027', 0); c.setLineDash([12, 10]); c.beginPath(); c.roundRect(5, 5, W - 10, H - 10, 16); c.strokeStyle = r.color + '88'; c.lineWidth = 4; c.stroke(); c.setLineDash([]);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4b3d6b'; c.font = `900 120px ${FONT}`; c.fillText('?', W / 2, H / 2 - 10); c.fillStyle = r.color; c.font = `900 26px ${FONT}`; c.fillText('No. ' + n, W / 2, H - 46);
  }
  function pack(s) {
    const zig = y => { let d = ''; for (let x = 8; x < 232; x += 16) d += `L${x + 8} ${y - 7}L${x + 16} ${y}`; return d; };
    P(`M8 14${zig(14)}V322${[...Array(14)].map((_, i) => `L${232 - i * 16 - 8} 329L${232 - i * 16 - 16} 322`).join('')}Z`, lg(0, 0, W, H, ...s.pack), 3.5);
    c.save(); c.beginPath(); c.rect(10, 44, 220, 250); c.clip(); c.fillStyle = '#ffffff14'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(120, 180); const t = i / 12 * 6.283; c.lineTo(120 + Math.cos(t) * 300, 180 + Math.sin(t) * 300); c.lineTo(120 + Math.cos(t + .26) * 300, 180 + Math.sin(t + .26) * 300); c.fill(); }
    c.translate(120, 262); c.lineCap = c.lineJoin = 'round'; glow(0, -70, 120, '#ffb03a', .6); at(-8, 6, .98, james); c.restore();
    c.fillStyle = '#0003'; c.fillRect(10, 36, 220, 4); c.fillRect(10, 298, 220, 4); c.save(); c.lineCap = c.lineJoin = 'round';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#3a0d08'; c.font = `900 31px ${FONT}`; const w = s.name.toUpperCase().split(' '); w.forEach((t, i) => { const y = 62 + i * 30 + (i ? 164 : 0); c.strokeText(t, 120, y, 205); c.fillStyle = '#fff3c4'; c.fillText(t, 120, y, 205); });
    c.restore(); B(66, 279, 108, 17, 8, '#120b22', 0); c.fillStyle = '#ffd23f'; c.font = `900 11px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(`${PACK.size} CARDS`, 120, 288);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = lg(0, 0, W, 200, '#0000', '#ffffff30', '#0000', '#ffffff1c', '#0000'); c.fillRect(9, 14, 222, 306); c.restore();
  }

  /* ---------- finished pictures, kept so they are only drawn once ---------- */
  const kept = {};
  function make(name, scale, draw) {
    const id = name + '@' + scale; if (kept[id]) return kept[id];
    const cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale;
    c = cv.getContext('2d'); c.scale(scale, scale); c.lineJoin = c.lineCap = 'round'; draw(); return kept[id] = cv;
  }
  // a fresh copy each time, because one canvas can only be in one place on the page
  const copy = src => { const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0); return cv; };
  return {
    canvas: (k, scale = 2) => copy(make(k.id, scale, () => face(k))), missing: (k, scale = 1) => copy(make('no-' + k.id, scale, () => missing(k))),
    back: (scale = 2) => copy(make('back', scale, back)), pack: (s, scale = 2) => copy(make('pack-' + s.id, scale, () => pack(s))), hasArt: id => !!ART[id]
  };
})();
