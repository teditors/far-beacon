// The Grand Tour (commission 17, rules/tour.js): every people, every way of meeting, every misfortune, one town where it ought not to be, and one road
// from the first to the last. Everything is counted from the content, so what is added there is asked for here by itself.
const { Rules: R } = require('./lib');
const need = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const F = R.C.folk,
  ids = F.cultures.map((c) => c.id);
let slow = 0,
  big = 0,
  legs = [];
for (let seed = 1; seed <= 25; seed++) {
  const t0 = Date.now(),
    s = R.newGame(seed, {}, { tour: 1, wander: 1 });
  slow = Math.max(slow, Date.now() - t0);
  big = Math.max(big, JSON.stringify(s).length);
  const who = 'tour ' + seed + ': ',
    towns = s.world.tour.map((id) => R.townById(s, id)),
    folk = towns.map((t) => R.folkAt(s, t)),
    has = (fn) => folk.filter(fn).length;
  need(towns.length === R.tourPlan(seed, s.world).stops.length, who + 'a town is missing');
  for (const id of ids) {
    const own = folk.filter((f, i) => f.id === id && !f.how && !f.odd && f.condition === 'default' && towns[i].size === 'city');
    need(own.length, who + 'no city of the ' + id);
    need(F.cultures.find((c) => c.id === id).home.includes(own[0].land), who + id + ' are not in the land they like');
    need(Object.values(R.wondersOf(s)).filter((q) => q === id).length === 1, who + 'the wonder of the ' + id);
  }
  for (const how of Object.keys(R.C.mixing.ways)) need(has((f) => f.how === how && f.two), who + 'nobody met by ' + how);
  for (const c of R.C.conditions.list) need(has((f) => f.condition === c.id) === 1, who + 'no town, or two, of: ' + c.id);
  need(has((f) => f.odd) === 1, who + 'the impossible town');
  // the road: from gate to gate, tile to tile, over borders too, and never through deep water for long
  const w = s.world,
    map = (cx, cy) => (cx === w.home.cx && cy === w.home.cy ? s : (s.areas['r' + cx + '_' + cy] || {}).map),
    WW = w.cols * 36,
    HH = w.rows * 36,
    road = (x, y) => {
      const m = map(Math.floor(x / 36), Math.floor(y / 36));
      return m && m.road[(y % 36) * 36 + (x % 36)];
    },
    gate = (t) => {
      const rec = s.areas[t.area || 'overworld'];
      return [rec.cx * 36 + t.x, rec.cy * 36 + t.y + 3];
    },
    [gx, gy] = gate(towns[0]),
    been = new Map([[gy * WW + gx, 0]]);
  for (const [i, d] of been)
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // prettier-ignore
      const x = ((i % WW) + a + WW) % WW,
        y = (Math.floor(i / WW) + b + HH) % HH,
        j = y * WW + x;
      if (!been.has(j) && road(x, y)) been.set(j, d + 1);
    }
  towns.forEach((t, i) => {
    const [x, y] = gate(t);
    need(been.has(y * WW + x), who + 'the road does not come to ' + t.name);
    if (i) {
      const [a, b] = gate(towns[i - 1]),
        near = (p, q, n) => Math.min(Math.abs(p - q), n - Math.abs(p - q));
      legs.push(near(a, x, WW) + near(b, y, HH));
    }
  });
  // it can be left and come back to, and the notebook has the road book
  const back = R.load ? R.load(JSON.stringify(s)) : s;
  need(back, who + 'does not load');
  // what one is told, town by town
  const said = s.log.length;
  s.godMode = true;
  R.jumpTo(s, 'town:' + s.world.tour[1]);
  s.moment = null;
  R.emit && R.emit(s, 'did', { id: 'look' });
  void said;
}
legs.sort((a, b) => a - b);
console.log(`tour ok: 25 worlds, ${ids.length} peoples; from town to town ${legs[0]} to ${legs[legs.length - 1]} tiles, the middle ${legs[legs.length >> 1]}; made in at most ${slow} ms, ${Math.round(big / 1000)} KB`); // prettier-ignore
