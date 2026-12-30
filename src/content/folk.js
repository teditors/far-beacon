/* The peoples of a world (commission 14): who builds the towns, and how it looks. A people is put together from parts that
   are rolled apart from one another:

     culture (one, or two mixed) + the land they live in + condition + palette

   Not to be confused with `townCulture` (towns.js: a trade and a custom, how a town behaves), nor with the lost people
   (peoples.js: civ). The rules are in rules/folk.js, the shapes in view/folk/. ARCHITECTURE.md has "How to add a culture".

   cultures:
     id        ours; the game never says it. `ours`: what it is, in a word, for Tinker and the new world screen
     home, stretch, no   lands (ids below) it belongs in, can manage in, and would never choose
     odd       the impossible town: for lands it would never choose (or, for a people with none, where a town of theirs
               is stranger still), what they did about it: { land: { parts, seen, says: [...] } }; parts: what it is made of, names from view/folk/oddparts.js, or [name, options]. Every culture must have some;
               about one world in fifty has one such town
     apart     true: the palettes that follow the land (earth) do not follow it with them
     names     what they call themselves, one of a and one of b
     seen      how the game tells of them: what one sees from the road
     habit     the obsession, as something done together: { what, word (how one sees them at it), pose, at: 'door' or 'square',
               who: 'one' of each house, the 'house' whose day it is, or 'most'; hours: [[from, to]...]; rings: { hour: what one
               hears and sees when it begins }; join: { label, go, note, text } to do it with them }. The gain is the same with all
     arrive    said on coming into a town of theirs, once a day: {clock} the time, {day} the day of the count
     talk      what they say when asked about their ways; {good}: what the day is good for
     known     by what one knows them on the road, far from their towns
     manner    how they are; greet: how they greet you; does: their one obsession, in words
     bones, skin, body, habits   the four parts, which a mixed people takes whole from one parent or the other: the names of
               the modules in view/folk/ and of the entries in `habits` below
   mixes: the pairs of cultures whose children (hybrid races) have a mixed culture; other pairs follow one parent
   palettes: each a rule, not a list: see view/folk/colour.js for what the fields do */
import more from './morefolk.js';

