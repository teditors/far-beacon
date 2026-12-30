/* Who comes to town (commission 16; rules/crowds.js).
   market   every so many days, in these hours; by the size of the town: [people, stalls]; what is said as you come
   yard     the animals of a town, by whose habits it has
   inn      the hours of an evening, and how many strangers there may be */
export default {
  // what more a room gets where its floor is empty (rules/cosy.js): one group for every `each` tiles, `most` at most, each at least `empty` tiles from
  // anything; how likely it is a table and not a rug with seats round it; and what is left lying on such a table
  cosy: {
    each: 17,
    most: 4,
    empty: 1.3,
    table: { taproom: 0.9, dining: 0.8, kitchen: 0.7, living: 0.5, hall: 0.4, study: 0.5, sickroom: 0.2, sleeping: 0.1 },
    left: ['cup', 'cup', 'jug', 'bowl', 'candlestick', 'book'],
  },
  crowds: {
    market: {
      every: 4,
      hours: [9, 16],
      sizes: { hamlet: [10, 2], village: [20, 4], town: [30, 6], city: [40, 8] },
      says: [
        'It is market day. The square is full of people from the farms.',
        'Market day: everyone from three valleys has come in to sell something to everyone else.',
        'Trestles have gone up in the square, and people have come in from the country.',
      ],
    },
    // how many of each animal a people keeps in a market town; a hamlet has half, a city more
    yard: {
      sizes: { hamlet: 0.5, village: 0.8, town: 1, city: 1.4 },
      // on the common of a town that has one (C16.8): what grazes there by day, by the land, and how many to a herd
      herds: {
        temperate: ['sheep', 8],
        cold: ['sheep', 6],
        steppe: ['sheep', 10],
        wet: ['goose', 9],
        hot: ['goat', 6],
        ashen: ['goat', 4],
      },
      keeps: {
        burghers: { hen: 7, dog: 2, cat: 2, goat: 2 },
        daykeepers: { hen: 9, dog: 3 },
        afronauts: { cat: 3, dog: 2 },
        domes: { hen: 5, goat: 4, cat: 1 },
        curves: { cat: 5, hen: 4, dog: 1 },
        finders: { dog: 4, hen: 6, goat: 2, cat: 2 },
        other: { hen: 5, dog: 2, cat: 2 },
      },
    },
    inn: { hours: [17, 23], sizes: { hamlet: 5, village: 7, town: 9, city: 12 } },
  },
};
