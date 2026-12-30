/* More kinds of building (commission 17): what a people builds beside its houses and its hall, because it is that people: a windmill, a ball court, a house of
   butterflies. Each is drawn in content/works/ just as the great buildings are in content/halls.js (rules/storeys.js), only smaller, and has somebody in it with
   something to do. Which of them a town has is settled as it is founded and written in its record: rec.works = [[id, x0, y0]...], the town tile of its corner.
   A town of two peoples builds some of either's. */
import { C } from './core.js';
import { SWITCHES } from './hooks.js';

const X = () => C.works || {};
const worksOn = (s) => !(s.off && s.off.works);
// how many a town has, by its size: this many for certain, and perhaps one more
const MANY = { hamlet: [0, 0.4], village: [1, 0.4], town: [2, 0.5], city: [4, 0.5] };
/* The kinds that town would have, the ones it wants most first; f: its peoples (folk.js) */
function worksFor(s, f, land, r) {
  if (!worksOn(s)) return [];
  const asked = s.gen && s.gen.work, // (to look at one: tools, tests)
    of = [f.parts.bones, f.parts.skin, f.two && f.two.id].filter((id, i, l) => id && l.indexOf(id) === i),
    all = Object.keys(X()).filter((id) => of.includes(X()[id].of) && !(X()[id].not || []).includes(land));
  if (asked) return [].concat(asked).filter((id) => X()[id]);
  const [n, p] = MANY[s.town.size] || [0, 0];
  const pool = all.map((id) => [r(), id]).sort((a, b) => a[0] - b[0]); // prettier-ignore
  return pool.slice(0, n + (r() < p ? 1 : 0)).map((e) => e[1]);
}
SWITCHES.push(['works', 'More kinds of building (new worlds)']);
export { worksFor, worksOn };
