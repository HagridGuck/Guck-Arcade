/* Runs the arcade: walking, the camera, menus, and opening and closing games. */
const $ = id => document.getElementById(id);
const canvas = $('room'), ctx = canvas.getContext('2d');
const me = { x: ROOM.start.x, y: ROOM.start.y, dir: 'up', walk: 0 };
const SPOTS = [...CABINETS.map(k => ({ ...k, soon: !k.url })), ...STATIONS];
let view = { w: 0, h: 0, k: 1, dpr: 1 }, near = null, playing = null, menuOpen = false, time = 0, walked = 0;

/* ---------- walking ---------- */
const FOOT = { w: 27, d: 11 };
const blocked = (x, y) => x < FOOT.w + 8 || x > ROOM.w - FOOT.w - 8 || y < ROOM.wall + 24 || y > ROOM.h - 22 ||
  Room.solids.some(s => s.there() && x + FOOT.w > s.x0 && x - FOOT.w < s.x1 && y + 4 > s.y0 && y - FOOT.d < s.y1);
function place() { // stand where this save slot left off
  const { x, y } = Save.data, ok = Number.isFinite(x) && Number.isFinite(y) && !blocked(x, y);
  me.x = ok ? x : ROOM.start.x; me.y = ok ? y : ROOM.start.y; me.dir = ok ? 'down' : 'up'; me.walk = 0;
}
place();
// A decoration can appear right where Fredriks stands. Step him to the nearest free spot so he is never stuck.
function unstick() {
  for (let r = 0; r < 400 && blocked(me.x, me.y); r += 8) for (let a = 0; a < 16; a++) {
    const x = me.x + Math.cos(a * Math.PI / 8) * r, y = me.y + Math.sin(a * Math.PI / 8) * r;
    if (!blocked(x, y)) { me.x = x; me.y = y; return; }
  }
}

const keys = new Set(), KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' };
addEventListener('keydown', e => {
  if (playing) return;
  if (e.code === 'Escape' && !$('menu').hidden) return closeMenu();
  if (menuOpen) return;
  if (KEY[e.code]) { keys.add(KEY[e.code]); e.preventDefault(); }
  if ((e.code === 'Enter' || e.code === 'Space') && near && !near.soon && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); use(near); }
});
addEventListener('keyup', e => keys.delete(KEY[e.code]));

let stick = null; // a thumb stick that appears wherever you touch
canvas.addEventListener('pointerdown', e => { if (!stick) { stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; canvas.setPointerCapture(e.pointerId); } });
function moveStick(e) {
  if (!stick || stick.id !== e.pointerId) return;
  const dx = e.clientX - stick.x, dy = e.clientY - stick.y, len = Math.hypot(dx, dy), R = 46;
  if (len > R) { stick.x += dx * (1 - R / len); stick.y += dy * (1 - R / len); }
  stick.dx = dx / Math.max(R, len); stick.dy = dy / Math.max(R, len);
}
canvas.addEventListener('pointermove', moveStick);
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, e => { if (stick && stick.id === e.pointerId) stick = null; });
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, e => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
// a drag that starts on the PLAY button walks too; a plain tap still plays
let press = null, dragged = false;
$('play').addEventListener('pointerdown', e => { press = { id: e.pointerId, x: e.clientX, y: e.clientY }; dragged = false; });
$('play').addEventListener('pointermove', e => {
  if (!press || stick || press.id !== e.pointerId || Math.hypot(e.clientX - press.x, e.clientY - press.y) < 14) return;
  stick = { ...press, dx: 0, dy: 0 }; press = null; dragged = true; canvas.setPointerCapture(e.pointerId); moveStick(e);
});
const letGo = () => { press = null;  stick = null; keys.clear(); };

