/* The map is true (commission 18). Over many worlds: what chartWorld says of every country and town, before anybody has been there, is what is there when one
   comes by another road and another order; asking changes nothing in the world; and everywhere one can stand lies on the map where it is.
   Usage: node tests/chart.test.js [how many worlds] */
const { Rules: R } = require('./lib');
const errs = [],
  need = (c, m) => (c || errs.push(m), c);
const N = +process.argv[2] || 40,
  SIZES = [undefined, [7, 7], [2, 3], [3, 3], [5, 4]];
const json = JSON.stringify,
  wrap = (v, n) => ((v % n) + n) % n;
let countries = 0,
  towns = 0,
  spots = 0,
  rivers = 0,
  slowest = 0,
  ms = 0;
for (let n = 0; n < N; n++) {
  const seed = 1000 + n * 37,
    size = SIZES[n % SIZES.length],
    s = R.newGame(seed, {}, size ? { cols: size[0], rows: size[1] } : undefined),
    w = s.world,
    say = 'seed ' + seed + ' (' + w.cols + 'x' + w.rows + ')';
  R.setCharacter && !s.player && R.setCharacter(s, s.offer);
  const before = R.serialize(s),
    t0 = performance.now(),
    it = R.chartWorld(s);
  let q = it.next(),
    last = 0;
  while (!q.done) {
    need(q.value > last && q.value <= 1, say + ': progress goes back');
    last = q.value;
    q = it.next();
  }
  const took = performance.now() - t0,
    C = q.value;
  ms += took;
  slowest = Math.max(slowest, took);
  need(R.serialize(s) === before, say + ': looking at the map changed the world');
  need(Object.keys(C.regions).length === w.cols * w.rows, say + ': countries left out');
  // the same world, walked: countries made in another order, by way of a save
  const real = R.deserialize(before).state;
  R.mapWhole(real, C);
  need(R.wholeMap(R.deserialize(R.serialize(real)).state), say + ': a save forgets that the map is known');
  R.setGodMode(real, true);
  // names: no two countries alike, the same before and after anybody has been there, and a river keeps its name over a border
  const called = Object.keys(C.regions).map((id) => R.landName(s, id)),
    NEXT = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] },
    BACK = { east: 'west', west: 'east', south: 'north', north: 'south' };
  need(called.every((q) => q && !/undefined|\{/.test(q)) && new Set(called).size === called.length, say + ': names ' + called.join());
  const river = (cx, cy, side) => {
    const c = Object.values(C.regions).find((q) => q.cx === wrap(cx, w.cols) && q.cy === wrap(cy, w.rows));
    return R.riverName(s, c.cx, c.cy, R.crossings(s.seed, w, c.cx, c.cy).filter((e) => e.river && (!side || e.side === side)).map((e) => e.side), 0);
  };
  for (const id in C.regions) {
    const c = C.regions[id];
    for (const e of R.crossings(s.seed, w, c.cx, c.cy))
      if (e.river) {
        const a = river(c.cx, c.cy, e.side),
          b = river(c.cx + NEXT[e.side][0], c.cy + NEXT[e.side][1], BACK[e.side]);
        need(a && a === b, say + ' ' + id + ': the river is ' + a + ' on this side and ' + b + ' on that');
        rivers++;
      }
  }
  const order = [];
  for (let cy = 0; cy < w.rows; cy++) for (let cx = 0; cx < w.cols; cx++) order.push([cx, cy]);
  order.sort((a, b) => ((a[0] * 7 + a[1] * 13 + seed) % 31) - ((b[0] * 7 + b[1] * 13 + seed) % 31));
  for (const [cx, cy] of order) {
    const id = Object.keys(C.regions).find((k) => C.regions[k].cx === cx && C.regions[k].cy === cy);
    R.jumpTo(real, 'region:' + id);
    need(real.area === id, say + ': could not go to ' + id);
    const a = C.regions[id];
    if (!need(a, say + ': no chart of ' + id)) continue;
    const b = R.chartRegion(real, id);
    need(R.landName(real, id) === called[Object.keys(C.regions).indexOf(id)], say + ' ' + id + ': called otherwise once one is there');
    countries++;
    for (const f of ['biome', 'town']) need(a[f] === b[f], say + ' ' + id + ': ' + f + ' ' + a[f] + ', but there it is ' + b[f]);
    for (const f of ['terrain', 'elev', 'road']) need(a[f].every((v, i) => v === b[f][i]), say + ' ' + id + ': ' + f + ' is not as on the map');
    const bare = (o) => json(Object.entries(o).map(([k, v]) => [k, v.kind, v.name]));
    need(bare(a.sites) === bare(b.sites), say + ' ' + id + ': places ' + bare(a.sites) + ' / ' + bare(b.sites));
    need(bare(a.marks) === bare(b.marks), say + ' ' + id + ': marks');
    // where one stands is where the map says, whichever way round the world one came
    const at = R.onSheet(real),
      gx = wrap(at.x + w.home.cx * 36, w.cols * 36),
      gy = wrap(at.y + w.home.cy * 36, w.rows * 36);
    need(Math.abs(gx - (cx * 36 + real.player.x + 0.5)) < 1e-6 && Math.abs(gy - (cy * 36 + real.player.y + 0.5)) < 1e-6, say + ' ' + id + ': you are not where you are');
    spots++;
    if (!b.town) continue;
    const t = R.townById(real, b.town),
      ta = C.towns[b.town];
    if (!need(ta, say + ': no chart of the town ' + b.town)) continue;
    towns++;
    R.jumpTo(real, 'town:' + b.town);
    if (!need(real.area === b.town, say + ': could not go to ' + t.name)) continue;
    const tb = R.chartTown(real, b.town);
    for (const f of ['name', 'area', 'x', 'y', 'size', 'walled', 'ground']) need(ta[f] === tb[f], say + ' ' + t.name + ': ' + f);
    need(ta.terrain.every((v, i) => v === tb.terrain[i]), say + ' ' + t.name + ': streets');
    need(bare(ta.sites) === bare(tb.sites), say + ' ' + t.name + ': doors');
    need(json(ta.buildings) === json(tb.buildings), say + ' ' + t.name + ': houses');
    const e = R.onSheet(real),
      inside = R.onSheet(real, real.player.x + 0.5, real.player.y - 0.5);
    need(Math.abs(e.y - inside.y - 1 / 7.2) < 1e-9, say + ' ' + t.name + ': a step in the street is not a step on the map');
    // in at a door: the map moves you by the step you took, and no further; and up and down the stairs, nowhere at all
    if (!R.interiorsOn(real, b.town)) continue;
    for (const h of tb.buildings.slice(0, 3)) {
      real.player.x = h.door.ox;
      real.player.y = h.door.oy;
      const out = R.onSheet(real);
      if (!R.move(real, h.door.x - h.door.ox, h.door.y - h.door.oy) || real.area !== h.id) continue;
      const on = R.onSheet(real),
        f = R.sheetOf(real, h.id),
        T = R.sheetOf(real, b.town),
        cx0 = T.x + h.x0 * T.k,
        cy0 = T.y + h.y0 * T.k;
      need(Math.hypot(on.x - out.x, on.y - out.y) < 1.01 / 7.2, say + ' ' + h.id + ': going in at the door moves you on the map');
      need(on.x > cx0 && on.x < T.x + (h.x1 + 1) * T.k && on.y > cy0 && on.y < T.y + (h.y1 + 1) * T.k, say + ' ' + h.id + ': inside, but not on the map');
      need(Math.abs(f.k - 1 / 21.6) < 1e-9, say + ' ' + h.id + ': a room out of scale');
      spots += 2;
      R.leaveHouse ? R.leaveHouse(real) : R.jumpTo(real, 'town:' + b.town);
      if (real.area !== b.town) break;
    }
  }
}
need(rivers > 50, 'hardly a river crosses a border: ' + rivers);
need(slowest < 6000, 'a map took ' + Math.round(slowest) + ' ms');
if (errs.length) {
  console.log(errs.length + ' wrong\n' + errs.slice(0, 20).join('\n').slice(0, 4000));
  process.exit(1);
}
console.log('chart ok: ' + N + ' worlds, ' + countries + ' countries and ' + towns + ' towns as the map has them, ' + spots + ' places to stand; a world drawn in ' + Math.round(ms / N) + ' ms, at most ' + Math.round(slowest));
