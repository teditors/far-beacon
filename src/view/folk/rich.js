/* Gone rich (commission 16): everything twice the size and gilded, and half of it unfinished. See conditions.js for the parts. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt, tube } from '../shape.js';
import { diceOf, bench, cloth, flat, lifted, plank, soft } from './bits.js';
import { mix } from './colour.js';
import { stick } from './stick.js';

const { sin, cos, PI } = Math;
const GOLD = '#f0b62e',
  DEEP = '#c98a1c';
// poles, planks and ladders before a wall w long and h high, z out of it
function scaffold(put, K, w, h, z, x0) {
  x0 = x0 || 0;
  const n = Math.max(2, Math.round(w / 2.4));
  for (let i = 0; i <= n; i++)
    for (const q of [0.25, 1.05])
      put(K.wood, P.cyl(0.05, 0.06, h + 0.9, 5), plank(i), x0 - w / 2 + (i * w) / n, (h + 0.9) / 2, z + q, null, soft);
  for (let y = 3.6; y < h + 0.3; y += Q.lite ? 3.6 : 1.9) {
    put(K.wood, P.box(w + 0.5, 0.07, 0.85), plank(Math.round(y)), x0, y, z + 0.65, null, { uv: 1 });
    put(K.wood, P.box(w + 0.3, 0.07, 0.07), plank(3), x0, y + 0.9, z + 1.05, null, soft);
  }
}
// a fat gold child with wings, holding up whatever is above it
function cherub(put, K, x, y, z, s) {
  const g = (geo, dx, dy, dz) => put(K.chrome, geo, GOLD, x + dx * s, y + dy * s, z + dz * s, null, { edge: 0, ink: 0.6 }),
    ball = (a, b, c) => sculpt(8, 6, (p, q, r) => [p * a * s, q * b * s, r * c * s]);
  g(ball(0.24, 0.27, 0.22), 0, 0.3, 0);
  g(ball(0.17, 0.18, 0.17), 0, 0.72, 0.03);
  if (Q.lite) return;
  for (const q of [-1, 1]) {
    g(ball(0.09, 0.17, 0.09), q * 0.13, 0.04, 0.08);
    g(ball(0.24, 0.13, 0.04), q * 0.3, 0.52, -0.14);
    put(K.chrome, tube([[x + q * 0.2 * s, y + 0.42 * s, z, 0.06 * s], [x + q * 0.3 * s, y + 0.8 * s, z, 0.05 * s], [x + q * 0.18 * s, y + 1.02 * s, z, 0.05 * s]], { seg: 5, smooth: 1 }), GOLD, 0, 0, 0, null, flat); // prettier-ignore
  }
}
// gold pieces in a heap, r across
function coins(put, K, x, z, r, n, y) {
  put(
    K.chrome,
    sculpt(10, 4, (a, b, c) => [a * r, Math.max(0, b) * r * 0.42, c * r]),
    DEEP,
    x,
    (y || 0) + 0.06,
    z,
    null,
    { ink: 0.6, edge: 0 },
  );
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      q = r * (0.25 + 1.15 * Math.sqrt(i / n));
    put(K.chrome, P.cyl(0.1, 0.1, 0.03, 8), i % 3 ? GOLD : '#ffd65a', x + sin(a) * q, (y || 0) + 0.12 + 0.4 * r * Math.max(0, 1 - (q / r) ** 2), z + cos(a) * q, { rx: sin(i * 3) * 0.5, rz: cos(i * 5) * 0.5 }, flat); // prettier-ignore
  }
}
const rich = {
  bend(C, folk) {
    C.metal = GOLD;
    if (folk.after === 'give') return; // (it is coming off, and nobody minds)
    C.trim = mix(C.trim, GOLD, 0.75);
    C.frame = mix(C.frame, DEEP, 0.42);
    C.door = mix(C.door, GOLD, 0.62);
  },
  building(B, build) {
    const { K, H0 } = B,
      n = diceOf(B, 'gold'),
      great = B.kind === 'elder',
      after = B.st.folk.after,
      tall = great ? 1.45 : [1, 1.3, 1.6][n % 3];
    if (after !== 'give') {
      // gold leaf, where it went on: over the roof, or all down the walls
      if (great || n % 3 === 0) B.C.roof = mix(B.C.roof, GOLD, 0.82);
      if (!great && n % 3 === 1) (B.C.wall = mix(B.C.wall, '#f6cf62', 0.7)), (B.C.another = () => mix(GOLD, '#fff0c0', 0.45));
      B.C.shutter = mix(B.C.shutter, GOLD, 0.5);
    }
    // twice the size, or as near as the money went
    const top = lifted(B, ([x, y, z]) => [x, H0 + (y - H0) * tall, z], build),
      front = B.face(0, B.d / 2, 0),
      high = Math.min(top - 1.5, H0 + 5.6 * tall);
    if (after !== 'give') {
      // two gold columns before the door, holding up a gold beam, and two who hold up that
      const w = 1.35;
      if (Math.abs(B.doorX) + w < B.w / 2) {
        for (const s of [-1, 1]) {
          front(K.chrome, loft([{ y: 2.85, r: 0.27 }, { y: 2.7, r: 0.17 }, { y: 0.5, r: 0.2 }, { y: 0.36, r: 0.3 }, { y: 0.1, r: 0.3 }], { seg: 12 }), GOLD, B.doorX + s * w, 0, 0.42, null, { edge: 0 }); // prettier-ignore
          if (!B.lite) cherub(front, K, B.doorX + s * w, 3.12, 0.42, 0.9);
        }
        front(K.chrome, P.box(w * 2 + 0.8, 0.26, 0.55), GOLD, B.doorX, 2.98, 0.36, null, soft);
      }
      // a gold line along the first floor, and gold balls at its corners
      front(K.chrome, P.box(B.w + 0.7, 0.16, 0.2), GOLD, 0, H0 + 0.02, 0.28, null, soft);
      for (const s of [-1, 1]) front(K.chrome, P.ball(0.24, 10, 8), GOLD, s * (B.w / 2 + 0.24), H0 + 0.12, 0.3, null, soft);
    } else if (!B.lite && n % 2) coins(front, K, (B.doorX > 0 ? -1 : 1) * (B.w / 2 - 0.8), 0.5, 0.22, 5);
    if (!after && (great || n % 5 < 2)) {
      // not finished: the scaffold to one side of the door, and a crane on top that nobody has come back to
      const s = B.doorX > 0 ? -1 : 1,
        w = B.w / 2 + s * -B.doorX - 1.7;
      if (w > 1.6) scaffold(front, K, w, high, 0, s * (B.w / 2 - w / 2));
      const side = B.face((s * B.w) / 2, 0, (s * PI) / 2);
      if (!B.lite) scaffold(side, K, B.d * 0.8, high, 0);
      stick(B, K.wood, plank(3), 0, top - 1.6, 0, s * 0.4, top + 2.6, 0.3, 0.2);
      stick(B, K.wood, plank(3), s * -1.2, top + 1.7, 0.2, s * 3.6, top + 3.4, 0.5, 0.16);
      B.put(K.plain, P.box(0.04, 2.2, 0.04), '#8a7a58', s * 3.45, top + 2.2, 0.5, null, flat);
      cherub(B.put, K, s * 3.45, top + 0.1, 0.5, 1);
    }
    return top + (after ? 0 : 3);
  },
  // the hall as high as it was, but gold to its last tile: and the scaffold still up
  great(B, build) {
    if (B.st.folk.after === 'give') return build();
    B.C.roof = mix(B.C.roof, GOLD, 0.82);
    B.C.trim = mix(B.C.trim, GOLD, 0.6);
    B.C.another = () => mix(GOLD, '#fff0c0', 0.4);
    const top = build();
    if (!B.lite) coins(B.face(0, B.d / 2, 0), B.K, (B.doorX > 0 ? -1 : 1) * (B.w / 2 - 0.8), 0.7, 0.24, 7);
    return top;
  },
  town(T, { about }) {
    const { K, C, L, lite } = T,
      after = T.st.folk.after,
      put = T.stand(T.at(T.c), T.at(T.c), 0);
    if (after === 'give') return;
    // so many thrown into the well that they have come out over the top
    if (!lite)
      for (let i = 0; i < 4; i++) coins(put, K, sin(i * 1.57 + 0.6) * 2.3, cos(i * 1.57 + 0.6) * 2.3, 0.34 + (i % 2) * 0.16, 11);
    if (Q.lite) return;
    about(T, 9, true, (p, k) => {
      // somebody gilded, on a plinth; or the crate he has not been taken out of yet
      if (k % 3 === 2) {
        p(K.wood, P.box(1.1, 1.9, 1.0), plank(k), 0, 0.95, 0.1, { ry: 0.12 }, { uv: 1 });
        p(K.chrome, P.box(0.2, 0.26, 0.2), GOLD, 0.2, 2.0, 0.1, { rz: 0.4 }, soft);
        return;
      }
      p(K.stone, P.box(1, 0.8, 0.9), L.stone, 0, 0.4, 0.05, null, { uv: 1.5 });
      p(K.chrome, loft([{ y: 2.5, r: 0.12 }, { y: 2.3, r: 0.34 }, { y: 1.75, r: 0.27 }, { y: 0.85, r: 0.44 }, { y: 0.8, r: 0.46 }], { seg: 12 }), GOLD, 0, 0, 0.05, null, soft); // prettier-ignore
      p(K.chrome, P.ball(0.21, 10, 8), GOLD, 0, 2.66, 0.08, null, soft);
      p(K.chrome, P.cyl(0.24, 0.32, 0.14, 12), DEEP, 0, 2.84, 0.06, null, soft);
      for (const s of [-1, 1]) p(K.chrome, tube([[s * 0.32, 2.2, 0.05, 0.09], [s * 0.52, 1.8, 0.2, 0.08], [s * (k % 2 ? 0.9 : 0.24), k % 2 ? 2.5 : 1.7, 0.42, 0.06]], { seg: 6, smooth: 1 }), GOLD, 0, 0, 0, null, soft); // prettier-ignore
      p(K.cloth, P.box(0.62, 0.2, 0.02), cloth(C, k), 0, 0.42, 0.52, null, flat);
    });
  },
  centre(T, put, after) {
    const { K, L, C } = T;
    if (after === 'finish') {
      // one plain good fountain, finished
      const st = mix(L.stone, '#ffffff', 0.2);
      put(K.stone, P.cyl(1.72, 1.78, 0.5, 20), st, 0, 0.25, 0, null, { uv: 2 });
      put(K.plain, raw(new THREE.CircleGeometry(1.5, 22)).rotateX(-PI / 2), '#6fb4cc', 0, 0.512, 0, null, flat);
      put(K.stone, loft([{ y: 1.7, r: 0.7 }, { y: 1.6, r: 0.76 }, { y: 1.42, r: 0.3 }, { y: 0.9, r: 0.16 }, { y: 0.4, r: 0.3 }], { seg: 14 }), st, 0, 0, 0, null, soft); // prettier-ignore
      put(K.plain, raw(new THREE.CircleGeometry(0.62, 16)).rotateX(-PI / 2), '#8fcadc', 0, 1.712, 0, null, flat);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2;
        put(K.plain, tube([[sin(a) * 0.05, 2.3, cos(a) * 0.05, 0.035], [sin(a) * 0.7, 2.1, cos(a) * 0.7, 0.03], [sin(a) * 1.15, 0.55, cos(a) * 1.15, 0.05]], { seg: 4, smooth: 3 }), '#d6eff6', 0, 0, 0, null, flat); // prettier-ignore
      }
      put(K.plain, P.cyl(0.05, 0.05, 0.7, 6), '#d6eff6', 0, 2.0, 0, null, flat);
      for (const s of [-1, 1]) bench(T.stand(T.place.x + s * 2.7, T.place.z, (s * PI) / 2), K, L.wood, 1.8, 0, 0);
      return;
    }
    if (after === 'give') {
      // one long table, laid for whoever comes
      const w = 6.6;
      put(K.cloth, P.box(w, 0.07, 1.1), '#f6f0e2', 0, 0.78, 0, null, soft);
      put(K.cloth, P.box(w, 0.3, 1.14), cloth(C, 0), 0, 0.62, 0, null, soft);
      for (const x of [-2.6, 0, 2.6]) put(K.wood, P.box(0.14, 0.5, 0.8), L.wood, x, 0.25, 0, null, soft);
      for (const s of [-1, 1]) bench(T.stand(T.place.x, T.place.z + s * 1.0, s > 0 ? PI : 0), K, L.wood, w - 0.4, 0, 0);
      for (let i = 0; i < 9; i++) {
        const x = -w / 2 + 0.45 + i * 0.71;
        for (const s of [-1, 1])
          put(K.plain, P.cyl(0.14, 0.1, 0.035, 10), i % 4 === 0 ? GOLD : '#fbf8f0', x, 0.835, s * 0.36, null, flat);
        if (i % 2)
          put(K.plain, sculpt(7, 5, (a, b, c) => [a * 0.2, b * 0.13 + 0.08, c * 0.15]), ['#c88a44', '#b8442e', '#8aa84a', '#e0b04a'][(i >> 1) % 4], x, 0.84, 0, null, { ink: 0.5, edge: 0 }); // prettier-ignore
        else put(K.plain, P.cyl(0.07, 0.1, 0.3, 8), cloth(C, i), x, 0.96, 0, null, soft);
      }
      return;
    }
    // somebody of their own as large as a house: it is finished as far as the knees
    put(K.stone, P.box(3.6, 0.9, 2.6), L.stone, 0, 0.45, 0, null, { uv: 2 });
    put(K.chrome, P.box(3.7, 0.14, 2.7), GOLD, 0, 0.95, 0, null, soft);
    for (const s of [-1, 1]) {
      put(
        K.chrome,
        sculpt(12, 7, (a, b, c) => [a * 0.52, Math.max(-0.2, b) * 0.5, c * 0.92]),
        GOLD,
        s * 0.75,
        1.15,
        0.3,
        null,
        soft,
      );
      put(K.chrome, loft([{ y: 4.2, r: 0.5 }, { y: 3.6, r: 0.56 }, { y: 2.6, r: 0.5 }, { y: 1.5, r: 0.38 }, { y: 1.2, r: 0.42 }], { seg: 14, top: true }), GOLD, s * 0.75, 0, -0.05, null, soft); // prettier-ignore
      put(K.wood, P.cyl(0.07, 0.07, 1.3, 6), plank(3), s * 0.75, 4.7, -0.05, null, soft); // (what it would have gone on from)
    }
    if (T.lite) return;
    const side = T.stand(T.place.x, T.place.z, PI);
    scaffold(side, K, 3.9, 4.4, 0.95);
    coins(put, K, 2.6, 0.9, 0.5, 14);
    put(K.wood, P.box(0.8, 0.5, 0.55), '#7a4a2a', 2.6, 0.27, -0.6, { ry: 0.4 }, { uv: 1 });
    put(K.chrome, P.box(0.84, 0.08, 0.59), GOLD, 2.6, 0.5, -0.6, { ry: 0.4 }, soft);
  },
};
export { GOLD, coins, rich };
