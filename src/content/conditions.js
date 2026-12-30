/* What has happened to a people (commission 16). A town is culture + land + condition + palette; for four towns in five the condition is `default`,
   nothing. The others work on every people and every marriage of two, from shared parts: the rules are in rules/conditions.js, what it does to a town's
   looks in view/folk/conditions.js. ARCHITECTURE.md has "How to add a condition".

     chance    how many of the towns founded had something happen to them        w   how often this one, next to the others
     away      how much oftener where the people would not have chosen to live      notHome   never the town the story begins in
     size      the size it was built at        services   how many trades are left
     homes     how many houses are lived in (the rest stand empty)
     strangers false: nobody comes to its market or fills its inn
     seen      what one sees on coming in, after what is seen of the people anyway
     by        one thing that only this people would say of it: one line for each culture, by id
     says      what anybody may say of it, asked about their ways            rumour   what is told of it elsewhere; {town}
     deed      what one may do about it. The elder tells it (ask, elder), and then offers `ways`: two answers, equally good, of which the town takes
               one for ever. A way: { id, label, go, note, needs (materials and fuel), hours, carry, text, days until it is to be seen, seen, says }
               carry: { item: what one is given to take to another town, note, there: { label, go, note, text }, back: { label, go, note } }; text is then said on
               coming back, and `off` on setting out
   {one} is the name of the people, {elder} the elder's, {name} whoever is speaking, {there} the town to go to. */
