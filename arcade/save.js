/* The arcade's save file, in three slots. Rules: never lose progress, and never guess.
   To change the format: raise SAVE_VERSION and add a step to MIGRATE that upgrades the version before it. */
const SAVE_KEY = 'guck-arcade-save', SLOT_KEY = 'guck-arcade-slot', SAVE_VERSION = 7;
const MIGRATE = {
  1: old => ({ ...old, paid: {}, best: {} }), // challenges paid, and the latest number reported for each
  2: old => ({ ...old, cards: {}, dry: {}, daily: null }), // card copies, packs since the last ultra in each set, daily challenges
  3: old => ({ ...old, shown: [] }), // ids of the cards in the display case
  4: old => ({ ...old, intro: true }), // has the opening cutscene been seen. Anyone with an older save has already started
  5: old => ({ ...old, decor: {}, freePacks: 0 }), // decorations won (true is on show, false is put away), and free packs not opened yet
  6: old => ({ ...old, outfits: {}, wearing: null }) // outfits won, and the id of the one he has on. null is his own shirt
};

const Save = (() => {
  const whole = n => Number.isFinite(n) ? Math.max(0, Math.min(1e9, Math.floor(n))) : 0;
  const fresh = () => ({ v: SAVE_VERSION, tokens: 0, paid: {}, best: {}, cards: {}, dry: {}, daily: null, shown: [], intro: false, decor: {}, freePacks: 0, outfits: {}, wearing: null, x: null, y: null });
  const table = t => t && typeof t === 'object' && !Array.isArray(t) ? t : {};
  const parse = raw => { try { return JSON.parse(raw); } catch (e) { return null; } };
  const isNewer = d => !!d && d.v > SAVE_VERSION;

  const counts = t => Object.fromEntries(Object.entries(table(t)).map(([k, n]) => [k, whole(n)]).filter(([, n]) => n));
  const switches = t => Object.fromEntries(Object.entries(table(t)).filter(([, on]) => typeof on === 'boolean'));
  const day = q => q && Number.isInteger(q.day) && Array.isArray(q.ids) ? { day: q.day, ids: q.ids, n: table(q.n), paid: table(q.paid) } : null;

  // Returns a usable save, or null if this is not one we understand.
  function upgrade(d) {
    if (!d || typeof d !== 'object' || !Number.isInteger(d.v) || d.v < 1 || d.v > SAVE_VERSION) return null;
    while (d.v < SAVE_VERSION) d = { ...MIGRATE[d.v](d), v: d.v + 1 };
    return { ...fresh(), ...d, tokens: whole(d.tokens), paid: table(d.paid), best: table(d.best), cards: counts(d.cards), dry: counts(d.dry), daily: day(d.daily), intro: d.intro === true, decor: switches(d.decor), outfits: switches(d.outfits), wearing: typeof d.wearing === 'string' && table(d.outfits)[d.wearing] === true ? d.wearing : null, freePacks: whole(d.freePacks), shown: Array.isArray(d.shown) ? d.shown.filter(id => typeof id === 'string') : [] };
  }

  // Slot 1 keeps the names used before slots existed, so older progress is simply slot 1.
  const inSlot = (key, n) => n === 1 ? key : key + '-' + n;
  const gameKeys = n => CABINETS.filter(k => k.saveKey).map(k => inSlot(k.saveKey, n));

  let slot = 1, data = fresh(), locked = false, working = true;
  function open(n) {
    slot = n; data = fresh(); locked = false;
    try {
      const raw = localStorage.getItem(inSlot(SAVE_KEY, n));
      if (!raw) return;
      const d = parse(raw), ok = upgrade(d);
      if (ok) data = ok;
      else if (isNewer(d)) locked = true; // made by a newer version: leave it alone
      else localStorage.setItem(inSlot(SAVE_KEY, n) + '-damaged', raw); // keep a copy instead of throwing it away
    } catch (e) { working = false; }
  }
  try { slot = [1, 2, 3].find(n => String(n) === localStorage.getItem(SLOT_KEY)) || 1; } catch (e) {}
  open(slot);

  function store() {
    if (locked) return false;
    try { localStorage.setItem(inSlot(SAVE_KEY, slot), JSON.stringify(data)); return working = true; } catch (e) { return working = false; }
  }
  // Always change the save through here. It starts from what is on the device,
  // so a second tab left open can never overwrite newer tokens with old ones.
  function change(edit) {
    try {
      const d = parse(localStorage.getItem(inSlot(SAVE_KEY, slot))), ok = upgrade(d);
      if (ok) data = ok; else if (isNewer(d)) locked = true;
    } catch (e) {}
    edit(data);
    return store();
  }
  function use(n) { open(n); try { localStorage.setItem(SLOT_KEY, n); } catch (e) {} store(); }
  // What a slot holds, without opening it.
  function peek(n) {
    try {
      const raw = localStorage.getItem(inSlot(SAVE_KEY, n)), d = parse(raw);
      return { data: upgrade(d) || fresh(), newer: isNewer(d), empty: !raw && !gameKeys(n).some(k => localStorage.getItem(k)) };
    } catch (e) { return { data: n === slot ? data : fresh(), newer: false, empty: n !== slot }; }
  }
  function erase(n) {
    try { for (const k of [inSlot(SAVE_KEY, n), ...gameKeys(n)]) localStorage.removeItem(k); } catch (e) {}
    if (n === slot) { open(n); store(); }
  }
  // A game's own save in the slot being played. Only for backup codes.
  const readGame = key => { try { return parse(localStorage.getItem(inSlot(key, slot))); } catch (e) { return null; } };
  function writeGame(key, d) {
    try { if (d) localStorage.setItem(inSlot(key, slot), JSON.stringify(d)); else localStorage.removeItem(inSlot(key, slot)); return true; }
    catch (e) { return working = false; }
  }
  return { get data() { return data; }, get slot() { return slot; }, working: () => working, change, use, peek, erase, upgrade, readGame, writeGame };
})();
