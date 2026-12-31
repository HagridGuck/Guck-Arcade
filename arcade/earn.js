/* Earning tokens. Games report what happened, and only the arcade decides what it pays. */
const listFor = game => CHALLENGES[game] || [], paid = (game, c) => Save.data.paid[game + '/' + c.id] === true;

/* ---------- one-time challenges ---------- */
function report(game, id, value) {
  const c = listFor(game).find(c => c.id === id), key = game + '/' + id;
  if (!c || !Number.isFinite(value) || value < 0) return;
  let won = false;
  Save.change(d => {
    d.best[key] = c.under && Number.isFinite(d.best[key]) ? Math.min(d.best[key], value) : value;
    if (d.paid[key] !== true && (c.under ? value < c.under : value >= c.goal)) { d.paid[key] = won = true; d.tokens += c.tokens; }
  });
  showTokens();
  if (won) toast('Challenge complete!', c.text, c.tokens);
}

/* ---------- the display case: which cards are on show, and what they add ---------- */
const Display = {
  // only cards the player still owns, each one once
  cards: (d = Save.data) => [...new Set(d.shown)].map(id => CARDS.find(k => k.id === id)).filter(k => k && d.cards[k.id]).slice(0, DISPLAY.spots),
  bonus: (d = Save.data) => Math.min(DISPLAY.max, Display.cards(d).reduce((n, k) => n + (DISPLAY.bonus[k.rarity] || 0), 0)),
  set(ids) { Save.change(d => { d.shown = ids; d.shown = Display.cards(d).map(k => k.id); }); Room.redraw('case'); }
};

/* ---------- daily challenges: one from each group, new at midnight on this phone ---------- */
const Daily = (() => {
  const all = DAILY.groups.flat();
  const today = () => { const n = new Date(); return Math.floor((n - n.getTimezoneOffset() * 6e4) / 864e5); };
  const pick = day => DAILY.groups.map((g, i) => g[(i ? Math.floor(day / DAILY.groups[0].length) * (i % 2) + day : day) % g.length].id);
  const fresh = day => ({ day, ids: pick(day), n: {}, paid: {} });
  // Call inside Save.change. Keeps today's goals, or starts new ones.
  // One day ahead is allowed, so flying west does not hand out a second set.
  function roll(d) {
    const day = today(), q = d.daily;
    if (!q || (q.day !== day && q.day !== day + 1) || !q.ids.every(id => all.some(g => g.id === id))) d.daily = fresh(day);
    return d.daily;
  }
  const goals = q => q.ids.map(id => { const g = all.find(g => g.id === id); return { ...g, n: Math.min(g.goal, q.n[id] || 0), done: q.paid[id] === true }; });
  function current() { let q; Save.change(d => { q = roll(d); }); return { goals: goals(q), all: q.paid.all === true }; }
  function count(game, event, by) {
    const won = [];
    Save.change(d => {
      const q = roll(d);
      for (const g of goals(q)) if (g.game === game && g.event === event && !g.done) {
        q.n[g.id] = Math.min(g.goal, g.n + by);
        if (q.n[g.id] >= g.goal) { q.paid[g.id] = true; d.tokens += DAILY.each; won.push(['Daily challenge complete!', g.text, DAILY.each]); }
      }
      if (!q.paid.all && q.ids.every(id => q.paid[id])) { const extra = Display.bonus(d); q.paid.all = true; d.tokens += DAILY.all + extra; won.push(['All dailies complete!', extra ? `Includes ${extra} from your display case` : 'Bonus for finishing all three', DAILY.all + extra]); }
    });
    won.forEach(w => toast(...w));
  }
  return { current, count, fresh };
})();
// Something that just happened in a game, such as a bug defeated or a stage cleared.
function happened(game, event, by) {
  if (typeof event !== 'string' || !Number.isInteger(by) || by < 1 || by > 1000) return;
  if (event === 'clear') { Save.change(d => { d.tokens += CLEAR_TOKENS; }); toast('Stage clear!', 'Nice work', CLEAR_TOKENS); }
  Daily.count(game, event, by);
  showTokens();
}

/* ---------- the message that drops in at the top ---------- */
const toasts = [];
function toast(head, text, tokens) { toasts.push([head, text, tokens]); if (toasts.length === 1) nextToast(); }
function nextToast() {
  if (!toasts.length) return;
  const [head, text, tokens] = toasts[0], t = $('toast');
  $('toastHead').textContent = head; $('toastText').textContent = text; $('toastPay').textContent = '+' + tokens; t.classList.add('on');
  setTimeout(() => { t.classList.remove('on'); setTimeout(() => { toasts.shift(); nextToast(); }, 300); }, toasts.length > 1 ? 1500 : 2600);
}

/* ---------- the Challenges page ---------- */
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function showChallenges() {
  const row = (done, text, small, pay, n, goal) => `<article class="${done ? 'done' : ''}"><div><b>${text}</b>${small ? `<small>${small}</small>` : ''}${goal > 1 && !done ? `<progress max="${goal}" value="${n}"></progress>` : ''}</div><span>${done ? 'Done' : '+' + pay}</span></article>`;
  const extra = Display.bonus(), day = Daily.current(), left = day.goals.filter(g => !g.done).length;
  $('goals').innerHTML = '<h2>Today</h2>' + day.goals.map(g => row(g.done, g.text, !g.done && g.goal > 1 && `${g.n}/${g.goal}`, DAILY.each, g.n, g.goal)).join('') +
    row(day.all, 'Finish all three', day.all ? 'New challenges at midnight' : `${left} to go. ${extra ? `Includes ${extra} from your display case. ` : ''}New challenges at midnight`, DAILY.all + extra) +
    CABINETS.filter(k => k.url && listFor(k.id).length).map(k => `<h2>${k.name}</h2>` + listFor(k.id).map(c => {
      const done = paid(k.id, c), n = Save.data.best[k.id + '/' + c.id], has = Number.isFinite(n), at = Math.min(c.goal, has ? n : 0);
      return row(done, c.text, [!done && c.note, c.goal > 1 && !done && `${at}/${c.goal}`, c.under && has && `Best time ${clock(n)}`].filter(Boolean).join('. '), c.tokens, at, c.goal);
    }).join('')).join('');
  page('challenges');
}
