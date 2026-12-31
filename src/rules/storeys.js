/* Storeys (commission 17): a building has as many floors as it seems to, and a great one is inside what it promised outside.

   Each floor is a SHEET: a map of its own over the very same grid as the ground floor (three tiles to a town tile), and an area of its own, whose
   id is the building's with @1, @2... after it (@-1 is a cellar). Tile (5, 7) of one lies straight above tile (5, 7) of another, so nothing moves
   when one climbs: only the height changes. A stair is a row of tiles that rise. There is one rule for walking, in a hall as on a stair, a ramp
   or a sunken floor (stepTo): from one tile you may step to the next, on whatever sheet, if the two are at the same height where they meet. So
   there are no buttons for stairs, and none can be fallen down: an edge that does not meet is an edge one does not cross.

     floorsOf(s, townId, b)   the layouts of a building by floor, { 0: ground, 1: ..., '-1': cellar }, as houses.js makes them, and each with
                              n (which floor), y (metres above the ground floor), lift (tile -> how its floor lies), sky (a roof), out (one sees out)
     stepTo(s, x, y)          the floor one would be on after a step to (x, y), or null if there is no step there
     floorAt(L, fx, fy)       how high the floor is at a point of a sheet, in metres above the ground floor
   Great buildings are drawn in content/halls.js, floor by floor. They stand in worlds made since (rec.great, townplan.js); an ordinary house has
   its one floor still (what an upstairs would take is in the journal, C17.10). */
import { C, W, H, WALL, FLOOR, idx, say } from './core.js';
import { areaRec, coolDown, park, unpark } from './areas.js';
import { HABITS, MOVES, SWITCHES } from './hooks.js';
import { buildingsOf, interiorsOn, layoutOf } from './houses.js';
import { thingKind } from './things.js';
import { passable } from './map.js';

const EDGE = 6; // where the building's first tile lies on its grid: two town tiles in from the corner (houses.js: ox = x0 - 2)
const LIFT = { 1: 0.26, 2: 0.52, 3: 0.78, ',': -0.26, ';': -0.52, ':': -0.78 };
const PASS = ['rug', 'chair', 'stool', 'bench', 'pew', 'cobweb', 'icon', 'curtain', 'tapestry']; // what one walks over or past
const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const storeysOn = (s) => !(s.off && s.off.storeys);
const hallOf = (id) => (C.halls && C.halls[id]) || (C.works && C.works[id]) || null; // (works.js: more kinds of building, made in just the same way)
const baseOf = (id) => String(id).split('@')[0];
const sheetId = (id, n) => (n ? baseOf(id) + '@' + n : baseOf(id));

/* ---------- how the floor of a tile lies ---------- */
// where on a stair's tile (u, v from 0 to 1), from 0 at the edge one comes in by to 1 at the one one goes out by
function along(q, u, v) {
  const [ex, ey] = q.from,
    [ox, oy] = q.to;
  if (ex === -ox && ey === -oy) return 0.5 - ((u - 0.5) * ex + (v - 0.5) * ey);
  // round a corner: by the angle about the corner the two edges share
  const px = u - (0.5 + (ex + ox) / 2),
    py = v - (0.5 + (ey + oy) / 2);
  return Math.atan2(Math.max(0, -(px * ex + py * ey)), Math.max(1e-6, -(px * ox + py * oy))) / (Math.PI / 2);
}
function floorAt(L, fx, fy) {
  const x = Math.floor(fx),
    y = Math.floor(fy),
    q = L.lift && L.lift[idx(x, y)];
  if (q === undefined || q === null || !L.lift) return L.y || 0;
  if (typeof q === 'number') return (L.y || 0) + q;
  return (L.y || 0) + q.lo + (q.hi - q.lo) * Math.min(1, Math.max(0, along(q, fx - x, fy - y)));
}
// ...and in the middle of the edge it shares with the tile (dx, dy) from it
const edgeAt = (L, x, y, dx, dy) => floorAt(L, x + 0.5 + dx * 0.4999, y + 0.5 + dy * 0.4999);

