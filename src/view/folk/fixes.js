/* What a land asks of any building (commission 14): built once here, and coloured and decorated by each people in its own
   way (B.C, B.skin). Nothing stands in a doorway, and nothing solid further out than the eaves.
     hot      sails of cloth against the sun, water jars        wet      stilts and a plank walk round the foot, a porch, moss
     cold     snow against the walls, icicles                   ashen    earth heaped half up the walls against the storms
     steppe   a hurdle of woven withies to windward             temperate   greenery up the walls
   Their sign (skin.motif) is on what they put up. What the land does to the streets is in lands.js. */
import { P, raw } from '../kit.js';
import { grid, sculpt } from '../shape.js';
import { mix, tone } from './colour.js';
import { oddHas } from './oddlook.js';

const flat = { edge: 0, ink: 0 };
// their sign on a flat thing at (x, y, z) of put's frame, s across
const mark = (B, put, x, y, z, s) => B.skin.motif(B, s).forEach(([g, c]) => put(B.K.plain, raw(g), c, x, y, z, null, flat));
// the front of a house on either side of its door: fn(from, to)
const beside = (B, gap, fn) => {
  for (const [p, q] of [
    [-B.w / 2, B.doorX - gap],
    [B.doorX + gap, B.w / 2],
  ])
    if (q - p > 0.7) fn(p, q);
};
const FIX = {
  hot(B) {
    const { C, r } = B,
      c = C.cloth[Math.floor(r() * C.cloth.length)],
      s = r() < 0.5 ? -1 : 1;
    if (Math.abs(B.doorX) < B.w / 2 + 1 && B.kind !== 'shop') {
      // a sail over the front, from the wall to two poles
      const put = B.face(0, B.d / 2, 0),
        w = Math.min(4.4, B.w * 0.6),
        x = Math.max(-B.w / 2 + w / 2, Math.min(B.w / 2 - w / 2, B.doorX + s * 0.8));
      put(
        B.K.cloth,
        grid(5, 6, false, (i, j) => {
          const v = i / 4,
            u = j / 6 - 0.5;
          return [
            u * w * (1 - 0.12 * Math.sin(v * Math.PI)),
            2.95 - 0.55 * v - 0.2 * Math.sin(v * Math.PI) * (1 - 2 * Math.abs(u)),
            v * 1.7,
          ];
        }),
        c,
        x,
        0,
        0.05,
        null,
        { edge: 0 },
      );
      // and their sign on the wall beside it
      const m = B.doorX + (B.doorX > 0 ? -1 : 1) * 1.55;
      if (!B.lite && Math.abs(m) < B.w / 2 - 0.5) mark(B, put, m, 2.1, 0.32, 0.75);
      for (const q of [-1, 1]) put(B.K.wood, P.cyl(0.05, 0.06, 2.45, 6), B.L.wood, x + (q * w) / 2, 1.22, 1.72);
    }
    if (B.lite) return;
    const jar = B.face(0, -B.d / 2 - 0.45, 0);
    for (let i = 0; i < 3; i++)
      jar(
        B.K.plain,
        sculpt(9, 7, (a, b, q) => [a * 0.3 * (1 - 0.25 * b), 0.42 + b * 0.42, q * 0.3 * (1 - 0.25 * b)]),
        i % 2 ? '#b0703e' : '#c48850',
        -B.w * 0.3 + i * 0.66,
        0,
        0,
      );
  },
  wet(B) {
    const front = B.face(0, B.d / 2, 0);
    // damp: green at the foot of the walls
    for (const [x, z, len, ry] of [
      [-B.w / 2, 0, B.d, -Math.PI / 2],
      [B.w / 2, 0, B.d, Math.PI / 2],
    ])
      B.face(x, z, ry)(B.K.plain, P.box(len, 0.55, 0.05), '#5c6e44', 0, 0.68, 0.04, null, flat);
    // a porch over the door, so that one can find the key in the rain
    if (Math.abs(B.doorX) < B.w / 2 - 0.9 && B.kind !== 'elder') {
      const rf = B.skin.roofing(B);
      front(rf.k, P.box(2.9, 0.12, 1.5), rf.c, B.doorX, 3.02, 0.72, { rx: 0.3 }, rf.o);
      for (const s of [-1, 1])
        front(B.K.wood, P.cyl(0.06, 0.07, 2.7, 6), B.L.wood, B.doorX + s * 1.25, 1.35, 1.28, null, { uv: 1 });
      if (!B.lite) mark(B, front, B.doorX, 2.76, 1.45, 0.5);
    }
    // a walk of planks on piles round the foot of it, clear of the door
    const c = B.L.wood;
    for (const [x, z, len, ry] of [
      [-B.w / 2 - 0.42, 0, B.d + 1.4, Math.PI / 2],
      [B.w / 2 + 0.42, 0, B.d + 1.4, Math.PI / 2],
      [0, -B.d / 2 - 0.42, B.w, 0],
    ]) {
      const put = B.face(x, z, ry);
      put(B.K.wood, P.box(len, 0.1, 0.78), c, 0, 0.34, 0, null, { uv: 1.4 });
      for (let i = 0, n = Math.max(2, Math.round(len / (B.lite ? 4 : 1.9))); i <= n; i++)
        put(
          B.K.wood,
          P.cyl(0.1, 0.12, i % 2 ? 1.35 : 0.8, 7),
          tone(c, 0.8),
          -len / 2 + (i * len) / n,
          i % 2 ? 0.6 : 0.3,
          0.36,
          null,
          { uv: 1 },
        );
    }
  },
  cold(B) {
    // icicles along the front, and snow at its foot
    const put = B.face(0, B.d / 2, 0),
      n = Math.round(B.w / (B.lite ? 0.9 : 0.36));
    for (let i = 0; i < n; i++) {
      const h = 0.18 + 0.4 * Math.abs(Math.sin(i * 2.3 + B.b.cx)) ** 2;
      put(B.K.plain, raw(P.cone(0.06, h, 4)).rotateX(Math.PI), '#d6ebf5', -B.w / 2 + ((i + 0.5) * B.w) / n, B.H0 - 0.06 - h / 2, 0.34, null, flat); // prettier-ignore
    }
    beside(
      B,
      1,
      (p, q) =>
      put(B.K.plain, sculpt(10, 4, (a, b, c) => [(a * (q - p)) / 2, Math.max(0, b) * 0.42, Math.max(-0.2, c) * 0.5]), '#e8f0f6', (p + q) / 2, 0.05, 0.1, null, { ink: 0.5 }), // prettier-ignore
    );
    if (B.lite) return;
    for (const [x, z, len, ry] of [
      [-B.w / 2, 0, B.d, -Math.PI / 2],
      [B.w / 2, 0, B.d, Math.PI / 2],
      [0, -B.d / 2, B.w, Math.PI],
    ])
      B.face(x, z, ry)(
        B.K.plain,
        sculpt(14, 5, (a, b, q) => [
          a * (len / 2 + 0.3),
          Math.max(0, b) * (0.62 + 0.18 * Math.sin(a * 7 + x)),
          Math.max(-0.1, q) * 0.62,
        ]),
        '#e8f0f6',
        0,
        0,
        0,
        null,
        { ink: 0 },
      );
  },
  ashen(B) {
    // the bank comes round to the front, held back from the door by two boards
    const at = B.face(0, B.d / 2, 0);
    beside(B, 1.05, (p, q) => {
      at(B.K.ground, grid(3, 5, false, (i, j) => [((j / 5 - 0.5) * (q - p)), [1.15 + 0.08 * Math.sin(j * 2.1), 0.7, 0][i], [0, 0.35, 0.85][i]]), B.L.earth, (p + q) / 2, 0, 0.12, null, { uv: 2, edge: 0 }); // prettier-ignore
      const e = p > B.doorX ? p : q;
      at(B.K.wood, P.box(0.1, 1.35, 1), B.L.wood, e, 0.62, 0.5, null, { uv: 1 });
    });
    for (const [x, z, len, ry] of [
      [-B.w / 2, 0, B.d, -Math.PI / 2],
      [B.w / 2, 0, B.d, Math.PI / 2],
      [0, -B.d / 2, B.w, Math.PI],
    ])
      B.face(x, z, ry)(
        B.K.ground,
        grid(3, 8, false, (i, j) => {
          const u = j / 8 - 0.5;
          return [u * (len + (i === 2 ? 1 : 0)), [1.75 + 0.12 * Math.sin(j * 2.1 + x), 1.2, 0][i], [0, 0.45, 1.0][i]];
        }),
        B.L.earth,
        0,
        0,
        0.02,
        null,
        { uv: 2, edge: 0 },
      );
  },
  steppe(B) {
    if (!B.lite)
      for (const a of [0, Math.PI]) {
        // their sign on the hurdle, on both sides of it
        const h = B.face(0, -B.d / 2 - 0.7 + (a ? -0.1 : 0.1), a);
        for (const s of B.w > 7 ? [-1, 1] : [0]) mark(B, h, s * B.w * 0.27, 1.15, 0, 1);
      }
    // the hurdle stands where the wind comes from, behind and beside
    const put = B.face(0, -B.d / 2 - 0.7, Math.PI),
      n = B.lite ? 4 : Math.round(B.w / 0.9);
    for (let i = 0; i <= n; i++)
      put(B.K.wood, P.cyl(0.05, 0.06, 2, 5), B.L.wood, -B.w / 2 + (i * B.w) / n, 1, 0, null, { uv: 1 });
    for (let j = 0; j < (B.lite ? 2 : 6); j++)
      put(
        B.K.wood,
        P.box(B.w + 0.3, 0.2, 0.05),
        mix(B.L.wood, B.C.cloth[j % B.C.cloth.length], j === 2 ? 0.7 : 0.1),
        0,
        0.3 + j * 0.27,
        j % 2 ? 0.05 : -0.05,
        null,
        { uv: 1 },
      );
  },
  temperate(B) {
    if (B.lite || B.r() < 0.35) return;
    // something green has found its way up a corner
    const s = B.r() < 0.5 ? -1 : 1,
      put = B.face((s * B.w) / 2, -B.d / 2 + 0.7, (s * Math.PI) / 2);
    for (let i = 0; i < 26; i++) {
      const y = 0.15 + 3.6 * (i / 26) ** 0.9;
      put(
        B.K.plain,
        sculpt(6, 4, (a, b, q) => [a * 0.2 * (1 + 0.3 * Math.sin(i)), b * 0.17, q * 0.1]),
        ['#4f7a38', '#5f8c42', '#436a34'][i % 3],
        Math.sin(i * 2.4) * 0.5 * (1 - i / 34),
        y,
        0.07,
        null,
        { ink: 0 },
      );
    }
  },
};
function fixes(B, top) {
  const f = FIX[B.st.folk.land];
  if (f && !oddHas(B.st.folk, 'swept')) f(B, top);
}
export { fixes };
