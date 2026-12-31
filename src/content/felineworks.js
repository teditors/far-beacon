/* What there is to climb and to look at, in Super Feline Mode (commission 17; the originals: halls.js and what came with it). Merged into feline.js.
   Cats like high places. Each entry: the text as it is, the text as a cat has it. */
import shops from './felineworkshops.js';
import marks from './felinemarks.js';
import tour from './felinetour.js';
import sketch from './felinesketch.js';
import corners from './felinecorners.js';
const exact = {
  // the curve-builders' cathedral
  'the cathedral that is not finished': 'the scratching post that is not finished',
  'You step in under a wood of stone. It goes up, and up, and the light comes down through it in every colour there is.':
    'You pad in under a wood of scratching posts. They go up, and up, and warm patches in every colour lie about on the floor, waiting to be lain in.',
  'the gallery': 'the long shelf',
  'The gallery runs round among the branches. Below you people cross the floor in patches of colour.':
    'The shelf runs all the way round. Below you the staff cross the floor, not knowing that you are looking.',
  'the winding stair': 'the winding shelf',
  'the roof of the cathedral': 'the top of the scratching post',
  'You come out on the roof, among towers full of holes. The whole town lies under you, and beyond it the land, as far as there is any.':
    'You come out on the very top. Everything there is lies under you, as it should.',
  'building the last tower': 'sharpening the last post',
  'looking at the view': 'looking down on everybody',
  'up in the gallery': 'up on the long shelf',
  // the daykeepers' stair
  'the hall of the days': 'the hall of the naps',
  'It is low and cool, and on the walls are all the days there are. Beyond the pillars it opens, and there, inside the stair you saw from outside, stands an older one.':
    'It is low and cool, and on the walls are all the naps there are. Beyond the pillars it opens, and there, inside the climbing tree you saw from outside, stands an older one.',
  'the stair into the sky': 'the climbing tree into the sky',
  'You come out into the wind between two bright houses, and a fire that has never been let go out. The stair falls away at your feet, and at the bottom of it is the town.':
    'You come out into the wind between two bright boxes, and a warm place that has never been let go cold. Everything falls away at your paws, and at the bottom of it is everybody.',
  'keeping the fire that is never let go out': 'keeping the warm place warm',
  'counting the days': 'counting the naps',
  'sitting on the great stair': 'lying in a row on the great stair',
  // the burghers' town hall
  'the town hall': 'the hall of boxes',
  'It smells of apples and sealing wax. In the middle of the floor hangs a scale one could weigh a cow in, and everything has a place, and is in it.':
    'It smells of mice and sealing wax. In the middle of the floor hangs a scale with a cat asleep in either pan, and they are the same.',
  'the great hall': 'the great lounge',
  'You come up into a hall as long as a street, under a ceiling of painted squares, no two alike. On the step at the far end is a long table, and a chair for each guild.':
    'You come up into a hall as long as a sprint, under a ceiling of painted fish, no two alike. At the far end is a long table, to be lain on.',
  'the gallery over the hall': 'the shelf over the lounge',
  'Up here the pipers stand when there is dancing. The rest of the year it is where the town keeps what it has written down.':
    'Up here one yowls when there is dancing. The rest of the year it is full of paper, which is very good to sit on.',
  'the attic': 'the top cupboard',
  'Under the roof it is warm, and dusty in a tidy way. A dragon looks at you, and beside it stand two giants without anybody in them, waiting for the feast.':
    'Under the roof it is warm, and there are mice. A very large lizard looks at you. You look back until it does not.',
  'the clock': 'the dinner clock',
  'All about you is the time, from behind. The hands go round the wrong way, and the works take no notice of you whatever.':
    'All about you is dinner time, from behind. Something swings to and fro. To and fro. To and fro.',
  'the belfry': 'the big bell',
  'You come up beside the bell. Below is every roof in the town, and each one has been counted.':
    'You come up beside the biggest collar bell there is. Below is every roof in the town, and each one is a good one.',
  'weighing what has been brought in': 'sitting on what has been brought in',
  'seeing to the clock': 'batting at the clock',
  'sitting on the council': 'asleep on the council',
  'up by the bell, looking at the roofs': 'up by the big bell, choosing a roof',
  'writing it down': 'walking across what is written down',
  // the dome people's garden
  'the great garden': 'the great catnip house',
  'One door shuts, and then the other opens, and it is warm, and smells of rain on leaves. There is a whole wood in here, and a stream, and somebody has left the birds out of it.':
    'One flap shuts, and then the other opens, and it is warm. There is a whole wood in here, and no dog can ever get in. There are no birds. You check again.',
  'the walk among the leaves': 'the high boughs',
  'You are as high as the leaves, and there are bridges from tree to tree, that give a little as you step on them.':
    'You are as high as the leaves, and there are boughs from tree to tree that are just as wide as a cat.',
  'the top of the tallest tree': 'the top of the tallest tree, from which nobody has to be fetched',
  'Your head comes out above the leaves. All round you is glass, and all round the glass is everything else.':
    'Your ears come out above the leaves. All round you is window, and it is the best window there is.',
  'outside the glass': 'the other side of the window',
  'You come out on top of the bubble, into plain air. Under your feet is a wood.':
    'You asked to be let out, and now you are out. At once you would like to be let in.',
  'seeing to the garden': 'digging in the garden',
  'listening to the leaves': 'listening for a bird',
  // the Afronauts' ship
  'under the ship': 'under the very large saucer',
  'You walk in under it, between legs as thick as oaks. Its belly is all lights. In front of you the ramp is down, and the floor hums a little, in time.':
    'You pad in under it, between legs as thick as scratching posts. It is a saucer, and it is the wrong way up, and there is no milk in it. It purrs, in time.',
  'the hall of the one': 'the hall of the purr',
  'You come up into the ship, and it is one round room, and the floor of it is lit from below and breathes. Nobody has sat at the controls for years. They are all down here.':
    'You come up into the saucer, and it is one round room, and the floor of it is warm. Everybody has found that out.',
  'the ring': 'the round shelf',
  'From up here the dancers are a pattern, and the pattern is on the beat.':
    'From up here the dancers are a pattern, and you could land in the middle of it.',
  'the bridge': 'the box with the buttons',
  'In the middle of the room hang the stars, as small as peas, and one of them is this. Somebody keeps the chair polished, in case.':
    'In the middle of the room hang little lights on strings, just in reach. The chair is yours.',
  'the upper deck': 'the top of the saucer',
  'You step out on the disc, between the fins. It is like standing on a very large record, and it has the best view of anything that ever landed.':
    'You step out on the saucer, between the fins, which are not fish. It is warm, and it has the best view of anything one ever sat on.',
  'dancing on the lit floor': 'chasing the lights on the floor',
  'playing in the ship': 'yowling in the saucer',
  'keeping the ship as it was': 'pressing the buttons',
  'lying about on the upper deck': 'lying about on the saucer',
  // the finders' heap
  'the sorting floor': 'the box of boxes',
  'Everything that ever came in is here, and it has been sorted. By colour. Nobody remembers who began it, and nobody would dream of stopping.':
    'Everything that was ever dragged in is here, and it has been sorted. By how well it rolls off a shelf. Nobody would dream of stopping.',
  'the long way round': 'the long table one may walk on',
  'One table goes all the way round the mast. It was thirty tables once, and no two of the chairs had met before.':
    'One table goes all the way round the scratching post. One could run round it all night, and one does.',
  'the best room': 'the room of best corners',
  "Each corner of it was the best corner of somebody else's house. The finders say that they were only waiting to be introduced.":
    "Each corner of it was the warmest corner of somebody else's house. You will have to try them all.",
  'the boat': 'the very large box',
  'It is a boat, and it is the wrong way up, and since it is it has never once leaked.':
    'It is a boat, for catching fish, and there is not one fish in it. You check again.',
  'on the keel': 'on top of the box',
  'You come up through the bottom of a boat into the wind. About the mast the doors go on, up and up, and none of them leads anywhere but on.':
    'You come up through the bottom of a box into the wind. About the post the doors go on, up and up, and every one of them is open.',
  'the nest': 'the basket at the top',
  'It is a nest, made of oars and ladders and the ends of beds. From here one can see what everybody else is about to throw away.':
    'It is a nest, and you are in it, and no bird is going to say a word about it.',
  'sorting by colour': 'pushing things off shelves',
  'at the table that goes all the way round': 'on the table that goes all the way round',
  'up in the nest, looking out for what might be coming in': 'up in the basket, looking out for birds',
  // wandering
  'You put down what was hurrying you. Nothing here will harm you now, and nothing is late.':
    'You lie down in the middle of everything. Nothing here will bother you now, and nothing was ever urgent.',
  'You take the way you know, and it is over sooner than you thought. {town}.': 'You blink slowly, and you are there. {town}.',
  Wandering: 'Prowling',
  'A journey': 'A nine-lives journey',
  'They look up, and go on with what they were doing.': 'They look up, blink slowly, and go on washing.',
  'You are looked at, and let be.': 'A slow blink, and you are let be.',
  'Nothing here is afraid of you.': 'Nobody here hisses.',
};
Object.assign(exact, shops, marks, tour, sketch, corners);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
for (const k of Object.keys(exact)) if (cap(k) !== k) exact[cap(k)] = cap(exact[k]);
// (names of places stand in the middle of other lines too)
const phrases = {};
for (const k in exact) if (k.length < 48 && /^(the|a|an) /.test(k)) phrases[k] = exact[k];
// The lines with a name put into them: as patterns, so that the name is told their way too.
const escaped = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  lines = Object.keys(sketch)
    .filter((k) => /\{name\}/i.test(k))
    .map((k) => [escaped(k).replace(/\\\{name\\\}/i, '(.+)'), sketch[k].replace(/\{name\}/i, '$1')]);
export default { exact, phrases, lines };
