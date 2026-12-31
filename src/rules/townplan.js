/* The plan of a town (commission 15), from content/townplans.js: a cross of streets, one long street, a ring, or crooked lanes,
   as the people who built it lean. New worlds only (world.plans); the town's area record keeps its plan (rec.plan), and one without is a cross.
   Everything else about a town stays as town life makes it (townlife.js): this only says where its lots are.

   The two main streets stay open in every plan (the road comes in by them, and gates stand at their ends). Houses keep a tile between them all
   round, so every tile of street can be walked to; and the tile before a door keeps clear of every other house, as whoever's door it
   stands by is whose house it is (houses.js). */
import { C, W, H, byId, idx, stream } from './core.js';
import { TOWN_PLANS, SKETCHERS } from './hooks.js';
import { groundOf, townSfx } from './areas.js';
import { folkAt, townLand } from './folk.js';
import { hallOf, storeysOn } from './storeys.js';
import { worksFor } from './works.js';
import { lay, planOf, sortFor } from './towncorners.js';

const c = 18;
SKETCHERS.push((seed, world) => (world.plans = 1));
// commission 16: a hamlet is small and a city large; content/townplans.js `ground`
SKETCHERS.push((seed, world) => (world.ground = 1));

/* How gladly a door is set where the tile before it is (x, y); the least is best. */
function doorScore(plan, x, y) {
  const a = Math.abs(x - c),
    b = Math.abs(y - c),
    far = Math.hypot(x - c, y - c);
  return plan === 'ring' ? far : plan === 'street' ? a + far / 100 : Math.min(a, b) + far / 100;
}
function planFor(s, t, r) {
  const leans = C.townPlans.leans[folkAt(s, t).parts.bones] || { cross: 1 },
    all = Object.values(leans).reduce((a, b) => a + b, 0);
  let x = r() * all;
  return Object.keys(leans).find((k) => (x -= leans[k]) < 0) || 'cross';
}

