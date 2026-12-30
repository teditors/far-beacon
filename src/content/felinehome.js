/* Super Feline Mode's words for a home, and company on the road (commission 13). A home is a very good box: a radiator, a
   lid, a cushion, and somewhere high to put things so that they can be knocked off. Whoever comes along is a human, who
   is slow, and carries the treats, and must be watched.
   Written beside the texts they stand for (`pairs`, as in felineperils.js). */
import H from './home.js';
import K from './company.js';
import M from './mule.js';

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
  u = M.mule,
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
  old: 'There are square pebbles under the fluff. Some cat had a box here before you.',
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
  store: 'Something has been at the treat cupboard. It has not learned about the hook. You could teach it.',
  row: 'Something has eaten one row of the catnip. It cannot have got far. It will be asleep.',
  bucket: 'There is one leaf in the bowl. You fish it out. You put it back. You fish it out.',
  flag: 'The draught has been up the cat tree, and has tied a knot in the dangly thing. Good.',
  candle: 'Somebody has left a small flower in the tiny temple. You eat it.',
  quiet: 'The radiator is off and the box has gone quiet. Every hair is where you left it.',
  slept: 'Some cat has napped here, and tidied, and left more scratching posts than it scratched.',
  owl: 'There is an OWL under the lid now. It moves over a little. You both pretend not to have noticed.',
  green: 'Something green and dangly has come in at the window, and got as far as the table. You bat it. It is yours.',
  hay: 'There is a hollow in the kennel blanket, still warm, the size of nothing you know.',
  shelf: 'The {thing} is still up on the high place. It looks at you. It knows.',
};
for (const q of h.away) {
  pairs(q.text, AWAY[q.id]);
  pairs(
    (q.old ? h.move.shut : h.home) + ' ' + q.text,
    (q.old ? 'You let yourself in at the flap. ' : 'You are back in the Box. ') + AWAY[q.id],
  );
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

/* ---------- the box grows ---------- */
for (const [id, name, gives, done] of [
  [
    'store',
    'A treat cupboard',
    'Drop everything you have dragged in, all at once, set out light on the beans, and build from what is in it.',
    'You put one thing in it, and shut the door, and scratch at the door until it opens. It is a good cupboard.',
  ],
  [
    'well',
    'A bowl that fills itself',
    'Fresh kibble-water at your own flap, before you go and when you come back. You will drink from the puddle beside it.',
    'A long way down, something goes plip. You put a whole arm in. Plip.',
  ],
  [
    'garden',
    'A catnip patch',
    'It grows while you are away, and not while you sit on it: catnip, and a lunchbox for the catwalk.',
    'Four rows, nearly straight. You lie down on the second one, to help.',
  ],
  [
    'bench',
    'A tinkering table',
    'On it you can make what no cat makes on the catwalk: a saddlebag, a very long string, a peering tube, a quilted vest.',
    'It is flat, and warm, and has small things on it that roll. You see to the small things.',
  ],
  [
    'tower',
    'A cat tree',
    'Each time you come back to the Box it shows you one place you have never sat. Its nightlight is seen from much further off.',
    'It wobbles when you climb it, and then it holds. You are now taller than everybody. This is correct.',
  ],
  [
    'shrine',
    'A tiny temple',
    'The first nap back from a prowl mends any ouch or sniffle you brought with you.',
    'You set it where the first sunbeam lands. The old cats knew what it was. You rub your cheek on it, to be safe.',
  ],
]) {
  const q = h.more.find((k) => k.id === id);
  pairs(q.name, name);
  pairs(q.name.toLowerCase() + ': you can', name.toLowerCase() + ': you may');
  pairs(q.gives, gives);
  pairs(q.done, done);
}
pairs('Dig', 'Dig dig dig');
pairs('Plant', 'Tread it in');
pairs('Raise', 'Up, up');
pairs('Climb', 'Scramble up');
pairs('Stay', 'Loaf');
pairs('Pack', 'Drag it out');
pairs('Put by', 'Drop it');
pairs(h.button.more, 'it wants more on it');
pairs(h.add.label, 'Improve the Box');
pairs(h.add.note, '{n} more things would make it more of a box.');
pairs(h.add.one, 'One thing more would make it the best of all boxes.');
pairs(h.also.label, 'Look at another, then the first again');
const FINDS = {
  cellar:
    'Digging, because it was there, you go straight through. There is a cupboard under the Box, dry, with nine steps to run up and down. It is yours.',
  cistern: 'Under the fluff is a round lid, and under the lid is a bowl. It goes down and down. Some cat was very thirsty once.',
  signs: 'The pebble you had chosen for the doormat has been scratched on its other side. In an old, careful paw.',
  bones:
    'Some cat is asleep under here, for good, with a cup between the paws. You put the fluff back, and box a little to the left.',
};
for (const f of h.under.finds) pairs(f.text, FINDS[f.id]);
pairs(h.well.label, 'Fill the pouch');
pairs(h.well.hint, '15 min, at your own bowl');
pairs(h.well.text, 'You fill up at your own bowl, and drink from the puddle.');
pairs(h.store.label, 'The treat cupboard');
pairs(h.store.none, 'It is empty. You look again. It is still empty. You look at whoever is nearest.');
pairs(h.store.has, 'In the cupboard: {what}.');
pairs(h.store.put.label, 'Drop all you have dragged in');
pairs(h.store.put.done, 'You drop {what}, and pat it.');
pairs(h.store.take.label, 'Drag it all along');
pairs(h.store.take.done, 'You drag off {what}.');
pairs(h.garden.ripe, 'The catnip has managed without you: {what}.');
pairs(h.garden.full, 'The catnip is ready, and your mouth is full.');
pairs('a basket for the road', 'a lunchbox for the catwalk');
pairs('two baskets for the road', 'two lunchboxes for the catwalk');
exact[h.base.name] = 'Lunchbox';
pairs(h.tower.label, 'Climb the cat tree');
pairs(h.tower.note, 'You have not sat up there since you came back.');
pairs(h.tower.sees, 'From the top, to the {dir}, {far}: {what}. You have never sat on it. You stare until it is on your catmap.');
pairs(h.tower.none, 'You can see everything from here, and you have sat on all of it. It may be time for another box.');
pairs(h.tower.storm, 'You climb up, and it is hoovering up there too. You come down backwards.');
const SEES = {
  ruin: 'an old carton with no lid',
  cave: 'the back of a very large cupboard',
  spring: 'something wet in a bowl',
  shrine: 'a small lid on legs',
  beacon: 'a big warm light, high up',
  hamlet: 'a few warm chimneys to sit on',
  town: 'a great many warm chimneys to sit on',
  vault: 'a door, shut, which is an outrage',
  cache: 'a heap of pebbles, with something under it',
};
for (const k in SEES) pairs(h.tower.what[k], SEES[k]);
h.tower.far.forEach((t, i) => pairs(t, ['a short trot off', 'a nap or two off', 'a whole caturday off, or more'][i]));
pairs(h.shrine.mend, 'You wake, and the ouch is gone. The old thing in the tiny temple looks smug. It always does.');
pairs(h.move.offer.label, 'Claim this spot instead');
pairs(h.move.moved, 'The nightlight at {name} is off now. It will still smell of you.');
pairs(h.move.pack.label, 'Change boxes');
pairs(h.move.pack.note, '{what} would come along, by the scruff. The rest stays, and will be here to be sniffed.');
pairs(h.move.pack.done, 'You drag out what will come: {what}. Then you go round once more and rub your cheek on every corner.');
pairs(h.move.back.label, 'Sit in this box again');
pairs(h.move.back.note, 'The nightlight goes back on this sill.');
pairs(h.move.back.done, 'You turn round three times, and the radiator comes on, and the nightlight. If it fits. It still fits.');
pairs(h.move.old, 'This is not your box now. The nightlight is at {name}.');
pairs(h.move.shut, 'You let yourself in at the flap.');
pairs('A place you lived in', 'A box you used to sit in');
pairs(h.wall, 'By the window you have scratched the scratches you know, {n} of them. The wall was asking for it.');
pairs(h.grave.here, 'There is a pebble by the box: {name}. {words}');
pairs(h.grave.went, 'The diary on the table has been sat on, open: "Caturday {day}. {goal}. I left the nightlight on."');
pairs(h.grave.words.thirst, 'They went out to see about the bowl.');
pairs(h.grave.words.cold, 'They went out in the fluff.');
pairs(h.grave.words[''], 'They went further than any cat had sat.');
pairs(h.grave.stones, 'Under the pebbles by the box: {names}.');
pairs(h.heir.bare, 'Some cat meant to nap here: {name}. This is as far as the box got. If it fits, it is yours.');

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
  mend: 'can hear a sniffle coming a caturday off, and know what to put on an ouch',
  song: 'purr on the bad nights, and always have a nightlight',
};
const FIRST = {
  way: '"Left of the big pebble, then down. There is always a down."',
  stone: '"I have put up scratching posts all my life. It will be good to see some that were properly scratched."',
  beasts: '"Put your paws where I put mine. No. Where I put mine."',
  water: '"I have only ever watched the fishbowl. Well, then."',
  mend: '"Let me see your paws. Hm. And you nap in that collar? Well, we shall see what can be done."',
  song: '"I have brought forty nightlights and one long purr. We shall run out of the nightlights first."',
};
const MIND = {
  way: '"I cannot see the birds in here. I do not like a place where I cannot see the birds."',
  stone: '"We could do this in a sunbeam. Everybody else does."',
  beasts: '"Too many cat flaps. Let us not be long."',
  water: '"Milk has the sense to go round these."',
  mend: '"Night air. I have washed the blankets of cats who liked night air."',
  song: '"I have no breath for purring up here. Nor for this."',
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
/* ---------- what the human makes of you ---------- */
pairs(k.thinks.warned, '"One more like that," says {name}, "and I am going home, and taking the tins."');
pairs(
  k.thinks.left,
  '{name} has stopped walking. "No. Bad cat." You watch until the catwalk bends. You were not sorry. You were washing.',
);
const DEEDS = {
  kill: '"That is dealt with, then." {name} does not look at what you have brought them.',
  game: '{name} looks at it lying there. "It was only sitting on the lawn. Oh, cat."',
  spared: '"That was well done," says {name}. "Nobody will believe me."',
  saved: '{name} says nothing for a mile, and then: "I shall tell them at home what a good cat you are."',
  left: '"We could have gone," says {name}. That is all. It is said several times that caturday, by not opening a tin.',
  theft: '{name} has seen what you knocked into your saddlebag, and whose it was, and looks at the catwalk.',
  dry: '"The bowl is empty? All of it?" {name} shakes the pouch beside one ear, to be sure.',
};
for (const i in DEEDS) pairs(k.thinks.deeds[i].text, DEEDS[i]);
const MINE = {
  way: { game: '"It was only eating the houseplant." {name} walks behind you for an hour after that.' },
  stone: {
    theft: '"I have worked in that house. I know what was on that shelf, and now I know what is not."',
    signs: '"So that is what it says. My grandmother’s cat used to rub her cheek on that one."',
  },
  beasts: {
    kill: '"Clean. Eat it, or it was for nothing."',
    game: '"One is supper. Two would be a habit. You have the habit."',
    spared: '"You let it go. On purpose? Good cat."',
  },
  water: { dry: '"You walk away from a bowl as if there would always be another bowl."' },
  mend: { left: '"I would have gone. You might have asked me. You only stared."' },
};
for (const q of k.callings) for (const i in q.thinks || {}) pairs(q.thinks[i].text, MINE[q.id][i]);
pairs(k.hurt.took, '{name} is between you and it, and takes the worst of the claws.');
pairs(
  k.hurt.after,
  '{name} sits down, a little too carefully. "It is only a scratch." It wants a plaster. They would not stand another like it.',
);
pairs(k.hurt.see.label, 'Lick it better');
pairs(k.hurt.see.herb, '1 catnip, 20 min');
pairs(k.hurt.see.none, '4 h, by a radiator');
pairs(k.hurt.seen, '"It is only a scratch." You know about scratches. You sit on it until it is better.');
pairs(k.hurt.well, '{name} has thrown the plaster away. You fetch it back. "There. That is that."');
pairs(k.hurt.worse.text, '{name} has stopped saying that it is only a scratch.');
pairs(
  k.hurt.goes.text,
  'In the morning {name} cannot go on with you. "It is not far, the other way. I will be slow, but I will be there. Be good."',
);
pairs(k.hurt.note, 'They are scratched, and would not stand another.');
pairs(k.hurt.bound, 'They are scratched, and mending.');
pairs(
  k.hurt.dies,
  '{name} lies down, and does not get up. You sit with them, and are warm, for as long as it takes. Then you bring pebbles, one at a time.',
);
pairs(
  k.hurt.yours,
  '"Your ear," says {name}. "Sit. When did you last look at yourself?" You are put in a towel. It is an outrage. You feel better before prowl-time.',
);
pairs(k.astray.gone, '"{name}?" There is nobody there. You meow until your voice goes, and then you sit and listen.');
pairs(
  k.astray.note,
  'You have lost your human. A radiator would show them the way; they will be going about rattling the treats.',
);
pairs(
  k.astray.fire,
  'Somebody comes in out of the nap-dark, and holds both hands to the radiator. It is {name}. "I saw it from the cushions. I thought: that will be my cat."',
);
pairs(k.astray.back, 'Somebody is sitting on a pebble ahead of you, rattling the treats. It is {name}. "You took your time."');
pairs(
  k.owes.text,
  'Before you go, one of them comes after you: {name}, {role} from {town}, who was helping. "You did not have to. I have a few caturdays. I do not like to owe a cat."',
);
pairs(k.owes.label, 'Let {name} come with you');
exact[k.owes.hint] = 'they owe you some treats';
pairs(k.owes.title, '{name} would come with you, carrying the treats');
pairs(k.owes.no.label, 'Look the other way');
exact[k.owes.no.go] = 'Blink';
pairs(k.owes.no.done, '{name} thinks about that. "Then I will owe it to some other cat," they say, and go home to {town}.');
const LIVE = k.lives;
pairs(LIVE.ask.label, 'Stare until they move in');
exact[LIVE.ask.go] = 'Stare';
pairs(LIVE.ask.no, '"Here? In a box? Ask me when I know you better."');
pairs(
  LIVE.yes,
  '{name} looks at the lid for a while, and at the bowl, and at the cushion. "There would be room for one more," they say, as if it had been their idea.',
);
pairs(LIVE.moves, '{name} has come over with a bundle and a tin opener. You supervise the tin opener.');
pairs(LIVE.page, 'Your humans');
pairs(LIVE.title, 'In the Box');
pairs(LIVE.along.label, 'Lead {name} out by the shoelace');
exact[LIVE.along.go] = 'Lead on';
pairs(LIVE.along.yes, '{name} has the bag packed already. You had been sitting in it.');
pairs(LIVE.back, 'You are back in the Box, and so is {name}.');
pairs(LIVE.heir, '{name} is at the flap before you are. "You will be the next one. Come in, it is open. It was always open."');
const THERE = {
  way: 'Keeps other animals. You have forgiven it.',
  stone: 'Cannot see a scratch in the wall without mending it. You make more.',
  beasts: 'Goes out before light, and comes back smelling of things you want to know about.',
  water: 'Knows where all the bowls are, and will tell you about some of them.',
  mend: 'Has moved everything on the high place that you had just got to the edge.',
  song: 'Never lets the nightlight go out.',
};
for (const i in THERE) {
  exact[LIVE.does[i]] = THERE[i];
  lines.push([
    '^(.+?), (.+?), since day (\\d+)\\. ' + LIVE.does[i].replace(/\./g, '\\.') + '$',
    '$1, $2, since caturday $3. ' + THERE[i],
  ]);
}
pairs(LIVE.since, '{name}, {role}, since caturday {day}. {does}');
pairs(
  LIVE.by.way.text,
  'There is a CHEESE on the table, wrapped in a cloth. {name} says that it is for the catwalk. You are already in the cloth.',
);
pairs(LIVE.by.stone.text, '{name} has been improving the Box while you were out: {what}. "It wanted doing."');
pairs(LIVE.by.stone.none, '{name} has filled in every scratch you ever made, and has begun on the ones you have not.');
pairs(LIVE.by.beasts.text, '{name} has {n} good blankets put by for you. You sit on all of them.');
pairs(LIVE.by.water.text, '{name} has found a bowl you do not know of, to the {dir}, and puts it on your catmap.');
pairs(LIVE.by.water.none, '{name} says that you know all the bowls there are near here, and seems to hold it against you.');
pairs(
  LIVE.by.mend.text,
  '{name} has hung dangly things from every beam, and gives you a small pot. "That is for when you do something stupid."',
);
pairs(LIVE.by.song.text, 'You heard {name} before you saw the Box. The nightlight has not been out once.');
pairs(k.lost.stone, 'There are pebbles here that you piled yourself. {name}, of {town}.');
pairs(
  k.lost.kept,
  'Some cat from {town} has been here since, and has done for {name} what cats do at home. A few of your own pebbles are still under it, and a biscuit.',
);
pairs(k.lost.tell.label, 'Sit with them about {name}');
exact[k.lost.tell.go] = 'Sit';
exact[k.lost.tell.note] = 'they have left the tin out for them';
pairs(
  k.lost.told,
  '"I knew it when I saw you come in alone." Then nobody says anything. You stay in the lap a long time. "Thank you for coming yourself. Some cats would not have."',
);
pairs(k.lost.note, '{name} of {town} did not come back, on caturday {day}, from the catwalk with you.');
pairs(k.lost.untold, ' No human at home knows it yet.');
pairs(k.says.beast, '"{what}, to the {dir}. {doing}"');
pairs(
  k.says.song[0],
  '{name} hums something with too many verses, and somewhere in the ninth you nap. You wake warmer than you lay down.',
);
pairs(k.says.song[1], 'It is a bad night, and {name} has a hum for it, and a lap. It helps.');

/* ---------- the obliging dog, and what it pulls ---------- */
pairs(u.met, 'They say that its name is {name}, and that it knows. It is a dog. You will be civil.');
const MOOD = {
  steady: ['{name} walks with its nose low, thinking of nothing at all. It is a dog.'],
  glad: [
    '{name} is in a good temper. It is a dog. It is always in a good temper.',
    '{name} trots a few steps after its own tail, and looks round to see who did that.',
  ],
  set: [
    '{name} has found a smell in the middle of the catwalk, and considers it. You wait. There is nothing else to be done.',
    '{name} has decided that this is far enough, and then, after some time, that it is not.',
  ],
  proud: ['{name} will not look at you today. You go over what you may have hissed.'],
  hungry: ['{name} has eaten something that was in your bowl. It may have been the bowl.'],
};
for (const q of u.moods) q.says.forEach((t, i) => pairs(t, MOOD[q.id][i]));
pairs(u.dry.asked, '{name} has put its nose against the pouch, and leaves it there. It is a wet nose.');
pairs(u.dry.sulky, '{name} will go no faster than this until somebody fills its bowl.');
pairs(u.dry.button.label, 'Let {name} drink');
exact[u.dry.button.hint] = '1.5 of your bowl';
pairs(u.dry.said, '{name} drinks out of YOUR bowl, all of it, and breathes on you.');
pairs(u.dry.drinks, '{name} drinks for a long time, noisily, and gets it on the carpet.');
pairs(u.feels.ground, '{name} has stopped, and will not put a paw to the {dir}. There is something wrong with the carpet there.');
pairs(u.feels.about, '{name} has both ears to the {dir}, and has stopped wagging.');
pairs(u.down, '{name} looks at the basement stairs, and at you, and lies down on the doormat.');
pairs(u.up, '{name} is where you left it, and wags all over. You pretend not to have noticed.');
pairs(u.storm, '{name} turns its back to the hoover and lets it get on with it.');
pairs(u.note, '{name} walks behind you and carries 10 for you. It is glad to.');
pairs(u.thirsty, ' Its bowl has been empty for a good while.');
pairs(u.rested.note, ' It has slept in its own basket, and steps out like a puppy.');
const RIDES = {
  cart: [
    'Toy Wagon',
    'Carry 14 more. Good on catwalks and on the flat, slow anywhere else. It wants a dog.',
    'The wagon comes along behind, and squeaks. You attack the squeak.',
  ],
  sledge: [
    'Tea Tray',
    'Carry 9 more, and quicker over flat fluff. Where there is no fluff it is a tray.',
    'The tray runs over the fluff with a sound like a long purr.',
  ],
  sailcart: [
    'Skateboard with a Blanket',
    'Wheels, and a blanket to catch the draught. Carry 6 more, and fly over open flat floor in the light. Everywhere else you pull it, and the dog watches.',
    'The draught takes hold of the blanket, and the floor begins to go by. {mule}',
  ],
};
for (const q of u.rides) {
  const [name, text, does] = RIDES[q.id];
  exact[q.name] = name;
  exact[q.text] = text;
  pairs(q.does, does);
  if (q.mule2) pairs(q.mule2, '{name} runs behind, barking.');
}
pairs(u.one, 'You have one thing on wheels already, and only so many paws.');
pairs(u.noMule, 'You put your paw to it, and it does not move. It wants a dog.');
pairs(
  u.stable.pet,
  '{what} goes in at the kennel door as if it had been built for it, turns round twice, and lies down. It seems to live here now. You were not asked.',
);
pairs(u.stable.petHome, '{what} comes out of the kennel to see who it is. It is you, and that will do.');
pairs(u.stable.hears, '{what} has come out with you this morning. It stops, and looks {dir}: {n}.');
pairs(u.stable.note, 'In the kennel: {names}.');
{
  const q = h.more.find((x) => x.id === 'stable');
  pairs(q.name, 'A kennel');
  pairs(q.name.toLowerCase() + ': you can', 'a kennel: you may');
  pairs(q.gives, 'An animal that has slept in it trots faster for a caturday; and one that follows you may move in.');
  pairs(q.done, 'You hang the flap, and it is looked at, and sniffed, and leaned on until it creaks. It is accepted.');
}
const phrases = {
  'this is home now': 'this spot is yours now',
  'other countries': 'other rooms',
  'other country': 'other room',
};
const words = { roof: 'lid', stable: 'kennel' };
export default { exact, lines, phrases, words };
