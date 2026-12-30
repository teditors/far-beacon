/* What else the Afronauts build (rules/works.js; drawn in view/folk/works/afronauts.js). */
export default {
  records: {
    of: 'afronauts',
    near: 'square',
    size: [3, 3],
    name: 'the songhouse',
    says: 'Every song there has been is in here, on its edge, in order of how it makes you feel. One of them is going round. Somebody has written the rules on the wall: 1. Put it back. 2. In the right place. 3. Dance.',
    solid: 'RE',
    floors: [
      {
        id: 'stacks',
        y: 0,
        name: 'the songhouse',
        map: [
          '#########',
          '##.....##',
          '#E.....E#',
          '#..RRR..#',
          '#..RRR..#',
          '#..RRR..#',
          '#E.....E#',
          '##.....##',
          '####.####',
        ],
      },
    ],
    tasks: [
      {
        what: 'filing',
        word: 'putting a record back, in the right place',
        n: 3,
        who: 'grown',
        hours: [
          [9, 12],
          [13, 18],
        ],
        at: [
          [0, 3.2, 1, 2, 'work'],
          [0, 5.6, 1.1, 2, 'work'],
          [0, 7, 4.4, 1, 'work'],
        ],
      },
      {
        what: 'listening',
        word: 'dancing to the one that is on',
        n: 3,
        hours: [[18.5, 22.5]],
        at: [
          [0, 2, 4.5, 1, 'groove'],
          [0, 5.4, 6.2, 2, 'groove'],
          [0, 2.6, 6.3, 2, 'groove'],
        ],
      },
    ],
  },
  barber: {
    of: 'afronauts',
    near: 'square',
    size: [3, 3],
    name: 'the barber’s',
    says: 'You are told to sit down, and that you do not look it. On the wall are forty heads of hair, each of which was, for one summer, the only one to have.',
    solid: 'CM',
    floors: [
      {
        id: 'chairs',
        y: 0,
        out: 1,
        name: 'the barber’s',
        map: [
          '#########',
          '#MMMMMMM#',
          '#.......#',
          '#.C.C.C.#',
          '#.......#',
          '#.......#',
          '#.......#',
          '#.......#',
          '####.####',
        ],
        things: [
          ['bench', 0.95, 5.4, 1],
          ['bench', 7.05, 5.4, 3],
        ],
      },
    ],
    tasks: [
      {
        what: 'cutting',
        word: 'cutting hair, and giving advice',
        n: 2,
        who: 'grown',
        hours: [
          [9, 12.5],
          [13.5, 19],
        ],
        at: [
          [0, 3, 3.4, 3, 'work'],
          [0, 5, 3.4, 3, 'work'],
        ],
      },
      {
        what: 'waiting',
        word: 'waiting for a haircut, and giving advice',
        n: 2,
        hours: [
          [9.3, 12.3],
          [14, 18.5],
        ],
        at: [
          [0, 1, 5.2, 1, 'sit', 0.46],
          [0, 7, 5.6, 3, 'sit', 0.46],
        ],
      },
    ],
  },
  planetarium: {
    of: 'afronauts',
    near: 'edge',
    size: [3, 3],
    name: 'the house of home',
    says: 'It is dark, and then it is not: overhead are the stars as they are from the other place, the one they came from. They go round slowly. Nobody ever says anything for the first while.',
    solid: 'S',
    floors: [
      {
        id: 'stars',
        y: 0,
        name: 'the house of home',
        map: [
          '#########',
          '##.....##',
          '#.......#',
          '#.......#',
          '#...S...#',
          '#.......#',
          '#.......#',
          '##.....##',
          '####.####',
        ],
        things: [
          ['bench', 1.4, 2.4, 1],
          ['bench', 1.4, 5.4, 1],
          ['bench', 6.6, 2.4, 3],
          ['bench', 6.6, 5.4, 3],
        ],
      },
    ],
    tasks: [
      {
        what: 'homestars',
        word: 'looking at the stars of home',
        n: 4,
        hours: [
          [15, 17.5],
          [19, 23],
        ],
        at: [
          [0, 1.4, 2.4, 1, 'sit', 0.46],
          [0, 1.4, 5.4, 1, 'sit', 0.46],
          [0, 6.6, 2.4, 3, 'sit', 0.46],
          [0, 6.6, 5.4, 3, 'sit', 0.46],
        ],
      },
    ],
  },
  luthier: {
    of: 'afronauts',
    size: [3, 3],
    name: 'the workshop of loud things',
    says: 'Horns hang from the ceiling like fruit. A row of strings goes from the floor to the roof, and the whole building is what they are strung on. You may touch it once.',
    solid: 'DHB',
    floors: [
      {
        id: 'loud',
        y: 0,
        out: 1,
        name: 'the workshop of loud things',
        map: [
          '#########',
          '#BBB.HHH#',
          '#.......#',
          '#.......#',
          '#..DD...#',
          '#..DD...#',
          '#.......#',
          '#.......#',
          '####.####',
        ],
        things: [
          ['stool', 2, 2.1, 2],
          ['stool', 6.6, 5.2, 3],
        ],
      },
    ],
    tasks: [
      {
        what: 'tuning',
        word: 'tuning something large',
        n: 2,
        who: 'grown',
        hours: [
          [9, 12],
          [13, 17.5],
        ],
        at: [
          [0, 5.6, 2.1, 2, 'work'],
          [0, 1.2, 2, 2, 'work'],
        ],
      },
      {
        what: 'drumming',
        word: 'trying the drum',
        n: 1,
        hours: [[16, 19]],
        at: [[0, 3.6, 6.1, 2, 'work']],
      },
    ],
  },
};
