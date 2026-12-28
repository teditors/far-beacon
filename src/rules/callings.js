/* Every calling's own way in a meeting (commission 12). Content: content/callings.js.

   The answers are put among those of encounters.js through ANSWERS (hooks.js), as they differ for the kind of creature that
   stands there. One that `takes` a fight move stands in its place: a move that always worked is now one with odds. */
import { C } from './core.js';
import { differ } from './encounters.js';
import { ANSWERS } from './hooks.js';

const LISTS = {};
function callingAnswers(cls, form, calm) {
  const key = cls + '|' + form + '|' + (calm ? 1 : 0);
  return (LISTS[key] =
    LISTS[key] ||
    C.callings[calm ? 'calm' : 'answers']
      .filter((a) => a.cls === cls)
      .flatMap((a) => differ(a, (a.kinds || {})[form] || ((C.foes[form] || {}).callings || {})[a.id]) || []));
}
ANSWERS.push((s, form, calm) => callingAnswers(s.char.cls, form, calm));
// A line for the screens: what this calling does in a meeting.
const callingSays = (s, cls) => C.callings.says[cls] || '';

export { callingAnswers, callingSays };
