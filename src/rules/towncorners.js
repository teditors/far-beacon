/* Kinds of town, and what stands between the houses (commission 17; content/towncorners.js, drawn by view/folk/corners.js).

   A kind of town is settled as its map is made (townplan.js asks) and written in its record: rec.sort = { id, side }. It keeps ground free before the first house
   is set (`lay`), and what then stands on that ground is worked out here, never stored:
     sortFor(s, t, f, r)      the kind this town is to be of, or null
     lay(sort, G, how)        G: the ground of townplan.js
     cornersOf(s, townId)     { sort, side, water: [{ x0, y0, x1, y1 }], things: [{ kind, x, y, ry, at }] }: all of it, for the view. kind: bench, statue, fountain,
                              tree, hedge, arch (an arcade's side), wall, onbridge (a house on the bridge), light, bed; ry: which way it faces (0 south, as a door's)
   Whatever stands on a tile is one of the STANDS (stands.js), and none is set where it would cut the town in two: `whole` asks each time.
   One can sit on a bench, and read what is on a wall. */
import { C, FLOOR, H, W, idx, on, say, srand, stream } from './core.js';
import { ACTIONS, LATE, SKETCHERS, SWITCHES } from './hooks.js';
import { areaRec, curTown, groundOf, mapOf, townById, townId } from './areas.js';
import { folkAt, townLand } from './folk.js';
import { STANDS } from './stands.js';
import { advance } from './systems.js';

const X = () => C.townCorners;
const c = 18;
const SIZES = ['hamlet', 'village', 'town', 'city'];
const cornersOn = (s) => !!(s.world && s.world.corners && !(s.off && s.off.corners));
SKETCHERS.push((seed, world) => (world.corners = 1));

function sortFor(s, t, f, r) {
  const roll = r(),
    pick = r(),
    side = r() < 0.5 ? -1 : 1,
    asked = s.gen && s.gen.sort; // (to look at one: tools, tests)
  if (!cornersOn(s) || (s.townCulture || {}).rare === 'unfallen' || f.how === 'ruins' || f.odd) return null;
  const land = townLand(s, t),
    leans = X().leans[f.parts.bones] || {},
    may = (k) =>
      k && !k.no.includes(land) && SIZES.indexOf(t.size) >= SIZES.indexOf(k.from) && !(f.how === 'conquest' && k.id === 'quay'),
    l = X().kinds.filter((k) => may(k) && (asked ? k.id === asked : leans[k.id]));
  if (!l.length || (!asked && roll >= (s.world.tour ? 0.85 : X().chance))) return null;
  let x = pick * l.reduce((a, k) => a + (asked ? 1 : leans[k.id]), 0);
  const k = l.find((q) => (x -= asked ? 1 : leans[q.id]) < 0) || l[0];
  return { id: k.id, side };
}
const kindOf = (id) => X().kinds.find((k) => k.id === id);
const planOf = (sort) => (sort && kindOf(sort.id).plan) || null;

/* ---------- the ground each keeps ---------- */
// the harbour: how far out its edge is, and its basins to both sides of the street that goes on through it as a causeway
const basin = (lo, hi, side) => {
  const wide = Math.max(4, Math.min(6, Math.floor((hi - lo) / 5))),
    x0 = side > 0 ? hi - wide : lo + 1,
    x1 = side > 0 ? hi - 1 : lo + wide;
  return { x0, x1, y0: Math.max(lo + 1, c - 11), y1: Math.min(hi - 1, c + 10) };
};
const stream0 = (lo, hi) => ({ y0: c + 7, y1: c + (hi - lo > 28 ? 9 : 8) });
const FOOT = 8; // how far to either side of the bridge the footbridges are
const WALLED = 6; // how far south of the middle the long wall is
function waterOf(sort, lo, hi, way) {
  if (sort.id === 'quay') {
    const b = basin(lo, hi, sort.side);
    return [
      { x0: b.x0, x1: b.x1, y0: b.y0, y1: c - way - 1 },
      { x0: b.x0, x1: b.x1, y0: c + way + 1, y1: b.y1 },
    ];
  }
  if (sort.id === 'river') {
    const { y0, y1 } = stream0(lo, hi),
      cuts = [lo, c - FOOT, null, c + FOOT, hi].filter((x) => x === null || (x > lo + 2 && x < hi - 2) || x === lo || x === hi),
      out = [];
    let from = lo;
    for (const x of cuts.slice(1)) {
      const to = x === null ? c - way - 1 : x === hi ? hi : x - 1;
      out.push({ x0: from, x1: to, y0, y1 });
      from = x === null ? c + way + 1 : x + 1;
    }
    return out;
  }
  return [];
}
function lay(sort, G) {
  const { lo, hi } = G;
  if (!sort) return;
  if (sort.id === 'quay') {
    const b = basin(lo, hi, sort.side);
    G.reserve(b.x0 - (sort.side > 0 ? 1 : 0), b.y0, b.x1 + (sort.side > 0 ? 0 : 1), b.y1);
  } else if (sort.id === 'river') {
    const { y0, y1 } = stream0(lo, hi);
    G.reserve(lo, y0, hi, y1);
  } else if (sort.id === 'wall') G.reserve(lo, c + WALLED, hi, c + WALLED);
}

