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
      if (d.tokens < PACK.price) return;
      const dry = d.dry[set.id] || 0, pulled = roll(set, d.cards, dry), before = { ...d.cards };
      d.tokens -= PACK.price;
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
      for (const k of list) { const n = Math.max(0, Math.min(count, (d.cards[k.id] || 0) - keep)); if (!n) continue; d.cards[k.id] -= n; if (!d.cards[k.id]) delete d.cards[k.id]; paid += n * RARITY[k.rarity].sells; }
      d.tokens += paid;
    });
    showTokens(); return paid;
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
  let pulled = null, at = 0, flipped = false, busy = false;
  const stage = $('packStage'), show = id => { for (const s of document.querySelectorAll('#packs section')) s.hidden = s.id !== id; };
  function open() { letGo(); menuOpen = true; $('packs').hidden = false; shop(); }
  function close() { $('packs').hidden = true; menuOpen = false; pulled = null; refresh(); if (document.activeElement) document.activeElement.blur(); }
  function shop() {
    pulled = null; busy = false; show('packShop'); $('packs').scrollTop = 0;
    const t = Save.data.tokens, dry = Save.data.dry[setNow.id] || 0, left = Math.max(1, PACK.ultraBy - dry);
    $('packPic').replaceChildren(CardArt.pack(setNow, 2)); $('packTokens').textContent = `You have ${tokensText(t)}`;
    $('packHave').textContent = `${Cards.have(setNow)} of ${Cards.inSet(setNow.id).length} cards collected. ${left === 1 ? 'Your next pack has an ultra!' : `An ultra is guaranteed within ${left} packs.`}`;
    buyButton($('buy'), 'Buy a pack');
    $('odds').innerHTML = Cards.ORDER.map(id => `<span><i style="background:${RARITY[id].color}"></i>${RARITY[id].name} ${RARITY[id].chance}%</span>`).join('');
  }
  function buyButton(b, text) { const short = PACK.price - Save.data.tokens; b.disabled = short > 0; b.textContent = short > 0 ? `${short} more token${short === 1 ? '' : 's'} needed` : `${text} · ${PACK.price} tokens`; }
  function buy() {
    if (pulled) return;
    pulled = Cards.buy(setNow); if (!pulled) return shop();
    at = -1; busy = false; show('packOpen'); $('packs').scrollTop = 0; $('tip').textContent = 'Swipe or tap to rip it open'; $('skip').hidden = true;
    const pack = document.createElement('div'); pack.className = 'foil';
    for (const part of ['top', 'rest']) { const d = document.createElement('div'); d.className = part; d.append(CardArt.pack(setNow, 2)); pack.append(d); }
    stage.className = ''; stage.replaceChildren(pack);
  }
  const wait = (ms, fn) => { const mine = pulled; busy = true; setTimeout(() => { if (pulled === mine) { busy = false; fn(); } }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : ms); };
  function next() {
    if (!pulled || busy) return;
    if (at < 0) { stage.classList.add('rip'); $('tip').textContent = ''; wait(750, () => { stage.classList.remove('rip'); $('skip').hidden = false; deal(); }); return; }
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
  let from = null;
  stage.addEventListener('pointerdown', e => { from = { x: e.clientX, y: e.clientY }; });
  stage.addEventListener('pointerup', e => { if (from) { from = null; next(); } });
  stage.addEventListener('pointercancel', () => { from = null; });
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
    $('oneText').textContent = sure ? 'This is your only copy. Sell it anyway?' : `You have ${n}. Each one sells for ${tokensText(r.sells)}.`;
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
