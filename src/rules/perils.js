/* What the troubles of the journey share (commission 12, part three): the climate they come from, and the rule that they
   take turns. Each trouble is a piece of its own: astray.js, ills.js, hazards.js, plans.js. What they ask of you at a
   moment is shown by moments.js.

   Kept in s.perils: last  when the last trouble that came looking for you ended. */
import { C, biomeOf } from './core.js';

const climate = (s, b = biomeOf(s)) => (b.parts && b.parts.climate) || C.townLooks.biomeClimate[b.id] || 'temperate';
// BUSY: functions (s) => true while that piece has you in trouble.
const BUSY = [];
const REST = 5 * 60; // minutes of peace after a trouble before another comes looking for you
const peril = (s) => (s.perils = s.perils || { last: -REST });
const ended = (s) => (peril(s).last = s.time);
// May a trouble that chooses its moment come now?
const quiet = (s) => !s.over && !s.combat && !s.moment && s.time - peril(s).last >= REST && !BUSY.some((f) => f(s));

export { BUSY, climate, ended, peril, quiet };
