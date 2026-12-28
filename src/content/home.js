/* A home (commission 13): a place on the land that you make your own. Rules: rules/home.js.
   where    the grounds and places it may stand on
   steps    what can be added, in order. needs: each is one thing to bring, with other things that would do as well
            (`any`: { fuel, mat, goods, n, say }); what was brought is remembered, and shows in the house.
            In a cave or a ruin (`walled`) the needs marked `open` are not asked: the walls are there already.
   more     what can be added once there is a bed, in any order and as you find what it wants. Each does one thing, and does it
            for the next journey (rules/homeparts.js). `not`: grounds or kinds of place where it cannot be, or is not needed.
            `asks: 'beast'`: only offered to somebody who has one (rules/mule.js).
            A way to meet a need may also be `old`: a thing the old people left, which is then seen in the house
   under    what may be in the ground there, found when the roof goes up; the land gives a sign of it beforehand (sense.good.old)
   move     packing up for another place, and coming back to one. Several may be kept, and one is home: the lamp burns there
   grave    what is on the stone of somebody who lived here
   sense    what the land says of a place as a home, good and bad (each with a test of the same name in the rules)
   fresh    what a night at home does for the first day out (`mods`, and `bed` too once there is a bed)
   light    how far off your window shows in the dark, in tiles, and what it does for the last of the way
   shelf    how many things it holds, and what a thing from another country teaches (xp, more the further it came)
   away     what has gone on while you were not there: one line for a visit, chosen by the visit. min, max: days away */
