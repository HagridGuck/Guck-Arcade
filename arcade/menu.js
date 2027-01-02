/* The menu's front page: Fredriks in a little lit corner of the arcade, and the progress on the big tiles. */
const Menu = (() => {
  const W = 600, H = 400, FLOOR = 300, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let running = false;
  const box = (c, x, y, w, h, r, fill, line) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = 4; c.strokeStyle = line; c.stroke(); } };
  const fade = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const glow = (c, x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

  function cabinet(c, x, y, body, trim, t, kind) {
    glow(c, x + 60, y + 100, 130, trim + '55');
    box(c, x, y, 120, 250, 16, fade(c, y, y + 250, body, '#1a0d2c'), '#0b0514');
    box(c, x + 8, y + 10, 104, 34, 8, fade(c, y + 10, y + 44, '#fff3c0', trim), '#0b0514');
    for (let i = 0; i < 5; i++) { c.fillStyle = (Math.floor(t * 3) + i) % 3 ? '#7a3a10' : '#fff'; c.beginPath(); c.arc(x + 24 + i * 18, y + 27, 5, 0, 7); c.fill(); }
    box(c, x + 12, y + 56, 96, 82, 10, '#0b0514');
    box(c, x + 18, y + 62, 84, 70, 6, fade(c, y + 62, y + 132, '#1c3a6a', '#0d1230'));
    c.fillStyle = trim;
    if (kind) for (let i = 0; i < 4; i++) c.fillRect(x + 26 + ((i * 37 + t * 22) % 56), y + 68 + i * 15, 14, 7);
    else for (let i = 0; i < 5; i++) c.fillRect(x + 26 + i * 15, y + 112 - Math.abs(Math.sin(t * 2 + i)) * 32, 10, 10);
    c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(x + 18, y + 62); c.lineTo(x + 62, y + 62); c.lineTo(x + 18, y + 112); c.fill();
    box(c, x + 4, y + 146, 112, 30, 6, '#3a2860', '#0b0514');
    c.fillStyle = '#e0303a'; c.beginPath(); c.arc(x + 34, y + 154, 9, 0, 7); c.fill(); c.fillStyle = '#c9c3dc'; c.fillRect(x + 32, y + 158, 4, 10);
    for (const [i, col] of ['#ffd23f', '#19c7e6', '#6fe08a'].entries()) { c.fillStyle = col; c.beginPath(); c.arc(x + 66 + i * 17, y + 161, 6, 0, 7); c.fill(); }
    box(c, x + 40, y + 190, 40, 44, 6, '#120a20', '#0b0514'); c.fillStyle = '#ffc53a'; c.fillRect(x + 52, y + 200, 5, 14); c.fillRect(x + 64, y + 200, 5, 14);
  }

  function scene(t) {
    const c = $('portrait').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = fade(c, 0, FLOOR, '#1b0e36', '#4a2470'); c.fillRect(0, 0, W, FLOOR);
    c.fillStyle = '#ffffff0a'; for (let x = 20; x < W; x += 64) c.fillRect(x, 0, 24, FLOOR);
    // posters and a string of lights
    for (const [x, col, word] of [[150, '#ff2f92', 'PLAY'], [390, '#19c7e6', 'WIN']]) { box(c, x, 96, 62, 82, 6, '#f4e8c8', '#0b0514'); box(c, x + 8, 104, 46, 44, 4, col); c.fillStyle = '#2a0b18'; c.font = '900 17px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(word, x + 31, 168); }
    c.strokeStyle = '#0b0514'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 100) c.quadraticCurveTo(x - 50, 44, x, 18); c.stroke();
    for (let i = 0; i < 18; i++) { const x = 18 + i * 33, y = 22 + Math.sin(((x % 100) / 100) * Math.PI) * 11, col = ['#ffd23f', '#ff2f92', '#19c7e6'][i % 3], on = (i + Math.floor(t * 2)) % 3; if (on) glow(c, x, y + 6, 20, col + '99'); c.fillStyle = on ? col : '#5a4a70'; c.beginPath(); c.ellipse(x, y + 6, 5, 8, 0, 0, 7); c.fill(); }
    cabinet(c, 10, 76, '#7e5bef', '#ff8a3c', t, 0); cabinet(c, 470, 76, '#c83c70', '#19c7e6', t, 1);
    // checkered floor running back to the wall
    c.fillStyle = '#150b26'; c.fillRect(0, FLOOR, W, H - FLOOR);
    const depth = [FLOOR, FLOOR + 14, FLOOR + 34, FLOOR + 62, H + 4], at = (i, y) => W / 2 + (i * 44) * (1 + (y - FLOOR) / 110);
    for (let r = 0; r < 4; r++) for (let i = -9; i < 9; i++) if ((r + i) & 1) { c.fillStyle = '#3d2566'; c.beginPath(); c.moveTo(at(i, depth[r]), depth[r]); c.lineTo(at(i + 1, depth[r]), depth[r]); c.lineTo(at(i + 1, depth[r + 1]), depth[r + 1]); c.lineTo(at(i, depth[r + 1]), depth[r + 1]); c.fill(); }
    c.fillStyle = '#ff2f92'; c.fillRect(0, FLOOR - 3, W, 4);
    // spotlight, a little stage, and Fredriks
    c.fillStyle = fade(c, 0, 370, '#fff0b000', '#fff0b030'); c.beginPath(); c.moveTo(262, 0); c.lineTo(338, 0); c.lineTo(440, 366); c.lineTo(160, 366); c.fill();
    c.fillStyle = '#0b0514'; c.beginPath(); c.ellipse(300, 368, 140, 28, 0, 0, 7); c.fill();
    c.fillStyle = '#c9820e'; c.beginPath(); c.ellipse(300, 362, 136, 25, 0, 0, 7); c.fill();
    c.fillStyle = '#4b2f86'; c.beginPath(); c.ellipse(300, 358, 124, 20, 0, 0, 7); c.fill();
    glow(c, 300, 356, 120, '#ffd23f44');
    c.translate(300, 362); c.scale(2.05, 2.05 * (1 + Math.sin(t * 2) * .008)); drawMascot(c, 'down', 0, t, false, Wardrobe.now());
  }

  function frame(ms) {
    running = !$('menu').hidden && !$('main').hidden;
    if (!running) return;
    scene(calm.matches ? 1 : ms / 1000);
    requestAnimationFrame(frame);
  }

  function tile(id, done, of, words) { $(id + 'Note').textContent = words; $(id + 'Bar').style.width = (of ? done / of * 100 : 0) + '%'; }
  // call whenever the front page appears, or what Fredriks is wearing changes
  function show() {
    const goals = Daily.current().goals, today = goals.filter(g => g.done).length, cards = Cards.inSet(setNow.id).length;
    tile('goal', today, goals.length, `${today}/${goals.length} today`);
    tile('book', Cards.have(setNow), cards, `${Cards.have(setNow)}/${cards} cards`);
    tile('wear', Wardrobe.won().length, OUTFITS.length, `${Wardrobe.won().length}/${OUTFITS.length} outfits`);
    tile('decor', Decor.won().length, DECOR.length, `${Decor.won().length}/${DECOR.length} found`);
    scene(performance.now() / 1000);
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  return { show };
})();
