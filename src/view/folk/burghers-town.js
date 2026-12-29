/* The burghers' streets (commission 14): cobbles swept to the last corner, a gutter down each side as straight as a ruler,
   things in rows and in pairs, a maypole with the guilds' shields, and a wall with a roofed walk along its top. */
import { P, raw } from '../kit.js';
import { loft, sculpt } from '../shape.js';
import { PROPS } from '../props.js';
import { mix } from './colour.js';
import { pave } from './street.js';
import { stick } from './stick.js';

const GREEN = ['#4f8a3c', '#5c9a44'];
// a tree cut to a ball, or two, in a square tub
function clipped(T, put, x, z, two) {
  const { K, C, L } = T;
  put(K.wood, P.box(0.78, 0.6, 0.78), C.shutter, x, 0.36, z, null, { uv: 1 });
  for (const s of [-1, 1]) for (const e of [-1, 1]) put(K.wood, P.box(0.1, 0.72, 0.1), C.frame, x + s * 0.38, 0.36, z + e * 0.38);
  put(K.wood, P.cyl(0.05, 0.06, 1, 6), '#6a4a2e', x, 1.1, z);
  const ball = (y, q) =>
    put(
      K.plain,
      sculpt(9, 6, (a, b, c) => [a * q, b * q, c * q]),
      L.snow ? '#a8bcc0' : GREEN[q > 0.4 ? 0 : 1],
      x,
      y,
      z,
    );
  ball(1.7, 0.52);
  if (two) ball(2.4, 0.32);
}
const things = {
  // a pair of clipped trees with a bench between them
  bench(T, put) {
    const { K, C } = T;
    for (const s of [-1, 1]) clipped(T, put, s * 1.45, -0.9, true);
    put(K.wood, P.box(1.8, 0.09, 0.5), C.frame, 0, 0.5, -0.9, null, { uv: 1 });
    put(K.wood, P.box(1.8, 0.4, 0.07), C.frame, 0, 0.88, -1.16, null, { uv: 1 });
    for (const s of [-1, 1]) put(K.wood, P.box(0.1, 0.5, 0.46), C.frame, s * 0.75, 0.25, -0.9);
  },
  // the brooms of the street on their rack, by size, and the buckets under them
  brooms(T, put) {
    const { K, C } = T;
    for (const s of [-1, 1]) put(K.wood, P.box(0.1, 1.7, 0.1), C.frame, s * 1.1, 0.85, -1.3);
    put(K.wood, P.box(2.4, 0.12, 0.14), C.frame, 0, 1.55, -1.26);
    for (let i = 0; i < 5; i++) {
      const x = -0.8 + i * 0.4,
        h = 1.75 - i * 0.12;
      put(K.wood, P.cyl(0.025, 0.025, h, 5), '#b08a54', x, h / 2 + 0.12, -1.12);
      put(K.plain, P.cone(0.15, 0.42, 7), '#d8b060', x, 0.32, -1.12);
      put(K.plain, P.cyl(0.07, 0.07, 0.06, 7), C.shutter, x, 0.52, -1.12, null, { ink: 0 });
    }
    for (const s of [-1, 1]) {
      put(K.wood, P.cyl(0.22, 0.17, 0.34, 9), '#8a6a44', s * 1.5, 0.17, -0.95, null, { uv: 0.8 });
      put(K.plain, P.cyl(0.19, 0.19, 0.02, 9), '#5a8aa8', s * 1.5, 0.32, -0.95, null, { ink: 0 });
    }
  },
  // the rules of the street, on a board with a little roof
  notices(T, put) {
    const { K, C } = T;
    for (const s of [-1, 1]) put(K.wood, P.box(0.13, 2.2, 0.13), C.frame, s * 0.8, 1.1, -1.1);
    put(K.wood, P.box(1.6, 1.05, 0.08), mix(C.frame, '#c8a878', 0.55), 0, 1.45, -1.1, null, { uv: 1 });
    const rf = T.B.skin.roofing(T.B);
    put(rf.k, raw(P.prism(0.7, 0.35, 2.1)).rotateY(Math.PI / 2), rf.c, 0, 2.15, -1.1, null, rf.o);
    for (let i = 0; i < 6; i++) {
      const x = -0.5 + (i % 3) * 0.5,
        y = 1.7 - Math.floor(i / 3) * 0.48;
      put(K.plain, P.box(0.34, 0.4, 0.02), '#f4eeda', x, y, -1.05, null, { ink: 0 });
      if (!T.lite)
        for (let q = 0; q < 4; q++)
          put(K.plain, P.box(0.24, 0.02, 0.01), '#4a4440', x, y + 0.12 - q * 0.08, -1.035, null, { ink: 0 });
    }
  },
  // three barrels for the rain, lids on, handles all one way
  barrels(T, put) {
    const { K, C } = T;
    for (let i = 0; i < 3; i++) {
      const x = -1 + i;
      put(
        K.wood,
        loft(
          [
            { y: 1, r: 0.34 },
            { y: 0.5, r: 0.42 },
            { y: 0, r: 0.34 },
          ],
          { seg: 12, top: true },
        ),
        '#8a6038',
        x,
        0,
        -1.2,
        null,
        { uv: 1 },
      );
      for (const y of [0.22, 0.78]) put(K.plain, P.cyl(0.41, 0.41, 0.06, 12), '#4a4650', x, y, -1.2, null, { ink: 0 });
      put(K.wood, P.cyl(0.38, 0.38, 0.06, 12), C.shutter, x, 1.03, -1.2, null, { uv: 1 });
      put(K.wood, P.box(0.3, 0.06, 0.07), C.frame, x, 1.09, -1.2);
    }
  },
};
const town = {
  things,
  paving(T) {
    const { ts, c, W, at, K } = T,
      stone = mix(T.L.stone, '#ffffff', 0.12),
      size = W * ts;
    pave(T, size, 0.05, mix(T.L.stone, '#8a8478', 0.35), 'cobble', 2.2);
    pave(T, 13 * ts, 0.08, stone, 'cobble', 3);
    // gutters along the two main streets, and a border round the square
    const line = (w, d, x, z) => K.stone.add(P.box(w, 0.1, d), stone, { x, y: 0.09, z }, { uv: 1.6, edge: 0 });
    for (const s of [-1, 1]) {
      const o = at(c) + s * ts * 1.52;
      for (const e of [-1, 1]) {
        const far = (e * (size / 2 + 6.5 * ts)) / 2,
          len = size / 2 - 6.5 * ts;
        line(0.45, len, o, far);
        line(len, 0.45, far, o);
      }
      line(13 * ts, 0.5, 0, at(c) + s * 6.4 * ts);
      line(0.5, 13 * ts, at(c) + s * 6.4 * ts, 0);
    }
  },
  square(T) {
    const { at, c, open, K, st, r } = T;
    // the market: stalls in two rows that face each other
    for (const s of [-1, 1])
      for (const y of [-3, 3]) if (open(c + s * 5, c + y)) PROPS.stall(K, st, r, at(c + s * 5), at(c + y), (-s * Math.PI) / 2);
    for (const s of [-1, 1])
      for (const y of [-6, 6]) {
        const put = T.stand(at(c + s * 3), at(c + y), 0);
        if (open(c + s * 3, c + y)) clipped(T, put, 0, 0, true);
      }
    if (open(c - 4, c - 4)) maypole(T, at(c - 4), at(c - 4));
  },
  wall(T, B, ts) {
    const { K, C, L } = T,
      h = 4.9,
      up = 1.9,
      out = ts + 0.7;
    B.put(K.stone, P.box(ts + 0.02, h + 3, ts + 0.02), L.stone, 0, (h - 3) / 2, 0, null, { uv: 2.5, edge: 0 });
    // the walk: boards and posts under a long roof, with a slit to look out of
    const w = B.skin.wall(B, {}),
      rf = B.skin.roofing(B);
    B.put(w.k, P.box(ts + 0.02, up, out - 0.3), w.c, 0, h + up / 2, 0, null, Object.assign({}, w.o, { edge: 0 }));
    B.put(
      rf.k,
      raw(P.prism(out + 1, 2.1, ts + 0.02)).rotateY(Math.PI / 2),
      rf.c,
      0,
      h + up,
      0,
      null,
      Object.assign({}, rf.o, { edge: 0 }),
    );
    for (const a of [0, Math.PI]) {
      const put = B.face(0, (Math.cos(a) * (out - 0.3)) / 2, a);
      put(K.wood, P.box(ts + 0.02, 0.24, 0.2), C.frame, 0, h + 0.05, 0.02, null, { uv: 2, edge: 0 });
      put(K.wood, P.box(ts + 0.02, 0.2, 0.18), C.frame, 0, h + up - 0.06, 0.02, null, { uv: 2, edge: 0 });
      put(K.wood, P.box(0.22, up, 0.17), C.frame, -ts / 2, h + up / 2, 0.02, null, { uv: 2 });
      put(K.wood, P.box(0.22, up, 0.17), C.frame, 0, h + up / 2, 0.02, null, { uv: 2 });
      if (B.lite) continue;
      for (const s of [-1, 1]) {
        put(K.plain, P.box(0.7, 0.55, 0.05), '#2a2628', s * ts * 0.25, h + up * 0.6, 0.02, null, { ink: 0 });
        stick2(put, K.wood, C.frame, s * ts * 0.25, h - 0.65, -0.35, h, 0.1);
      }
    }
  },
  gate(T, B, tw) {
    const { K, L } = T,
      h = 8,
      up = 2.9,
      w = tw + 0.7;
    B.put(K.stone, P.box(tw, h + 3, tw), L.stone, 0, (h - 3) / 2, 0, null, { uv: 2.5 });
    for (const a of [0, Math.PI]) {
      const put = B.face(0, (Math.cos(a) * tw) / 2, a);
      put(K.plain, P.box(0.3, 1.3, 0.06), '#23242c', 0, 4.6, 0.02);
      banner(T, put, h - 0.6);
    }
    B.skin.edge(B, { y: h, w, d: w });
    B.mass({ y: h, w, h: up, d: w, storey: 1 });
    B.skin.edge(B, { y: h + up, w: w + 0.2, d: w + 0.2 });
    B.skin.dome(B, { y: h + up, r: w * 0.72, h: 6.2, spire: true, n: 4 });
    B.skin.finial(B, 0, h + up + 6, 0, 0.9);
  },
};
// a bracket under the walk
function stick2(put, k, col, x, y0, z0, y1, z1) {
  put(k, P.box(0.14, Math.hypot(y1 - y0, z1 - z0), 0.14), col, x, (y0 + y1) / 2, (z0 + z1) / 2, {
    rx: Math.atan2(z1 - z0, y1 - y0),
  });
}
// the town's banner, halved in two colours, under a rod
function banner(T, put, y) {
  const { K, C } = T;
  put(K.wood, raw(P.cyl(0.05, 0.05, 1.7, 6)).rotateZ(Math.PI / 2), C.frame, 0, y, 0.25);
  for (const s of [-1, 1])
    put(K.cloth, P.box(0.7, 2.5, 0.04), C.cloth[s < 0 ? 0 : 1], s * 0.35, y - 1.3, 0.24, null, { edge: 0 });
}
/* A tall pole wound with a stripe, wreaths on it, and the guilds' shields out on arms to both sides, in order of rank. */
function maypole(T, x, z) {
  const { K, C, L } = T,
    put = T.stand(x, z, Math.PI / 4),
    H = 15;
  put(K.stone, P.cyl(0.9, 1.05, 0.5, 8), L.stone, 0, 0.25, 0, null, { uv: 1.5 });
  const bands = T.lite ? 8 : 20;
  for (let i = 0; i < bands; i++)
    put(K.plain, P.cyl(0.13 + ((bands - i) / bands) * 0.07, 0.135 + ((bands - i) / bands) * 0.07, H / bands, 8), i % 2 ? '#f6f2e6' : C.cloth[0], 0, 0.5 + ((i + 0.5) * H) / bands, 0, null, { ink: i % 2 ? 1 : 0 }); // prettier-ignore
  for (const [i, y] of [5.4, 7.4, 9.4, 11.4].entries()) {
    put(K.wood, P.box(3.4 - i * 0.55, 0.1, 0.1), C.frame, 0, y, 0);
    for (const s of [-1, 1]) {
      const sx = s * (1.35 - i * 0.24);
      // a shield, and on it the sign of a guild: a loaf, a key, a shoe, shears... in plain shapes
      put(K.plain, P.box(0.8, 0.8, 0.07), C.cloth[(i + (s > 0 ? 1 : 2)) % C.cloth.length], sx, y + 0.5, 0);
      put(K.plain, i % 2 ? P.box(0.42, 0.16, 0.1) : raw(P.cyl(0.2, 0.2, 0.1, 10)).rotateX(Math.PI / 2), C.metal, sx, y + 0.5, 0.01, null, { ink: 0 }); // prettier-ignore
    }
  }
  const wreath = (y, q) => {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      put(K.plain, P.blob(0.17), i % 4 === 3 ? C.flowers[(i >> 2) % C.flowers.length] : GREEN[i % 2], Math.sin(a) * q, y, Math.cos(a) * q, null, { ink: 0 }); // prettier-ignore
    }
    if (T.lite) return;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      put(K.plain, P.box(0.03, 1.1, 0.03), C.cloth[1], Math.sin(a) * q * 0.55, y + 0.5, Math.cos(a) * q * 0.55, { rx: -Math.cos(a) * 0.7, rz: Math.sin(a) * 0.7 }, { ink: 0 }); // prettier-ignore
    }
  };
  wreath(12.9, 1);
  wreath(4.4, 1.25);
  T.B.skin.finial(Object.assign({}, T.B, { put }), 0, H + 0.4, 0, 0.8);
}
export { town };
