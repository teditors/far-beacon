/* Grazers: antelope, rams, deer, oxen, in herds of three to six. They want nothing from you but distance. They go to water
   every day, so their prints lead there; hunters follow them; and a herd that has come to trust you is a warm place to
   sleep. The one that stands in front of the young will put you on your back. */
export default {
  body: { name: 'Grazer', hp: [8, 4], ac: 11, hit: 1, dice: [1, 4], xp: 20, text: 'Wary, and quick to run.' },
  names: ['Oryx', 'Ram', 'Deer', 'Ox'], // by cut: what it looks like (view/wildmodels.js)
  game: 1, // it lives in the land beside the seven that were always there (rules/wildlife.js)
  tame: 1, // it can be come up to
  shuns: 1, // it runs when it notices you
  reach: 0, // it meets you only on its own spot
  habits: ['graze', 'grazelate'],
  pack: [3, 6],
  pace: 5,
  range: 6,
  drinksWithin: 16,
  sight: 0.8,
  hear: 0.7,
  scent: 2.2,
  one: 'grazer',
  many: 'grazers',
  call: 'lowing',
  smell: 'a warm smell of dung and wool',
  den: 'The grass is pressed flat in five or six places: a herd lies here at night.',
  track: 'Split hooves',
  print: 'hoof',
  out: 'moving off to graze',
  bolts: 'Heads go up all at once, and they run.',
  whys: { skittish: { shy: 6, fed: 2, play: 1, young: 2 } },
  moods: {
    asleep: 'They lie with their legs folded, chewing.',
    unaware: 'Their heads are down in the grass.',
    curious: 'It lifts its head and looks at you, still chewing.',
    wary: 'Its head is up, and both ears are on you.',
    warning: 'It has put itself between you and the young ones, head low.',
    afraid: 'All its weight is on its hind legs: it is about to run.',
  },
  reasons: {
    fed: 'It has eaten all morning and is thinking about nothing.',
    play: 'It is young, and has never seen anything like you.',
    young: 'There are young ones in the middle of the herd, all legs.',
    shy: 'It takes a bite, looks up, takes a bite, looks up.',
  },
  meets: {
    wary: { far: ['graze', 'graze', 'listen'], close: ['graze', 'listen'], near: ['stand', 'listen'] },
    curious: { far: ['graze'], close: ['graze', 'sniffing'], near: ['stand'] },
    afraid: { far: ['bolt'], close: ['bolt'], near: ['bolt'] },
    warning: { far: ['paw'], close: ['butt'], near: ['butt'] },
    angry: { far: ['bolt'], close: ['butt', 'bolt'], near: ['butt', 'bolt'] },
    hunting: { far: ['bolt'], close: ['butt'], near: ['butt'] },
  },
  acts: {
    graze: { text: 'Its head goes down to the grass. It has stopped thinking about you.', does: {}, said: 'It eats.' },
    listen: {
      text: 'Its head is up. One more sound, and it will take fright.',
      does: { mood: 'afraid' },
      said: 'It has heard something it does not like.',
    },
    bolt: { text: 'It is gathering its legs under it to run.', does: { end: 'bolted' }, said: '' },
    stand: { text: 'It stands, and lets you stand there too.', does: {}, said: 'It breathes out.' },
    sniffing: { text: 'It stretches out its neck to smell you.', does: { in: 1 }, said: 'It comes a step closer.' },
    paw: { text: 'It paws the ground and shows you its horns.', does: {}, said: 'It snorts.' },
    butt: {
      text: 'Its head is down and its horns are at the height of your belt.',
      does: { in: 9, blow: 1, charge: 1, wound: 'ribs' },
      said: 'It comes at you, horns first.',
    },
  },
  answers: { still: { add: 0.15 }, back: { add: 0.15 }, tall: { add: 0.15 }, food: false, tree: { add: 0.05 }, pack: false },
  own: [],
  gift: 'herd',
  ends: { tamed: 'The {it} leans its whole weight against you. The others go on eating. You are one of them now.' },
};
