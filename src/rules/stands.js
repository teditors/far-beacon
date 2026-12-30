/* What stands in the middle of a town and is not a house (commission 16): a boat, a great chair, a table. The town's map knows walls and doors and nothing of these,
   so they are asked for here, and nobody walks through them: not you (passable, map.js), not those who live there (residents.js: their ways, and where they
   stand about), not a crowd, which keeps to the same free tiles. The view leaves the place clear of all else (`open` in townGroupG, buildings.js).

     STANDS     functions (s, townId) => [{ x, y }] tiles taken, or null; the same for as long as the town stands
     standsIn(s, townId)   all of them, as a set of tile numbers */
import { FLOOR, W, idx } from './core.js';

const STANDS = [];
let kept = { key: null };
const none = new Set();
function standsIn(s, town) {
  const rec = s.areas && s.areas[town];
  if (!rec || rec.kind !== 'town') return none;
  const key = [s.seed, s.realm || '', town, JSON.stringify(s.off || {})].join('|');
  if (kept.key !== key) {
    const l = STANDS.flatMap((f) => f(s, town) || []);
    kept = { key, set: l.length ? new Set(l.map((q) => idx(q.x, q.y))) : none };
  }
  return kept.set;
}
const standsAt = (s, x, y) => standsIn(s, s.area).has(idx(x, y));
/* Two tiles side by side, east and west, in the square, as near its middle as they may be, with a step of free ground all round them and out of the two
   main streets; begun in quarter n. Where the houses stand close they may touch the free ground, but no door does. Null if there is no such place. */
const TRY = [[2, 3], [3, 3], [2, 2], [3, 2], [4, 2], [4, 3], [2, 4], [3, 4]]; // prettier-ignore
function spotFor(map, n) {
  for (const near of [true, false])
    for (const [a, b] of TRY)
      for (let i = 0; i < 4; i++) {
        const q = (i + n) % 4,
          x = 18 + (q % 2 ? -a - 1 : a),
          y = 18 + (q > 1 ? -b : b);
        let ok = true;
        for (let u = x - 1; u <= x + 2 && ok; u++)
          for (let v = y - 1; v <= y + 1 && ok; v++) {
            const k = v * W + u,
              on = v === y && u >= x && u <= x + 1,
              st = map.sites[k];
            ok = map.terrain[k] === FLOOR ? !st || (st.kind === 'folk' && !on) : !on && !near;
          }
        if (ok)
          return [
            { x, y },
            { x: x + 1, y },
          ];
      }
  return null;
}
export { STANDS, spotFor, standsAt, standsIn };
