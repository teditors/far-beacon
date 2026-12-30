/* How they live (commission 16; rules/customs.js, view/folk/customs.js). One entry for each people, so a mixture has it from its parents: food from the skin's side (the kitchen),
   feasts, music and mourning from the habits' side, played on the other's instrument.
     food      what is on their tables: { id (the shape: view/folk/customs.js, DISH), name, text (being asked to table; {name} is whoever asked) }
     song      { label, go, note, text } sitting down to the music with them; `dance` is how they move (view/crowd.js, STEPS); played, the instrument, in words
     feasts    two of them, turn about: { id, name, road (told beforehand on the road; {town}, {when}), dawn (said as you come), eve (when the lamps are lit),
                 contest { label, go, note, win, lose }, walk { label, go, note, text } the procession, carried (what they carry: FLOAT) }
     dead      { line (after a stone has been read), stand (standing with them; {who} is the name), seen (on coming to a burial) }
   Feasts are all worth the same, so no people is simply better to visit: gain, below. All of it is made up for them. */
export default {
  customs: {
    every: 20, // days from one feast of a town to its next, which is the other
    hours: { all: [9, 23], contest: [10, 12], table: [12, 14.5], walk: [16, 17.5], dance: [19.5, 23] },
    sizes: { hamlet: 14, village: 24, town: 34, city: 42 }, // how many come in for it
    soon: 6, // days before, that it is talked of on the road
    gain: { won: { gold: 25, xp: 20 }, tried: { gold: 0, xp: 10 }, chance: 0.45, table: 0.12 }, // table: the part of your health that a meal in company gives back
    funeral: { every: 13, hours: [16.5, 18] },
    road: ['{when} there is {feast} in {town}.', 'If you hurry you could be in {town} for {feast}. It is {when}.'],
    when: ['today', 'tomorrow', 'the day after tomorrow', 'in three days', 'in four days', 'in five days', 'in six days'],
    table: {
      label: 'Say yes to supper',
      go: 'Sit down',
      note: 'Half an hour, in company and in the warm.',
      feast: { label: 'Sit down at the long table', go: 'Eat', note: 'Half an hour. There is always one more place.' },
    },
    grave: { label: 'Stand here a while', go: 'Stand', note: 'Ten minutes, and nothing to say.' },
    mourn: { label: 'Stand with them', go: 'Stand', note: 'Half an hour. They have made room.' },
    of: {
      burghers: {
        food: [
          {
            id: 'pie',
            name: 'eel pie',
            text: 'It is eel pie, cut into exactly as many pieces as there are people, and {name} counts again, and cuts one piece into two, and gives you the larger.',
          },
          {
            id: 'waffle',
            name: 'waffles in a pile',
            text: 'There are waffles, in a pile, with the edges lined up. {name} waits until you have begun, and then everyone begins, and the pile comes down evenly on all sides.',
          },
          {
            id: 'soup',
            name: 'pea soup',
            text: 'It is pea soup. {name} stands the spoon up in it, looks at it, and nods. It is ready.',
          },
        ],
        played: 'the box organ',
        dance: 'rows',
        song: {
          label: 'Listen to the box organ',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: 'It is turned by hand, at the right speed, by somebody who has been asked for years to go a little faster. Two rows form, and bow. You are shown where to stand.',
        },
        feasts: [
          {
            id: 'steps',
            name: 'the Day of the Clean Step',
            road: 'They have been scrubbing in {town} all week. {when} it is judged.',
            dawn: 'It is the Day of the Clean Step. Every threshold in {town} is wet and white, and there are ribbons, and a committee.',
            eve: 'They have hung lanterns on every hoist, in a line. You could lay a ruler along them.',
            contest: {
              label: 'Scrub a step before the committee',
              go: 'Scrub',
              note: 'An hour, on your knees. The committee has a glass.',
              win: 'The committee lies down flat to look along your step. There is a long whisper. Then they give you the ribbon, and an old hand shakes yours, very hard, twice.',
              lose: 'The committee finds a hair. It is a very short hair. They are so sorry about it that you comfort them.',
            },
            walk: {
              label: 'Walk behind the Broom',
              go: 'Walk',
              note: 'Half an hour, in step.',
              text: 'The Broom goes first, as tall as a house door, and after it the whole town by streets and by numbers. You are given a number. It turns out that there has always been one for a visitor.',
            },
            carried: 'broom',
          },
          {
            id: 'hoist',
            name: 'the Hoisting',
            road: 'In {town} everything that will not go up the stairs goes up by the window, {when}, all on one day. People bring chairs to watch.',
            dawn: 'It is the day of the Hoisting. From every gable in {town} hangs a rope, and at the bottom of every rope stands a cupboard.',
            eve: 'The last cupboard is in. Lanterns go up on the ropes instead, and one small dog, who enjoys it.',
            contest: {
              label: 'Take a rope in the hoisting',
              go: 'Pull',
              note: 'An hour. It is a piano.',
              win: 'Hand over hand, and never a bump. It goes in by the window like a letter. Somebody plays one note on it, up there, and it is in tune, and the street goes mad, quietly.',
              lose: "It goes up beautifully, and then it goes round. When it has stopped going round it is somebody else's window. They have always wanted a piano, they say.",
            },
            walk: {
              label: 'Walk behind the Cupboard',
              go: 'Walk',
              note: 'Half an hour, in step.',
              text: 'The Cupboard goes round the square on eight shoulders, with its doors shut. What is in it? "Cups," {name} says. "It is a cupboard." But everybody looks at it with shining eyes.',
            },
            carried: 'cupboard',
          },
        ],
        dead: {
          line: 'The stone has been washed this morning. At home, somebody told you once, the chair stays at the table for a year, and is dusted.',
          stand:
            'You stand on the small swept path before {who}. After a while somebody comes with a cloth, nods to you, and washes the stone. There is no dust on it. They do it slowly.',
          seen: 'They are burying somebody. The whole street has come, in order, and at the front two people carry an empty chair.',
        },
      },
      daykeepers: {
        food: [
          {
            id: 'cakes',
            name: 'flat cakes and red beans',
            text: 'There are flat cakes, hot from the stone, and red beans, and a green sauce of which {name} says that you may have a little. You have a little. They bring you water, very kindly, at a run.',
          },
          {
            id: 'pods',
            name: 'steamed parcels',
            text: 'It comes in leaves, tied with a leaf. Each has something different in it, and one has the bean, and whoever has the bean must cook tomorrow. Everybody watches you unwrap yours.',
          },
          {
            id: 'cacao',
            name: 'bitter cocoa, poured from high up',
            text: 'It is cocoa, and there is nothing sweet about it. {name} pours it from one jug to another, from as high as an arm goes, until it stands up by itself. You both have a moustache.',
          },
        ],
        played: 'the log drums',
        dance: 'stamp',
        song: {
          label: 'Sit down by the log drums',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: 'Two logs, two notes, and thirteen beats before it comes round. You lose count at nine. {name} holds up fingers for you, and then forgets to, and is dancing.',
        },
        feasts: [
          {
            id: 'onelamp',
            name: 'the One Lamp',
            road: 'In {town} they will put out every lamp there is, {when}, and then light one. You will want to be there for the one.',
            dawn: 'It is the day of the One Lamp. Every hearth in {town} is cold and swept, and all the paint is fresh.',
            eve: 'One flame on the top of the stairs, and a silence. Then it comes down from hand to hand, and every window has it.',
            contest: {
              label: 'Run up the stairs with a full cup',
              go: 'Run',
              note: 'An hour, with the waiting. It is a steep stair.',
              win: 'You arrive at the top with the cup, and with what was in it, and hold it up. The noise comes up the stairs after you like a warm wind. You are given a feather for it. It is not a large one. It is the right one.',
              lose: 'You arrive at the top with the cup. There is a trail all the way up. "Good for the stairs," {name} says. "They are thirsty too." It is what is always said, and is always clapped.',
            },
            walk: {
              label: 'Walk with the Day',
              go: 'Walk',
              note: 'Half an hour, stamping where they stamp.',
              text: 'The old day is carried round and thanked, and at the corner it is given to the next, who bows, and takes the weight. You have a corner of it for eleven steps. It is much heavier than it looks.',
            },
            carried: 'sun',
          },
          {
            id: 'ball',
            name: 'the Day the Ball Stays Up',
            road: '{when}, in {town}, the Ball Stays Up. It is made of flowers, and it must not touch the ground until the evening. My shoulder has not been the same.',
            dawn: 'It is the Day the Ball Stays Up. It went up over {town} when the sun did, and there are petals everywhere, and people running backwards.',
            eve: "It came down with the sun, into about forty hands. There are flowers in everybody's hair, and lamps along the stairs.",
            contest: {
              label: 'Take a corner of the square',
              go: 'Play',
              note: 'An hour, looking up.',
              win: 'It comes at you out of the sun, and you do nothing at all but stand there, and it goes off your head, and up, and up. There is a long, soft *ah*. You are carried. You try to look as if you had meant it.',
              lose: 'It comes down on you like a wet pillow, and four people arrive from four sides to save it, and do, lying down. {name} picks a lily out of your ear. "It never touched the *ground*," {name} says. "That was only you."',
            },
            walk: {
              label: 'Walk with the Day',
              go: 'Walk',
              note: 'Half an hour, stamping where they stamp.',
              text: "Last year's ball goes first, on a cushion, quite brown, with a hat on. It is told that the new one is doing very well. You are asked to say something to it. You say that it still looks light. It is the right thing to say.",
            },
            carried: 'ball',
          },
        ],
        dead: {
          line: 'Five small steps, freshly painted, and on the top one the sign of a day. When the day comes round there will be a cloth here, and a flat cake, and company.',
          stand:
            'You sit on the lowest step of {who}. That is what it is for. Somebody has left a cake on the top one, and a bird is seeing to it.',
          seen: 'They are burying somebody. Everybody has brought a stone of the stair, and they are building it now, from the bottom, singing very low.',
        },
      },
      afronauts: {
        food: [
          {
            id: 'pot',
            name: 'red rice from the one pot',
            text: 'It is red rice, and it comes from the one pot, and the pot has a name. {name} gives you the crust from the bottom. You are being watched. You close your eyes, because one has to, and everybody says, "*There* it is."',
          },
          {
            id: 'plantain',
            name: 'fried plantain moons',
            text: 'Plantains, sliced across, and fried until they shine. A full moon, {name} says, and holds one up, and eats it down to a half, and to a quarter, and to a clear night.',
          },
          {
            id: 'stew',
            name: 'peanut stew',
            text: 'It is peanut stew, and it has been on since the morning, on low, with somebody humming to it. "You cannot rush a groove," {name} says, and fills your bowl again without asking.',
          },
        ],
        played: 'the keys',
        dance: 'groove',
        song: {
          label: 'Sit in with the band',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: 'Somebody puts a shaker into your hand. You are careful with it. "Leave some out," {name} says. You leave some out. "More." You leave nearly all of it out, and the whole band turns round and grins at you.',
        },
        feasts: [
          {
            id: 'landing',
            name: 'Landing Day',
            road: '{when} is Landing Day in {town}. Bring shoes. Bring *other* shoes as well.',
            dawn: 'It is Landing Day. All over {town} somebody is polishing something, and a voice is counting, one, two, and stopping there.',
            eve: 'The count comes down from ten. On the one the whole square lights up, low and golden, and stays up.',
            contest: {
              label: 'Take your turn down the line',
              go: 'Strut',
              note: 'An hour, with the waiting. It is a long line.',
              win: 'You do not do much. You walk, and at the end you turn your head, a little late. There is a silence of exactly one beat, and then they *scream*. A person in silver takes off their own glasses, and puts them on you, and takes them back, and pays you.',
              lose: "Halfway down you think about your feet. One should never think about one's feet. But you come out of it with a kind of a hop, and by the evening there are children in the square doing the hop.",
            },
            walk: {
              label: 'Walk behind the Ship',
              go: 'Walk',
              note: 'Half an hour, on the one.',
              text: 'The Ship goes round on shoulders, shining, and at every corner it lands, and everybody gets out, and greets the people who live there as if for the first time. "What a nice place," they say. "Shall we stay?" And everybody shouts it.',
            },
            carried: 'ship',
          },
          {
            id: 'lowend',
            name: 'the Festival of the Low End',
            road: 'You will hear it before you see it. In the knees. {when}, in {town}: the Low End.',
            dawn: 'It is the Festival of the Low End. In {town} the cups are walking along the shelves by themselves.',
            eve: 'The lamps come up slowly, purple first. Somewhere under the ground something says *mmm*.',
            contest: {
              label: 'Hold the lowest note',
              go: 'Hum',
              note: 'An hour, with the listening.',
              win: 'You go down for it, and it is there. A window hums along, and then a door, and then {name}, with both hands on the ground, nods, and nods, and nods.',
              lose: 'You go down for it, and it is not there today. What comes is more of a creak. "That is a *top* end," {name} says warmly. "Somebody has to have one."',
            },
            walk: {
              label: 'Walk behind the Ship',
              go: 'Walk',
              note: 'Half an hour, on the one.',
              text: 'They carry the great drum round lying down, with somebody asleep on it, which is an honour, and is drawn by lot. Everybody walks as softly as one can in such shoes. They sleep through all of it, smiling.',
            },
            carried: 'drum',
          },
        ],
        dead: {
          line: 'A tall bright disc, polished by hands. They went on a last ride, with the band in front, and the long way round.',
          stand:
            'You lay a hand on the disc of {who}. It is warm, and very faintly it hums: one note, low, and in tune with the town. They were a bass, then.',
          seen: "They are burying somebody. The band goes in front, slow, on the one, and nobody's shoes make a sound. On the way back they will play it fast.",
        },
      },
      domes: {
        food: [
          {
            id: 'leaves',
            name: 'eleven sorts of leaf',
            text: 'There are eleven sorts of leaf, and {name} introduces you to them by name. The fourth is the great-grandchild of the seventh. You eat very politely.',
          },
          {
            id: 'fig',
            name: 'one warm fig each',
            text: 'There is one fig each, still warm from the glass. Nobody speaks until it is gone. "That was the west side of the tree," {name} says then. "You can taste the evening in it."',
          },
          {
            id: 'broth',
            name: 'clear broth with a flower in it',
            text: 'It is a broth so clear that you look for it. There is a flower in it, and the flower opens as you watch. {name} says that the water in it has been in this town for sixty years, and has been everybody.',
          },
        ],
        played: 'the water bowls',
        dance: 'sway',
        song: {
          label: 'Listen to the water bowls',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: '{name} wets a finger, and draws it round the rim of a bowl, and after a time there is a note, and one could not say when it began. The leaves are leaning in. So are you.',
        },
        feasts: [
          {
            id: 'opening',
            name: 'the Opening of the Panes',
            road: 'Once in a long while they open every pane in {town} at the same time, and let the weather in to have a look round. It is {when}.',
            dawn: 'It is the Opening of the Panes. Every window in {town} stands wide, and people are walking about with their collars up, being introduced to the wind.',
            eve: 'The panes close, one by one, and behind each of them a small green lamp comes on.',
            contest: {
              label: 'Guess the seed',
              go: 'Guess',
              note: 'An hour. You are given one, and a glass, and time.',
              win: 'You look at it, and smell it, and at last you hold it to your ear. "Bean," you say. "It is thinking of going left." There is a murmur. In the autumn, they promise, somebody will write to you and say how far left.',
              lose: 'You say that it is a pea. It is a button. They are delighted. Nobody has planted that one yet, and it is given a pot, and a label with your name.',
            },
            walk: {
              label: 'Walk with the First Tree',
              go: 'Walk',
              note: 'Half an hour, at the pace of a tree.',
              text: 'The First Tree is taken out in its tub, to be shown how everybody has grown. At each house the people stand before it by height. It is a very slow procession, and nobody has ever wanted it faster.',
            },
            carried: 'tree',
          },
          {
            id: 'pips',
            name: 'the Night of Pips',
            road: 'In {town} they give each other seeds, {when}, and nobody may say of what. My aunt had a pumpkin that way. In the *bath*.',
            dawn: 'It is the day of the Night of Pips. All over {town} there are small paper bags with nothing written on them, and people being mysterious.',
            eve: 'It gets dark, and nobody lights a lamp. Then there are the little jars, hundreds, green, and something is alive in every one of them.',
            contest: {
              label: 'Carry a leaf across the square',
              go: 'Walk',
              note: 'An hour, with the waiting. On the open hand.',
              win: 'You breathe out when it leans, and in when it settles, and you are there, and the leaf is still on your hand, asleep. No one claps. They all lift one hand, open, with nothing on it. It is much better than clapping.',
              lose: 'At the seventh step it decides to go elsewhere. You watch it go, all of you, right over the wall. "Oh, *well* done," {name} whispers, and it seems to be meant for the leaf.',
            },
            walk: {
              label: 'Walk with the First Tree',
              go: 'Walk',
              note: 'Half an hour, at the pace of a tree.',
              text: 'There is a very large paper bag, and it is carried round on poles, and no one knows what is in it, not even the people who filled it, who did it by turns, with their eyes shut. It rustles. Next year it will be planted.',
            },
            carried: 'seed',
          },
        ],
        dead: {
          line: 'A small glass bell, and under it something green, about a hand high. It is watered by whoever is passing.',
          stand:
            'There is a little can beside {who}, and it is half full. So you water them. A leaf moves. It is only the water, of course. You stay until it has stopped.',
          seen: 'They are burying somebody, with a seed. Everybody breathes on the glass, once, and then it is set down over it.',
        },
      },
      curves: {
        food: [
          {
            id: 'rice',
            name: 'yellow rice in a pan as wide as a door',
            text: 'It is yellow rice, in a pan as wide as a door, and everybody eats inward from their own piece of the edge. {name}, across from you, is building something. By the time you meet in the middle it has a tower.',
          },
          {
            id: 'fish',
            name: 'a baked fish in a crust of salt',
            text: 'There is a white hill on the table, and {name} breaks it with a hammer, and inside is a fish. The pieces of crust are passed round and looked at. One of them is kept. It is the *shape*.',
          },
          {
            id: 'snail',
            name: 'a coiled bun as big as a hat',
            text: 'It is one long bun, wound up, and as big as a hat. One begins at the outside. {name} says that nobody has ever eaten the very middle, because by then one has begun to feel for it.',
          },
        ],
        played: 'the crooked harp',
        dance: 'turn',
        song: {
          label: 'Listen to the crooked harp',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: 'It has a different shape every year, and so has the tune. {name} plays a part that you nearly know, and goes round the corner with it, and it is a different street.',
        },
        feasts: [
          {
            id: 'plates',
            name: 'the Launching of the Plates',
            road: 'They are saving up their plates in {town}. {when} they let go of them. From the *roofs*.',
            dawn: 'It is the Launching of the Plates. All of {town} is up on its own roof with its arms full, looking happy.',
            eve: 'The pieces have been swept into one great heap, by colour, and there are candles in it, and it is as if somebody had broken a sunset.',
            contest: {
              label: 'Launch one yourself',
              go: 'Launch',
              note: 'An hour, with the choosing. It is judged by the sound.',
              win: 'You let it go flat, with a little turn of the wrist. It sails right out over the square, and stops there, and thinks. The *sound!* Two old people embrace. A piece of it is given to you to keep, and it is your colour exactly.',
              lose: "It lands on a cat's cushion, and does not break. There is a horrified silence. Nobody has ever seen a thing like it. In the end it is hung on a wall, whole, as a warning.",
            },
            walk: {
              label: 'Walk with the Lizard',
              go: 'Walk',
              note: 'Half an hour, by no means straight.',
              text: 'The Lizard is all plates, and has eleven people in it who do not agree. It goes round the square by way of everything. You are given its left back foot. Afterwards you are told that it is the foot which *decides*.',
            },
            carried: 'lizard',
          },
          {
            id: 'spire',
            name: 'the Birthday of the Tower',
            road: 'The tower is not done, in {town}, and they give a party for it. {when}. It is the hundred and fortieth.',
            dawn: 'It is the Birthday of the Tower. Everybody in {town} is carrying one stone about, and asking other people what they think of it.',
            eve: 'There are lights all the way up it, and then, because there is always somebody, a little way further.',
            contest: {
              label: 'Build the tallest thing that leans',
              go: 'Build',
              note: 'An hour. You may use anything that is on the table.',
              win: 'Three jugs, a loaf and a shoe, and it leans like somebody listening at a door. They walk round it with their heads on one side. The shoe, says {name} finally, is *inevitable*. It is still standing when you leave.',
              lose: 'It leans, and then it leans a little more, and then everybody helps to look for the lemons. "But the falling was *very* good," {name} says. "It had a *line*."',
            },
            walk: {
              label: 'Walk with the Lizard',
              go: 'Walk',
              note: 'Half an hour, by no means straight.',
              text: "They carry the tower round as it will be when it is done: this year's idea of it, in sugar. Last year's was quite different. At the end it is eaten from the top, so that nobody gets used to it.",
            },
            carried: 'spire',
          },
        ],
        dead: {
          line: 'A low wave of tiles, no two alike. Everybody who knew them has put in one, and the one in the middle has the name.',
          stand:
            'You run your hand along the wave of {who}. Here somebody pressed in a blue one, very straight, and here a yellow one, upside down. You could tell them apart, you think, if you met them.',
          seen: 'They are burying somebody. A plate goes from hand to hand, theirs, the one with the chip. Then it is let fall, and everyone kneels down and chooses a piece.',
        },
      },
      finders: {
        food: [
          {
            id: 'odds',
            name: 'stew of what there was',
            text: 'It is stew, of what there was. {name} lifts things out to show you. "That is a turnip. That is *also* a turnip. That," and it is looked at for a time, "was good value." It is the best thing you have eaten this month.',
          },
          {
            id: 'tin',
            name: 'dumplings, each from a different tin',
            text: 'There are dumplings, and each was cooked in a different tin, so that there is a star, and a boat, and one that says TEA backwards. You get the boat. People are a little jealous.',
          },
          {
            id: 'toast',
            name: 'toast on a wheel',
            text: 'The bread goes round on an old wheel before the fire, and comes past you done on one side, and past you again done on both. {name} has a long fork, and calls out whose it is.',
          },
        ],
        played: 'the pan rack',
        dance: 'hop',
        song: {
          label: 'Listen to the pan rack',
          go: 'Listen',
          note: 'A quarter of an hour.',
          text: 'Nine pans, two pipes, half a gate, and every one of them was thrown away by somebody for making a noise. {name} strikes the gate, lightly. "*They called that a squeak*," {name} says, with tears in their eyes.',
        },
        feasts: [
          {
            id: 'swap',
            name: 'the Great Swap',
            road: '{when} is the Great Swap in {town}. I went with a bucket once, and came home with a door, and it is a *good* door.',
            dawn: 'It is the day of the Great Swap. Everyone in {town} is carrying something large towards somebody who does not know yet that they need it.',
            eve: 'There are lamps in everything: in kettles, in boots, in a bath. It turns out that anything is a lamp if you ask it nicely.',
            contest: {
              label: 'Swap your way up from a button',
              go: 'Swap',
              note: 'An hour, and one button.',
              win: 'The button for a spoon, the spoon for a boot, the boot for its brother, the pair for half a goat, and the half goat, which is delicate, for *the other half*. You stand there with a whole goat. You give it back, of course. They cheer for that most of all.',
              lose: 'The button for a spoon, the spoon for a hat, the hat for a button. "It is a *better* button, though," {name} says, and the two of you look at it, and it is.',
            },
            walk: {
              label: 'Walk with the Kettle',
              go: 'Walk',
              note: 'Half an hour, and bring something that rattles.',
              text: 'The Kettle is as big as a cart, and was found, all in one piece, and nobody has ever explained it. Everybody walks behind it and beats on what they have. If its owner should ever hear it, they are to come and say so.',
            },
            carried: 'kettle',
          },
          {
            id: 'wheels',
            name: 'the Day of Things with Wheels',
            road: 'Stay out of the road to {town} {when}. Or do not. They have put wheels on a *bed*.',
            dawn: 'It is the Day of Things with Wheels. In {town} a bath goes by, and after it, faster, a pulpit.',
            eve: 'Everything has been pushed together in the square with the lamps still on it, and people are asleep in the best ones.',
            contest: {
              label: 'Ride whatever there is',
              go: 'Ride',
              note: 'An hour, most of it uphill, pushing.',
              win: 'It is a wardrobe. You steer with the doors. It passes the bath, it passes the bed, and it is still gathering way when it passes the finish and a duck. The duck has asked not to be named.',
              lose: 'It is a sofa, and it is comfortable, and that is what is wrong with it as a vehicle. You arrive last. People have put out cushions for you.',
            },
            walk: {
              label: 'Walk with the Kettle',
              go: 'Walk',
              note: 'Half an hour, and bring something that rattles.',
              text: 'The Wheel has no cart, and never had. It is rolled round the square by everybody who can get a hand to it, and wished well. One day, {name} says, something will come through that is missing precisely that.',
            },
            carried: 'wheel',
          },
        ],
        dead: {
          line: 'A post, and on the post the thing that they liked best of all they ever found. Nobody will ever take it. It is the only thing here of which that is so.',
          stand:
            'You stand before {who}, and look at what is on the post. You would not have picked it up. After a while you begin to see it.',
          seen: 'They are burying somebody. People have brought back the things that they were given by them, and hold them up, one after the other, and say where they were found.',
        },
      },
    },
  },
};
