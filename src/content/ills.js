/* Illness and injury (commission 12, the `ills` piece): what is wrong with you, told in words, and what it does to how you
   travel. Read by rules/ills.js; they stand among the wounds a bite leaves (s.player.wounds), and heal like them.

   list      by id: name (after "your" or under the meters), text, well (what is said when it is over), hours (untreated), mods
             cures   items that end it          rest  hours of rest under a roof that end it         fire  a fire ends it
             wears   hit points an hour if you walk on with it (worse, end: what is said)
             brew    herbs, boiled, end it      dim   you see only what is next to you by day
   exposure  how each comes on: { ill, sign (said at half), at: minutes of it that are enough }: always with a warning first
   Doing something about it is a button: `treat`. */
export default {
  ills: {
    list: {
      feet: {
        name: 'frozen feet',
        text: 'Your toes are white and you cannot feel them: every step costs more, and you cannot run. A fire will bring them back.',
        well: 'Your toes hurt like fire. It means that they are yours again.',
        hours: 40,
        fire: 1,
        rest: 8,
        mods: [
          { stat: 'staminaCost', op: 'mul', value: 1.3 },
          { stat: 'moveTime', op: 'mul', value: 1.15 },
        ],
      },
      sun: {
        name: 'sun in your head',
        text: 'Your head pounds and the ground tilts: you drink more and walk slower. Three hours in the shade, or water over your head.',
        well: 'The ground lies still again.',
        hours: 14,
        rest: 3,
        shade: 1,
        mods: [
          { stat: 'waterDrain', op: 'mul', value: 1.3 },
          { stat: 'moveTime', op: 'mul', value: 1.25 },
        ],
      },
      glare: {
        name: 'snow in your eyes',
        text: 'Your eyes are full of sand and tears: you see no further than your hands. Bind them and rest, or wait for the dark.',
        well: 'You can bear the light again.',
        hours: 12,
        rest: 4,
        cures: ['bandage'],
        dim: 1,
        mods: [{ stat: 'surveyRadius', op: 'add', value: -3 }],
      },
      ankle: {
        name: 'turned ankle',
        text: 'Your ankle is thick and will not take weight: you go slowly. Bind it, or give it a day and a half. A staff helps.',
        well: 'Your ankle will bear you again.',
        hours: 36,
        rest: 12,
        cures: ['bandage'],
        mods: [{ stat: 'moveTime', op: 'mul', value: 1.35 }],
      },
      fever: {
        name: 'fever',
        text: 'You burn and shiver by turns: rest does you half the good, and you are always thirsty. Herbs boiled in water, a healer, or ten hours in a dry place. Walk on with it, and it will wear you down.',
        well: 'You wake with your shirt wet through, and your head clear. The fever has gone.',
        hours: 48,
        rest: 10,
        brew: 1,
        wears: 0.8, // hit points for each hour that you walk with it
        worse:
          'Your legs go their own way, and somebody is walking beside you who is not there. Lie down, or this is where it ends.',
        end: 'You sit down to look at something, and forget what it was.',
        mods: [
          { stat: 'restGain', op: 'mul', value: 0.55 },
          { stat: 'waterDrain', op: 'mul', value: 1.2 },
          { stat: 'cold', op: 'mul', value: 1.25 },
        ],
      },
      burns: {
        name: 'burned hands',
        text: 'Your hands are raw: your blows go wide and you cannot dig or climb well. Salve, or two days.',
        well: 'New skin, pink as a child’s.',
        hours: 48,
        rest: 20,
        cures: ['salve', 'bandage'],
        mods: [
          { stat: 'hit', op: 'add', value: -2 },
          { stat: 'carryCap', op: 'add', value: -2 },
        ],
      },
    },
    exposure: {
      sun: {
        ill: 'sun',
        at: 200,
        sign: 'The air shivers over the ground, and your head has begun to beat. A few more hours of this without shade and it will have you.',
      },
      glare: {
        ill: 'glare',
        at: 380,
        sign: 'The snow is too bright to look at, and your eyes run. Something over them, or a cloudy day, or the evening.',
      },
      feet: {
        ill: 'feet',
        at: 240,
        sign: 'You have stopped feeling your toes. They want a fire before long.',
      },
      chill: {
        ill: 'fever',
        at: 260,
        sign: 'You have begun to cough, and it does not stop when you stop. You want to be warm and dry, soon.',
      },
      foul: {
        ill: 'fever',
        at: 100,
        sign: 'That water sits in you like a stone. If you drink more of the same there will be a price.',
      },
      wound: {
        ill: 'fever',
        at: 900,
        sign: 'The wound is hot, and there is a red line running up from it. It wants binding.',
      },
    },
    treat: {
      brew: { label: 'Boil the herbs and drink', hint: '1 herb, 1 fuel, 30 min', said: 'Bitter as a door. You keep it down.' },
      soak: { label: 'Water over your head', hint: '1 water', said: 'It runs down your back, and the world comes to a stop.' },
      shade: { label: 'Lie up in the shade', hint: 'until the worst is over' },
    },
  },
};
