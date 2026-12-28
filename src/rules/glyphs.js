/* The shapes of the signs (commission 11): pure drawing by numbers, the same for a seed every time. Each world's people
   have their own hand: `style` (where they came from) gives the line, `habit` (what they built) gives how a stroke ends
   and how tall a sign stands. A sign is a body and, for some, a mark; a sign built from two others is the two drawn side
   by side, one over the other, or on a slant, as that people did it. Counting is so many strokes of their own
   kind, and five a sign by itself.

   glyphOf(key) gives { line, fill, w }: two SVG path texts in a 100 x 100 box, one to stroke (w wide) and one to
   fill, which the notebook and the carved stones both draw. Nothing here reads the state. */
import { stream } from './core.js';

const O = 'round';
const circle = (cx, cy, r, n = 12) =>
  Array.from({ length: n }, (_, i) => [cx + Math.sin((i / n) * 6.2832) * r, cy - Math.cos((i / n) * 6.2832) * r]);
// bodies (no single stroke or pair of strokes: those are counting): lists of strokes; a stroke is { p: points, c: closed, s: always curved }
const BODIES = [
  [
    'arch',
    [
      {
        p: [
          [16, 92],
          [18, 40],
          [50, 12],
          [82, 40],
          [84, 92],
        ],
      },
    ],
  ],
  [
    'box',
    [
      {
        p: [
          [20, 20],
          [80, 20],
          [80, 80],
          [20, 80],
        ],
        c: 1,
      },
    ],
  ],
  [
    'tri',
    [
      {
        p: [
          [50, 12],
          [88, 84],
          [12, 84],
        ],
        c: 1,
      },
    ],
  ],
  [
    'chev',
    [
      {
        p: [
          [12, 74],
          [50, 24],
          [88, 74],
        ],
      },
    ],
  ],
  [
    'cross',
    [
      {
        p: [
          [18, 18],
          [82, 82],
        ],
      },
      {
        p: [
          [82, 18],
          [18, 82],
        ],
      },
    ],
  ],
  [
    'wave',
    [
      {
        p: [
          [8, 50],
          [29, 28],
          [50, 50],
          [71, 72],
          [92, 50],
        ],
      },
    ],
  ],
  [
    'hook',
    [
      {
        p: [
          [30, 94],
          [30, 26],
          [58, 10],
          [80, 30],
          [62, 52],
        ],
      },
    ],
  ],
  [
    'fork',
    [
      {
        p: [
          [50, 94],
          [50, 52],
        ],
      },
      {
        p: [
          [16, 12],
          [50, 52],
          [84, 12],
        ],
      },
    ],
  ],
  ['ring', [{ p: circle(50, 50, 34), c: 1, s: O }]],
  [
    'zig',
    [
      {
        p: [
          [22, 12],
          [80, 32],
          [20, 64],
          [78, 88],
        ],
      },
    ],
  ],
  [
    'ladder',
    [
      {
        p: [
          [28, 8],
          [28, 92],
        ],
      },
      {
        p: [
          [72, 8],
          [72, 92],
        ],
      },
      {
        p: [
          [28, 34],
          [72, 34],
        ],
      },
      {
        p: [
          [28, 66],
          [72, 66],
        ],
      },
    ],
  ],
  [
    'cup',
    [
      {
        p: [
          [12, 20],
          [20, 68],
          [50, 88],
          [80, 68],
          [88, 20],
        ],
      },
    ],
  ],
  [
    'lens',
    [
      {
        p: [
          [6, 50],
          [50, 22],
          [94, 50],
          [50, 78],
        ],
        c: 1,
      },
    ],
  ],
  [
    'comb',
    [
      {
        p: [
          [12, 24],
          [88, 24],
        ],
      },
      {
        p: [
          [24, 24],
          [24, 84],
        ],
      },
      {
        p: [
          [50, 24],
          [50, 84],
        ],
      },
      {
        p: [
          [76, 24],
          [76, 84],
        ],
      },
    ],
  ],
  [
    'tee',
    [
      {
        p: [
          [12, 18],
          [88, 18],
        ],
      },
      {
        p: [
          [50, 18],
          [50, 92],
        ],
      },
    ],
  ],
  [
    'half',
    [
      {
        p: [
          [20, 12],
          [68, 24],
          [84, 50],
          [68, 76],
          [20, 88],
        ],
      },
      {
        p: [
          [20, 12],
          [20, 88],
        ],
      },
    ],
  ],
  [
    'steps',
    [
      {
        p: [
          [10, 88],
          [10, 62],
          [38, 62],
          [38, 36],
          [66, 36],
          [66, 12],
          [92, 12],
        ],
      },
    ],
  ],
  [
    'spiral',
    [
      {
        p: [
          [52, 52],
          [66, 44],
          [64, 66],
          [42, 70],
          [26, 50],
          [38, 22],
          [70, 16],
          [92, 40],
        ],
      },
    ],
  ],
  [
    'flag',
    [
      {
        p: [
          [24, 94],
          [24, 8],
          [82, 28],
          [24, 48],
        ],
      },
    ],
  ],
  [
    'star',
    [
      {
        p: [
          [50, 6],
          [50, 94],
        ],
      },
      {
        p: [
          [12, 28],
          [88, 72],
        ],
      },
      {
        p: [
          [88, 28],
          [12, 72],
        ],
      },
    ],
  ],
  [
    'anchor',
    [
      {
        p: [
          [50, 6],
          [50, 90],
        ],
      },
      {
        p: [
          [14, 56],
          [24, 80],
          [50, 92],
          [76, 80],
          [86, 56],
        ],
      },
    ],
  ],
  [
    'fish',
    [
      {
        p: [
          [8, 26],
          [70, 72],
          [92, 50],
          [70, 28],
          [8, 74],
        ],
      },
    ],
  ],
];
// marks: added to a body so that it is another sign; where each lies suits any body
const MARKS = [
  ['dot', [], [[50, 50, 9]]],
  [
    'bar',
    [
      {
        p: [
          [6, 50],
          [94, 50],
        ],
      },
    ],
    [],
  ],
  [
    'under',
    [
      {
        p: [
          [20, 100],
          [80, 100],
        ],
      },
    ],
    [],
  ],
  [
    'over',
    [
      {
        p: [
          [20, -2],
          [80, -2],
        ],
      },
    ],
    [],
  ],
  [
    'dots',
    [],
    [
      [8, 50, 7],
      [92, 50, 7],
    ],
  ],
  [
    'tick',
    [
      {
        p: [
          [72, 4],
          [96, 22],
        ],
      },
      {
        p: [
          [60, 14],
          [84, 32],
        ],
      },
    ],
    [],
  ],
];
// how a people's hand draws: angular or curved, how thick, leaning or not
const HANDS = {
  river: { curve: 0, w: 9, lean: 0, wedge: 1 },
  steppe: { curve: 0, w: 8, lean: 0.14 },
  highland: { curve: 1, w: 11, lean: 0 },
  sea: { curve: 1, w: 7, lean: 0 },
  forest: { curve: 0, w: 7, lean: 0, notch: 1 },
  cat: { curve: 1, w: 6, lean: 0.2, claw: 1 },
};
// how what they built shows in how a stroke ends, and how tall the signs stand
const ENDS = {
  tomb: { end: 'bar', sx: 1, sy: 1 },
  cistern: { end: 'none', sx: 1.04, sy: 0.92 },
  tower: { end: 'none', sx: 0.8, sy: 1.06 },
  granary: { end: 'seed', sx: 0.96, sy: 0.96 },
  road: { end: 'dot', sx: 1.04, sy: 0.88 },
};
const COUNT = {
  1: [[0, 0]],
  2: [
    [-1, 0],
    [1, 0],
  ],
  3: [
    [-2, 0],
    [0, 0],
    [2, 0],
  ],
  4: [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
};
const f = (v) => String(Math.round(v * 10) / 10);

/* The plan of a world's signs: which body and mark each of the plain words has, and how two are joined. `words` in
   order; plain ones only. */
function planOf(seed, words) {
  const r = stream(seed, 'glyphs'),
    shuffle = (a) => {
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    bodies = shuffle(BODIES.map((_, i) => i)),
    marks = shuffle(MARKS.map((_, i) => i)),
    out = {};
  words.forEach((w, i) => {
    // every plain word has a body of its own; a few have a mark besides
    out[w] = { b: bodies[i % bodies.length], m: r() < 0.3 ? marks[i % marks.length] : -1 };
  });
  return {
    shapes: out,
    five: bodies[(words.length + 3) % bodies.length],
    join: ['side', 'stack', 'step'][Math.floor(r() * 3)],
    tally: Math.floor(r() * 3),
  };
}

const CACHE = new Map();
/* o: { seed, style, habit, words (the plain words in order), id, parts: [a, b] or null, n: a number or 0 } */
function glyphOf(o) {
  const key = [o.seed, o.style, o.habit, o.id].join('|');
  if (CACHE.has(key)) return CACHE.get(key);
  const pk = 'plan|' + o.seed;
  if (!CACHE.has(pk)) CACHE.set(pk, planOf(o.seed, o.words));
  const plan = CACHE.get(pk),
    hand = HANDS[o.style] || HANDS.sea,
    ends = ENDS[o.habit] || ENDS.cistern,
    out = { line: '', fill: '', w: hand.w };
  // a box within the sign: x, y, scale across and down
  const put = (strokes, dots, bx) => {
    const T = ([x, y]) => {
      let X = (x - 50) * ends.sx * 0.84,
        Y = (y - 50) * ends.sy * 0.84;
      X -= Y * hand.lean;
      return [50 + X * bx[2] + bx[0], 50 + Y * bx[3] + bx[1]];
    };
    for (const st of strokes) {
      const p = st.p.map(T),
        curved = st.s || (hand.curve && p.length > 2);
      out.line += path(p, st.c, curved);
      if (hand.claw)
        out.line += path(
          p.map(([x, y]) => [x + 9, y + 5]),
          st.c,
          curved,
        );
      if (st.c) continue;
      for (const [a, b] of [
        [p[0], p[1]],
        [p[p.length - 1], p[p.length - 2]],
      ]) {
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          ux = (b[0] - a[0]) / d,
          uy = (b[1] - a[1]) / d,
          k = Math.min(bx[2], bx[3]);
        if (ends.end === 'bar')
          out.line +=
            'M' + f(a[0] - uy * 8 * k) + ' ' + f(a[1] + ux * 8 * k) + 'L' + f(a[0] + uy * 8 * k) + ' ' + f(a[1] - ux * 8 * k);
        else if (ends.end === 'dot') out.fill += dot(a[0], a[1], 7.5 * k);
        else if (ends.end === 'seed') out.fill += seed(a[0], a[1], ux, uy, 10 * k);
      }
      if (hand.wedge) {
        // a cut that begins with the corner of the reed
        const [a, b] = p,
          d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          ux = (b[0] - a[0]) / d,
          uy = (b[1] - a[1]) / d,
          k = Math.min(bx[2], bx[3]) * 13;
        out.fill +=
          'M' +
          f(a[0] - uy * k - ux * k * 0.4) +
          ' ' +
          f(a[1] + ux * k - uy * k * 0.4) +
          'L' +
          f(a[0] + uy * k - ux * k * 0.4) +
          ' ' +
          f(a[1] - ux * k - uy * k * 0.4) +
          'L' +
          f(a[0] + ux * k * 1.7) +
          ' ' +
          f(a[1] + uy * k * 1.7) +
          'Z';
      }
      if (hand.notch && p.length === 2) {
        const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2],
          k = 7 * Math.min(bx[2], bx[3]);
        out.line += 'M' + f(m[0] - k) + ' ' + f(m[1] - k) + 'L' + f(m[0] + k) + ' ' + f(m[1] + k);
      }
    }
    for (const [x, y, r] of dots) {
      const [X, Y] = T([x, y]);
      out.fill += dot(X, Y, r * 0.95 * Math.min(bx[2], bx[3]) + 1.5);
    }
  };
  const plain = (id, bx) => {
    const q = plan.shapes[id];
    if (!q) return;
    const m = q.m >= 0 ? MARKS[q.m] : [0, [], []];
    put(BODIES[q.b][1].concat(m[1]), m[2], bx);
  };
  if (o.n === 5) {
    // five: their strokes gathered under one bar, as a hand is
    for (const x of [-30, -10, 10, 30])
      put(
        [
          {
            p: [
              [50 + x, 34],
              [50 + x * 1.15, 84],
            ],
          },
        ],
        [],
        [0, 0, 1, 1],
      );
    put(
      [
        {
          p: [
            [8, 18],
            [92, 18],
          ],
        },
      ],
      [],
      [0, 0, 1, 1],
    );
  } else if (o.n) {
    for (const [i, j] of COUNT[o.n]) {
      const x = 50 + i * 15,
        y = 50 + j * 20;
      if (plan.tally === 0)
        put(
          [
            {
              p: [
                [x, y - 24 / (j ? 1.6 : 1)],
                [x, y + 24 / (j ? 1.6 : 1)],
              ],
            },
          ],
          [],
          [0, 0, 1, 1],
        );
      else if (plan.tally === 1) put([], [[x, y, 10]], [0, 0, 1, 1]);
      else put([{ p: circle(x, y, 10, 8), c: 1, s: O }], [], [0, 0, 1, 1]);
    }
  } else if (o.parts) {
    const [a, b] = o.parts;
    if (plan.join === 'side') {
      plain(a, [-26, 0, 0.5, 0.86]);
      plain(b, [26, 0, 0.5, 0.86]);
    } else if (plan.join === 'stack') {
      plain(a, [0, -26, 0.8, 0.5]);
      plain(b, [0, 26, 0.8, 0.5]);
    } else {
      plain(a, [-22, -22, 0.6, 0.6]);
      plain(b, [22, 22, 0.6, 0.6]);
    }
    out.w = hand.w * 0.78;
  } else plain(o.id, [0, 0, 1, 1]);
  if (CACHE.size > 400) CACHE.clear();
  CACHE.set(key, out);
  return out;
}
function path(p, closed, curved) {
  let d = 'M';
  if (!curved) return d + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + (closed ? 'Z' : '');
  const n = p.length,
    mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    const s = mid(p[n - 1], p[0]);
    d += f(s[0]) + ' ' + f(s[1]);
    for (let i = 0; i < n; i++) {
      const m = mid(p[i], p[(i + 1) % n]);
      d += 'Q' + f(p[i][0]) + ' ' + f(p[i][1]) + ' ' + f(m[0]) + ' ' + f(m[1]);
    }
    return d + 'Z';
  }
  d += f(p[0][0]) + ' ' + f(p[0][1]);
  for (let i = 1; i < n - 1; i++) {
    const m = i === n - 2 ? p[n - 1] : mid(p[i], p[i + 1]);
    d += 'Q' + f(p[i][0]) + ' ' + f(p[i][1]) + ' ' + f(m[0]) + ' ' + f(m[1]);
  }
  return d;
}
const dot = (x, y, r) =>
  'M' +
  f(x - r) +
  ' ' +
  f(y) +
  'a' +
  f(r) +
  ' ' +
  f(r) +
  ' 0 1 0 ' +
  f(2 * r) +
  ' 0a' +
  f(r) +
  ' ' +
  f(r) +
  ' 0 1 0 ' +
  f(-2 * r) +
  ' 0Z';
const seed = (x, y, ux, uy, k) =>
  'M' +
  f(x - ux * k) +
  ' ' +
  f(y - uy * k) +
  'Q' +
  f(x - uy * k * 0.8) +
  ' ' +
  f(y + ux * k * 0.8) +
  ' ' +
  f(x + ux * k) +
  ' ' +
  f(y + uy * k) +
  'Q' +
  f(x + uy * k * 0.8) +
  ' ' +
  f(y - ux * k * 0.8) +
  ' ' +
  f(x - ux * k) +
  ' ' +
  f(y - uy * k) +
  'Z';

export { glyphOf };
