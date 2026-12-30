/* Expecting somebody (commission 16): garlands over the streets, a red carpet from the gate, and a great chair in the square that nobody may sit in. See conditions.js for the
   parts. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt, tube } from '../shape.js';
import { cloth, flat, pot, soft, strung } from './bits.js';
import { mix, tone } from './colour.js';

const { sin, cos, abs, PI } = Math;
const RED = '#b8242c',
  GOLD = '#e0ac3c',
  LEAVES = ['#5f8f42', '#4f7e3c'];
// a garland: leaves all along it, and a flower at every step
function garland(put, K, C, a, b, n, sag) {
  strung(put, K, a, b, n, sag, (x, y, z, i) => {
    put(K.plain, sculpt(6, 4, (p, q, r) => [p * 0.34, q * 0.17, r * 0.2]), LEAVES[i % 2], x, y, z, { ry: i * 0.4 }, { ink: 0.5, edge: 0 });
    if (Q.lite) return;
    for (let k = 0; k < 3; k++) put(K.plain, P.ball(0.1, 6, 5), k ? cloth(C, i + k) : '#fbf6ea', x + (k - 1) * 0.17, y - 0.06 + (k % 2) * 0.12, z + 0.16, null, flat); // prettier-ignore
  }, LEAVES[1], 0.05); // prettier-ignore
}
/* The chair on its step, under a canopy; its seat 1.05 m up. */
function throne(put, K, C, B) {
  const wood = mix(C.trim, '#5a3a24', 0.4);
  put(K.stone, P.box(4.4, 0.24, 3.2), B.L.stone, 0, 0.12, 0, null, { uv: 2 });
  put(K.cloth, P.box(3.8, 0.05, 2.7), RED, 0, 0.26, 0, null, soft);
  put(K.wood, P.box(1.45, 0.24, 1.15), wood, 0, 0.92, -0.1, null, { uv: 1 });
  put(K.cloth, P.box(1.2, 0.18, 1.0), cloth(C, 0), 0, 1.1, -0.08, null, soft);
  put(K.wood, P.box(1.5, 2.3, 0.2), wood, 0, 1.75, -0.68, null, { uv: 1 });
  put(K.cloth, P.box(1.1, 1.5, 0.08), cloth(C, 0), 0, 1.95, -0.55, null, soft);
  put(
    K.chrome,
    sculpt(12, 6, (a, b, c) => [a * 0.78, Math.max(0, b) * 0.5, c * 0.12]),
    GOLD,
    0,
    2.88,
    -0.68,
    null,
    soft,
  );
  for (const s of [-1, 1]) {
    for (const z of [-0.6, 0.4]) put(K.wood, P.cyl(0.09, 0.07, 0.85, 8), wood, s * 0.62, 0.68, z, null, soft);
    put(K.wood, P.box(0.18, 0.14, 1.1), wood, s * 0.74, 1.52, -0.1, null, soft);
    put(K.wood, P.cyl(0.06, 0.06, 0.5, 7), wood, s * 0.74, 1.27, 0.36, null, soft);
    put(K.chrome, P.ball(0.12, 9, 7), GOLD, s * 0.74, 1.62, 0.44, null, soft);
    put(K.chrome, P.ball(0.13, 9, 7), GOLD, s * 0.72, 3.0, -0.68, null, soft);
    // the poles of the canopy
    for (const z of [-1.2, 1.2]) put(K.wood, P.cyl(0.06, 0.07, 3.9, 7), C.trim, s * 1.85, 2.1, z, null, soft);
  }
  put(
    K.cloth,
    raw(P.cone(1, 1.1, 4))
      .rotateY(PI / 4)
      .scale(2.9, 1, 2.0),
    cloth(C, 1),
    0,
    4.6,
    0,
    null,
    soft,
  );
  for (const s of [-1, 1]) {
    put(K.cloth, P.box(3.95, 0.4, 0.04), RED, 0, 3.92, s * 1.24, null, soft);
    put(K.cloth, P.box(0.04, 0.4, 2.5), RED, s * 1.9, 3.92, 0, null, soft);
  }
  for (const [g, q] of B.skin.motif(B, 0.62)) put(K.plain, raw(g), q, 0, 2.05, -0.5, null, flat);
}
// you, as they remember you
function likeness(put, K, C) {
  const st = '#b8b2a4';
  put(K.plain, loft([{ y: 2.02, r: 0.12 }, { y: 1.9, rx: 0.34, rz: 0.2 }, { y: 1.5, rx: 0.3, rz: 0.22 }, { y: 1.2, rx: 0.32, rz: 0.26 }], { seg: 12 }), st, 0, 0, -0.2, null, soft); // prettier-ignore
  put(
    K.plain,
    sculpt(11, 8, (a, b, c) => [a * 0.21, b * 0.25, c * 0.2]),
    st,
    0,
    2.27,
    -0.16,
    null,
    soft,
  );
  put(K.plain, P.cone(0.07, 0.2, 6), st, 0.02, 2.25, 0.07, { rx: PI / 2 }, soft); // (the nose is somebody else's)
  for (const s of [-1, 1]) {
    put(K.plain, tube([[s * 0.32, 1.86, -0.2, 0.08], [s * 0.52, 1.6, 0, 0.07], [s * 0.7, 1.62, 0.36, 0.065]], { seg: 6, smooth: 1 }), st, 0, 0, 0, null, soft); // prettier-ignore
    put(K.plain, tube([[s * 0.18, 1.24, -0.1, 0.13], [s * 0.24, 1.26, 0.5, 0.12], [s * 0.24, 0.5, 0.62, 0.1]], { seg: 6, smooth: 1 }), st, 0, 0, 0, null, soft); // prettier-ignore
    put(K.plain, P.box(0.05, 0.07, 0.02), '#4a4640', s * 0.08, 2.32, 0.03, null, flat);
  }
  // a very good hat
  put(K.cloth, P.cyl(0.44, 0.46, 0.05, 16), cloth(C, 1), 0, 2.45, -0.16, { rx: -0.08 }, soft);
  put(K.cloth, P.cyl(0.2, 0.25, 0.34, 14), cloth(C, 1), 0, 2.63, -0.18, { rx: -0.08 }, soft);
  put(K.plain, P.cyl(0.255, 0.258, 0.08, 14), RED, 0, 2.5, -0.17, { rx: -0.08 }, flat);
  put(
    K.plain,
    tube(
      [
        [0.2, 2.56, -0.2, 0.02],
        [0.36, 2.9, -0.32, 0.05],
        [0.3, 3.1, -0.5, 0.015],
      ],
      { seg: 5, smooth: 2 },
    ),
    '#fbf6ea',
    0,
    0,
    0,
    null,
    soft,
  );
}
const expecting = {
  building(B, build) {
    const top = build(),
      { K, C } = B,
      front = B.face(0, B.d / 2, 0),
      z = 0.3;
    if (B.st.folk.after === 'guest') return top; // (put away at last)
    // a swag on each side of the door, a wreath over it, and flags
    const y = B.H0 - 0.35;
    for (const [p, q] of [
      [-B.w / 2, B.doorX - 0.9],
      [B.doorX + 0.9, B.w / 2],
    ])
      if (q - p > 1.4) garland(front, K, C, [p, y, z], [q, y, z], Math.round((q - p) / (B.lite ? 1.6 : 0.6)), 0.55);
    if (!B.lite) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * PI * 2;
        front(K.plain, sculpt(6, 4, (p, q, r) => [p * 0.17, q * 0.14, r * 0.1]), i % 3 ? LEAVES[i % 2] : cloth(C, i), B.doorX + sin(a) * 0.32, 2.75 + cos(a) * 0.32, z, null, { ink: 0.4, edge: 0 }); // prettier-ignore
      }
      for (const s of [-1, 1])
        if (abs(B.doorX + s * 0.95) < B.w / 2) pot(front, K, B.doorX + s * 0.95, 0.42, 1.1, GOLD, cloth(C, s + 2));
    }
    return top;
  },
  town(T) {
    const { K, C, at, c, ts, W, lite, open } = T,
      after = T.st.folk.after;
    if (after === 'guest') return;
    let i = 0;
    for (const e of [-1, 1])
      for (const q of lite ? [8.6] : [7.4, 10.6, 13.8])
        for (const turned of [false, true]) {
          const a = at(c) + e * q * ts,
            put = T.stand(turned ? a : at(c), turned ? at(c) : a, turned ? PI / 2 : 0),
            off = 1.84 * ts,
            held = [-1, 1].map((s) => {
              if (!open(Math.round(c + (turned ? e * q : s * 1.84)), Math.round(c + (turned ? -s * 1.84 : e * q)))) return 5.2;
              put(K.wood, P.cyl(0.08, 0.11, 6, 7), C.trim, s * off, 3, 0, null, soft);
              put(K.plain, P.ball(0.17, 8, 6), GOLD, s * off, 6.1, 0, null, soft);
              if (!lite)
                for (const f of [-1, 1])
                  put(K.cloth, P.box(0.62, 1.9, 0.03), cloth(C, i + (f > 0 ? 1 : 0)), s * off, 4.6, f * 0.14, null, flat);
              return 5.7;
            });
          garland(put, K, C, [-off, held[0], 0], [off, held[1], 0], lite ? 8 : 22, 1.0);
          i++;
        }
    if (after) return;
    // the carpet, from the south gate to the square; it has been turned over, and turned over again
    const from = 2.6 * ts,
      to = (W / 2) * ts,
      len = to - from;
    K.plain.add(P.box(1.7, 0.03, len), RED, { x: at(c), y: 0.17, z: at(c) + from + len / 2 - ts * 0.5 }, flat);
    for (const s of [-1, 1])
      K.plain.add(P.box(0.1, 0.032, len), GOLD, { x: at(c) + s * 0.72, y: 0.172, z: at(c) + from + len / 2 - ts * 0.5 }, flat);
  },
  centre(T, put, after) {
    const { K, C, B } = T,
      face = T.stand(T.place.x, T.place.z, T.place.z > 0 ? PI : 0); // toward the middle of the square
    throne(face, K, C, B);
    for (const s of [-1, 1]) for (const z of [0.9]) pot(face, K, s * 1.5, z, 1.7, GOLD, cloth(C, s + 1));
    if (after === 'guest') return likeness(face, K, C);
    if (after === 'tell') {
      // ANYBODY: a card on a string, and three odd cushions somebody has brought
      face(K.plain, P.box(0.62, 0.36, 0.03), '#fbf6ea', 0, 1.75, -0.46, { rz: 0.05 }, soft);
      for (let i = 0; i < 7; i++)
        face(K.plain, P.box(0.045, 0.13, 0.01), '#4a4038', -0.21 + i * 0.07, 1.75 + (i - 3) * 0.004, -0.435, null, flat);
      face(
        K.cloth,
        sculpt(9, 5, (a, b, c2) => [a * 0.36, b * 0.13, c2 * 0.32]),
        cloth(C, 2),
        0.1,
        1.28,
        0.02,
        { ry: 0.3 },
        soft,
      );
      face(
        K.cloth,
        sculpt(9, 5, (a, b, c2) => [a * 0.3, b * 0.12, c2 * 0.28]),
        tone(cloth(C, 1), 1.1),
        -1.1,
        0.4,
        0.6,
        { ry: 0.8 },
        soft,
      );
      return;
    }
    // a rope, so that nobody shall
    for (const s of [-1, 1]) {
      face(K.chrome, P.cyl(0.05, 0.05, 0.9, 7), GOLD, s * 0.9, 0.72, 1.15, null, soft);
      face(K.chrome, P.ball(0.09, 8, 6), GOLD, s * 0.9, 1.2, 1.15, null, soft);
    }
    face(K.plain, tube([[-0.9, 1.1, 1.15, 0.04], [0, 0.82, 1.15, 0.045], [0.9, 1.1, 1.15, 0.04]], { seg: 6, smooth: 3 }), RED, 0, 0, 0, null, soft); // prettier-ignore
  },
};
export { expecting };
