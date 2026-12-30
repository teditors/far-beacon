/* Company on the road (commission 13): somebody from a town who comes with you for a while. Rules: rules/company.js.
   days, wage   how long they come for, and what it costs, by how well they know you (levels of residents.js, 2 to 5)
   more         what having them along does, whoever they are (they drink; and two sleep better than one)
   callings     who will come, by their trade: does (words), mods while they are with you, `skill` (what they see to:
                rules/company.js), wishes (kinds of place they would like to see), minds (what they do not care for)
   says         what they say, and when. {name}, {dir}, {what}, {town}, {place} are filled in.
   What follows is read by rules/companions.js:
   thinks       what they make of what you do: { n: how much, text }, each once a day. A calling may think otherwise (its own `thinks`).
                At `warn` they say so, at `leave` they go; what is left of it goes home with them
   hurt         a blow meant for you that they take, how it is seen to, and what comes of it if it is not
   astray       how they are lost in bad weather, and found again
   owes         somebody you have saved, who comes from a town and has a few days to give you
   lives        those who come to live at your home, and what each does there while you are away (`by`: the callings' skill)
   lost         what is said when one of them has died on the road */
export default {
  company: {
    days: 3,
    wage: { 2: 4, 3: 3, 4: 2, 5: 0 },
    quiet: 100, // minutes between one remark and the next
    more: [
      { stat: 'waterDrain', op: 'mul', value: 1.25 },
      { stat: 'restGain', op: 'mul', value: 1.15 },
    ],
    callings: [
      {
        id: 'way',
        jobs: ['goatherd', 'carter'],
        does: 'know the way in any weather, and the easy line up a hill',
        skill: 'way',
        mods: [
          { stat: 'moveTime.hill', op: 'mul', value: 0.8 },
          { stat: 'moveTime.mountain', op: 'mul', value: 0.8 },
        ],
        wishes: ['beacon', 'shrine'],
        minds: 'forest',
        mind: '"I cannot see the sky in here. I do not like a place where I cannot see the sky."',
        thinks: {
          game: { n: -3, text: '"It was only eating grass." {name} walks behind you for an hour after that.' },
        },
        first: '"Left of the big stone, then down. There is always a down."',
      },
      {
        id: 'stone',
        jobs: ['mason'],
        does: 'find the way into a ruin in half the time, and read you some of what is cut there',
        skill: 'stone',
        mods: [{ stat: 'searchTime', op: 'mul', value: 0.5 }],
        wishes: ['ruin', 'vault'],
        minds: 'night',
        mind: '"We could do this in daylight. People do."',
        thinks: {
          theft: { n: -3, text: '"I have worked in that house. I know what they have, and now I know what they have not."' },
          signs: { n: 1, text: '"So that is what it says. My grandfather used to pat that one for luck."' },
        },
        first: '"I have mended walls all my life. It will be good to look at some that nobody can mend."',
      },
      {
        id: 'beasts',
        jobs: ['hunter'],
        does: 'know what is about before it knows you are',
        skill: 'beasts',
        mods: [],
        wishes: ['cave', 'den'],
        minds: 'town',
        mind: '"Too many doors. Let us not be long."',
        thinks: {
          kill: { n: 0, text: '"Clean. Take the hide, or it was for nothing."' },
          game: { n: 0, text: '"One is supper. Two would be a habit."' },
          spared: { n: 2, text: '"You let it go. Good. It will remember that, and so will I."' },
        },
        first: '"Put your feet where I put mine. No. Where I put mine."',
      },
      {
        id: 'water',
        jobs: ['fisher'],
        does: 'can tell sweet water from foul by looking at it',
        skill: 'water',
        mods: [],
        wishes: ['spring', 'shrine'],
        minds: 'mountain',
        mind: '"Water has the sense to go round these."',
        thinks: {
          dry: { n: -2, text: '"You walk away from water as if there would always be more of it."' },
        },
        first: '"I have never been further than I could row. Well, then."',
      },
      {
        id: 'mend',
        jobs: ['washer'],
        does: 'see a fever coming a day before you do, and know what to put on a bite',
        skill: 'mend',
        mods: [{ stat: 'expose', op: 'mul', value: 0.55 }],
        wishes: ['shrine', 'spring'],
        minds: 'night',
        mind: '"Night air. I have washed the shirts of people who liked night air."',
        thinks: {
          left: { n: -4, text: '"I would have gone. You might have asked me. I would have gone."' },
        },
        first: '"Let me see your hands. Hm. And you sleep in those boots? Well, we shall see what can be done."',
      },
      {
        id: 'song',
        jobs: ['candler'],
        does: 'sing on the bad nights, and always have a light',
        skill: 'song',
        mods: [{ stat: 'nightSight', op: 'add', value: 1 }],
        wishes: ['beacon', 'cave'],
        minds: 'mountain',
        mind: '"I have no breath for singing up here. Nor for this."',
        first: '"I have brought forty candles and one long song. We shall run out of the candles first."',
      },
    ],
    ask: {
      label: 'Ask them to come with you a while',
      terms: '"{days} days, then. {pay} And if we should pass {wish}, I would like to see it."',
      paid: '{pay} coin, and half of what you drink.',
      free: 'Keep your coin. Half of what you drink.',
      go: 'Set out together',
      note: 'They {does}. They will not go below ground.',
      busy: '"You have company already. I would only be in the way."',
      poor: '"Come back when you can pay for it. I have a table to keep."',
      off: 'They put a few things in a bag, look round once, and come out after you.',
    },
    wish: {
      beacon: 'a beacon',
      shrine: 'a shrine',
      ruin: 'one of the old ruins',
      vault: 'the locked place',
      cave: 'a good cave',
      den: 'where a big one sleeps',
      spring: 'a spring nobody has named',
    },
    thinks: {
      warn: -3,
      leave: -5,
      warned: '"One more like that," says {name}, "and I go home by myself."',
      left: '{name} has stopped walking. "No. I am going back." You watch until the road bends.',
      deeds: {
        kill: { n: -1, text: '"That is done, then." {name} does not look at it.' },
        game: { n: -1, text: '{name} looks at it lying there. "It had seen us. It could have run."' },
        spared: { n: 1, text: '"That was well done," says {name}. "Nobody will believe me."' },
        saved: { n: 4, text: '{name} says nothing for a mile, and then: "I shall tell them at home what you did."' },
        left: {
          n: -3,
          text: '"We could have gone," says {name}. That is all. It is said several times that day, without words.',
        },
        theft: { n: -2, text: '{name} has seen what you put in your pack, and whose it was, and looks at the road.' },
        dry: { n: -1, text: '"We are out? Out of all of it?" {name} shakes the skin beside one ear, to be sure.' },
      },
    },
    hurt: {
      chance: 0.33, // for each time you are hit, that it is they who are hit instead (and half of it comes back to you)
      again: 0.35, // the same when they are hurt already; and that is the end of them
      least: 2,
      took: '{name} is between you and it, and takes the worst of that.',
      after:
        '{name} sits down, a little too carefully. "It is nothing." It wants seeing to. They would not stand another like it.',
      mods: [{ stat: 'moveTime', op: 'mul', value: 1.15 }], // you go at their pace
      see: { label: 'See to the wound', herb: '1 herb, 20 min', kit: '{what}, 20 min', none: '4 h, by a fire' },
      seen: '"It is nothing." It is not nothing. You clean it, and bind it, and it is less.',
      heals: 24,
      well: '{name} has thrown the bandage into the fire. "There. That is that."',
      worse: { hours: 24, text: '{name} has stopped saying that it is nothing.' },
      goes: {
        hours: 60,
        text: 'In the morning {name} cannot go on with you. "It is not far, the other way. I will be slow, but I will be there."',
      },
      note: 'They are hurt, and would not stand another blow.',
      bound: 'They are hurt, and mending.',
      dies: '{name} goes down, and does not get up. When it is over you go back, and pile stones, the largest you can lift, until your hands will not close.',
      yours:
        '"Your head," says {name}. "Sit. When did you last look at yourself?" You feel better before dark than you had any right to.',
    },
    astray: {
      chance: 0.5,
      hours: [3, 7],
      gone: '"{name}?" There is nobody there. You call until your voice goes, and then you stand and listen.',
      note: 'You have lost each other. A fire would show them the way; they will be looking for you.',
      fire: 'Somebody comes in out of the dark, and stands with both hands to the fire. It is {name}. "I saw it from the hill. I thought: that will be a fool or a friend."',
      back: 'Somebody is sitting on a stone ahead of you, mending a strap. It is {name}. "You took your time."',
    },
    owes: {
      hours: 4,
      text: 'Before you go, one of them comes after you: {name}, {role} from {town}, who was helping. "You did not have to. I have a few days. I do not like to owe."',
      label: 'Let {name} come with you',
      hint: 'they owe you some days',
      title: '{name} would come with you',
      go: 'Set out together',
      no: {
        label: '"You owe me nothing"',
        go: 'Say',
        done: '{name} thinks about that. "Then I will owe it to somebody else," they say, and go home to {town}.',
      },
    },
    lives: {
      most: 2,
      like: 3, // how well they must think of you, unless they are a friend already
      ask: { label: 'Ask them to live here', go: 'Ask', no: '"Here? Ask me when I know you better."' },
      yes: '{name} looks at the roof for a while, and at the water, and at the hill. "There would be room for one more," they say, as if you were the one who had asked for it.',
      moves: '{name} has come over with a bundle and a kettle, and hangs the kettle up first.',
      page: 'Who lives here',
      note: '{names}.',
      title: 'At home',
      along: {
        label: 'Ask {name} to walk with you',
        go: 'Ask',
        yes: '{name} has the bag packed already. It seems to have been packed for some time.',
      },
      back: 'You are home, and so is {name}.',
      since: '{name}, {role}, since day {day}. {does}',
      heir: '{name} is at the door before you are. "You will be the next one. Come in, it is open. It was always open."',
      does: {
        way: 'Keeps goats, and has names for all of them.',
        stone: 'Cannot see a wall without mending it.',
        beasts: 'Goes out before light, and is back before you are up.',
        water: 'Knows where all the water is, and will tell you some of it.',
        mend: 'Has moved everything on the shelf that had fallen into bad company.',
        song: 'Never lets the lamp go out.',
      },
      by: {
        way: { days: 2, text: 'There is a cheese on the table, wrapped in a cloth. {name} says that it is for the road.' },
        stone: {
          days: 2,
          text: '{name} has been building while you were away: {what}. "It wanted doing."',
          none: '{name} has pointed every wall you have, and has begun on the ones you have not.',
        },
        beasts: { days: 2, most: 3, text: '{name} has {n} good hides stretched and dry for you.' },
        water: {
          days: 2,
          text: '{name} has found water you do not know of, to the {dir}, and puts it on your map.',
          none: '{name} says that you know all the water there is near here, and seems to hold it against you.',
        },
        mend: {
          days: 1,
          text: '{name} has hung things to dry from every beam, and gives you a small pot. "That is for when you do something stupid."',
        },
        song: { days: 1, text: 'You heard {name} before you saw the house. The lamp has not been out one night.' },
      },
    },
    lost: {
      stone: 'There are stones here that you piled yourself. {name}, of {town}.',
      // (C16) once those at home know of it, they come and do it as it is done there
      kept: 'Somebody from {town} has been here since, and has done for {name} what is done at home. A few of your own stones are still under it.',
      tell: { label: 'Tell them about {name}', go: 'Tell', note: 'they do not know yet' },
      told: '"I knew it when I saw you come in alone." Then nobody says anything. Then: "Thank you for coming yourself. Some would not have."',
      note: '{name} of {town} died on day {day}, on the road with you.',
      untold: ' Nobody at home knows it yet.',
    },
    says: {
      night: ['"Dark now. Stay where I can hear you."', '"I will take the first watch. You look as if you need it."'],
      storm: ['"Well. There goes the sky."', '"We could stand in this, or we could stand somewhere else."'],
      thirst: ['"How much is left? No, do not tell me."', '"We ought to find water before we find anything else."'],
      hurt: ['"Sit. Let me see that. Sit."', '"You are bleeding on the map."'],
      tired: ['"You are walking like my grandfather. Ten minutes. Sit."'],
      land: [
        '"I have never been here. It looks like here has not been told."',
        '"New country. Smell that? No, nor do I. That is what is new about it."',
      ],
      home: [
        '"So this is where you live. It is smaller than you made it sound. I like it better."',
        '"You left the light on. Good."',
      ],
      hearth: '"You could live here. I have seen people live in worse and boast of it."',
      wish: '"So that is what it is like. I thought it would be louder." They look for a long time. "I will come a day further, for that."',
      down: 'They look at the way down, and sit on a stone. "I will be here. I will be here when you come up, so come up."',
      up: '"There you are. I had begun to talk to the stones."',
      soon: '"I ought to be getting back, tomorrow or so. They will have let the fire out."',
      bye: '{name} shares out what is in the bag, evenly, and starts back for {town}. At the turn of the path an arm goes up.',
      sent: '"As you like. Mind the hills." {name} goes back to {town}.',
      told: '{name} walked back alone to {town}, and told them.',
      beast: '"{what}, to the {dir}. {doing}"',
      doing: { sleep: 'Asleep. Let it be.', hunt: 'Hungry.', '': 'It has not seen us.' },
      song: [
        '{name} sings something with too many verses, and somewhere in the ninth you sleep. You wake warmer than you lay down.',
        'It is a bad night, and {name} has a song for it, about a worse one. It helps.',
      ],
      sweet: '{name} crouches at the edge, and nods. "This is good."',
      foul: '{name} looks at the water, and shakes their head. "Not this. Not unless you boil it."',
      signs: '{name} runs a thumb along the stones: "My mother’s people cut marks like these."',
    },
    talk: {
      label: 'Talk to {name}',
      place: 'Ask what they make of this place',
      news: 'Ask for a story',
      stay: 'Ask them to stay on',
      stayNote: '{days} days more',
      part: 'Part here',
      partNote: 'They go home to {town}.',
      stays: '"{days} more, then. I was not in a hurry."',
      quiet: ['"Ask me when we have walked a bit."'],
      left: ['They will come as far as tomorrow.', 'They mean to come {n} days more.'],
      wants: 'They would like to see {wish}.',
      seen: 'They have seen {wish}, and talk about it.',
      good: '"{what}"',
      waits: '{name} waits above.',
    },
  },
};
