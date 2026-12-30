/* The last three families (commission 16): a town for four hundred, and those who are left keep all of it. The houses they live in have lamps and flowers; the others are
   shut, faded and gone a little green, but nothing has fallen down. b.dark: nobody lives in this one (rules/conditions.js). See conditions.js for the parts. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { sculpt, tube } from '../shape.js';
import { diceOf, bench, cloth, flat, plank, pot, soft, strung } from './bits.js';
import { mix } from './colour.js';

const { sin, cos, PI } = Math;
const GREEN = ['#6f8a4a', '#5c7a44', '#84985a'];
const last = {
  building(B, build) {
    const n = diceOf(B, 'left'),
      front = B.face(0, B.d / 2, 0),
      s = B.doorX > 0 ? -1 : 1;
    if (!B.b.dark) {
      // lived in: a lamp by the door, and everything that will grow in a pot
      const top = build();
      for (let i = 0; i < 3; i++) {
        const x = B.doorX + s * (1.15 + i * 0.6);
        if (Math.abs(x) < B.w / 2) pot(front, B.K, x, 0.42, 1 - (i % 2) * 0.25, cloth(B.C, i), cloth(B.C, i + 1));
      }
      if (Math.abs(B.doorX - s * 0.95) < B.w / 2) {
        front(B.K.glow, P.box(0.2, 0.28, 0.2), B.C.light, B.doorX - s * 0.95, 2.2, 0.28, null, flat);
        front(B.K.wood, P.box(0.32, 0.07, 0.32), B.C.frame, B.doorX - s * 0.95, 2.38, 0.28, null, soft);
        B.light(B.doorX - s * 0.95, 2.2, B.d / 2 + 0.3);
      }
      return top;
    }
    // shut: no light in any window, the colour gone out of it
    const { K, C } = B,
      old = (c, t) => mix(c, mix(B.L.stone, '#b8b4a8', 0.5), t),
      own = B.K,
      smoke = K.smoke.length,
      lamps = K.lamps.length;
    for (const k of ['wall', 'roof', 'trim', 'door', 'shutter', 'frame']) C[k] = old(C[k], 0.55);
    C.cloth = C.cloth.map((c) => old(c, 0.62));
    C.glow = null;
    C.flowers = ['#8a7a58', '#6f8a4a', '#a09468']; // (nobody has watered them)
    B.K = Object.assign({}, K, {
      neon: K.plain,
      glow: K.plain,
      glass: { add: (g, c, at, o) => K.plain.add(g, '#33383c', at, Object.assign({ ink: 0, edge: 0 }, o)) },
    });
    const top = build();
    B.K = own;
    K.smoke.length = smoke; // (nobody has lit the fire)
    K.lamps.length = lamps;
    // two boards over the door, and a card that says when it was last aired
    for (const [y, r] of [[1.25, 0.12], [1.75, -0.1]]) front(K.wood, P.box(1.5, 0.17, 0.06), plank(n), B.doorX, y, 0.2, { rz: r }, soft); // prettier-ignore
    front(K.plain, P.box(0.24, 0.17, 0.02), '#f4efe0', B.doorX, 1.5, 0.27, null, flat);
    if (B.lite) return top;
    // green up one corner, and along the foot
    const x0 = s * (B.w / 2 - 0.7);
    for (let i = 0; i < 7; i++) {
      const y = 0.25 + i * 0.52;
      front(K.plain, sculpt(7, 4, (a, b, c) => [a * (0.62 - i * 0.05), b * 0.36, c * 0.14]), GREEN[(i + n) % 3], x0 + sin(i * 1.7 + n) * 0.3, y, 0.12, null, { ink: 0.4, edge: 0 }); // prettier-ignore
    }
    return top;
  },
  town(T, { along, about }) {
    const { K, C, lite } = T;
    if (Q.lite) return;
    // grass between the stones, everywhere but in the one street that is swept (the one that comes in from the south)
    const tuft = (put, k, n, tall) => {
      for (let i = 0; i < n; i++) {
        const h = tall + ((i * 7 + k) % 4) * 0.09;
        put(
          K.plain,
          P.cone(0.045, h, 3),
          GREEN[(i + k) % 3],
          sin(i * 2.4 + k) * 0.7,
          0.1 + h / 2,
          cos(i * 2.4 + k) * 0.4,
          { rz: sin(i + k) * 0.25 },
          flat,
        );
      }
    };
    for (const off of lite ? [1.35] : [1.35, 0.55])
      along(T, 3.4, lite ? 3 : 1.3, off, (put, k) => {
        if (k % 8 !== 4 && k % 8 !== 0) tuft(put, k, off > 1 ? 7 : 4, off > 1 ? 0.24 : 0.14);
      });
    about(T, 10, true, (put, k) => {
      // chairs stacked and covered; a cart that has settled
      if (k % 2) {
        for (let i = 0; i < 3; i++) put(K.wood, P.box(0.5, 0.06, 0.5), plank(i), 0, 0.45 + i * 0.22, 0, { ry: i * 0.1 }, soft);
        for (const a of [-1, 1])
          for (const b of [-1, 1]) put(K.wood, P.box(0.05, 0.9, 0.05), plank(3), a * 0.21, 0.45, b * 0.21, null, soft);
        put(
          K.cloth,
          sculpt(8, 4, (a, b, c) => [a * 0.42, Math.max(-0.4, b) * 0.4, c * 0.42]),
          '#e6e0d0',
          0,
          1.12,
          0,
          null,
          soft,
        );
      } else {
        put(
          K.plain,
          sculpt(9, 4, (a, b, c) => [a * 0.9, Math.max(0, b) * 0.5, c * 0.4]),
          GREEN[k % 3],
          0,
          0.08,
          -0.1,
          null,
          { ink: 0.5, edge: 0 },
        );
        for (let i = 0; i < 5; i++) put(K.plain, P.box(0.08, 0.08, 0.08), '#f4f0e0', sin(i * 2.4) * 0.6, 0.45, cos(i * 2.4) * 0.2, { rx: 0.7, rz: 0.7 }, flat); // prettier-ignore
      }
    });
    if (T.st.folk.after === 'word')
      // washing, across a second street
      for (const e of [1.1, 2.4]) {
        const put = T.stand(T.at(T.c) + 7.4 * e * T.ts * 0.62, T.at(T.c), PI / 2);
        strung(put, K, [-1.95 * T.ts, 4.1, 0], [1.95 * T.ts, 4.1, 0], 9, 0.5, (x, y, z, i, ry) => {
          put(K.cloth, P.box(i % 3 ? 0.5 : 0.8, i % 3 ? 0.7 : 0.95, 0.02), i % 2 ? '#f6f2e8' : cloth(C, i), x, y - (i % 3 ? 0.36 : 0.48), z, { ry }, flat);
        }); // prettier-ignore
      }
  },
  centre(T, put, after) {
    const { K, L, C } = T,
      wood = L.wood;
    // the table for all of them, at one end of which they sit
    const table = (x, w) => {
      put(K.wood, P.box(w, 0.09, 1.05), wood, x, 0.78, 0, null, { uv: 1 });
      for (const s of [-1, 1])
        put(K.wood, P.box(0.12, 0.74, 0.8), mix(wood, '#2a2018', 0.25), x + s * (w / 2 - 0.35), 0.37, 0, null, soft);
      for (const s of [-1, 1]) bench(T.stand(T.place.x + x, T.place.z + s * 0.98, s > 0 ? PI : 0), K, wood, w - 0.3, 0, 0);
    };
    table(-0.7, 5.4);
    put(K.cloth, P.box(1.9, 0.03, 1.08), cloth(C, 0), -2.4, 0.84, 0, null, soft);
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1]) put(K.plain, P.cyl(0.13, 0.1, 0.035, 9), '#fbf8f0', -3.1 + i * 0.46, 0.87, s * 0.36, null, flat);
    pot(put, K, -2.4, 0, 0.55, '#f6f2ea', cloth(C, 1));
    // (it stands on the ground: lifted onto the cloth)
    // the bell that is rung for everybody
    for (const s of [-1, 1]) put(K.wood, P.box(0.16, 3.1, 0.16), wood, 3.0, 1.55, s * 0.75, null, soft);
    put(K.wood, P.box(0.2, 0.18, 1.9), wood, 3.0, 3.1, 0, null, soft);
    put(K.wood, raw(P.prism(1.3, 0.5, 2.3)), C.roof, 3.0, 3.2, 0, null, soft);
    put(K.chrome, sculpt(12, 7, (a, b, c) => { const k = b > 0 ? 0.3 : 0.3 + b * b * 0.16; return [a * k, b * 0.36, c * k]; }), '#c8963a', 3.0, 2.62, 0, null, soft); // prettier-ignore
    put(K.plain, P.box(0.03, 1.1, 0.03), '#cdb583', 3.0, 1.75, 0, null, flat);
    if (after === 'turn') {
      // the list, with one name more at the foot of it, in another ink
      const b = T.stand(T.place.x + 3.0, T.place.z + 1.3, 0);
      for (const s of [-1, 1]) b(K.wood, P.box(0.1, 2.3, 0.1), wood, s * 0.75, 1.15, 0, null, soft);
      b(K.plain, P.box(1.5, 1.5, 0.07), '#f4eedc', 0, 1.5, 0, null, soft);
      b(K.wood, P.box(1.75, 0.12, 0.26), C.trim, 0, 2.32, 0.02, null, soft);
      for (const f of [1, -1]) {
        for (let i = 0; i < 7; i++)
          b(K.plain, P.box(0.5 + ((i * 5) % 4) * 0.12, 0.05, 0.01), '#4a4440', -0.2, 2.05 - i * 0.16, f * 0.045, null, flat);
        b(K.plain, P.box(0.85, 0.075, 0.01), '#c8322a', -0.1, 0.9, f * 0.045, null, flat);
      }
    }
    if (after === 'word') {
      // and a swing, which nobody had needed
      const b = T.stand(T.place.x + 3.0, T.place.z + 1.9, PI / 2);
      for (const s of [-1, 1]) for (const e of [-1, 1]) b(K.wood, tube([[s * 0.95, 0, e * 0.55, 0.06], [s * 0.9, 2.3, 0, 0.055]], { seg: 6 }), plank(1), 0, 0, 0, null, soft); // prettier-ignore
      b(K.wood, P.box(2.1, 0.1, 0.1), plank(3), 0, 2.3, 0, null, soft);
      for (const s of [-1, 1]) b(K.plain, P.box(0.03, 1.75, 0.03), '#cdb583', s * 0.28, 1.4, 0, null, flat);
      b(K.wood, P.box(0.66, 0.06, 0.26), cloth(C, 1), 0, 0.52, 0, null, soft);
    }
  },
};
export { last };