function update(dt) {
  let dx = keys.has('r') - keys.has('l'), dy = keys.has('d') - keys.has('u');
  if (stick) { dx = stick.dx; dy = stick.dy; }
  let len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; len = 1; }
  if (menuOpen || len < .18) { me.walk = 0; }
  else {
    const step = ROOM.speed * dt, nx = me.x + dx * step, ny = me.y + dy * step * .85;
    if (!blocked(nx, me.y)) me.x = nx;
    if (!blocked(me.x, ny)) me.y = ny;
    me.dir = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    me.walk += dt * 10 * len; walked += step * len;
    if (walked > 120) $('hint').classList.add('gone');
  }
  const was = near;
  near = SPOTS.find(k => k.around ? Math.abs(me.x - k.x) < k.reach && me.y > k.y - 100 && me.y < k.y + 80 : Math.abs(me.x - k.x) < 92 && me.y > k.y && me.y < k.y + 95) || null;
  if (near !== was) {
    $('play').hidden = !near || near.soon; $('soon').hidden = !near || !near.soon; labelPlay();
  }
}

/* ---------- drawing ---------- */
function fit() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (!w || !h) return;
  const k = Math.max(.6, Math.min(w, h) / 560);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  if (k !== view.k || dpr !== view.dpr || !view.w) Room.prepare(k * dpr);
  view = { w, h, k, dpr };
}
const camera = (at, span, room) => span >= room ? (room - span) / 2 : Math.max(0, Math.min(room - span, at - span / 2));
function draw() {
  const { w, h, k, dpr } = view, vw = w / k, vh = h / k;
  const cx = camera(me.x, vw, ROOM.w), cy = camera(me.y - 80, vh, ROOM.h);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#07040e'; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(k * dpr, 0, 0, k * dpr, -cx * k * dpr, -cy * k * dpr);
  Room.drawStill(ctx);
  let done = false;
  const mascot = () => {
    done = true; ctx.save(); ctx.translate(me.x, me.y);
    ctx.save(); ctx.scale(1, .28); const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 52); g.addColorStop(0, '#000b'); g.addColorStop(1, '#0000'); ctx.fillStyle = g; ctx.fillRect(-60, -60, 120, 120); ctx.restore();
    drawMascot(ctx, me.dir, me.walk, time, false, Wardrobe.now()); ctx.restore();
  };
  // skip what is off screen. The disco ball's light reaches the whole floor, so it always counts
  const seen = p => { const r = Math.max(p.wide || 0, 240) / 2; return p.decor === 'disco' || (p.x + r > cx && p.x - r < cx + vw && p.y + 30 > cy && p.y - 240 < cy + vh); };
  for (const p of sorted) { if (!done && p.y > me.y) mascot(); if (seen(p)) Room.drawProp(ctx, p, time); }
  if (!done) mascot();
  if (stick) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(stick.x, stick.y, 46, 0, 7); ctx.fillStyle = '#ffffff1c'; ctx.fill(); ctx.strokeStyle = '#ffffff66'; ctx.stroke();
    ctx.beginPath(); ctx.arc(stick.x + stick.dx * 46, stick.y + stick.dy * 46, 21, 0, 7); ctx.fillStyle = '#ffffff88'; ctx.fill();
  }
}
const sorted = [...Room.props].sort((a, b) => a.y - b.y);

let last = 0, saveIn = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (playing || Intro.open || Wheel.open) return;
  time += dt; update(dt); draw();
  if ((saveIn -= dt) < 0) { saveIn = 2; keep(); }
}
function keep() {
  const x = Math.round(me.x), y = Math.round(me.y);
  if (Save.data.x !== x || Save.data.y !== y) { Save.change(d => { d.x = x; d.y = y; }); showTokens(); }
}
addEventListener('pagehide', keep); addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { letGo(); if (document.hidden) keep(); });
addEventListener('resize', fit);

/* ---------- playing a cabinet ---------- */
let game = null;
function play(k) {
  if (playing) return;
  letGo(); keep(); playing = k;
  $('loadName').textContent = k.name; $('loading').hidden = false; $('cabinet').hidden = false;
  game = document.createElement('iframe'); game.title = k.name; game.allow = 'autoplay; clipboard-write; accelerometer; gyroscope'; game.src = k.url + '&slot=' + Save.slot;
  $('cabinet').prepend(game);
}
function leave() {
  if (!playing) return;
  me.dir = 'down'; game.remove(); game = playing = null; $('cabinet').hidden = true; window.focus(); fit(); labelPlay();
}
addEventListener('message', e => {
  // only listen to the game that is open right now, from our own site
  if (!playing || e.origin !== location.origin || e.source !== game.contentWindow || !e.data || e.data.game !== playing.id) return;
  if (e.data.type === 'ready') { $('loading').hidden = true; game.focus(); }
  if (e.data.type === 'report') report(playing.id, e.data.id, e.data.value);
  if (e.data.type === 'event') happened(playing.id, e.data.id, e.data.value);
  if (e.data.type === 'exit') leave();
});

