/* Super Feline Mode's words for packs and for warnings that come after you (content/packs.js, commission 12). A pack of
   hounds is the dogs from next door, a brute the vacuum cleaner, a boar the lawnmower. Joined in feline.js. */
export default {
  exact: {
    'One of them turns off to the side, low and quick: they mean to get round you.':
      'One of them trots off round the sofa: they mean to have you from both ends.',
    'One of them has got behind you.': 'There is a wet nose behind you. You do not have to look.',
    'The one in front makes a great noise and comes no nearer. It is the one behind you that will come.':
      'The one in front goes WOOF WOOF WOOF and stays where it is. It is the one behind you that will sniff.',
    'It takes you from behind.': 'You are sniffed. From behind. There are no words.',
    'They have stopped, and look at one another, not at you: they will come from both sides at once.':
      'They have stopped, and look at one another, tongues out: they will both love you at once.',
    'They come together.': 'They love you at once.',
    'It comes on a step, and stops, and comes on another: it wants to see if you will turn your back.':
      'It comes on a step, and does a play-bow, and comes on another: it wants to see if you will run.',
    'It is a step nearer, and thinks the better of itself for it.': 'It is a step nearer, and very proud of itself.',
    'It is working its way round you, to stand where you came from. The other way it leaves open.':
      'It is trotting round to sit in the cat flap. The other way it leaves open.',
    'It stands on the way you came by. The way ahead is open.': 'It is sitting on the cat flap. The way ahead is open.',
    'It comes on its knuckles, three steps, and puts its head on one side to see if you will run.':
      'It rolls at you, three pushes, and tilts its nozzle to see if you will run.',
    'It is three steps nearer, and pleased about it.': 'It is three pushes nearer, and humming.',
    'It is walking round you, to sit down in the way you came by. The other way it leaves open.':
      'It is rolling round you, to park in the way you came by. The other way it leaves open.',
    'It has sat down in the way you came by. The way ahead is open.':
      'It has parked in the way you came by, and wound its flex round the door. The way ahead is open.',
    'It trots at you, stops, snorts, and trots again: it wants to see if you will turn your back.':
      'It putters at you, stalls, coughs, and putters again: it wants to see if you will turn tail.',
    'It is nearer, and louder.': 'It is nearer, and louder, and smells of petrol.',
    'Turn on the one behind you': 'Whip round on the one behind you',
    'You spin round with a yell. It was not supposed to be seen, and it runs.':
      'You spin round with a hiss. It was not supposed to be seen, and it runs home to its basket.',
    'You spin round. Now it is the other one that is behind you.':
      'You spin round. Now it is the other one that is behind you. And your own tail.',
    'Stare down the one that leads': 'Give the biggest one The Look',
    'You look at that one and at nothing else. It is the first to look away, and the others saw.':
      'You give it The Look. It finds something interesting on the carpet, and the others saw.',
    'You look it in the eye. It looks back, and the others spread out.':
      'You give it The Look. It wags, and the others spread out.',
    'Go on, the way it leaves you': 'Go on, as if you had meant to all along',
    'further into its country': 'further into its garden',
    'You go on, not fast, and do not look round. It walks behind you for a while, and stops.':
      'You stroll on, tail up, and do not look round. It walks behind you to the hedge, and sits down.',
    'You go on, and it does not like the way you do it.': 'You stroll on, and it objects to your tail.',
    'There is only the one now.': 'There is only the one now, and it has noticed.',
    'One is behind you.': 'One is behind you, sniffing.',
    'Two are behind you.': 'Two are behind you, sniffing.',
    'They are all round you.': 'There is dog in every direction.',
    'The others see it fall, and are gone.': 'The others see it roll over, and run home for their tea.',
  },
  lines: [
    ['Get your back against (.+)', 'Get your tail against $1'],
    [
      'You have (.+) at your back, and there is no behind\\. They have to come round to the front\\.',
      'You have $1 at your tail, and there is no behind to sniff. They have to come round to the front, like anybody else.',
    ],
    [
      'You go backwards, and there is one of them where (.+) should be\\.',
      'You go backwards, and sit down on a dog where $1 should be.',
    ],
  ],
};
