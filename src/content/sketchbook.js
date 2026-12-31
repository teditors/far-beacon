/* The words of the sketchbook (commission 17; rules/sketchbook.js). */
export default {
  sketchbook: {
    name: 'Sketches',
    empty:
      'Nothing yet but clean paper. Stand before a building, a wonder or somebody worth looking at, and you will find that you have drawn it.',
    // said once, as a page is filled
    drawn: [
      'You sit down, and draw {name}.',
      'You draw {name}, and get one side of it wrong, and leave it so.',
      '{Name} goes into the sketchbook.',
      'You draw {name} before the light goes.',
    ],
    // what the great buildings are called from outside, where it is not what one calls them within
    outside: {
      daykeepers: 'the stair of the days',
      domes: 'the great garden, under its glass',
      afronauts: 'the ship that is a house',
      finders: 'the sorting house',
    },
    inn: 'an inn of {people}',
    people: 'one of {people}',
    folk: '{people}',
    below: '{place}, under the town',
    // where and when
    at: '{place}, day {day}, {hour}',
    by: ', by {who}',
    hours: [
      [5, 'by night'],
      [8, 'early'],
      [11, 'in the morning'],
      [14, 'about noon'],
      [18, 'in the afternoon'],
      [21, 'towards evening'],
      [24, 'by night'],
    ],
  },
};
