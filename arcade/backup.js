/* Backup codes: everything in one save slot, packed small enough to type by hand.
   A code is GA2, then numbered sections squeezed into letters and numbers, then a 4-character typo check.
   To save something new, add it to the END of a section or add a new section number.
   Older codes then read it as zero. Never change what is already here, or old codes break. */
const Backup = (() => {
  const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0 or 1: too easy to mix up
  const BB = 'basement-brawlers', HEROES = ['james', 'jared', 'cedes', 'coco'], UPGRADES = ['dmg', 'spd', 'atk', 'hp', 'cd', 'jump'];
  const everyChallenge = () => Object.entries(CHALLENGES).flatMap(([game, list]) => list.map(c => ({ ...c, key: game + '/' + c.id })));
  const clamp = (n, max) => Math.max(0, Math.min(max, Math.floor(Number(n)) || 0));

  /* ---- numbers to bits and back. `size` is for numbers of any size: their length comes first ---- */
  function writer() {
    let bits = '';
    const w = { put: (n, len) => { bits += clamp(n, 2 ** len - 1).toString(2).padStart(len, '0'); return w; },
      size: n => { n = clamp(n, 2 ** 31 - 1); const len = n ? n.toString(2).length : 0; w.put(len, 5); if (len) w.put(n, len); return w; },
      section: (id, inner) => { const s = writer(); inner(s); if (s.bits.length) { w.put(id, 4).put(s.bits.length, 12); bits += s.bits; } return w; },
      get bits() { return bits; } };
    return w;
  }
  function reader(bits) {
    let at = 0;
    const r = { get: len => { const s = bits.slice(at, at += len).padEnd(len, '0'); return len ? parseInt(s, 2) : 0; },
      size: () => r.get(r.get(5)), cut: len => { if (at + len > bits.length) throw Error('short'); return reader(bits.slice(at, at += len)); }, more: () => at < bits.length };
    return r;
  }
  const typoCheck = text => { let h = 2166136261; for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); h = (h ^ h >>> 20) & 0xfffff; return [15, 10, 5, 0].map(s => LETTERS[h >> s & 31]).join(''); };

  /* ---- sections: 1 arcade, 2 Basement Brawlers, 3 best times, 4 cards, 5 packs since an ultra, 6 today's dailies, 7 display case, 8 free packs and decorations, 9 outfits, 10 Didley Hop ---- */
  function make() {
    const d = Save.data, w = writer(), list = everyChallenge();
    w.section(1, s => {
      s.size(d.tokens);
      const top = Math.max(0, ...list.filter(c => d.paid[c.key] === true).map(c => c.n));
      s.put(top, 8); for (let n = 1; n <= top; n++) s.put(list.some(c => c.n === n && d.paid[c.key] === true) ? 1 : 0, 1);
    });
    const b = Save.readGame('bb-save');
    if (b) w.section(2, s => {
      s.size(b.coins).put(b.cleared, 6);
      for (const h of HEROES) for (const u of UPGRADES) s.put((b.heroUp ? b.heroUp[h] : b.up)?.[u], 4);
      for (const u of UPGRADES) s.put(b.team?.[u], 3);
      s.size(b.bugs);
    });
    w.section(3, s => { for (const c of list) if (c.under && d.best[c.key] > 0) s.put(c.n, 8).size(Math.round(d.best[c.key] * 10)); });
    const top = Math.max(0, ...CARDS.filter(k => d.cards[k.id]).map(k => k.n));
    w.section(4, s => { for (let n = 1; n <= top; n++) { const k = CARDS.find(k => k.n === n), own = k ? d.cards[k.id] || 0 : 0; s.put(own ? 1 : 0, 1); if (own) { s.put(own > 1 ? 1 : 0, 1); if (own > 1) s.size(own); } } });
    w.section(5, s => { for (const t of SETS) if (d.dry[t.id]) s.put(t.n, 4).put(d.dry[t.id], 5); });
    const q = d.daily; // so that loading a code cannot hand out the same day's tokens twice
    if (q) w.section(6, s => { s.size(q.day).put(q.paid.all, 1); for (const id of q.ids) s.put(q.paid[id], 1).size(q.n[id]); });
    w.section(7, s => { for (const k of Display.cards()) s.put(k.n, 8); });
    const won = Math.max(0, ...DECOR.filter(k => k.id in d.decor).map(k => k.n));
    if (won || d.freePacks) w.section(8, s => { s.size(d.freePacks); for (let n = 1; n <= won; n++) { const k = DECOR.find(k => k.n === n), has = k && k.id in d.decor; s.put(has ? 1 : 0, 1); if (has) s.put(d.decor[k.id] ? 1 : 0, 1); } });
    const worn = Math.max(0, ...OUTFITS.filter(k => d.outfits[k.id]).map(k => k.n));
    if (worn) w.section(9, s => { s.put(OUTFITS.find(k => k.id === d.wearing)?.n || 0, 8).put(worn, 8); for (let n = 1; n <= worn; n++) s.put(OUTFITS.some(k => k.n === n && d.outfits[k.id]) ? 1 : 0, 1); });
    const h = Save.readGame('didley-save');
    if (h) w.section(10, s => { s.size(h.best).size(h.bonks).size(h.lines).size(h.power); });
    let text = ''; for (let i = 0; i < w.bits.length; i += 5) text += LETTERS[parseInt(w.bits.slice(i, i + 5).padEnd(5, '0'), 2)];
    return 'GA2-' + (text + typoCheck(text)).match(/.{1,4}/g).join('-');
  }

  // Reads any kind of code. Returns { arcade, game } with the parts it holds, or null.
  function read(raw) {
    try {
      const old = raw.replace(/\s+/g, '').split('.');
      if (old[0] === 'GA1' || old[0] === 'BB1') {
        const [tag, check, body] = old;
        if (!body || [...body].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 46656, 7).toString(36) !== check) return null;
        const d = JSON.parse(atob(body));
        if (tag === 'GA1') { const arcade = Save.upgrade(d); return arcade && { kind: 'arcade', arcade }; }
        const pick = (o, max) => Object.fromEntries(UPGRADES.map(u => [u, clamp(o?.[u], max)]));
        return { kind: 'game', game: { coins: clamp(d.c, 1e9), heroUp: Object.fromEntries(HEROES.map(h => [h, pick(d.h?.[h], 10)])), team: pick(d.t, 5), cleared: clamp(d.s, 2), bugs: 'b' in d ? clamp(d.b, 1e9) : clamp(Save.readGame('bb-save')?.bugs, 1e9) } };
      }
      const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!clean.startsWith('GA2') || clean.length < 8) return null;
      const text = clean.slice(3, -4); if (typoCheck(text) !== clean.slice(-4)) return null;
      const r = reader([...text].map(ch => LETTERS.indexOf(ch).toString(2).padStart(5, '0')).join('')), list = everyChallenge();
      const out = { kind: 'all', arcade: { v: SAVE_VERSION, tokens: 0, paid: {}, best: {}, cards: {}, dry: {}, daily: null, shown: [], decor: {}, freePacks: 0, outfits: {}, wearing: null }, game: null };
      for (let id; r.more() && (id = r.get(4));) {
        const s = r.cut(r.get(12));
        if (id === 1) { out.arcade.tokens = s.size(); const top = s.get(8); for (let n = 1; n <= top; n++) if (s.get(1)) { const c = list.find(c => c.n === n); if (c) out.arcade.paid[c.key] = true; } }
        else if (id === 2) {
          const g = out.game = { coins: s.size(), cleared: s.get(6), heroUp: {}, team: {}, bugs: 0 };
          for (const h of HEROES) { g.heroUp[h] = {}; for (const u of UPGRADES) g.heroUp[h][u] = Math.min(10, s.get(4)); }
          for (const u of UPGRADES) g.team[u] = Math.min(5, s.get(3));
          g.bugs = s.size(); out.arcade.best[BB + '/bugs'] = g.bugs;
        }
        else if (id === 3) while (s.more()) { const n = s.get(8), v = s.size() / 10, c = list.find(c => c.n === n); if (c) out.arcade.best[c.key] = v; }
        else if (id === 4) for (let n = 1; s.more(); n++) { if (!s.get(1)) continue; const own = s.get(1) ? s.size() : 1, k = CARDS.find(k => k.n === n); if (k) out.arcade.cards[k.id] = own; }
        else if (id === 5) while (s.more()) { const n = s.get(4), v = s.get(5), t = SETS.find(t => t.n === n); if (t) out.arcade.dry[t.id] = v; }
        else if (id === 6) {
          const q = out.arcade.daily = Daily.fresh(s.size()); if (s.get(1)) q.paid.all = true;
          for (const id of q.ids) { if (s.get(1)) q.paid[id] = true; const n = s.size(); if (n) q.n[id] = n; }
        }
        else if (id === 7) while (s.more()) { const n = s.get(8), k = CARDS.find(k => k.n === n); if (k) out.arcade.shown.push(k.id); }
        else if (id === 8) { out.arcade.freePacks = s.size(); for (let n = 1; s.more(); n++) { if (!s.get(1)) continue; const on = s.get(1) === 1, k = DECOR.find(k => k.n === n); if (k) out.arcade.decor[k.id] = on; } }
        else if (id === 9) { const on = s.get(8), top = s.get(8); for (let n = 1; n <= top; n++) { const k = OUTFITS.find(k => k.n === n); if (s.get(1) && k) { out.arcade.outfits[k.id] = true; if (n === on) out.arcade.wearing = k.id; } } }
        else if (id === 10) {
          const g = out.didley = { v: 1, best: s.size(), bonks: s.size(), lines: s.size(), power: s.size() };
          out.arcade.best['didley-hop/bonks'] = g.bonks;
          for (const c of list) if (c.key.startsWith('didley-hop/climb-')) out.arcade.best[c.key] = g.best;
        }
        else return null; // from a newer version: refuse, rather than load half of it
      }
      return out;
    } catch (e) { return null; }
  }
  const check = text => read(text)?.kind || null;
  function load(text) {
    const got = read(text); if (!got) return false;
    // the arcade goes first: if that cannot be saved, nothing else is touched
    if (got.arcade && !Save.change(d => { d.tokens = got.arcade.tokens; d.paid = got.arcade.paid; d.best = got.arcade.best; d.cards = got.arcade.cards; d.dry = got.arcade.dry; d.daily = got.arcade.daily; d.shown = got.arcade.shown; d.decor = got.arcade.decor; d.freePacks = got.arcade.freePacks; d.outfits = got.arcade.outfits; d.wearing = got.arcade.wearing; d.intro = true; })) return false;
    if (got.kind === 'arcade') return true;
    // codes made before Didley Hop have no section 10, and leave its progress alone
    if (got.didley && !Save.writeGame('didley-save', got.didley)) return false;
    return Save.writeGame('bb-save', got.game);
  }
  return { make, check, load };
})();