/* ---------- a plan made into sheets ---------- */
/* A stair's tiles, in order, given how they turn: from and to are the sides of each by which one comes and goes */
function flight(L, path, lo, hi, foot, head) {
  path.forEach(([x, y], i) => {
    const a = i ? [path[i - 1][0] - x, path[i - 1][1] - y] : foot,
      b = i < path.length - 1 ? [path[i + 1][0] - x, path[i + 1][1] - y] : head;
    L.lift[idx(x, y)] = {
      from: a,
      to: b,
      lo: lo + ((hi - lo) * i) / path.length,
      hi: lo + ((hi - lo) * (i + 1)) / path.length,
      i,
    };
  });
}
const free = (L, x, y) => !!L && L.terrain[idx(x, y)] === FLOOR;
/* Broad stairs and ramps, as wide as one likes: every line of ^ rises to the north (v < > to the other sides) from the floor at its foot to the floor at its head */
const RISE = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] };
function broad(L) {
  const up = (k) => RISE[L.letters[k]],
    lies = (x, y) => (typeof L.lift[idx(x, y)] === 'number' ? L.lift[idx(x, y)] : 0);
  for (const key in L.letters) {
    const d = up(key),
      [x, y] = [key % W, Math.floor(key / W)];
    if (!d || L.letters[idx(x - d[0], y - d[1])] === L.letters[key]) continue; // (only from its foot)
    const run = [];
    for (let i = 0; L.letters[idx(x + d[0] * i, y + d[1] * i)] === L.letters[key]; i++) run.push([x + d[0] * i, y + d[1] * i]);
    const lo = lies(x - d[0], y - d[1]),
      hi = lies(x + d[0] * run.length, y + d[1] * run.length);
    flight(L, run, lo, hi, [-d[0], -d[1]], d);
  }
}
/* The ends of a stair: straight on if one can, else to whichever side has floor at that height */
function endOf(sheets, x, y, dx, dy, h, not) {
  for (const [ex, ey] of [[dx, dy]].concat(DIRS)) {
    if (not && not[0] === x + ex && not[1] === y + ey) continue;
    for (const L of sheets) if (free(L, x + ex, y + ey) && !/[a-n]/.test(L.letters[idx(x + ex, y + ey)]) && !(L.lift[idx(x + ex, y + ey)] || {}).from && Math.abs(edgeAt(L, x + ex, y + ey, -ex, -ey) - h) < 0.35) return [ex, ey]; // prettier-ignore
  }
  return [dx, dy];
}
function sheet(n, y, more) {
  return Object.assign(
    {
      n,
      y,
      terrain: new Array(W * H).fill(WALL),
      cells: new Array(W * H).fill(-1),
      lift: {},
      letters: {},
      holes: new Set(),
      exit: -1,
      open: [],
      things: [],
    },
    more,
  );
}
const MADE = new Map();
/* The sheets of a great building, by whose it is: the same for every town, but for their things' ids */
function planOf(of) {
  if (MADE.has(of)) return MADE.get(of);
  const P = hallOf(of),
    first = P.first || 0,
    list = P.floors.map((f, i) =>
      sheet(i + first, f.y, {
        id: f.id,
        name: f.name,
        says: f.says,
        sky: !!f.sky,
        out: !!f.out,
        glass: !!f.glass || !!f.under,
        under: !!f.under,
        plan: f,
      }),
    );
  for (const L of list) {
    const f = L.plan;
    f.map.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x],
          k = idx(x + EDGE, y + EDGE);
        if (ch === ' ') continue;
        L.cells[k] = 0;
        L.letters[k] = ch;
        if (ch === 'o') L.holes.add(k);
        if (ch === '#' || ch === 'o' || (P.solid || '').includes(ch)) continue;
        L.terrain[k] = FLOOR;
        if (f.level && f.level[ch] !== undefined) L.lift[k] = f.level[ch];
        else if (LIFT[ch]) L.lift[k] = LIFT[ch];
      }
    });
    broad(L);
  }
  // stairs, from the ground up, each knowing the ones below it
  list.forEach((L, i) => {
    const path = [];
    for (const k in L.letters) if (/[a-n]/.test(L.letters[k])) path[L.letters[k].charCodeAt(0) - 97] = [k % W, Math.floor(k / W)];
    if (!path.length) return;
    const lo = L.plan.foot || 0,
      hi = L.plan.to || list[i + 1].y - L.y,
      [a, b] = path,
      z = path[path.length - 1],
      y = path[path.length - 2] || a,
      step = b || [a[0], a[1] - 1];
    flight(
      L,
      path,
      lo,
      hi,
      endOf([L, list[i - 1]], a[0], a[1], a[0] - step[0], a[1] - step[1], L.y + lo, b),
      endOf([list[i + 1], L], z[0], z[1], z[0] - y[0], z[1] - y[1], L.y + hi, path.length > 1 ? y : null),
    );
    L.stair = path;
  });
  // furniture is in the way, but for what one steps over
  for (const L of list) {
    L.things = (L.plan.things || []).map(([k, x, y, turn, more]) => {
      const tx = Math.round(x),
        ty = Math.round(y),
        t = Object.assign({ k, x: tx + EDGE, y: ty + EDGE, px: x - tx, pz: y - ty, ry: (turn || 0) * (Math.PI / 2) }, more);
      // (a seat that somebody's task is done in is nobody else's: residents.js)
      if ((P.tasks || []).some((q) => q.at.some((a) => a[0] === L.n && a[4] === 'sit' && Math.hypot(a[1] - x, a[2] - y) < 0.5)))
        t.taken = 1;
      if (thingKind(k).fixed && !PASS.includes(k)) L.terrain[idx(t.x, t.y)] = WALL;
      return t;
    });
    const tiles = [];
    for (let k = 0; k < W * H; k++) if (L.terrain[k] === FLOOR) tiles.push(k);
    L.rooms = [{ purpose: L.n ? 'gallery' : 'hall', tiles }];
  }
  const w = P.size[0] * 3,
    d = P.size[1] * 3,
    door = { x: EDGE + (w - 1) / 2, y: EDGE + d - 1 },
    out = { list, first, w, d, door };
  list[-first].exit = idx(door.x, door.y + 1);
  list[-first].open = [[idx(door.x, door.y), 0, 1]];
  MADE.set(of, out);
  return out;
}
/* The layouts of the great building b, by floor (houses.js, layoutOf, asks for the ground floor) */
function hallFloors(s, townId, b, more) {
  const P = planOf(b.great),
    floors = {};
  for (const q of P.list) {
    const L = Object.assign({}, q, more, {
      great: b.great,
      kind: b.kind,
      ox: b.x0 - 2,
      oy: b.y0 - 2,
      side: 's',
      entry: P.door,
      floors,
    });
    // (ids that never change: from what stands where)
    L.things = q.things.map((t, i) => Object.assign({ id: 'g' + q.n + '.' + i, own: true, g: 1 }, t));
    floors[q.n] = L;
  }
  return floors;
}
const floorsOf = (s, townId, b) => {
  const L = layoutOf(s, { id: b.id, town: townId, b });
  return L.floors || { 0: L };
};
// the sheet the traveller is on, and all of them
const hereOn = (s) => {
  const rec = areaRec(s);
  return rec.kind === 'house' ? layoutOf(s, rec) : null;
};

