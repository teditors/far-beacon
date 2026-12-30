/* The common land round a town that does not fill its map (commission 16; how much it takes up is settled with its plan, townplan.js): what stands out there, from
   content/townplans.js `ground.common`, by the land. Each thing takes a tile (stands.js), keeps off the ways in from all four sides, and has free ground all round
   it, so there is a way past everywhere.

   commonOf(s, townId)   [{ x, y, kind, seed }], the same for as long as the town stands */
import { C, FLOOR, H, W, idx, stream } from './core.js';
import { groundOf, mapOf, townById } from './areas.js';
import { STANDS } from './stands.js';
import { folkAt } from './folk.js';

let kept = { map: null, out: [] };
function commonOf(s, town) {
  const rec = s.areas && s.areas[town];
  if (!rec || rec.kind !== 'town' || !rec.ground || (s.off && s.off.ground)) return [];
  const map = mapOf(s, town);
  if (!map || !map.terrain) return [];
  if (kept.map === map.terrain) return kept.out;
  const { lo, hi } = groundOf(rec),
    X = C.townPlans.ground,
    kinds = X.common[folkAt(s, townById(s, town)).land] || X.common.temperate,
    all = Object.values(kinds).reduce((a, b) => a + b, 0),
    r = stream(s.seed, 'common:' + town),
    out = [],
    outside = (x, y) => Math.min(x, y) < lo - 1 || Math.max(x, y) > hi + 1;
  let n = Math.floor((W * H - (hi - lo + 3) ** 2) / X.room);
  for (let tries = 0; tries < 400 && n > 0; tries++) {
    const x = 1 + Math.floor(r() * (W - 2)),
      y = 1 + Math.floor(r() * (H - 2)),
      k = idx(x, y);
    let v = r() * all;
    const kind = Object.keys(kinds).find((q) => (v -= kinds[q]) < 0),
      seed = Math.floor(r() * 9973);
    if (!outside(x, y) || Math.min(Math.abs(x - 18), Math.abs(y - 18)) < 3) continue;
    if (map.terrain[k] !== FLOOR || map.sites[k] || out.some((q) => Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) < 2)) continue;
    out.push({ x, y, kind, seed });
    n--;
  }
  kept = { map: map.terrain, out };
  return out;
}
STANDS.push(commonOf);
export { commonOf };
