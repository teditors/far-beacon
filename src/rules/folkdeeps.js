/* A place of its own under some of each people's towns (commission 17; content/folkdeeps.js), part of the `marks` piece. A dungeon like the others for everything that knows of
   dungeons (deeps.js: the stair in the street, the level built when one first goes down, the jump list), but of one level, lit, and nobody lives there who means harm.
   Each has a plan of its own: PLANS[layout](r) gives { t: the terrain, start: where one comes in }. */
import { C, H, W, WALL, FLOOR, clamp, idx, on, stream } from './core.js';
import { GENERATORS, mapOf, townId } from './areas.js';
import { folkAt } from './folk.js';
import { placeStairs, themeById } from './deeps.js';

const dig = (t, x0, y0, x1, y1) => {
  for (let y = Math.max(1, y0); y <= Math.min(H - 2, y1); y++)
    for (let x = Math.max(1, x0); x <= Math.min(W - 2, x1); x++) t[idx(x, y)] = FLOOR;
};
const round = (t, cx, cy, r, v) => {
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) if (Math.hypot(x - cx, y - cy) <= r) t[idx(x, y)] = v === undefined ? FLOOR : v;
};
const PLANS = {
  // long aisles between walls of drawers, a way across them in the middle, and a reading room at the end
  aisles(r) {
    const t = new Array(W * H).fill(WALL),
      n = 4 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) dig(t, 8, 8 + i * 3, 26, 9 + i * 3);
    for (const x of [8, 9, 17, 25, 26]) dig(t, x, 8, x, 9 + (n - 1) * 3);
    dig(t, 14, 3, 20, 6), dig(t, 17, 6, 17, 8);
    return { t, start: idx(17, 9 + (n - 1) * 3) };
  },
  // a round hall with the well in the middle, a ring about it, four ways out to four small rooms
  rings() {
    const t = new Array(W * H).fill(WALL);
    round(t, 18, 18, 9.4);
    round(t, 18, 18, 7.2, WALL);
    round(t, 18, 18, 5.4);
    for (const [x, y] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ]) {
      // prettier-ignore
      dig(t, 18 + Math.min(0, x * 13), 18 + Math.min(0, y * 13), 18 + Math.max(0, x * 13), 18 + Math.max(0, y * 13));
      round(t, 18 + x * 13, 18 + y * 13, 2.3);
    }
    for (const [x, y] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) t[idx(18 + x, 18 + y)] = WALL; // prettier-ignore
    return { t, start: idx(18, 32) };
  },
  // round clearings, one opening into the next
  glades(r) {
    const t = new Array(W * H).fill(WALL);
    let x = 9 + Math.floor(r() * 4),
      y = 26,
      first = null;
    for (let i = 0; i < 9; i++) {
      const q = 2.2 + r() * 2;
      round(t, x, y, q);
      first = first === null ? idx(x, y) : first;
      const a = i * 0.85 + r() * 0.9 + 4.4,
        nx = clamp(Math.round(x + Math.cos(a) * 6), 5, W - 6),
        ny = clamp(Math.round(y + Math.sin(a) * 6), 5, H - 6);
      for (let k = 0; k <= 12; k++) round(t, x + ((nx - x) * k) / 12, y + ((ny - y) * k) / 12, 1);
      (x = nx), (y = ny);
    }
    return { t, start: first };
  },
  // a round floor, and five ways out of it to five round rooms
  star() {
    const t = new Array(W * H).fill(WALL);
    round(t, 18, 18, 6.3);
    let start = 0;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2,
        [x, y] = [18 + Math.cos(a) * 12, 18 + Math.sin(a) * 12];
      for (let k = 0; k <= 20; k++) round(t, 18 + (Math.cos(a) * 12 * k) / 20, 18 + (Math.sin(a) * 12 * k) / 20, 0.8);
      round(t, x, y, 2.6);
      if (!i) start = idx(Math.round(x), Math.round(y));
    }
    return { t, start };
  },
  // one long way that swings from side to side, wide where it turns
  bends(r) {
    const t = new Array(W * H).fill(WALL),
      p = r() * 0.6;
    for (let k = 0; k <= 220; k++) {
      const u = k / 220,
        x = 18 + Math.sin(u * 9.4 + p) * 11,
        y = 4 + u * 27;
      round(t, x, y, 1.1 + 1.5 * Math.abs(Math.sin(u * 9.4 + p)) ** 6 + (u > 0.94 ? 1.2 : 0));
    }
    return { t, start: idx(Math.round(18 + Math.sin(p) * 11), 4) };
  },
  // one small room after another, with a door to some of the next ones: every one can be come to
  closets(r) {
    const t = new Array(W * H).fill(WALL),
      n = 5,
      been = new Set(['2,4']),
      way = [[2, 4]],
      cell = (a) => 5 + a * 5;
    dig(t, cell(2), cell(4), cell(2) + 3, cell(4) + 3);
    while (way.length) {
      const [a, b] = way[way.length - 1],
        next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [a + i, b + j]).filter(([i, j]) => i >= 0 && j >= 0 && i < n && j < n && !been.has(i + ',' + j)); // prettier-ignore
      if (!next.length) {
        way.pop();
        continue;
      }
      const [c, d] = next[Math.floor(r() * next.length)];
      been.add(c + ',' + d);
      way.push([c, d]);
      dig(t, cell(c), cell(d), cell(c) + 3, cell(d) + 3);
      const x = Math.max(cell(a), cell(c)) - 1,
        y = Math.max(cell(b), cell(d)) - 1;
      if (a !== c) dig(t, x, cell(b) + 1, x, cell(b) + 1 + (r() < 0.4 ? 1 : 0));
      else dig(t, cell(a) + 1, y, cell(a) + 1 + (r() < 0.4 ? 1 : 0), y);
    }
    return { t, start: idx(cell(2) + 1, cell(4) + 2) };
  },
};
// which towns have theirs, when a world is made (after its dungeons: deeps.js)
on('worldBorn', (s) => {
  if (!s.world.marks || !s.deeps) return;
  const r = stream(s.seed, 'folkdeeps');
  let n = s.deeps.reduce((a, d) => Math.max(a, +d.id.slice(1) || 0), 0);
  for (const t of [s.town].concat(s.towns || [])) {
    const roll = r(),
      which = r();
    if (!t) continue;
    const id = townId(t),
      size = (t.size && t.size.id) || t.size || 'town',
      odds = C.folkDeeps.chance[size];
    if (roll >= (odds === undefined ? C.folkDeeps.chance.town : odds) || s.deeps.some((d) => d.area === id)) continue;
    const f = folkAt(s, t, true),
      th = C.folkDeeps.themes.find((q) => q.of === f.parts.bones);
    if (!th) continue;
    const free = th.names.filter((q) => !s.deeps.some((d) => d.name === q));
    s.deeps.push({
      id: 'd' + ++n,
      theme: th.id,
      name: (free.length ? free : th.names)[Math.floor(which * (free.length || th.names.length))],
      area: id,
      at: 'town',
      depth: 1,
      quiet: 1,
    });
    const m = s.areas[id] && (s.areas[id].map || id === s.area) ? mapOf(s, id) : null;
    if (m) placeStairs(s, id, m);
  }
});

const deep = GENERATORS.deep;
GENERATORS.deep = (s, rec) => {
  const th = themeById(rec.theme);
  if (!th || !th.of) return deep(s, rec);
  const { t, start } = PLANS[th.layout](stream(s.seed, 'area:' + rec.id)),
    x = start % W,
    y = Math.floor(start / W),
    up = [start + W, start - W, start - 1, start + 1].find((i) => t[i] === FLOOR) || start;
  rec.entry = { x, y };
  return { terrain: t, sites: { [up]: { kind: 'exit' } }, depots: {}, creatures: [] };
};
export { PLANS };