/* ---------- walking ---------- */
/* Which floor a step to a tile next to this one leads to: the same one if it can, or else one that meets it at that height. */
function side(floors, L, x, y, dx, dy, may) {
  const h = edgeAt(L, x, y, dx, dy);
  let best = null;
  for (const n in floors) {
    const M = floors[n];
    if (!may(M, x + dx, y + dy)) continue;
    const d = Math.abs(edgeAt(M, x + dx, y + dy, -dx, -dy) - h) + (M === L ? 0 : 0.001);
    if (d < 0.36 && (!best || d < best.d)) best = { d, M };
  }
  return best && best.M;
}
function stepTo(s, nx, ny) {
  const L = hereOn(s),
    { x, y } = s.player;
  if (!L || nx < 0 || ny < 0 || nx >= W || ny >= H) return null;
  if (nx === x && ny === y) return L.n || 0;
  if (idx(nx, ny) === L.exit) return L.n || 0;
  if (!L.floors || s.godMode) return passable(s, nx, ny) ? L.n || 0 : null;
  const M = stepOn(L, x, y, nx, ny);
  return M ? M.n || 0 : null;
}
// (the same between the sheets of a building alone, whoever walks there: a test does, over every tile)
function stepOn(L, x, y, nx, ny) {
  const floors = L.floors,
    may = (M, i, j) => i >= 0 && j >= 0 && i < W && j < H && M.terrain[idx(i, j)] === FLOOR,
    dx = nx - x,
    dy = ny - y;
  if (Math.abs(dx) > 1 || Math.abs(dy) > 1) return null;
  if (!dx || !dy) return side(floors, L, x, y, dx, dy, may);
  // across a corner: only where both ways round it lead to the same place
  const a = side(floors, L, x, y, dx, 0, may),
    b = side(floors, L, x, y, 0, dy, may),
    a2 = a && side(floors, a, nx, y, 0, dy, may),
    b2 = b && side(floors, b, x, ny, dx, 0, may);
  return a2 && a2 === b2 ? a2 : null;
}
// Every place one can get to on foot from the door: { floor: how many tiles }, and the ones nobody can
function reach(floors) {
  const L0 = floors[0],
    q = [[L0, L0.entry.x, L0.entry.y]],
    key = (L, x, y) => L.n + ':' + idx(x, y),
    seen = new Set([key(...q[0])]);
  while (q.length) {
    const [L, x, y] = q.pop();
    for (const [dx, dy] of DIRS) {
      const M = stepOn(L, x, y, x + dx, y + dy);
      if (M && !seen.has(key(M, x + dx, y + dy))) seen.add(key(M, x + dx, y + dy)), q.push([M, x + dx, y + dy]);
    }
  }
  const lost = [];
  for (const n in floors)
    for (let k = 0; k < W * H; k++)
      if (floors[n].terrain[k] === FLOOR && !seen.has(n + ':' + k)) lost.push([+n, k % W, Math.floor(k / W)]);
  return { seen: seen.size, lost };
}
// May the traveller walk onto tile (x, y) from where they stand, on whatever floor? (the view asks before each stride)
const canStep = (s, x, y) => stepTo(s, x, y) !== null;
/* Onto another floor of the same building, at the same place of it. */
function climb(s, n) {
  const rec = areaRec(s),
    base = rec.floor ? s.areas[baseOf(rec.id)] : rec,
    id = sheetId(base.id, n),
    first = !s.areas[id],
    L = layoutOf(s, base).floors[n];
  if (first) s.areas[id] = { id, kind: 'house', indoor: true, town: base.town, b: base.b, floor: n, name: L.name || base.name };
  const at = { x: s.player.x, y: s.player.y };
  park(s);
  unpark(s, id);
  if (n) s.areas[id].from = { area: base.id, x: L.entry.x, y: L.entry.y };
  coolDown(s);
  s.player.x = at.x;
  s.player.y = at.y;
  if (first && L.says) say(s, L.says);
}
MOVES.push((s, nx, ny) => {
  const rec = areaRec(s);
  if (rec.kind !== 'house' || s.godMode) return undefined;
  const L = layoutOf(s, rec);
  if (!L.floors || idx(nx, ny) === L.exit) return undefined;
  const n = stepTo(s, nx, ny);
  if (n === null) return false;
  if (n !== (L.n || 0)) climb(s, n);
  return undefined; // the step itself is like any other
});
// under a roof (and not on one), which is what the light, the weather and the sound of a place ask
const underRoof = (s) => {
  const rec = areaRec(s);
  if (rec.kind !== 'house') return false;
  const L = layoutOf(s, rec);
  return !L.glass && !(rec.floor && L.sky);
};
// on top of a building, where it rains
const onRoof = (s) => {
  const rec = areaRec(s);
  return rec.kind === 'house' && !!rec.floor && !!layoutOf(s, rec).sky;
};
const seesOut = (s) => {
  const rec = areaRec(s);
  return rec.kind === 'house' && !!layoutOf(s, rec).out;
};

