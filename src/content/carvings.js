/* What else the lost people wrote (commission 11): doors that open to a reader, what a guardian fears, the ways on
   through the places below, above and under the water, and what they say in other worlds. Read by rules/carvings.js;
   the signs and the first of the writing are in content/script.js.

   weak     what a guardian may fear: the sign, what it costs, and the words for using it
   doors    the pictures that may stand round a sealed door, each by the sign it shows, with the words for it
   inside   what is found behind one
   beyond   lines cut in another world, by what became of the people here
   places   a line cut where you come into a place above or under the water, by its kind
   lore     the signs a town that keeps the old lore can teach, the most useful first */
export default {
  carvings: {
    weak: [
      {
        id: 'fire',
        label: 'Throw fire at it',
        cost: { fuel: 1 },
        hint: '1 fuel',
        does: 'You fling burning brands. The {it} shrieks and backs away.',
        fails: 'You fling burning brands. The {it} walks through them.',
        says: 'fears fire',
      },
      {
        id: 'water',
        label: 'Throw water over it',
        cost: { water: 1 },
        hint: '1 water',
        does: 'You empty a skin over it. The {it} steams and writhes.',
        fails: 'You empty a skin over it. The {it} is wet, and no kinder.',
        says: 'fears water',
      },
      {
        id: 'stone',
        label: 'Strike stone on stone',
        cost: {},
        hint: 'free',
        does: 'You strike stone on stone. The {it} cringes from the sound.',
        fails: 'You strike stone on stone. The {it} does not care.',
        says: 'fears the sound of stone',
      },
      {
        id: 'dead',
        label: 'Lie down like the dead',
        cost: {},
        hint: 'free',
        does: 'You lie down like the dead. The {it} will not come near, and turns its side to you.',
        fails: 'You lie down like the dead. The {it} is glad of it.',
        says: 'fears the dead',
      },
    ],
    // turns it holds off, how much easier it is to hit after that, and the share of its life the shock takes
    cowed: { turns: 2, ac: 3, share: 0.3 },
    weakText: { land: 'The great beast of this country {says}.', deep: 'What guards the bottom of this place {says}.' },
    doors: {
      ring: [
        ['sun', 'a rayed disc'],
        ['moon', 'a crescent'],
        ['tree', 'a tree'],
        ['hill', 'a hill'],
        ['house', 'a house'],
        ['fire', 'a flame'],
        ['person', 'a tall figure'],
        ['stone', 'a flat stone'],
        ['gift', 'a pot of coins'],
        ['water', 'a pool'],
        ['grain', 'a sheaf'],
        ['road', 'a long road'],
        ['beast', 'a beast'],
      ],
      shown: 8,
      press: 3,
      notChance: 0.5, // how often a line also names one that must be left alone
      wrong: 30, // minutes lost while the stones settle
    },
    inside: {
      coin: [6, 16],
      open: 'The three stones sink, and the door swings in on its own weight.',
      vault: 'Something falls inside the lock, and the door stands open. No key was needed.',
      shaft: 'Behind it a stair goes straight down, past every floor between.',
      room: 'A room nobody has stood in since they shut it. On a ledge: {coin} coin, and {item}. Open Pack to take them. There are signs on the inner wall.',
      best: 'A room made for one thing. It lies on a block of white stone: {item}. Open Pack to take it.',
    },
    // on the inner wall of the first country's sealed room: the way to the best thing they made
    best: 'The best thing we made is behind a shut door, {way}.',
    beyond: {
      quiet: {
        t: ['person', 'open', 'door', 'go', 'road', 'up', 'house'],
        text: 'We opened a door and came by this road, to a house on the far side.',
      },
      any: {
        t: ['person', 'open', 'door', 'not', 'go', 'house'],
        text: 'Some of us opened a door and came here. We did not go home.',
      },
    },
    places: {
      isle: { t: ['person', 'house', 'under', 'sun'], text: 'Our house was here, with nothing over it but the sun.' },
      castle: {
        t: ['person', 'house', 'up', 'hill', 'up', 'hill'],
        text: 'We raised this house over the hills, and over the hills above those.',
      },
      moon: { t: ['moon', 'not', 'water', 'not', 'grain'], text: 'The moon. No water, no grain.' },
      seacave: { t: ['not', 'go', 'under', 'water', 'fear'], text: 'Do not go down under the water. Be afraid.' },
      drowned: { t: ['water', 'up', 'house', 'person', 'go'], text: 'The water came up over the house, and the people went.' },
    },
    ways: {
      down: 'The way down: {way} of here.',
      up: 'The way up: {way} of here.',
      gift: 'What is kept here lies {way} of here.',
    },
    lore: {
      town: { traits: 1, signs: 3 },
      lost: { traits: 2, signs: 6 },
      order: ['person', 'not', 'under', 'house', 'open', 'door', 'gift', 'sun', 'moon', 'road', 'fear', 'keeper'],
      says: '"We keep what is left of the old lore of the {name}. It is not much. This I can tell you, and these signs I can draw."',
      lostSays:
        '"You think the {name} are gone? We are the {name}. We only stopped building. The rest is written, for whoever takes the trouble. Here is a start."',
      more: '"The rest is cut in the stones. Go and look."',
    },
  },
};
