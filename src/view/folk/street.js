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
import { sculpt } from '../shape.js';
import { face } from '../houseparts.js';
import { FOLK, start } from './frame.js';
import { mix } from './colour.js';

const townOf = (st) => st.folk && FOLK[st.folk.parts.bones].town;
/* T: the town while its streets are made: K, st, r, C, L, B (a B of no building, for the skin), ts, c, W, at(tile) -> metres,
   lo and hi: the first and the last tile of its ground (groundOf in rules/areas.js), and span, how wide that is in metres;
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
  const square = size < T.span,
    o = square ? T.at(T.c) : 0,
    e = square ? 0.06 : 0; // (into the ground of the yards round it, not flush with that)
  T.K[kit || 'cobble'].add(P.box(size + e, 0.1, size + e), col, { x: o, y, z: o }, { uv: uv || 3, jitter: 0.03 });
}
// One of the old stones round the square of a town that keeps the old lore: found, not made; the people's sign is cut in it.
function loreStone(T, x, z, ry, i) {
  const put = T.stand(x, z, ry),
    h = 2.3 + ((i * 7) % 5) * 0.24,
    c = mix(T.L.stone, '#8a887e', 0.5);
  put(
    T.K.plain, // (the stone kit has the joints of blocks in it)
    sculpt(T.lite ? 9 : 14, T.lite ? 6 : 9, (a, b, d) => {
      const up = (b + 1) / 2,
        q = 0.62 - 0.2 * up + 0.05 * Math.sin(a * 5 + i * 2 + b * 3);
      return [Math.sign(a) * Math.abs(a) ** 0.6 * q + up * up * 0.12 * (i % 2 ? 1 : -1), up ** 0.8 * h, d * (0.36 - 0.1 * up)];
    }),
    c,
    0,
    -0.1,
    0,
    null,
    { jitter: 0.05 },
  );
  if (T.lite) return;
  for (const [g, col] of T.B.skin.motif(T.B, 0.5)) put(T.K.plain, g, mix(col, c, 0.45), 0, h * 0.56, 0.37, { rx: -0.03 }, { edge: 0, ink: 0 }); // prettier-ignore
}
export { loreStone, folkThing, wallBlock, pave, streets, townOf };
