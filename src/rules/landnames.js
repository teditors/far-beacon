/* Names for the land (commission 18; the words: content/landnames.js). Nothing is stored and nothing has to be made first: a name follows from the seed and from whose
   country it is, so it is the same before and after anybody has been there, and the same for the old worlds.
     landName(s, id)                 a country: 'The Ostermark'
     hillName(s, id)                 its heights
     riverName(s, cx, cy, sides, k)  a river in country (cx, cy), by the borders it touches (sides: 'north'...), or by k where it touches none
   A river keeps its name from country to country: going up it, border by border, one comes to where it is named. */
import { C, byId, stream } from './core.js';
import { regionId, sketchOf, wrap } from './areas.js';
import { folkOfLand } from './folk.js';
import { crossings } from './world.js';

const X = () => C.landNames;
let kept = { key: '', lands: null };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
function wordsOf(s, cx, cy) {
  const q = sketchOf(s, wrap(cx, s.world.cols), wrap(cy, s.world.rows)),
    biome = byId(C.biomes, q.biome),
    f = folkOfLand(s, biome);
  return { biome, of: X().peoples[f.parts ? f.parts.bones : f.id] || X().peoples.burghers };
}
// Every country of the world at once, so that no two are called the same.
function namesOf(s) {
  const key = [s.seed, s.realm || '', s.world.cols, s.world.rows, (s.gen && s.gen.folk) || ''].join('|');
  if (kept.key === key) return kept;
  const lands = {},
    hills = {},
    used = new Set();
  for (let cy = 0; cy < s.world.rows; cy++)
    for (let cx = 0; cx < s.world.cols; cx++) {
      const id = regionId(s, cx, cy),
        { of } = wordsOf(s, cx, cy),
        r = stream(s.seed, 'landname:' + id),
        make = (ends) => {
          let name = '';
          for (let i = 0; i < 40 && (!name || used.has(name)); i++) name = joined(pick(r, of.a), pick(r, ends));
          used.add(name);
          return name;
        };
      lands[id] = make(of.b);
      hills[id] = pick(r, of.hills).replace('{name}', pick(r, of.a).trim());
    }
  return (kept = { key, lands, hills, rivers: {} });
}
// (two vowels do not meet: Lumen + ia, but Caravella)
function joined(a, b) {
  if (/^[aeiou]/i.test(b) && /[aeiou]$/i.test(a)) return a.slice(0, -1) + b;
  return a + b;
}
const landName = (s, id) => namesOf(s).lands[id] || '';
const hillName = (s, id) => namesOf(s).hills[id] || '';

const OVER = { north: 'south', south: 'north', east: 'west', west: 'east' },
  STEP = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] };
const edgeOf = (s, cx, cy, side) => {
  const { cols, rows } = s.world;
  if (side === 'west') return 'v:' + wrap(cx - 1, cols) + ':' + cy;
  if (side === 'north') return 'h:' + cx + ':' + wrap(cy - 1, rows);
  return (side === 'east' ? 'v:' : 'h:') + cx + ':' + cy;
};
const ORDER = ['north', 'west', 'south', 'east'];
const flows = (s, cx, cy, side) => crossings(s.seed, s.world, cx, cy).find((e) => e.side === side);
function riverName(s, cx, cy, sides, k) {
  const N = namesOf(s),
    wet = ORDER.filter((q) => sides.includes(q)),
    out = wet.find((q) => !flows(s, cx, cy, q).inflow),
    first = out || wet[0],
    called = (key, x, y) => {
      if (N.rivers[key]) return N.rivers[key];
      const { of } = wordsOf(s, x, y),
        r = stream(s.seed, 'river:' + (s.realm || '') + key);
      return (N.rivers[key] = of.river.replace('{name}', joined(pick(r, of.a), pick(r, of.water))));
    };
  if (!first) return called('in:' + cx + ':' + cy + ':' + k, cx, cy);
  // up the river, over one border after another, until it comes in nowhere
  let x = cx,
    y = cy,
    side = first;
  const way = [];
  for (;;) {
    const e = flows(s, x, y, side);
    if (e.inflow) {
      // over the border: there it is the river that leaves on the other side
      x = wrap(x + STEP[side][0], s.world.cols);
      y = wrap(y + STEP[side][1], s.world.rows);
      side = OVER[side];
    }
    const key = edgeOf(s, x, y, side),
      again = way.findIndex((q) => q.key === key);
    if (again >= 0) {
      const ring = way.slice(again).sort((a, b) => (a.key < b.key ? -1 : 1))[0]; // (a river that runs round the whole world)
      return called(ring.key, ring.x, ring.y);
    }
    way.push({ key, x, y });
    const from = ORDER.find((q) => q !== side && flows(s, x, y, q).river && flows(s, x, y, q).inflow);
    if (!from) return called(key, x, y);
    side = from;
  }
}
export { hillName, landName, riverName };
