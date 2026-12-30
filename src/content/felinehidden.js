/* What towns hide, in Super Feline Mode: cats have secrets too. WHOEVER WANTS TO FIND THEM BY PLAYING SHOULD NOT READ ON. Merged into feline.js; the originals are in hidden.js. */
import hidden from './hidden.js';
import { putter } from './felineconditions.js';

const X = hidden.hidden,
  exact = {},
  lines = [],
  phrases = {},
  put = putter(exact, lines);
/* clues: in the order of the original; ways: [label, go, note, text, seen, says 1, says 2, gossip] */
const hides = (id, o) => {
  const c = X.list.find((q) => q.id === id);
  put(c.name, o.name);
  put(c.guess, o.guess);
  put(c.true, o.true);
  put(c.rumour, o.rumour);
  c.clues.forEach((k, i) => put(k.text, o.clues[i]));
  c.ways.forEach((w, i) => {
    const q = o.ways[i];
    put(w.label, q[0]);
    put(w.go, q[1]);
    put(w.note + ' Three hours.', q[2]);
    put(w.note, q[2]);
    put(w.text, q[3]);
    phrases[w.seen] = exact[w.seen] = q[4];
    w.says.forEach((l, j) => put(l, q[5 + j]));
    put(w.gossip, q[7]);
  });
};
put(X.ask.label, 'Stare, until somebody says something');
put(X.ask.go, 'Stare');
put(X.ask.note, 'One learns something from what a cat does with its ears.');
put(X.guess.note, 'You have sniffed enough to have an idea.');
put(
  X.wrong[0],
  '{name} rolls on the floor for some time, and fetches another cat, and you have to meow it again. It is not that.',
);
put(X.wrong[1], '"What a thing to think!" says {name}, and washes, very much relieved. So it is not that.');
put(X.wrong[2], '"No," purrs {name}. "But I like it. I shall tell the fence." It is not that.');
put(X.found, 'You know now what they have pushed under the sofa in {town}.');
hides('dinner', {
  name: 'They eat their guests\' dinner', // prettier-ignore
  guess: '"You eat your guests\' dinner."',
  true: 'It goes very quiet. "Oh, dear," says {name}, both ears flat. "Only when they look away! And only the good part, and we always lick the bowl so that it looks nice. We did *so* hope that you would not notice before the gravy."',
  rumour: '"Charming cats, in {town}. My cousin went there to dinner, and has never been so hungry."',
  clues: [
    'In the middle stands a bowl that one could nap in. It has been licked until it shines, and there is a small stair up to it.',
    'They blink at you slowly, every one of them, and then they look at your pack, and then they blink again, slower.',
    'It smells of tuna here, all day, and most deliciously. You have not seen any.',
    'The card at the café says SOUP, TUNA, YOURS. Somebody has crossed out the last word, and has put: OURS.',
    'In the big box hangs a row of small portraits of wanderpusses, each with a date, and under each what they were having.',
    '"Odd? *Us?*" says {name}. "Stay for dinner! We are so very fond of it."',
    '"You have some fish about you, have you? Good. That is *very* good. No, nothing. Only that some of them bring salad."',
    '"Look, a bird!" There is no bird. Something is missing from your pack, and then, when you look again, it is not.',
  ],
  ways: [
    [
      'Tell them that one could sit and eat together',
      'Meow it',
      'It has never been tried.',
      '"*Together*," says {name} slowly. It has plainly never been put to them in that way. There is a meeting on the fence. By the evening somebody has dragged a sack of kibble out from under the stairs, and there are as many bowls as there are cats. It is very strange. Nobody growls.',
      'By the great bowl in the middle stand a great many small ones, and in each of them there is kibble. The card at the café is in new pawprints, and a good deal longer.',
      '"Do you know, one can *look* at them while one eats. The last one had such interesting ears."',
      '"It is the same gravy. That is what I say to them at home."',
      'Some cat has got them to use their own bowls in {town}. Do not ask whose it was before. It was mine.',
    ],
    [
      'Make them put up a sign, at nose height',
      'Meow it',
      'So that whoever comes may guard their bowl.',
      'They see at once that this is only good manners, and are mortified. Four cats hold the ladder, and one sits on it. There is a long discussion about the wording, which you win.',
      'By the great bowl in the middle stands a neat sign: VISITORS ARE KINDLY ASKED TO EAT FASTER.',
      '"Nobody has looked away since the sign. We have kibble. We are told that it is good for the teeth."',
      '"One feels so much better when a thing has been *yowled*."',
      'There is a sign up in {town} now. My cousin read it twice, and ate standing up.',
    ],
  ],
});
{
  const d = X.list.find((c) => c.dinner).dinner;
  put(d.ask.label, 'Stay for dinner, and mind your bowl');
  put(d.ask.go, 'Sit by it');
  put(d.note, 'There is a bowl with your name on it.');
  put(d.warned, 'They looked at your bowl a little long, the last time.');
  put(
    d.first,
    'You are given the best cushion, and a bowl so full that it has a lid. All the cats are delightful. "Look," says {name}, "a bird," and you look, and there is no bird; and there is not, any longer, a great deal in the bowl. "*Next* time," says {name}, licking a whisker. You are walked to the flap by eleven cats, very fondly.',
  );
  put(
    d.again,
    'There are eleven birds, one after another, and you look at every one of them. In the end you fall asleep over an empty bowl, and wake in a box, in the cold, with a sprig of catnip behind each ear. You are quite well, and very hungry.',
  );
}
hides('kin', {
  name: 'They are all one litter',
  guess: '"You are all one litter."',
  true: '"*Several*," says {name}, with great dignity, and then gives it up. "There was a great deal of love to go round. She is nineteen. She sleeps up there, behind the blue curtain, and does not like it yowled about, because then every cat wants to be washed."',
  rumour:
    '"You could not tell them apart, in {town}. I washed the one behind the ears, and it was the other, and it was a third that purred."',
  clues: [
    'Across the middle hangs a string with one collar on it in nine different sizes.',
    'Every cat in this alley has the same three spots, and they all wash the left ear first.',
    'Nobody here sniffs noses. They begin in the middle: "And then *she* hissed..."',
    'On the doorpost of the big box are scratches with dates, for how high somebody could reach. There are several hundred.',
    'At the long bowl in the café everyone sits where they always sit, and the last one says, "Why do I *always* get the end by the dog?"',
    '"I am not speaking to that one," says {name}, "who had the warm end of the box for *nine weeks*."',
    '"Mother says... That is to say, it is generally yowled."',
    '"Sing under a window? Here? *Whose?*... I mean, one likes to look about a little first. On other fences."',
  ],
  ways: [
    [
      'Purr to be taken up to see her',
      'Purr',
      'You will be washed.',
      'She is very small. She puts a paw on your head, and sniffs, and thinks. "No," she purrs, a little sorry, "not one of mine," and washes you all the same, for three hours, behind the ears.',
      'Under the string of collars stands one very long cushion. When it is warm she comes down and sits at the end of it, and every cat sits up straighter.',
      '"She asked after you. Take it as you like. She asked who *washes* you."',
      '"We sniff noses now. It feels very formal."',
      'In {town} there is one long cushion, and they all sit on it in the order in which they were born. All of them!',
    ],
    [
      'Help them yowl to other fences, for company',
      'Yowl',
      'They have never met any other cat.',
      'It is composed by all of them at once. "*We are clean*," it goes in the end, "*we can all do the same nine wiggles, and there are a good many of us left.*" You are made to take out the *desperate* part, twice.',
      'By the string of collars stands a post full of scratches from other colonies. Several have fur on them. One asks about the wiggles.',
      '"Some cat is coming on caturday. From *outside*. What does one do? Does one hiss? How much?"',
      '"I have had a yowl! It was meant for all of us. But I think that it was me that they meant."',
      'They are yowling in {town}, to any cat at all. My sister has had four, and two of them were rather good.',
    ],
  ],
});
hides('unread', {
  name: 'None of them can hear the tin',
  guess: '"None of you knows what the tin says."',
  true: '{name} looks up the alley, and down the alley. "My grandmother could tell tuna from *peas*," says {name}. "After her every cat thought that it was only them. And then somebody put up a board. What were we to *meow?*"',
  rumour:
    '"In {town} they asked me what it says on a tin, to see whether I say it as well as they do. I think I did. Nobody would purr."',
  clues: [
    'In the middle stands a board for labels, very full and very neat. Every label on it is upside down.',
    'At the café you are handed the menu, with a slow blink. It is a page about dogs.',
    'Some cat in the big box is sitting on a newspaper, and sighs at the sad parts.',
    'The prices in the shop are drawings of treats. They are extremely good drawings.',
    'Some cat asks you, very lightly, what you would *say* that this tin says. Just to see whether you agree.',
    '"I have left my whiskers at home," says {name}, who is wearing them.',
    '"Tins? Oh, we know all of them," says {name}. "All... thirty?"',
    '"That is a very well-written tin, that one. One can tell from the way it rolls."',
  ],
  ways: [
    [
      'Teach them the first ten tins',
      'Sit on it',
      'With a tin opener.',
      'You begin with TUNA. By the fourth tin there is a cat at every window. Nobody asks you where the others are. When you get up to go they are still at it, purring hard.',
      'The labels in the middle hang the right way up. In letters as long as your tail they say CAT, and TUNA, and MORE.',
      '"It says PEAS! It has said PEAS for *eleven years!*"',
      '"I have read my grandfather\'s tin. It was all about a sardine. I cried."',
      'If you go through {town}, take a tin. They will take it away from you, and read it to you.',
    ],
    [
      'Tell them to draw it instead, with a paw',
      'Meow so',
      'They draw better than most cats read.',
      'It is a very long way round to something quite simple, and they take it at a run, with inky paws. "But then *any* cat could understand it," says {name}, shocked, and then, "Oh!"',
      'The labels in the middle are drawings now, and one can follow them from the top of the curtains.',
      '"There was a complaint about the vacuum cleaner. It is a *lovely* complaint. We sit on it."',
      '"I put up a label. It is the first that I ever put up. It is a goose, and I hissed at it."',
      'They draw everything, in {town}. I had a bill from them with a mouse in it.',
    ],
  ],
});
hides('late', {
  name: 'Their Top Cat has used up all nine',
  guess: '"Your Top Cat has used up all nine lives."',
  true: '"Six years ago, in the spring," says {name}, and sits down. "We meant to say so. But there was a paw needed on something that week, and some cat put a paw on it, and it was such a *sensible* thing to have put a paw on. And then, you see, there was another one."',
  rumour:
    '"The Top Cat of {town} is a marvel. Tabby on one caturday and ginger on the next, and a different purr for every day."',
  clues: [
    'In the middle is a bed of catnip, just as long as a cat asleep, and very well kept. No cat says what it is for, and no cat digs in it.',
    'By the great cushion lie three smaller ones of different heights, and a list of who needs which.',
    'Inside the good collar are nine names, scratched in one under the other.',
    'Some cat yowls "Top Cat!" across the alley, and four of them turn round.',
    'On the wall of the café hangs a painting of the Top Cat, with a date. It is not the fur of any cat whom you have sniffed here.',
    '"{elder}? Never better," says {name}. "Never worse, either. Very *still*."',
    '"Our Top Cat is on the ninth life, and was on the ninth last year. It is a good one, and one keeps it."',
    '"I must run. It is my caturday. That is: it is caturday."',
  ],
  ways: [
    [
      'Tell them that it is time for a proper wake',
      'Meow so',
      'And sit by them while they do it.',
      'Nine cats carry the pebble. No cat has prepared anything, and it turns out that every one of them had. It is late before the last has finished purring. Then something needs a paw on it, and they all look at one another, and one of them puts down its own.',
      'At the head of the long catnip bed stands a pebble as big as a cat, with a name on it and all nine dates.',
      '"I told the pebble about the draught. It is easier than it was with the collar on."',
      '"We still call whoever it is by the old name. It has got to be a sort of cushion."',
      'They have said goodbye to the Top Cat of {town}. Yes, I know. I had a scratch from that one on Monday too.',
    ],
    [
      'Tell them to go on with it, and yowl it aloud',
      'Meow so',
      'It seems to be a well-napped colony.',
      '"*Aloud?*" says {name}. There is a silence in which you can hear nine cats thinking about not having to do the purr any more. The collar is hung up where every cat can see it.',
      "By the long catnip bed hangs the Top Cat's collar on a post, and next to it a list of whose turn it is to be in it.",
      '"I was Top Cat on Tuesday. I made a rule about ducks. I sit by it."',
      '"One naps so well, when one knows that it is some other cat tomorrow."',
      'In {town} they are all the Top Cat, by turns. It works so well that the other Top Cats have asked them not to yowl about it.',
    ],
  ],
});
hides('well', {
  name: 'Their food bowl is empty',
  guess: '"Your food bowl is empty."',
  true: '{name} puts a paw to your nose, and takes you by the scruff, and bats a pebble into it. You both listen. It says *tink*. "Since the spring," whispers {name}. "We have won that cup for eleven years. They come to *lick* it. What would you have done?"',
  rumour:
    '"I was in {town} with a hairball, and could not nap, and do you know, every cat was up. Out for a *stroll*, they said. With *saucers*."',
  clues: [
    'Along one side stands a row of saucers under white cloths. They are all full already.',
    'There is a trail of drips along the alley. It does not come from the bowl. It goes to it.',
    'There are cats in the alley with saucers in their teeth, walking even more softly than usual. When they see you they put them down and look at the moon.',
    'The water at the café is excellent, and there is a very small live fish in it. Every cat is looking at it.',
    'In the big box stand eleven cups, for the fullest bowl in the country. The one for this year is under a cloth.',
    '"The bowl? Full," says {name}. "It is so full that one cannot even see the bottom, because one is not to look."',
    '"Do not put your nose in too far, there is a good cat. It is... resting."',
    '"We are all in very good shape here, about the neck. It is the air."',
  ],
  ways: [
    [
      'Help them dig it deeper, all four paws',
      'Dig',
      'At the bottom of a bowl. You are good at digging.',
      'You go down on a string, and dig, and send it all up behind you, as one does. After a long time it is dark down there, and then your paws are cold, and you leave very fast. Every cat is purring.',
      'Where the saucers stood is a great heap of the best digging with a flag on top. So far no cat has done anything in it.',
      '"Listen to that! *Listen* to it!" They bat a pebble in again. There is no need to.',
      '"It does not taste as it did. It tastes better, more of *us*, but we have told the judges that it is the same."',
      'They have dug their bowl out in {town}. I did not know there was anything wrong with it. Nor did any cat, they yowl, very loudly.',
    ],
    [
      'Tell them to put their tails up about the carrying',
      'Meow so',
      'It is a long way, in the *teeth*.',
      'You make them yowl it from the beginning: how far, how many, in the dark, and on tiptoe. Somewhere in the middle of it they begin to interrupt each other. By the end no cat is whispering.',
      'The saucers stand uncovered now, and have been painted, each with a paw. The walk to the water has been made into a race.',
      '"Second! By a *whisker!* I shall have them on the corner next time."',
      '"The judges came. They walked it with us, tails up. They have given us a different prize, for the walk."',
      'They race with full saucers, in {town}, every caturday, to the water and back. No cat spills any. How do you get as good as that?',
    ],
  ],
});
hides('hiding', {
  name: 'They have a dog in the box',
  guess: '"You have a dog in there."',
  true: '"It was about the leash," says {name}, very low. "He came eleven years ago to chase us, and he had such a cough; and by the time that the cough was better, he was doing the voices in the puppet theatre. It would be so *kind* not to tell him that he is not a cat."',
  rumour:
    '"I counted the bowls in {town}, and I counted the cats. No reason. One bowl is rather *large*. I should count again, if I were you."',
  clues: [
    'In the middle stands a large box with holes in it for air. On the side it says CATNIP. It is panting.',
    'At the long bowl in the café a place is laid at which no cat sits. When you look again, it has been licked clean, and pushed across the room.',
    'Under the curtain in the big box one can see eight paws. The curtain is a little too short. Something is thumping behind it, happily.',
    'Something goes *woof*. Three cats at once say that it was them.',
    'Somebody is walking up and down the dark alley, sniffing at every single post. When they notice you they become a rug.',
    '"No one," says {name}. "No one is. Why, who is sniffing?"',
    '"We are fond of catnip. We like it to have a little fresh air. And a ball."',
    '"If there *were* somebody, would they have to go back? I ask only on account of the catnip."',
  ],
  ways: [
    [
      'Promise that you smelled nothing',
      'Slow blink',
      'And hear how it went, so as to meow it right.',
      'You are told about it by eleven cats, and then the box opens, and you are told by the one in it, with a good deal of tail. You are asked to meow it back twice. "More *smells*," says the voice from the box.',
      'The box in the middle has been opened, and is a puppet theatre. When a strange cat comes in, whoever does the voices does them from further down.',
      '"What dog? There is a performance at six."',
      '"He has caught his first mouse. That is, he has brought it a blanket."',
      'They have a puppet theatre in {town}, and in every play some cat falls off a bookshelf, and somebody very large is sorry.',
    ],
    [
      'Help the one in the box to say it',
      'Fetch a ball',
      'It is only a tail, after all.',
      'The lid goes up, and a large and very polite person climbs out with a ball already in his mouth. "I am a *cat*," he says, and looks at every one of you. There is a silence. "Of course you are," says {name}. "You are only not very good at it."',
      'The box in the middle is a puppet theatre now, with the lid off and lamps along the front. Over it hangs, in a frame, a most courteous letter to a leash.',
      '"There was an answer! They write that the leash has been free for eleven years, and would *any* dog like it."',
      '"No more catnip. I had begun to be fond of it. There is a performance at six."',
      'There is a puppet theatre in {town}, and the one who does the voices will also fetch, if you ask nicely.',
    ],
  ],
});
hides('elsewhere', {
  name: 'They are all strays',
  guess: '"You are all strays."',
  true: '"Not so *loud*," says {name}. "The others are not." And then, seeing your ears: "*Are* they?" It goes along the alley from flap to flap like a dropped saucer. "You *too?*" "Since *when?*" "But it was from *you* that I learnt to look at home!"',
  rumour:
    '"I asked in {town} for the oldest litter, and was sent to six boxes, one after the other, and was back where I began."',
  clues: [
    'In the middle stands a scratching post with seven arms, all pointing different ways. On every one of them is drawn a warm box.',
    'You ask the way, and every cat points with its tail, very kindly, and all of them somewhere else.',
    'Behind every flap, when it opens, one can see a small bundle on a stick. There is dust on them.',
    'They yowl at the café. The first verse goes very well. Then it turns out that each of them knows a different second one.',
    'The oldest thing in the big box is a post where visitors scratch. Every cat in the colony has scratched it.',
    '"Born here? As good as," says {name}. "That is, not as good as. I came for a nap."',
    '"My neighbour is the real thing. Goes right back to the first cushion. It is quite touching, that one says the very same of me."',
    '"The old smell of this alley? It is a... very old one."',
  ],
  ways: [
    [
      'Have each of them meow where from',
      'Sniff them',
      'It may take some time. There will be naps.',
      'It takes all afternoon. One comes from two sofas away from another. One comes from a boat. No cat can think who began it, or who can have told them that it was always napped like that. "Then it is all *ours*," says {name}, and has to sit down.',
      'Every arm of the scratching post in the middle smells of another place now, and under it sits some cat telling another what it was like there.',
      '"That arm is mine. Second from the top. It is nothing much of a sofa. Do you want to hear about it?"',
      '"We have learnt all of the second verses. It goes on until morning now. The neighbours throw boots."',
      'There is a scratching post in {town} that points to every place any cat ever strayed from. I found mine on it. I have only the one place!',
    ],
    [
      'Tell them to found the colony, then',
      'Meow so',
      'Some cat has to have sat down first.',
      'They have a cushion, which they were always told was ancient. They turn it over, and there is a price on it. So they all sit on it, properly, at the same time, and argue about the year. "*Founded*," purrs {name}. "By *us*. We are going to be somebody\'s great-grandwhiskers!"',
      'Under the scratching post in the middle lies the First Cushion, quite new. All of their hairs are on it, and it has a wreath already.',
      '"We are a very old colony. As of last week."',
      '"I am a founder, you know. There are not many alleys where you could sniff one, just strolling about."',
      'They have founded {town}. I said that I had napped there twice! They said that this was very far-sighted of me.',
    ],
  ],
});
hides('worship', {
  name: 'They think that you are the one with the tin opener',
  guess: '"You think that I am the one with the tin opener."',
  true: '"Only on caturdays," says {name}, ears back. "Somebody came through once, in a hungry year, with paws like yours, and *there was a click*, and it opened. It has all rather *grown* since then. There is a choir. We are so sorry. Would you like to hear the choir?"',
  rumour:
    '"They asked me in {town} what you were like. *You*, yes. I said that I hardly knew you. Do you know what they gave me for that? A whole *sardine*."',
  clues: [
    'Something stands in the middle under a cloth. It is just about your height, ears included.',
    'Two cats stop purring as you come by, and one of them picks something up behind you. It was a pebble that you had batted.',
    'Your bowl is taken away the moment that you have licked it, and is carried out on a cushion.',
    'In the big box some cat has just drawn a curtain, in a hurry. Below it one can see a very good painting of your left paw.',
    'At the end of the alley a small bell rings when you sneeze.',
    '"You napped well? You *did!*" It is passed on from flap to flap.',
    '"Bowing? No cat is bowing," says {name}, getting up. "I was stretching."',
    '"We know that you like the left ear scratched. That is: we do not know. How ever would we know what you like?"',
  ],
  ways: [
    [
      'Ask them, with a slow blink, to stop',
      'Blink',
      'It would be a relief, on both sides of the cushion.',
      'It is taken very well. There is a long breath, from every box, as when a guest has gone whom every cat liked. "What shall we do on caturdays, then?" asks {name}. The choir, it turns out, knows other songs. Some of them are quite rude.',
      'The cloth has been taken off the statue in the middle. It has been given a warm lamp to hold, and three cats sleep on it.',
      '"You look taller there, but then, you are sitting on a box."',
      '"I heard you sneeze on caturday, and no cat did anything at all. It was *lovely*."',
      'They had some sort of a great provider in {town}, but it turned out to be a cat.',
    ],
    [
      'Tell them that there will probably be gravy',
      'Meow it',
      'That is all that any cat ever wanted to hear.',
      'You say it from the steps of the big box. There is not a sound. Then an old cat near the front says, "*Probably*," and nods, and wipes a whisker, and every cat goes home and has a nap. The cushion with your bowl on it is put away, in the good cupboard.',
      'The cloth has been taken off the statue in the middle. It is not like you at all. On the foot of it stands: THERE WILL PROBABLY BE GRAVY.',
      '"The curtain came down on Monday. I went and sat in front of the statue for a while. Then I climbed the other curtain."',
      '"It is the *probably* that does it. Any cat can meow the rest."',
      'If you are low, stroll through {town}. They have a statue there, of no cat in particular, that does you good.',
    ],
  ],
});
export default { exact, lines, phrases };
