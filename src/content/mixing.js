/* Towns of two peoples, and how they came to be (commission 15; rules/meeting.js, view/folk/meeting.js). Four ways, and what one
   sees tells which it was:

     marriage   the shapes of one and the surfaces of the other, everywhere, and one new thing that neither had: `things`
     conquest   the rulers' great building, wall and gates among the others' houses; and two opinions about it
     trade      whole houses of both side by side, signs in both styles, the best market in the country
     ruins      one people living in what another left

   one: the people whose town it is (who gave the shapes; who were there first; who live there now); two: the others (who gave
   the surfaces; who rule; who came to trade; who are gone).
     seen     what one sees on coming in, after the people's own name       says    what anybody may say of it, asked
     other    the same, by those who hold with the others (conquest)         elder   how it came about, as the elder tells it
     talk     how the elder's telling is asked for
   {one} and {two} are the names of the two peoples in this world, {thing} the new thing of a marriage.

   How often: chance is for each town founded, over and above the towns of hybrid races, which are marriages; together about one
   town in eight. shares: how those towns are divided. stock: what more a market of two peoples has to sell. */
export default {
  mixing: {
    chance: 0.085,
    hybrids: 0.2, // how gladly a town is settled by a hybrid race, next to others
    shares: { conquest: 3, trade: 3, ruins: 3 },
    stock: 4,
    ask: { label: 'Ask how the town came to be', go: 'Ask', note: 'Two peoples, and one town.' },
    ways: {
      marriage: {
        name: 'a marriage',
        seen: 'Every house here has two grandmothers: {one} drew it, and {two} made it. In the square stands {thing}, and neither of them ever had such a thing.',
        says: [
          '"My mother\'s people drew the house. My father\'s people made it. The two of them are still discussing the stairs."',
          '"You are looking at the thing in the square. We are the only ones who have it. We are very fond of it."',
          '"Which am I? On which side of the family is the cake better? That one."',
        ],
        elder:
          '"There was one wedding. Then there were the brothers, and the cousins, and after that nobody could remember whose spoons they were. {one} and {two}. And when we had built everything that both of them knew, there was some room left in the square, and we built {thing}."',
      },
      conquest: {
        name: 'a conquest',
        seen: 'The houses are those of {one}. The wall is not, nor the gates, nor the hall that looks down on all of them: those are of {two}, and their colours hang over every door.',
        says: [
          '"Ours were the houses. Theirs is the wall. You will notice which way the gates lock."',
          '"They count us every spring. Every spring we stand somewhere else."',
          '"My grandfather\'s house stood where their hall is. He says that the view was better when it was his."',
        ],
        other: [
          '"There was no wall when we came. Think of it! Anybody could have walked in."',
          '"They grumble. They grumbled before we came, too: it is in their own songs."',
          '"We gave them a hall, a wall and an even road. One day somebody will say thank you, and I shall have to sit down."',
        ],
        elder:
          '"They came on a market day, {two}, and by the evening it was theirs. Nobody was hurt but a goat. That was in my great-grandmother\'s time. They will tell you that they saved us. From what, they are still looking into."',
      },
      trade: {
        name: 'a market',
        seen: 'It is two towns that have grown into each other: a house of {one}, a house of {two}, and between them a market with everything in it twice.',
        says: [
          '"I sell to them what they cannot make, and they sell it back to me with a handle on it."',
          '"There are two words for everything here, and a third one for the price."',
          '"My neighbour thinks that my house is ridiculous. I water her flowers. It is a good street."',
        ],
        elder:
          '"Nobody meant to build a town. {one} were going one way and {two} the other, and both of them stopped for lunch. It has been a long lunch. If you want to buy a thing, buy it here: if we have not got it, there are not two of it."',
      },
      ruins: {
        name: 'a town in a ruin',
        seen: 'Nobody living here built this. {two} built it, and went, and the roofs went after them. {one} have put up washing lines, and lamps, and roofs of their own in the holes.',
        says: [
          '"It was standing empty. An empty house is a sad thing. Now it is a sad thing with soup in it."',
          '"We do not know what this room was for. We keep the potatoes in it. If they come back, we shall ask."',
          '"There is a step on that stair that nobody can explain. We have put a chair on it."',
        ],
        elder:
          '"Some of {two} are living yet, a long way off, and they do not like to be asked about it. The wells went bad, or the king did. We came through in the rain, {one}, with the carts, and there was half a roof. We said: only until it stops."',
      },
    },
    // what a marriage of two has made that neither of them had: by their ids, in the order of the alphabet
    things: {
      'afronauts+burghers': 'a clock with fins, that is going to leave at noon, one of these days',
      'afronauts+curves': 'a great shell of tile that hums when anybody dances near it',
      'afronauts+daykeepers': 'a stair to the sky with the planets going round the top of it, each on the right day',
      'afronauts+domes': 'a small green moon, with a ring, and moss on both sides of it',
      'afronauts+finders': 'a band of nine pieces with nobody in it, made of horns, pans and one good boot',
      'burghers+curves': 'a clock that has melted a little, and has been on time ever since',
      'burghers+daykeepers': 'a clock with twenty small doors, and somebody else comes out of each',
      'burghers+domes': 'a clock of glass that is wound by a bean plant',
      'burghers+finders': 'a cupboard as high as a house, with a drawer for everything and a label on each drawer',
      'curves+daykeepers': 'a feathered serpent in broken tile, long enough for the whole town to sit on',
      'curves+domes': 'a tree of stone that has glass fruit, and in each fruit a smaller tree',
      'curves+finders': "a dragon made of other people's teacups",
      'daykeepers+domes': 'a stair of gardens under a glass sun',
      'daykeepers+finders': 'a wheel of days made of twenty cartwheels, and something hung on every one',
      'domes+finders': 'a glasshouse made of nothing but bottles',
    },
  },
};