export default {
  folk: {
    perWorld: [2, 3], // cultures in one world: few, so that they are learnt
    perWorldNow: [3, 5], // ...and in worlds made since commission 15, which have the peoples of morefolk.js too (`since: 2`)
    odd: 0.02, // the chance that a world has an impossible town
    lands: {
      hot: { name: 'the dry country' },
      temperate: { name: 'the green country' },
      wet: { name: 'the wet country' },
      cold: { name: 'the cold country' },
      ashen: { name: 'the ash country' },
      steppe: { name: 'the grass country' },
    },
    conditions: [{ id: 'default', w: 1 }], // what has happened to them; nothing, by far the commonest (more in commission 16)
    cultures: [
      {
        id: 'burghers',
        ours: 'Burghers',
        home: ['temperate', 'wet'],
        stretch: ['steppe', 'ashen'],
        no: ['cold', 'hot'],
        odd: {
          cold: {
            parts: ['sinking', 'packed', 'icecracks'],
            seen: 'The whole neat town is sinking a little into the ice, and there are frozen geraniums in the window boxes.',
            says: [
              '"Sinking? The town is not sinking. The street is rising. A letter has been written about it."',
              '"The geraniums are resting."',
            ],
          },
          hot: {
            parts: ['swept'],
            seen: 'Everybody is sweeping. The street is swept, and the waste beyond the gate is swept as far as the first dune.',
            says: [
              '"It is nearly done," says everyone you ask, and goes on sweeping.',
              '"The wind means well. It has no system."',
            ],
          },
          ashen: {
            parts: ['swept', 'windmachine'],
            seen: 'The ash is swept up as it falls, and stands in heaps by the street with a number on each. A great fan has been bought, to blow the rest of it back.',
            says: [
              '"We have written to the mountain. It has not replied, but it has been quieter."',
              '"That heap is from Tuesday. You will see that it is quite a different grey."',
            ],
          },
        },
        names: {
          a: ['Lind', 'Werk', 'Stolt', 'Hauv', 'Brem', 'Kant', 'Gieb', 'Wohl'],
          b: ['eners', 'haupters', 'ingers', 'walders'],
        },
        known: 'the starched collar and the very clean boots',
        seen: 'Beams in the walls, gables like stairs, and a clock on the town hall',
        manner: 'They like a thing to be where it belongs.',
        greet: '"Wipe your boots, please," they say, and mean it kindly.',
        does: 'The street is swept twice a day, and the clock is right.',
        habit: {
          what: 'sweep',
          word: 'sweeping the street',
          pose: 'sweep',
          at: 'door',
          who: 'one',
          hours: [
            [7, 7.5],
            [18, 18.4],
          ],
          rings: {
            7: 'The clock on the hall strikes seven, and all along the street doors open, each with a broom in it.',
            18: 'Six strokes from the hall, and out come the brooms again. The street was clean already.',
          },
          join: {
            label: 'Take the other broom',
            go: 'Sweep',
            note: 'A quarter of an hour. They will remember it.',
            text: 'You sweep your half of the step, and {name} sweeps it once more after you, kindly. "Better," they say, of the step, and perhaps of you.',
          },
        },
        arrive: 'The clock on the hall says {clock}. You feel it is not a matter of opinion.',
        talk: [
          '"We had a crooked shutter once. In my grandmother\'s day. We do not talk about it."',
          '"There is a list for the sweeping. There is a list of the lists. It hangs by the door, straight."',
          '"You may set your watch by the hall. If you have no watch, you may set your day."',
          '"The upper floors lean out so that the rain knows where to stop."',
          '"A thing has a place. If it has no place, we build a cupboard."',
        ],
      },
      {
        id: 'daykeepers',
        ours: 'Aztec-inspired',
        home: ['wet', 'hot'],
        stretch: ['temperate', 'steppe', 'ashen'],
        no: ['cold'],
        odd: {
          cold: {
            parts: ['packed', 'gardens', 'skates'],
            seen: 'Gardens lie frozen fast in the canals, and gardeners pole between them on skates.',
            says: [
              '"The gardens floated once. They will again. Meanwhile one goes faster."',
              '"Today is {day}. The day has nothing to say about the cold, so neither do we."',
            ],
          },
          ashen: {
            parts: [['underglass', { of: 'sprout' }]],
            seen: 'Nothing grows for a week in any direction. Round the square, each under a glass bell of its own, stand ten green shoots as long as a finger, with a flag beside each.',
            says: [
              '"Each has its day. On its day we sing to it. On the other days we only hum."',
              '"The third one has a new leaf. There was a feast. There were speeches."',
            ],
          },
        },
        names: {
          a: ['Tzal', 'Mecu', 'Olin', 'Xala', 'Tepa', 'Coya', 'Ama'],
          b: ['huani', 'lotec', 'tecah', 'matin'],
        },
        known: 'the woven cloak and the bright feathers',
        seen: 'Walls that rise in steps, broad stairs, and painted stone looking out toward the days',
        manner: 'They know what day it is, and what that day is good for.',
        greet: 'They ask on what day you were born, and nod slowly at the answer.',
        does: 'Every house faces a day of the count, and is freshly painted when its day comes round.',
        habit: {
          what: 'feast',
          word: 'eating before the house whose day it is',
          pose: 'feast',
          at: 'door',
          who: 'house',
          hours: [[12, 14]],
          rings: {
            12: 'It is noon on {day}, and before the houses of that day the paint is fresh and people are eating in the street.',
          },
          join: {
            label: 'Eat with them on their day',
            go: 'Sit down',
            note: 'A quarter of an hour. They will remember it.',
            text: '{name} moves up, and somebody puts a warm flat cake into your hand. It is {day}, a good day for {good}, and for this.',
          },
        },
        arrive: 'Someone at the gate tells you the day, as others would tell you the time: {day}.',
        talk: [
          '"This house looks toward its own day. When that day comes round we paint it, and eat outside."',
          '"Today is {day}. A good day for {good}. You may do other things. They will go as they go."',
          '"Twenty names and thirteen numbers. They walk side by side, and it takes them two hundred and sixty days to meet again."',
          '"The stairs are broad so that nobody has to look at their feet while they think."',
          '"My cloak took two winters. The birds were asked, and dropped what they could spare."',
        ],
      },
      {
        id: 'afronauts',
        apart: true, // no palette of theirs follows the land
        ours: 'Afronauts',
        home: ['cold', 'ashen'],
        stretch: ['hot', 'steppe', 'wet', 'temperate'],
        no: [], // the ship brings its own weather
        odd: {
          temperate: {
            parts: ['grown', 'stagesky', 'windmachine'],
            seen: 'There is no ship. They have been here for ever, they say, in the mildest country there is, and look up at the clouds with narrowed eyes.',
            says: [
              '"Nobody landed here, traveller. We just grew. And that," pointing at the rain, "is a special effect."',
              '"Very convincing birds. I keep looking for the wires."',
            ],
          },
          wet: {
            parts: [
              ['sinking', { by: 1.9 }],
              ['stagesky', { hang: 'moon' }],
            ],
            seen: 'The whole gleaming town has sunk to its knees in the bog and leans every way at once. Over the square hangs a painted moon on a wire, with a face on it.',
            says: [
              '"Sinking? Baby, this is *docking*."',
              '"The old moon kept going behind the clouds. This one knows how to stay on a stage."',
            ],
          },
        },
        names: {
          a: ['Velvet', 'Orbit', 'Nova', 'Deep', 'Mirror', 'Star', 'Moon'],
          b: ['landers', 'siders', 'born', 'riders'],
        },
        known: 'the star-shaped glasses',
        seen: 'Chrome and coloured light, domes on legs, and a ship where the town hall ought to be',
        manner: 'They did not build here. They landed here.',
        greet: '"You are right on time," they say. They say it to everyone.',
        does: 'Everything happens on the one: the lamps, the hammers and the footsteps keep one slow beat.',
        habit: {
          what: 'groove',
          word: 'dancing on the one',
          pose: 'groove',
          at: 'square',
          who: 'most',
          hours: [[19.9, 21]],
          rings: {
            20: 'The lamps go down together, and come up together, and on that beat the whole square is dancing.',
          },
          join: {
            label: 'Step in on the one',
            go: 'Dance',
            note: 'A quarter of an hour. They will remember it.',
            text: 'You miss the one, and miss it again, and then {name} counts it for you with an eyebrow, and there it is, and you are on it.',
          },
        },
        arrive: 'The lamps swell and sink together, slowly, and before you know it you are walking in time.',
        talk: [
          '"Listen for the first beat and leave the others alone. They will look after themselves."',
          '"We came down here because the ground was in tune."',
          '"The glasses? The stars look at us all night. It is only polite."',
          '"No, she does not fly now. She is parked. There is a difference, and it is attitude."',
          '"Tall shoes. You get the news a little earlier up here."',
        ],
      },
      ...more,
    ],
    // the day count of the daykeepers: a number of thirteen and a name of twenty, both moving on each day
    days: {
      numbers: 13,
      // each day's name, its colour, and what it is good for
      names: [
        ['Heron', 'fishing'],
        ['Wind', 'letting go'],
        ['House', 'mending roofs'],
        ['Lizard', 'sitting still'],
        ['Snake', 'going round'],
        ['Owl', 'listening'],
        ['Deer', 'setting out'],
        ['Hare', 'jokes'],
        ['Water', 'washing'],
        ['Dog', 'visiting friends'],
        ['Monkey', 'music'],
        ['Grass', 'patience'],
        ['Reed', 'writing things down'],
        ['Ocelot', 'keeping secrets'],
        ['Eagle', 'long views'],
        ['Moth', 'evenings'],
        ['Turning', 'changing your mind'],
        ['Flint', 'plain words'],
        ['Rain', 'planting'],
        ['Flower', 'giving things away'],
      ],
    },
    // what they are asked in a talk
    ask: { label: 'Ask about their ways', go: 'Ask', note: 'How they live here, and why.' },
    mixes: [['burghers', 'afronauts']],
    palettes: [
      {
        id: 'earth',
        name: 'Earth',
        rule: 'the colours that come out of the ground hereabouts',
        wall: ['#e6d6b4', '#d9b98a', '#c98f5e', '#eadfc8'],
        roof: ['#8a4a32', '#7a5a3a', '#9a5a38'],
        frame: '#4a3020',
        trim: '#6e4a2e',
        door: ['#6a7a4a', '#8a3e2a', '#c0883a', '#4e5e6a'],
        cloth: ['#a8562e', '#c8923c', '#6e7a48', '#7a4a34', '#d8c49a'],
        light: '#ffb45a',
        // what comes out of the ground in each land
        lands: {
          hot: { wall: ['#f2e4c4', '#e8b87a', '#d98a54', '#f0d49a'], roof: ['#c0683e', '#b0583a', '#cc7c4a'], frame: '#6a4028', cloth: ['#c8502e', '#e8a83c', '#3e8a8a', '#a8402c', '#f4e4bc'] }, // prettier-ignore
          wet: { wall: ['#c8ccb0', '#a8b294', '#d6d2bc', '#94a48e'], roof: ['#5a6a44', '#4e5c48', '#6a6a4a'], frame: '#35382c', cloth: ['#5e7a44', '#b08a3a', '#7a4e38', '#46665e', '#ccccaa'] }, // prettier-ignore
          cold: { wall: ['#dcdcd6', '#b8866a', '#a8b4bc', '#c8a88a'], roof: ['#56616c', '#6a5a52', '#48545e'], frame: '#33302f', cloth: ['#a83a30', '#d0a048', '#3f5e7c', '#74402e', '#e4e2d6'] }, // prettier-ignore
          ashen: { wall: ['#8e8482', '#a86a50', '#736a6e', '#b89a84'], roof: ['#3c383e', '#54403c', '#453f48'], frame: '#221e20', cloth: ['#c0502a', '#d88a34', '#6a5a5c', '#8a3a28', '#c4b4a4'] }, // prettier-ignore
          steppe: { wall: ['#ead8a4', '#d8bc7c', '#c89c5c', '#f0e4c0'], roof: ['#c8a452', '#b8923e', '#a88444'], frame: '#5c4426', cloth: ['#b05a2a', '#dcb040', '#7a8a44', '#8a5a2c', '#f0e0b0'] }, // prettier-ignore
        },
      },
      {
        id: 'chalk',
        name: 'Black and white',
        rule: 'black and white, and one red thing in each town',
        wall: ['#f4f2ec', '#e8e6e0', '#f8f6f2'],
        roof: ['#2c2c32', '#38383e'],
        frame: '#1e1e24',
        trim: '#2a2a30',
        door: ['#26262c', '#f0eee8', '#4a4a50'],
        cloth: ['#1f1f26', '#f2f0ea', '#8a8a90', '#34343c'],
        one: '#d8241e', // the one thing of another colour: the door of the great building
        metal: '#d4d4da',
        light: '#fff2d8',
      },
      {
        id: 'sunset',
        name: 'Sunset',
        rule: 'gold in the west of the town, through rose, to violet in the east',
        across: ['#ffc65c', '#ff9450', '#f0607a', '#a85aa8', '#5a4c9a'], // walls, from west to east
        roof: ['#6a3468', '#8a3a5a', '#4a3468'],
        frame: '#4a2850',
        trim: '#fbe3c0',
        door: ['#3a2a5a', '#fff0d0', '#d84a5a'],
        cloth: ['#ff7a50', '#f8b84a', '#c8507a', '#6a4aa0', '#ffe2b8'],
        light: '#ff9a6a',
      },
      {
        id: 'neon',
        name: 'Neon',
        rule: 'dark by day, and every edge alight at night',
        wall: ['#2a2c44', '#33304e', '#243a4c', '#3a2c4a'],
        roof: ['#1c1e32', '#26223c'],
        frame: '#1a1830',
        trim: '#ff4fb0',
        door: ['#12c8e0', '#ff4fb0', '#f8e04a', '#7a5aff'],
        cloth: ['#ff4fb0', '#12c8e0', '#f8e04a', '#6a4aff', '#2a2c44'],
        light: '#4af0e0',
        glows: ['#ff4fb0', '#12e0c8', '#f8e04a', '#8a6aff'], // lines of light along the edges, one colour a house
      },
    ],
  },
};
