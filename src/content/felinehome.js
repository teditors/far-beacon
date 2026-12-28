/* Super Feline Mode's words for a home, and company on the road (commission 13). A home is a very good box: a radiator, a
   lid, a cushion, and somewhere high to put things so that they can be knocked off. Whoever comes along is a human, who
   is slow, and carries the treats, and must be watched.
   Written beside the texts they stand for (`pairs`, as in felineperils.js). */
import H from './home.js';
import K from './company.js';

const exact = {},
  lines = [];
const pairs = (text, cat) => {
  const parts = text.match(/\{\w+\}/g);
  if (!parts) return void (exact[text] = cat);
  let re = text.replace(/[.*+?^$()|[\]\\]/g, '\\$&'),
    line = cat;
  parts.forEach((p, i) => {
    re = re.replace(p, '(.+?)');
    line = line.replace(p, '$' + (i + 1));
  });
  lines.push([re, line]);
};
const h = H.home,
  k = K.company,
  step = (id) => h.steps.find((q) => q.id === id);

/* ---------- the box ---------- */
pairs(h.offer.label, 'Claim this spot');
pairs(h.offer.hint, 'sniff it first');
pairs(h.button.label, 'The Box');
pairs(h.button.done, 'it is perfect');
pairs('A home here?', 'A box, here?');
pairs('Sleep at home', 'Nap in the Box');
pairs('Build', 'Commence');
pairs('Bring', 'Drag it in');
pairs('Put up', 'Place precisely');
pairs('Take down', 'Bat it off');
pairs('The shelf', 'The high place');
pairs('That will do', 'Lose interest');
pairs('What you have brought back.', 'Gifts, all of them. You are very generous.');
pairs('An empty shelf, waiting for something from a long way off.', 'Nothing up there to knock down. This is an emergency.');
pairs('You have something that might stand on it.', 'You have something that might FALL off it.');
for (const [id, name, gives, done] of [
  [
    'hearth',
    'A radiator',
    'A radiator that is always on. You mend against it as you do in any cat bed, and set out toasted.',
    'You turn round three times and the radiator comes on. It purrs. So do you. This spot is yours now.',
  ],
  [
    'roof',
    'A lid and four sides',
    'It is a box. If it fits, you sits, and nothing can get at you. There is a high place for your gifts, and a nightlight on the sill for you to come back to.',
    'The lid goes on. You leave a nightlight on the sill, and go out to look at your box, and get back in to look at it from there.',
  ],
  [
    'bed',
    'A cushion',
    'You get up from it completely renewed, and the first caturday out is easier on the beans.',
    'You try it, briefly. When you open your eyes the sunbeam has moved to the other side of the box.',
  ],
]) {
  const q = step(id);
  pairs(q.name, name);
  pairs(q.name.toLowerCase() + ' next', name.toLowerCase() + ' is wanting');
  pairs(q.name.toLowerCase() + ': you can', name.toLowerCase() + ': you may');
  pairs(q.gives, gives);
  pairs(q.done, done);
}
const GOOD = {
  water: 'There is a bowl a few steps from the flap.',
  wood: 'Scratching posts, as far as the claw can reach.',
  walls: 'It is half a box already. It would only want a lid.',
  road: 'The catwalk runs close by. You would always find it again.',
  view: 'It is HIGH. You could sit here and disapprove of everything.',
  quiet: 'Nothing with a loud motor lives near here.',
  start: 'Every catwalk you know begins here.',
};
const BAD = {
  dry: 'There is no bowl near. You would have to carry your own, like an animal.',
  bare: 'Nothing to scratch for a long way round.',
  wild: 'There are paw prints about that you do not like the size of.',
  far: 'It is a long way from anybody with a tin opener.',
  wind: 'The draught comes straight at it. Your floof would never lie flat.',
};
for (const i in GOOD) pairs(h.sense.good[i], GOOD[i]);
for (const i in BAD) pairs(h.sense.bad[i], BAD[i]);
pairs(h.fresh.note, 'You napped in your own box: the caturday is easier for it.');
pairs(h.fresh.woke, 'You wake in your own box, and stay a moment, because it is yours.');
pairs(h.light.window, 'There is a nightlight in the nap-dark to the {dir}. It is your box. It is waiting up for you.');
pairs(h.light.hearth, 'There is a warm glow in the nap-dark to the {dir}. You left the radiator on. Good.');
pairs(h.light.theirs, 'There is a nightlight in the nap-dark to the {dir}, where no colony is. Some cat left it on.');
pairs(h.home, 'You are back in the Box.');
const AWAY = {
  cup: 'Nothing has moved. The cup is where you put it, near the edge. You fix that.',
  ash: 'The radiator is still ticking.',
  leaves: 'The draught has been in, and swept out all your best dust.',
  snow: 'Fluff has drifted against the flap, and no paw has been in it. You put one in it.',
  sand: 'There is litter on the doormat. A whole tray of it. Thoughtful.',
  moss: 'Something soft has started on the step. It will do for a cushion.',
  prints: 'Paw prints go once round the box and away again. You sniff each one. You are outraged.',
  nest: 'There is a BIRD under your lid. It lives here now. This is the greatest box in the world.',
  lamp: 'The nightlight should have gone out days ago. Some cat has been in and seen to it.',
  lamp2: 'The nightlight has been seen to again. There is a nose print on the glass.',
  shelf: 'The {thing} is still up on the high place. It looks at you. It knows.',
};
for (const q of h.away) {
  pairs(q.text, AWAY[q.id]);
  pairs(h.home + ' ' + q.text, 'You are back in the Box. ' + AWAY[q.id]);
}
pairs(h.note.text, 'There is a note under a pebble by the flap, and somebody has sat on it.');
pairs(
  h.heir.first,
  'Some cat lived here: {name}. The radiator is off, the nightlight is on, and the cushion still smells of naps. If it fits, it is yours.',
);
pairs(h.heir.told, '{name} kept a box to the {dir}. They said to leave the nightlight on.');
const NAMES = {
  cave: 'cupboard',
  ruin: 'old carton',
  spring: 'box by the bowl',
  well: 'box by the big bowl',
  shelter: 'tucked-in box',
  water: 'box by the bath',
};
Object.assign(NAMES, {
  forest: 'box in the scratching posts',
  hill: 'box on the cushions',
  mountain: 'box on the wardrobe',
  road: 'box by the catwalk',
  '': 'box in the open',
});
for (const i in NAMES) {
  const n = h.names[i];
  pairs(n, 'the ' + NAMES[i]);
  pairs(n.replace(/^t/, 'T'), 'The ' + NAMES[i]);
  pairs('You would call it ' + n + '.', 'You would call it the ' + NAMES[i] + '.');
}

