/* The plan of a town (commission 15), from content/townplans.js: a cross of streets, one long street, a ring, or crooked lanes,
   as the people who built it lean. New worlds only (world.plans); the town's area record keeps its plan (rec.plan), and one without is a cross.
   Everything else about a town stays as town life makes it (townlife.js): this only says where its lots are.

   The two main streets stay open in every plan (the road comes in by them, and gates stand at their ends). Houses keep a tile between them all
   round, so every tile of street can be walked to; and the tile before a door keeps clear of every other house, as whoever's door it
   stands by is whose house it is (houses.js). */
import { C, W, H, byId, idx, stream } from './core.js';
import { TOWN_PLANS, SKETCHERS, SWITCHES } from './hooks.js';
import { townSfx } from './areas.js';
import { folkAt } from './folk.js';

const c = 18;
SWITCHES.push(['townplan', 'Towns laid out in rings, lanes or one long street (new worlds only)']);
SKETCHERS.push((seed, world, off) => {
  if (!(off && off.townplan)) world.plans = 1;
});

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

/* The ground, and lots taken from it; way: how far the main streets reach to each side of their middle. */ function ground(
  plan,
  plaza,
  way,
) {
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
    if (x0 < 2 || y0 < 2 || x1 > W - 3 || y1 > H - 3) return false;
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
  // ...and whether it would stand right on a main street
  const on = (x0, y0, w, h) => [x0 - c, c - x0 - w + 1, y0 - c, c - y0 - h + 1].includes(way + 1);
  return { lots, take, near, on, way };
}
const PLANS = {
  // houses wherever there is room, from the square outwards, the closer to others and to the street the better
  lanes(G, r, n) {
    while (G.lots.length < n) {
      const at = [];
      for (let i = 0; i < 160; i++) {
        const w = 3 + Math.floor(r() * 3),
          h = 3 + Math.floor(r() * 3),
          x = 2 + Math.floor(r() * (W - 3 - w)),
          y = 2 + Math.floor(r() * (H - 3 - h));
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
        const len = 3 + Math.floor(r() * 3),
          deep = 3 + Math.floor(r() * 3);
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
    const deep = () => some(3, 4);
    round(q, G.way + 6, deep, deep, true); // (no wider, or the houses of one side would touch those of the next)
    round(q + 7, q + 7, deep, deep);
    round(q, 13, deep, () => 3, true);
  },
};
TOWN_PLANS.push((s, rec, plaza) => {
  if (!s.world || !s.world.plans) return null;
  const need = 4 + s.town.services.length; // the hall, the inn, the shop, whoever has a trade, and one house to live in
  const n = Math.max(C.townPlans.houses[s.town.size], need) + (byId(C.townLife.sizes, s.town.size).graveyard ? 1 : 0);

  const r = stream(s.seed, 'townplan' + townSfx(s)),
    plan = planFor(s, s.town, r);
  if (!PLANS[plan]) return null;
  // a square that a few houses can stand about: no smaller than people need for a dance, no larger than they can fill
  const f = folkAt(s, s.town),
    wide = [f.parts.bones, f.two && f.two.id].some((id) => C.townPlans.wide.includes(id)),
    G = ground(plan, plan === 'street' ? 3 : Math.min(plaza, plan === 'lanes' ? 4 : 5), wide ? 2 : 1);
  PLANS[plan](G, r, n);
  if (!G.lots.some((l) => l.arm === 'N') || G.lots.length < need) return null;
  rec.plan = plan;
  return G.lots;
});
export { doorScore };
