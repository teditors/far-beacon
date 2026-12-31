/* How it shows what has befallen a town's people (commission 16; the words are in content/conditions.js, the rules in rules/conditions.js). One entry for each
   condition, and every one of them works on any people, as it asks their skin for walls, windows and signs, and takes their colours:

     bend(C, folk)          changes the colours of a building (C: colour.js)
     land(folk)             the land it is to be drawn as standing in, if that is not the one it is in
     building(B, build)     builds a house round build(), which makes it as it would have been; returns how high it reaches
     great(B, build)        the same for a great building one can climb, whose floors must stay where they are (halls/), if `building` would move them
     town(T, tools)         what stands in the streets          centre(T, put, after)   what stands in the square, on two tiles (placeOf), 7.6 by 3.6 m;
                            after: the way it was settled, or undefined

   Nothing of it stands in a doorway, and the ground storey is as it was, since one can walk into it. */
import { BEND } from './colour.js';
import { castaway } from './castaway.js';
import { exile } from './exile.js';
import { expecting } from './expecting.js';
import { last } from './last.js';
import { rich } from './rich.js';
import { HIDE } from './hidden.js';

const COND = { castaway, exile, expecting, last, rich };
for (const id in COND) if (COND[id].bend) BEND[id] = COND[id].bend;
const of = (st) => COND[st.folk && st.folk.condition] || {};
const befallen = (B, build) => {
  const c = of(B.st),
    how = (B.b.great && c.great) || c.building;
  return how ? how(B, build) : build();
};
function befallenTown(T, tools) {
  const c = of(T.st);
  if (c.town) c.town(T, tools);
  // the thing in the square shows its face to the middle of it: what is built facing south is turned about where it stands in the south half
  if (!T.place) return;
  const { x, z } = T.place,
    U = z > 0 ? Object.assign({}, T, { stand: (a, b, ry) => T.stand(2 * x - a, 2 * z - b, ry + Math.PI) }) : T,
    centre = c.centre || HIDE[T.st.folk.hides]; // (what a town hides has something in its square too: hidden.js)
  if (centre) centre(U, U.stand(x, z, 0), T.st.folk.after);
}
// (as the style of a town is made: buildings.js)
function landFor(folk) {
  const c = COND[folk.condition];
  if (c && c.land) folk.land = c.land(folk);
}
export { landFor, COND, befallen, befallenTown };