/* ---------- what stands where ---------- */
let kept = { key: null };
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // prettier-ignore
function cornersOf(s, town) {
  const rec = s.areas && s.areas[town];
  if (!rec || rec.kind !== 'town' || !cornersOn(s) || !rec.ground) return null;
  const map = mapOf(s, town);
  if (!map || !map.terrain) return null;
  if (kept.map === map.terrain) return kept.out;
  const t = townById(s, town),
    { lo, hi } = groundOf(rec),
    sort = rec.sort || {},
    way = rec.way || 1,
    r = stream(s.seed, 'corners:' + town),
    taken = new Uint8Array(W * H),
    things = [],
    water = waterOf(sort, lo, hi, way),
    block = (x, y) => (taken[idx(x, y)] = 1);
  if ((s.townCulture || {}).rare === 'unfallen' && t === s.town) return null;
  for (const g of STANDS) if (g !== mine) for (const q of g(s, town) || []) block(q.x, q.y);
  const bare = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && map.terrain[idx(x, y)] === FLOOR && !taken[idx(x, y)],
    site = (x, y) => map.sites[idx(x, y)],
    main = (x, y) => Math.abs(x - c) <= way || Math.abs(y - c) <= way,
    door = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = site(x + i, y + j); if (q && q.kind !== 'folk' && q.kind !== 'grave') return true; } return false; }; // prettier-ignore
  // before a house's door there is room, whoever lives there
  const step = new Set(LATE.buildingsOf(s, town).map((b) => idx(b.door.ox, b.door.oy))),
    free = (x, y) => bare(x, y) && !main(x, y) && !door(x, y) && !step.has(idx(x, y));
  // Whether everything that can be walked to still can be with these tiles taken too.
  const flood = () => {
    const seen = new Uint8Array(W * H),
      todo = [idx(c, c + 1)];
    let n = 0;
    seen[todo[0]] = 1;
    while (todo.length) {
      const k = todo.pop(),
        x = k % W,
        y = (k - x) / W;
      n++;
      for (const [dx, dy] of NEXT) {
        const u = x + dx,
          v = y + dy,
          q = v * W + u;
        if (u < 0 || v < 0 || u >= W || v >= H || seen[q] || taken[q] || map.terrain[q] !== FLOOR) continue;
        seen[q] = 1;
        todo.push(q);
      }
    }
    return n;
  };
  let walk = 0;
  const set = (list) => {
    for (const q of list) block(q.x, q.y);
    const n = flood();
    if (n < walk - list.length) {
      for (const q of list) taken[idx(q.x, q.y)] = 0;
      return false;
    }
    walk = n;
    things.push(...list);
    return true;
  };
  for (const b of water)
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (map.terrain[idx(x, y)] === FLOOR) block(x, y);
  walk = flood();
  const facing = (dx, dy) => Math.atan2(dx, dy);

  /* the kinds */
  if (sort.id === 'river') {
    const { y0, y1 } = stream0(lo, hi);
    for (const side of [-1, 1])
      for (let y = y0; y <= y1; y++)
        things.push({ kind: 'onbridge', x: c + side * (way + 1), y, ry: facing(-side, 0), n: y - y0 });
    for (const [x, d] of [[c - FOOT + 2, 1], [c + FOOT - 2, 1], [c - FOOT - 2, 1], [c + FOOT + 2, 1]]) // prettier-ignore
      if (free(x, y0 - 1)) set([{ kind: 'bench', x, y: y0 - 1, ry: 0, at: 'water', d }]);
  }
  if (sort.id === 'quay') {
    const b = basin(lo, hi, sort.side),
      x = sort.side > 0 ? b.x0 - 1 : b.x1 + 1;
    for (const y of [c - 4, c + 4, c - 9, c + 8])
      if (y > lo + 1 && y < hi - 1 && free(x, y)) set([{ kind: 'bench', x, y, ry: facing(sort.side, 0), at: 'water' }]);
  }
  if (sort.id === 'wall') {
    const y = c + WALLED;
    for (let x = lo + 1; x < hi; x++) {
      if (Math.abs(x - c) <= way || Math.abs(Math.abs(x - c) - 7) === 0 || !bare(x, y)) continue;
      if (!set([{ kind: 'wall', x, y, ry: 0, read: Math.abs(x - c) % 5 === 3 }])) continue;
    }
  }
  if (sort.id === 'court') {
    // an arcade: one walks at five from the middle, and its arches stand at four
    for (let i = -4; i <= 4; i++)
      for (const [x, y, ry] of [
        [i, -4, 0],
        [i, 4, Math.PI],
        [-4, i, Math.PI / 2],
        [4, i, -Math.PI / 2],
      ]) {
        // prettier-ignore
        if (Math.abs(i) <= way || (Math.abs(i) === 4 && y === i && x !== i && Math.abs(x) === 4)) continue;
        if (Math.abs(x) === 4 && Math.abs(y) === 4 && things.some((q) => q.x === c + x && q.y === c + y)) continue;
        if (free(c + x, c + y)) set([{ kind: 'arch', x: c + x, y: c + y, ry, corner: Math.abs(x) === 4 && Math.abs(y) === 4 }]);
      }
    for (const [u, v] of [[3, 3], [-3, 3], [3, -3], [-3, -3]]) if (free(c + u, c + v)) set([{ kind: 'bed', x: c + u, y: c + v, ry: 0 }]); // prettier-ignore
  }
  if (sort.id === 'landing')
    for (const [u, v] of [[4, 2], [2, 4], [-4, 2], [-2, 4], [4, -2], [2, -4], [-4, -2], [-2, -4]]) // prettier-ignore
      if (free(c + u, c + v)) set([{ kind: 'light', x: c + u, y: c + v, ry: 0 }]);
  if (sort.id === 'garden') {
    // a hedge about every garden, two tiles from the house, where nobody comes out
    const near = (x, y) => {
      let least = 9;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (x + i >= lo && y + j >= lo && x + i <= hi && y + j <= hi && map.terrain[idx(x + i, y + j)] !== FLOOR) least = Math.min(least, Math.max(Math.abs(i), Math.abs(j))); // prettier-ignore
      return least;
    };
    for (let y = lo + 2; y <= hi - 2; y++)
      for (let x = lo + 2; x <= hi - 2; x++) {
        if (!free(x, y) || near(x, y) !== 2 || Math.max(Math.abs(x - c), Math.abs(y - c)) <= 5) continue;
        if (Math.abs(x - c) === way + 1 || Math.abs(y - c) === way + 1) continue; // (and a path beside the street)
        set([{ kind: r() < 0.2 ? 'tree' : 'hedge', x, y, ry: 0 }]);
      }
  }

  /* in every town: places to sit, each with something to look at */
  const want = X().seats[t.size] || 0,
    LOOK = ['statue', 'fountain', 'tree'],
    at = [];
  let first = Math.floor(r() * 3),
    n = 0;
  for (let y = lo + 1; y < hi; y++)
    for (let x = lo + 1; x < hi; x++)
      for (const [dx, dy] of NEXT) {
        if (!free(x, y) || map.terrain[idx(x - dx, y - dy)] === FLOOR || step.has(idx(x + dx, y + dy))) continue; // (its back to a house)
        let clear = 0;
        while (clear < 5 && bare(x + dx * (clear + 1), y + dy * (clear + 1))) clear++;
        if (clear >= 2) at.push({ x, y, dx, dy, clear, v: Math.hypot(x - c, y - c) * 0.35 + r() * 6 - clear });
      }
  at.sort((a, b) => a.v - b.v);
  for (const q of at) {
    if (n >= want) break;
    if (!free(q.x, q.y) || things.some((o) => o.kind === 'bench' && Math.max(Math.abs(o.x - q.x), Math.abs(o.y - q.y)) < 5))
      continue;
    const list = [{ kind: 'bench', x: q.x, y: q.y, ry: facing(q.dx, q.dy) }],
      far = Math.min(3, q.clear - 1),
      u = q.x + q.dx * far,
      v = q.y + q.dy * far;
    // (what it looks at has free ground all round it, so that one can go round it too)
    if (far >= 2 && free(u, v) && NEXT.every(([i, j]) => bare(u + i, v + j)))
      (list[0].at = LOOK[first % 3]), list.push({ kind: LOOK[first++ % 3], x: u, y: v, ry: facing(-q.dx, -q.dy) });
    if (set(list) || (list.length > 1 && ((list[0].at = undefined), set(list.slice(0, 1))))) n++;
  }
  // a wall worth reading, where there is no long one: a stone let into the ground beside a house
  if (sort.id !== 'wall' && t.size !== 'hamlet') {
    const q = at
      .reverse()
      .find((o) => free(o.x, o.y) && !things.some((b) => Math.max(Math.abs(b.x - o.x), Math.abs(b.y - o.y)) < 3));
    if (q) set([{ kind: 'stele', x: q.x, y: q.y, ry: facing(q.dx, q.dy), read: true }]);
  }
  const out = { sort: sort.id || null, side: sort.side || 1, lo, hi, way, water, things };
  kept = { map: map.terrain, out };
  return out;
}
const SOLID = (q) => q.kind !== 'onbridge';
function mine(s, town) {
  const k = cornersOf(s, town);
  if (!k) return null;
  const out = k.things.filter(SOLID).map((q) => ({ x: q.x, y: q.y })),
    m = mapOf(s, town).terrain;
  for (const b of k.water)
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (m[idx(x, y)] === FLOOR) out.push({ x, y });
  return out;
}
STANDS.push(mine);