export default {
  home: {
    offer: { label: 'Make a home here', hint: 'see what the place is like' },
    button: { label: 'Home', done: 'all that you have built', more: 'it could be more' },
    where: { grounds: ['plain', 'hill', 'mountain', 'forest', 'special'], sites: ['cave', 'ruin', 'spring', 'well', 'shelter'] },
    walled: ['cave', 'ruin', 'shelter'],
    steps: [
      {
        id: 'hearth',
        name: 'A hearth',
        go: 'Build',
        mins: 120,
        needs: [{ id: 'fire', what: 'wood for the first fire', any: [{ fuel: 2, say: '2 wood' }] }],
        gives: 'A fire that stays in. You mend by it as you do at camp, and set out warm from it.',
        done: 'You set the stones in a ring and light the first fire. It draws well. This is home now.',
      },
      {
        id: 'roof',
        name: 'A roof and walls',
        go: 'Build',
        mins: 360,
        needs: [
          {
            id: 'walls',
            open: true,
            what: 'something for the walls',
            any: [
              { goods: 'timber', n: 1, say: 'timber' },
              { fuel: 4, say: '4 wood' },
            ],
          },
          {
            id: 'cover',
            what: 'something to keep the rain off',
            any: [
              { mat: 'hide', n: 2, say: '2 hides' },
              { goods: 'cloth', n: 1, say: 'cloth' },
              { goods: 'furs', n: 1, say: 'furs' },
              { mat: 'salvage', n: 3, say: '3 salvage' },
              { fuel: 5, say: '5 wood, for a roof of boughs' },
            ],
          },
        ],
        gives: 'Shelter from any weather, a shelf for what you find, and a lamp in the window for you to come back to.',
        done: 'The last of it goes on as the light turns. You hang a lamp in the window and go out to see how it looks.',
      },
      {
        id: 'bed',
        name: 'A bed',
        go: 'Make',
        mins: 60,
        needs: [
          {
            id: 'soft',
            what: 'something soft',
            any: [
              { goods: 'furs', n: 1, say: 'furs' },
              { goods: 'cloth', n: 1, say: 'cloth' },
              { mat: 'hide', n: 2, say: '2 hides' },
              { mat: 'herbs', n: 3, say: '3 herbs, dried' },
            ],
          },
          {
            id: 'frame',
            what: 'something for the frame',
            any: [
              { fuel: 2, say: '2 wood' },
              { mat: 'salvage', n: 1, say: '1 salvage' },
            ],
          },
        ],
        gives: 'You wake whole from it, and the first day out is easier on the legs.',
        done: 'You lie down in it to see. When you open your eyes the shadows have moved.',
      },
    ],
    more: [
      {
        id: 'store',
        name: 'A store',
        go: 'Build',
        mins: 240,
        needs: [
          {
            id: 'shed',
            open: true,
            what: 'something to build it of',
            any: [
              { goods: 'timber', n: 1, say: 'timber' },
              { fuel: 5, say: '5 wood' },
            ],
          },
          {
            id: 'keep',
            what: 'something to keep things dry',
            any: [
              { goods: 'salt', n: 1, say: 'salt' },
              { mat: 'salvage', n: 3, say: '3 salvage' },
            ],
          },
        ],
        gives: 'Put down all you carry for building and trade at once, set out light, and build from what is in it.',
        done: 'You put one thing in it, and shut the door, and open it again to see if it is still there. It is a good store.',
      },
      {
        id: 'well',
        name: 'A well',
        go: 'Dig',
        mins: 480,
        not: ['spring', 'well'],
        needs: [
          {
            id: 'dig',
            what: 'something to dig with',
            any: [
              { goods: 'tools', n: 1, say: 'iron tools' },
              { mat: 'salvage', n: 5, say: '5 salvage' },
            ],
          },
          {
            id: 'rope',
            what: 'something for the bucket',
            any: [
              { mat: 'hide', n: 2, say: '2 hides' },
              { goods: 'cloth', n: 1, say: 'cloth' },
            ],
          },
        ],
        gives: 'Sweet water at your own door, before you go and when you come back.',
        done: 'A long way down, something says a small wet word. You let the bucket go after it.',
      },
      {
        id: 'garden',
        name: 'A garden',
        go: 'Plant',
        mins: 180,
        not: ['mountain', 'cave'],
        needs: [
          {
            id: 'seed',
            what: 'something to plant',
            any: [
              { mat: 'herbs', n: 3, say: '3 herbs' },
              { goods: 'remedies', n: 1, say: 'remedies' },
            ],
          },
          { id: 'fence', what: 'a fence', any: [{ fuel: 2, say: '2 wood' }] },
        ],
        gives: 'It grows while you are away, and not while you look at it: herbs, and a basket for the road.',
        done: 'Four rows, nearly straight. There is nothing to see yet. You look at it for some time.',
      },
      {
        id: 'bench',
        name: 'A workbench',
        go: 'Build',
        mins: 180,
        needs: [
          {
            id: 'tools',
            what: 'something to work with',
            any: [
              { goods: 'tools', n: 1, say: 'iron tools' },
              { mat: 'salvage', n: 4, say: '4 salvage' },
            ],
          },
          {
            id: 'top',
            what: 'something to work on',
            any: [
              { goods: 'timber', n: 1, say: 'timber' },
              { fuel: 4, say: '4 wood' },
            ],
          },
        ],
        gives: 'At it you can make what cannot be made on the road: a frame pack, a rope, a spyglass, leather armour.',
        done: 'You plane the top until it is flat, and then a little more, because you like the sound.',
      },
      {
        id: 'tower',
        name: 'A tower',
        go: 'Raise',
        mins: 720,
        needs: [
          { id: 'posts', what: 'something for the posts', any: [{ goods: 'timber', n: 2, say: '2 timber' }] },
          {
            id: 'nails',
            what: 'something to hold it together',
            any: [
              { goods: 'tools', n: 1, say: 'iron tools' },
              { mat: 'salvage', n: 5, say: '5 salvage' },
            ],
          },
        ],
        gives: 'Each time you come home it shows you one place you have never been. Its light is seen from much further off.',
        done: 'It sways when you climb it, and then it holds. You had not known there was so much of everything.',
      },
      {
        id: 'shrine',
        name: 'A shrine',
        go: 'Raise',
        mins: 120,
        needs: [
          {
            id: 'old',
            what: 'something to stand in it',
            any: [{ old: 1, say: 'an old thing, from a ruin or from below ground' }],
          },
        ],
        gives: 'The first night home from a journey mends any wound or sickness you brought back.',
        done: 'You stand it where the light comes first. You do not know what they said to it. You say good morning.',
      },
      {
        id: 'stable',
        name: 'A stable',
        go: 'Build',
        mins: 240,
        asks: 'beast',
        needs: [
          {
            id: 'shed',
            open: true,
            what: 'something to build it of',
            any: [
              { goods: 'timber', n: 1, say: 'timber' },
              { fuel: 5, say: '5 wood' },
            ],
          },
          {
            id: 'hay',
            what: 'something to eat in it',
            any: [
              { mat: 'herbs', n: 3, say: '3 herbs, dried for hay' },
              { goods: 'salt', n: 1, say: 'a block of salt' },
            ],
          },
        ],
        gives: 'A beast that has slept in it goes more quickly for a day; and one that follows you may come to live here.',
        done: 'You hang the door, and it is looked at, and sniffed, and leaned on until it creaks. It is accepted.',
      },
    ],
    offers: 3, // how many are shown at once
    add: {
      label: 'Add to it',
      go: 'Look',
      note: '{n} things more could be made here.',
      one: 'One thing more could be made here.',
    },
    also: { label: 'Something else', go: 'Look' },
    under: {
      chance: 0.16,
      near: 0.6, // with a ruin within `tiles`
      tiles: 4,
      finds: [
        {
          id: 'cellar',
          part: 'store',
          text: 'Digging for the corner posts, you hear the ground ring hollow. There is a cellar under you, dry, with nine steps down. You have a store.',
        },
        {
          id: 'cistern',
          part: 'well',
          text: 'Under the turf is a round lid of stone, and under the lid is water. They lined it well. You have a well.',
        },
        { id: 'signs', text: 'The stone you had chosen for the doorstep has writing on its other side.' },
        {
          id: 'bones',
          text: 'Somebody lies here, with a cup between their hands. You put everything back as it was, and build a little to the left.',
        },
      ],
    },
    well: { label: 'Fill water', hint: '15 min, your own well', text: 'You fill up at your own well.' },
    store: {
      label: 'The store',
      go: 'Look',
      title: 'The store',
      none: 'It is empty, and smells of the last thing that was in it.',
      has: 'In it: {what}.',
      put: { label: 'Put by what you carry', go: 'Put by', done: 'You put by {what}.' },
      take: { label: 'Take it all with you', go: 'Take', done: 'You take {what}.' },
    },
    garden: {
      days: 2, // away for one of herbs, up to `most`
      most: 4,
      wet: 1, // more with water by it
      basket: 3, // away for a basket, up to `baskets`
      baskets: 2,
      ripe: 'The garden has done without you: {what}.',
      full: 'The garden is ready, and you have no room for what is in it.',
    },
    base: {
      id: 'basket',
      name: 'Garden Basket',
      wt: 0.5,
      w: 0,
      consumable: true,
      plain: true,
      use: { stamina: 35, warmth: 5 },
      value: 3,
    },
    tower: {
      label: 'Climb the tower',
      go: 'Climb',
      note: 'You have not been up since you came home.',
      mins: 20,
      sees: 'From the top, to the {dir}, {far}: {what}. You have never been there. You mark it on your map.',
      far: ['not far off', 'some hours off', 'a day off, or more'],
      what: {
        ruin: 'old walls with nothing over them',
        cave: 'a dark place in the rock',
        spring: 'a glint of water',
        shrine: 'a small roof on posts',
        beacon: 'a fire on a height',
        hamlet: 'smoke from a few chimneys',
        town: 'smoke from a good many chimneys',
        vault: 'a door with no house to it',
        cache: 'stones that somebody has piled',
      },
      none: 'You can see a long way in every direction, and you have been to all of it. It may be time to live somewhere else.',
      storm: 'You climb up, and see weather.',
    },
    shrine: { mend: 'You wake, and what hurt when you lay down does not. The old thing in the shrine looks as it always looks.' },
    move: {
      most: 4, // places kept in one world
      apart: 4, // tiles from one to the next
      offer: { label: 'Live here instead', hint: 'see what the place is like' },
      moved: 'The lamp at {name} is out now. It will keep.',
      pack: {
        label: 'Pack up to move',
        go: 'Pack',
        note: '{what} would come with you. All the rest stays, and will be here.',
        mins: 90,
        done: 'You take down what will come: {what}. Then you go round once more and touch the walls.',
        parts: ['bed', 'garden', 'bench'],
      },
      back: {
        label: 'Live here again',
        go: 'Stay',
        note: 'The lamp goes back in this window.',
        done: 'You open the shutters, and light the fire, and put the lamp back in the window. This is home again.',
      },
      old: 'You do not live here now. The lamp is at {name}.',
      shut: 'You let yourself in.',
    },
    wall: 'By the window you have chalked the signs you know, {n} of them.',
    wallAt: 4,
    grave: {
      here: 'There is a stone by the path: {name}. {words}',
      went: 'The book on the table is open at the last page: "Day {day}. {goal}. I have left the lamp."',
      words: {
        thirst: 'They went out for water.',
        cold: 'They went out in the snow.',
        '': 'They went further than the rest of us.',
      },
      stones: 'Under the stones by the path: {names}.',
    },
    laid: 'You put it by the wall: {what}. Still wanted: {left}.',
    sense: {
      good: {
        old: 'There are squared stones under the turf. Somebody lived here before you.',
        water: 'There is water a few steps from the door.',
        wood: 'Wood for the fire, as much as you care to carry.',
        walls: 'The walls are here already. It would only want a roof made good.',
        road: 'The road runs close by. You would always find it again.',
        view: 'It stands high. A light here would be seen from a long way off.',
        quiet: 'Nothing dens near here.',
        start: 'Every road you know begins here.',
      },
      bad: {
        dry: 'There is no water near. You would carry all of it.',
        bare: 'Nothing to burn for a long way round.',
        wild: 'There are tracks about that you do not like the size of.',
        far: 'It is far from anybody.',
        wind: 'The wind comes straight at it.',
      },
      most: [3, 2],
    },
    fresh: {
      hours: 20,
      hearth: [{ stat: 'cold', op: 'mul', value: 0.85 }],
      bed: [{ stat: 'staminaCost', op: 'mul', value: 0.88 }],
      note: 'You slept in your own place: the day is easier for it.',
      woke: 'You wake in your own bed, and lie a moment to know it.',
    },
    light: {
      tiles: 9,
      high: 5,
      tower: 7,
      legs: [{ stat: 'staminaCost', op: 'mul', value: 0.75 }],
      window: 'There is a light in the dark to the {dir}. It is your own window.',
      hearth: 'There is a red spark in the dark to the {dir}. It is your own fire, still in.',
      theirs: 'There is a light in the dark to the {dir}, where no town is. Somebody left a lamp in a window.',
    },
    shelf: {
      holds: 8,
      xp: 10,
      further: 5,
      most: 30,
      never: ['campkit', 'waterskin', 'torch', 'relic', 'key', 'mule', 'cart', 'sledge', 'sailcart'],
    },
    home: 'You are home.',
    away: [
      { id: 'cup', min: 0.4, text: 'Nothing has moved. The cup is where you put it down.' },
      { id: 'ash', min: 0.4, max: 2, text: 'The ashes are still warm under the grey.' },
      { id: 'leaves', min: 1.5, need: 'roof', text: 'The wind has been in, and swept the floor better than you do.' },
      { id: 'snow', min: 1, climate: ['cold'], text: 'Snow has drifted against the door, and nothing has walked in it.' },
      {
        id: 'sand',
        min: 1,
        climate: ['hot'],
        text: 'There is a small dune on the doorstep. You kick it back where it came from.',
      },
      { id: 'moss', min: 3, climate: ['wet'], text: 'Moss has started on the step. It looks well there.' },
      { id: 'prints', min: 1, text: 'Prints go once round the walls and away again. Small ones, in no hurry.' },
      {
        id: 'nest',
        min: 3,
        need: 'roof',
        once: true,
        text: 'A bird has begun a nest under your roof. It looks at you as if you were late.',
      },
      { id: 'lamp', min: 4, need: 'roof', once: true, text: 'The lamp should have burned out days ago. Somebody has filled it.' },
      {
        id: 'lamp2',
        min: 4,
        need: 'roof',
        after: 'lamp',
        text: 'The lamp has been filled again. There is a thumbprint in the oil.',
      },
      { id: 'store', min: 2, need: 'store', text: 'Something has been at the store, and thought better of the salt.' },
      { id: 'row', min: 3, need: 'garden', text: 'Something has eaten one row of the garden, neatly, and left the rest.' },
      { id: 'bucket', min: 1, need: 'well', text: 'There is one leaf in the bucket, and no tree near enough to own it.' },
      { id: 'flag', min: 2, need: 'tower', text: 'The wind has been up the tower, and has tied a knot in the flag.' },
      { id: 'hay', min: 2, need: 'stable', text: 'There is a hollow in the hay, still warm, the size of nothing you own.' },
      { id: 'candle', min: 2, need: 'shrine', text: 'Somebody has put a small flower in the shrine. It is not from round here.' },
      { id: 'quiet', min: 1, old: true, text: 'The fire is out and the rooms have gone quiet. Everything is where you left it.' },
      {
        id: 'slept',
        min: 5,
        old: true,
        once: true,
        text: 'Somebody has slept here, and swept, and left more wood than they burned.',
      },
      { id: 'owl', min: 10, old: true, once: true, text: 'An owl has the rafters now. It moves over a little, for you.' },
      {
        id: 'green',
        min: 10,
        old: true,
        climate: ['wet', 'temperate'],
        text: 'Something green has come in at the window, and got as far as the table.',
      },
      { id: 'shelf', min: 0.4, need: 'shelf', text: 'The {thing} is on its shelf, and has caught what light there is.' },
    ],
    note: { min: 3, chance: 0.5, text: 'There is a note under a stone by the door.' },
    heir: {
      first:
        'Somebody lived here: {name}. The fire is out, but the lamp is not, and the bed is made. It is yours now, if you like.',
      bare: 'Somebody meant to live here: {name}. They got as far as this. It is yours now, if you like.',
      told: '{name} kept a house to the {dir}. They said to leave the lamp in the window.',
    },
    names: {
      cave: 'the house in the rock',
      ruin: 'the house in the old walls',
      spring: 'the house by the spring',
      well: 'the house by the well',
      shelter: 'the house in the lee',
      water: 'the house by the water',
      forest: 'the house in the trees',
      hill: 'the house on the hill',
      mountain: 'the house on the height',
      road: 'the house by the road',
      '': 'the house in the open',
    },
  },
};
