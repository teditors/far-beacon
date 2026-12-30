/* How they live, in Super Feline Mode (the originals: customs.js): cats eat, sing, hold feasts and bury their dead in their own way. Merged into feline.js.
   Each: food [name, text] ×3; song [label, go, note, text]; feasts ×2: [name, road, dawn, eve, contest label, go, note, win, lose, walk label, go, note, text]; dead [line, stand, seen]. */
import customs from './customs.js';
import { putter } from './felineconditions.js';

const X = customs.customs,
  exact = {},
  lines = [],
  phrases = {},
  put = putter(exact, lines),
  // names stand in the middle of other lines too
  name = (from, to) => (
    put(from, to), put(from[0].toUpperCase() + from.slice(1), to[0].toUpperCase() + to.slice(1)), (phrases[from] = to)
  );
const live = (id, o) => {
  const q = X.of[id];
  q.food.forEach((f, i) => (name(f.name, o.food[i][0]), put(f.text, o.food[i][1])));
  ['label', 'go', 'note', 'text'].forEach((k, i) => put(q.song[k], o.song[i]));
  q.feasts.forEach((f, i) => {
    const e = o.feasts[i];
    name(f.name, e[0]);
    [f.road, f.dawn, f.eve, f.contest.label, f.contest.go, f.contest.note, f.contest.win, f.contest.lose, f.walk.label, f.walk.go, f.walk.note, f.walk.text].forEach((t, k) => put(t, e[k + 1])); // prettier-ignore
  });
  ['line', 'stand', 'seen'].forEach((k, i) => put(q.dead[k], o.dead[i]));
  put(q.played, o.played);
};
put(X.road[0], '{when} there is {feast} in {town}. Bring a tail.');
put(X.road[1], 'If you do not stop to wash you could be in {town} for {feast}. It is {when}.');
put(X.table.label, 'Say yes to second dinner');
put(X.table.go, 'Sit by the bowl');
put(X.table.note, 'Half an hour, in a heap and in the warm.');
put(X.table.feast.label, 'Sit down at the long bowl');
put(X.table.feast.go, 'Nom');
put(X.table.feast.note, 'Half an hour. There is always room for one more nose.');
put(X.grave.label, 'Sit here a while');
put(X.grave.go, 'Sit');
put(X.grave.note, 'Ten minutes, tail round the paws.');
put(X.mourn.label, 'Sit with them');
put(X.mourn.go, 'Sit');
put(X.mourn.note, 'Half an hour. They have moved up.');
live('burghers', {
  played: 'the box that purrs',
  food: [
    [
      'fish pie',
      'It is fish pie, cut into exactly as many bits as there are cats, and {name} counts again, and sits on one, and gives you another.',
    ],
    [
      'a pile of treats',
      'There are treats, in a pile, with the edges lined up. {name} waits until you have begun, and then pushes the pile off the table, evenly, on all sides.',
    ],
    ['tuna soup', 'It is tuna soup. {name} stands a paw in it, looks at the paw, and nods. It is ready.'],
  ],
  song: [
    'Listen to the box that purrs',
    'Prick up your ears',
    'A quarter of an hour, ears forward.',
    'It is turned by paw, at the right speed, by a cat who has been asked for years to go a little faster. Two rows form, and blink slowly. You are shown where to sit.',
  ],
  feasts: [
    ['the Day of the Clean Whisker', 'They have been washing in {town} all week. {when} it is judged.', 'It is the Day of the Clean Whisker. Every cat in {town} is wet and very white, and there are ribbons, and nobody is batting them.', 'They have hung lanterns in a line, too high to reach. Several cats are looking at them.', 'Wash before the judges', 'Wash', 'An hour, one leg in the air. The judges have a glass.', 'The judges lie down flat to look along your tail. There is a long whisper. Then they give you the ribbon, and an old cat washes your ear, very hard, twice.', 'The judges find a hair. It is *all* hair, one of them points out. They are so sorry about it that you wash them.', 'Walk behind the Feather Duster', 'Stroll', 'Half an hour, tails up.', 'The Feather Duster goes first, as tall as a cat flap is wide, and after it the whole colony, in order, all of them staring at the end of it. Nobody pounces. It is a matter of upbringing.'], // prettier-ignore
    ['the Climbing of the Curtains', 'In {town} every cat goes up every curtain, {when}, all on one day. Cats bring cushions to watch.', 'It is the day of the Climbing of the Curtains. From every window in {town} hangs a curtain, and at the bottom of every curtain sits a cat, wiggling.', 'The last curtain is down. Lanterns go up on the strings instead, and one small mouse, who enjoys it.', 'Take a curtain in the climbing', 'Climb', 'An hour. It is velvet.', 'Paw over paw, and never a thread. You go in at the top like a letter. You knock one thing off up there, slowly, looking at them, and the alley goes mad, quietly.', 'You go up beautifully, and then you go round. When you have stopped going round you are in some other cat\'s window. They have always wanted a visitor, they say.', 'Walk behind the Box', 'Stroll', 'Half an hour, tails up.', 'The Box goes round on eight shoulders, with its lid shut. What is in it? "Nothing," {name} purrs. "It is a *box*." And every cat looks at it with shining eyes.'], // prettier-ignore
  ],
  dead: ['The pebble has been washed this morning. At home, some cat told you once, the cushion stays by the stove for a year, and nobody sits on it, and that is the hardest thing that a cat can do.', 'You sit on the small swept path before {who}. After a while a cat comes, blinks at you, and washes the pebble. There is no dust on it. They do it slowly.', 'They are burying a cat. The whole alley has come, in order, and at the front two cats carry an empty cushion.'], // prettier-ignore
});
live('daykeepers', {
  played: 'the thumping logs',
  food: [
    [
      'warm biscuits, well kneaded',
      'There are biscuits, hot from the sunny stone, and {name} has made them, by treading, for hours. You tread one too. They bring you water, and you look at it.',
    ],
    [
      'fish in a leaf',
      'It comes in leaves, tied with string. There is the leaf, and there is the string. Every cat watches you unwrap yours, and then there is a fight about the string.',
    ],
    [
      'warm cream, poured from high up',
      'It is cream, and {name} pours it from one jug to another, from as high as a paw goes. Eleven heads go up and down with it. You both have a moustache.',
    ],
  ],
  song: [
    'Sit down by the thumping logs',
    'Prick up your ears',
    'A quarter of an hour, ears forward.',
    'Two logs, two thumps, and thirteen naps before it comes round. You drop off at nine. {name} holds up claws for you, and then forgets to, and is wiggling.',
  ],
  feasts: [
    ['the One Sunbeam', 'In {town} they will draw every curtain there is, {when}, and then open one. You will want to be lying in the one.', 'It is the day of the One Sunbeam. Every window in {town} is dark and swept, and all the fur is brushed.', 'One sunbeam on the top of the stairs, and a silence. Then it comes down from step to step, and every cat has a bit of it.', 'Run up the stairs with a full saucer', 'Run', 'An hour, with the washing. It is a steep stair.', 'You arrive at the top with the saucer, and with what was in it, and drink it. The noise comes up the stairs after you like a warm wind. You are given a feather for it. It is not a large one. You may *keep* it.', 'You arrive at the top with the saucer. There is a trail all the way up, and cats all along it. "Good for the stairs," {name} purrs. "And for us."', 'Walk with the Sun', 'Stroll', 'Half an hour, treading where they tread.', 'The Sun is carried round and lain in, and at the corner it is given to the next cat, who bows, and takes the warm bit. You have a corner of it for eleven steps. You are asleep by the ninth.'], // prettier-ignore
    ['the Day of the Big Yarn', '{when}, in {town}, the Big Yarn goes up. It must not touch the ground until the evening. My paws have not been the same.', 'It is the Day of the Big Yarn. It went up over {town} when the sun did, and there is wool everywhere, and cats running backwards.', 'It came down with the sun, into about forty paws. There is wool round everything, and lamps along the stairs.', 'Take a sunny corner of the square', 'Pounce', 'An hour, looking up, tail twitching.', 'It comes at you out of the sun, and you do nothing at all but sit there, and it goes off your nose, and up, and up. There is a long, soft *mrrr*. You try to look as if you had meant it.', 'It comes down on you like a wet pillow, and four cats arrive from four sides to save it, and do. {name} picks a thread out of your ear. "It never touched the *ground*," {name} purrs. "That was only you."', 'Walk with the Sun', 'Stroll', 'Half an hour, treading where they tread.', 'Last year\'s yarn goes first, on a cushion, quite brown, with a bow on. It is told that the new one is doing very well. You are asked to say something to it. You bat it. It is the right thing to say.'], // prettier-ignore
  ],
  dead: ['Five small steps, freshly brushed, and on the top one a patch that has the sun at noon. When their day comes round there will be a saucer here, and company.', 'You sit on the lowest step of {who}. That is what it is for. Some cat has left a biscuit on the top one, and a mouse is seeing to it.', 'They are burying a cat. Every one of them has brought a pebble of the stair, and they are building it now, from the bottom, purring very low.'], // prettier-ignore
});
live('afronauts', {
  played: 'the walked-on keys',
  food: [
    [
      'red fish from the one dish',
      'It is red fish, and it comes from the one dish, and the dish has a name. {name} gives you the crispy bit from the bottom. You are being watched. Your eyes go shut, and every cat purrs, "*There* it is."',
    ],
    [
      'moon treats',
      'Treats, round, and shiny. A full moon, {name} purrs, and holds one up, and eats it down to a half, and to a quarter, and to a clear night.',
    ],
    [
      'chicken in gravy',
      'It is chicken in gravy, and it has been on since the morning, on low, with a cat purring to it. "You cannot rush a gravy," {name} purrs, and fills your bowl again without a meow.',
    ],
  ],
  song: [
    'Sit in with the cats',
    'Prick up your ears',
    'A quarter of an hour, ears forward.',
    'Some cat puts a bell on your collar. You are careful with it. "Leave some out," {name} purrs. You leave some out. "More." You leave nearly all of it out, and the whole fence turns round and grins at you.',
  ],
  feasts: [
    ['Landing on Your Feet Day', '{when} is Landing on Your Feet Day in {town}. Bring paws. Bring *all four*.', 'It is Landing on Your Feet Day. All over {town} some cat is polishing a claw, and a voice is counting, one, two, and stopping there.', 'The count comes down from nine. On the last life the whole square lights up, low and golden, and stays up.', 'Take your turn along the fence', 'Slink', 'An hour, with the washing. It is a long fence.', 'You do not do much. You walk, and at the end you turn your head, a little late, and look away. There is a silence of exactly one purr, and then they *yowl*. A cat in silver takes off a collar, and puts it on you, and takes it back, and pays you.', 'Halfway along you think about your tail. One should never think about one\'s tail. But you come down from it with a kind of a hop, and on your feet, and by the evening every kitten is doing the hop.', 'Walk behind the Laundry Basket', 'Stroll', 'Half an hour, on the one, tails up.', 'The Laundry Basket goes round on shoulders, shining, and at every corner it lands, and all the cats get out, and look about them as if for the first time. "What a nice place," they purr. "Shall we nap?" And every cat yowls it.'], // prettier-ignore
    ['the Festival of the Low Purr', 'You will feel it before you hear it. In the paws. {when}, in {town}: the Low Purr.', 'It is the Festival of the Low Purr. In {town} the saucers are walking along the shelves by themselves, and falling off, and every cat approves.', 'The lamps come up slowly, purple first. Somewhere under the sofa something goes *mrrr*.', 'Hold the lowest purr', 'Purr', 'An hour, with the listening, ears forward.', 'You go down for it, and it is there. A window purrs along, and then a flap, and then {name}, with all four paws on the ground, nods, and nods, and nods.', 'You go down for it, and it is not there today. What comes is more of a squeak. "That is a *high* purr," {name} says warmly. "Some cat has to have one."', 'Walk behind the Laundry Basket', 'Stroll', 'Half an hour, on the one, tails up.', 'They carry the great hatbox round lying down, with a cat asleep on it, which is an honour, and is drawn by lot. Every cat walks as softly as a cat can. It sleeps through all of it, smiling.'], // prettier-ignore
  ],
  dead: ['A tall bright saucer, licked until it shone. They went on a last ride, in the good box, with the fence in front, and the long way round.', 'You lay a paw on the saucer of {who}. It is warm, and very faintly it purrs: one purr, low, and in tune with the colony.', 'They are burying a cat. The band goes in front, slow, on the one, and no paw makes a sound. On the way back they will play it fast.'], // prettier-ignore
});
live('domes', {
  played: 'the licked bowls',
  food: [
    [
      'eleven sorts of catnip',
      'There are eleven sorts of catnip, and {name} introduces you to them by name. By the fourth you are on your back. You eat very politely, from there.',
    ],
    [
      'one warm sardine each',
      'There is one sardine each, still warm from the glass. No cat makes a sound until it is gone. "That was the west side of the tin," {name} purrs then. "You can taste the evening in it."',
    ],
    [
      'clear water with a leaf in it',
      'It is water so clear that you put your nose in it by accident. There is a leaf in it, and you bat the leaf. {name} purrs that this water has been in the colony for sixty years, and has been every cat.',
    ],
  ],
  song: [
    'Listen to the licked bowls',
    'Prick up your ears',
    'A quarter of an hour, ears forward.',
    '{name} wets a paw, and draws it round the rim of a bowl, and after a time there is a purr, and one could not say when it began. The catnip is leaning in. So are you.',
  ],
  feasts: [
    ['the Opening of the Windows', 'Once in a long while they open every window in {town} at the same time, and sit in it, and do not go out. It is {when}.', 'It is the Opening of the Windows. Every window in {town} stands wide, and in every one is a cat, half in and half out, thinking about it.', 'The windows close, one by one, and behind each of them a small green pair of eyes comes on.', 'Guess the smell', 'Sniff', 'An hour. You are given one, and time.', 'You sniff it, and open your mouth a little, and look far away. "Mouse," you purr. "It was thinking of going left." There is a murmur. Some cat will write to you, they promise, and say how far left.', 'You say that it is a pea. It is a button. They are delighted. Nobody has batted that one yet, and it is given a saucer, and a label with your name.', 'Walk with the First Scratching Post', 'Stroll', 'Half an hour, at the pace of a cat who has eaten.', 'The First Scratching Post is taken out in its tub, to be shown how every kitten has grown. At each box the cats sit before it by height. It is a very slow procession, with naps.'], // prettier-ignore
    ['the Night of the Paper Bags', 'In {town} they give each other paper bags, {when}, and nobody may say what of. My aunt had a pumpkin that way. She *sat* in it.', 'It is the day of the Night of the Paper Bags. All over {town} there are small paper bags with nothing written on them, and cats in them, being mysterious.', 'It gets dark, and nobody lights a lamp. Then there are the eyes, hundreds, green, and something is alive behind every pair of them.', 'Carry a leaf across the square on your nose', 'Stroll', 'An hour, with the washing. On the nose.', 'You breathe out when it leans, and in when it settles, and you are there, and the leaf is still on your nose, asleep. No one yowls. They all lift one paw, with nothing under it. It is much better than yowling.', 'At the seventh step it moves, and you are a cat. There is not a great deal of leaf left. "Oh, *well* pounced," {name} whispers.', 'Walk with the First Scratching Post', 'Stroll', 'Half an hour, at the pace of a cat who has eaten.', 'There is a very large paper bag, and it is carried round on poles, and no one knows who is in it, not even whoever is in it. It rustles. Next year it will be opened.'], // prettier-ignore
  ],
  dead: ['A small glass bell, and under it a green tuft of catnip, about a paw high. It is watered by whoever is strolling past.', 'There is a little can beside {who}, and it is half full. So you water them. A leaf moves. You do not bat it. You sit until it has stopped.', 'They are burying a cat, with a seed. Every cat breathes on the glass, once, and then it is set down over it.'], // prettier-ignore
});
live('curves', {
  played: 'the crooked strings',
  food: [
    [
      'yellow shrimp in a pan as wide as a cat flap',
      'It is shrimp, in a pan as wide as a flap, and every cat eats inward from its own bit of the edge. {name}, across from you, is building something. By the time your noses meet in the middle it has a tail.',
    ],
    [
      'a fish in a hill of salt',
      'There is a white hill on the table, and {name} pushes it off, and inside is a fish. The bits of crust are passed round and batted. One of them is kept. It is the *shape*.',
    ],
    [
      'a rolled-up herring as big as a head',
      'It is one long herring, rolled up, like a cat asleep. One begins at the tail. {name} purrs that nobody has ever eaten the very middle, because by then one has begun to feel for it.',
    ],
  ],
  song: [
    'Listen to the crooked strings',
    'Prick up your ears',
    'A quarter of an hour, and no claws.',
    'They have a different shape every year, and so has the tune. {name} plucks a bit that you nearly know, and goes round the corner with it, and it is a different alley.',
  ],
  feasts: [
    ['the Pushing Off of the Plates', 'They are saving up their plates in {town}. {when} they push them off. From the *roofs*.', 'It is the Pushing Off of the Plates. All of {town} is up on its own roof, with one paw out, looking you in the eye.', 'The bits have been swept into one great heap, by colour, and there are candles in it, and nobody is to walk in it, and somebody is.', 'Push one off yourself', 'Push', 'An hour, with the choosing. It is judged by the *crash*.', 'You look at them. You put out a paw. You look at them *again*. It sails right out over the square, and stops there, and thinks. The *sound!* Two old cats embrace. A bit of it is given to you to keep, and it is your colour exactly.', 'It lands on a cat, who is asleep, and does not break, and neither does the cat. There is a horrified silence. In the end it is hung on a wall, whole, as a warning.', 'Walk with the Long Cat', 'Stroll', 'Half an hour, by no means straight, as cats go.', 'The Long Cat is all plates, and has eleven cats in it who do not agree. It goes round the square by way of everything. You are given its left back paw. Afterwards you are told that it is the paw which *decides*.'], // prettier-ignore
    ['the Birthday of the Cat Tree', 'The cat tree is not done, in {town}, and they give a party for it. {when}. It is the hundred and fortieth.', 'It is the Birthday of the Cat Tree. Every cat in {town} is carrying one bit of string about, and asking other cats what they think of it.', 'There are lights all the way up it, and then, because there is always some cat, a little way further.', 'Stack the tallest thing that leans', 'Stack', 'An hour. You may use anything that is on the table, or was.', 'Three jugs, a loaf and a kitten, and it leans like a cat listening at a flap. They walk round it with their heads on one side. The kitten, purrs {name} finally, is *inevitable*. It is still sitting there when you leave.', 'It leans, and then you help it to lean a little more, with one paw, because one has to. "But the falling was *very* good," {name} purrs. "It had a *line*."', 'Walk with the Long Cat', 'Stroll', 'Half an hour, by no means straight, as cats go.', 'They carry the cat tree round as it will be when it is done: this year\'s idea of it, in dried fish. Last year\'s was quite different. At the end it is eaten from the top, so that nobody gets used to it.'], // prettier-ignore
  ],
  dead: ['A low wave of broken plate, no two bits alike. Every cat who knew them has pushed one off for it, and the one in the middle has the name.', 'You rub your cheek along the wave of {who}. Here some cat pressed in a blue one, very straight, and here a yellow one, upside down. You could tell them apart, you think, if you sniffed them.', 'They are burying a cat. A saucer goes from paw to paw, theirs, the one with the chip. Then it is pushed off, and every cat bends down and chooses a bit.'], // prettier-ignore
});
live('finders', {
  played: 'the lids',
  food: [
    [
      'whatever was in the bin',
      'It is whatever was in the bin. {name} hooks things out to show you. "That is a fish head. That is *also* a fish head. That," and it is sniffed for a time, "was good value." It is the best thing you have eaten this month.',
    ],
    [
      'tuna, each bit from a different tin',
      'There is tuna, and each bit kept the shape of its tin, so that there is a star, and a boat, and one that says ANUT. You get the boat. Cats are a little jealous.',
    ],
    [
      'a sausage on a string',
      'The sausage goes round on an old wheel before the fire, and comes past you, and past you again. No cat has ever seen it come past a third time.',
    ],
  ],
  song: [
    'Listen to the lids',
    'Prick up your ears',
    'A quarter of an hour, ears flat.',
    'Nine lids, two pipes, half a gate, and every one of them was knocked over by some cat at four in the morning. {name} pushes the gate, lightly. "*They threw a boot at that*," {name} purrs, with wet eyes.',
  ],
  feasts: [
    ['the Great Bringing In', '{when} is the Great Bringing In in {town}. I went with a mouse once, and came home with a door, and it is a *good* door.', 'It is the day of the Great Bringing In. Every cat in {town} is dragging something large towards some cat who does not know yet that it needs it.', 'There are lamps in everything: in kettles, in boots, in a bath. In every one of them there is also a cat.', 'Swap your way up from a button to a fish', 'Trade', 'An hour, and one button, well batted.', 'The button for a spoon, the spoon for a slipper, the slipper for its brother, the pair for half a fish, and the half fish, which is delicate, for *the other half*. You sit there with a whole fish. You share it, of course. They cheer for that most of all.', 'The button for a spoon, the spoon for a hat, the hat for a button. "It is a *better* button, though," {name} purrs, and bats it, and it is.', 'Walk with the Bin', 'Stroll', 'Half an hour, and bring something to knock over.', 'The Bin is as big as a cart, and was found, all in one piece, and *full*, and nobody has ever explained it. Every cat walks behind it and knocks things over. If its owner should ever hear it, they are to come and say so.'], // prettier-ignore
    ['the Day of Things that Roll', 'Stay out of the alley to {town} {when}. Or do not. They have put wheels on a *cushion*.', 'It is the Day of Things that Roll. In {town} a bath goes by, and after it, faster, a scratching post, and after that every cat there is.', 'Everything has been pushed together in the square with the lamps still on it, and cats are asleep in the best ones.', 'Ride whatever rolls', 'Sit in it', 'An hour, most of it uphill, being pushed.', 'It is a drawer. You steer with your tail. It passes the bath, it passes the cushion, and it is still gathering way when it passes the finish and a goose. The goose has asked not to be named.', 'It is a sofa, and it is comfortable, and that is what is wrong with it. You arrive last, and asleep. Cats have put out cushions for you.', 'Walk with the Bin', 'Stroll', 'Half an hour, and bring something to knock over.', 'The Hoop has no barrel, and never had. It is rolled round the square by every cat who can get a paw to it, and jumped through. One day, {name} purrs, something will come through that is missing precisely that.'], // prettier-ignore
  ],
  dead: ['A post, and on the post the thing that they liked best of all they ever dragged in. No cat will ever bat it off. It is the only thing here of which that is so.', 'You sit before {who}, and look at what is on the post. You would not have batted it. After a while you begin to see it.', 'They are burying a cat. Cats have brought back the things that were left on their doormats by them, and hold them up, one after the other, and meow where they were found.'], // prettier-ignore
});
export default { exact, lines, phrases };