SWITCHES.push(['storeys', 'Floors, stairs and great buildings one can climb']);

/* ---------- who comes there ---------- */
const hash = (...a) => {
  let h = 2166136261;
  for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
const greatIn = (s, town) => (storeysOn(s) && interiorsOn(s, town) ? buildingsOf(s, town).filter((b) => b.great) : []);
const taskOf = (s, town, what) => {
  for (const b of greatIn(s, town)) {
    const t = (hallOf(b.great).tasks || []).find((q) => q.what === what);
    if (t) return { t, b };
  }
  return null;
};
/* Whose turn it is for a task today: so many of those who may, another few each day; no keeper leaves their door for it */
function turns(s, town, p, d, t) {
  const may = (q) => !q.keeper && !(q.job && q.job.id === 'watch') && (t.who ? q.age === t.who : true);
  if (!may(p)) return -1;
  const all = [];
  for (const q of p.town === town ? PEOPLE.of(s, town) : []) if (may(q)) all.push([hash(q.seed, d, t.what), q.id]);
  all.sort((a, b) => a[0] - b[0]);
  const i = all.findIndex((e) => e[1] === p.id);
  return i < Math.min(t.n, t.at.length) ? i : -1;
}
const PEOPLE = { of: () => [] }; // (residents.js, which reads this file's floors, says who there is)
// (first of all: a feast or a custom, asked after it, comes before any task)
HABITS.unshift({
  plan(s, town, p, d) {
    const all = greatIn(s, town);
    if (!all.length) return null;
    const out = [];
    for (const b of all)
      for (const t of hallOf(b.great).tasks || [])
        if (turns(s, town, p, d, t) >= 0)
          for (const [a, z] of t.hours) {
            const from = a + 0.3 * hash(p.seed, d);
            if (!out.some((o) => from < o[1] && z > o[0])) out.push([from, z, t.what]); // (nobody is in two places)
          }
    return out.sort((a, b) => a[0] - b[0]);
  },
  word: (what) => {
    for (const from of [C.halls || {}, C.works || {}])
      for (const id in from) for (const t of from[id].tasks || []) if (t.what === what) return t.word;
    return null;
  },
  where(s, town, p, what, d) {
    const { t, b } = taskOf(s, town, what) || {},
      i = t ? turns(s, town, p, d, t) : -1;
    if (i < 0) return null;
    const [n, x, y, turn, pose, h] = t.at[i],
      tx = Math.round(x),
      ty = Math.round(y);
    return {
      place: {
        at: idx(b.door.ox, b.door.oy),
        area: sheetId(b.id, n),
        doing: what,
        spot: { x: tx + EDGE, y: ty + EDGE, px: x - tx, pz: y - ty, h: h || 0, ry: (turn * Math.PI) / 2, pose },
      },
    };
  },
});

export {
  EDGE,
  PEOPLE,
  baseOf,
  canStep,
  climb,
  floorAt,
  floorsOf,
  hallFloors,
  hallOf,
  onRoof,
  planOf,
  reach,
  seesOut,
  stepOn,
  sheetId,
  stepTo,
  storeysOn,
  underRoof,
};
