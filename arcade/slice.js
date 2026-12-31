/* Slicing a pack open. The cut follows the finger along the top of the pack, and it opens once cut all the way across.
   Slice(stage, picture, say, done): say(text) updates the hint, done() runs when the pack has opened. */
function Slice(stage, pic, say, done) {
  const N = 48, LINE = .128, GAP = .32; // pieces across, where the cut is (share of the height), spare room around the pack
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cut = Array(N).fill(false), jag = Array.from({ length: N + 1 }, () => (Math.random() - .5) * .016);
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  cv.className = 'slice'; stage.replaceChildren(cv);
  let W = 1, H = 1, bits = [], shake = 0, opened = 0, dead = false, last = 0, clock = 0, drag = null, auto = -1, touched = false;

  function size() {
    if (stage.clientWidth === W && stage.clientHeight === H) return;
    W = stage.clientWidth; H = stage.clientHeight; if (!W) return;
    cv.width = W * (1 + GAP * 2) * dpr; cv.height = H * (1 + GAP * 2) * dpr; cv.style.width = W * (1 + GAP * 2) + 'px'; cv.style.left = -W * GAP + 'px'; cv.style.top = -H * GAP + 'px';
  }
  const edge = i => (LINE + jag[i]) * H, col = i => i / N * W;
  // how far each cut piece has curled up: more the further it is from foil that is still attached
  function lifts() {
    const out = Array(N).fill(0);
    for (let i = 0; i < N; i++) if (cut[i]) {
      let a = i, b = i; while (a >= 0 && cut[a]) a--; while (b < N && cut[b]) b++;
      const near = Math.min(a < 0 ? N : i - a, b >= N ? N : b - i); out[i] = Math.min(1, near / 15) ** 1.15;
    }
    return out;
  }
  function bit(x, y, n, way) {
    const foil = ['#ffd23f', '#ff8a3c', '#fff3c4', '#e0641c', '#ffffff'];
    for (let i = 0; i < n; i++) { const spark = Math.random() < .55; bits.push({ x, y, vx: (Math.random() - .5) * 130 - way * 90, vy: -60 - Math.random() * 190, r: Math.random() * 6, vr: (Math.random() - .5) * 16, t: .35 + Math.random() * .5, spark, s: spark ? 1.4 : 2.5 + Math.random() * 3.5, c: spark ? '#fff0a0' : foil[Math.floor(Math.random() * foil.length)] }); }
  }

  const IN = .036, mix = (list, f) => { const i = Math.min(N - 1, Math.floor(f)), j = Math.min(N - 1, i + 1); return list[i] + (list[j] - list[i]) * (f - i); }; // IN is the clear margin at each side of the picture
  function strip(up) { // the top edge of the pack, drawn as hair-thin slices so it can bend smoothly
    const k = pic.width / W, step = 2 / dpr, x1 = W * (1 - IN);
    for (let x = W * IN; x < x1; x += step) {
      const f = x / W * N, u = mix(up, Math.max(0, f - .5)), e = (LINE + mix(jag, f)) * H, curl = u * (.5 + .5 * u);
      const tall = e * (1 - curl * .5), y = -curl * H * .06 + Math.sin(f * .55) * u * H * .006;
      g.drawImage(pic, x * k, 0, Math.max(1, step * k), e * k, x, y, step + .6, tall);
    }
    // the silver underside, rolled up along the bottom of the loose foil
    const lip = []; for (let x = W * IN; x <= x1; x += 2) { const f = x / W * N, u = mix(up, Math.max(0, f - .5)), e = (LINE + mix(jag, f)) * H, curl = u * (.5 + .5 * u); lip.push([x, -curl * H * .06 + Math.sin(f * .55) * u * H * .006 + e * (1 - curl * .5), curl * H * .036]); }
    if (!lip.some(p => p[2] > .5)) return;
    g.beginPath(); lip.forEach(([x, y, h], i) => i ? g.lineTo(x, y - h) : g.moveTo(x, y - h)); [...lip].reverse().forEach(([x, y, h]) => g.lineTo(x, y + h * .25)); g.closePath();
    const top = Math.min(...lip.map(p => p[1] - p[2])), l = g.createLinearGradient(0, top, 0, LINE * H); l.addColorStop(0, '#fff'); l.addColorStop(.35, '#e8d6b4'); l.addColorStop(.6, '#fffaf0'); l.addColorStop(1, '#a88a62'); g.fillStyle = l; g.fill(); g.strokeStyle = '#5a240f'; g.lineWidth = 1.2; g.stroke();
  }
  function paint() {
    const up = lifts(), t = opened ? (clock - opened) / .7 : 0;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.translate(W * GAP, H * GAP);
    g.translate(W / 2, H / 2); if (!calm) g.rotate((touched ? 0 : Math.sin(clock * 3.4) * .02) + (Math.random() - .5) * shake * .012); g.translate(-W / 2 + (Math.random() - .5) * shake * 3, -H / 2 + (Math.random() - .5) * shake * 3);
    // the body, below the cut
    g.save(); if (t > .35) { const q = Math.min(1, (t - .35) / .65); g.globalAlpha = 1 - q; g.translate(0, q * q * H * .5); }
    g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= N; i++) g.lineTo(col(i), edge(i)); g.lineTo(W, H); g.closePath(); g.save(); g.clip(); g.drawImage(pic, 0, 0, W, H); g.restore();
    // light spilling out of the cut
    g.lineCap = g.lineJoin = 'round'; g.save(); g.beginPath(); g.rect(W * IN, -H, W * (1 - IN * 2), H * 3); g.clip();
    const deep = H * .1, l = g.createLinearGradient(0, LINE * H - deep, 0, LINE * H); l.addColorStop(0, '#ffb03a00'); l.addColorStop(.6, '#ffd23f77'); l.addColorStop(1, '#fff3b0');
    for (let i = 0; i < N; i++) if (cut[i]) { // one shape for each run of cut foil
      let j = i; while (j < N && cut[j]) j++;
      g.beginPath(); g.moveTo(col(i), edge(i)); for (let n = i; n < j; n++) g.lineTo(col(n + .5), edge(n) - up[n] * deep); g.lineTo(col(j), edge(j)); for (let n = j; n >= i; n--) g.lineTo(col(n), edge(n)); g.fillStyle = l; g.fill(); i = j;
    }
    for (const [w, c] of [[7, '#ffb03a66'], [2.4, '#fffbe0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < N; i++) if (cut[i]) { if (!i || !cut[i - 1]) g.moveTo(col(i), edge(i)); g.lineTo(col(i + 1), edge(i + 1)); } g.stroke(); }
    g.restore(); g.restore();
    // the strip on top, which flies off at the end
    g.save(); if (opened) { const q = Math.min(1, t * 1.25); g.globalAlpha = 1 - q * q; g.translate(W * .5 + q * W * .45, -q * H * .24); g.rotate(q * .7); g.translate(-W * .5, 0); } strip(up); g.restore();
    // before the first cut: a dotted guide with a light running along it
    if (!touched && auto < 0) {
      g.setLineDash([7, 7]); g.strokeStyle = '#fffd'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(W * IN, LINE * H); g.lineTo(W * (1 - IN), LINE * H); g.stroke(); g.setLineDash([]);
      const x = calm ? 0 : (clock * .62 % 1.25) * W; if (x < W) { const l = g.createRadialGradient(x, LINE * H, 0, x, LINE * H, 26); l.addColorStop(0, '#fff'); l.addColorStop(.3, '#ffe98acc'); l.addColorStop(1, '#ffd23f00'); g.fillStyle = l; g.fillRect(x - 26, LINE * H - 26, 52, 52); }
    }
    if (drag && drag.on) { const x = Math.max(0, Math.min(W, drag.x)), l = g.createRadialGradient(x, LINE * H, 0, x, LINE * H, 34); l.addColorStop(0, '#fff'); l.addColorStop(.25, '#ffe98a'); l.addColorStop(1, '#ff8a3c00'); g.fillStyle = l; g.fillRect(x - 34, LINE * H - 34, 68, 68); }
    for (const b of bits) { g.save(); g.globalAlpha = Math.min(1, b.t * 4); g.translate(b.x, b.y); g.rotate(b.spark ? Math.atan2(b.vy, b.vx) : b.r); g.fillStyle = b.c; g.fillRect(-b.s * (b.spark ? 3 : .5), -b.s / 2, b.s * (b.spark ? 6 : 1), b.s); g.restore(); }
  }
  function frame(now) {
    if (dead || !cv.isConnected) return stop();
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; clock += dt; size();
    if (auto >= 0) { const to = Math.min(1, auto + dt / (calm ? .05 : .38)); slash(auto, to, dt); auto = to; }
    shake = Math.max(0, shake - dt * 6);
    for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; b.r += b.vr * dt; } bits = bits.filter(b => b.t > 0);
    paint();
    if (opened && clock - opened > (calm ? .1 : .7)) { stop(); return done(); }
    requestAnimationFrame(frame);
  }
  function stop() { if (!dead) { dead = true; Sound.quiet(); } }

  // cut everything between two points, given as shares of the width
  function slash(from, to, dt) {
    if (opened) return;
    const a = Math.max(0, Math.min(from, to)), b = Math.min(1, Math.max(from, to)); if (b <= 0 || a >= 1) return;
    let fresh = 0; for (let i = Math.floor(a * N); i <= Math.min(N - 1, Math.floor(b * N)); i++) if (!cut[i]) { cut[i] = true; fresh++; }
    touched = true; if (!fresh) return;
    const speed = Math.min(1, Math.abs(to - from) / Math.max(.008, dt) / 3); Sound.tear(speed); shake = Math.min(1, shake + .25 + speed * .3);
    if (!calm) bit(Math.max(0, Math.min(1, to)) * W, LINE * H, Math.min(10, 1 + fresh * 2), Math.sign(to - from));
    if (auto < 0) Feel.buzz(8);
    if (cut.filter(x => !x).length <= 3) open(); // the last sliver tears by itself
  }
  function open() {
    cut.fill(true); opened = clock || .001; drag = null; shake = 1.6; Sound.snap(); Feel.tick(45); say('');
    stage.classList.add('rip'); if (!calm) for (let i = 0; i < 9; i++) bit(W * i / 8, LINE * H, 5, 0);
  }

  const place = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const inZone = y => y > -H * .16 && y < H * .36; // generous, because a thumb hides what it is cutting
  function down(e) { if (opened || auto >= 0) return; const p = place(e); drag = { id: e.pointerId, x: p.x, y: p.y, far: 0, at: e.timeStamp, on: false, missed: false }; try { stage.setPointerCapture(e.pointerId); } catch (x) {} }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const p = place(e), px = drag.x, py = drag.y, dt = (e.timeStamp - drag.at) / 1000;
    drag.far += Math.hypot(p.x - px, p.y - py); drag.x = p.x; drag.y = p.y; drag.at = e.timeStamp;
    if (drag.far < 8) return;
    if (inZone(p.y) && inZone(py)) { drag.on = true; slash(px / W, p.x / W, dt); } else { drag.on = false; drag.missed = true; }
  }
  function up(e) {
    if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null;
    if (d.far < 8) { if (d.x >= 0 && d.x <= W && d.y >= 0 && d.y <= H) rip(); return; } // a tap on the pack
    if (!opened) say(cut.some(Boolean) ? 'Keep going! Cut all the way across' : 'Drag across the top of the pack');
  }
  function rip() { if (!opened && auto < 0) { drag = null; auto = 0; } }
  requestAnimationFrame(t => { last = t; frame(t); });
  return { down, move, up, cancel: () => { drag = null; }, rip, stop, get cut() { return cut.filter(Boolean).length / N; } };
}
