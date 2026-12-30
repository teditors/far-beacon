/* How a town is laid out (commission 15; rules/townplan.js). Every people used to build along the same cross of four wide streets, half of
   it empty. Now the ones who made its shapes lay it out as well, each in a way it leans to. Houses stand closer in all of them.

     cross    four streets out of the square, as it always was        lanes   houses anyhow, close together, with crooked lanes between
     street   one long street, shoulder to shoulder                   ring    round the square, with their faces to the well

   houses: how many buildings a town of each size has (a cross has 8, 9, 9 and 10 on the whole), and a graveyard besides.
   leans: how often each people chooses each. wide: peoples who need the main streets broad. seen: a sentence for the elder, after the others about the town. */
export default {
  townPlans: {
    seen: {
      lanes: 'Nobody laid out the lanes here: they are what was left over between the houses.',
      street: 'It is one long street, and everybody lives on it, so as to be able to see everybody else.',
      ring: 'The houses stand in a ring with their faces to the well, so that everybody knows who has been for water.',
    },
    /* How much ground a town takes up (commission 16; rules/ground.js, switch `ground`): half its width in tiles, of the 36 there are, by its size; more houses to
       a city than it had; and what stands on the common round the smaller ones, by the land: { kind: how often }, one to about `room` tiles of it. */
    ground: {
      half: { hamlet: 9, village: 12, town: 15, city: 18 },
      wide: { hamlet: 1, village: 2, town: 3, city: 3 }, // how much its houses differ in size: from three tiles a side, one, two or three sizes of them
      houses: { hamlet: 8, village: 10, town: 13, city: 17 },
      room: 17,
      common: {
        temperate: { tree: 5, fruit: 3, hay: 2, hives: 1, cart: 1 },
        steppe: { hay: 5, tree: 1, cart: 1, rock: 1 },
        cold: { fir: 5, wood: 2, rock: 1, cart: 1 },
        wet: { tree: 4, reeds: 4, wood: 1, rock: 1 },
        hot: { palm: 4, rock: 3, jars: 1, cart: 1 },
        ashen: { snag: 4, rock: 4, cart: 1 },
      },
    },
    houses: { hamlet: 8, village: 10, town: 12, city: 14 },
    wide: ['daykeepers'], // whose canals run beside the main streets, so that no house may stand right on them
    leans: {
      burghers: { street: 3, cross: 2, ring: 1 },
      daykeepers: { cross: 3, ring: 2 },
      afronauts: { ring: 3, cross: 2, street: 1 },
      domes: { ring: 3, lanes: 2, cross: 1 },
      curves: { lanes: 4, ring: 2 },
      finders: { lanes: 4, street: 1 },
    },
  },
};
