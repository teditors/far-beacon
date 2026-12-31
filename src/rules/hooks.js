/* Hooks that let a self-contained piece plug itself in without editing the shared files.
   - NOTES: functions (s) => [{ label, text }] describing this world; the Journal screen shows them all.
   - SWITCHES: [id, label] pairs for the Tinker panel's on/off switches (s.off[id]). A piece has one while it is being
     tried out, to compare the game with and without it; when it is merged for good the switch goes, and its checks
     with it. What stays: `felineroll` (theme.js).
   A piece also adds stat sources with SOURCES.push (stats.js), systems with SYSTEMS.push (systems.js), and listens for
   'worldBorn' (emitted at the end of newGame, with { rnd, off }) to roll and announce what it adds to a new world. */
const NOTES = [];
// SKETCHERS: functions (seed, world, off, set) run in newGame right after the world's sketch is made, before any land is
// built, so a piece can change what each region will be. LOADERS: functions (s) run when a save is loaded, before
// anything else, so a piece can rebuild what it derives from the seed.
const SKETCHERS = [];
// LATE: what a module that is read early must be able to ask of one that is read later (tour.js, of the land and the plot). The order in which modules are
// read is the order in which their listeners hear that a world is born, so an import that pulled one of them forward would change every world.
const LATE = {};
// ACTIONS: functions (s, site, list) that may push buttons onto the list of actions for where the player stands.
const ACTIONS = [];
// LAST_ACTIONS: functions (s, list) => list, run on the finished list of buttons (a shut door's change to a knock).
const LAST_ACTIONS = [];
// TALK: { info(s), use(s, option, arg) } for people a piece puts in the world; the first whose info(s) answers speaks.
const TALK = [];
// LORE: functions (s, speech) for the elder of a town that keeps the old lore; one that says its piece returns true, and then
// the elder does not simply tell everything (the script: commission 11).
const LORE = [];
// ITEM_HOOKS: functions (s, item, options) that may finish an item genItem has just made.
const ITEM_HOOKS = [];
const LOADERS = [];
// TUNERS: functions (seed, tun, off, year, set) run in newGame right after the year has set the tuning numbers and before
// the world is sketched, so a piece can change the world's size or other numbers fixed at creation.
const TUNERS = [];
// TOWN_MAKERS: functions (s, t, r) run for each town made after the first (a piece adds towns), with s.town standing
// for the new town t (see withTown) and r its own random stream, so a piece can give it what the first town gets.
const TOWN_MAKERS = [];
// SETTLERS: functions (s, t, set) run as a town's record is made, before anything else is known of it: who lives there
// (folk.js).
const SETTLERS = [];
// FOLK_MORE: functions (s, t, f, W) adding to what folkAt says of the people of town t (f), W the peoples of the world.
const FOLK_MORE = [];
// TOWN_PLANS: functions (s, rec, plaza) that may lay out a town in place of the usual cross of streets, giving its lots
// ({ cells, door, dist, arm }, as townlife.js makes them; sure: one that is always built on), or null.
const TOWN_PLANS = [];
/* EMPTIES: { key(s, town), of(s, town, b) }: whether the house b of a town stands empty (true or false, or undefined to leave it to the dice); key changes
   whenever the answers do (conditions.js). */
