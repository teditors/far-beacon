/* What a people puts between its houses (commission 14): the paving, the square, things in the street, the wall round a
   town that has one, and its gates. Each culture gives `town` (burghers-town.js...):

     paving(T)          the streets and the square, over the packed earth every town has
     square(T)          what stands in the square, clear of the well and of the middle of the streets
     things             { name: (T, put, r) } what stands beside the houses, along with the things of the town's trade; put is
                        in the thing's own frame: its back to the wall it stands at, z out into the street
     wall(T, B, ts)     one stretch of the outer wall, ts long, z outward; B as for a building (frame.js)
     gate(T, B, tw)     one tower beside a gate

   These follow the bones; walls and roofs in them are asked for from the skin, as in a building. */
import { P } from '../kit.js';
import { face } from '../houseparts.js';
import { FOLK, start } from './frame.js';

const townOf = (st) => st.folk && FOLK[st.folk.parts.bones].town;
/* T: the town while its streets are made: K, st, r, C, L, B (a B of no building, for the skin), ts, c, W, at(tile) -> metres,
   open(x, y): no wall and nobody's place; free(x, y): and no door opens there; stand(x, z, ry) -> put */
function streets(K, st, r, o) {
  const B = start(K, st, r, { cx: 0, cz: 0, w: 1, d: 1 });
  return Object.assign({ K, st, r, B, C: B.C, L: B.L, lite: B.lite, stand: (x, z, ry) => face(x, z, ry || 0) }, o);
}
// One of their things beside a house; ry looks away from the wall.
function folkThing(T, i, x, z, ry) {
  const all = Object.values(townOf(T.st).things);
  all[i % all.length](T, face(x, z, ry), T.r);
}
// B for a block of the outer wall at (x, z), its outside along ry.
const wallBlock = (T, x, z, ry) => Object.assign(start(T.K, T.st, T.r, { cx: x, cz: z, w: T.ts, d: T.ts, ry }), { C: T.C }); // one colour, all round
// a plain slab over the whole town, or over the square (whose middle is that of the middle tile, half a tile from the town's)
function pave(T, size, y, col, kit, uv) {
  const o = size < T.W * T.ts ? T.at(T.c) : 0;
  T.K[kit || 'cobble'].add(P.box(size, 0.1, size), col, { x: o, y, z: o }, { uv: uv || 3, jitter: 0.03 });
}
export { folkThing, wallBlock, pave, streets, townOf };
