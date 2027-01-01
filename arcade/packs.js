/* Buying and opening packs, the collection book, and selling cards. */
const Cards = (() => {
  const ORDER = Object.keys(RARITY), rank = k => ORDER.indexOf(k.rarity), inSet = id => CARDS.filter(k => k.set === id);
  const own = k => Save.data.cards[k.id] || 0;

  /* ---- the odds. Cards already pulled count as owned for the rest of the pack ---- */
  function roll(set, owned, dry) {
    const have = { ...owned }, pool = inSet(set.id), out = [], best = ORDER[ORDER.length - 1];
    for (let i = 0; i < PACK.size; i++) {
      let r = Math.random() * 100, kind = ORDER.find(id => (r -= RARITY[id].chance) < 0) || ORDER[0];
      if (i === PACK.size - 1 && dry >= PACK.ultraBy - 1 && !out.some(k => k.rarity === best)) kind = best;
      let from = pool.filter(k => k.rarity === kind);
      if (PACK.noRepeat.includes(kind)) { const missing = from.filter(k => !have[k.id]); if (missing.length) from = missing; }
      const k = from[Math.floor(Math.random() * from.length)];
      out.push(k); have[k.id] = (have[k.id] || 0) + 1;
    }
    return out;
  }
  // Tokens go and cards arrive in one step, before the animation. Closing the page mid-pack loses nothing.
  function buy(set) {
    let got = null;
    Save.change(d => {
      const free = d.freePacks > 0; if (!free && d.tokens < PACK.price) return;
      const dry = d.dry[set.id] || 0, pulled = roll(set, d.cards, dry), before = { ...d.cards };
      if (free) d.freePacks--; else d.tokens -= PACK.price; // free packs go first
      for (const k of pulled) d.cards[k.id] = (d.cards[k.id] || 0) + 1;
      d.dry[set.id] = pulled.some(k => k.rarity === ORDER[ORDER.length - 1]) ? 0 : dry + 1;
      const seen = {};
      got = pulled.map(k => { const isNew = !before[k.id] && !seen[k.id]; seen[k.id] = true; return { k, isNew }; }).sort((a, b) => rank(a.k) - rank(b.k)); // best card last
    });
    showTokens(); return got;
  }
  // Never sells more than the player has. `keep` is how many copies must stay.
  function sell(list, count, keep) {
    let paid = 0;
    Save.change(d => {
      for (const k of list) { const n = Math.max(0, Math.min(count, (d.cards[k.id] || 0) - keep)); if (!n) continue; d.cards[k.id] -= n; if (!d.cards[k.id]) { delete d.cards[k.id]; d.shown = d.shown.filter(id => id !== k.id); } paid += n * RARITY[k.rarity].sells; }
      d.tokens += paid;
    });
    showTokens(); Room.redraw('case'); return paid;
  }
  const spares = set => inSet(set.id).reduce((s, k) => { const n = Math.max(0, own(k) - 1); return { n: s.n + n, pay: s.pay + n * RARITY[k.rarity].sells }; }, { n: 0, pay: 0 });
  return { ORDER, inSet, own, roll, buy, sell, spares, have: set => inSet(set.id).filter(own).length };
})();
const tokensText = n => `${n.toLocaleString('en-US')} token${n === 1 ? '' : 's'}`;

