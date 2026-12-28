/* The script of the lost people (commission 11): what its signs mean, how the greater ones are built from the lesser,
   the pictures that teach them, and what is written. Read by rules/script.js; the signs' shapes are in rules/glyphs.js.

   words     every sign: id, the word it stands for, and its group in the notebook's list of guesses. A sign with
             `parts` is drawn as two others joined; where there are several recipes the world's seed picks one, and the
             four directions are picked together (`skies`). `building` is the people's own kind of ruin (`buildings`).
   scenes    pictures cut in the stone, each with a caption. t: the caption, in the people's order. also: what else a
             looker might take a caption's sign to mean. text: the picture in words (the view draws it too, from `pic`)
   history   what became of them: one line for each trait, by the trait's id. Reading it is how the trait is learned
   end       a word or two for each kind of written place */
export default {
  script: {
    words: [
      { id: 'water', word: 'water', group: 'land' },
      { id: 'fire', word: 'fire', group: 'land' },
      { id: 'stone', word: 'stone', group: 'land' },
      { id: 'tree', word: 'tree', group: 'land' },
      { id: 'hill', word: 'hill', group: 'land' },
      {
        id: 'cave',
        word: 'cave',
        group: 'land',
        parts: [
          ['under', 'hill'],
          ['hill', 'door'],
        ],
      },
      {
        id: 'foul',
        word: 'foul water',
        group: 'land',
        parts: [
          ['water', 'bad'],
          ['water', 'dead'],
        ],
      },
      { id: 'sun', word: 'sun', group: 'ways' },
      { id: 'moon', word: 'moon', group: 'ways' },
      { id: 'up', word: 'over', group: 'ways' },
      { id: 'under', word: 'under', group: 'ways' },
      { id: 'east', word: 'east', group: 'ways', parts: 'sky' },
      { id: 'west', word: 'west', group: 'ways', parts: 'sky' },
      { id: 'north', word: 'north', group: 'ways', parts: 'sky' },
      { id: 'south', word: 'south', group: 'ways', parts: 'sky' },
      { id: 'person', word: 'person', group: 'people' },
      { id: 'child', word: 'child', group: 'people' },
      { id: 'dead', word: 'dead', group: 'people' },
      { id: 'beast', word: 'beast', group: 'people' },
      {
        id: 'keeper',
        word: 'keeper',
        group: 'people',
        parts: [
          ['door', 'person'],
          ['stone', 'person'],
        ],
      },
      { id: 'house', word: 'house', group: 'works' },
      { id: 'door', word: 'door', group: 'works' },
      { id: 'road', word: 'road', group: 'works' },
      { id: 'grain', word: 'grain', group: 'works' },
      { id: 'gift', word: 'gift', group: 'works' },
      { id: 'building', word: '', group: 'works', parts: 'building' },
      { id: 'go', word: 'go', group: 'deeds', parts: [['person', 'road']] },
      { id: 'open', word: 'open', group: 'deeds' },
      { id: 'not', word: 'not', group: 'deeds' },
      { id: 'fear', word: 'fear', group: 'deeds' },
      { id: 'bad', word: 'bad', group: 'deeds' },
      { id: 'one', word: 'one', group: 'count', n: 1 },
      { id: 'two', word: 'two', group: 'count', n: 2 },
      { id: 'three', word: 'three', group: 'count', n: 3 },
      { id: 'four', word: 'four', group: 'count', n: 4 },
      { id: 'five', word: 'five', group: 'count', n: 5 },
    ],
    groups: [
      ['land', 'The land'],
      ['ways', 'Sky and ways'],
      ['people', 'The living and the dead'],
      ['works', 'What hands make'],
      ['deeds', 'Deeds and kinds'],
      ['count', 'Counting'],
    ],
    skies: [
      { east: ['sun', 'up'], west: ['sun', 'under'], north: ['moon', 'house'], south: ['sun', 'house'] },
      { east: ['sun', 'child'], west: ['sun', 'dead'], north: ['not', 'sun'], south: ['sun', 'fire'] },
      { east: ['sun', 'open'], west: ['sun', 'house'], north: ['moon', 'up'], south: ['sun', 'up'] },
      { east: ['sun', 'door'], west: ['sun', 'under'], north: ['moon', 'stone'], south: ['sun', 'stone'] },
    ],
    buildings: {
      tomb: { word: 'tomb', parts: ['dead', 'house'] },
      cistern: { word: 'cistern', parts: ['water', 'house'] },
      tower: { word: 'tower', parts: ['up', 'house'] },
      granary: { word: 'storehouse', parts: ['grain', 'house'] },
      road: { word: 'waystation', parts: ['road', 'house'] },
    },
    // the first ones matter most: they are what the ruins nearest home show
    scenes: [
      { id: 'cairn', t: ['gift', 'under', 'stone'], text: 'A flat stone, and beneath it a pot of coins.' },
      { id: 'grave', t: ['dead', 'under', 'stone'], text: 'A flat stone, and beneath it someone laid out on their back.' },
      { id: 'well', t: ['water', 'under', 'tree'], text: 'A tree, and among its roots a pool.' },
      { id: 'noon', t: ['sun', 'up', 'hill'], text: 'A rayed disc above a hill.' },
      { id: 'home', t: ['person', 'child', 'house'], text: 'A tall figure and a small one, before a house.' },
      { id: 'hunt', t: ['person', 'fear', 'beast'], also: ['go'], text: 'A figure with hands thrown up, before {beast}.' },
      { id: 'shut', t: ['door', 'not', 'open'], text: 'A shut door, a bar across it.' },
      { id: 'ajar', t: ['door', 'open'], text: 'A door standing wide, light behind it.' },
      { id: 'night', t: ['moon', 'up', 'tree'], text: 'A crescent above a tree.' },
      { id: 'hearth', t: ['fire', 'house'], text: 'A house with a flame inside it.' },
      { id: 'burn', t: ['person', 'fear', 'fire'], also: ['go'], text: 'A figure with hands thrown up, before a flame.' },
      { id: 'field', t: ['child', 'grain'], text: 'A small figure holding a sheaf.' },
      { id: 'den', t: ['beast', 'under', 'hill'], also: ['cave'], text: 'A hill, and under it {beast}.' },
      { id: 'way', t: ['road', 'house'], text: 'A long road with a house at the end.' },
      { id: 'pass', t: ['road', 'up', 'hill'], text: 'A road running over the top of a hill.' },
      { id: 'sun', t: ['sun', 'moon'], text: 'A rayed disc and a crescent, side by side.' },
      {
        id: 'taint',
        t: ['bad', 'water', 'dead', 'beast'],
        also: ['foul'],
        text: 'A pool, and {beast} lying beside it on its back.',
      },
      { id: 'taintgrain', t: ['bad', 'grain'], text: 'A sheaf, black and drooping.' },
      { id: 'guest', t: ['person', 'gift', 'child'], text: 'A tall figure handing a pot of coins to a small one.' },
      { id: 'walker', t: ['person', 'go', 'road'], text: 'A figure with a staff, walking a long road.' },
      {
        id: 'warden',
        t: ['keeper', 'door'],
        also: ['person', 'open', 'not'],
        text: 'A figure with a spear, standing before a door.',
      },
      { id: 'altar', t: ['fire', 'up', 'stone'], text: 'A block of stone with a flame on top of it.' },
    ],
    history: {
      doom: {
        plague: { t: ['foul', 'person', 'child', 'dead'], text: 'The water went foul, and the people and their children died.' },
        fire: { t: ['fire', 'up', 'house', 'person', 'fear'], text: 'Fire over every house, and the people afraid.' },
        famine: { t: ['not', 'grain', 'not', 'water', 'person', 'go'], text: 'No grain, no water. The people went.' },
        war: { t: ['person', 'fear', 'person', 'not', 'open', 'door'], text: 'People feared people. Open the door to no one.' },
        quiet: {
          t: ['person', 'not', 'dead', 'person', 'open', 'door', 'go'],
          text: 'We did not die. We opened a door and went.',
        },
      },
      affinity: {
        any: { t: ['beast', 'gift', 'person', 'fire'], text: 'It was the {Beast} that brought the people fire.' },
      },
      style: {
        river: { t: ['person', 'house', 'up', 'water'], text: 'We raised our houses over the river.' },
        steppe: { t: ['person', 'not', 'house', 'person', 'road'], text: 'We had no houses then. We had the road.' },
        highland: { t: ['person', 'house', 'up', 'hill'], text: 'We raised our houses over the hills.' },
        sea: { t: ['person', 'road', 'up', 'water'], text: 'Our road was over the water.' },
        forest: { t: ['person', 'house', 'under', 'tree'], text: 'We made our houses under the trees.' },
      },
      age: {
        recent: { t: ['two', 'keeper', 'dead'], text: 'Two keepers have died since the first.' },
        old: { t: ['five', 'keeper', 'dead'], text: 'Five keepers have died since the first.' },
        ancient: { t: ['five', 'five', 'keeper', 'dead'], text: 'Five times five keepers have died since the first.' },
      },
    },
    // how a line of each kind reads once every sign of it is known
    says: {
      water: 'Water lies under {cover}, {way}.',
      gift: 'Something was left under {cover}, {way}.',
      house: 'There is shelter under {cover}, {way}.',
    },
    cover: { stone: 'a stone', tree: 'a tree', hill: 'the hill' },
    beastPic: { heron: 'a heron', bear: 'a bear', ibex: 'an ibex', owl: 'an owl', ox: 'an ox' },
  },
};