export default {
  conditions: {
    chance: 0.2,
    gain: { xp: 30, name: 2, gifts: ['rope', 'cloak', 'salve', 'draught', 'boots', 'spyglass'] },
    list: [
      {
        id: 'castaway',
        name: 'Castaway',
        w: 3,
        away: 2,
        seen: 'They were wrecked here, and have made the best of it: ladders for stairs, sailcloth for shade, a hull turned over for a roof, and the hall up a tree. In the square stands a boat, very nearly finished.',
        by: {
          burghers: '"The minutes of the shipwreck were taken at the time. They have been read, and approved."',
          daykeepers: '"We came ashore on 4 Water. You may think that is a coincidence. The sea does not."',
          afronauts:
            '"No, she did *not* land well. But she landed *loud*, baby, and there is a crowd that still talks about it."',
          domes: '"The glass went down with the ship. All but one pane. We began again from the pane."',
          curves: '"The wave that brought us had a very good line. We have been copying it since."',
          finders: '"Best wreck we were ever in. We have only used up half of it."',
        },
        says: [
          '"First we built a fire, then a roof, then a lift for the soup. After that it was hard to stop."',
          '"Rescued? From what?"',
          '"Everything here is held up by one knot. My aunt knows which."',
          '"The tide used to come to that step. We have asked it not to."',
        ],
        rumour:
          'In {town} they live in what is left of a shipwreck, they say, with ropes for stairs, and have a machine that peels eggs.',
        deed: {
          ask: { label: 'Ask about the boat in the square', go: 'Ask', note: 'It looks very nearly finished.' },
          elder:
            '"The boat? It is nearly done. It has been nearly done for nine years. Half of us would like to know that we could leave, and the other half would like to stop being asked. What it wants is somebody from outside who does not care which. You have an honest look. Which shall it be?"',
          ways: [
            {
              id: 'launch',
              label: 'Help them finish the boat',
              go: 'Work',
              note: 'Three hours, 2 wood and 1 salvage.',
              needs: { fuel: 2, salvage: 1 },
              hours: 3,
              text: 'You hold planks while other people disagree about them. By the last of the light there is a mast, and then, all at once, nothing left to do. Nobody speaks for a while. "Well," says {elder}. "Now we are here on purpose."',
              days: 1,
              seen: 'The boat in the square is finished, with every flag on her that they own.',
              says: [
                '"She sails. My aunt took her out, and came back with fish. Nobody has left. We only wanted to know."',
                '"I go and sit in the boat of an evening. It is the best seat in town, now that it could go."',
              ],
            },
            {
              id: 'roof',
              label: 'Help them turn it over, for a roof',
              go: 'Work',
              note: 'Three hours, 2 wood and 1 salvage.',
              needs: { fuel: 2, salvage: 1 },
              hours: 3,
              text: 'It takes everybody, and somebody to count. Over she goes, slowly, like a sleeper. There is one long breath, and then somebody brings a table and puts it underneath. "Well," says {elder}. "That is that," and is seen to dance a little.',
              days: 1,
              seen: 'The boat in the square stands keel upward on posts, with lamps under her and benches in the shade.',
              says: [
                '"We eat under the boat now. It has never rained there once, which is more than she could have promised us at sea."',
                '"You can still see the name on her, if you stand on your head. The children do."',
              ],
            },
          ],
        },
      },
      {
        id: 'exile',
        name: 'In exile',
        w: 2,
        away: 4,
        seen: 'They are a long way from where they belong, and hold to it. Every doorstep is a small perfect piece of somewhere else, and all the benches look the same way: home.',
        by: {
          burghers: '"The clock on the hall is quite right. It is right at home."',
          daykeepers: '"We count the days as they are counted there. Here they are some other days. We are polite about it."',
          afronauts: '"See that star, the third one? That is the good record shop."',
          domes: '"This moss is from my grandmother\'s wall. It has never been introduced to the moss out there."',
          curves:
            '"The hill behind our old house went *so*." They draw it in the air, and a second person corrects the end of it.',
          finders: '"We carry it all with us, every bit. You would not think that you could miss a *smell*."',
        },
        says: [
          '"You get used to it. That is what one says. One says it every year."',
          '"The bread is good here. It is the water that is wrong. At home the water had no taste, and what a taste it was."',
          '"My children have never seen it. They draw it better than I can remember it."',
          '"Sit there, on the bench. You are looking straight at it. It is only that there is a good deal in the way."',
        ],
        rumour:
          'The people of {town} are not from there, and will not say from where; but every bench in the place looks the same way.',
        deed: {
          ask: { label: 'Ask where the benches are looking', go: 'Ask', note: 'All of them look the same way.' },
          elder:
            '"You noticed. Most people sit down on them and look for the view. We had to go, and we do not tell that part. But there is a thing you could do, as you are going about in any case. One of our own lives in {there}, and keeps a jar of earth from home. We write; it does not do to send earth by the post. Would you take a letter, and bring us what is given to you? And when it is here, it must go somewhere. I think that you should say where."',
          ways: [
            {
              id: 'tree',
              label: 'Take the letter: the earth is for one tree, in the square',
              go: 'Take it',
              note: 'To {there}, and back.',
              carry: {
                item: 'Letter from home, for {there}',
                back: { label: 'Give them the earth', go: 'Give', item: 'Jar of earth, for {town}' },
                there: {
                  label: 'Give them the letter',
                  go: 'Give',
                  note: 'It is addressed in a very careful hand.',
                  text: '{name} reads it standing, and then again sitting. "Tell them that the plum tree is still there," says {name}, "whether it is or not." And fetches a jar from the highest shelf, and holds it a moment longer than one holds a jar.',
                },
              },
              off: '"For {there}," says {elder}, and gives you the letter with both hands. "There is no hurry. There has not been any for thirty years."',
              text: 'They have dug a hole the size of a hat. The whole town comes to see a jar emptied into it, and a stone of some fruit put in after. "It will not be the same," says {elder}, very satisfied. "It will be ours."',
              days: 2,
              seen: 'In the square stands a young tree in a ring of white stones, with a bench all round it: so one may look whichever way one likes.',
              says: [
                '"It is in flower three weeks before anything else here. It thinks that it is at home. We have not said anything."',
                '"The first bench goes all the way round. It took us a meeting to agree to that."',
              ],
            },
            {
              id: 'pots',
              label: 'Take the letter: the earth is for a pot at every door',
              go: 'Take it',
              note: 'To {there}, and back.',
              carry: {
                item: 'Letter from home, for {there}',
                back: { label: 'Give them the earth', go: 'Give', item: 'Jar of earth, for {town}' },
                there: {
                  label: 'Give them the letter',
                  go: 'Give',
                  note: 'It is addressed in a very careful hand.',
                  text: '{name} reads it standing, and then again sitting. "Tell them that the plum tree is still there," says {name}, "whether it is or not." And fetches a jar from the highest shelf, and holds it a moment longer than one holds a jar.',
                },
              },
              off: '"For {there}," says {elder}, and gives you the letter with both hands. "There is no hurry. There has not been any for thirty years."',
              text: 'It is shared out with a spoon, a spoon for each house, and nobody\'s spoon is larger. There is a little left at the bottom. "That is yours," says {elder}, and puts it into your hand, and closes the hand.',
              days: 2,
              seen: 'Before every door stands a white pot with the same small red flower in it.',
              says: [
                '"I say good morning to it. In the old way of saying it. It is the only one who answers with the right accent."',
                '"If one of them does badly, everybody brings it to the same window. It is a good window."',
              ],
            },
          ],
        },
      },
      {
        id: 'rich',
        name: 'Gone rich',
        w: 2,
        seen: 'They found something in the hill. Everything has been gilded, twice where it shows, and half of it stands unfinished; and you can see the coins at the bottom of the well from the gate.',
        by: {
          burghers: '"We have gilded the gutters. It was that, or lower the taxes, and nobody could think how one does that."',
          daykeepers: '"Every day is now a good day for gold. We liked it better when some were good for fishing."',
          afronauts: '"The shoes are solid, yes. No, I cannot dance in them. I have a man who does that now."',
          domes: '"We water it with a golden can. The beans have not noticed."',
          curves: '"It is hard to break a gold tile. We have tried. They only get sad."',
          finders: '"We used to find things. Now we have only to *buy* them. It has taken the bottom out of the week."',
        },
        says: [
          '"That is a genuine one. I forget of what."',
          '"The wing is not finished. The builders have become so rich that they have builders."',
          '"Do not throw a coin in the well, please. It is full."',
          '"I am the third footman. I could tell you what every single thing in there cost. Nobody has ever asked me how I was."',
        ],
        rumour: 'They struck something in the hill at {town}, and now they have gilded the ducks, or so the carter says.',
        deed: {
          ask: { label: 'Ask what it is all for', go: 'Ask', note: 'There is a good deal of it.' },
          elder:
            '"For? Now, that is the very thing. We bought everything that there was, and then larger ones. There is one chest left, and there has been a meeting about it every week for a year. Half say: finish something, for once. Half say: give it back, we were better company before. I would give a great deal to be told. In fact, I would give exactly that chest."',
          ways: [
            {
              id: 'finish',
              label: 'Tell them to finish one thing properly',
              go: 'Say so',
              note: 'And lend a hand: three hours.',
              hours: 3,
              text: 'You choose the one with the fewest cherubs. It turns out that eleven people here remember how to hold a trowel, and that they have missed it. By the evening the scaffolding comes down, and everybody stands about in the street with dirty hands, extremely happy.',
              days: 2,
              seen: 'The scaffolds are down. In the square stands a fountain, one plain good one, finished, with children in it.',
              says: [
                '"I laid that course. The third one, there. Go and look at it. Go on, I shall wait."',
                '"We have shut the gold away and lost the key, on purpose, twice."',
              ],
            },
            {
              id: 'give',
              label: 'Tell them to give it away',
              go: 'Say so',
              note: 'And help carry: three hours.',
              hours: 3,
              text: 'It goes out by the cartload, to anybody with a hole in the roof. You carry one end of it for three hours. When the chest is empty {elder} looks into it for a long time. "I can see the bottom," says {elder}. "I had forgotten that it had such a nice bottom."',
              days: 2,
              seen: 'The gilding is coming off, and nobody minds. Down the middle of the square runs one long table, laid for whoever comes.',
              says: [
                '"Sit down, sit down, there is a place. There is always a place, that is what it is *for*."',
                '"The footmen have stayed. They sit at the table now. It turns out that they are all very funny."',
              ],
            },
          ],
        },
      },
      {
        id: 'last',
        name: 'The last three families',
        w: 2,
        notHome: true,
        size: 'town',
        services: 1,
        homes: 3,
        strangers: false,
        seen: 'It was built for four hundred, and those who are left could sit down at one table. One street is swept, one row of windows is lit, and every custom is kept, by turns.',
        by: {
          burghers: '"I am the mayor on odd days. On even days I am the opposition."',
          daykeepers:
            '"Every house still has its day, and is painted on it. That is a great many houses. We are very good at painting."',
          afronauts: '"It takes forty for the full groove. We do it with nine, and leave room for the others."',
          domes: '"We water them all. A garden does not know that nobody is coming."',
          curves:
            '"When somebody goes we set a tile. When somebody is born we break one. We have some to break. We are waiting."',
          finders: '"The rest found somewhere better. We found here. Finders keepers."',
        },
        says: [
          '"It is my week to be the band."',
          '"We go and talk in the other houses sometimes. A room likes to be talked in."',
          '"No, it is not sad. It is only that one has to remember all of it, and there are so few of us to forget it for."',
          '"Sit anywhere. I mean that: there are three hundred and eighty-eight chairs."',
        ],
        rumour: 'There is a town with more doors than people, {town}, where they still ring the bell for everybody.',
        deed: {
          ask: { label: 'Ask how they keep it all up', go: 'Ask', note: 'So many houses, and so few of them.' },
          elder:
            '"There is a list. Who rings, who lights, who is the choir. We have never missed a day. But I am not young, and the list is not getting shorter. You could do one of two things for us. You could tell them in {there} that there are good houses here with the doors open. Or you could take a turn, and let us write you down; and then we are one more, whenever you are here and whenever you are not. Not both, I think. One kind of town, or the other."',
          ways: [
            {
              id: 'word',
              label: 'Take word to {there}: there are houses here',
              go: 'Take it',
              note: 'To {there}. They will come by themselves.',
              carry: {
                item: 'Key to an empty house, for {there}',
                there: {
                  label: 'Tell them of the empty houses',
                  go: 'Tell',
                  note: 'You have a key to show them.',
                  text: '{name} turns the key over, and over again. "With a garden?" asks {name}. Somebody behind the door has stopped washing up. "Nobody lives in it? *Nobody?* I have six in one room." The key is not given back to you, and that is your answer.',
                },
              },
              off: '{elder} takes a key from a board with three hundred others on it, and chooses for some time. "This one has the morning sun," says {elder}.',
              days: 3,
              homes: 2, // this many more
              seen: 'Two families more have come. There is washing across a second street, and somebody small is running down the middle of it, shouting.',
              says: [
                '"They ring it at the wrong time. I lie there and listen to it being wrong. I have not slept so well in years."',
                '"It is loud now, is it not?" They listen to it, very pleased.',
              ],
            },
            {
              id: 'turn',
              label: 'Take a turn',
              go: 'Put your name down',
              note: 'Three hours: the bell, the lamps and the second voice.',
              hours: 3,
              text: 'You ring for four hundred. You light every lamp in a street where nobody lives. You are the second voice, and hold one note, and the others go up and down round it like stairs. Afterwards {elder} writes your name at the end of the list, and blows on the ink.',
              days: 1,
              seen: 'In the square stands the board with the turns on it, and the last name on it is yours. The lamps are lit down a second street.',
              says: [
                '"You are down for the bell. When you are not here one of us says your name, and then rings it for you."',
                '"We were so few for so long. With you we are a choir."',
              ],
            },
          ],
        },
      },
      {
        id: 'expecting',
        name: 'Expecting somebody',
        w: 2,
        seen: 'They are expecting somebody. There are garlands over the street, a red carpet to the hall, and a great chair in the square that nobody may sit in. The garlands have been changed every year for forty years.',
        by: {
          burghers: '"The band has practised. The band\'s sons have practised. We are most awfully good at it by now."',
          daykeepers: '"The day was given: 1 Eagle. The number was given. Which *time round*, we forgot to ask."',
          afronauts: '"You do not start the show before the star is in the house. So: any minute now."',
          domes: '"It is the finest pear I ever grew, and it is for them. So was last year\'s."',
          curves: '"We have made the welcome in tile. It says WELCOM. We ran out of wall, and then it was too late to say so."',
          finders: '"One of these days somebody will find *us*. We have tidied up."',
        },
        says: [
          '"You are not them, are you? No. No, of course. You would have said."',
          '"Do not lean on the garland."',
          '"I was to give the flowers. I was six. I have still got the dress."',
          '"Nobody remembers who, exactly. But one would know them at once."',
        ],
        rumour: 'They have been waiting for someone in {town}, these forty years, with a carpet out. Nobody likes to ask.',
        deed: {
          ask: { label: 'Ask who is coming', go: 'Ask', note: 'There is a carpet.' },
          elder:
            '"A letter came. It said: *I shall be with you shortly*. It was signed, but it had been raining. That was in my mother\'s time. Now, I am not a fool. I have been thinking that somebody will have to come, or somebody will have to say that nobody is coming. It cannot be one of us: we would be asked how we knew. You have come a long way, and you have a good hat for it."',
          ways: [
            {
              id: 'guest',
              label: 'Be the one they were expecting',
              go: 'Sit down in the chair',
              note: 'Three hours. There are speeches.',
              hours: 3,
              text: 'The band is most awfully good. There are flowers from somebody in a dress that was made for a child of six. You say that you are sorry to be late, and there is a sound from the whole square like a kettle taken off the fire. In your chair, all evening, you are told everything that has happened since.',
              days: 1,
              seen: 'The carpet has been put away. In the great chair in the square sits a likeness of you, with a very good hat, and it is not a good likeness.',
              says: [
                '"You came! I tell everybody that you came. Would you like to see where you sat?"',
                '"We hardly know what to do with the evenings. It is wonderful."',
              ],
            },
            {
              id: 'tell',
              label: 'Tell them that nobody is coming',
              go: 'Say it',
              note: 'Three hours. Somebody must.',
              hours: 3,
              text: 'You say it from the steps, as kindly as you can. It is very quiet. Then somebody at the back says, "So who is going to eat all that?" and it is a feast after all, the one they had been saving, and by midnight each of them has sat in the chair.',
              days: 1,
              seen: 'The garlands are still up, because they like them. On the great chair in the square hangs a card: ANYBODY.',
              says: [
                '"I sat in it on Tuesday. It is not even comfortable!"',
                '"The pears were *for eating*, all that time. Think of it."',
              ],
            },
          ],
        },
      },
    ],
  },
};
