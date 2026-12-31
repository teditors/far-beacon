/* What each people has made under its own towns (commission 17; rules/folkdeeps.js): one place to each people, by a stair in the street. Nothing lives there that means harm, and nothing is hidden there:
   they are to go down into and look at. They are themes among the others (content/deeps.js), marked `of`; the old dungeons are as they were.
   layout: its own plan, in rules/folkdeeps.js. look: as in deeps.js; how they are dressed is in view/folkdeeps.js. first: said on going down for the first time */
export default {
  folkDeeps: {
    chance: { hamlet: 0, village: 0.6, town: 0.85, city: 1 }, // how likely a town has its people's place under it
    themes: [
      {
        id: 'lettercellar',
        of: 'burghers',
        name: 'Letter cellar',
        names: ['the Cellar of Letters', 'the Hundred Aisles', 'the Patient Drawers'],
        dark: false,
        layout: 'aisles',
        look: { kit: 'planks', stone: 0x8a6446, floor: 0x5a463a, glow: 0xffd890 },
        text: 'Drawers, from the floor to the roof, and a ladder on wheels. Here is a copy of every letter that was ever written to the sea. There is one drawer for the answers, and it is kept dusted.',
      },
      {
        id: 'skywell',
        of: 'daykeepers',
        name: 'Sky well',
        names: ['the Well of the Night Sun', 'the Nine Steps Down', 'the Other Side of the Day'],
        dark: false,
        layout: 'rings',
        look: { kit: 'marble', stone: 0xb0705a, floor: 0x7a5648, glow: 0xffc070 },
        text: 'This is where the sun goes through at night, they say, and it is swept for it. On the walls are the days that have not been yet. Most of them are blank. Tomorrow has been begun.',
      },
      {
        id: 'rootgarden',
        of: 'domes',
        name: 'Garden below',
        names: ['the Garden Under the Garden', 'the Other Half of the Garden', 'the Garden That Faces Down'],
        dark: false,
        layout: 'glades',
        look: { kit: 'rock', stone: 0x8a9a86, floor: 0x4a5a40, glow: 0x9ff0d0 },
        text: 'What is up there in the light is only half of a garden. This is the rest of it. It has been given small lamps, and somebody comes down at night and reads to it.',
      },
      {
        id: 'lowerdeck',
        of: 'afronauts',
        name: 'Lower deck',
        names: ['the Lower Deck', 'the Room Under the Music', 'the Hold of Good Company'],
        dark: false,
        layout: 'star',
        look: { kit: 'marble', stone: 0x5a4a8a, floor: 0x33284e, glow: 0xff70c0 },
        text: 'It is the ship they came in. It has been under the town since they landed, and they have put a floor in it to dance on. It is still, very slightly, humming.',
      },
      {
        id: 'belly',
        of: 'curves',
        name: 'Belly of the whale',
        names: ['the Belly', 'the Long Swallow', 'the Inside of the Whale'],
        dark: false,
        layout: 'bends',
        look: { kit: 'marble', stone: 0xd8c09a, floor: 0x6a6488, glow: 0xffd890 },
        text: 'It goes round one bend, and then round another, under ribs of white stone. They say that they were only digging a cellar, and that after a while the cellar seemed to know what it wanted.',
      },
      {
        id: 'lostrooms',
        of: 'finders',
        name: 'Lost property',
        names: ['the Rooms of Lost Things', 'the Lost Property', 'the Place Where It Went'],
        dark: false,
        layout: 'closets',
        look: { kit: 'planks', stone: 0x9a7a5a, floor: 0x6a5a4c, glow: 0xffd8a0 },
        text: 'So this is where it all went. The umbrellas are together, and so are the single gloves. Nothing down here is thrown away. It is only waiting, and has been put next to something it might like.',
      },
    ],
  },
};