const EMPTIES = [];
// WEIGHTS: functions (s) giving more weight the traveller carries (materials, trade goods).
const WEIGHTS = [];
// RUMOURS: functions (s, out) that may push rumours onto the list a townsperson picks from; each is a function () giving
// the words (and marking the map, if the rumour points somewhere).
const RUMOURS = [];
// PLACES: functions (s, out) that push places god mode can jump to: { id, group, label, go(s) }.
const PLACES = [];
// COSTS: functions (s, x, y, mc) returning the cost of a step ({ mins, cost, base }), given the usual one (flying).
const COSTS = [];
const SELL_CHECKS = []; // (s, item) -> true if the merchant will not have it (it says why, and does what follows)
// LOOKS: functions (s, rec) giving how a level a piece owns looks ({ stone, floor, bg, glow, void, title... }), or null.
const LOOKS = [];
// OBJECTIVES: functions (s, goalArea) that may turn the goal into another: the way to the door of the world the goal
// is in ({ text, at: { area, x, y } }), or null to leave it alone. goalArea null means a place of the home world.
const OBJECTIVES = [];
// ENTRANCES: functions (s, areaId) saying how a level a piece owns is entered from the area it opens off:
// { area, x, y, act, fly } or null (see route.js).
const ENTRANCES = [];
// AFTER_LOAD: functions (s) run when a save has loaded and been upgraded, before its maps are put away.
const AFTER_LOAD = [];
// LEVELS: for levels a piece owns, by area kind: LEVELS[kind](s) takes the stair down (goDown calls it).
const LEVELS = {};
// MOVES: functions (s, nx, ny, dx, dy) run as a step begins, before the usual rules; one that handles the step (going
// through a door into a building, or out of one: commission 7) returns true or false, others undefined.
const MOVES = [];
// ITEM_NAMES / ITEM_VALUES: functions (item) giving its name or worth in coin, or null / undefined to leave it to the usual
// rules (things picked up, and what they really are: commission 7).
const ITEM_NAMES = [];
const ITEM_VALUES = [];
// STEPPERS: functions (s, creature) => true if a piece moves that creature itself (commission 12: beasts.js).
const STEPPERS = [];
// MEETINGS: { start(s, c, first), attack(s), flee(s), turn(s) } for a piece that plays a meeting with a creature its own way
// (commission 12: encounters.js): the first whose start returns true has it, and s.combat.enc is set while it lasts.
const MEETINGS = [];
// ANSWERS: functions (s, form, calm) => more answers for a meeting with that kind of creature, in the form of
// content/encounters.js (commission 12: callings.js).
const ANSWERS = [];
/* SHOWS: what a piece changes in a meeting (commission 12: packs.js, great.js). Every part may be left out.
     act(s, form, id)   an act of its own, or nothing         list(s, c, mood, at, list) => what it may do next
     begin(s, c)        a meeting has begun                   did(s, does)     it did what it had shown
     answered(s, R)     your answer came out so               turned(s)        a turn is over
     flags(s, f) => more flags of where you both stand        fare(s, id) => added to that answer's chance
     where(s) => words for the panel                      begun(s, c)      the first words have been said
     takes(s, c) => true if a creature that does not live wild is met in this way too
     form(s, c) => what sort of thing it is in a meeting, if not its form ('person': content/foes.js)
     why(s, c) => its reason (content/beasts.js), if not the one its day gives it
     comes(s, a, ok, R) => what comes of the answer a instead of R        soft(s, a) => how much of its `will` is left
     end(s, c, how) => what is different about this end { text, xp, low, tone } */
const SHOWS = [];
// TALK_MORE: more to ask of people: { options(s, p, level) -> [...], use(s, p, id, arg, level) -> words or null }.
const TALK_MORE = [];
/* HABITS: what a town's people do together that their neighbours do not (commission 14: folk.js):
     { plan(s, town, person, day) => [[from, to, what]...] hours of the day it takes, or nothing     word(what) => 'sweeping'
       where(s, town, person, what, day) => { at: 'door' or 'square', pose } } */
const HABITS = [];
// STRANGERS: functions (s, name) => what one can tell of a stranger met on the road by looking at them, or null (folk.js).
const STRANGERS = [];
// ABSENT: functions (s, person) => true while one of a town's people is somewhere else, with you (company.js).
const ABSENT = [];
// SHELTERS: functions (s) => true if something a piece keeps shelters you where you stand (a hole in the snow: roadlore.js).
const SHELTERS = [];
// HEARTHS: functions (s) => true if a fire of your own is lit where you stand, as good as the one at camp (home.js).
const HEARTHS = [];
// BENCHES: functions (s) => true if you stand at a workbench, where more can be made (homeparts.js).
const BENCHES = [];
// SERVICES: { options(s, st, list), use(s, id, arg) } more that the keeper of a door in a town will do (a cart: mule.js).
const SERVICES = [];
// GUIDES: functions (s) => a word for something else to find your way by (your own light at night: home.js), or null.
const GUIDES = [];
// SIGHTS: functions (s, tiles) => tiles, how far you see out of doors when fog, glare or the like has its say (astray.js).
const SIGHTS = [];
// MOMENTS: { actions(s) } the buttons while a moment has you (moments.js).   SKY_WORDS: functions (s) => a word for the sky.
const MOMENTS = {};
const SKY_WORDS = [];
const SWITCHES = [];
// Keep only the switches there still are: a piece merged for good is always on, whatever an old save had chosen.
const liveOff = (off) => {
  const o = {};
  for (const [id] of SWITCHES) if (off && off[id]) o[id] = true;
  return o;
};
const worldNotes = (s) => NOTES.flatMap((fn) => fn(s) || []);
export {
  LATE,
  SERVICES,
  MOMENTS,
  SKY_WORDS,
  SHELTERS,
  ABSENT,
  STRANGERS,
  HEARTHS,
  BENCHES,
  GUIDES,
  SIGHTS,
  TALK_MORE,
  EMPTIES,
  HABITS,
  STEPPERS,
  MEETINGS,
  ANSWERS,
  SHOWS,
  AFTER_LOAD,
  ENTRANCES,
  OBJECTIVES,
  COSTS,
  SELL_CHECKS,
  LOOKS,
  LAST_ACTIONS,
  LEVELS,
  PLACES,
  NOTES,
  SWITCHES,
  liveOff,
  SKETCHERS,
  LOADERS,
  TUNERS,
  TOWN_MAKERS,
  SETTLERS,
  FOLK_MORE,
  TOWN_PLANS,
  WEIGHTS,
  RUMOURS,
  ACTIONS,
  TALK,
  ITEM_HOOKS,
  LORE,
  ITEM_NAMES,
  ITEM_VALUES,
  MOVES,
  worldNotes,
};
