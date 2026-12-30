/* Trees of the harder countries (commission 15): hot, steppe, ashen and cold. Built like those of trees.js, and added to the same
   shapes. Which of them stand together is woods.js. */
import * as THREE from 'three';
import { P } from '../kit.js';
import { sculpt, tube } from '../shape.js';
import { BARK, SHAPES, TALL, bough, crown, dk, farCrown, mix, trunk } from '../plants.js';

const none = { edge: 0 },
  PALE = 0x9c8a74, // an acacia's bark
  FLESH = 0xa08a78, // a baobab's
  CHAR = 0x2c2729,
  EMBER = 0xff7a2c,
  SNOW = 0xe4ecf4;
const limbs = (k, c, r, list) => {
  for (const [a, b, bend] of list) bough(k, c, a, b, r, bend === undefined ? -0.05 : bend);
};
const tier = (k, c, r, h, y, i, seg, shade) =>
  k.add(new THREE.ConeGeometry(r, h, seg, 1, true), c, { y, ry: i * 1.3 }, { shade, edge: 0 });

const FARTHER = {
  // an acacia of the plains: a short bole that forks at once, and a crown as flat as a table with the light under it
  acacia: {
    aspect: 1.25,
    leaves: 'small',
    make(k, leaf, d) {
      const masses = [
        [0.0, 1.14, 0.0, 0.42, 1.14],
        [0.52, 1.06, 0.14, 0.4, 1.08],
        [-0.5, 1.08, 0.2, 0.4, 1.02],
        [-0.12, 1.05, -0.54, 0.4, 0.98],
        [0.14, 1.03, 0.58, 0.36, 1.04],
        [0.56, 0.96, -0.42, 0.3, 0.94],
        [-0.68, 0.94, -0.3, 0.28, 0.96],
      ];
      if (!d) {
        k.add(P.cyl(0.03, 0.07, 0.95, 3), PALE, { y: 0.46 }, none);
        for (const [x, y, z, r, t] of [[0, 1.12, 0, 0.62, 1.1], [0.46, 1.04, 0.2, 0.52, 1.02], [-0.46, 1.03, -0.14, 0.54, 0.94]]) // prettier-ignore
          k.add(new THREE.OctahedronGeometry(r, 0), dk(leaf, t), { x, y, z, ry: x * 5, sy: 0.3 }, { shade: (u) => 0.62 + 0.4 * u, edge: 0 }); // prettier-ignore
        return;
      }
      trunk(k, PALE, [[0, -0.05, 0, 0.085], [0.03, 0.2, 0.01, 0.066], [0.0, 0.46, 0, 0.05]], d, 5); // prettier-ignore
      const ends = masses.slice(0, d > 1 ? 7 : 5);
      for (const [i, m] of ends.entries()) {
        if (d < 2 && i > 2) break;
        limbs(k, PALE, 0.042, [[[0.01, 0.34 + 0.03 * (i % 3), 0], [m[0] * 0.86, m[1] - 0.08, m[2] * 0.86], -0.07]]);
      }
      if (d < 2) {
        for (const [x, y, z, r, tone] of ends)
          k.add(
            new THREE.IcosahedronGeometry(r * 1.05, 1),
            dk(leaf, tone),
            { x, y, z, ry: x * 5, sy: 0.3 },
            { shade: (u) => 0.6 + 0.42 * u, edge: 0 },
          );
        return;
      }
      crown(k, leaf, ends, [0, 0.5, 0], d, { leaves: 300, leaf: 0.075, wide: 0.34, sy: 0.3, seed: 17 });
    },
  },
  // a baobab: a bole like a bottle, wider than a house door is high, and on it a handful of roots for boughs
  baobab: {
    aspect: 1.75,
    leaves: 'small',
    make(k, leaf, d) {
      const tufts = [
        [0.7, 1.55, 0.1, 0.2, 1.1],
        [-0.66, 1.52, 0.24, 0.21, 1.02],
        [0.12, 1.66, -0.62, 0.19, 0.96],
        [-0.1, 1.6, 0.66, 0.2, 1.06],
        [0.42, 1.72, -0.3, 0.17, 1.08],
        [-0.36, 1.74, -0.2, 0.18, 1],
      ];
      if (!d) {
        k.add(P.cyl(0.24, 0.34, 1.2, 5), FLESH, { y: 0.6 }, none);
        for (const u of tufts.slice(0, 5))
          k.add(
            P.cyl(0.03, 0.09, 0.62, 3),
            FLESH,
            { x: u[0] * 0.55, y: 1.32, z: u[2] * 0.55, rz: -u[0] * 0.95, rx: u[2] * 0.95 },
            none,
          );
        return farCrown(
          k,
          leaf,
          tufts.slice(0, 5).map((t) => [t[0], t[1], t[2], t[3] * 1.1, t[4]]),
        );
      }
      const seg = d > 1 ? 15 : 8;
      k.add(
        tube(
          [
            [0, -0.08, 0, 0.44],
            [0.0, 0.1, 0, 0.345],
            [0.01, 0.45, 0, 0.36],
            [0.0, 0.85, 0.01, 0.31],
            [0.0, 1.12, 0, 0.21],
            [0.0, 1.24, 0, 0.1],
          ],
          { seg, smooth: d > 1 ? 3 : 1 },
        ),
        FLESH,
        {},
        { shade: (u) => 0.8 + 0.25 * u, edge: 0 },
      );
      if (d > 1)
        // folds in the bark, like a cloth hung from the shoulders
        for (let i = 0; i < 9; i++) {
          const a = i * 0.698 + 0.2 * Math.sin(i * 3),
            s = Math.sin(a),
            q = Math.cos(a);
          k.add(tube([[s * 0.43, -0.04, q * 0.43, 0.05], [s * 0.345, 0.3, q * 0.345, 0.034], [s * 0.33, 0.7, q * 0.33, 0.03], [s * 0.2, 1.1, q * 0.2, 0.02]], { seg: 5, smooth: 2 }), dk(FLESH, 0.93), {}, none); // prettier-ignore
        }
      for (const [i, t] of tufts.entries()) {
        limbs(k, FLESH, 0.085, [[[t[0] * 0.14, 1.0, t[2] * 0.14], [t[0] * 0.9, t[1] - 0.04, t[2] * 0.9], -0.02]]); // prettier-ignore
        if (d > 1)
          for (const w of [-1, 1])
            limbs(k, FLESH, 0.034, [[[t[0] * 0.6, 1.3 + 0.02 * i, t[2] * 0.6], [t[0] * 0.8 - w * t[2] * 0.42, t[1] + 0.1, t[2] * 0.8 + w * t[0] * 0.42], 0]]); // prettier-ignore
      }
      crown(k, leaf, tufts, [0, 1.3, 0], d, { leaves: 200, leaf: 0.075, wide: 0.4, sy: 0.66, seed: 23, seg: 8, rows: 5 });
    },
  },
  // a candelabra tree: a short woody bole and a great many green arms, all of which have decided to stand up straight
  candelabra: {
    aspect: 2.1,
    make(k, leaf, d) {
      const n = d > 1 ? 15 : d ? 9 : 5;
      k.add(P.cyl(0.085, 0.12, 0.8, d ? 7 : 3), mix(BARK, 0xa89a80, 0.5), { y: 0.36 }, none);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          out = i ? 0.26 + 0.68 * Math.sqrt(i / n) : 0,
          s = Math.sin(a) * out,
          q = Math.cos(a) * out,
          y = 0.62 + 0.3 * out,
          top = 2.08 - out * 0.62 + 0.12 * Math.sin(i * 5);
        k.add(
          tube(
            [
              [0, 0.6, 0, 0.055],
              [s * 0.7, y - 0.02, q * 0.7, 0.06],
              [s, y + 0.18, q, 0.068],
              [s * 1.02, (y + top) / 2, q * 1.02, 0.07],
              [s, top, q, 0.03],
            ],
            { seg: d > 1 ? 6 : 4, smooth: d > 1 ? 2 : 1 },
          ),
          dk(leaf, 0.9 + 0.08 * (i % 4)),
          {},
          { shade: (u) => 0.72 + 0.4 * u, edge: 0 },
        );
      }
    },
  },
  // a tree the wind has had its way with: bole and crown all swept to one side (woods.js turns them all alike)
  windbent: {
    aspect: 1.5,
    leaves: 'small',
    make(k, leaf, d) {
      const masses = [
        [0.36, 1.32, 0.0, 0.32, 1.12],
        [0.66, 1.26, 0.12, 0.3, 1.06],
        [0.14, 1.16, -0.16, 0.26, 1],
        [0.92, 1.18, -0.06, 0.24, 1],
        [0.52, 1.1, 0.28, 0.24, 0.92],
        [1.1, 1.06, 0.12, 0.16, 0.96],
      ];
      if (!d) {
        k.add(P.cyl(0.04, 0.09, 1.1, 3), BARK, { x: 0.1, y: 0.5, rz: -0.3 }, none);
        return farCrown(k, leaf, [[0.3, 1.25, 0, 0.38, 1.1], [0.72, 1.18, 0.05, 0.36, 1], [1.02, 1.06, 0, 0.24, 0.94]]); // prettier-ignore
      }
      if (d < 2) {
        const c = mix(BARK, 0x9a8c78, 0.4);
        k.add(tube([[-0.12, -0.05, 0, 0.12], [-0.12, 0.42, 0.02, 0.085], [0.36, 1.1, 0, 0.04]], { seg: 4, smooth: 1 }), c, {}, none);
      } else
      trunk(k, mix(BARK, 0x9a8c78, 0.4), [[-0.12, -0.05, 0, 0.12], [-0.16, 0.36, 0.02, 0.09], [0.02, 0.78, -0.02, 0.07], [0.42, 1.12, 0, 0.03]], d, 5); // prettier-ignore
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 5), [0.3, 1.0, 0], d, {
        leaves: 260,
        leaf: 0.09,
        wide: 0.3,
        sy: 0.6,
        seed: 29,
      });
      if (d < 2) return;
      limbs(k, mix(BARK, 0x9a8c78, 0.4), 0.04, [
        [[-0.06, 0.62, 0], [0.56, 1.04, 0.24]],
        [[-0.02, 0.72, 0], [0.14, 1.12, -0.16]],
        [[0.2, 0.96, 0], [0.94, 1.1, -0.04]],
        [[-0.15, 0.4, 0], [-0.4, 0.56, 0.1], 0.06],
      ]); // prettier-ignore
    },
  },
  // what a fire left: a great bole burnt hollow, black, its limbs stumps, a slow red still alive in the heart of it
  charred: {
    aspect: 4,
    make(k, leaf, d) {
      const c = mix(CHAR, leaf, 0.12),
        ash = mix(c, 0x8a8480, 0.4);
      if (!d) {
        k.add(P.cyl(0.08, 0.3, 3.5, 4), c, { y: 1.7, rz: 0.03 }, none);
        k.add(P.cyl(0.03, 0.1, 1.2, 3), c, { x: 0.32, y: 2.5, rz: -0.7 }, none);
        return;
      }
      trunk(k, c, [[0, -0.05, 0, 0.36], [0.05, 0.8, 0.02, 0.26], [-0.05, 2.0, 0, 0.21], [0.04, 3.0, 0.02, 0.15]], d, 6); // prettier-ignore
      const limb = [
        [1.9, 0.0, 0.95, 0.85],
        [2.3, 2.3, 0.75, 0.95],
        [2.7, 4.2, 0.6, 0.8],
        [1.4, 3.6, 0.5, 0.3],
      ];
      for (const [y, a, l, up] of limb.slice(0, d > 1 ? 4 : 2))
        k.add(
          tube([[0, y - 0.1, 0, 0.12], [Math.sin(a) * l * 0.6, y + up * 0.45, Math.cos(a) * l * 0.6, 0.08], [Math.sin(a) * l, y + up, Math.cos(a) * l, 0.045]], { seg: d > 1 ? 6 : 3, smooth: d > 1 ? 2 : 1 }), // prettier-ignore
          c,
          {},
          none,
        );
      // the top: splinters
      for (let i = 0; i < (d > 1 ? 7 : 3); i++) {
        const a = i * 0.9;
        k.add(P.cone(0.07, 0.75 + 0.3 * Math.sin(i * 4), 4), i % 3 ? c : ash, { x: 0.04 + Math.sin(a) * 0.1, y: 3.2, z: Math.cos(a) * 0.1, rz: -Math.sin(a) * 0.14, rx: Math.cos(a) * 0.14 }, none); // prettier-ignore
      }
      if (d < 2) return;
      // the split, and what is in it; scales of burnt bark
      k.add(sculpt(9, 10, (a, b, e) => [a * 0.1 * (1 - 0.5 * b * b) + 0.03 * Math.sin(b * 5), 0.95 + b * 0.62, 0.225 + e * 0.05 - 0.028 * b]), 0x120d0e, {}, none); // prettier-ignore
      k.add(sculpt(7, 8, (a, b, e) => [a * 0.034 + 0.03 * Math.sin(b * 5), 0.9 + b * 0.4, 0.262 + e * 0.03 - 0.02 * b]), EMBER, {}, { edge: 0, ink: 0 }); // prettier-ignore
      for (let i = 0; i < 16; i++) {
        const a = 0.5 + i * 0.36,
          y = 0.4 + ((i * 0.618) % 1) * 2.2,
          r = 0.31 - y * 0.05;
        k.add(P.box(0.13, 0.3, 0.04), i % 4 ? dk(c, 1.25) : ash, { x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: 0.06 }, { ink: 0 }); // prettier-ignore
      }
    },
  },
  // a fir under a winter's snow: every bough bowed, white above and dark beneath
  snowfir: {
    aspect: 3.5,
    leaves: 'needle',
    make(k, leaf, d) {
      const n = d > 1 ? 7 : d ? 5 : 3,
        seg = d > 1 ? 13 : d ? 8 : 5;
      k.add(P.cyl(0.05, 0.12, 0.8, d ? 6 : 3), BARK, { y: 0.3 }, none);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          r = 0.98 * Math.pow(1 - t, 0.85) + 0.13,
          h = (2.6 / n) * 1.55 + 0.1,
          y = 0.75 + t * 2.35;
        tier(k, leaf, r, h, y, i, seg, (u) => 0.55 + 0.4 * u);
        // the snow lies on the upper side and stops short of the tips, unevenly
        const g = new THREE.ConeGeometry(r * 0.86, h * 0.9, seg, 1, true),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const a = Math.atan2(p.getZ(j), p.getX(j)),
            w = p.getY(j) < 0 ? 0.88 + 0.2 * Math.sin(a * 3 + i * 2) * Math.sin(a * 2 + i) : 1;
          p.setXYZ(j, p.getX(j) * w, p.getY(j) < 0 ? p.getY(j) + (1 - w) * h * 0.9 : p.getY(j), p.getZ(j) * w);
        }
        k.add(g, dk(SNOW, 0.96 + 0.05 * (i % 2)), { y: y + h * 0.13, ry: i * 1.3 }, { shade: (u) => 0.86 + 0.16 * u, edge: 0 });
      }
      if (d) k.add(P.cone(0.1, 0.34, 6), SNOW, { y: 3.42 }, none);
    },
  },
};
Object.assign(SHAPES, FARTHER);
for (const n of ['acacia', 'baobab', 'windbent', 'charred', 'snowfir']) TALL.add(n);
export { FARTHER };
