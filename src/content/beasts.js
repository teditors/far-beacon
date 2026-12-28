/* Living creatures (commission 12, the `beasts` piece): how each kind of creature spends its day, what it notices, why it
   does what it does, and the signs it leaves. Read by rules/beasts.js. A form of content/creatures.js that has an entry in
   `kinds` lives by these; the others still wait where they were put.

   kinds     by form. habits: the days it may keep (one for each species); pack [least, most]; pace: tiles an hour;
             range: how far from its den it goes; sight, hear, scent: how many tiles off it notices you, at best;
             kin: what prints and calls are called; food: what it will take from you; drinksWithin: tiles
   habits    the stops of a day: [hour, place, doing]. places: den, water, hunt (three spots, new ones each day)
   whys      by temper: the reasons it may have today, with weights
   moods     what you see of it: a word for the panel, and how it stands
   holds     hours that ground keeps a print, by what the ground is
   ages      words for how old a sign is: [up to this many hours, words] */
export default {
  beasts: {
    kinds: {
      hound: {
        habits: ['night', 'dusk', 'day'],
        pack: [1, 3],
        pace: 6,
        range: 7,
        drinksWithin: 14,
        sight: 3,
        hear: 2,
        scent: 4,
        one: 'hound',
        many: 'hounds',
        call: 'howling',
        smell: 'a rank smell of wet fur',
        den: 'Gnawed bones, flattened grass and a rank smell: hounds sleep here.',
      },
    },
    habits: {
      night: {
        text: 'sleeps by day and hunts at night',
        stops: [
          [7, 'den', 'sleep'],
          [18.5, 'water', 'drink'],
          [20, 'hunt', 'hunt'],
          [5, 'water', 'drink'],
        ],
      },
      dusk: {
        text: 'hunts at first and last light',
        stops: [
          [4.5, 'hunt', 'hunt'],
          [8.5, 'water', 'drink'],
          [9.5, 'den', 'sleep'],
          [17, 'hunt', 'hunt'],
          [21, 'water', 'drink'],
          [22, 'den', 'sleep'],
        ],
      },
      day: {
        text: 'hunts by day and sleeps at night',
        stops: [
          [6.5, 'water', 'drink'],
          [8, 'hunt', 'hunt'],
          [17.5, 'water', 'drink'],
          [19, 'den', 'sleep'],
        ],
      },
    },
    whys: {
      hunter: { hungry: 6, fed: 2, play: 1, sick: 1 },
      territorial: { ground: 5, young: 3, hungry: 1, sick: 1 },
      skittish: { shy: 5, play: 2, young: 1, sick: 2 },
    },
    // each reason: the mood it brings on, how set on it the creature is, and what watching it tells you
    reasons: {
      hungry: { mood: 'hunting', will: 5, text: 'Its ribs show. It is hungry.' },
      fed: { mood: 'wary', will: 2, text: 'Its belly is round. It has eaten, and is in no hurry.' },
      play: { mood: 'curious', will: 2, text: 'It is young and full of itself, and wants to know what you are.' },
      sick: { mood: 'wary', will: 2, text: 'It moves badly, and holds one foot off the ground. It wants no trouble.' },
      ground: {
        mood: 'warning',
        will: 3,
        text: 'It keeps to one piece of ground and looks up at every sound. This is its place.',
      },
      young: {
        mood: 'warning',
        will: 5,
        text: 'There are young ones behind it. It will not leave them, and it will not be pushed.',
      },
      shy: { mood: 'afraid', will: 1, text: 'It starts at everything. It wants to be somewhere else.' },
    },
    moods: {
      asleep: { word: 'asleep', text: 'It lies curled up, its nose under its tail.' },
      unaware: { word: 'has not noticed you', text: 'It goes about its business.' },
      curious: { word: 'curious', text: 'Its head is on one side and its tail is up.' },
      wary: { word: 'wary', text: 'It stands quite still and watches you.' },
      warning: { word: 'warning you off', text: 'Its hackles are up and it growls: come no nearer.' },
      hunting: { word: 'hunting you', text: 'Its ears are flat and it makes no sound at all.' },
      afraid: { word: 'afraid', text: 'Its tail is tucked under and it looks for a way out.' },
    },
    holds: { snow: 36, wet: 30, soft: 24, grass: 12, wood: 12, stony: 5, road: 2, water: 0 },
    ages: [
      [1, 'not an hour old'],
      [3, 'an hour or two old'],
      [7, 'some hours old'],
      [16, 'half a day old'],
      [99, 'a day old'],
    ],
    chase: 180, // minutes a hunter keeps after you before it gives up
  },
};
