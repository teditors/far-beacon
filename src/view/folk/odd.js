/* The impossible towns (commission 14, in parts since commission 15): a people in a land it would never choose, and what it did
   about it, which nobody there finds strange. The words and the list of parts are in the content (`odd`); the parts are in
   oddparts.js. A new impossible town is an entry there, and mostly needs nothing here.
   Some parts are read where the thing itself is made: sinking in frame.js, packed in colour.js, carved in curves.js, grown in
   afronauts.js, swept also in fixes.js (a swept house needs no awning), skates also in skate.js. */
import { PARTS } from './oddparts.js';

/* Builds the parts of T's town into its streets; whether they leave the land nothing to add. */
function oddTown(T, tools) {
  let clear = false;
  for (const p of T.st.folk.odd.parts || []) {
    const [id, o] = typeof p === 'string' ? [p, {}] : p,
      part = PARTS[id];
    if (part.canals && T.st.folk.parts.bones !== 'daykeepers') continue;
    if (part.town) part.town(T, tools, o);
    if (part.clears) clear = true;
  }
  return clear;
}
export { oddTown };
