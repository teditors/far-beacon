// The size of a town's ground (commission 16): a hamlet is small and a city large, everything of it lies inside its own ground, and there is a way everywhere.
const { R } = require('./lib.js');
const W = 36,
  bad = [];
const need = (ok, text) => ok || bad.length > 30 || bad.push(text);
const at = {};
let common = 0,
  walls = 0;
for (let seed = 1; seed <= 90; seed++) {
  const s = R.newGame(seed);
  for (const t of R.allTowns(s).slice(0, 4)) {
    const id = t.id || 'town',
      rec = s.areas[id];
    if (!rec) continue;
    const m = R.mapOf(s, id),
      T = m.terrain,
      G = R.groundOf(rec),
      who = 'seed ' + seed + ', ' + id + ', a ' + t.size,
      B = R.buildingsOf(s, id),
      size = (at[t.size] = at[t.size] || { n: 0, wide: 0, houses: 0 });
    size.n++;
    size.wide += G.hi - G.lo + 1;
    size.houses += B.length;
    need(rec.ground >= 9 && rec.ground <= 18, who + ': no ground of its own');
    for (const b of B)
      need(Math.min(b.x0, b.y0) >= G.lo + 2 && Math.max(b.x1, b.y1) <= G.hi - 2, who + ': a house out on the common');
    // the wall goes round the ground, with a gate to the south, and nothing is built outside it
    let gates = 0;
    for (let i = 0; i < W * W; i++) {
      const x = i % W,
        y = Math.floor(i / W),
        edge = R.onEdge(G, x, y);
      if (edge && m.sites[i] && m.sites[i].kind === 'gate') gates++;
      if (rec.walled && edge) need(T[i] === R.WALL || (m.sites[i] && m.sites[i].kind === 'gate'), who + ': a hole in the wall');
      if (Math.min(x, y) < G.lo || Math.max(x, y) > G.hi)
        need(T[i] === R.FLOOR && (!m.sites[i] || m.sites[i].kind === 'cellar'), who + ': something built on the common'); // (an old cellar may lie under a field)
    }
    if (rec.walled) walls++, need(gates >= 2 && T[G.hi * W + 18] === R.FLOOR, who + ': no way in from the south');
    // what stands on the common leaves the ways in clear, and there is a way from the south edge to every door and every free tile
    const C = R.commonOf(s, id),
      solid = new Set(C.map((q) => q.y * W + q.x));
    common += C.length;
    for (const q of C) {
      need(Math.min(q.x, q.y) < G.lo || Math.max(q.x, q.y) > G.hi, who + ': a ' + q.kind + ' in the street');
      need(Math.min(Math.abs(q.x - 18), Math.abs(q.y - 18)) > 1, who + ': a ' + q.kind + ' in the way');
      need(R.standsIn(s, id).has(q.y * W + q.x), who + ': one walks through a ' + q.kind);
    }
    need(JSON.stringify(R.commonOf(s, id)) === JSON.stringify(C), who + ': another common');
    const seen = new Set([35 * W + 18]),
      todo = [...seen];
    while (todo.length) {
      const k = todo.pop();
      for (const j of [k - W, k + W, k % W ? k - 1 : -1, k % W < W - 1 ? k + 1 : -1])
        if (j >= 0 && j < W * W && !seen.has(j) && T[j] === R.FLOOR && !solid.has(j)) seen.add(j), todo.push(j);
    }
    for (const b of B) need(seen.has(b.door.oy * W + b.door.ox), who + ': no way to a door');
    for (let i = 0; i < W * W; i++)
      if (T[i] === R.FLOOR && !solid.has(i)) need(seen.has(i), who + ': shut in at ' + (i % W) + ',' + Math.floor(i / W));
    // nobody who lives there stands in a haystack
    if (seed % 6 === 0)
      for (let h = 0; h < 48; h += 1.5) {
        s.time = 1440 + h * 60;
        for (const { w } of R.peopleIn(s, id)) need(!solid.has(w.y * W + w.x), who + ': somebody in a tree');
      }
  }
}
const mean = (k, f) => at[k][f] / at[k].n;
need(mean('hamlet', 'wide') < 25 && mean('hamlet', 'wide') < mean('village', 'wide') && mean('village', 'wide') < mean('town', 'wide') - 3 && mean('town', 'wide') < mean('city', 'wide') && mean('city', 'wide') === 36, 'the sizes do not differ'); // prettier-ignore
need(mean('city', 'houses') > 1.9 * mean('hamlet', 'houses'), 'a city has few houses');
need(walls > 10, 'hardly a wall');
// switched off, and in a world made before, towns are as they were
{
  const s = R.newGame(6, { ground: true });
  need(!s.areas.town.ground && !R.commonOf(s, 'town').length, 'the switch does nothing');
}
if (bad.length) {
  console.log('problems with the ground of towns:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('ground ok: ' + Object.keys(at).map((k) => k + ' ' + mean(k, 'wide').toFixed(0) + ' tiles, ' + mean(k, 'houses').toFixed(1) + ' houses').join('; ') + '; ' + common + ' things on commons, ' + walls + ' walls'); // prettier-ignore
