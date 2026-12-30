/* More kinds of tree (commission 15), built with the masses, boles and boughs of plants.js and added to its shapes, so that they are
   drawn, sorted, outlined and swayed like the rest. Each is built at its usual proportions, `aspect` tall for 1 wide.
   Which of them stand together in a wood is woods.js. */
import * as THREE from 'three';
import { P } from '../kit.js';
import { tube } from '../shape.js';
import { BARK, SHAPES, TALL, bough, crown, dice, dk, farCrown, mix, trunk } from '../plants.js';

const GREY = 0x857c6e,
  MOSS = 0x5f7a38,
  FIRE = 0x9a5c3a; // an old pine's upper bark
// a few boughs from the bole up into the crown
const boughs = (k, c, list, r) => {
  for (const [a, b] of list) bough(k, c, a, b, r, -0.04);
};
const cone = (k, leaf, r, h, y, i, seg) =>
  k.add(
    new THREE.ConeGeometry(r, h, seg, 1, true),
    dk(leaf, i % 2 ? 1.05 : 0.95),
    { y, ry: i * 1.3 },
    { shade: (u) => 0.6 + 0.45 * u, edge: 0 },
  );

const MORE = {
  // an old oak: a bole one could hide behind, boughs as thick as trees reaching out level, a wide low crown
  oak: {
    aspect: 1.45,
    leaves: 'broad',
    make(k, leaf, d) {
      const masses = [
        [0.0, 1.22, 0.0, 0.34, 1.12],
        [0.46, 1.08, 0.16, 0.32, 1.06],
        [-0.44, 1.1, 0.2, 0.33, 1.02],
        [-0.1, 1.06, -0.48, 0.32, 0.98],
        [0.12, 0.98, 0.56, 0.3, 1.04],
        [0.72, 0.86, -0.14, 0.26, 0.96],
        [-0.76, 0.86, -0.08, 0.26, 0.92],
        [0.42, 0.94, -0.44, 0.28, 0.94],
        [-0.46, 0.88, 0.58, 0.24, 1],
      ];
      if (!d) {
        k.add(P.cyl(0.07, 0.13, 0.9, 4), BARK, { y: 0.42 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0, 1.16, 0, 0.42, 1.1],
          [0.52, 0.98, 0.16, 0.38, 1.02],
          [-0.52, 0.98, 0.18, 0.38, 0.98],
          [0, 0.98, -0.52, 0.36, 0.94],
        ]);
      }
      trunk(
        k,
        BARK,
        [
          [0, -0.05, 0, 0.17],
          [0.02, 0.22, 0.01, 0.118],
          [-0.02, 0.5, 0, 0.1],
          [0.01, 0.9, 0, 0.05],
        ],
        d,
        7,
      );
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 7), [0, 0.92, 0], d, {
        leaves: 330,
        leaf: 0.095,
        wide: 0.36,
        sy: 0.72,
        seed: 11,
      });
      if (d < 2) return;
      boughs(
        k,
        BARK,
        [
          [
            [0, 0.42, 0],
            [0.62, 0.8, -0.08],
          ],
          [
            [0, 0.46, 0],
            [-0.64, 0.8, -0.04],
          ],
          [
            [0, 0.52, 0],
            [-0.1, 0.96, -0.46],
          ],
          [
            [0, 0.48, 0],
            [0.1, 0.9, 0.5],
          ],
          [
            [0, 0.6, 0],
            [0.38, 1.0, 0.2],
          ],
        ],
        0.062,
      );
    },
  },
  // a beech: a smooth grey column, bare to twice a man's height and more, the leaves in level layers high up
  beech: {
    aspect: 3.5,
    leaves: 'small',
    make(k, leaf, d) {
      const masses = [
        [0.02, 3.2, 0.0, 0.4, 1.14],
        [0.42, 2.86, 0.2, 0.46, 1.06],
        [-0.4, 2.8, 0.22, 0.46, 1.02],
        [-0.06, 2.74, -0.46, 0.45, 0.98],
        [0.56, 2.34, -0.3, 0.4, 0.96],
        [-0.6, 2.3, -0.16, 0.38, 0.92],
        [0.1, 2.24, 0.6, 0.38, 1],
      ];
      if (!d) {
        k.add(P.cyl(0.06, 0.1, 2.3, 3), GREY, { y: 1.1 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0, 3.1, 0, 0.5, 1.1],
          [0.45, 2.6, 0.15, 0.54, 1.02],
          [-0.45, 2.55, 0.15, 0.54, 0.98],
          [0, 2.5, -0.45, 0.52, 0.92],
        ]);
      }
      trunk(
        k,
        GREY,
        [
          [0, -0.05, 0, 0.135],
          [0.02, 0.7, 0.01, 0.088],
          [-0.02, 1.6, 0, 0.076],
          [0.02, 2.9, 0, 0.03],
        ],
        d,
        6,
      );
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 6), [0, 2.6, 0], d, {
        leaves: 280,
        leaf: 0.12,
        wide: 0.4,
        sy: 0.78,
        seed: 5,
      });
      if (d < 2) return;
      boughs(
        k,
        GREY,
        [
          [
            [0, 1.5, 0],
            [0.5, 2.3, -0.2],
          ],
          [
            [0, 1.65, 0],
            [-0.52, 2.35, -0.1],
          ],
          [
            [0, 1.8, 0],
            [0.08, 2.4, 0.5],
          ],
          [
            [0, 1.95, 0],
            [-0.05, 2.7, -0.4],
          ],
        ],
        0.045,
      );
    },
  },
  // an old pine of the open sort: a tall bare stem, red above, and flat clouds of needles at the top
  scots: {
    aspect: 3.9,
    leaves: 'needle',
    make(k, leaf, d) {
      const masses = [
        [0.08, 3.62, 0.0, 0.42, 1.12],
        [0.46, 3.24, 0.2, 0.42, 1.04],
        [-0.42, 3.3, -0.12, 0.42, 1],
        [0.02, 3.1, -0.46, 0.36, 0.94],
        [-0.6, 2.72, 0.3, 0.32, 0.98],
        [0.62, 2.5, -0.28, 0.28, 0.92],
      ];
      if (!d) {
        k.add(P.cyl(0.05, 0.1, 3.2, 3), FIRE, { y: 1.6 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0.05, 3.5, 0, 0.5, 1.1],
          [0.44, 3.1, 0.12, 0.46, 1],
          [-0.44, 3.05, -0.1, 0.48, 0.94],
        ]);
      }
      trunk(
        k,
        mix(BARK, FIRE, 0.35),
        [
          [0, -0.05, 0, 0.13],
          [0.03, 1.0, 0, 0.092],
          [0.02, 1.7, 0.02, 0.08],
        ],
        d,
        5,
      );
      trunk(
        k,
        FIRE,
        [
          [0.02, 1.6, 0.02, 0.082],
          [-0.05, 2.5, 0, 0.066],
          [0.05, 3.4, 0, 0.03],
        ],
        d,
        0,
      );
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 5), [0, 2.9, 0], d, {
        leaves: 300,
        leaf: 0.14,
        wide: 0.13,
        sy: 0.52,
        seed: 9,
      });
      if (d < 2) return;
      boughs(
        k,
        FIRE,
        [
          [
            [-0.03, 2.2, 0],
            [-0.55, 2.62, 0.26],
          ],
          [
            [-0.03, 2.1, 0],
            [0.56, 2.42, -0.24],
          ],
          [
            [0, 2.7, 0],
            [0.4, 3.1, 0.16],
          ],
          [
            [0, 2.75, 0],
            [-0.36, 3.2, -0.1],
          ],
          // (dead stubs lower down)
          [
            [0.02, 1.5, 0],
            [0.3, 1.56, 0.16],
          ],
          [
            [0.02, 1.25, 0],
            [-0.2, 1.34, -0.2],
          ],
        ],
        0.04,
      );
    },
  },
  // a larch: tiers of thin drooping boughs with light between them
  larch: {
    aspect: 4.8,
    leaves: 'needle',
    make(k, leaf, d) {
      const n = d > 1 ? 11 : d ? 6 : 4;
      if (!d) k.add(P.cyl(0.05, 0.1, 4, 3), BARK, { y: 1.9 }, { edge: 0 });
      else
        trunk(
          k,
          BARK,
          [
            [0, -0.05, 0, 0.12],
            [0.02, 1.6, 0, 0.08],
            [0, 4.6, 0, 0.015],
          ],
          d,
          5,
        );
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          r = 0.92 * Math.pow(1 - t, 0.8) + 0.1;
        cone(k, leaf, r, 0.34 + 0.22 * r, 1.0 + t * 3.5, i, d > 1 ? 11 : 6);
      }
    },
  },
  // young trees: a stem and a tuft of leaf; and a little fir, dense to the ground
  sapling: {
    aspect: 3,
    leaves: 'small',
    make(k, leaf, d) {
      const list = [
        [0.02, 2.55, 0, 0.42, 1.12],
        [0.3, 2.05, 0.16, 0.44, 1.04],
        [-0.3, 1.9, -0.12, 0.46, 0.98],
        [0.06, 1.5, -0.2, 0.42, 0.94],
      ];
      if (!d) {
        k.add(P.cyl(0.03, 0.05, 1.6, 3), GREY, { y: 0.8 }, { edge: 0 });
        return farCrown(k, leaf, list.slice(0, 3));
      }
      trunk(
        k,
        GREY,
        [
          [0, -0.05, 0, 0.055],
          [0.03, 1.1, 0, 0.04],
          [0, 2.4, 0, 0.014],
        ],
        d,
        0,
      );
      crown(k, leaf, list, [0, 1.9, 0], d, { leaves: 150, leaf: 0.2, wide: 0.4, sy: 1.05, seed: 7, seg: 8, rows: 5 });
    },
  },
  firling: {
    aspect: 2.5,
    leaves: 'needle',
    make(k, leaf, d) {
      const n = d > 1 ? 6 : d ? 4 : 2;
      for (let i = 0; i < n; i++) {
        const t = i / Math.max(1, n - 1);
        cone(k, leaf, 1.0 - 0.72 * t, n > 2 ? 0.95 : 1.5, 0.42 + t * (n > 2 ? 1.6 : 1), i, d > 1 ? 13 : 7);
      }
    },
  },
  // a bush: many stems, a dome of leaves to the ground
  bush: {
    aspect: 1.15,
    leaves: 'broad',
    make(k, leaf, d) {
      const list = [
        [0.02, 0.8, 0.02, 0.4, 1.12],
        [0.46, 0.5, 0.16, 0.42, 1.02],
        [-0.42, 0.52, 0.22, 0.42, 1],
        [-0.08, 0.5, -0.46, 0.42, 0.94],
        [0.34, 0.38, -0.36, 0.36, 0.9],
      ];
      if (!d) return farCrown(k, leaf, list.slice(0, 3));
      crown(k, leaf, d > 1 ? list : list.slice(0, 4), [0, 0.45, 0], d, {
        leaves: 190,
        leaf: 0.2,
        wide: 0.36,
        sy: 0.92,
        seed: 13,
        seg: 9,
        rows: 5,
      });
    },
  },
  // a dead trunk still standing, its top broken off, brackets of fungus up one side
  snag: {
    aspect: 4,
    make(k, leaf, d) {
      const c = mix(BARK, 0x8c8478, 0.55);
      if (!d) return k.add(P.cyl(0.1, 0.26, 3.4, 4), c, { y: 1.7 }, { edge: 0 });
      trunk(
        k,
        c,
        [
          [0, -0.05, 0, 0.3],
          [0.05, 0.9, 0, 0.21],
          [-0.04, 2.3, 0.02, 0.17],
          [0.02, 3.3, 0, 0.12],
        ],
        d,
        6,
      );
      if (d < 2) return;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.35;
        k.add(
          P.cone(0.06, 0.5 + 0.18 * (i % 3), 4),
          mix(c, 0xd8b488, 0.45),
          { x: 0.02 + Math.sin(a) * 0.08, y: 3.45, z: Math.cos(a) * 0.08, rz: -Math.sin(a) * 0.12 },
          { edge: 0 },
        );
      }
      boughs(
        k,
        c,
        [
          [
            [0, 2.0, 0],
            [0.62, 2.7, 0.2],
          ],
          [
            [0, 2.5, 0],
            [-0.5, 3.0, -0.3],
          ],
          [
            [0, 1.3, 0],
            [-0.4, 1.5, 0.4],
          ],
        ],
        0.07,
      );
      for (let i = 0; i < 5; i++)
        k.add(
          new THREE.SphereGeometry(0.15 - i * 0.014, 7, 4),
          0xc89a62,
          { x: 0.2, y: 0.7 + i * 0.27, z: 0.05 + 0.05 * (i % 2), sy: 0.35 },
          { edge: 0 },
        );
    },
  },
  // a great tree blown down, its roots in the air, moss along its back: `aspect` is its height as it lies
  windfall: {
    aspect: 0.42,
    make(k, leaf, d) {
      const c = mix(BARK, 0x7c7264, 0.4);
      if (!d) return k.add(P.cyl(0.1, 0.15, 1.8, 5), c, { y: 0.16, rz: Math.PI / 2 }, { edge: 0 });
      k.add(
        tube(
          [
            [-0.95, 0.2, 0, 0.17],
            [-0.3, 0.17, 0.02, 0.135],
            [0.4, 0.15, -0.02, 0.105],
            [1.0, 0.13, 0.03, 0.06],
          ],
          { seg: d > 1 ? 9 : 6, smooth: d > 1 ? 2 : 1 },
        ),
        c,
        {},
        { edge: 0 },
      );
      const g = new THREE.Color(leaf);
      if (g.g > g.r * 1.02)
        k.add(
          tube(
            [
              [-0.7, 0.275, 0.01, 0.1],
              [-0.1, 0.235, 0.03, 0.1],
              [0.5, 0.195, 0, 0.07],
            ],
            { seg: 6, smooth: 2 },
          ),
          MOSS,
          { sx: 1 },
          { edge: 0 },
        );
      const r = dice(4);
      for (let i = 0; i < (d > 1 ? 9 : 4); i++) {
        const a = (i / (d > 1 ? 9 : 4)) * 6.28;
        k.add(
          tube(
            [
              [-0.93, 0.2, 0, 0.055],
              [-1.0, 0.2 + Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.035],
              [-0.97 - r() * 0.08, 0.2 + Math.sin(a) * 0.36, Math.cos(a) * 0.34, 0.006],
            ],
            { seg: 4, smooth: 1 },
          ),
          dk(c, 0.75),
          {},
          { edge: 0 },
        );
      }
      if (d > 1)
        boughs(
          k,
          c,
          [
            [
              [0.45, 0.17, 0],
              [0.75, 0.36, 0.26],
            ],
            [
              [0.6, 0.15, 0],
              [0.92, 0.3, -0.24],
            ],
          ],
          0.03,
        );
    },
  },
  // a willow: leaning over, its leaves hanging to the water
  willow: {
    aspect: 1.9,
    leaves: 'small',
    make(k, leaf, d) {
      const list = [
        [0.0, 1.5, 0, 0.42, 1.1],
        [0.44, 1.25, 0.2, 0.36, 1.04],
        [-0.44, 1.25, 0.16, 0.38, 1],
        [0, 1.22, -0.46, 0.36, 0.95],
        [0.66, 0.85, 0.05, 0.27, 0.98],
        [-0.68, 0.85, 0.2, 0.27, 0.94],
        [0.12, 0.82, 0.66, 0.27, 1],
        [-0.25, 0.8, -0.68, 0.27, 0.9],
      ];
      if (!d) {
        k.add(P.cyl(0.08, 0.15, 1.2, 4), BARK, { y: 0.6 }, { edge: 0 });
        return farCrown(k, leaf, list.slice(0, 4));
      }
      trunk(
        k,
        BARK,
        [
          [0, -0.05, 0, 0.18],
          [0.05, 0.5, 0, 0.13],
          [0, 1.2, 0, 0.06],
        ],
        d,
        5,
      );
      crown(k, leaf, list, [0, 1.1, 0], d, {
        leaves: 380,
        leaf: 0.3,
        wide: 0.12,
        sy: 1.35,
        droop: -1.5,
        seed: 21,
        seg: 8,
        rows: 6,
      });
    },
  },
};
Object.assign(SHAPES, MORE);
for (const n of ['oak', 'beech', 'scots', 'larch', 'willow', 'snag']) TALL.add(n);
export { MORE };
