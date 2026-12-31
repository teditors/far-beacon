// Kinds of town, and what stands between the houses (commission 17, rules/towncorners.js): every kind for every people it suits. From the square one can walk to every door,
// every seat and both ends of every street; every seat looks at something; nobody is set down in the water; sitting and reading work; the words are said once.
const { Rules: R } = require('./lib');
const need = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const W = 36,
  X = R.C.townCorners,
  NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // prettier-ignore
let towns = 0,
  seats = 0,
  most = 0;
const count = {},
  looks = {},
  told = {};
function look(s, id) {
  const k = R.cornersOf(s, id);
  if (!k) return;
  const who = 'seed ' + s.seed + ', ' + id + ' (' + k.sort + '): ',
    map = R.mapOf(s, id),
    t = R.townById(s, id),
    stands = new Set(),
    at = (x, y) => y * W + x;
  towns++;
  count[k.sort || 'none'] = (count[k.sort || 'none'] || 0) + 1;
  most = Math.max(most, k.things.length);
  need(JSON.stringify(R.cornersOf(s, id)) === JSON.stringify(k), who + 'not the same twice');
  for (const b of k.water) for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) stands.add(at(x, y));
  const own = new Set();
  for (const q of k.things) {
    need(q.kind === 'onbridge' || (!own.has(at(q.x, q.y)) && !stands.has(at(q.x, q.y))), who + 'two things on one tile, ' + q.kind + ' at ' + q.x + ',' + q.y);
    own.add(at(q.x, q.y));
    if (q.kind !== 'onbridge') need(map.terrain[at(q.x, q.y)] === 7, who + 'a ' + q.kind + ' in a house');
    else need(k.water.some((b) => q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1), who + 'a house on the bridge, not over the water');
  }
  for (const q of k.things) stands.add(at(q.x, q.y));
  const seen = new Set([at(18, 19)]),
    todo = [[18, 19]];
  need(!stands.has(at(18, 19)), who + 'something on the square itself');
  while (todo.length) {
    const [x, y] = todo.pop();
    for (const [dx, dy] of NEXT) {
      const u = x + dx,
        v = y + dy,
        q = at(u, v);
      if (u < 0 || v < 0 || u >= W || v >= W || seen.has(q) || stands.has(q) || map.terrain[q] !== 7) continue;
      seen.add(q);
      todo.push([u, v]);
    }
  }
  for (const b of R.buildingsOf(s, id)) {
    need(!stands.has(at(b.door.ox, b.door.oy)), who + 'something before the door of the ' + b.kind);
    need(seen.has(at(b.door.ox, b.door.oy)), who + 'no way to the door of the ' + b.kind);
  }
  for (const [x, y] of [[18, k.lo + 1], [18, k.hi - 1], [k.lo + 1, 18], [k.hi - 1, 18]]) need(map.terrain[at(x, y)] !== 7 || seen.has(at(x, y)), who + 'a street that goes nowhere'); // prettier-ignore
  const n = k.things.filter((q) => q.kind === 'bench');
  if (t.size === 'town' || t.size === 'city') need(n.length >= 2, who + 'nowhere to sit');
  for (const q of n) {
    seats++;
    const f = [q.x + Math.round(Math.sin(q.ry)), q.y + Math.round(Math.cos(q.ry))];
    if (q.at === 'water') need(k.water.some((b) => f[0] >= b.x0 && f[0] <= b.x1 && f[1] >= b.y0 && f[1] <= b.y1), who + 'a seat by the water that does not look at it'); // prettier-ignore
    else need(seen.has(at(...f)), who + 'a seat that looks at a wall');
    if (q.at) {
      looks[q.at] = (looks[q.at] || 0) + 1;
      if (q.at !== 'water') need(k.things.some((o) => o.kind === q.at && Math.abs(o.x - q.x) + Math.abs(o.y - q.y) <= 4), who + 'a seat whose ' + q.at + ' is not there'); // prettier-ignore
    }
  }
  return { k, seen };
}
// each kind, asked for, for each people whom it suits
for (const folk in X.leans)
  for (const sort in X.leans[folk])
    for (const seed of [3, 8]) {
      const s = R.newGame(seed, {}, { folk, sort, wander: 1 }),
        all = ['town'].concat((s.towns || []).filter((t) => t.id && s.areas[t.id]).map((t) => t.id));
      let done = 0;
      for (const id of all) {
        const l = look(s, id);
        if (!l || l.k.sort !== sort) continue;
        done++;
        if (done > 1) continue;
        // sit down, and read
        R.setGodMode(s, true);
        R.jumpTo(s, R.places(s).find((p) => p.group === 'Towns' && [id, 'town:' + id].includes(p.id)).id);
        need(s.area === id, 'cannot come into ' + id);
        R.move(s, 0, -1);
        told[sort] = s.log.some((x) => x.msg.includes(X.kinds.find((q) => q.id === sort).come)) || told[sort];
        for (const [kind, act] of [['bench', 'sitHere'], ['read', 'readWall']]) {
          const q = l.k.things.find((o) => (kind === 'read' ? o.read : o.kind === kind));
          if (!q) continue;
          const by = NEXT.map(([dx, dy]) => [q.x + dx, q.y + dy]).find(([x, y]) => l.seen.has(y * W + x));
          need(by, 'seed ' + seed + ' ' + sort + ': cannot come near the ' + kind);
          [s.player.x, s.player.y] = by;
          const a = R.actions(s);
          need(a.some((o) => o.id === act), 'seed ' + seed + ' ' + sort + ': nothing to do at the ' + kind); // prettier-ignore
          const n = s.log.length + s.time;
          need(R[act](s), 'seed ' + seed + ' ' + sort + ': ' + act);
          need(s.log.length + s.time !== n || s.log.length >= 40, act + ' says nothing');
          // and it is not walked through
          [s.player.x, s.player.y] = by;
          R.move(s, q.x - by[0], q.y - by[1]);
          need(!(s.player.x === q.x && s.player.y === q.y), 'seed ' + seed + ' ' + sort + ': walked through the ' + kind);
        }
      }
      if (sort !== 'landing') need(done, 'seed ' + seed + ': no ' + sort + ' of the ' + folk);
    }
// and as worlds come
for (let seed = 1; seed <= 40; seed++) {
  const s = R.newGame(seed);
  for (const id in s.areas) if (s.areas[id].kind === 'town') look(s, id);
  const off = R.newGame(seed, { corners: 1 });
  if (seed < 4) for (const id in off.areas) need(!off.areas[id].sort && !R.cornersOf(off, id), 'the switch: something is there all the same');
}
for (const q of X.kinds) need(count[q.id], 'no town of the kind ' + q.id);
for (const q of X.kinds) need(told[q.id], 'not a word on walking into a ' + q.id);
console.log('corners ok: ' + towns + ' towns ' + JSON.stringify(count) + ', ' + seats + ' seats looking at ' + JSON.stringify(looks) + ', at most ' + most + ' things in one');
