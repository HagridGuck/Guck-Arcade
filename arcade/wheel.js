/* The prize wheel. Odds and prizes are in data.js. The prize is picked and saved before the wheel moves,
   so closing the page mid-spin loses nothing. Fredriks's beak is the pointer. */
const Wheel = (() => {
  const { FONT, box, grad } = Room.kit, INK = '#0c0913', TAU = Math.PI * 2, el = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---- slices: how wide each one is comes straight from its chance ---- */
  const SLICES = []; let sum = 0;
  for (const id of WHEEL.slices) { const p = WHEEL.prizes[id], wide = p.chance / WHEEL.slices.filter(s => s === id).length / 100 * TAU; SLICES.push({ id, p, from: sum, wide }); sum += wide; }
  const PEGS = SLICES.flatMap(s => { const n = Math.max(1, Math.round(s.wide / TAU * 30)); return Array.from({ length: n }, (_, i) => s.from + s.wide * i / n); });
  const missing = d => [...DECOR.filter(k => !(k.id in d.decor)), ...OUTFITS.filter(k => !d.outfits[k.id])], isOutfit = k => OUTFITS.includes(k);
  const pays = (p, left) => p.allOwned && !left ? p.allOwned : p.tokens || 0;

  function pick(list) { let r = Math.random() * list.reduce((n, k) => n + (k.rare || 1), 0); return list.find(k => (r -= k.rare || 1) < 0) || list[0]; }

  /* ---- paying for a spin and giving the prize, in one step ---- */
  function roll() {
    let got = null;
    Save.change(d => {
      if (d.tokens < WHEEL.price) return;
      let r = Math.random() * TAU; const slice = SLICES.find(s => r < s.from + s.wide) || SLICES[0], p = slice.p, left = missing(d);
      d.tokens -= WHEEL.price; got = { slice, before: d.tokens, left: left.length };
      if (p.allOwned && left.length) { got.won = pick(left); d[isOutfit(got.won) ? 'outfits' : 'decor'][got.won.id] = true; }
      got.tokens = pays(p, left.length); d.tokens += got.tokens;
      if (p.packs) { got.packs = p.packs; d.freePacks += p.packs; }
    });
    return got;
  }

  /* ---- drawing the wheel. The middle is 0,0 and the rim is R away ---- */
  const R = 150;
  const coin = (c, x, y, r, text) => {
    const g = c.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff3b0'); g.addColorStop(.55, '#ffc53a'); g.addColorStop(1, '#c97f0c');
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.arc(x, y, r * .8, 0, 7); c.strokeStyle = '#a8650699'; c.lineWidth = 2; c.stroke();
    c.font = `900 ${r * 1.05}px ${FONT}`; c.fillStyle = '#5c3000'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + r * .06);
  };
  function gift(c, x, y) {
    box(c, x - 18, y - 9, 36, 26, 3, grad(c, x - 18, 0, x + 18, 0, '#ffe9f4', '#ffc4de'), INK, 2.5); box(c, x - 21, y - 17, 42, 11, 3, '#fff6fb', INK, 2.5); c.fillStyle = '#19b3cf'; c.fillRect(x - 4, y - 16, 8, 32);
    c.beginPath(); c.ellipse(x - 8, y - 22, 8, 5, .4, 0, 7); c.ellipse(x + 8, y - 22, 8, 5, -.4, 0, 7); c.fillStyle = '#19b3cf'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  }
  // everything that turns
  function face(c, left) {
    for (const s of SLICES) {
      const a0 = s.from - Math.PI / 2, a1 = a0 + s.wide; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath();
      const g = c.createRadialGradient(0, 0, 20, 0, 0, R); g.addColorStop(0, s.p.color); g.addColorStop(.72, s.p.color); g.addColorStop(1, '#00000000'); c.fillStyle = '#1a0d20'; c.fill(); c.globalAlpha = .96; c.fillStyle = s.p.color; c.fill(); c.globalAlpha = 1;
      const shade = c.createRadialGradient(0, 0, R * .3, 0, 0, R); shade.addColorStop(0, '#0005'); shade.addColorStop(.5, '#0000'); shade.addColorStop(.9, '#0000'); shade.addColorStop(1, '#0006'); c.fillStyle = shade; c.fill();
      c.strokeStyle = '#2a0f1e'; c.lineWidth = 3.5; c.lineJoin = 'round'; c.stroke();
    }
    // worn paint
    c.strokeStyle = '#ffffff22'; c.lineWidth = 1.6; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 50 + (i * 37) % 88; c.beginPath(); c.arc(0, 0, r, a, a + .05 + (i % 4) * .03); c.stroke(); }
    for (const s of SLICES) {
      c.save(); c.rotate(s.from + s.wide / 2); c.translate(0, -R * .7); const n = pays(s.p, left);
      if (s.id === 'jackpot') { coin(c, 0, -14, 17, n); c.save(); c.rotate(-Math.PI / 2); c.font = `900 11.5px ${FONT}`; c.fillStyle = '#5c2400'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('JACKPOT', -9, 0); c.restore(); }
      else if (n) coin(c, 0, 0, 22, n);
      else if (s.p.packs) { const art = CardArt.pack(SETS[0], 1); c.rotate(.06); c.drawImage(art, -19, -19 * art.height / art.width - 2, 38, 38 * art.height / art.width); }
      else gift(c, 0, 2);
      c.restore();
    }
    // a strip of duct tape holding two slices together
    c.save(); c.rotate(2.02); c.translate(0, -66); c.rotate(.2); box(c, -27, -8, 54, 16, 1, '#b9b4c6', '#77718a', 1.3); c.strokeStyle = '#9a94ab'; c.lineWidth = 1; for (const x of [-15, -4, 9, 18]) { c.beginPath(); c.moveTo(x, -8); c.lineTo(x + 1.5, 8); c.stroke(); } c.restore();
    for (const a of PEGS) { const x = Math.sin(a) * (R - 5), y = -Math.cos(a) * (R - 5); c.beginPath(); c.arc(x, y, 4, 0, 7); c.fillStyle = '#f4ecd8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
    const hub = c.createRadialGradient(-8, -9, 2, 0, 0, 27); hub.addColorStop(0, '#ffe9a8'); hub.addColorStop(.6, '#d8901c'); hub.addColorStop(1, '#7a4300'); c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fillStyle = hub; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke();
    c.strokeStyle = '#5c3000'; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, -6); c.lineTo(9, 6); c.stroke(); // one big screw
  }
  // the ring around it, which stays still
  function ring(c) {
    c.beginPath(); c.arc(0, 0, R + 13, 0, 7); c.strokeStyle = INK; c.lineWidth = 34; c.stroke(); c.strokeStyle = grad(c, 0, -R, 0, R, '#c0392b', '#7d1c22', '#4d1018'); c.lineWidth = 27; c.stroke();
    c.strokeStyle = '#ffffff1f'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R + 22, 3.5, 5.6); c.stroke();
    for (const [a, t] of [[2.35, .25], [4.35, -.2]]) { c.save(); c.rotate(a); c.translate(0, -R - 13); c.rotate(t); box(c, -11, -18, 22, 36, 1, '#b9b4c6', '#77718a', 1.3); c.restore(); }
  }
  const BULBS = Array.from({ length: 20 }, (_, i) => ({ a: (i + .5) / 20 * TAU, r: [5.5, 7, 5, 6.5, 8][i * 3 % 5], col: ['#ffe28a', '#ffe28a', '#ff8ab8', '#ffe28a', '#8fe8ff', '#ffe28a', '#ffb066'][i % 7] })).filter((b, i) => i !== 0 && i !== 19);
  const DEAD = 12; // this one burnt out years ago
  function lamps(c, t, fast) {
    BULBS.forEach((b, i) => {
      const x = Math.sin(b.a) * (R + 13), y = -Math.cos(b.a) * (R + 13), lit = i !== DEAD && (fast ? Math.floor(t * 9) % 3 === i % 3 : Math.floor(t * 1.4) % 2 === i % 2);
      if (lit) { c.globalAlpha = .3; c.beginPath(); c.arc(x, y, b.r * 2, 0, 7); c.fillStyle = b.col; c.fill(); c.globalAlpha = 1; }
      c.beginPath(); c.arc(x, y, b.r, 0, 7); c.fillStyle = i === DEAD ? '#3a3040' : lit ? b.col : '#8c5a4c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(x - b.r * .3, y - b.r * .35, b.r * .25, 0, 7); c.fillStyle = i === DEAD ? '#6a6072' : '#fffc'; c.fill();
    });
  }
  // His beak reaches down to the pegs. `flick` is how far a peg has pushed it.
  function pointer(c, flick, look, blink) {
    c.save(); c.translate(0, -R + 2); c.scale(1.28, 1.28); c.translate(0, 82);
    drawMascot.head(c, blink, look);
    c.translate(0, -114); c.rotate(flick); c.lineJoin = 'round';
    const p = new Path2D('M-9 0Q0 -9 9 0Q12 14 2.5 33Q0 37 -2.5 33Q-12 14 -9 0Z'), g = c.createRadialGradient(-3, 5, 1, 0, 12, 24); g.addColorStop(0, '#a89e90'); g.addColorStop(.5, '#4b443e'); g.addColorStop(1, '#221d1a');
    c.fillStyle = g; c.fill(p); c.strokeStyle = '#20140d'; c.lineWidth = 2.2; c.stroke(p); c.strokeStyle = '#c4bbae'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-4, 1); c.quadraticCurveTo(-1, -3, 3, -2); c.stroke();
    c.restore();
  }
  // the wheel as it stands in the arcade
  function stand(c) {
    c.lineJoin = 'round'; const left = missing(Save.data).length;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 12, -112); c.lineTo(s * 62, -4); c.lineTo(s * 44, -4); c.lineTo(s * -4, -100); c.closePath(); c.fillStyle = grad(c, 0, -110, 0, 0, '#8a4a2a', '#4d2413'); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.stroke(); }
    box(c, -72, -12, 144, 11, 3, '#6b3520', INK, 3.5);
    c.save(); c.translate(0, -105); c.scale(.46, .46); ring(c); face(c, left); lamps(c, 0, false); pointer(c, 0, [0, 0], false); c.restore();
    box(c, -52, -30, 104, 21, 4, grad(c, 0, -30, 0, -9, '#ffe07a', '#d8901c'), INK, 3); c.font = `900 13px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a1606'; c.fillText('PRIZE WHEEL', 0, -19);
  }

  /* ---- the wheel screen ---- */
  const cv = el('wheelPic'), W = 372, H = 424, MID = { x: W / 2, y: H - R - 34 };
  let open = false, angle = .3, spin = null, drag = null, flick = 0, turning = 0, disc = null, k = 1, last = 0, lastPeg = 0, clackAt = 0, tickAt = 0, now = 0, painted = -1;
  function fit() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(3, devicePixelRatio || 1); if (!r.width) return;
    k = r.width / W * dpr; cv.width = Math.round(W * k); cv.height = Math.round(H * k); paint();
  }
  function paint() { // the turning part, drawn once and then only rotated
    painted = missing(Save.data).length; if (spin && spin.got.won) painted = spin.got.left; // do not give the last prize away early
    disc = document.createElement('canvas'); disc.width = disc.height = Math.ceil((R * 2 + 8) * k); const c = disc.getContext('2d'); c.scale(k, k); c.translate(R + 4, R + 4); face(c, painted);
  }
  function draw() {
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); c.translate(MID.x, MID.y);
    ring(c); c.save(); c.rotate(angle); c.drawImage(disc, -R - 4, -R - 4, R * 2 + 8, R * 2 + 8); c.restore();
    lamps(c, calm.matches ? 0 : now, !!spin && !calm.matches);
    // his eyes follow the wheel round, and rest on the prize
    const fast = Math.min(1, Math.abs(turning) / 5), look = fast > .05 ? [Math.sin(angle * (fast > .6 ? .5 : 1)) * 2.6, 1.6] : [0, 2.4];
    pointer(c, flick, look, now % 3.7 < .13);
  }
  const pegsPassed = () => { const a = ((-angle) % TAU + TAU) % TAU; let n = 0; for (const p of PEGS) if (p <= a) n++; return n; };
  function frame(t) {
    if (!open) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - last) / 1000), was = angle; last = t; now += dt;
    if (spin) {
      if (!spin.at) spin.at = t; const f = Math.min(1, (t - spin.at) / spin.ms); angle = spin.from + spin.turn * (1 - (1 - f) ** 3);
      if (f === 1) { angle = spin.from + spin.turn; done(); }
    }
    turning = dt ? (angle - was) / dt : 0; const peg = pegsPassed();
    if (peg !== lastPeg) {
      lastPeg = peg; const hard = Math.min(1, Math.abs(turning) / 12); flick = Math.sign(turning) * -(.2 + hard * .22);
      if (t - clackAt > 45) { clackAt = t; Sound.clack(hard); } if (t - tickAt > 90) { tickAt = t; Feel.tick(6); }
    }
    flick *= Math.exp(-dt * 13); draw();
  }

  const say = text => { el('wheelSay').textContent = text; };
  function label() {
    const t = Save.data.tokens, short = WHEEL.price - t, b = el('wheelSpin');
    b.disabled = !!spin || short > 0; b.textContent = spin ? 'Spinning...' : short > 0 ? `${short} more token${short === 1 ? '' : 's'} needed` : `Spin for ${WHEEL.price} tokens`;
    el('wheelTokens').textContent = `You have ${tokensText(spin ? spin.got.before : t)}`;
    el('wheelMore').disabled = el('wheelClose').disabled = !!spin;
  }
  function prizes() { // what can be won. Never the chances: the owner wants those kept secret
    const left = missing(Save.data).length;
    el('wheelPrizes').replaceChildren(...Object.values(WHEEL.prizes).map(p => {
      const li = document.createElement('li'), dot = document.createElement('i'), n = pays(p, left); dot.style.background = p.color;
      li.append(dot, n ? (p.name ? `${p.name} (${n})` : `${n} tokens`) : p.packs ? 'Card pack' : 'Decoration or outfit'); return li;
    }));
  }
  let more = null; // what the left button does: open a free pack, wear a new outfit, or the Decorations page
  function after(packs, outfit) {
    if (outfit) { more = () => { Wardrobe.wear(outfit.id); close(); }; el('wheelMore').textContent = 'Wear it now'; return; }
    more = packs ? () => { close(); Packs.open(); } : () => { close(); openMenu(); Decor.show(); }; el('wheelMore').textContent = packs ? 'Open the pack' : 'Decorations'; }

  function go(speed) { // speed in turns of the circle per second, and its sign is the direction
    if (!open || spin) return;
    const got = roll(); if (!got) { say(Save.data.tokens < WHEEL.price ? 'You need more tokens. Finish challenges to earn some.' : 'That did not work. Try again.'); return label(); }
    hidePrize(); const way = speed < 0 ? -1 : 1, quick = Math.min(1, Math.abs(speed) / 3);
    // stop somewhere inside the slice that was picked, never right on an edge
    const s = got.slice, rest = -(s.from + s.wide * (.12 + Math.random() * .76)); let turn = ((rest - angle) * way % TAU + TAU) % TAU; turn += TAU * (calm.matches ? 0 : 3 + Math.round(quick * 3));
    spin = { got, from: angle, turn: turn * way, ms: calm.matches ? 700 : 4200 + quick * 1400, at: 0 };
    after(false); say('Round it goes...'); label();
  }
  function done() {
    const g = spin.got; spin = null; showTokens(); label(); prizes(); after(!!g.packs, g.won && isOutfit(g.won) && g.won); Room.redraw('wheel');
    if (g.won && isOutfit(g.won)) { say(g.won.rare ? `RARE! ${g.won.name}! Even Fredriks looks surprised.` : `${g.won.name}! Fredriks is thrilled, probably.`); prize(Wardrobe.pic(g.won, 190)); }
    else if (g.won) { say(`${g.won.name}! Look for it in your arcade.`); prize(Decor.pic(g.won, 190)); unstick(); }
    else if (g.packs) { say('You won a free card pack! It is waiting at the card pack machine.'); prize(CardArt.pack(SETS[0], 2), 'tall'); }
    else say(g.slice.id === 'jackpot' ? `JACKPOT! ${g.tokens} tokens!` : `You won ${tokensText(g.tokens)}.`);
    const big = g.slice.id === 'jackpot' || !!(g.won && g.won.rare);
    Sound.scene(big ? 'jackpot' : 'jingle'); Feel.buzz(big ? [60, 50, 60, 50, 160] : 40);
    el('wheelBox').classList.toggle('big', big);
  }
  function prize(pic, cls = '') { el('wheelWon').className = cls; el('wheelWon').replaceChildren(pic); el('wheelWon').hidden = false; }
  function hidePrize() { el('wheelWon').hidden = true; el('wheelBox').classList.remove('big'); if (missing(Save.data).length !== painted) paint(); }

  function show() {
    if (open) return; letGo(); keep(); menuOpen = open = true; el('wheel').hidden = false; el('wheel').scrollTop = 0; hidePrize(); fit(); prizes(); after(false); label();
    say(Save.data.tokens < WHEEL.price ? 'Finish challenges to earn more tokens.' : 'Swipe the wheel to spin it'); last = performance.now(); lastPeg = pegsPassed(); requestAnimationFrame(frame);
  }
  function close() { if (!open || spin) return; open = menuOpen = false; drag = null; el('wheel').hidden = true; refresh(); if (document.activeElement) document.activeElement.blur(); }

  /* ---- swiping: the wheel follows the finger, and a flick lets it go ---- */
  const at = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W - MID.x, y = (e.clientY - r.top) / r.height * H - MID.y; return { a: Math.atan2(y, x), far: Math.hypot(x, y) }; };
  cv.addEventListener('pointerdown', e => {
    if (spin) { if (spin.at && spin.ms > 900) { const t = performance.now(), f = Math.min(1, (t - spin.at) / spin.ms); if (f > .1 && f < .9) hurry(f); } return; } // a tap hurries it up
    const p = at(e); if (drag || p.far > R + 30 || p.far < 12) return; hidePrize(); drag = { id: e.pointerId, a: p.a, path: [{ t: e.timeStamp, sum: 0 }], sum: 0 }; cv.setPointerCapture(e.pointerId);
  });
  function hurry(f) { const gone = spin.turn * (1 - (1 - f) ** 3); spin.from += gone; spin.turn -= gone; const extra = Math.trunc(spin.turn / TAU) * TAU; spin.turn -= extra; spin.ms = 800; spin.at = performance.now(); }
  cv.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return; const p = at(e); let d = p.a - drag.a; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
    drag.a = p.a; drag.sum += d; angle += d; drag.path.push({ t: e.timeStamp, sum: drag.sum }); while (drag.path.length > 2 && e.timeStamp - drag.path[0].t > 110) drag.path.shift();
  });
  cv.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return; const first = drag.path[0], moved = drag.sum, speed = (drag.sum - first.sum) / Math.max(16, e.timeStamp - first.t) * 1000 / TAU; drag = null;
    if (Math.abs(speed) > .25 && Math.abs(moved) > .15) go(speed); else if (Math.abs(moved) > .15) say('Swipe faster to spin it');
  });
  for (const n of ['pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => { if (drag && drag.id === e.pointerId) drag = null; });
  el('wheelSpin').onclick = () => go(1.5); el('wheelClose').onclick = close; el('wheelMore').onclick = () => more && more();
  addEventListener('resize', () => { if (open) fit(); });
  addEventListener('keydown', e => {
    if (!open) return; if (e.code === 'Escape') close();
    else if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); if (!e.repeat) go(1.5); }
  });
  return { show, stand, roll, get open() { return open; } };
})();
