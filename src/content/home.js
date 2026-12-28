/* A home (commission 13): a place on the land that you make your own. Rules: rules/home.js.
   where    the grounds and places it may stand on
   steps    what can be added, in order. needs: each is one thing to bring, with other things that would do as well
            (`any`: { fuel, mat, goods, n, say }); what was brought is remembered, and shows in the house.
            In a cave or a ruin (`walled`) the needs marked `open` are not asked: the walls are there already.
   sense    what the land says of a place as a home, good and bad (each with a test of the same name in the rules)
   fresh    what a night at home does for the first day out (`mods`, and `bed` too once there is a bed)
   light    how far off your window shows in the dark, in tiles, and what it does for the last of the way
   shelf    how many things it holds, and what a thing from another country teaches (xp, more the further it came)
   away     what has gone on while you were not there: one line for a visit, chosen by the visit. min, max: days away */
export default {
  home: {
    offer: { label: 'Make a home here', hint: 'see what the place is like' },
    button: { label: 'Home', done: 'all that you have built' },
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
    laid: 'You put it by the wall: {what}. Still wanted: {left}.',
    sense: {
      good: {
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
      legs: [{ stat: 'staminaCost', op: 'mul', value: 0.75 }],
      window: 'There is a light in the dark to the {dir}. It is your own window.',
      hearth: 'There is a red spark in the dark to the {dir}. It is your own fire, still in.',
      theirs: 'There is a light in the dark to the {dir}, where no town is. Somebody left a lamp in a window.',
    },
    shelf: { holds: 8, xp: 10, further: 5, most: 30, never: ['campkit', 'waterskin', 'torch', 'relic', 'key', 'mule'] },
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
      { id: 'shelf', min: 0.4, need: 'shelf', text: 'The {thing} is on its shelf, and has caught what light there is.' },
    ],
    note: { min: 3, chance: 0.5, text: 'There is a note under a stone by the door.' },
    heir: {
      first:
        'Somebody lived here: {name}. The fire is out, but the lamp is not, and the bed is made. It is yours now, if you like.',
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
