/* Reading the script as a player would, for the tests and for the bot that reads (READ=1 in playtest.js): what each sign
   could stand for, from the places it was met, and nothing else. */
const { Rules: R } = require('./lib');
const C = R.C;
// The words a line met on this kind of place could be saying (null: nothing to go by).
function shownBy(kind, l, t) {
  let shown = null;
  if (l.scene) {
    const sc = C.script.scenes.find((x) => x.id === l.scene);
    shown = sc.t.concat(sc.also || []);
  } else if (l.name) shown = ['building', 'house', 'door'];
  else if (l.jars) shown = ['gift'].concat(t);
  else if (l.way)
    shown = t; // (‘road’ or ‘go’ would be on every one of them, and no sign but the way changes)
  else if (!l.claim && !l.axis && !l.text)
    shown = { spring: ['water'], well: ['water'], cave: ['cave', 'hill', 'under', 'door'], cache: ['gift', 'stone'] }[kind];
  if (t.length === 1 && t[0] === 'foul') shown = ['water', 'foul', 'bad'];
  return shown ? new Set(shown) : null;
}
/* Work the signs out: each can be only a word that every place it was met allows, that no other sign has, and whose
   picture was never shown without it. Counting strokes speak for themselves. E: [{ t, shown, scene }]; done: known already */
function solve(E, L, known) {
  const done = Object.assign({}, known);
  for (let on = true; on; ) {
    on = false;
    const taken = new Set(Object.values(done));
    for (const id of L.ids) {
      if (done[id]) continue;
      if (L.by[id].n && L.by[id].n < 5) {
        done[id] = id;
        on = true;
        break;
      }
      const seen = E.filter((e) => e.t.includes(id));
      if (!seen.length) continue;
      let can = [...seen[0].shown].filter((w) => !taken.has(w) && seen.every((e) => e.shown.has(w)));
      can = can.filter((w) => !E.some((e) => e.scene && !e.t.includes(id) && e.t.includes(w)));
      const p = L.by[id].parts;
      if (p && p.every((q) => done[q])) can = can.filter((w) => L.by[w].parts); // made of two signs, so not a plain word
      if (can.length === 1) {
        done[id] = can[0];
        on = true;
        break;
      }
    }
  }
  return done;
}

/* ---------- the bot that reads ---------- */
// What it makes of its notebook now: guesses go in as a player's would.
function think(s) {
  const b = R.notebook(s),
    L = R.lexicon(s),
    E = [];
  for (const id in b.n)
    for (const l of b.n[id].l) {
      const t = l.t.split(' '),
        shown = shownBy(b.n[id].d, l, t);
      if (shown) E.push({ t, shown, scene: l.scene });
    }
  const known = {};
  for (const id in b.k) known[id] = id;
  const met = new Set(Object.values(b.n).flatMap((n) => n.l.flatMap((l) => l.t.split(' ')))),
    got = solve(E, L, known);
  for (const id in got) if (!b.k[id] && met.has(id) && b.g[id] !== got[id]) R.guessSign(s, id, got[id]);
}
const sure = (s, w) => !!R.notebook(s).k[w] || R.notebook(s).g[w] === w;
const canOpen = (s, d) => !R.sealOpen(s, d.id) && d.t.every((w) => sure(s, w));
// Somewhere worth a few steps out of the way, or null: { x, y, k }
function detour(s, stats, far) {
  const p = s.player,
    tried = (stats.tried = stats.tried || {}),
    out = [],
    b = R.notebook(s);
  const add = (k, reach) => {
    const x = k % 36,
      y = Math.floor(k / 36),
      d = Math.abs(x - p.x) + Math.abs(y - p.y);
    if (d && d <= reach && (tried[s.area + k] || 0) < 15) out.push({ x, y, k, d });
  };
  for (const m of R.marksIn(s, s.area)) {
    const st = s.sites[m.k];
    if (!st || !st.seen || m.kind === 'slab') continue;
    if (!b.n[m.id]) add(m.k, far);
    else if (m.door && canOpen(s, m.door)) add(m.k, far * 3);
  }
  for (const h of R.hiddenIn(s, s.area))
    if (!b.f[h.id] && s.sites[h.k] && s.sites[h.k].slab && s.sites[h.k].seen) add(h.k, far * 2);
  const best = out.sort((a, c) => a.d - c.d)[0] || null;
  if (best) tried[s.area + best.k] = (tried[s.area + best.k] || 0) + 1;
  return best;
}
// What there is to read or open where it stands. Returns true if it did something.
function here(s, stats) {
  const ids = R.actions(s).map((a) => a.id),
    k = s.player.y * 36 + s.player.x,
    mk = R.marksIn(s, s.area).find((m) => m.k === k && m.kind !== 'slab'),
    count = (what) => (stats[what] = (stats[what] || 0) + 1),
    notes = Object.keys(R.notebook(s).n).length;
  // (a single sign is copied by itself as one comes up to it)
  if (notes !== stats.copied) {
    stats.copied = notes;
    think(s);
  }
  if (ids.includes('liftSlab')) return count('slabs'), R.liftSlab(s);
  if (!mk || !ids.includes('readMarks')) return false;
  if (!R.notebook(s).n[mk.id]) {
    R.readMarks(s);
    return true;
  }
  if (mk.door && canOpen(s, mk.door)) return count('doors'), R.trySeal(s, mk.door.answer);
  return false;
}
module.exports = { shownBy, solve, think, detour, here };
