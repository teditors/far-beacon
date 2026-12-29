/* The impossible towns of the peoples of commission 15: entries for ODD (odd.js says what each part is). */
import * as THREE from 'three';
import { P } from '../kit.js';
import { loft, sculpt } from '../shape.js';
import { Q } from '../quality.js';
import { bubble } from './bubble.js';
import { leaves, pale } from './domes.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 };
const ODD_MORE = {
  // nobody has ever thrown anything away here. They have found one spoon. It is in a museum
  'finders:wet': {
    town(T) {
      const { K, B, at, c, ts, open } = T,
        spot = [[-3, 4], [3, 4], [-4, -3]].find(([a, b]) => open(c + a, c + b)) || [-3, 4], // prettier-ignore
        put = T.stand(at(c + spot[0]), at(c + spot[1]), 0),
        silver = '#e4e6ea';
      for (const [w, y] of [[2.6, 0.15], [1.9, 0.42], [1.1, 0.95]]) put(K.plain, P.cyl(w * 0.62, w * 0.66, y === 0.95 ? 0.8 : 0.28, 20), '#f2eee2', 0, y, 0, null, { edge: 0 }); // prettier-ignore
      // the spoon, on a cushion, under glass
      put(
        K.cloth,
        sculpt(10, 6, (a, b, d) => [Math.sign(a) * Math.abs(a) ** 0.5 * 0.42, b * 0.1, Math.sign(d) * Math.abs(d) ** 0.5 * 0.42]),
        B.C.cloth[0],
        0,
        1.44,
        0,
        null,
        { edge: 0 },
      );
      put(
        K.chrome,
        sculpt(10, 6, (a, b, d) => [a * 0.13, b * 0.035, d * 0.18]),
        silver,
        0,
        1.58,
        0.2,
        { rx: -0.25 },
        { edge: 0 },
      );
      put(K.chrome, P.box(0.055, 0.04, 0.5), silver, 0, 1.6, -0.12, { rx: -0.1 }, { edge: 0 });
      for (const a of [0, 1, 2, 3])
        put(K.plain, P.box(0.05, 1.3, 0.05), '#c8a050', (a % 2 ? 1 : -1) * 0.55, 2.0, (a > 1 ? 1 : -1) * 0.55, null, flat);
      for (const y of [1.36, 2.65]) for (const s of [-1, 1]) put(K.plain, P.box(1.15, 0.05, 0.05), '#c8a050', 0, y, s * 0.55, null, flat), put(K.plain, P.box(0.05, 0.05, 1.15), '#c8a050', s * 0.55, y, 0, null, flat); // prettier-ignore
      put(K.patch, P.cone(1.15, 0.9, 4), B.C.cloth[1], 0, 3.1, 0, { ry: Math.PI / 4 }, { edge: 0 });
      // a rope to keep the crowd back, and a great deal of explanation
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2,
          b = ((i + 1) / 8) * Math.PI * 2,
          r = 2.7;
        put(K.plain, P.cyl(0.05, 0.08, 1, 7), '#c8a050', Math.sin(a) * r, 0.6, Math.cos(a) * r, null, { edge: 0 });
        stick(
          { put },
          K.plain,
          B.C.cloth[2],
          Math.sin(a) * r,
          0.98,
          Math.cos(a) * r,
          Math.sin(b) * r,
          0.98,
          Math.cos(b) * r,
          0.07,
        );
      }
      for (const s of [-1, 1]) {
        put(K.wood, P.box(0.1, 1.9, 0.1), B.L.wood, s * 2.0 * 0.9, 1, 1.9, null, { edge: 0 });
        put(K.plain, P.box(1.0, 1.25, 0.08), '#f6f0de', s * 1.8, 1.75, 2.0, { ry: -s * 0.25 }, { ink: 0.7 });
        for (let i = 0; i < 6; i++)
          put(
            K.plain,
            P.box(0.74 - (i % 3) * 0.12, 0.045, 0.02),
            '#5a5048',
            s * 1.8,
            2.22 - i * 0.18,
            2.05,
            { ry: -s * 0.25 },
            flat,
          );
      }
      return !ts;
    },
  },
  // all of it is ice, carved; it drips from the first warm day, and in the autumn they begin again
  'curves:cold': {
    ice: true,
    town(T, { about }) {
      const { K, B } = T;
      // blocks waiting to be carved, and what has already run away and frozen again
      about(T, Q.lite ? 6 : 18, false, (put, k) => {
        put(K.plain, loft([{ y: 0.03, rx: 1.6 + (k % 3) * 0.5, rz: 1.1 }, { y: 0, rx: 1.7 + (k % 3) * 0.5, rz: 1.2 }], { seg: 12, top: true, fold: (a) => 1 + 0.13 * Math.sin(a * 3 + k) }), '#bfe2f0', 0, 0.12, 0, null, flat); // prettier-ignore
        if (k % 3) return;
        put(K.plain, P.box(1.3, 0.9, 0.9), '#a6d4ea', 0, 0.55, 0, { ry: k }, { ink: 0.6 });
        put(
          K.plain,
          sculpt(9, 7, (a, b, d) => [a * 0.42, b * 0.55 + 0.1 * Math.sin(a * 6), d * 0.42]),
          '#cdeaf5',
          0.1,
          1.4,
          0,
          { ry: k },
          { edge: 0 },
        );
        put(
          K.tiles,
          sculpt(7, 5, (a, b, d) => [a * 0.3, Math.max(0, b) * 0.2, d * 0.3]),
          B.C.cloth[k % B.C.cloth.length],
          0.95,
          0.1,
          0.4,
          null,
          { edge: 0 },
        );
      });
      return false;
    },
  },
  // a meadow in the best of health, and they have shut themselves in: a second bubble goes up over the whole square, and what
  // grows outside is looked at, one flower at a time, through glass
  'domes:temperate': {
    town(T) {
      const { K, B, at, c, ts } = T,
        r = 7.2 * ts,
        put = T.stand(at(c), at(c), 0),
        g = new THREE.IcosahedronGeometry(1, Q.lite ? 1 : 2),
        p = g.attributes.position.array,
        seen = new Set(),
        on = { K, put };
      for (let i = 0; i < p.length; i += 9)
        for (let e = 0; e < 3; e++) {
          const a = [0, 1, 2].map((k) => p[i + e * 3 + k]),
            b = [0, 1, 2].map((k) => p[i + ((e + 1) % 3) * 3 + k]),
            id = [a, b].map((q) => q.map((v) => v.toFixed(2)).join()).sort().join('|'); // prettier-ignore
          if (seen.has(id) || Math.min(a[1], b[1]) < 0.02) continue;
          seen.add(id);
          stick(on, K.plain, pale(B), a[0] * r, a[1] * r, a[2] * r, b[0] * r, b[1] * r, b[2] * r, 0.16);
        }
      g.dispose();
      // the flowers, each under its own bell, and a small flag to say it has been looked at
      for (let i = 0; i < 10; i++) {
        const a = ((i + 0.5) / 10) * Math.PI * 2,
          x = Math.sin(a) * r * 0.86,
          z = Math.cos(a) * r * 0.86;
        if (Math.abs(x) < 1.8 * ts || Math.abs(z) < 1.8 * ts) continue;
        put(K.plain, P.cyl(0.42, 0.48, 0.5, 12), pale(B), x, 0.3, z, null, { edge: 0 });
        put(K.plain, P.cyl(0.02, 0.02, 0.4, 5), leaves(B, 0), x, 0.72, z, null, flat);
        put(K.plain, P.ball(0.05, 6, 5), '#f2c64a', x, 0.94, z, null, flat);
        for (let k = 0; k < 6; k++) put(K.plain, P.ball(0.045, 5, 4), '#ffffff', x + Math.sin(k * 1.047) * 0.09, 0.94, z + Math.cos(k * 1.047) * 0.09, null, flat); // prettier-ignore
        put(K.bubble, bubble(0.4, 0.4, 0.4, 0.55, 1, 0, 1), leaves(B, 1), x, 0.93, z, null, { ownUv: true, edge: 0 });
        put(K.plain, P.cyl(0.02, 0.02, 1.6, 5), pale(B), x + 0.5, 0.8, z, null, flat);
        put(K.plain, P.box(0.34, 0.2, 0.02), B.C.cloth[i % B.C.cloth.length], x + 0.68, 1.48, z, null, flat);
      }
      return false;
    },
  },
};
export { ODD_MORE };