/* ---------- sitting down, and reading ---------- */
const by = (s, fn) => {
  const rec = areaRec(s),
    k = rec.kind === 'town' && !s.combat && !s.moment && cornersOf(s, rec.id);
  return k ? k.things.find((q) => fn(q) && Math.max(Math.abs(q.x - s.player.x), Math.abs(q.y - s.player.y)) <= 1) : null;
};
ACTIONS.push((s, st, a) => {
  if (areaRec(s).kind !== 'town') return;
  const L = X().labels;
  if (by(s, (q) => q.kind === 'bench')) a.push({ id: 'sitHere', label: L.sit, hint: L.sitHint });
  if (by(s, (q) => q.read)) a.push({ id: 'readWall', label: L.read, hint: L.readHint });
});
function sitHere(s) {
  const q = by(s, (o) => o.kind === 'bench'),
    k = q && cornersOf(s, areaRec(s).id);
  if (!q || s.over) return false;
  const h = ((((s.time + 360) / 60) % 24) + 24) % 24,
    T = X().sit,
    about = q.at || { garden: 'garden', landing: 'lights', quay: 'water', river: 'water' }[k.sort],
    pool =
      h >= 21.5 || h < 5
        ? T.night.concat(about === 'lights' ? T.lights : [])
        : (T[about] || []).concat(srand(s) < 0.45 ? T.any : []);
  const l = pool.length ? pool : T.any;
  advance(s, 30, 'rest');
  if (s.over) return true;
  say(s, l[Math.floor(srand(s) * l.length) % l.length]);
  return true;
}
function readWall(s) {
  const q = by(s, (o) => o.read);
  if (!q) return false;
  const t = curTown(s),
    of = folkAt(s, t).parts.bones,
    l = X().read[of] || X().read.burghers;
  t.read = (t.read === undefined ? Math.floor(stream(s.seed, 'read:' + townId(t))() * l.length) : t.read + 1) % l.length;
  say(s, l[t.read]);
  return true;
}
// as one first walks into it
on('did', (s) => {
  const rec = areaRec(s);
  if (rec.kind !== 'town' || !rec.sort || rec.sortTold || s.over || s.combat || !cornersOn(s)) return;
  rec.sortTold = 1;
  say(s, kindOf(rec.sort.id).come);
});
const sortSeen = (s, rec) => (rec && rec.sort && cornersOn(s) ? kindOf(rec.sort.id).seen : null);
LATE.sortSeen = sortSeen;
SWITCHES.push(['corners', 'Kinds of town, and places to sit (new worlds)']);
export { cornersOf, lay, planOf, readWall, sitHere, sortFor };
