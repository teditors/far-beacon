/* What a country, a river and a range of hills are called on the map (commission 18; rules/landnames.js). Each people names its land in its own way: a beginning and an
   end, put together so that no two countries of a world have one name. `hills` and `river` stand for what they are told of: {name} is made in the same way. */
export default {
  landNames: {
    peoples: {
      burghers: {
        a: ['Oster', 'Bram', 'Lauter', 'Erl', 'Falken', 'Stern', 'Hohen', 'Grun', 'Wester', 'Linden', 'Roden', 'Eber'],
        b: ['mark', 'gau', 'walden', 'land', 'heim', 'moor', 'au'],
        water: ['ach', 'e', 'bach', 'itz', 'er'],
        river: 'The {name}',
        hills: ['The {name} Heights', '{name} Ridge'],
      },
      daykeepers: {
        a: ['Xoch', 'Tzin', 'Cuau', 'Nahua', 'Tolo', 'Ixta', 'Coya', 'Palen', 'Uxa', 'Meza', 'Yaxa', 'Cham'],
        b: ['tlan', 'pan', 'caan', 'nalco', 'tepec', 'huas', 'mul'],
        water: ['atl', 'apa', 'oya', 'yaku'],
        river: '{name} Water',
        hills: ['The {name} Stairs', 'The Shoulders of {name}'],
      },
      afronauts: {
        a: [
          'Nova',
          'Saturn',
          'Velvet',
          'Lowlight',
          'Comet',
          'Halo',
          'Electric',
          'Midnight',
          'Chrome',
          'Satellite',
          'Sunday',
          'Zenith',
        ],
        b: [' Reach', ' Parade', ' Plains', ' Sound', ' Landing', ' Delta', ' Groove'],
        water: [' Run', ' Glide', ' Slide', ' Bend'],
        river: 'The {name}',
        hills: ['The {name} Stacks', 'The {name} Steps'],
      },
      domes: {
        a: ['Lumen', 'Ori', 'Vessa', 'Halen', 'Pell', 'Aurel', 'Sylla', 'Ond', 'Mirel', 'Cael', 'Ysol', 'Nerin'],
        b: ['ia', 'ora', 'essa', 'une', 'iel', 'ara', 'ou'],
        water: ['una', 'ille', 'ane', 'is'],
        river: 'The {name}',
        hills: ['The Quiet {name}', 'The {name} Rounds'],
      },
      curves: {
        a: ['Carav', 'Mal', 'Serra', 'Gard', 'Oliv', 'Mir', 'Valle', 'Torr', 'Mont', 'Cala', 'Ros', 'Fuen'],
        b: ['ella', 'igosa', 'enca', 'ana', 'adora', 'ique', 'asol'],
        water: ['illo', 'ona', 'egre', 'iu'],
        river: 'The {name}',
        hills: ['The {name} Backs', 'Sierra {name}'],
      },
      finders: {
        a: ['Odd', 'Kettle', 'Button', 'Patch', 'Spare', 'Borrow', 'Tinder', 'Penny', 'Thimble', 'Rag', 'Lantern', 'Marble'],
        b: [' Ends', 'shire', ' Corner', ' Leavings', 'dale', ' Hundreds', ' Hoard'],
        water: [' Trickle', 'brook', ' Wander', 'burn'],
        river: 'The {name}',
        hills: ['The {name} Heaps', '{name} Tops'],
      },
    },
    dry: ' (a dry bed)', // after the name of a river that has no water in it
  },
};
