/* The great buildings (commission 17): each people's own, outside and in, of the plan the rules walk (content/halls.js; rules/storeys.js). frame.js
   asks for the outside, in a group of its own so that it can be put away while one is within; room.js for the inside.

     outside(B, G), within(B, G), shaft(B, G)   in the file of each people, on a building B as its houses are made (frame.js) with the measures G (kit.js): a mixed
                                   people has the hall of whoever gave the bones, in the stuff and colours of whoever gave the skin. shaft: the stair, which
                                   one also sees into from the roof. outside gives how high it reaches; within { beams }: what light.js makes of its windows */
import * as afronauts from './afronauts.js';
import * as burghers from './burghers.js';
import * as curves from './curves.js';
import * as daykeepers from './daykeepers.js';
import * as domes from './domes.js';
import * as finders from './finders.js';
import { WORKS } from '../works/index.js';
const HALLS = { afronauts, burghers, curves, daykeepers, domes, finders };
const hallFor = (id) => HALLS[id] || WORKS[id] || null; // (works: more kinds of building)
export { HALLS, hallFor };
