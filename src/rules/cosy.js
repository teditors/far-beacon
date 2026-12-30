/* Rooms people have sat down in (commission 16, part of `customs`). rules/rooms.js furnishes a room along its walls and puts one table in it;
   in a large room that leaves a dance floor. Here the rest of it is lived in: seats drawn up to the fire, with a rug before it; a second table, or a rug with
   seats round it, wherever the floor is emptiest; a mat beside a bed; a bench along a bare wall.

   Every seat and table is put down only if the whole house can still be walked with all of these standing in it as if they were walls, so
   there is always a way round; and nothing within a step of a doorway. What was in the room before is not touched, so what was taken from a house stays taken. */
import { C, FLOOR, H, W, WALL, idx } from './core.js';
import { thingKind } from './things.js';

const LIVED = ['living', 'kitchen', 'taproom', 'hall', 'dining', 'sleeping', 'study', 'sickroom'];
const FLAT = ['rug', 'tapestry', 'curtain', 'icon', 'cobweb', 'robes', 'nets'];

/* o: { terrain, rooms: [{ purpose, tiles }], things, doorways (a set of tiles), door, grade, kind, ts (metres a tile), r (dice of its own) } */
function cosy(o) {
  const { terrain, things, r, ts } = o,
    T = C.cosy,
    added = [],
    put = (k, X, Y, ry, extra) => {
      const x = Math.floor(X),
        y = Math.floor(Y),
        t = { id: 'c' + added.length, k, x, y, px: Math.round((X - x - 0.5) * 100) / 100, pz: Math.round((Y - y - 0.5) * 100) / 100, h: 0, ry: Math.round(ry * 100) / 100 }; // prettier-ignore
      if (thingKind(k).grades) t.g = o.grade;
      Object.assign(t, extra || {});
      added.push(t);
      things.push(t);
      return t;
    },
    // where something stands already, in tiles; and what would stand in the way with all of this in place
    solid = things.filter((t) => thingKind(t.k).fixed && !FLAT.includes(t.k)),
    filled = new Set(solid.flatMap((t) => t.tiles || [idx(t.x, t.y)])),
    walls = new Set(),
    ways = [...o.doorways, idx(o.door.x, o.door.y)],
    byDoor = (k) => ways.some((d) => Math.max(Math.abs((d % W) - (k % W)), Math.abs(Math.floor(d / W) - Math.floor(k / W))) <= 1),
    gap = (X, Y, not) =>
      Math.min(9, ...solid.filter((t) => t !== not).map((t) => Math.hypot(t.x + 0.5 + t.px - X, t.y + 0.5 + t.pz - Y) - (t.tiles ? 0.9 : 0.4))), // prettier-ignore
    walkable = () => {
      const open = (k) => terrain[k] === FLOOR && !walls.has(k),
        start = idx(o.door.x, o.door.y),
        seen = new Set([start]),
        q = [start];
      while (q.length) {
        const k = q.pop();
        for (const n of [k - 1, k + 1, k - W, k + W]) if (n >= 0 && n < W * H && open(n) && !seen.has(n)) seen.add(n), q.push(n);
      }
      for (let k = 0; k < W * H; k++) if (open(k) && !seen.has(k)) return false;
      return true;
    },
    before = walkable(), // (a few old houses have a corner nobody can reach: then only what makes it no worse)
    // may something stand on these places?
    stand = (spots, inRoom) => {
      const ks = [...new Set(spots.map(([X, Y]) => idx(Math.floor(X), Math.floor(Y))))];
      if (ks.some((k) => !inRoom.has(k) || terrain[k] !== FLOOR || filled.has(k) || walls.has(k) || byDoor(k))) return false;
      ks.forEach((k) => walls.add(k));
      if (before && walkable()) return true;
      ks.forEach((k) => walls.delete(k));
      return false;
    };
  if (!before) return added;
  for (const room of o.rooms) {
    if (!LIVED.includes(room.purpose)) continue;
    const inRoom = new Set(room.tiles),
      own = things.filter((t) => inRoom.has(idx(t.x, t.y)) && !added.includes(t)),
      seat = o.grade ? 'chair' : 'stool',
      isles = []; // the middles of what has been arranged here
    // 1. up to the fire
    const fire = own.find((t) => t.k === 'hearth') || own.find((t) => t.k === 'stove' && r() < 0.6);
    if (fire) {
      const s = Math.sin(fire.ry),
        c = Math.cos(fire.ry),
        at = (f, a) => [fire.x + 0.5 + fire.px + (s * f + c * a) / ts, fire.y + 0.5 + fire.pz + (c * f - s * a) / ts],
        rug = at(1.55, 0);
      if (inRoom.has(idx(Math.floor(rug[0]), Math.floor(rug[1]))) && !own.some((t) => t.k === 'rug' && Math.hypot(t.x + 0.5 - rug[0], t.y + 0.5 - rug[1]) < 1.6)) put('rug', ...rug, fire.ry); // prettier-ignore
      let n = 0;
      for (const a of [1.25, -1.25]) {
        const p = at(2.05, a);
        if (gap(...p, fire) < 0.35 || !stand([p], inRoom)) continue;
        put(seat, ...p, Math.atan2(fire.x + 0.5 + fire.px - p[0], fire.y + 0.5 + fire.pz - p[1]));
        n++;
      }
      const p = at(3.1, 0);
      if (room.tiles.length > 24 && r() < 0.6 && gap(...p) > 0.8 && stand([at(3.1, 0.4 * ts), at(3.1, -0.4 * ts)], inRoom)) (put('bench', ...p, fire.ry + Math.PI), n++); // prettier-ignore
      if (n) isles.push(at(2, 0));
    }
    // 2. where the floor is emptiest, again and again until it is not
    const most = Math.min(T.most, Math.floor(room.tiles.length / T.each));
    for (let i = 0; i < most; i++) {
      let best = null,
        far = T.empty;
      for (const k of room.tiles) {
        const X = (k % W) + 0.5,
          Y = Math.floor(k / W) + 0.5;
        // as far as may be from walls, furniture, doors and what was arranged before
        let edge = 9;
        for (const d of [1, 2, 3]) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (!inRoom.has(k + a + b * W) || terrain[k + a + b * W] !== FLOOR) edge = Math.min(edge, d); // prettier-ignore
        const e = Math.min(edge + 0.3, gap(X, Y), ...isles.map(([a, b]) => Math.hypot(a - X, b - Y) - 0.9), ...ways.map((d) => Math.hypot((d % W) + 0.5 - X, Math.floor(d / W) + 0.5 - Y) - 0.4)); // prettier-ignore
        if (e > far + 1e-6) (far = e), (best = [X, Y]);
      }
      if (!best) break;
      isles.push(best);
      const turn = Math.floor(r() * 2) * (Math.PI / 2),
        table = r() < (T.table[room.purpose] || 0) && stand([best], inRoom);
      put('rug', ...best, turn, { big: 1 });
      if (table) put('table', ...best, turn), solid.push(things[things.length - 1]);
      // seats about it: at a table square to it, round a rug in a ring
      const n = table ? 4 : 2 + Math.floor(r() * 3),
        out = table ? [0.375 + 0.3, 0.575 + 0.3] : [1.05, 1.15],
        from = table ? turn : r() * 6.28;
      for (let j = 0; j < n; j++) {
        const a = from + (j * 2 * Math.PI) / n,
          d = out[j % 2] / ts,
          q = [best[0] + Math.sin(a) * d, best[1] + Math.cos(a) * d],
          home = idx(Math.floor(q[0]), Math.floor(q[1])) === idx(Math.floor(best[0]), Math.floor(best[1]));
        if (table && r() < 0.15) continue;
        if (!(table && home) && !stand([q], inRoom)) continue;
        solid.push(put(table && !o.grade ? 'stool' : seat, ...q, a + Math.PI + (table ? 0 : (r() - 0.5) * 0.5)));
      }
      if (table) {
        // something left on it
        for (const k of T.left) if (r() < 0.45) put(k, best[0] + (r() - 0.5) * 0.45, best[1] + (r() - 0.5) * 0.3, r() * 6.28, { h: thingKind('table').top }); // prettier-ignore
      }
    }
    // 3. a mat beside the bed, to put one's feet on
    for (const b of own.filter((t) => t.k === 'bed')) {
      if (r() > 0.55) continue;
      const e = r() < 0.5 ? 1 : -1,
        q = [b.x + 0.5 + b.px + (Math.cos(b.ry) * e * 1.0) / ts, b.y + 0.5 + b.pz - (Math.sin(b.ry) * e * 1.0) / ts],
        k = idx(Math.floor(q[0]), Math.floor(q[1]));
      if (inRoom.has(k) && !filled.has(k) && terrain[k] === FLOOR) put('rug', ...q, b.ry + Math.PI / 2, { g: 0 });
    }
    // 4. a bench along an inner wall with nothing against it (what stands against a wall stands in its tiles, which are only on one side of it)
    if (room.tiles.length > 16)
      for (const k of room.tiles) {
        if (terrain[k] !== FLOOR) continue;
        const x = k % W,
          y = Math.floor(k / W),
          dir = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([a, b]) => [-1, 0, 1].every((e) => inRoom.has(idx(x + b * e, y + a * e)) && !inRoom.has(idx(x + a + b * e, y + b + a * e)) && terrain[idx(x + a + b * e, y + b + a * e)] === WALL)); // prettier-ignore
        if (!dir || gap(x + 0.5, y + 0.5) < 1.2 || r() > 0.4) continue;
        const Q = (e) => [x + 0.5 + dir[1] * e, y + 0.5 + dir[0] * e];
        if (!stand([Q(0.4), Q(-0.4)], inRoom)) continue;
        solid.push(put('bench', x + 0.5 + dir[0] * 0.26, y + 0.5 + dir[1] * 0.26, Math.atan2(-dir[0], -dir[1])));
        break;
      }
  }
  return added;
}
export { cosy };
