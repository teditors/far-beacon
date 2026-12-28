/* What the road teaches (commission 12, the `roadlore` piece). Read by rules/roadlore.js. A thing is learned by doing: do
   what `from` names often enough, and you know it from then on, and so does whoever comes after you, from your notebook.

   from   what counts toward it: { deed: how many times }. Any of them may fill it up, together:
            springs   a spring, stream or well you had not drunk from before
            foul      foul water boiled, strained or drunk                  dug     water dug for or snow melted
            dry       a time you ran out of water altogether
            nights    a night spent out of doors (once a day)               days    a new day on the road
            asked     a townsperson told you where they get their water     chilled a time you were shivering badly
   mods   modifiers you have from then on       act   something you can do from then on (its button and its words)
   got    how much water it brings, by climate word ('' any other)          once    'day': once a day   'place': once in a place */
export default {
  roadlore: {
    near: 8, // how far off you can tell water by the green, in tiles
    lore: [
      {
        id: 'green',
        name: 'Reading the green',
        from: { springs: 3, asked: 1 },
        learned: 'You know the look of it now: the darker green, the birds low in the evening. Water near you will not hide.',
        text: 'By day, on open ground, you can tell where there is a spring within eight tiles.',
      },
      {
        id: 'sips',
        name: 'Small sips',
        from: { days: 3 },
        learned: 'You have stopped drinking when you think of it, and started drinking when you need it.',
        text: 'You use a tenth less water.',
        mods: [{ stat: 'waterDrain', op: 'mul', value: 0.9 }],
      },
      {
        id: 'dry',
        name: 'A pebble under the tongue',
        from: { dry: 1 },
        learned:
          'You have been dry before, and are still here: a pebble under the tongue, the mouth shut, the eyes on the ground.',
        text: 'When you are out of water you last a third as long again, and you know what can be sucked out of roots and mud. It is not good for you.',
        act: {
          label: 'Suck the damp out of roots and mud',
          hint: '1 h, about {got} water; twice in a day will make you ill',
          mins: 60,
          once: 'place',
        },
        got: { hot: 1, ashen: 1, '': 1.3 },
        said: 'It tastes of worms and iron, and it is wet: {got} water.',
        mods: [{ stat: 'parch', op: 'mul', value: 0.75 }],
      },
      {
        id: 'strain',
        name: 'Sand and charcoal',
        from: { foul: 3 },
        learned: 'Foul water through sand, charcoal and a cloth comes out clear. It takes patience and nothing else.',
        text: 'You can strain foul water clean without any fuel.',
        act: {
          label: 'Strain it clean',
          hint: '45 min',
          mins: 45,
          said: 'It drips through, clear and tasting of smoke. You fill up.',
        },
      },
      {
        id: 'dew',
        name: 'Gathering dew',
        from: { nights: 3 },
        learned: 'More than once now you have woken with your cloak wet through. This time you wring it out over the cup.',
        text: 'At first light, after a clear night, you can gather dew out of doors.',
        act: { label: 'Gather the dew', hint: '30 min, about {got} water', mins: 30, once: 'day' },
        got: { hot: 1.3, ashen: 1.1, steppe: 1.7, cold: 1.3, wet: 2.4, '': 2 },
        said: 'You drag your cloak through the grass and wring it out, again and again: {got} water.',
      },
      {
        id: 'low',
        name: 'Digging in low places',
        from: { dug: 3 },
        learned: 'Water lies nearer than one thinks, where the ground is lowest. You know now where to put the spade.',
        text: 'You can dig for water on flat ground beside a river bed or at the foot of a hill, once in a place.',
        act: { label: 'Dig in the low ground', hint: '1 h, 10 stamina', mins: 60, stamina: 10, once: 'place' },
        got: { hot: 1.8, ashen: 1.6, cold: 1.6, '': 2.4 },
        said: 'An arm’s length down the earth is dark, and then it is wet: {got} water.',
      },
      {
        id: 'stuffed',
        name: 'Grass in the coat',
        from: { chilled: 2, nights: 5 },
        learned: 'You remember what the shepherds do: dry grass, or leaves, or moss, between one shirt and the next.',
        text: 'Where anything grows you can stuff your clothes against the cold: for twelve hours you lose a quarter less warmth.',
        act: { label: 'Stuff your clothes with grass', hint: '15 min, warmer for 12 h', mins: 15, hours: 12 },
        said: 'It itches, and it rustles when you walk, and you are warmer already.',
        spent: 'The grass in your clothes has gone to dust.',
        while: [
          { stat: 'cold', op: 'mul', value: 0.76 },
          { stat: 'stormCold', op: 'mul', value: 0.76 },
        ],
      },
      {
        id: 'bed',
        name: 'Making a bed',
        from: { nights: 4 },
        learned:
          'You lay out branches, then grass, then the cloak, and leave a hollow for the hip. You should have done it the first night.',
        text: 'You rest a fifth better, wherever you lie.',
        mods: [{ stat: 'restGain', op: 'mul', value: 1.2 }],
      },
      {
        id: 'burrow',
        name: 'Going to ground',
        from: { chilled: 3 },
        learned: 'A beast caught out in this would not stand up in it. It would dig. So will you.',
        text: 'Anywhere outdoors you can dig yourself a hole, in snow or in earth, and be out of the wind. It lasts a day.',
        act: { label: 'Dig in, out of the wind', hint: '30 min, 8 stamina', mins: 30, stamina: 8 },
        said: 'It is no bigger than you are, and it is out of the wind.',
        lasts: 24,
      },
    ],
    // a townsperson who thinks well of you, asked where they get their water
    ask: {
      label: 'Ask where they get their water',
      level: 2,
      told: '"There is a spring to the {dir}. Everybody here has carried water from it." They draw it on your map.',
      none: '"You have been to them all. There is only our well besides, and you are welcome to it."',
    },
  },
};