function labelPlay() {
  if (!near || near.soon) return;
  $('playVerb').textContent = near.verb || 'PLAY'; $('playName').textContent = near.name;
  const all = listFor(near.id), day = near.url && Daily.current().goals.filter(g => g.game === near.id);
  $('playDone').textContent = near.url ? [day.length && `Today ${day.filter(g => g.done).length}/${day.length}`, all.length && `Challenges ${all.filter(c => paid(near.id, c)).length}/${all.length}`].filter(Boolean).join(' · ') : near.id === 'case' ? `${Display.cards().length} of ${DISPLAY.spots} on show · +${Display.bonus()} daily` : near.id === 'wheel' ? `${Decor.won().length + Wardrobe.won().length} of ${DECOR.length + OUTFITS.length} prizes won` : Save.data.freePacks ? `${Save.data.freePacks} free pack${Save.data.freePacks === 1 ? '' : 's'} waiting` : `${Cards.have(setNow)} of ${Cards.inSet(setNow.id).length} collected`;
}
const use = k => k.url ? play(k) : k.id === 'case' ? (openMenu(), Case.show()) : k.id === 'wheel' ? Wheel.show() : Packs.open();
$('play').onclick = () => { if (dragged) dragged = false; else if (near && !near.soon) use(near); };
$('leave').onclick = leave;

/* ---------- menu ---------- */
let armed = 0;
const disarm = () => { armed = 0; $('load').textContent = 'Load code'; };
function page(id) { for (const s of document.querySelectorAll('#menu section')) s.hidden = s.id !== id; $('menu').scrollTop = 0; if (id === 'main') portrait(); }
function openMenu() { if (menuOpen) return; letGo(); menuOpen = true; $('menu').hidden = false; page('main'); }
function closeMenu() { menuOpen = false; labelPlay(); $('menu').hidden = true; if (document.activeElement) document.activeElement.blur(); }
// the front page is drawn by menu.js. The wardrobe calls this when he changes clothes
function portrait() { Menu.show(); }
const showTokens = () => $('tokens').textContent = Save.data.tokens.toLocaleString('en-US');
$('menuBtn').onclick = openMenu;
document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeMenu);
document.querySelectorAll('[data-main]').forEach(b => b.onclick = () => page('main'));
const soundLabel = () => { $('sound').classList.toggle('off', !Sound.on); $('sound').setAttribute('aria-label', 'Sound: ' + (Sound.on ? 'On' : 'Off')); };
$('sound').onclick = () => { Sound.toggle(); soundLabel(); }; soundLabel();
const musicLabel = () => { $('music').classList.toggle('off', !Music.on); $('music').setAttribute('aria-label', 'Music: ' + (Music.on ? 'On' : 'Off')); };
$('music').onclick = () => { Music.toggle(); musicLabel(); }; musicLabel();
Music.wanted = () => !playing && !Intro.quiet;
$('toIntro').onclick = () => { closeMenu(); Intro.play(openMenu); };
$('toBook').onclick = () => Book.show();
$('toDecor').onclick = () => Decor.show();
$('toWardrobe').onclick = () => Wardrobe.show();
$('toGoals').onclick = showChallenges;
$('toNotes').onclick = () => page('notes');
$('toSlots').onclick = $('codeBack').onclick = () => showSlots();
$('toCode').onclick = () => { page('code'); for (const b of document.querySelectorAll('.slotName')) b.textContent = 'slot ' + Save.slot; $('mine').value = Backup.make(); $('paste').value = $('msg').textContent = ''; $('copy').textContent = 'Copy code'; disarm(); };
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('mine').value); $('copy').textContent = 'Copied!'; }
  catch (e) { $('mine').select(); $('msg').textContent = 'Could not copy automatically. Press and hold the code, then tap Select All and Copy.'; }
};
$('paste').oninput = () => { disarm(); $('msg').textContent = ''; };
$('load').onclick = () => {
  const text = $('paste').value.trim();
  if (!text) { $('msg').textContent = 'Paste a code first.'; return; }
  const kind = Backup.check(text);
  if (!kind) { disarm(); $('msg').textContent = 'That code is incomplete or mistyped. Nothing was changed.'; return; }
  if (!armed) {
    armed = Date.now(); $('load').textContent = 'Tap again to replace';
    $('msg').textContent = `This replaces ${{ all: 'everything', arcade: 'the arcade progress', game: 'the Basement Brawlers progress' }[kind]} in slot ${Save.slot}.`; return;
  }
  if (Date.now() - armed < 500) return; // ignore an accidental double tap
  disarm();
  const ok = Backup.load(text); refresh();
  if (ok) $('mine').value = Backup.make();
  $('msg').textContent = ok ? 'Progress restored!' : 'This browser could not save it. Your code is still good, so keep it safe.';
};