/* ---------- a card on screen, with shine for the rare ones ---------- */
function cardEl(k, scale) {
  const el = document.createElement('div'); el.className = 'card ' + k.rarity; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${k.name}. ${RARITY[k.rarity].name} card. ${k.text}`);
  el.append(CardArt.canvas(k, scale)); if (k.rarity === 'rare' || k.rarity === 'ultra') el.append(document.createElement('i')); return el;
}

/* ---------- the pack machine ---------- */
let setNow = SETS[0];
const Packs = (() => {
  let pulled = null, at = 0, flipped = false, busy = false, slicer = null;
  const stage = $('packStage'), area = $('packs'), show = id => { for (const s of document.querySelectorAll('#packs section')) s.hidden = s.id !== id; };
  function open() { letGo(); menuOpen = true; $('packs').hidden = false; shop(); }
  function close() { stopSlice(); $('packs').hidden = true; menuOpen = false; pulled = null; refresh(); if (document.activeElement) document.activeElement.blur(); }
  function stopSlice() { if (slicer) slicer.stop(); slicer = null; from = null; area.classList.remove('slicing'); }
  function shop() {
    stopSlice(); pulled = null; busy = false; show('packShop'); $('packs').scrollTop = 0;
    const t = Save.data.tokens, dry = Save.data.dry[setNow.id] || 0, left = Math.max(1, PACK.ultraBy - dry);
    $('packPic').replaceChildren(CardArt.pack(setNow, 2)); $('packTokens').textContent = `You have ${tokensText(t)}`;
    $('packHave').textContent = `${Cards.have(setNow)} of ${Cards.inSet(setNow.id).length} cards collected. ${left === 1 ? 'Your next pack has an ultra!' : `An ultra is guaranteed within ${left} packs.`}`;
    buyButton($('buy'), 'Buy a pack');
    $('odds').innerHTML = Cards.ORDER.map(id => `<span><i style="background:${RARITY[id].color}"></i>${RARITY[id].name} ${RARITY[id].chance}%</span>`).join('');
  }
  function buyButton(b, text) {
    const free = Save.data.freePacks; if (free) { b.disabled = false; b.textContent = `Open a free pack (${free} left)`; return; }
    const short = PACK.price - Save.data.tokens; b.disabled = short > 0; b.textContent = short > 0 ? `${short} more token${short === 1 ? '' : 's'} needed` : `${text} · ${PACK.price} tokens`; }
  function buy() {
    if (pulled) return;
    pulled = Cards.buy(setNow); if (!pulled) return shop();
    at = -1; busy = false; show('packOpen'); $('packs').scrollTop = 0; $('tip').textContent = 'Drag across the top to slice it open'; $('skip').hidden = true;
    stopSlice(); stage.className = ''; area.classList.add('slicing');
    slicer = Slice(stage, CardArt.pack(setNow, 3), text => { $('tip').textContent = text; }, () => { stopSlice(); stage.classList.remove('rip'); $('skip').hidden = false; deal(); });
  }
  const wait = (ms, fn) => { const mine = pulled; busy = true; setTimeout(() => { if (pulled === mine) { busy = false; fn(); } }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : ms); };
  function next() {
    if (!pulled || busy) return;
    if (slicer) return slicer.rip();
    if (!flipped) return flip();
    if (at === pulled.length - 1) return summary();
    stage.firstChild.classList.add('away'); wait(230, deal);
  }
  function deal() {
    at++; flipped = false; const { k } = pulled[at], two = document.createElement('div'), back = document.createElement('div');
    two.className = 'flip deal'; back.className = 'side back'; back.append(CardArt.back(2)); const front = cardEl(k, 2); front.classList.add('side', 'front'); front.setAttribute('aria-hidden', 'true');
    two.append(front, back); stage.className = ''; stage.replaceChildren(two); $('tip').textContent = `Card ${at + 1} of ${pulled.length}. Tap to flip`;
  }
  function flip() {
    flipped = true; const { k, isNew } = pulled[at], two = stage.firstChild; two.classList.add('up'); two.querySelector('.front').removeAttribute('aria-hidden');
    stage.className = 'hit-' + k.rarity; if (isNew) { const b = document.createElement('em'); b.textContent = 'NEW'; two.querySelector('.front').append(b); }
    $('tip').textContent = `${k.rarity === 'ultra' ? 'ULTRA! ' : ''}${k.name}${isNew ? '. New card!' : `. You have ${Cards.own(k)}`}`;
    wait(k.rarity === 'ultra' ? 900 : 380, () => {});
  }
  function summary() {
    show('packDone'); $('packs').scrollTop = 0; const fresh = pulled.filter(p => p.isNew).length;
    $('doneText').textContent = fresh ? `${fresh} new card${fresh === 1 ? '' : 's'}! ${Cards.have(setNow)} of ${Cards.inSet(setNow.id).length} collected.` : 'All spares this time. Sell them from your collection.';
    $('pulled').replaceChildren(...pulled.map(({ k, isNew }) => { const el = cardEl(k, 2); if (isNew) { const b = document.createElement('em'); b.textContent = 'NEW'; el.append(b); } return el; }));
    pulled = null; buyButton($('again'), 'Open another');
  }
  let from = null; // a tap that started on a card, not the end of a slice
  // A slice may start or end outside the pack.
  area.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; if (slicer) slicer.down(e); else if (stage.contains(e.target)) from = e.pointerId; });
  area.addEventListener('pointermove', e => { if (slicer) slicer.move(e); });
  area.addEventListener('pointerup', e => { if (slicer) slicer.up(e); else if (from === e.pointerId) { from = null; next(); } });
  area.addEventListener('pointercancel', () => { from = null; if (slicer) slicer.cancel(); });
  $('buy').onclick = $('again').onclick = buy; $('skip').onclick = () => { if (pulled && at >= 0) summary(); };
  $('packBook').onclick = $('doneBook').onclick = () => { close(); openMenu(); Book.show(); };
  for (const b of document.querySelectorAll('[data-packs-close]')) b.onclick = close;
  addEventListener('keydown', e => {
    if ($('packs').hidden) return;
    if (e.code === 'Escape' && !pulled) close();
    else if ((e.code === 'Space' || e.code === 'Enter') && pulled && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); next(); }
  });
  return { open };
})();

/* ---------- the collection book ---------- */
const Book = (() => {
  let open = null, asked = 0;
  function show() {
    open = null; const list = Cards.inSet(setNow.id), s = Cards.spares(setNow);
    $('bookCount').textContent = `${Cards.have(setNow)} of ${list.length} collected`;
    $('bookGrid').replaceChildren(...list.map(k => {
      const n = Cards.own(k), b = document.createElement('button'); b.disabled = !n;
      if (n) { b.append(cardEl(k, 1.5)); b.onclick = () => one(k); if (n > 1) { const t = document.createElement('span'); t.textContent = '×' + n; b.append(t); } }
      else { b.append(CardArt.missing(k, 1)); b.setAttribute('aria-label', `Missing ${RARITY[k.rarity].name} card`); }
      return b;
    }));
    asked = 0; $('sellAll').hidden = !s.n; $('sellAll').textContent = `Sell ${s.n} spare${s.n === 1 ? '' : 's'} for ${tokensText(s.pay)}`;
    $('bookNote').textContent = s.n ? 'Selling spares always keeps one of each card.' : 'Get more cards from the pack machine in the arcade.';
    page('book');
  }
  function one(k, sure) {
    open = k; const n = Cards.own(k), r = RARITY[k.rarity]; if (!n) return show();
    if (!sure) $('oneCard').replaceChildren(cardEl(k, 2.5));
    $('oneText').textContent = sure ? `This is your only copy${Display.cards().includes(k) ? ', and it is in your display case' : ''}. Sell it anyway?` : `You have ${n}. Each one sells for ${tokensText(r.sells)}.`;
    $('sellOne').textContent = sure ? `Yes, sell for ${r.sells}` : n > 1 ? `Sell one for ${tokensText(r.sells)}` : 'Sell my only copy'; $('sellOne').className = sure ? 'danger' : 'quiet';
    $('oneBack').textContent = sure ? 'Keep it' : 'Back'; asked = sure ? Date.now() : 0; page('one');
  }
  $('sellOne').onclick = () => {
    const last = Cards.own(open) === 1;
    if (last && !asked) return one(open, true);
    if (last && Date.now() - asked < 700) return; // ignore an accidental double tap
    Cards.sell([open], 1, last ? 0 : 1); one(open);
  };
  $('oneBack').onclick = () => asked ? one(open) : show();
  $('sellAll').onclick = () => {
    if (!asked) { asked = Date.now(); $('sellAll').textContent = 'Tap again to sell all spares'; return; }
    if (Date.now() - asked < 500) return;
    Cards.sell(Cards.inSet(setNow.id), Infinity, 1); show();
  };
  return { show };
})();

/* ---------- the display case ---------- */
const Case = (() => {
  function show(top = true) {
    const on = Display.cards(), mine = CARDS.filter(Cards.own), full = on.length >= DISPLAY.spots, bonus = Display.bonus(), y = $('menu').scrollTop;
    const pick = ids => { Display.set(ids); show(false); };
    $('caseBonus').textContent = `Bonus: +${bonus} token${bonus === 1 ? '' : 's'} when you finish all three dailies${bonus === DISPLAY.max ? '. That is the most you can get!' : ''}`;
    $('caseSpots').replaceChildren(...Array.from({ length: DISPLAY.spots }, (_, i) => {
      const b = document.createElement('button'), k = on[i];
      if (k) { b.append(cardEl(k, 2)); b.setAttribute('aria-label', `Take ${k.name} out`); b.onclick = () => pick(on.filter(x => x !== k).map(x => x.id)); } else { b.disabled = true; b.setAttribute('aria-label', 'Empty spot'); }
      return b;
    }));
    $('caseHelp').textContent = !mine.length ? 'You have no cards yet. Get some from the pack machine.' : full ? 'The case is full. Tap a card in it to take it out.' : 'Tap a card below to put it in the case.';
    $('caseMine').replaceChildren(...mine.map(k => {
      const b = document.createElement('button'), inside = on.includes(k); b.append(cardEl(k, 1.5)); b.className = inside ? 'in' : ''; b.disabled = full && !inside; b.setAttribute('aria-pressed', inside);
      if (inside) { const t = document.createElement('span'); t.textContent = 'On show'; b.append(t); }
      b.onclick = () => pick(inside ? on.filter(x => x !== k).map(x => x.id) : [...on, k].map(x => x.id)); return b;
    }));
    const best = [...mine].sort((a, b) => Cards.ORDER.indexOf(b.rarity) - Cards.ORDER.indexOf(a.rarity)).slice(0, DISPLAY.spots);
    $('caseBest').hidden = !mine.length || best.every(k => on.includes(k)); $('caseBest').onclick = () => pick(best.map(k => k.id));
    page('case'); if (!top) $('menu').scrollTop = y;
  }
  return { show };
})();
