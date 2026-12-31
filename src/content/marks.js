/* What each people leaves on its land (commission 17; rules/marks.js, drawn in view/folk/marks/): small things by the roads and out in the fields, an old
   house of theirs from long ago, and one wonder, far from any town, of which there is one in a world or none.

   by      'road' (beside a road) or 'wild'
   solid   where one cannot walk through it: [x, z, how wide to each side], in metres from its middle, its front to +z
   says    the first time you come to one in a world   */
export default {
  marks: {
    perRegion: 9, // in each region, at most
    apart: 4, // tiles between two of them
    ruins: 0.75, // how likely a region has an old house of theirs
    wonder: 0.6, // how likely a world has the wonder of each of its peoples (one of them it has for certain)
    peoples: {
      burghers: {
        marks: [
          {
            id: 'milestone',
            by: 'road',
            solid: [[0, 0, 0.5]],
            name: 'a milestone',
            says: 'A milestone. It gives the distance to the next town, and the last one, and to the milestone.',
          },
          {
            id: 'fingerpost',
            by: 'road',
            solid: [[0, 0, 0.3]],
            name: 'a seven-armed signpost',
            says: 'A signpost with seven arms. Six point to towns. The seventh says: Not this way, and it is right.',
          },
          {
            id: 'weatherhouse',
            by: 'road',
            solid: [[0, 0, 0.9]],
            name: 'a weather house',
            says: 'A small house on a post, with a clock, and two doors. If it is to rain, somebody comes out of the left one.',
          },
          {
            id: 'stile',
            by: 'wild',
            solid: [
              [-3.2, 0, 1.4],
              [3.2, 0, 1.4],
              [-5.4, 0, 1.2],
              [5.4, 0, 1.2],
            ],
            name: 'a stile',
            says: 'Some hedge, and in the middle of it a stile, so that one can get over. You could go round. Nobody goes round.',
          },
          {
            id: 'windpump',
            by: 'wild',
            solid: [[0, 0, 1.4]],
            name: 'a wind pump',
            says: 'A small mill in a field, all by itself, lifting water out of a ditch and into the next one.',
          },
        ],
        ruin: {
          id: 'oldmill',
          solid: [
            [-2.6, 0, 1.0],
            [2.6, 0, 1.0],
            [0, -2.6, 1.6],
          ],
          name: 'an old mill',
          says: 'Half of a mill. A tree has come up where the post was, and in the wind it turns a little, as if it had been told.',
        },
        wonder: {
          id: 'drybridge',
          solid: [
            [-36, 0, 2.6],
            [-30, 0, 3],
            [-18, 0, 2.8],
            [-6, 0, 2.8],
            [6, 0, 2.8],
            [18, 0, 2.8],
            [30, 0, 3],
            [36, 0, 2.6],
          ],
          name: 'the bridge that is waiting',
          says: 'A bridge of five arches with a street of houses on it, and no water. It was built for a river, which has been written to. There is a lamp in one of the windows, in case.',
        },
      },
      daykeepers: {
        marks: [
          {
            id: 'daystone',
            by: 'road',
            solid: [[0, 0, 0.7]],
            name: 'a day stone',
            says: 'A tall stone with one day on it, painted this year. On the day itself somebody will come and paint it again.',
          },
          {
            id: 'firestep',
            by: 'wild',
            solid: [[0, 0, 2.2]],
            name: 'a fire step',
            says: 'Four steps up on every side, and a bowl on top. The ash in it is warm.',
          },
          {
            id: 'sunpair',
            by: 'wild',
            solid: [
              [-1.3, 0, 0.5],
              [1.3, 0, 0.5],
            ],
            name: 'the two pillars',
            says: 'Two pillars, a hand’s breadth from being a door. One morning in the year the sun comes up just between them, and the rest of the year they keep the place free.',
          },
          {
            id: 'shadetree',
            by: 'road',
            solid: [[0, 0, 1.4]],
            name: 'a painted tree',
            says: 'An old tree with its trunk painted, and a round bench. You sit down, and find that you have been expected to.',
          },
          {
            id: 'mazebed',
            by: 'wild',
            solid: [[0, 0, 0.8]],
            name: 'a field in steps',
            says: 'Maize, beans and gourds, growing up one another in rings. They seem to have come to an arrangement.',
          },
        ],
        ruin: {
          id: 'oldtemple',
          solid: [[0, -0.6, 3.6]],
          name: 'a hill that has corners',
          says: 'It is a hill, with grass on it, and it has corners. Somebody painted all of this red once. A fig tree is holding what is left together, and also taking it apart.',
        },
        wonder: {
          id: 'serpent',
          solid: [[0, 0, 8]],
          name: 'the serpent of days',
          says: 'A serpent of stone lies in three rings round a hill of stairs, with a feather for every day of the year. When the sun stands low its shadow seems to go forward. Everybody here says that it does, about as fast as one gets older.',
        },
      },
      domes: {
        marks: [
          {
            id: 'bellglass',
            by: 'wild',
            solid: [[0, 0, 1.1]],
            name: 'a glass over a flower',
            says: 'A glass bell as high as you are, and in it one small flower, of no particular kind. It has never been explained. It looks well.',
          },
          {
            id: 'hives',
            by: 'wild',
            solid: [
              [-1.6, 0, 0.7],
              [0.2, -1.2, 0.7],
              [1.7, 0.2, 0.7],
            ],
            name: 'white hives',
            says: 'Round white hives, humming on one note. When you hum with them they go up by a third.',
          },
          {
            id: 'raincup',
            by: 'road',
            solid: [[0, 0, 0.8]],
            name: 'a rain cup',
            says: 'A tall white flower that is a cup, that fills when it rains, and gives a little at the foot of it when it does not. It is for whoever comes by.',
          },
          {
            id: 'pebblelamps',
            by: 'road',
            solid: [],
            name: 'lamps like pebbles',
            says: 'Smooth white stones lie along the way, and of a night they are a little bright. Just enough.',
          },
          {
            id: 'mossring',
            by: 'wild',
            solid: [[0, 0, 0.6]],
            name: 'a ring to be quiet in',
            says: 'A ring of low seats grown over with moss, all looking at a stone, and the stone at nothing. You sit for a while. It does help.',
          },
        ],
        ruin: {
          id: 'oldbubble',
          solid: [[0, -1.5, 1.2]],
          name: 'a glass house, open',
          says: 'It was a glass house, one of the first, and one pane after another fell in. What was growing in it did not mind. It has simply gone on, outward.',
        },
        wonder: {
          id: 'mothertree',
          solid: [[0, 0, 5.5]],
          name: 'the first tree',
          says: 'It was the only thing alive in the first dome of all, and as high as a hand. It went through the roof, and nobody had the heart. Now they hang their lamps in it, and some of them have gone to live up there.',
        },
      },
      afronauts: {
        marks: [
          {
            id: 'mast',
            by: 'wild',
            solid: [[0, 0, 0.8]],
            name: 'a listening mast',
            says: 'A mast with a gold ear on it, turned to one place in the sky. Put your own ear to the foot of it, and you can hear a very old song, or possibly the wind.',
          },
          {
            id: 'starpost',
            by: 'road',
            solid: [[0, 0, 0.3]],
            name: 'a star post',
            says: 'The way to town: ten minutes, dancing. The way home, it says under that: forty thousand years. Mind your head.',
          },
          {
            id: 'ringpad',
            by: 'wild',
            solid: [],
            name: 'a place to land',
            says: 'Rings of light on the ground, one within the other, swept every morning. Nobody has come down here yet. It is still swept every morning.',
          },
          {
            id: 'bassstone',
            by: 'road',
            solid: [[0, 0, 1.4]],
            name: 'a stack to dance by',
            says: 'Boxes as high as a house, standing in a meadow, with cones in them as wide as your arms. You feel it in your stomach before you hear it.',
          },
          {
            id: 'goldgate',
            by: 'road',
            solid: [
              [-2.6, 0, 0.6],
              [2.6, 0, 0.6],
            ],
            name: 'a gate with no wall',
            says: 'A golden gate stands over the road, with no wall to either side. You go through it anyway, and you go through it better than you have been going.',
          },
        ],
        ruin: {
          id: 'oldpod',
          solid: [[0, 0, 2.4]],
          name: 'an old pod',
          says: 'A small ship lies on its side, green all over, with birds in the engine. On the inside of the door is a mark for how tall somebody was each year, until they could not get in any more.',
        },
        wonder: {
          id: 'goldrecord',
          solid: [
            [-9, 0, 3.4],
            [-3, 0, 3.4],
            [3, 0, 3.4],
            [9, 0, 3.4],
          ],
          name: 'the golden groove',
          says: 'It stands on its edge in the ground, as high as a hill, and it is gold, and it has a groove. They set it down so that whoever came by would know that they had been good company. In a west wind it plays.',
        },
      },
      curves: {
        marks: [
          {
            id: 'lizardbench',
            by: 'road',
            solid: [[0, -0.4, 1.0]],
            name: 'a bench with a tail',
            says: 'It is a bench, all broken plates, and one end of it has eyes. You sit down on the other.',
          },
          {
            id: 'leaningarch',
            by: 'road',
            solid: [
              [-2.3, 0, 0.8],
              [2.3, 0, 0.8],
            ],
            name: 'a leaning arch',
            says: 'It leans, as it would if you had asked a rope how to stand up. Everything about it looks wrong, and it has not moved in two hundred years.',
          },
          {
            id: 'mushroomroof',
            by: 'wild',
            solid: [[0, 0, 0.7]],
            name: 'a mushroom to stand under',
            says: 'Somebody was caught in the rain here once, and came back afterwards with a cartload of tiles.',
          },
          {
            id: 'drinkingfrog',
            by: 'road',
            solid: [[0, 0, 1.0]],
            name: 'a fountain with a face',
            says: 'It has a wide mouth, and water comes out of it, and it looks as pleased as if it had thought of water by itself.',
          },
          {
            id: 'snailstone',
            by: 'wild',
            solid: [[0, 0, 1.4]],
            name: 'a stone snail',
            says: 'A snail as high as your chest, going to the town. By the wear of the path behind it somebody turns it a little forward each year.',
          },
        ],
        ruin: {
          id: 'oldchimneys',
          solid: [
            [-2.2, -0.6, 1.0],
            [1.4, -1.6, 1.0],
            [2.4, 1.4, 0.8],
          ],
          name: 'three chimneys',
          says: 'The house has gone back into the ground, and only its chimneys are left, standing about like people who have come to a party on the wrong day.',
        },
        wonder: {
          id: 'dragon',
          solid: [
            [-18, -2.5, 2],
            [-11, -7.1, 3.2],
            [-6, -8, 4],
            [-2, -8.5, 4.6],
            [3, -7.7, 4.6],
            [7, -6.5, 4.4],
            [11, -3.5, 4],
            [13.5, 0, 3.2],
            [15, 5, 2.3],
            [13.5, 10, 2.2],
            [11.5, 13.8, 2],
          ],
          name: 'the dragon that is asleep',
          says: 'It is a hill, and somebody has only helped it a little: scales, of every plate in three towns, and a back one can see from the sea, and one eye. The eye is shut. It has been thought best to leave it so.',
        },
      },
      finders: {
        marks: [
          {
            id: 'loosedoor',
            by: 'wild',
            solid: [[0, 0, 0.7]],
            name: 'a door in a field',
            says: 'A door, in its frame, in a field. You walk round it. There is nothing behind it. You knock, to be polite.',
          },
          {
            id: 'panman',
            by: 'wild',
            solid: [[0, 0, 0.5]],
            name: 'a man of pans',
            says: 'Pans, a coat, and a colander for a face. No bird has ever been afraid of him, and by now several live in him.',
          },
          {
            id: 'oarpost',
            by: 'road',
            solid: [[0, 0, 0.3]],
            name: 'a post of oars',
            says: 'An oar for each place one can go to. One says: Where I got this oar.',
          },
          {
            id: 'bathbed',
            by: 'road',
            solid: [[0, 0, 1.1]],
            name: 'a bath of flowers',
            says: 'A bathtub, full of flowers to the brim, with its taps still on. One of them is dripping. It must be coming from somewhere.',
          },
          {
            id: 'highchair',
            by: 'wild',
            solid: [[0, 0, 0.9]],
            name: 'a chair to look from',
            says: 'An armchair, at the top of a ladder. It has been put exactly where the view is.',
          },
        ],
        ruin: {
          id: 'oldheap',
          solid: [[0, -0.4, 2.2]],
          name: 'the first heap',
          says: 'The oldest of their houses are heaps again, and grass has grown on them. Here is the end of a bed. Somebody has been through it, and left the best piece on top, where one can see it.',
        },
        wonder: {
          id: 'greatwheel',
          solid: [
            [-7, 0, 2],
            [7, 0, 2],
          ],
          name: 'the wheel of everything',
          says: 'A wheel as high as a hill, and it turns. Where others would have hung seats they have hung a boat, a bath, a bed, half a coach, a sofa, a teacup, a pulpit and a cupboard with a cat in it. One gets on wherever one likes, but it takes a while to come round to the bed.',
        },
      },
    },
  },
};
