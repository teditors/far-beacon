/* Scavenging birds: crows, kites, cranes, magpies. They are where something has been hunting, so they tell you where it
   was, and there is something to pick up under them. They also tell everybody else where you are. */
export default {
  body: { name: 'Bird', hp: [2, 1], ac: 15, hit: 0, dice: [1, 1], xp: 5, text: 'Loud, and never alone.' },
  names: ['Crow', 'Vulture', 'Crane', 'Magpie'],
  game: 1,
  reach: -1, // it never lets you near enough
  shuns: 1,
  flies: 1,
  habits: ['carrion'],
  pack: [3, 6],
  pace: 12,
  range: 9,
  drinksWithin: 20,
  sight: 1,
  hear: 0.5,
  scent: 0,
  one: 'bird',
  many: 'birds',
  call: 'a great deal of cawing',
  smell: 'something that has been dead since yesterday',
  den: 'The ground is white under the branches: birds sleep here.',
  track: 'Birds’ feet',
  print: 'bird',
  out: 'going to see what the night has left them',
  whys: { skittish: { shy: 1 } },
  moods: {
    asleep: 'They sit in a row with their heads under their wings.',
    unaware: 'They are quarrelling over something on the ground.',
    afraid: 'They are in the air, all of them, shouting.',
  },
  reasons: { shy: 'Something was killed here, and not by them.' },
};
