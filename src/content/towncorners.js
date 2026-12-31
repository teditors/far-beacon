/* Kinds of town, and what stands between the houses (commission 17; rules/towncorners.js, drawn by view/folk/corners.js).

   townCorners
     chance   how often a town (not a hamlet) is of a kind at all; on the Grand Tour nearly always
     leans    how often each people chooses which: see kinds
     kinds    { id, plan (rules/townplan.js), from (the smallest size that has room for it), no (lands it cannot be in),
                seen: for the elder, after the others about the town; come: as you first walk into it }
     seats    how many places to sit there are, by the size of the town
     sit      what one sees from a bench, by what it looks at; {people} is whose town it is. Any: whatever it looks at
     read     by people: what is written on their walls, one after another */
export default {
  townCorners: {
    chance: 0.55,
    leans: {
      burghers: { quay: 3, river: 3, court: 2 },
      daykeepers: { wall: 3, court: 2 },
      afronauts: { landing: 4, garden: 1 },
      domes: { garden: 4, court: 1 },
      curves: { garden: 2, wall: 2, quay: 2 },
      finders: { wall: 2, quay: 3, river: 2 },
    },
    kinds: [
      {
        id: 'quay',
        from: 'village',
        plan: 'lanes',
        no: ['ashen'],
        seen: 'The harbour was dug before there was a boat, by people who were quite sure.',
        come: 'There is a harbour here, with boats in it. The nearest sea is a long way off, and nobody seems to mind.',
      },
      {
        id: 'river',
        from: 'village',
        plan: 'lanes',
        no: [],
        seen: 'The water comes in under one arch and goes out under another. The best addresses are on the bridge.',
        come: 'Water runs straight through the town, and there are houses standing on the bridge, leaning out to look at it.',
      },
      {
        id: 'court',
        from: 'village',
        plan: 'ring',
        no: [],
        seen: 'Everyone here lives round one garden. One walks round it under the arches, slowly, and in the end always the same way.',
        come: 'It grows quiet. There is an arcade all round the square, and in the middle of it a garden, and somebody has just raked the path.',
      },
      {
        id: 'garden',
        from: 'village',
        plan: 'garden',
        no: [],
        seen: 'Every house has its own garden, and every garden its own opinion about the garden beside it.',
        come: 'You take it for a park at first, and then you see that people live in it.',
      },
      {
        id: 'wall',
        from: 'village',
        plan: 'lanes',
        no: [],
        seen: 'The wall was here before the town. It never went round anything. It is not known on which side of it one is safe.',
        come: 'One long wall goes right through the town and out at the other side. Everything that anybody ever wanted to say is on it.',
      },
      {
        id: 'landing',
        from: 'town',
        plan: 'ring',
        no: [],
        seen: 'The middle is kept free for the next ship. We know about the well. It has been on the agenda for four hundred years.',
        come: 'The square is painted in rings, with lamps in the ground, and nobody has built on it. They are keeping a place for somebody.',
      },
    ],
    seats: { hamlet: 1, village: 2, town: 4, city: 6 },
    sit: {
      any: [
        'You sit. Somebody goes by with a ladder, and a while later the same way with a longer one.',
        'You sit until you know the names of two dogs.',
        'You sit. The shadow of a roof comes as far as your feet, and considers.',
        'You sit, and nothing happens, very well.',
        'You sit. A child looks at you, sits down beside you, looks at what you are looking at, and goes away satisfied.',
        'You sit, and the town goes on without you, which is what you had hoped to see.',
      ],
      night: [
        'You sit. One after another the windows go out, and then one comes on again.',
        'You sit in the dark, and hear somebody practising something, quietly, the same four notes.',
      ],
      statue: [
        'You look at the statue. From here it looks as if it were about to say something, and thinks better of it.',
        'You look at the statue. Somebody has given it a scarf.',
        'You look at the statue for so long that when you get up you nod to it.',
      ],
      fountain: [
        'You watch the water. It never does the same thing twice, and always looks as if it had.',
        'You sit by the water. A bird has a bath, badly, and is pleased with it.',
        'You listen to the water until you cannot hear it any more, and then somebody speaks, and there it is again.',
      ],
      tree: [
        'You sit under the tree. It has been leaned on in exactly this place by a great many people.',
        'You look up into the tree until it stops being a tree and is only green, in a great many places.',
      ],
      water: [
        'You sit by the water, and your feet would like to be in it.',
        'You look at the boats. One of them is called Later.',
        'A leaf comes down the water, turns round twice in front of you, and goes on.',
      ],
      garden: [
        'You sit by the hedge. On the other side of it somebody is talking to a tomato.',
        'You sit among the beds. A bee comes, looks into your cup, and has seen better.',
      ],
      lights: [
        'You sit and look up, like everybody here. It is catching.',
        'You sit at the edge of the rings. The man beside you says: "Any time now." He has brought sandwiches.',
      ],
    },
    read: {
      burghers: [
        'Cut in small neat letters: NO BALL GAMES. Under it, smaller: except the usual one.',
        'A list of everybody who gave a stone for this wall, in the order of how large it was.',
        'A mark, and beside it: So high stood the water. Far above it another: And here, had we not been quick.',
        'It says: Whoever has my rake, I know who you are, and I have your bucket.',
      ],
      daykeepers: [
        'A row of days, each with its face. One has been rubbed smooth by hands: it is somebody’s, and they come by.',
        'The sign for rain, the sign for house, the sign for rain, the sign for boat. It is a short story, and a true one.',
        'Here are four hundred years of eclipses that were expected, and beside each a small hand for "it came".',
        'It says when this wall will fall down. There is still time for a coffee.',
      ],
      afronauts: [
        'Painted in gold: WE ARE NOT FROM HERE. Under it, by another hand: Speak for yourself, I was born on Tuesday, next to the baker.',
        'The names of all the ships, and the names of all the songs, and you cannot tell which list is which.',
        'A star map. An arrow says: You were here.',
        'A circle, and in it a smaller circle, and in it a very small one: if you put your ear to it there is a bass line.',
      ],
      domes: [
        'A list of what was planted here, and what became of it. Nearly everything says: tall.',
        'It says: This wall is grown, not built. Please do not lean on it before Thursday.',
        'Marks of children’s heights, and beside each child a bean of the same year. The beans win.',
        'It says: IF YOU CAN READ THIS THE GLASS IS CLEAN.',
      ],
      curves: [
        'In broken plate: there is no straight line in this sentence, and no end to it either, as it goes on round the',
        'A poem in tiles. Two are missing. It is better so.',
        'Somebody has written the word sea in eleven blues.',
        'It says in tiles, low down, for whoever is small: this is the best wall. It is.',
      ],
      finders: [
        'LOST: one glove, left. Under it: FOUND: one glove, right. They have been hanging here side by side for years.',
        'Forty doors have been built into this wall. On one of them it says: not this one.',
        'It says: SWAP. One good chair for something I have not thought of.',
        'A great many keys on nails, and over them: Yours? Then why are you reading this instead of going home?',
      ],
    },
    labels: { sit: 'Sit down here', sitHint: '30 min', read: 'Read what is on the wall', readHint: '' },
  },
};
