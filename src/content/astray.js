/* Losing your way (commission 12, the `astray` piece). Read by rules/astray.js.

   fog       by climate, the chance of fog on a morning; hours: when it comes and goes; long: the chance that it stays all day
   doubt     how much surer or less sure of your way each blind step leaves you, by what blinds you; warn, lost: how much is
             enough; helps: { flag: part of it that is left }
   ways      ways to find out where you are: base, flags: { flag: more or less }, mins, yes, no
   right     what is said when you know again, by what told you */
export default {
  astray: {
    fog: {
      chance: { wet: 0.4, temperate: 0.24, cold: 0.2, steppe: 0.12, ashen: 0.14, hot: 0.05 },
      from: [2, 5],
      to: [9, 13],
      long: 0.2,
      sight: 1,
      cold: 1.5,
      eve: 'The evening is still, and the air is like a damp cloth. There will be fog in the morning.',
      comes: 'Fog has come up out of the low ground. The land stops ten steps away.',
      goes: 'The fog thins, and tears, and there is the land again.',
    },
    doubt: {
      fog: 1,
      storm: 1.1,
      wood: 0.5,
      dark: 0.6,
      stone: 0.8,
      warn: 2.5,
      lost: 4.5,
      chance: 0.34,
      helps: { compass: 0.35, keen: 0.4, line: 0 },
    },
    drift: 0.4, // the chance at each blind step that you are a tile further out than you think
    most: 5,
    veer: 0.16, // how much one turns without knowing it, walking blind
    keen: ['ranger', 'scout', 'nomad', 'hunter', 'druid', 'pilgrim', 'lamplighter'], // callings that seldom lose their way
    stone: {
      chance: 0.14,
      text: 'The compass needle is walking round and round. There is iron in these hills: do not trust it here.',
    },
    warn: {
      fog: 'You have passed that stone before, or its brother. You are less sure of your way than you were. Stop, or turn back.',
      storm: 'You have been walking with your eyes shut. You are less sure of your way than you were. Stop, or turn back.',
      wood: 'Every tree is like the last one. You are less sure of your way than you were. Stop, or turn back.',
      dark: 'No stars, and nothing under them. You are less sure of your way than you were. Stop, or turn back.',
      stone: 'You have gone round this hill twice, or there are two. You are less sure of your way than you were.',
    },
    lost: 'You do not know where you are. Not quite. The map is no help until something on it is in front of you.',
    unsure: 'You are not sure where you are',
    ways: {
      bearings: {
        label: 'Get your bearings',
        base: 0.3,
        flags: {
          hill: 0.4,
          clear: 0.25,
          stars: 0.35,
          fog: -0.2,
          storm: -0.25,
          wood: -0.15,
          keen: 0.2,
          compass: 0.15,
          marks: 0.9,
        },
        mins: 30,
        yes: 'You turn round once, slowly, and put it together: that ridge, that light, that wind. So this is here.',
        no: 'You turn round once, slowly, and it could be anywhere.',
      },
      prints: {
        label: 'Follow your own steps back',
        hint: 'to where you last knew',
        base: 0.62,
        flags: { snow: 0.25, storm: -0.4, dark: -0.15, keen: 0.2 },
        yes: 'Heel by heel you walk your own way backward, until it comes to a place you know.',
        no: 'They cross some others, and those are yours too.',
      },
      wait: {
        label: 'Sit down till it lifts',
        hint: 'as long as it takes',
        yes: 'You sit on your pack and wait, and it lifts.',
        still: 'You have waited as long as you dare. It is still there.',
      },
    },
    right: {
      road: 'A road. You know this road. The map lies down flat again.',
      water: 'Running water, and only one river it can be. Now you know where you are.',
      place: 'You know this place. The map lies down flat again.',
      beacon: 'A spark, low down, that does not move: the beacon. Now you know where you are.',
      friend: '"This way." They do not even slow down. The map lies down flat again.',
      light: 'You know that light. You lit it. The map lies down flat again.',
      land: 'The shape of the land comes back to you. You were here before.',
      told: 'You ask, and they show you on your own map. It is not where you had it.',
      bearings: '',
      prints: '',
    },
    note: 'You walked out of your map. What you have seen since is not on it yet: it will be, when you know where you are.',
  },
};
