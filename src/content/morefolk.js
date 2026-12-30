/* Three more peoples (commission 15). Each is an entry like those of folk.js, which says what every field is; `since: 2` marks a
   people that only worlds made since commission 15 have (the roll, rules/folk.js). */
export default [
  {
    id: 'domes',
    since: 2,
    ours: 'Dome people',
    home: ['cold', 'hot', 'ashen'],
    stretch: ['steppe', 'wet'],
    no: ['temperate'],
    odd: {
      temperate: {
        parts: ['sealed', ['underglass', { of: 'flower' }]],
        seen: 'Every bubble is sealed tight, in the mildest meadow there is. Somebody behind the glass has seen you breathing, and has called the others to look.',
        says: [
          '"You have been *breathing* it? All of it? Out there?"',
          '"There are flowers outside, yes. We have considered them. Nobody knows where they have been."',
          '"It is probably quite safe. That is what worries us."',
        ],
      },
      wet: {
        parts: ['sealed', ['museum', { show: 'frog' }]],
        seen: 'In a whole country of frogs, a second great bubble has been built to keep the frogs out. One got in. It has a glass case, a rope round it, and a small collar.',
        says: [
          '"It came in by itself. We asked it to leave, and it looked at us. So now it is on the council."',
          '"It has only ever said the one thing. But it was right."',
          '"Please do not tell it about the others."',
        ],
      },
    },
    names: {
      a: ['Sel', 'Mira', 'Oon', 'Hale', 'Vey', 'Lume', 'Isk'],
      b: ['ari', 'enne', 'olin', 'wey', 'anu'],
    },
    known: 'the soft pale layers and the leaf pinned at the collar',
    seen: 'Round houses like great bubbles, each with a green garden pressed up against the glass',
    manner: 'They speak softly, and leave a little room after you have spoken, in case there was more.',
    greet:
      'They wait until the first door has closed behind you, and then open the second. "There," they say. "Now you are here."',
    does: 'Every door is two doors, and one waits between them, a moment, while the air makes up its mind.',
    habit: {
      what: 'breathe',
      word: 'standing quite still, breathing with the garden',
      pose: 'breathe',
      at: 'square',
      who: 'most',
      hours: [
        [6.9, 7.4],
        [17.9, 18.4],
      ],
      rings: {
        7: 'All over the town the vents turn, with a sound like one long breath, and people come out and stand still in it.',
        18: 'The vents turn again. The town breathes out, and for a little while nobody says anything.',
      },
      join: {
        label: 'Stand still and breathe',
        go: 'Breathe',
        note: 'A quarter of an hour. They will remember it.',
        text: 'You stand beside {name} and breathe in when the leaves do. It is slower than you are used to. By the end you have thought of nothing at all, twice.',
      },
    },
    arrive: 'The first door shuts. You wait. It smells of wet earth and lemon leaves. The second door opens.',
    talk: [
      '"You lent me that breath, you know. The fig tree has it now. You will get it back."',
      '"One pane broke, in my mother\'s time. We remember where everybody was standing."',
      '"We do not dislike the weather. We think of it as somebody else\'s."',
      '"This bean is the grandchild of a bean that came here in a pocket."',
      '"Please, both doors. No, not both at once. That is the whole idea."',
    ],
  },
  {
    id: 'curves',
    since: 2,
    ours: 'Curve-builders',
    home: ['hot', 'temperate'],
    stretch: ['wet', 'steppe', 'ashen'],
    no: ['cold'],
    odd: {
      cold: {
        parts: ['packed', ['carved', { of: 'ice' }], ['blocks', { of: 'ice' }]],
        seen: 'The spires, the houses, the bench in the square: all of it is carved of ice, and all of it drips a little at noon.',
        says: [
          '"It melts in the summer, yes. And in the autumn we begin again. How else would one do it?"',
          '"Last year\'s was better on this side. Next year\'s will be better on that one."',
          '"A town that stays up? What would the children do?"',
        ],
      },
      hot: {
        parts: [
          ['carved', { of: 'sand' }],
          ['blocks', { of: 'sand' }],
        ],
        seen: 'The spires, the houses, the gate: the whole town is made of sand, patted smooth. Grown people go about with small buckets.',
        says: [
          '"Is it strong? No! It is sand! Please do not lean on the bank."',
          '"The trick is the water. Not too much. My grandmother used too much, and that is why there is no church."',
          '"When the wind takes it we shall have so much more to build with."',
        ],
      },
    },
    names: {
      a: ['Mont', 'Oliv', 'Ser', 'Bala', 'Rocam', 'Fig', 'Tor'],
      b: ['ella', 'eras', 'uell', 'agosa', 'orra'],
    },
    known: 'the wavy hem with sherds of tile sewn along it, and the trowel',
    seen: 'Tall spires full of holes, no two alike, with scaffolding on them; and not a straight line in the place',
    manner: 'They talk with their hands, and the hands have plaster on them.',
    greet: 'They wave you in under the scaffolding. "Mind the bucket," they say. "Is it finished? No! Thank you for asking!"',
    does: 'No line is straight, and nothing is ever finished: every day everybody adds one piece of broken tile to something.',
    habit: {
      what: 'tile',
      word: 'pressing a piece of broken tile into the long bench, and standing back to look',
      pose: 'tile',
      at: 'square',
      who: 'most',
      hours: [
        [10.2, 10.9],
        [16.4, 17.1],
      ],
      rings: {
        10: 'Somebody breaks a plate, on purpose, and all over the town people put down what they are doing and come to choose a piece.',
        16: 'Another plate. The light is on the bench now, and everybody can see where it wants something.',
      },
      join: {
        label: 'Add a piece of tile',
        go: 'Add it',
        note: 'A quarter of an hour. It will be there when you come back.',
        text: 'You turn the piece round until it wants to be where it is, and press. {name} looks at it for a long time. "Yes," {name} says. "Now it is different." It is at the end of the bench, and it will stay there.',
      },
    },
    arrive:
      'You come in under scaffolding. Somebody up there is singing, and a little dust comes down with it. Every wall is on its way to being something else.',
    talk: [
      '"My grandfather began that spire. My daughter has had a very good idea about the top."',
      '"Straight? Show me one straight thing that is alive."',
      '"We hang chains from a beam and look at them in a mirror. That is the whole of the mathematics."',
      '"When it is finished? I do not know the word. Is it a kind of tile?"',
      '"Nobody drops a plate here. One *launches* a plate."',
    ],
  },
  {
    id: 'finders',
    since: 2,
    ours: 'Finders',
    home: ['steppe', 'ashen'],
    stretch: ['temperate', 'hot', 'cold'],
    no: ['wet'],
    odd: {
      wet: {
        parts: [['museum', { show: 'spoon' }]],
        seen: 'Nobody has ever thrown anything away here: there was never anybody. In the square, behind a rope and under glass, is one spoon.',
        says: [
          '"You have come to see the spoon. Please do not breathe on the spoon."',
          '"We think that there was a person, and that the person had soup. That is as far as we have got. It is thirty volumes."',
          '"There may be a fork. My aunt believed in the fork all her life."',
        ],
      },
      cold: {
        parts: ['packed', 'swept', ['underglass', { of: 'snowball' }]],
        seen: 'Nobody has ever lost anything here but snow, so they have kept the snow: all of it, in heaps by the street with a number on each, and the ten best ones under glass.',
        says: [
          '"No two are alike. We have checked as far as four thousand."',
          '"That one was *thrown*. At my uncle. You can still see where it was surprised."',
          '"In the spring we lose the whole collection. We try not to talk about the spring."',
        ],
      },
    },
    names: {
      a: ['Tatter', 'Pocket', 'Button', 'Kettle', 'Lucky', 'Thimble', 'Second'],
      b: ['finds', 'bright', 'keeps', 'turn', 'and Sons'],
    },
    known: 'the coat made of other coats, and what looks out of its pockets',
    seen: "A great leaning heap of a town with a crow's nest and a hundred flags; and no two doors in it from the same place",
    manner: 'They look at your boots, your bag and your buttons, with real admiration.',
    greet:
      'They shake your hand, and turn it over to see how it is made. "Good," they say. "Very good. You will find something here. Everybody does."',
    does: 'Nothing is rubbish. It is only waiting for somebody to see what it is.',
    habit: {
      what: 'rummage',
      word: 'up to the elbows in the heap, holding things to the light',
      pose: 'rummage',
      at: 'square',
      who: 'most',
      hours: [
        [8.6, 9.3],
        [15.3, 16],
      ],
      rings: {
        8: 'Somebody bangs a pan with another pan: the heap is open, and people come out with things under their arms.',
        15: 'The pan again. Whatever came in today is on the heap now, and nobody is running, but nobody is walking slowly.',
      },
      join: {
        label: 'Bring something useless, and choose something',
        go: 'Choose',
        note: 'A quarter of an hour. They will remember it.',
        text: 'You find a button in your pocket, of no coat you ever had. {name} takes it to the light and calls two others over. From the heap you choose the handle of something. You will know what it is for when you see the rest of it.',
      },
    },
    arrive:
      'You know that gable. You have seen that fin before, on something that flew. It all leans a little, and all of it holds.',
    talk: [
      '"Rubbish? There is no such thing. There is only a thing that has not met the right person."',
      '"That door has been a door in four towns. It says ours is the best one for looking out of."',
      '"I found a key once with no lock. It took me nine years to find the lock."',
      '"The other peoples come here to see their old things. We let them. We even let them touch."',
      '"Look at that kettle. Somebody stopped wanting that kettle. *Imagine.*"',
    ],
  },
];