/* The ground, from tile lo to tile hi, and lots taken from it; way: how far the main streets reach to each side of their middle. */
function ground(plan, plaza, way, lo, hi) {
  const used = new Uint8Array(W * H), // a house stands here
    kept = new Uint8Array(W * H), // ...and here none may: before somebody's door
    lots = [];
  const each = (x0, y0, x1, y1, fn) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (fn(x, y) === false) return false;
    return true;
  };
  // a house of w by h with its corner at (x0, y0), if there is room for it and its door
  function take(x0, y0, w, h) {
    const x1 = x0 + w - 1,
      y1 = y0 + h - 1;
    if (x0 < lo + 2 || y0 < lo + 2 || x1 > hi - 2 || y1 > hi - 2) return false;
    if (!each(x0, y0, x1, y1, (x, y) => Math.abs(x - c) > way && Math.abs(y - c) > way && Math.max(Math.abs(x - c), Math.abs(y - c)) > plaza && !kept[idx(x, y)])) return false; // prettier-ignore
    if (!each(x0 - 1, y0 - 1, x1 + 1, y1 + 1, (x, y) => !used[idx(x, y)])) return false;
    const mx = Math.floor((x0 + x1) / 2),
      my = Math.floor((y0 + y1) / 2),
      door = [
        [mx, y1 + 1],
        [mx, y0 - 1],
        [x1 + 1, my],
        [x0 - 1, my],
      ].sort((a, b) => doorScore(plan, ...a) - doorScore(plan, ...b))[0];
    if (!each(door[0] - 1, door[1] - 1, door[0] + 1, door[1] + 1, (x, y) => !used[idx(x, y)])) return false;
    const cells = [];
    each(x0, y0, x1, y1, (x, y) => (cells.push([x, y]), (used[idx(x, y)] = 1), true));
    each(door[0] - 1, door[1] - 1, door[0] + 1, door[1] + 1, (x, y) => ((kept[idx(x, y)] = 1), true));
    const dx = (x0 + x1) / 2 - c,
      dy = (y0 + y1) / 2 - c;
    lots.push({
      sure: true, // (every lot of a plan is built on)
      cells,
      door: { x: door[0], y: door[1] },
      dist: Math.hypot(dx, dy),
      arm: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : dy > 0 ? 'S' : 'N',
    });
    return true;
  }
  /* The great building of a people (commission 17; content/halls.js): in the north of the town beside the way there, its door toward the square, a little
     nearer in if the town is small; side: 1 east of the way, -1 west. */
  function hall([w, h], side) {
    for (let y1 = c - plaza - 1; y1 <= c - way - 2; y1++)
      for (const gap of [1, 0, 2]) {
        const x0 = side > 0 ? c + way + 1 + gap : c - way - gap - w,
          y0 = y1 - h + 1,
          mx = x0 + (w - 1) / 2;
        if (y0 < lo + 2 || x0 < lo + 2 || x0 + w > hi - 1) continue;
        const cells = [];
        each(x0, y0, x0 + w - 1, y1, (x, y) => (cells.push([x, y]), (used[idx(x, y)] = 1), true));
        each(mx - 2, y1 + 1, mx + 2, y1 + 3, (x, y) => ((kept[idx(x, y)] = 1), true)); // (room before it to look up at it)
        lots.push({
          sure: true,
          hall: true,
          cells,
          door: { x: mx, y: y1 + 1 },
          dist: Math.hypot(mx - c, (y0 + y1) / 2 - c),
          arm: 'N',
        });
        return true;
      }
    return false;
  }
  /* One of the other things that people builds (works.js), its door to the south: near the square, out at the edge, or anywhere, as `near` says */
  function work(id, [w, h], near, r) {
    let best = null;
    for (let y0 = lo + 2; y0 + h - 1 <= hi - 3; y0++)
      for (let x0 = lo + 2; x0 + w - 1 <= hi - 2; x0++) {
        const x1 = x0 + w - 1,
          y1 = y0 + h - 1,
          mx = x0 + (w - 1) / 2;
        if (!each(x0, y0, x1, y1, (x, y) => Math.abs(x - c) > way && Math.abs(y - c) > way && Math.max(Math.abs(x - c), Math.abs(y - c)) > plaza && !kept[idx(x, y)])) continue; // prettier-ignore
        if (!each(x0 - 1, y0 - 1, x1 + 1, y1 + 2, (x, y) => !used[idx(x, y)])) continue;
        const far = Math.hypot((x0 + x1) / 2 - c, (y0 + y1) / 2 - c),
          score = (near === 'square' ? far : near === 'edge' ? -far : 0) + r() * 3;
        if (!best || score < best.score) best = { score, x0, y0, x1, y1, mx, far };
      }
    if (!best) return false;
    const { x0, y0, x1, y1, mx } = best,
      cells = [];
    each(x0, y0, x1, y1, (x, y) => (cells.push([x, y]), (used[idx(x, y)] = 1), true));
    each(mx - 1, y1 + 1, mx + 1, y1 + 2, (x, y) => ((kept[idx(x, y)] = 1), true));
    lots.push({ sure: true, work: [id, x0, y0], cells, door: { x: mx, y: y1 + 1 }, dist: best.far, arm: '-' });
    return true;
  }
  // how closely a house there would stand to others: how many of its neighbours' tiles are just across a lane from it
  const near = (x0, y0, w, h) => {
    let k = 0;
    each(
      Math.max(0, x0 - 2),
      Math.max(0, y0 - 2),
      Math.min(W - 1, x0 + w + 1),
      Math.min(H - 1, y0 + h + 1),
      (x, y) => ((k += used[idx(x, y)]), true),
    );
    return k;
  };
  // whether any other stands within n tiles of it
  const apart = (x0, y0, w, h, n) =>
    !each(
      Math.max(0, x0 - n),
      Math.max(0, y0 - n),
      Math.min(W - 1, x0 + w - 1 + n),
      Math.min(H - 1, y0 + h - 1 + n),
      (x, y) => !used[idx(x, y)],
    );
  // ...and whether it would stand right on a main street
  const on = (x0, y0, w, h) => [x0 - c, c - x0 - w + 1, y0 - c, c - y0 - h + 1].includes(way + 1);
  // ground no house is to stand on (towncorners.js)
  const reserve = (x0, y0, x1, y1) => each(x0, y0, x1, y1, (x, y) => ((used[idx(x, y)] = 1), true));
  return { lots, take, hall, work, near, on, way, lo, hi, plaza, reserve, apart };
}
const PLANS = {
  // every house by itself, with a garden round it (towncorners.js puts the hedges)
  garden(G, r, n) {
    for (const apart of [3, 2, 1])
      for (let tries = 0; tries < 500 && G.lots.length < n; tries++) {
        const w = 3 + Math.floor(r() * 2),
          h = 3 + Math.floor(r() * 2),
          x = G.lo + 2 + Math.floor(r() * (G.hi - G.lo - 2 - w)),
          y = G.lo + 2 + Math.floor(r() * (G.hi - G.lo - 2 - h));
        if (!G.apart(x, y, w, h, apart)) G.take(x, y, w, h);
      }
  },
  // four streets out of the square, with houses along both sides of each (since commission 16 drawn here too; before, the plain layout of townlife.js)
  cross(G, r, n) {
    for (let q = G.plaza + 1; q < 16 && G.lots.length < n; q++)
      for (const [ax, ay] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) // prettier-ignore
        for (const side of [-1, 1]) {
          if (G.lots.length >= n) return;
          const len = 3 + Math.floor(r() * G.wide),
            deep = 3 + Math.floor(r() * 2),
            out = (ax || ay) > 0 ? c + q : c - q - len + 1,
            by = side > 0 ? c + G.way + 1 : c - G.way - deep;
          if (ax) G.take(out, by, len, deep);
          else G.take(by, out, deep, len);
        }
  },
  // houses wherever there is room, from the square outwards, the closer to others and to the street the better
  lanes(G, r, n) {
    while (G.lots.length < n) {
      const at = [];
      for (let i = 0; i < 160; i++) {
        const w = 3 + Math.floor(r() * G.wide),
          h = 3 + Math.floor(r() * G.wide),
          x = G.lo + 2 + Math.floor(r() * (G.hi - G.lo - 2 - w)),
          y = G.lo + 2 + Math.floor(r() * (G.hi - G.lo - 2 - h));
        at.push([
          x,
          y,
          w,
          h,
          Math.hypot(x + w / 2 - 0.5 - c, y + h / 2 - 0.5 - c) - 0.7 * G.near(x, y, w, h) - (G.on(x, y, w, h) ? 3 : 0),
        ]);
      }
      at.sort((a, b) => a[4] - b[4]);
      if (!at.some((o) => G.take(o[0], o[1], o[2], o[3]))) break;
    }
  },
  // both sides of the way north and south, and whoever came late behind them
  street(G, r, n) {
    for (const [e, side] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) // prettier-ignore
      for (let q = 2; q < 16 && G.lots.length < n; ) {
        const len = 3 + Math.floor(r() * G.wide),
          deep = 3 + Math.floor(r() * G.wide);
        q += G.take(side > 0 ? c + G.way + 1 : c - G.way - deep, e > 0 ? c + q : c - q - len + 1, deep, len) ? len + 1 : 1;
      }
    PLANS.lanes(G, r, n);
  },
  // two houses to each side of every street where it leaves the square, one across each corner, and then another ring behind
  ring(G, r, n) {
    const q = G.way + 1,
      some = (a, b) => a + Math.floor(r() * (b - a + 1)),
      signs = [[1, -1], [-1, -1], [1, 1], [-1, 1]]; // prettier-ignore
    // (a, b) to (a + w, b + h) out from the middle of the square, in each quarter of the town, and the same turned over
    const round = (a, b, w, h, both) => {
      for (const over of both ? [false, true] : [false])
        for (const [sx, sy] of signs) {
          if (G.lots.length >= n) return;
          const [x, y, u, v] = over ? [b, a, h(), w()] : [a, b, w(), h()];
          G.take(sx > 0 ? c + x : c - x - u + 1, sy > 0 ? c + y : c - y - v + 1, u, v);
        }
    };
    const deep = () => some(3, G.wide < 3 ? 3 : 4);
    round(q, G.way + 6, deep, deep, true); // (no wider, or the houses of one side would touch those of the next)
    round(q + 7, q + 7, deep, deep);
    round(q, 13, deep, () => 3, true);
  },
};
TOWN_PLANS.push((s, rec, plaza) => {
  if (!s.world || !s.world.plans) return null;
  const need = 4 + s.town.services.length; // the hall, the inn, the shop, whoever has a trade, and one house to live in
  // how much of the map it takes up (commission 16): as little as its size asks for, or a little more until its houses find room
  const whole = !s.world.ground; // (a world made before)
  const n =
    Math.max((whole ? C.townPlans.houses : C.townPlans.ground.houses)[s.town.size], need) +
    (byId(C.townLife.sizes, s.town.size).graveyard ? 1 : 0);

  const r = stream(s.seed, 'townplan' + townSfx(s)),
    leant = planFor(s, s.town, r),
    sort = whole ? null : sortFor(s, s.town, folkAt(s, s.town), stream(s.seed, 'townsort' + townSfx(s))),
    plan = planOf(sort) || leant;
  if (!PLANS[plan] || (plan === 'cross' && whole)) return null;
  // a square that a few houses can stand about: no smaller than people need for a dance, no larger than they can fill
  const f = folkAt(s, s.town),
    wide = [f.parts.bones, f.two && f.two.id].some((id) => C.townPlans.wide.includes(id)),
    // a hamlet has no great building, only a house where the elder lives; nor has any town of a world made before, or of the people who never fell (they
    // build in a stone of their own)
    great =
      s.world.folk >= 4 &&
      (s.townCulture || {}).rare !== 'unfallen' &&
      storeysOn(s) &&
      s.town.size !== 'hamlet' &&
      f.how !== 'ruins' &&
      hallOf(f.parts.bones),
    east = stream(s.seed, 'hall' + townSfx(s))() < 0.5 ? 1 : -1,
    own = (s.townCulture || {}).rare !== 'unfallen' && s.world.folk >= 4 && storeysOn(s),
    works = own && f.how !== 'ruins' ? worksFor(s, f, townLand(s, s.town), stream(s.seed, 'works' + townSfx(s))) : [];
  let G = null;
  for (
    let half = whole ? 18 : C.townPlans.ground.half[s.town.size];
    half < (whole ? 18.1 : 19) && !(G && G.lots.length >= n + works.length && (!great || G.lots[0].hall));
    half += 0.25
  ) {
    if (whole) delete rec.ground;
    else rec.ground = Math.floor(half); // (four tries at each)
    const { lo, hi } = groundOf(rec);
    G = ground(plan, plan === 'street' ? 3 : Math.min(plaza, plan === 'lanes' ? 4 : 5), wide ? 2 : 1, lo, hi);
    lay(sort, G);
    G.wide = whole ? 3 : C.townPlans.ground.wide[s.town.size]; // how many sizes of house
    if (great) G.hall(great.size, east);
    const rw = stream(s.seed, 'works:at' + townSfx(s));
    for (const id of works) G.work(id, hallOf(id).size, hallOf(id).near, rw);
    PLANS[plan](G, r, n + G.lots.filter((l) => l.work).length);
    // (people must live somewhere: a town that has no room for all of it builds one thing less)
    if (half > 18.7 && works.length && G.lots.filter((l) => !l.work).length < need + 1) works.pop(), (half -= 0.25);
  }
  if (!G.lots.some((l) => l.arm === 'N') || G.lots.filter((l) => !l.work).length < need) return void delete rec.ground;
  rec.plan = plan;
  if (sort) rec.sort = sort;
  if (wide) rec.way = 2;
  if (great && G.lots[0].hall) rec.great = f.parts.bones;
  const put = G.lots.filter((l) => l.work).map((l) => l.work);
  if (put.length) rec.works = put;
  return G.lots;
});
export { doorScore };
