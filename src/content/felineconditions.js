/* What befell the peoples (content/conditions.js) and their newer palettes, in Super Feline Mode: the same trouble, as a cat would have it. Merged into feline.js. */
import cond from './conditions.js';
import palettes from './palettes.js';

// put(from, to) into a list of whole texts, or, where there are {places} in it, into the list of lines, which are met with the places filled in
const putter = (exact, lines) => (from, to) => {
  if (!/\{/.test(from)) return void (exact[from] = to);
  let n = 0;
  const names = {};
  lines.push([
    from.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, k) => (names[k] ? '.+?' : ((names[k] = ++n), '(.+?)'))),
    to.replace(/\{(\w+)\}/g, (_, k) => '$' + names[k]),
  ]);
};
const exact = {},
  phrases = {}, // (what is seen is told in the middle of a longer text)
  lines = [],
  put = putter(exact, lines);
/* id: name, seen, says (four), ask (label, go, note), and the ways by id: label, go, note, seen, says, item, there (label, go, note), back (label, go), backItem */
const befell = (id, o) => {
  const c = cond.conditions.list.find((q) => q.id === id);
  put(c.name, o.name);
  phrases[c.seen] = exact[c.seen] = o.seen;
  c.says.forEach((l, i) => put(l, o.says[i]));
  ['label', 'go', 'note'].forEach((k, i) => put(c.deed.ask[k], o.ask[i]));
  for (const w of c.deed.ways) {
    const q = o[w.id];
    for (const k of ['label', 'go', 'note']) put(w[k], q[k]);
    phrases[w.seen] = exact[w.seen] = q.seen;
    w.says.forEach((l, i) => put(l, q.says[i]));
    if (!w.carry) continue;
    put(w.carry.item, q.item);
    ['label', 'go', 'note'].forEach((k, i) => put(w.carry.there[k], q.there[i]));
    if (w.carry.back) put(w.carry.back.label, q.back[0]), put(w.carry.back.go, q.back[1]), put(w.carry.back.item, q.backItem);
  }
};
befell('castaway', {
  name: 'Fell off the sofa',
  seen: 'They floated here on a cushion, and have made the best of it: shelves for stairs, a towel for shade, a laundry basket turned over for a roof, and the big box up the curtain. In the middle stands a bathtub, very nearly climbed out of.',
  says: [
    '"First we found a warm spot, then a lid for it, then a string that brings the gravy. After that it was hard to stop."',
    '"Rescued? From *lunch*?"',
    '"Everything here is held up by one ball of yarn. My aunt knows which end. Do not bat it."',
    '"The bath used to come up to that step. We hissed at it."',
  ],
  ask: ['Sniff at the bathtub in the middle', 'Sniff', 'It looks very nearly dry.'],
  launch: {
    label: 'Help them make it float',
    go: 'Knead',
    note: 'Three hours of kneading, 2 sticks and 1 bottle cap.',
    seen: 'The bathtub in the middle floats, with every sock on it that they own.',
    says: [
      '"It floats. My aunt took it out and came back with a fish. Nobody else has got in. It is *wet* out there."',
      '"I nap in it of an evening. It is the best nap in the place, now that it could go."',
    ],
  },
  roof: {
    label: 'Help them tip it over, to sit under',
    go: 'Shove',
    note: 'Three hours of shoving, 2 sticks and 1 bottle cap.',
    seen: 'The bathtub stands upside down on four posts, with warm lamps under it and a great many cats.',
    says: [
      '"We eat under it now. No water has come out of it once, which is more than it could say before."',
      '"It is a box. It was a box all along. Nobody had looked at it from *below*."',
    ],
  },
});
befell('exile', {
  name: 'Moved house',
  seen: 'They have been moved, in a carrier, and hold it against everybody. Every doormat is a small perfect piece of the old kitchen, and all of them sit facing the same way: the old kitchen.',
  says: [
    '"You get used to it. That is what one says, from under the bed."',
    '"The gravy is good here. It is the bowl that is wrong."',
    '"My kittens have never seen the old windowsill. They sit as if on it, better than I can."',
    '"Sit there. You are looking straight at it. There is only a wall in the way, and some more walls."',
  ],
  ask: ['Ask what they are all staring at', 'Stare', 'There is nothing there. All of them are looking at it.'],
  tree: {
    label: 'Take the scratched note: the old litter is for one spot, in the middle',
    go: 'Carry it off',
    note: 'To {there}, and back before supper, or not.',
    seen: 'In the middle stands a young catnip bush, with a cushion all round it: so one may stare whichever way one likes.',
    says: [
      '"It sprouts three weeks before anything else. It thinks that it is on the old windowsill. We have not said anything."',
      '"The cushion goes all the way round. There was hissing about it for a month."',
    ],
    item: 'Scratched note, for {there}',
    there: ['Drop the scratched note at their paws', 'Drop it', 'It smells of a very careful paw.'],
    back: ['Drop the old litter at their paws', 'Drop it'],
    backItem: 'Jar of the old litter, for {town}',
  },
  pots: {
    label: 'Take the scratched note: the old litter is for a bowl at every flap',
    go: 'Carry it off',
    note: 'To {there}, and back before supper, or not.',
    seen: 'Before every flap stands a white bowl with the same small catnip plant in it. Nobody has knocked one over. It is being talked about.',
    says: [
      '"I rub my cheek on it in the morning. In the old way of rubbing."',
      '"If one of them does badly, everybody carries it to the same windowsill. It is a good windowsill."',
    ],
    item: 'Scratched note, for {there}',
    there: ['Drop the scratched note at their paws', 'Drop it', 'It smells of a very careful paw.'],
    back: ['Drop the old litter at their paws', 'Drop it'],
    backItem: 'Jar of the old litter, for {town}',
  },
});
befell('rich', {
  name: 'Fell in the cream',
  seen: 'They found where the cream comes from. Everything has a golden bell on it, two where it shows, and half of it is still in the box; and you can hear the place from the gate.',
  says: [
    '"That is a genuine one. I forget of what. I sit on it."',
    '"The upper shelf is not finished. The box-builders have become so fat that they have box-builders."',
    '"Do not bat a coin into the fountain, please. It is full. I have tried."',
    '"I am the third lap. Nobody has ever asked me whether I should like to be sat on."',
  ],
  ask: ['Ask who is going to eat all that', 'Ask', 'There is a great deal of it. It smells of cream.'],
  finish: {
    label: 'Tell them to climb one thing properly',
    go: 'Yowl it',
    note: 'And push: three hours.',
    seen: 'The planks are down. In the middle stands a drinking fountain, one plain good one, and there are kittens in it, looking surprised.',
    says: [
      '"I scratched that corner. That one, there. Go and sniff it. Go on, I shall wait."',
      '"We have batted the gold under the sofa, on purpose, twice."',
    ],
  },
  give: {
    label: 'Tell them to knock it off the table',
    go: 'Yowl it',
    note: 'And push: three hours.',
    seen: 'The gilding is coming off, and is fun to chase. Down the middle runs one long row of bowls, filled for whoever comes.',
    says: [
      '"Eat, eat, there is a bowl. There is always a bowl, that is what it is *for*."',
      '"The laps have stayed. They get sat on out of love now."',
    ],
  },
});
befell('last', {
  name: 'The last three litters',
  seen: 'There are boxes here for four hundred, and those who are left could curl up in one. One windowsill is warm, and every nap is kept, by turns.',
  says: [
    '"It is my week to be the choir on the fence."',
    '"We go and nap in the other boxes sometimes. A box likes to be napped in."',
    '"No, it is not sad. There are only so few of us to ignore each other, and one has to do it so *often*."',
    '"Sit anywhere. I mean that: there are three hundred and eighty-eight cushions."',
  ],
  ask: ['Ask how they nap in all of them', 'Ask', 'So many boxes, and so few of them.'],
  word: {
    label: 'Take word to {there}: there are empty boxes here',
    go: 'Carry it off',
    note: 'To {there}. They will stroll over by themselves, when they feel like it.',
    seen: 'Two litters more have come. There is a second warm windowsill, and somebody small is running down the middle of everything, for no reason.',
    says: [
      '"They yowl at the wrong time. I lie there and listen to it being wrong. I have not napped so well in years."',
      '"It is loud now, is it not?" They listen to it, ears forward, very pleased.',
    ],
    item: 'Lid of an empty box, for {there}',
    there: ['Tell them of the empty boxes', 'Purr it', 'You have a lid to show them.'],
  },
  turn: {
    label: 'Take a turn on the fence',
    go: 'Put your paw to it',
    note: 'Three hours: the bell, the warm lamps and the second yowl.',
    seen: 'In the middle stands the scratching post with the turns on it, and the last scratch on it is yours. A second windowsill is warm.',
    says: [
      '"You are down for the bell. When you are not here one of us does your yowl, and then bats it for you."',
      '"We were so few on the fence for so long. With you it is unbearable for miles."',
    ],
  },
});
befell('expecting', {
  name: 'Waiting at the door',
  seen: 'They are waiting at the door. There is yarn over the alley, a red blanket to the big box, and a great cushion in the middle that no cat may sit on, and every cat is looking at it. It has been forty years.',
  says: [
    '"You are not them, are you? No. You do not smell of anything."',
    '"Do not bat the yarn." They look at the yarn.',
    '"I was to bring the mouse. I was a kitten. I have still got the mouse."',
    '"Nobody remembers who, exactly. But one would know the sound of the key."',
  ],
  ask: ['Ask who is behind the door', 'Ask', 'There is a blanket.'],
  guest: {
    label: 'Be the one they were waiting for',
    go: 'Sit down on the cushion',
    note: 'Three hours. There is licking.',
    seen: 'The blanket has been put away. On the great cushion in the middle sits a stuffed one of you, with very good ears, and it does not look like you at all.',
    says: [
      '"You came! I tell everybody that you came. Would you like to sniff where you sat?"',
      '"We hardly know what to do with the evenings. We have been *sleeping*. It is wonderful."',
    ],
  },
  tell: {
    label: 'Tell them that there is no one at the door',
    go: 'Meow it',
    note: 'Three hours. Some cat must.',
    seen: 'The yarn is still up, because they like it. On the great cushion in the middle there are nine cats.',
    says: ['"I sat on it on Tuesday. It is not even warm!"', '"The mice were *for eating*, all that time. Think of it."'],
  },
});
const NAMES = {
  dye: 'One tin of paint, stepped in',
  hour: 'The hour of the first nap',
  apart: 'Two that hiss',
  deep: 'Fluffier inward',
  fresh: 'Licked this year',
};
const SAID = {
  dye: [
    '"One dip for a kitten, ten for a grandmother. You can read any cat\'s age off a paw."',
    '"There was only the one tin. We all walked through it. Then we walked everywhere else."',
  ],
  hour: [
    '"Somebody woke up from the first nap, and looked at the light. That is how the colours were decided."',
    '"My cousin naps in a colony founded at another hour. I cannot settle there."',
  ],
  apart: [
    '"They touched once, on a cushion. We do not talk about the cushion."',
    '"The white is there to keep the peace. It is the hardest of the three to keep licked."',
  ],
  deep: [
    '"We began in the middle, with a full tin on every paw. You can see how it went."',
    '"To find the middle, walk toward the dark boxes. To find your way out, follow the smell of not being here."',
  ],
  fresh: [
    '"The green one? That is new. Do not rub on it." There is a green stripe along all of them.',
    '"There is licking for so many boxes a year, and it goes round. Mine was yellow when I was a kitten."',
  ],
};
for (const p of palettes) {
  put(p.name, NAMES[p.id]);
  p.says.forEach((l, i) => put(l, SAID[p.id][i]));
}
const words = {
  letter: 'scratched note',
  painted: 'paw-printed',
  dance: 'wiggle',
  hiding: 'under the sofa',
  eel: 'sardine',
  ship: 'bathtub',
  lizard: 'gecko',
  stew: 'gravy',
  coiled: 'curled up',
};
export { putter };
export default { exact, lines, phrases, words };
