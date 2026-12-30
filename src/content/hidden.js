/* WHOEVER WANTS TO FIND THE SECRETS OF THE TOWNS BY PLAYING SHOULD NOT READ THIS FILE.

   What a town hides (commission 16; rules in rules/hidden.js, what stands in the square in view/folk/hidden.js). About one town in twenty has a secret. Nobody says it. It shows in small
   wrong things, all of them true, and a town without a secret shows none. Three noticed, and one may say what one thinks; right, and it is for the traveller to say what is to become of it.

     chance    of a town that has no other story        need     how many clues before one may say what one thinks
     notHome   never where the story begins             never    peoples it is never given to, nor to a mixture with them
     clues     { at, text }: at is street, square (near the thing that stands there), night (the street, after dark), inn, elder (the hall), shop, or talk (what they say, asked)
     guess     what the traveller says     true      what they answer when it is so
     ways      two, worth the same: { id, label, go, note, hours, text, seen, says: [2], gossip }      rumour    what may be told of the town before anybody knows
     dinner    (one of them only) an invitation: `ask`; `first`, which is a warning; `again`, for whoever had it and comes back for more: never deadly
   {town}, {elder}, {name} whoever is speaking. */
export default {
  hidden: {
    chance: 0.068,
    need: 3,
    ask: {
      label: 'Say that something here is a little odd',
      go: 'Say it',
      note: 'One learns something from how people do not answer.',
    },
    guess: { go: 'Say it', note: 'You have noticed enough to have an idea.' },
    wrong: [
      '{name} laughs for some time, and fetches somebody else, and you have to say it again. It is not that.',
      '"What a thing to think!" says {name}, very much relieved. So it is not that.',
      '"No," says {name}. "But I like it. I shall tell people that." It is not that.',
    ],
    found: 'You know now what they hide in {town}.',
    list: [
      {
        id: 'dinner',
        name: 'They eat their guests',
        w: 1,
        notHome: true,
        never: ['daykeepers', 'afronauts'],
        clues: [
          {
            at: 'square',
            text: 'In the square stands a copper pot that one could have a bath in. It is beautifully clean, and has a small stair up to it.',
          },
          {
            at: 'street',
            text: 'They wish you good day, every one of them, and then they look at your shoulders, and then they wish you a better one.',
          },
          {
            at: 'street',
            text: 'It smells of roasting in the street, all day, and most deliciously. You have not seen a butcher.',
          },
          {
            at: 'inn',
            text: 'The card at the inn says SOUP, PIE, GUEST. Somebody has added an S to the last word, and after it, in other ink: WELCOME.',
          },
          {
            at: 'elder',
            text: 'In the hall hangs a row of small portraits of travellers, each with a date, and under each a few lines of verse. All of the verses are about rosemary.',
          },
          { at: 'talk', text: '"Odd? *Us?*" says {name}. "Stay for dinner! We are so very fond of people."' },
          {
            at: 'talk',
            text: '"You walk a great deal, do you? Good. That is *very* good. No, nothing. Only that some of them are so stringy."',
          },
          { at: 'talk', text: '"Do you take salt? I mean, do you like it. I mean: here, have some salt."' },
        ],
        guess: '"You eat your guests."',
        true: 'It goes very quiet. "Oh, dear," says {name}, and turns bright red. "Only now and then! And only grown ones, and always with proper napkins. We did *so* hope that you would not bring it up before the pudding."',
        ways: [
          {
            id: 'beans',
            label: 'Tell them what company they have missed',
            go: 'Say it',
            note: 'They could have been talking to them all this time.',
            hours: 3,
            text: '"Talking to them," says {name} slowly. It has plainly never been put to them in that way. There is a meeting, with all the windows open. By the evening somebody has carried a sack of beans up out of a cellar, and is reading the others the label.',
            seen: 'There is a fire under the great copper pot in the square, and in it there are beans. The card at the inn is in new writing, and a good deal longer.',
            says: [
              '"Do you know, one can ask them *questions*. The last one knew all about bridges."',
              '"It is the same rosemary. That is what I say to them at home."',
            ],
            gossip: 'Somebody has got them to eat beans in {town}. Do not ask what it was before. I said, do not ask.',
          },
          {
            id: 'sign',
            label: 'Make them put up a sign',
            go: 'Say it',
            note: 'So that whoever comes may choose.',
            hours: 3,
            text: 'They see at once that this is only good manners, and are mortified. Four people hold the ladder. There is a long discussion about the wording, which you win.',
            seen: 'By the copper pot in the square stands a neat painted sign: VISITORS ARE KINDLY ASKED TO DINE BEFORE THEY ARRIVE.',
            says: [
              '"Nobody has stayed for dinner since the sign. We have beans. We are told that they are healthier, all round."',
              '"One feels so much better when a thing has been *said*."',
            ],
            gossip: 'There is a sign up in {town} now. My cousin read it twice, and walked on quite quickly.',
          },
        ],
        rumour:
          '"Charming people, in {town}. My cousin went there to dinner, and liked it so well that nobody has heard from them since."',
        dinner: {
          ask: { label: 'Accept the invitation to dinner', go: 'Sit down' },
          note: 'There is a place laid for you.',
          warned: 'They looked at you a little long, the last time.',
          first:
            'You are given the best chair, and then a better one, which is being held against your back with a piece of string. Everyone is delightful. Before the soup, a card falls out of your napkin: it is the menu, and it has your name on it. "Dear me," says {name}, and takes it away. "*Next* time." There is nothing to eat after all, and you are walked to the door by eleven people, very fondly.',
          again:
            'The soup is excellent. You wake in a cool dark place, lying on a dish, with a sprig of something behind each ear. The window is small, but nobody has been so impolite as to lock it. You walk until it is light. You are quite well, and lightly salted.',
        },
      },
      {
        id: 'kin',
        name: 'They are all brothers and sisters',
        w: 2,
        clues: [
          { at: 'square', text: 'Across the square hangs a washing line with one shirt on it in nine different sizes.' },
          {
            at: 'street',
            text: 'Every head in this street has hair of one colour, and they all push it out of their eyes with the left hand.',
          },
          { at: 'street', text: 'Nobody here says good morning. They begin in the middle: "And then *she* said..."' },
          {
            at: 'elder',
            text: 'On the doorpost of the hall are marks with dates, for how tall somebody was. There are several hundred marks.',
          },
          {
            at: 'inn',
            text: 'At the long table in the inn everyone sits down where they always sit, and the last one says, "Why do I *always* get the draught?"',
          },
          { at: 'talk', text: '"I am not speaking to that one," says {name}, "who had the top bunk for *nine years*."' },
          { at: 'talk', text: '"Mother says... That is to say, it is generally said."' },
          { at: 'talk', text: '"Married? Here? Who *to?*... I mean, one likes to look about a little first. In other towns."' },
        ],
        guess: '"You are all brothers and sisters."',
        true: '"*Half*," says {name}, with great dignity, and then gives it up. "There was a great deal of love to go round. She is ninety-one. She lives up there, behind the blue curtain, and does not like it talked about, because then people will ask her for advice."',
        ways: [
          {
            id: 'visit',
            label: 'Ask to be taken up to see her',
            go: 'Ask',
            note: 'You will be looked over.',
            hours: 3,
            text: 'She is very small. She takes hold of your chin, and turns it to the light, and thinks. "No," she says, a little sorry, "not one of mine," and has a chair brought for you all the same.',
            seen: 'Under the washing line in the square stands one very long bench. When it is fine she comes down and sits at the end of it, and everybody sits up straighter.',
            says: [
              '"She asked after you. Take it as you like. She asked whether you were *eating*."',
              '"We say good morning now. It feels very formal."',
            ],
            gossip:
              'In {town} there is one long bench, and they all sit on it in the order in which they were born. All of them!',
          },
          {
            id: 'letter',
            label: 'Help them write to other towns, for company',
            go: 'Write',
            note: 'They have never met anybody.',
            hours: 3,
            text: 'It is composed by everyone at once. "*We are tidy*," it says in the end, "*we can all do the same nine dances, and there are a good many of us left.*" You are made to take out the word *desperate*, twice.',
            seen: 'By the washing line in the square stands a board full of letters from other towns. Several are pressed flowers. One asks about the dances.',
            says: [
              '"Somebody is coming on Thursday. From *outside*. What does one say to them? You are one. What does one say?"',
              '"I have had a letter! It was addressed to all of us. But I think that it was me that they meant."',
            ],
            gossip:
              'They are writing letters in {town}, to anybody at all. My sister has had four, and two of them were rather good.',
          },
        ],
        rumour:
          '"You could not tell them apart, in {town}. I thanked the one for the soup, and it was the other, and it was a third who said, *which of us?*"',
      },
      {
        id: 'unread',
        name: 'None of them can read',
        w: 2,
        clues: [
          {
            at: 'square',
            text: 'In the square stands a notice board, very full and very neat. Every notice on it is upside down.',
          },
          { at: 'inn', text: 'At the inn you are handed the menu, with a bow. It is a page out of a table of tides.' },
          { at: 'elder', text: 'Somebody in the hall is reading, and sighs at the sad parts. It is a book of sums.' },
          { at: 'shop', text: 'The prices in the shop are drawings of coins. They are extremely good drawings.' },
          {
            at: 'street',
            text: 'Somebody asks you, very lightly, what you would *say* that this letter says. Just to see whether you agree.',
          },
          { at: 'talk', text: '"I have left my spectacles at home," says {name}, who is wearing them.' },
          { at: 'talk', text: '"Letters? Oh, we have all of them," says {name}. "All... thirty?"' },
          { at: 'talk', text: '"That is a very well-written sign, that one. One can tell from the way it leans."' },
        ],
        guess: '"None of you can read."',
        true: '{name} looks up the street, and down the street. "My grandmother could," says {name}. "After her everybody thought that it was only themselves. And then somebody put up a notice board. What were we to *say?*"',
        ways: [
          {
            id: 'teach',
            label: 'Teach them the first ten letters',
            go: 'Sit down',
            note: 'Three hours, with chalk.',
            hours: 3,
            text: 'You begin with A, which they think is a tent. By the fourth letter there is somebody at every window. Nobody asks you where the others are. When you get up to go they are still at it, breathing hard.',
            seen: 'The notices in the square hang the right way up. In letters as long as your arm they say CAT, and BOAT, and THANK YOU.',
            says: [
              '"It says SOUP! It has said SOUP for *eleven years!*"',
              '"I have read my grandfather\'s letters. They are all about a pig. I cried."',
            ],
            gossip: 'If you go through {town}, take something to read. They will take it away from you, and read it to you.',
          },
          {
            id: 'pictures',
            label: 'Tell them to draw it instead',
            go: 'Say so',
            note: 'They draw better than most people read.',
            hours: 3,
            text: 'It is a very long way round to something quite simple, and they take it at a run. By evening the tides are a row of cats getting their feet wet. "But then *anybody* could understand it," says {name}, shocked, and then, "Oh!"',
            seen: 'The notices in the square are drawings now, and one can follow them from right across it, wherever one comes from.',
            says: [
              '"There was a complaint about the taxes. It is a *lovely* complaint. We have had it framed."',
              '"I put up a notice. It is the first that I ever put up. It is a goose, and it means it."',
            ],
            gossip: 'They draw everything, in {town}. I had a bill from them with a sunset in it.',
          },
        ],
        rumour:
          '"In {town} they asked me to read a letter out to them, to see whether I read as well as they do. I think I did. Nobody would say."',
      },
      {
        id: 'late',
        name: 'Their elder has been dead for years',
        w: 2,
        clues: [
          {
            at: 'square',
            text: 'In the square is a flower bed, just as long as a person, and very well kept. Nobody says what it is for, and nobody passes it without taking off their hat.',
          },
          { at: 'elder', text: "By the elder's chair lie three cushions of different heights, and a list of who needs which." },
          { at: 'elder', text: "Inside the elder's good hat are nine names, sewn in one under the other." },
          { at: 'street', text: 'Somebody calls out "Elder!" across the street, and four people turn round.' },
          {
            at: 'inn',
            text: 'On the wall of the inn hangs a painting of the elder, with a date. It is not a likeness of anybody whom you have met here.',
          },
          { at: 'talk', text: '"{elder}? Never better," says {name}. "Never worse, either. Very *steady*."' },
          { at: 'talk', text: '"Our elder is ninety-four, and was ninety-four last year. It is a good age, and one keeps it."' },
          { at: 'talk', text: '"I must run. It is my Tuesday. That is: it is Tuesday."' },
        ],
        guess: '"Your elder has been dead for years."',
        true: '"Six, in the spring," says {name}, and sits down. "We meant to say so at the funeral. But there was a paper to be signed that week, and somebody signed it, and it was such a *sensible* thing to have signed. And then, you see, there was another one."',
        ways: [
          {
            id: 'stone',
            label: 'Tell them that it is time for the stone',
            go: 'Say so',
            note: 'And stand by them while it is put up.',
            hours: 3,
            text: 'Nine people carry it. Nobody has prepared anything, and it turns out that everybody had. It is late before the last of them has finished talking. Then someone says that the paper still needs signing, and they all look at one another, and one of them signs it with their own name.',
            seen: 'At the head of the long flower bed in the square stands a stone, with a name on it and the right year.',
            says: [
              '"I told the stone about the roof. It is easier than it was with the hat on."',
              '"We still call whoever it is by the old name. It has got to be a sort of chair."',
            ],
            gossip: 'They have buried the elder of {town}. Yes, I know. I had a letter from the elder on Monday too.',
          },
          {
            id: 'turns',
            label: 'Tell them to go on with it, and say so',
            go: 'Say so',
            note: 'It seems to be a well-run town.',
            hours: 3,
            text: '"*Openly?*" says {name}. There is a silence in which you can hear nine people thinking about not having to do the voice any more. A nail is found, and a hammer. The coat is hung up where everyone can see it.',
            seen: "By the long flower bed in the square hangs the elder's coat on a post, and next to it a list of whose turn it is to be in it.",
            says: [
              '"I was elder on Tuesday. I made a rule about ducks. I stand by it."',
              '"One gets a great deal done, when one knows that it is somebody else tomorrow."',
            ],
            gossip:
              'In {town} they are all the elder, by turns. It works so well that the other elders have asked them not to talk about it.',
          },
        ],
        rumour:
          '"The elder of {town} is a marvel. Grew two fingers between one Friday and the next, and has a different laugh for every day."',
      },
      {
        id: 'well',
        name: 'Their well is dry',
        w: 2,
        clues: [
          {
            at: 'square',
            text: 'Along the side of the square stands a row of buckets under white cloths. They are all full already.',
          },
          { at: 'street', text: 'There is a trail of drips along the street. It does not come from the well. It goes to it.' },
          {
            at: 'night',
            text: 'There are people in the street with yokes on their shoulders, walking very softly. When they see you they put down their buckets and look at the stars.',
          },
          { at: 'inn', text: 'The water at the inn is excellent, and there is a very small live fish in it.' },
          {
            at: 'elder',
            text: 'In the hall stand eleven cups, for the sweetest well in the country. The one for this year is under a cloth.',
          },
          { at: 'talk', text: '"The well? Full," says {name}. "It is so full that one cannot even hear it."' },
          { at: 'talk', text: '"Do not let the rope down too far, there is a good soul. It is... resting."' },
          { at: 'talk', text: '"We are all in very good shape here, about the shoulders. It is the air."' },
        ],
        guess: '"Your well is dry."',
        true: '{name} puts a finger to their lips, and takes you by the sleeve, and lets a pebble fall into it. You both listen. It says *tock*. "Since the spring," whispers {name}. "We have won that cup for eleven years. They come to *taste* it. What would you have done?"',
        ways: [
          {
            id: 'dig',
            label: 'Help them dig it deeper',
            go: 'Dig',
            note: 'Three hours, at the bottom of a well.',
            hours: 3,
            text: 'You go down on a rope, with a spade and a candle, and send up clay. After a long time the clay is dark, and then your boots are cold. Somebody up in the small round piece of sky has begun to cry, and it falls on your hat, and it is the second water in that well this year.',
            seen: 'In the square, where the buckets stood, is a great heap of clay with a flag on top, and people come out in the evening only to hear the bucket go *in*.',
            says: [
              '"Listen to that! *Listen* to it!" They let the bucket down again. There is no need to.',
              '"It does not taste as it did. It tastes better, but we have told the judges that it is the same."',
            ],
            gossip:
              'They have dug their well out in {town}. I did not know there was anything wrong with it. Nor did anyone, they say, very loudly.',
          },
          {
            id: 'carry',
            label: 'Tell them to be proud of the carrying',
            go: 'Say so',
            note: 'It is a long way, and they have never spilled it.',
            hours: 3,
            text: 'You make them tell it from the beginning: how far, how many, in the dark, and on tiptoe. Somewhere in the middle of it they begin to interrupt each other. "In *February!*" says {name}. By the end nobody is whispering.',
            seen: 'The buckets in the square stand uncovered now, and have been painted, each with a name. The walk to the water has been made into a race.',
            says: [
              '"Second! By a *cup!* I shall have them on the corner next time."',
              '"The judges came. They walked it with us. They have given us a different prize, for the walk."',
            ],
            gossip:
              'They race with full buckets, in {town}, every week, to the water and back. Nobody spills any. How do you get as good as that?',
          },
        ],
        rumour:
          '"I was in {town} with a cough, and could not sleep, and do you know, the whole place was up. Out for a *walk*, they said. With *buckets*."',
      },
      {
        id: 'hiding',
        name: 'They are hiding somebody',
        w: 2,
        clues: [
          {
            at: 'square',
            text: 'In the square stands a large crate with holes bored in it for air. On the side it says TURNIPS.',
          },
          {
            at: 'inn',
            text: 'At the long table in the inn a place is laid at which nobody sits. When you look again, somebody has eaten from it.',
          },
          {
            at: 'elder',
            text: 'Under the curtain in the hall one can see four boots. The curtain is a little too short. One of the boots moves.',
          },
          { at: 'street', text: 'Somebody coughs. Three people at once say that it was them.' },
          {
            at: 'night',
            text: 'Somebody is walking up and down the dark street, enjoying the air. When they notice you they become a coat on a hook.',
          },
          { at: 'talk', text: '"No one," says {name}. "No one is. Why, who is asking?"' },
          { at: 'talk', text: '"We are fond of turnips. We like them to have a little fresh air."' },
          { at: 'talk', text: '"If there *were* somebody, would they have to go back? I ask only on account of the turnips."' },
        ],
        guess: '"You are hiding somebody."',
        true: '"It was about the taxes," says {name}, very low. "They sent somebody to collect them, eleven years ago, who had such a cough; and by the time the cough was better, there was the puppet theatre. Out there it was put about that there had been an accident, on a mountain. It would be so *kind* to let them go on thinking it."',
        ways: [
          {
            id: 'mountain',
            label: 'Promise that you have seen the mountain',
            go: 'Promise',
            note: 'And hear how it went, so as to get it right.',
            hours: 3,
            text: 'You are told about the mountain by eleven people, and then the crate opens, and you are told by the one who fell off it, with gestures. It is a very good mountain. You are asked to say it back twice. "More *snow*," says the voice from the crate.',
            seen: 'The crate in the square has been opened, and is a puppet theatre. When a strange cart comes in, whoever does the voices does them from further down.',
            says: [
              '"The mountain, yes. A terrible thing. There is a performance at six."',
              '"We pay our taxes now, by post, with a small black border. It seemed only right."',
            ],
            gossip:
              'They have a puppet theatre in {town}, and in every play somebody falls off a mountain, and is much happier afterwards.',
          },
          {
            id: 'resign',
            label: 'Help the one in the crate resign',
            go: 'Fetch a pen',
            note: 'It is only a letter, after all.',
            hours: 3,
            text: 'The lid goes up, and a pale and very polite person climbs out with a pen already in hand. It takes three hours and four drafts. The third has a joke in it, which is taken out again. "*I remain*," it ends, and the pen stops. "I do, though," says the person, looking round. "Do I not? I *remain*."',
            seen: 'The crate in the square is a puppet theatre now, with the lid off and lamps along the front. Over it hangs, in a frame, a most courteous letter of resignation.',
            says: [
              '"There was an answer! They write that the post has been vacant for eleven years, and would *anybody* like it."',
              '"No more turnips. I had begun to be fond of them. There is a performance at six."',
            ],
            gossip:
              'There is a puppet theatre in {town}, and the one who does the voices will also do your accounts, if you ask nicely.',
          },
        ],
        rumour:
          '"I counted the plates in {town}, and I counted the people. No reason. One does count. I should count again, if I were you."',
      },
      {
        id: 'elsewhere',
        name: 'None of them is from there',
        w: 2,
        clues: [
          {
            at: 'square',
            text: 'In the square stands a signpost with seven arms, all pointing different ways. On every one of them it says HOME.',
          },
          { at: 'street', text: 'You ask the way, and everybody points, very kindly, and all of them somewhere else.' },
          {
            at: 'street',
            text: 'Behind every door, when it opens, one can see a bag that stands packed. There is dust on them.',
          },
          {
            at: 'inn',
            text: 'They sing at the inn. The first verse goes very well. Then it turns out that each of them knows a different second one.',
          },
          { at: 'elder', text: "The oldest thing in the hall is a visitors' book. Everybody in town has signed it." },
          { at: 'talk', text: '"Born here? As good as," says {name}. "That is, not as good as. I came for the weekend."' },
          {
            at: 'talk',
            text: '"My neighbour is the real thing. Goes right back. It is quite touching, that one says the very same of me."',
          },
          { at: 'talk', text: '"The old name of this street? It is a... very old one."' },
        ],
        guess: '"None of you is from here."',
        true: '"Not so *loud*," says {name}. "The others are." And then, seeing your face: "Are they *not?*" It goes along the street from door to door like a dropped plate. "You *too?*" "Since *when?*" "But it was from *you* that I got the accent!"',
        ways: [
          {
            id: 'names',
            label: 'Have each of them say where from',
            go: 'Ask them',
            note: 'It may take some time.',
            hours: 3,
            text: 'It takes all afternoon. Somebody comes from two streets away from somebody. Somebody comes from the sea. Nobody can think who began it, or who can have told them that it was always done like that. "Then it is all *ours*," says {name}, and has to sit down.',
            seen: 'Every arm of the signpost in the square has another name on it now, and under it stands somebody telling somebody else what it is like there.',
            says: [
              '"That arm is mine. Second from the top. It is nothing much of a place. Do you want to hear about it?"',
              '"We have learnt all of the second verses. It is a very long song now."',
            ],
            gossip:
              'There is a signpost in {town} that points to everywhere anybody ever came from. I found mine on it. I had never been there!',
          },
          {
            id: 'found',
            label: 'Tell them to found the town, then',
            go: 'Say so',
            note: 'Somebody has to have begun it.',
            hours: 3,
            text: 'They have a stone, which they were always told was ancient. They turn it over, and it is a doorstep. So they carve it properly, and argue about the year, and put this one. "*Founded*," reads {name}. "By *us*. We are going to be somebody\'s ancestors!"',
            seen: 'Under the signpost in the square lies a foundation stone, quite new. All of their names are on it, and it has a wreath already.',
            says: [
              '"We are a very old town. As of last week."',
              '"I am a founder, you know. There are not many towns where you could meet one, just walking about."',
            ],
            gossip:
              'They have founded {town}. I said that I had been there twice! They said that this was very far-sighted of me.',
          },
        ],
        rumour:
          '"I asked in {town} for the oldest family, and was sent to six houses, one after the other, and was back where I began."',
      },
      {
        id: 'worship',
        name: 'They worship you',
        w: 2,
        clues: [
          { at: 'square', text: 'Something stands in the square under a cloth. It is just about your height.' },
          {
            at: 'street',
            text: 'Two people stop talking as you come by, and one of them picks something up behind you. It was a pebble that you had kicked.',
          },
          { at: 'inn', text: 'Your cup is taken away the moment that you put it down, and is carried out on a cushion.' },
          {
            at: 'elder',
            text: 'In the hall somebody has just drawn a curtain, in a hurry. Below it one can see a very good painting of your left boot.',
          },
          { at: 'street', text: 'At the end of the street a small bell rings when you sneeze.' },
          { at: 'talk', text: '"You slept well? You *did!*" It is passed on from door to door.' },
          { at: 'talk', text: '"Kneeling? Nobody is kneeling," says {name}, getting up. "I had dropped something."' },
          {
            at: 'talk',
            text: '"We know that you like it quiet. That is: we do not know. How ever would we know what you like?"',
          },
        ],
        guess: '"You worship me."',
        true: '"Only on Thursdays," says {name}, scarlet. "Somebody came through once, in a bad year, in a hat like yours, and said that it would probably be all right. And it was! And it has all rather *grown* since then. There is a choir. We are so sorry. Would you like to see the choir?"',
        ways: [
          {
            id: 'use',
            label: 'Ask them, kindly, to stop',
            go: 'Ask',
            note: 'It would be a relief, on both sides.',
            hours: 3,
            text: 'It is taken very well. There is a long breath, all over town, as when a guest has gone whom everybody liked. "What shall we do on Thursdays, then?" asks {name}. The choir, it turns out, knows other songs. Some of them are quite rude.',
            seen: 'The cloth has been taken off the statue in the square. It has been given a lamp to hold, so as to be of some use.',
            says: [
              '"You look taller there, but then, you are standing on a box."',
              '"I sneezed on Thursday, and nobody did anything at all. It was *lovely*."',
            ],
            gossip: 'They had some sort of a god in {town}, but it turned out to be somebody quite nice.',
          },
          {
            id: 'again',
            label: 'Tell them that it will probably be all right',
            go: 'Say it',
            note: 'That is all that anybody ever said.',
            hours: 3,
            text: 'You say it from the hall steps. There is not a sound. Then an old person near the front says, "*Probably*," and nods, and wipes their eyes, and everybody goes home and gets on with things. The cushion with your cup on it is put away, in the good cupboard.',
            seen: 'The cloth has been taken off the statue in the square. It is not like you at all. On the foot of it stands: IT WILL PROBABLY BE ALL RIGHT.',
            says: [
              '"The roof came down on Monday. I went and stood in front of it for a while, and read the foot. Then I fetched a ladder."',
              '"It is the *probably* that does it. Anybody can say the rest."',
            ],
            gossip: 'If you are low, go through {town}. They have a statue there, of nobody in particular, that does you good.',
          },
        ],
        rumour:
          '"They asked me in {town} what you were like. *You*, yes. I said that I hardly knew you. Do you know what they gave me for that? A *cake*."',
      },
    ],
  },
};
