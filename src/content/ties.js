/* Where the lost people's script and the people of the towns meet (commission 11). Read by rules/ties.js, which makes a
   few of these for each world out of who lives there and what is really cut in the country round them.

   Text may use {who} (the one who speaks), {other}, {town}, {ruin} (the lost people's kind of building), {way} (from the
   town's gate), {kin} and what each kind of tie names itself. said: lines by what is asked; talk: what the town says of it */
export default {
  ties: {
    most: { town: 2, other: 0.5, hamlet: 0.25 }, // how many in the story's town, and the chance of one in another
    // the old rhyme: each picture round a sealed door, as somebody's grandmother put it
    rhyme: {
      hours: [18, 23.5],
      words: {
        sun: 'the lamp that wants no oil',
        moon: 'the plate that is eaten and grows back',
        tree: 'the lady with her arms up',
        hill: 'the giant who never gets out of bed',
        house: 'the box that eats a family at night',
        fire: 'the dog that must be fed or dies',
        person: 'the one who walks on two',
        stone: 'the loaf nobody can cut',
        gift: 'the fat jug that rings',
        water: 'the glass you can fall into',
        grain: 'the beard that grows in fields',
        road: 'the ribbon with two ends',
        beast: 'the one who does not knock',
      },
      verse: 'First touch {a}; then touch {b}; and last of all {c}.',
      not: ' But {d}, oh, let it be.',
      say: '{who} looks into the fire and sings it low: "{verse}" Then: "My grandmother had it from hers. It goes with the shut door in the {ruin}, {way} of the town."',
      early: '"That one? It is an evening song. Come when the lamps are lit."',
      talk: '"Old {who} sings a thing of an evening. Something about touching this and then that. Nobody knows what it is for."',
    },
    // a sign over a family's door
    lintel: {
      ask: [
        '"It was there when my great-grandfather came. Nobody has ever been able to read it."',
        '"We whitewash round it. It would be bad luck to whitewash over it."',
        '"My mother said it is a blessing. Her mother said it is a curse. That is all I know."',
      ],
      talk: '"There is old writing over {who}’s door. They would give a good deal to know what it says."',
      kinds: [
        {
          id: 'gift',
          t: ['gift', 'under', 'door'],
          text: 'Something was left under the door.',
          done: '{who} looks at you, then at the doorstep, then fetches a bar. Under the step is a pot. They count it out on the table and push a third of it across to you: {coin} coin, and {item}.',
        },
        {
          id: 'water',
          t: ['water', 'under', 'house'],
          text: 'There is water under the house.',
          done: '{who} has the floor up before you have finished. An hour later there is a wet black hole, and then a bucket, and then the whole street. They fill your skins first.',
        },
        {
          id: 'keeper',
          t: ['keeper', 'house', 'not', 'fear'],
          text: 'A keeper’s house. Do not be afraid.',
          done: '"Keepers," says {who}. "We were the keepers." They sit down. After a while they show you signs their mother used to draw in the flour, and never explained.',
        },
      ],
    },
    // a stone in both tongues, in a private room
    stone: {
      price: 25,
      signs: 8,
      from: [
        'person',
        'under',
        'house',
        'not',
        'open',
        'road',
        'fear',
        'keeper',
        'building',
        'east',
        'west',
        'north',
        'south',
        'cave',
        'bad',
        'child',
      ],
      ask: '"Who told you about that?" A pause. "It is not a thing I show. Half of it is their writing, and half is ours. It cost my father a house."',
      leave: '"You, yes. It is in the back room. Take your time."',
      paid: '{who} puts the coin away before saying, "The back room. Do not touch it."',
      swap: '{who} turns it to the light for a long while. "Theirs," they say. "Go on through. Look as long as you like."',
      barred: '{who} steps between you and the stone. "Not that. That is not for visitors."',
      wake: 0.3, // the chance that taking the key wakes its owner
      shut: 'An iron shutter is over the stone, and it is locked. {who} will have the key.',
      woke: 'The key rings against its nail. "Out," says {who}, sitting up. "Out of my house."',
      copied: 'The same words twice, in their writing and in ours. You copy them down.',
      talk: '"{who} has a stone with two kinds of writing on it, in the back room. Ask to see it and they change the subject."',
    },
    // a family that does not know where it came from, and a grave with its sign
    grave: {
      names: [
        ['moon', 'child'],
        ['stone', 'child'],
        ['water', 'child'],
        ['fire', 'child'],
        ['tree', 'child'],
        ['sun', 'child'],
      ],
      ask: [
        '"That is our mark. We put it on the bread, and on the boat, and over the door. I could not tell you why."',
        '"It is just our mark. Everybody has one. Nobody else has that one."',
      ],
      uncle: '"My uncle said there is a stone out in the country that has it too, {way} of the town."',
      over: 'The mark of this house: {name}.',
      text: 'Here lie the people of {name}. They came from the {ruin}, {way} of here.',
      done: '{who} asks you to say it again. Then they call the rest of the house in, and you say it a third time. "{name}," says {who}. "So that is what it means." By evening the whole of {town} knows where they are from, and who read it to them. "They will have left something there," says {who}. "It is yours if you find it."',
      talk: '"{who}’s people put the same two signs on everything. Ask them why and they shrug."',
    },
    // two who each know half of a thing, and have not spoken for years
    halves: {
      years: ['four', 'six', 'seven', 'nine', 'eleven', 'twenty'],
      over: ['a goat', 'a boat', 'a wall', 'a wedding', 'a borrowed ladder', 'a song, of all things', 'whose turn it was'],
      cold: '"{other}? We do not speak. {years} years now. It was over {over}."',
      a: '"We found something once, {other} and I, before all that. A flat stone with a sign on it. It was near the {ruin} that is {way} of the town. Where, exactly, {other} would remember. I will not be asking."',
      b: '"There was a flat stone, yes, with a sign on it. Under {cover}, {way} of the door of some old {ruin}. Which one, only {other} could tell you, and {other} can keep it."',
      both: 'You put what {who} said beside what {other} said, and there it is: {ruin} and stone, both. It is on your map.',
      word: '{who} says nothing for a while. "{other} said that?" They get their coat. When you next look out they are standing in the street together, not saying much.',
      talk: '"{who} and {other} have not spoken for {years} years. They used to go out to the ruins together, those two."',
    },
  },
};