/* ---------- save slots ---------- */
const refresh = () => { showTokens(); labelPlay(); Room.redraw('case'); Room.redraw('wheel'); };
function showSlots(asking = 0) {
  $('noSave').hidden = Save.working();
  $('slotList').innerHTML = [1, 2, 3].map(n => {
    const s = Save.peek(n), on = n === Save.slot;
    const all = CABINETS.filter(k => k.url).flatMap(k => listFor(k.id).map(c => k.id + '/' + c.id));
    const about = s.newer ? 'Made by a newer version. Close and reopen this page to update.' : s.empty ? 'Empty' :
      `${s.data.tokens.toLocaleString('en-US')} token${s.data.tokens === 1 ? '' : 's'} · ${CARDS.filter(k => s.data.cards[k.id]).length} of ${CARDS.length} cards · ${all.filter(k => s.data.paid[k] === true).length} of ${all.length} challenges`;
    const btn = (act, text, cls) => `<button data-act="${act}" data-n="${n}" class="${cls}">${text}</button>`;
    const row = asking === n ? btn('erase', 'Yes, erase', 'danger') + btn('keep', 'Keep it', '') :
      s.newer ? '' : (on ? '' : btn('use', s.empty ? 'New game' : 'Play', '')) + (s.empty ? '' : btn('ask', on ? 'Start over' : 'Delete', 'quiet'));
    return `<article class="${on ? 'on' : ''}"><b>Slot ${n}${on ? '<em>Playing now</em>' : ''}</b><small>${asking === n ? 'Erase the arcade and game progress in this slot? This cannot be undone.' : about}</small>${row ? `<div>${row}</div>` : ''}</article>`;
  }).join('');
  page('slots');
}
let askedAt = 0;
$('slotList').onclick = e => {
  const { act, n } = e.target.dataset, slot = +n; if (!act) return;
  if (act === 'use') { keep(); Save.use(slot); place(); refresh(); closeMenu(); welcome(); return; }
  if (act === 'ask') askedAt = Date.now();
  if (act === 'erase' && Date.now() - askedAt < 700) return; // an accidental double tap must never erase
  if (act === 'erase') { Save.erase(slot); if (slot === Save.slot) { place(); refresh(); closeMenu(); welcome(); return; } }
  showSlots(act === 'ask' ? slot : 0);
};
$('posts').innerHTML = PATCHES.map(([v, d, t, l], i) => `<article><b>v${v}: ${t}</b><small>${d}${i ? '' : ' · Latest'}</small><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('');

// A new save opens with the cutscene. It counts as seen once finished or skipped.
function welcome() { if (!Save.data.intro && !Save.peek(Save.slot).newer) Intro.play(() => Save.change(d => { d.intro = true; })); }

showTokens(); fit();
addEventListener('DOMContentLoaded', () => { requestAnimationFrame(frame); welcome(); }); // once every file above has loaded
