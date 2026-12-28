/* The people of the towns (commission 11): who lives in a house, what they do, when, and what they say. Read by
   src/rules/residents.js. Everybody is made from the seed; nothing here is stored but what passes between them and you.

   names      more given names, by how a people's own names sound (soft or hard)
   trades     what a grown person does: [w] how often, where they work ('home', 'smithy', 'well', 'square', 'street',
              'gate', 'away' in the fields, 'inn', 'temple'), the pose they work in, the signs of the lost people their
              work may have taught them, what they like to be given, and lines only they say
   keepers    the same for the people whose doors were always there: the innkeeper, the merchant, the smith...
   hours      when each keeper's door is open, [from, to]
   trust      how a person feels about you, in words: at least `at` points, and how they greet you
   say        lines by what is going on; {name} the speaker, {kin} "my sister Tam", {town}, {food}, {trade}, {beast},
              {trouble}; each is short enough for a phone
   ask, wake  what is said when you ask of their signs, and when you wake them */
export default {
  residents: {
    names: {
      soft: 'Ansel Bree Calla Dov Elin Faye Garin Hester Ivo Jessa Kit Linnet Mabry Nell Oren Perrin Quill Rowan Sorrel Tansy Una Verity Wren Yarrow Arlo Bettany Cass Della Emmer Fern Gale Hollis Isolde Jory Lark Maud Nessa Orla Piers Rue'.split(
        ' ',
      ),
      hard: 'Arn Brakka Dorn Edrik Frode Gudrun Harl Inga Jorun Kettil Lodd Magda Nord Odd Ragna Skarn Torva Ulric Varg Wulla Berit Drog Eskil Gorm Hakka Ivar Krag Marta Njal Osk Rurik Sten Thorga Ursa Vigdis Yrsa Bram Dagmar Holt Runa'.split(
        ' ',
      ),
    },
    trades: [
      {
        id: 'mason',
        name: 'a mason',
        w: 3,
        where: 'street',
        pose: 'work',
        signs: ['stone', 'one', 'two', 'three', 'four', 'five'],
        likes: ['hammer', 'bread'],
        say: [
          '"Good stone, this. Better than what I am paid for."',
          '"Every block in the old ruins is numbered. We still count the way they did, us masons."',
          '"A wall wants patience. Most walls I mend were built without."',
        ],
      },
      {
        id: 'fisher',
        name: 'a fisher',
        w: 2,
        where: 'away',
        pose: 'carry',
        signs: ['water', 'foul'],
        likes: ['net', 'bread'],
        say: [
          '"Nothing bites at noon. Me included."',
          '"You learn to read water before you learn to read people."',
          '"My line broke on something big. It is always something big."',
        ],
      },
      {
        id: 'farmer',
        name: 'a farmer',
        w: 5,
        where: 'away',
        pose: 'carry',
        signs: ['grain', 'sun'],
        likes: ['jug', 'cheese'],
        say: [
          '"The field does not care what day it is."',
          '"Turned up one of their jars with the plough. Empty. They are always empty."',
          '"If it rains I will complain, and if it does not I will starve, so I will complain."',
        ],
      },
      {
        id: 'goatherd',
        name: 'a goatherd',
        w: 3,
        where: 'away',
        pose: 'stand',
        signs: ['hill', 'beast'],
        likes: ['cheese', 'flute'],
        say: [
          '"Count them out, count them in. One is always early to supper."',
          '"The goats will not graze near a standing stone. I do not argue with goats."',
          '"From the top pasture you can see three days of walking. It never looks far."',
        ],
      },
      {
        id: 'weaver',
        name: 'a weaver',
        w: 3,
        where: 'home',
        pose: 'work',
        signs: ['house', 'door'],
        likes: ['yarn', 'spindle'],
        say: [
          '"The pattern was my grandmother’s, and hers before. Nobody knows what it is of."',
          '"Mind the loom. It has opinions."',
          '"That cloak of yours was made in a hurry. I can always tell."',
        ],
      },
      {
        id: 'potter',
        name: 'a potter',
        w: 2,
        where: 'home',
        pose: 'work',
        signs: ['fire', 'gift'],
        likes: ['vase', 'apple'],
        say: [
          '"One in five cracks. You never find out which until you love it."',
          '"They cut signs into wet clay, the old people. I have copied one or two. They look well on a jug."',
        ],
      },
      {
        id: 'carter',
        name: 'a carter',
        w: 3,
        where: 'gate',
        pose: 'stand',
        signs: ['road', 'go'],
        likes: ['rope', 'bottle'],
        say: [
          '"The road out is shorter than the road back. Ask any mule."',
          '"There are stones by the old road with the same mark on every one. I turn left at the third."',
          '"I carried a bed over the pass once. Never again. I slept in it twice on the way."',
        ],
      },
      {
        id: 'gravedigger',
        name: 'a gravedigger',
        w: 1,
        where: 'square',
        pose: 'work',
        signs: ['dead', 'under'],
        likes: ['candle', 'bottle'],
        say: [
          '"Quiet work. Nobody has ever sent anything back."',
          '"I have dug up older graves than ours. They put a flat stone over, the same as we do."',
        ],
      },
      {
        id: 'hunter',
        name: 'a hunter',
        w: 2,
        where: 'away',
        pose: 'stand',
        signs: ['beast', 'fear'],
        likes: ['knife', 'candle'],
        say: [
          '"Watch the {beast}. When they go quiet, so do I."',
          '"You walk like someone who wants to be heard."',
          '"I leave the big one alone. There is always a big one."',
        ],
      },
      {
        id: 'washer',
        name: 'a washer',
        w: 2,
        where: 'well',
        pose: 'work',
        signs: ['water', 'bad'],
        likes: ['basket', 'apple'],
        say: [
          '"You learn everything about a town from its shirts."',
          '"There is a sign on the kerb of this well. It has worn my knuckles for twenty years."',
        ],
      },
      {
        id: 'candler',
        name: 'a candlemaker',
        w: 2,
        where: 'home',
        pose: 'work',
        signs: ['moon', 'fire'],
        likes: ['candle', 'honey'],
        say: ['"Short days, good trade."', '"You smell of rain. I smell of tallow. Neither of us can help it."'],
      },
      {
        id: 'watch',
        name: 'the watch',
        w: 0,
        where: 'watch',
        pose: 'stand',
        signs: ['keeper', 'door'],
        likes: ['lamp', 'bread'],
        say: [
          '"Nothing happens at night. I make sure of it."',
          '"I know every step on these stones. Yours are new."',
          '"All well. That is most of the job, saying that."',
        ],
      },
    ],
    // the old have done their work
    elders: [
      {
        id: 'old',
        name: 'old folk',
        where: 'home',
        pose: 'sit',
        signs: ['moon', 'sun', 'person', 'child'],
        likes: ['candle', 'cheese'],
        say: [
          '"I have been cold since before you were born. Shut the door."',
          '"There was a rhyme for the old signs. I have half of it still."',
          '"Everyone who sat at this table is out there now, under a stone or over a hill."',
          '"I say what I like. It is the only trade I have left."',
        ],
      },
    ],
    children: {
      likes: ['toy', 'doll', 'apple'],
      games: ['chasing a hoop', 'drawing in the dust', 'being a wolf', 'counting stones', 'hiding, badly'],
      say: [
        '"Are you a real traveller? You are quite dirty."',
        '"I can count to forty. Do you want to hear?"',
        '"We found a stone with marks on. {kin} says leave it be."',
        '"I am going to walk to the end of the world. After supper."',
        '"What is in your pack? Is it a sword? Is it bread?"',
        '"There is a cat but it is not ours. It says it is."',
        '"I lost a tooth. It was not my fault."',
      ],
    },
    keepers: {
      elder: {
        name: 'the elder',
        signs: ['not', 'person'],
        likes: ['book', 'candle'],
        pose: 'sit',
        say: [
          '"Ask at the table, not in the doorway. We are not animals."',
          '"I was chosen because I was the last to leave the room."',
        ],
      },
      inn: {
        name: 'the innkeeper',
        signs: ['house', 'gift'],
        likes: ['bottle', 'cheese'],
        pose: 'stand',
        say: [
          '"Everyone comes through here. Half of them pay."',
          '"Stew. It is always stew. It was a good stew once and we have kept it going."',
        ],
      },
      shop: {
        name: 'the merchant',
        signs: ['gift', 'one', 'two', 'three'],
        likes: ['ring', 'scales'],
        pose: 'stand',
        say: [
          '"Everything here has a price. Most of it is reasonable."',
          '"I buy from the ruins. I do not go to the ruins. That is the trade."',
        ],
      },
      healer: {
        name: 'the healer',
        signs: ['bad', 'water'],
        likes: ['herbs', 'mushroom'],
        pose: 'work',
        say: ['"Boil it. Whatever it is, boil it."', '"People come when it is late. They always come when it is late."'],
      },
      temple: {
        name: 'the priest',
        signs: ['fire', 'fear'],
        likes: ['candle', 'holy'],
        pose: 'stand',
        say: [
          '"Sit as long as you want. Nobody will ask you for anything until you stand up."',
          '"The old people had other gods, or the same ones with other names."',
        ],
      },
      trainer: {
        name: 'the old campaigner',
        signs: ['fear', 'keeper'],
        likes: ['helmet', 'bottle'],
        pose: 'stand',
        say: ['"Feet first. Then hands. Then pride, last of all."', '"I have all my fingers. That is my whole boast."'],
      },
      smith: {
        name: 'the smith',
        signs: ['fire', 'stone'],
        likes: ['horseshoe', 'cheese'],
        pose: 'work',
        say: ['"Talk louder."', '"Their iron was better. I melt it down, and I am sorry every time."'],
      },
      mapmaker: {
        name: 'the mapmaker',
        signs: ['east', 'west', 'north', 'south', 'road'],
        likes: ['inkpot', 'map'],
        pose: 'work',
        say: [
          '"Do not lean on that. That is the coast."',
          '"They put a mark for each quarter of the sky. I only know them because I copied them wrong first."',
        ],
      },
      stable: {
        name: 'the stablehand',
        signs: ['beast', 'road'],
        likes: ['horseshoe', 'apple'],
        pose: 'work',
        say: ['"That one bites. That one is plotting."', '"Mules know where the water is. Nobody asks them."'],
      },
    },
    hours: {
      elder: [8, 20],
      inn: [0, 24],
      shop: [7, 20],
      healer: [7.5, 19],
      temple: [6, 20],
      trainer: [8, 18],
      smith: [7, 18],
      mapmaker: [9, 18],
      stable: [6, 19],
    },
    trust: [
      { at: -99, id: 'shut', text: 'will not talk to you.' },
      { at: -2, id: 'cold', text: 'do not trust you.' },
      { at: 0, id: 'stranger', text: 'do not know you.' },
      { at: 2, id: 'known', text: 'know your face.' },
      { at: 5, id: 'liked', text: 'are glad to see you.' },
      { at: 9, id: 'friend', text: 'would trust you with the key.' },
    ],
    say: {
      shut: ['They look past you.', '"No."', '"I have nothing to say to you."', 'They turn their back and wait for you to go.'],
      cold: [
        '"I know who you are. Keep your hands where I can see them."',
        '"Say it, and then go."',
        '"People talk, you know. About you, mostly."',
      ],
      stranger: [
        '"Do I know you?"',
        '"You are not from {town}."',
        '"Another traveller. Wipe your feet."',
        '"Lost, are you? They usually are."',
        '"You came across that country on foot?"',
        '"Mm?"',
      ],
      known: [
        '"You again."',
        '"Still alive, then."',
        '"Back in {town}. It does that to people."',
        '"I told {kin} about you."',
        '"The walker. Good."',
      ],
      liked: [
        '"There you are! Sit, sit."',
        '"{kin} was asking after you."',
        '"You look thin. Are you eating?"',
        '"Good. I was hoping it was you."',
      ],
      friend: [
        '"Come in, come in. You do not need to knock."',
        '"I kept you a place."',
        '"I was worried. Do not tell anyone."',
        '"You are as good as family, and I would know, I have plenty."',
      ],
      again: ['"Back so soon?"', '"You have only just gone out."', '"Did you forget something?"', '"Yes, yes. Still here."'],
      before: [
        '"One came before you with that same notebook. I hope you walk better than they did."',
        '"That pack. I have seen that pack, on someone else."',
      ],
      // by what they are doing when you come up
      meal: [
        '"You have caught us at the table."',
        '"There is a bowl if you want one."',
        'They talk around a mouthful.',
        '"Eat first. Then ask."',
      ],
      hearth: ['"Pull up a stool."', '"This is the good hour of the day."', 'The fire settles. Nobody hurries.'],
      walk: ['"Walk with me, I am late."', '"Can it be short?"'],
      well: ['"Mind the bucket."', '"Everyone meets at the well. Even you."'],
      inn: ['"First one of the evening. Do not count the others."', '"Shh. {kin} thinks I am at the well."'],
      play: ['They stop their game to look at you.'],
      // by the hour, the weather, the season
      dawn: ['"Early, are you not?"', '"The bread is not even up."'],
      night: ['"It is late to be about."', '"Keep your voice down. People are asleep."'],
      storm: [
        '"Listen to it. I would not put a dog out in this."',
        '"It will have the roof off the store again."',
        '"Stay in. The road will be there after."',
      ],
      clouds: ['"My knee says rain. My knee is usually right."', '"I do not like that sky."'],
      fair: [
        '"A good drying day."',
        '"I will not say it is fine. You say it, and then it is not."',
        '"You could see the edge of the world today."',
      ],
      lean: ['"It is a lean year. We are counting the sacks."', '"If you have food to sell, do not shout about it."'],
      frost: [
        '"Bring wood when you can. Nobody here will say no to wood."',
        '"I have worn everything I own since the first frost."',
      ],
      dry: [
        '"The well is lower than last year. We do not say so in front of the children."',
        '"Save your water. I mean it."',
        '"I washed in a cup this morning. The same cup I drink from."',
        '"It will rain. I have said so every day since spring."',
      ],
      // the great trouble, while it lasts and after
      trouble: [
        '"You have heard what the elder says. I try not to think about it after dark."',
        '"Is it true you are going to do something about it?"',
        '"We all lie awake. We just do not all say so."',
      ],
      mended: [
        '"You did it. I still do not know what to say to you."',
        '"They will put your name on something. Get used to it."',
        '"I slept the whole night. The whole night!"',
      ],
      family: [
        '"That is {kin}, over there. Do not believe a word."',
        '"{kin} has a cough again."',
        '"{kin} wants to see the world. I say, start with the washing."',
        '"{kin} makes the better bread. I make the better excuses."',
        '"I promised {kin} I would be home before dark."',
      ],
      alone: ['"There were more of us in this house once."', '"I like the quiet. I got used to it, anyway."'],
      gossip: [
        '"{other} has not paid for that goat."',
        '"{other} talks in the night. You can hear it from the street."',
        '"Ask {other} about the signs. Not me. {other} knows a few."',
        '"{other} is kinder than they look. Do not say I said so."',
      ],
      robbed: [
        '"Something has gone from our house. We are not saying who."',
        '"I count the spoons now. I never used to count the spoons."',
      ],
      knower: ['"{other} knows a sign or two of the old people. Be polite."', '"If it is their marks you want, try {other}."'],
    },
    ask: {
      stranger: ['"What signs? I do not know you."', '"Those marks? Ask me when I know who I am talking to."'],
      hint: 'They might tell you, once they know you.',
      give: [
        '"That one? I have known that one since I could stand. Look."',
        '"Give it here. My mother showed me this."',
        '"We use it still. Nobody told you?"',
      ],
      done: ['"That is all I ever learned of it."'],
      none: ['"I never learned any of it."'],
    },
    wake: [
      'A long silence, then a bolt. "Do you know what hour it is?"',
      'A light moves behind the shutter. "This had better be blood or fire."',
      '"All right. All right! I am up."',
    ],
    thanks: [
      '"For me? Well."',
      '"You did not have to. I am glad you did."',
      '"I will find a use for it before you are out of the gate."',
      '"Now I will have to be nice to you."',
    ],
    thanksChild: ['"For ME?"', 'They run off with it, then run back. "Thank you."'],
    wood: ['"Wood! Put it by the fire. You will want paying."', '"That is tonight taken care of. Thank you."'],
    // theft (rules/crime.js): what is said when you are seen, by how, and when a thing comes home
    crime: {
      looking: [
        '{who} has stopped talking. "Put the {thing} down."',
        '{who} is looking at your hand, and at the {thing} in it. "That is ours."',
        '"I was going to offer you supper," says {who}. They are looking at the {thing}.',
      ],
      window: [
        'A knock on the glass. {who} is looking in at you, and at the {thing}.',
        '{who} has stopped in the street, and is pointing at the {thing} in your hand.',
        '"Hoy!" It is {who}, at the window. "That {thing} is not yours!"',
      ],
      woke: [
        'A board creaks. {who} sits up in bed and looks at you, and at the {thing}.',
        '"Who is that?" {who} is awake. You are holding the {thing}.',
        '{who} opens one eye, then the other. "Put it back," they say, quite calmly.',
      ],
      child: [
        '{who} looks at the {thing} in your hand, and then at you. "Is that yours?"',
        '"We are not allowed to touch the {thing}," says {who}.',
        '{who} says nothing, and goes to fetch somebody.',
      ],
      back: [
        '"I wondered where that had got to." A long look. "Thank you for bringing it."',
        '"Well. You came back with it. Most would not."',
        'They hold it a while. "We will say it was borrowed."',
      ],
    },
    // what a friend tells you at last
    secrets: [
      'the inn waters the ale and everyone knows',
      'the elder cannot read, and has never said so',
      'the shop’s scales are kind to the shop',
      'there is a loose stone by the well with nothing under it, and the children guard it',
      'somebody in this street is in love and has told no one',
    ],
  },
};