/* ---------- a human, coming along ---------- */
pairs(k.ask.label, 'Stare until they come with you');
pairs(k.ask.go, 'Lead on, tail up');
pairs(k.ask.note, 'They {does}. They will not go down into the basement.');
pairs(k.ask.busy, '"You already have a human. I would only be in the way."');
pairs(k.ask.poor, '"Come back when you have the treats for it."');
pairs(k.ask.off, 'They put a few things in a bag. You sit on the bag. They come out after you anyway.');
const DOES = {
  way: 'know the catwalk in any draught, and the easy line up a cushion',
  stone: 'get into an old carton in half the time, and can tell which scratches mean something',
  beasts: 'know what is behind the sofa before it knows you are',
  water: 'can tell a good bowl from a bad one by looking at it',
};
const FIRST = {
  way: '"Left of the big pebble, then down. There is always a down."',
  stone: '"I have put up scratching posts all my life. It will be good to see some that were properly scratched."',
  beasts: '"Put your paws where I put mine. No. Where I put mine."',
  water: '"I have only ever watched the fishbowl. Well, then."',
};
const MIND = {
  way: '"I cannot see the birds in here. I do not like a place where I cannot see the birds."',
  stone: '"We could do this in a sunbeam. Everybody else does."',
  beasts: '"Too many cat flaps. Let us not be long."',
  water: '"Milk has the sense to go round these."',
};
const said = (t, c) => (pairs(t, c), pairs('{name}: ' + t, '{name}: ' + c));
for (const q of k.callings) {
  pairs(q.does, DOES[q.id]);
  pairs('They ' + q.does + '.', 'They ' + DOES[q.id] + '.');
  said(q.first, FIRST[q.id]);
  said(q.mind, MIND[q.id]);
}
const SAYS = {
  night: [
    '"Prowl-time. Stay where I can hear your bell."',
    '"I will take the first nap. You take the second. Then we will both nap."',
  ],
  storm: ['"Well. Somebody has turned the hoover on."', '"We could stand in this, or we could sit under something."'],
  thirst: ['"How much is left in the bowl? No, do not tell me."', '"We ought to find a bowl before we find anything else."'],
  hurt: ['"Hold still. Let me see that paw. Hold STILL."', '"You are limping on the wrong paw. That one too?"'],
  tired: ['"You are walking like my grandmother’s cat. Ten minutes. Loaf."'],
  land: [
    '"I have never been here. It smells like nobody has rubbed a cheek on it."',
    '"New curtains everywhere. Smell that? No, nor do I."',
  ],
  home: [
    '"So this is your box. It is smaller than you made it sound. I like it better."',
    '"You left the nightlight on. Good cat."',
  ],
};
for (const i in SAYS) k.says[i].forEach((t, n) => said(t, SAYS[i][n]));
said(k.says.hearth, '"You could nap here. I have seen cats nap in worse and boast of it."');
said(
  k.says.wish,
  '"So that is what it is like. I thought it would be louder." They look for a long time. You look at them looking. "One caturday more, for that."',
);
said(
  k.says.down,
  'They look at the basement stairs, and sit on a pebble. "I will be here. I will rattle the treats, so come up."',
);
said(k.says.up, '"There you are. I had begun to meow to the pebbles."');
said(k.says.soon, '"I ought to be getting back, tomorrow or so. Nobody will have opened the tins."');
pairs(
  k.says.bye,
  '{name} shares out the treats, evenly, and starts back for {town}. At the turn of the catwalk somebody looks round. Not you. You were washing.',
);
pairs(k.says.sent, '"As you like. Mind the cushions." {name} goes back to {town}.');
pairs(k.says.told, '{name} walked back alone to {town}, and told the cats.');
pairs(k.says.sweet, '{name} crouches at the bowl, and nods. "This is good."');
pairs(k.says.foul, '{name} looks at the bowl, and at you. "Not this. Somebody has been washing in it."');
pairs(k.says.signs, '{name} runs a thumb along the scratches: "My mother’s cats left marks like these."');
pairs(k.talk.label, 'Meow at {name}');
pairs(k.talk.place, 'Meow about this spot');
pairs(k.talk.news, 'Sit on them until they tell a story');
pairs(k.talk.stay, 'Slow blink: stay');
pairs(k.talk.stayNote, '{days} caturdays more');
pairs(k.talk.part, 'Look the other way');
pairs(k.talk.partNote, 'They go back to {town}.');
pairs(k.talk.stays, '"{days} more, then. My lap was free."');
pairs(k.talk.left[0], 'They will come as far as tomorrow.');
exact[k.talk.left[0]] = 'They will come as far as the next breakfast.';
const phrases = {
  'this is home now': 'this spot is yours now',
  'other countries': 'other rooms',
  'other country': 'other room',
};
const words = { roof: 'lid' };
export default { exact, lines, phrases, words };
