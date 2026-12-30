/* More kinds of building (commission 17), drawn: by id as in content/works. Each { outside(B, G), within(B, G), shaft(B, G) } as the great buildings are (halls/index.js),
   and put together from halls/kit.js and works/kit.js. What turns (sails, wheels) goes into G.turning, within and without. */
import * as afronauts from './afronauts.js';
import * as burghers from './burghers.js';
import * as curves from './curves.js';
import * as daykeepers from './daykeepers.js';
import * as domes from './domes.js';
import * as finders from './finders.js';
const WORKS = Object.assign({}, afronauts, burghers, curves, daykeepers, domes, finders);
export { WORKS };
