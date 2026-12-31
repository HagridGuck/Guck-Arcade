/* The arcade's save file. Rules: never lose progress, and never guess.
   To change the format: raise SAVE_VERSION and add a step to MIGRATE that upgrades the version before it. */
const SAVE_KEY = 'guck-arcade-save', SAVE_VERSION = 1;
const MIGRATE = { /* 1: old => ({ ...old, newThing: 0 }) */ };

const Save = (() => {
  const whole = n => Number.isFinite(n) ? Math.max(0, Math.min(1e9, Math.floor(n))) : 0;
  const fresh = () => ({ v: SAVE_VERSION, tokens: 0, x: null, y: null });

  // Returns a usable save, or null if this is not one we understand.
  function upgrade(d) {
    if (!d || typeof d !== 'object' || !Number.isInteger(d.v) || d.v < 1 || d.v > SAVE_VERSION) return null;
    while (d.v < SAVE_VERSION) d = { ...MIGRATE[d.v](d), v: d.v + 1 };
    return { ...fresh(), ...d, tokens: whole(d.tokens) };
  }

  let data = fresh(), locked = false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      let d = null; try { d = JSON.parse(raw); } catch (e) {}
      const ok = upgrade(d);
      if (ok) data = ok;
      else if (d && d.v > SAVE_VERSION) locked = true; // made by a newer version: leave it alone
      else localStorage.setItem(SAVE_KEY + '-damaged', raw); // keep a copy instead of throwing it away
    }
  } catch (e) {}

  function store() {
    if (locked) return false;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  }

  const sum = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 46656, 7).toString(36);
  function code() {
    const body = btoa(JSON.stringify({ ...data, x: null, y: null }));
    return 'GA1.' + sum(body) + '.' + body;
  }
  function load(text) {
    const [tag, check, body] = text.replace(/\s+/g, '').split('.');
    if (tag !== 'GA1' || !body || sum(body) !== check) return false;
    let d; try { d = upgrade(JSON.parse(atob(body))); } catch (e) { return false; }
    if (!d) return false;
    data = { ...d, x: data.x, y: data.y }; locked = false;
    return store();
  }
  return { get data() { return data; }, store, code, load };
})();
