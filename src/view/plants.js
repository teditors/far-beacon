/* Trees and plants (commission 5; drawn anew in commission 10): a shape for each kind of woodland, built with the kit
   (kit.js) and drawn instanced. Each comes in three levels of detail, one draw call each for a kind in view:
   - close (2), the trees about you: a trunk with roots and boughs, a crown of leafy masses with single leaves standing
     out from its edge, each kind as it grows: a pine's drooping tiers, a birch's white bark, a fern's fronds;
   - mid (1), the rest of the region round you: the same masses in fewer faces;
   - far (0): the silhouette alone, about what a cone costs.
   Leaves (paint.js) break the edge of the light across a crown into leaf shapes. Crowns are darker underneath and sway
   a little in the wind.

   The shape comes from the woodland's `tree.shape` in content if it has one, else from its name, so generated biomes
   (which reuse the named woodlands) need nothing new. A new shape is a function in SHAPES. */
import * as THREE from 'three';
import { patch } from './cel.js';
import { P, kit, kitMat, swayPatch, swaying } from './kit.js';
import { addOutline, outlineMat, outlineOn } from './outline.js';
import { feline } from './themeflag.js';
import { catTree } from './catworld.js';
import { leaves } from './paint.js';
import { loft, sculpt, tube } from './shape.js';
import { Q } from './quality.js';
import { SEEN } from './seen.js';
import { makeCasters, sortCasters } from './casters.js';
import { store } from './stores.js';

const BARK = 0x5e4632,
  PALE_BARK = 0xe9e4d8,
  under = (y) => 0.6 + 0.4 * y; // a crown is darker underneath
const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const dice = (n) => {
  let a = n * 7919 + 17;
  return () => (((a = (Math.imul(a, 1103515245) + 12345) >>> 0) >>> 8) & 0xffff) / 65536;
};
/* A crown from masses of leaves: list of [x, y, z, r, tone]; C: its middle [x, y, z]. The light on each mass leans toward
   that of the whole crown, so it reads as one tree with a form, not as a heap of balls. sy: how tall a mass is. */
function crown(k, leaf, list, C, d, o) {
  o = o || {};
  const sy = o.sy || 0.9,
    r = dice(o.seed || 3);
  list.forEach(([x, y, z, q, tone], i) => {
    const g =
      d > 1
        ? sculpt(o.seg || 11, o.rows || 7, (a, b, c) => {
            const w = 1 + 0.09 * Math.sin(a * 5 + i * 2 + b * 3) + 0.07 * Math.sin(c * 6 - i + b * 5);
            return [a * q * w, b * q * sy * w, c * q * w];
          })
        : new THREE.IcosahedronGeometry(q * 1.14, 0).scale(1, sy, 1);
    const p = g.attributes.position,
      n = g.attributes.normal;
    for (let j = 0; j < p.count; j++) {
      // half its own roundness, half the crown's
      const ax = p.getX(j) / q,
        ay = p.getY(j) / q / sy,
        az = p.getZ(j) / q,
        bx = p.getX(j) + x - C[0],
        by = p.getY(j) + y - C[1],
        bz = p.getZ(j) + z - C[2],
        l = Math.hypot(bx, by, bz) || 1,
        nx = ax * 0.62 + (bx / l) * 0.6,
        ny = ay * 0.62 + (by / l) * 0.6,
        nz = az * 0.62 + (bz / l) * 0.6,
        m = Math.hypot(nx, ny, nz) || 1;
      n.setXYZ(j, nx / m, ny / m, nz / m);
    }
    k.add(g, dk(leaf, tone || 1), { x, y, z }, { shade: (t) => 0.7 + 0.32 * t, uv: o.uv || 1.1, edge: 0 });
  });
  if (d < 2) return;
  // single leaves standing out from the masses: two triangles each, seen from both sides (treeMat)
  const N = Math.round((o.leaves || 150) * (Q.outline >= 3 ? 1.5 : Q.outline >= 2 ? 1 : 0.6)),
    pos = new Float32Array(N * 18),
    nor = new Float32Array(N * 18),
    col = new Float32Array(N * 18),
    size = o.leaf || 0.13,
    c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const [x, y, z, q, tone] = list[i % list.length],
      u = r() * Math.PI * 2,
      v = 1 - r() * 1.75,
      s = Math.sqrt(Math.max(0, 1 - v * v)),
      dx = Math.sin(u) * s,
      dy = v,
      dz = Math.cos(u) * s,
      px = x + dx * q * 0.97,
      py = y + dy * q * sy * 0.97,
      pz = z + dz * q * 0.97;
    // it points outward and droops; its width lies across
    let ax = dx + (r() - 0.5) * 0.9,
      ay = dy * 0.7 - 0.3 + (r() - 0.5) * 0.6 + (o.droop || 0),
      az = dz + (r() - 0.5) * 0.9;
    const l = Math.hypot(ax, ay, az) || 1,
      L = size * (0.75 + r() * 0.6);
    (ax = (ax / l) * L), (ay = (ay / l) * L), (az = (az / l) * L);
    const w = L * (o.wide || 0.3),
      t = r() * 6.28,
      bl = Math.hypot(az, ax) || 1,
      bx = (az / bl) * w * Math.cos(t),
      by = Math.sin(t) * w,
      bz = (-ax / bl) * w * Math.cos(t),
      A = [px, py, pz],
      B = [px + ax * 0.45 + bx, py + ay * 0.45 + by, pz + az * 0.45 + bz],
      D = [px + ax * 0.45 - bx, py + ay * 0.45 - by, pz + az * 0.45 - bz],
      E = [px + ax, py + ay - L * 0.12, pz + az];
    pos.set([...A, ...B, ...D, ...B, ...E, ...D], i * 18);
    const nx = px - C[0],
      ny = py - C[1] + 0.2,
      nz = pz - C[2],
      m = Math.hypot(nx, ny, nz) || 1;
    c.set(dk(leaf, (tone || 1) * (0.86 + r() * 0.36) * (0.8 + 0.2 * (dy * 0.5 + 0.5))));
    for (let j = 0; j < 6; j++) {
      nor.set([nx / m, ny / m, nz / m], i * 18 + j * 3);
      col.set([c.r, c.g, c.b], i * 18 + j * 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  k.add(g, 0xffffff, {}, { own: true, edge: 0, ink: 0 });
}
// a trunk with a flare of roots, rising along pts [[x, y, z, r], ...]
function trunk(k, c, pts, d, roots) {
  if (d < 2) {
    const a = pts[0],
      b = pts[pts.length - 1],
      h = b[1] - a[1];
    return k.add(
      P.cyl(b[3], a[3], h, d ? 5 : 3),
      c,
      { x: (a[0] + b[0]) / 2, y: a[1] + h / 2, z: (a[2] + b[2]) / 2 },
      { edge: 0 },
    );
  }
  k.add(tube(pts, { seg: 8, smooth: 2 }), c, {}, { edge: 0 });
  const [x, y, z, r] = pts[0];
  for (let i = 0; i < (roots || 0); i++) {
    const a = (i / roots) * Math.PI * 2 + 0.4,
      s = Math.sin(a),
      q = Math.cos(a);
    k.add(
      tube(
        [
          [x + s * r * 0.4, y + r * 2.4, z + q * r * 0.4, r * 0.55],
          [x + s * r * 1.1, y + r * 0.7, z + q * r * 1.1, r * 0.42],
          [x + s * r * 2.1, y - r * 0.2, z + q * r * 2.1, r * 0.16],
        ],
        { seg: 5, smooth: 2 },
      ),
      c,
      {},
      { edge: 0 },
    );
  }
}
const bough = (k, c, a, b, r, bend) =>
  k.add(
    tube(
      [
        [...a, r],
        [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (bend || 0), (a[2] + b[2]) / 2, r * 0.7],
        [...b, r * 0.25],
      ],
      { seg: 5, smooth: 2 },
    ),
    c,
    {},
    { edge: 0 },
  );

// a far crown: a few masses of leaves, eight faces each, [x, y, z, size, tone]
const farCrown = (k, leaf, list) => {
  for (const [x, y, z, r, tone] of list)
    k.add(
      new THREE.OctahedronGeometry(r * 1.12, 0),
      dk(leaf, tone),
      { x, y, z, ry: x * 5 + z * 3, rz: 0.4 + x, sy: 0.9 },
      { shade: under, edge: 0 },
    );
};
// a very dark leaf is lifted a little, so its shaded side is still a green and not a black
function leafColor(hex) {
  const c = new THREE.Color(hex),
    h = c.getHSL({});
  if (h.l < 0.34) c.setHSL(h.h, Math.min(1, h.s * 1.15), 0.34 - (0.34 - h.l) * 0.35);
  return c.getHex();
}
/* Each shape is built at its usual proportions, `aspect` tall for 1 wide (radius), then squashed to unit height, so
   that the instance's scale (width, height, width) from the rules' numbers gives it back its proportions. leaves: the
   leaves drawn on it (paint.js). */
const SHAPES = {
  // C9: Super Feline Mode's cat trees, in place of every tall tree
  cattree: { aspect: 4.5, make: (k, leaf, d) => catTree(k, leaf, !d) },
  // a pine: drooping tiers of boughs, ragged at their edges, close at the top and wide below
  conifer: {
    aspect: 4.5,
    leaves: 'needle',
    make(k, leaf, d) {
      if (!d) {
        for (const [r, h, y] of [
          [1, 1.9, 1.5],
          [0.72, 1.7, 2.5],
          [0.42, 1.4, 3.75],
        ])
          k.add(new THREE.ConeGeometry(r, h, 6, 1, true), leaf, { y, ry: y }, { shade: under, edge: 0 });
        return k.add(P.cyl(0.1, 0.15, 0.8, 3), BARK, { y: 0.35 }, { edge: 0 });
      }
      trunk(
        k,
        BARK,
        [
          [0, -0.05, 0, 0.16],
          [0.01, 1.2, 0, 0.12],
          [0, 3, 0, 0.06],
        ],
        d,
        5,
      );
      const n = d > 1 ? 7 : 4,
        seg = d > 1 ? (Q.outline >= 3 ? 26 : 18) : 8;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          r = 1.02 - 0.8 * Math.pow(t, 0.92),
          y = 0.72 + t * 2.75, // the tier's lower edge
          h = 1.25 - t * 0.22,
          jag = (a) =>
            1 + (d > 1 ? 0.12 * Math.cos(a * (seg / 2)) + 0.07 * Math.sin(a * 3 + i * 2) : 0.06 * Math.sin(a * 3 + i * 2)),
          droop = (a) => (d > 1 ? 0.13 * r * Math.cos(a * (seg / 2)) : 0) + 0.05 * Math.sin(a * 2 + i);
        // the skirt of a tier, from its point out to the ragged edge, then the shade beneath
        const g = loft(
            [
              { y: y + h, r: 0.015 },
              { y: y + h * 0.55, r: r * 0.36 },
              { y: y + h * 0.2, r: r * 0.74 },
              { y, r },
              { y: y + h * 0.16, r: r * 0.3 },
            ],
            { seg, exact: true, fold: (a, u, q) => (q >= 2 && q < 4 ? 1 + (jag(a) - 1) * (q === 3 ? 1 : 0.4) : 1) },
          ),
          p = g.attributes.position;
        for (let j = seg * 3; j < seg * 4; j++) {
          const a = Math.atan2(p.getX(j), p.getZ(j));
          p.setY(j, p.getY(j) - Math.max(0, droop(a)));
        }
        g.computeVertexNormals();
        k.add(
          g,
          dk(leaf, i % 2 ? 1.05 : 0.95),
          { ry: i * 1.3, x: 0.02 * Math.sin(i * 2), z: 0.02 * Math.cos(i * 3) },
          { shade: (u) => 0.62 + 0.45 * u, uv: 0.8, edge: 0 },
        );
      }
    },
  },
  // a birch: a slim white stem with dark marks, light airy leaves
  birch: {
    aspect: 4.6,
    leaves: 'small',
    make(k, leaf, d) {
      if (!d) {
        k.add(P.cyl(0.05, 0.1, 2.6, 3), PALE_BARK, { y: 1.3 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0.05, 3.85, 0, 0.55, 1.1],
          [0.42, 3.1, 0.2, 0.58, 1],
          [-0.42, 3.0, -0.1, 0.6, 0.94],
          [0.02, 2.65, -0.3, 0.55, 0.9],
        ]);
      }
      trunk(
        k,
        PALE_BARK,
        [
          [0, -0.05, 0, 0.1],
          [0.05, 1.2, 0.02, 0.078],
          [-0.03, 2.6, -0.02, 0.058],
          [0.03, 3.9, 0.02, 0.025],
        ],
        d,
        4,
      );
      const masses = [
        [0.02, 4.12, 0.02, 0.46, 1.1],
        [0.42, 3.55, 0.2, 0.52, 1.04],
        [-0.4, 3.4, -0.22, 0.54, 0.98],
        [0.12, 2.85, -0.42, 0.52, 0.94],
        [-0.22, 2.75, 0.45, 0.5, 1.02],
        [0.5, 2.5, 0.0, 0.42, 0.9],
      ];
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 5), [0, 3.2, 0], d, {
        sy: 1.15,
        leaves: 230,
        leaf: 0.12,
        wide: 0.36,
        droop: -0.3,
        uv: 0.8,
      });
      if (d < 2) return;
      // the bark's dark marks: short level strokes, and black at the foot
      for (let i = 0; i < 15; i++) {
        const y = 0.28 + i * 0.155,
          a = i * 2.4,
          r = 0.1 - y * 0.0165;
        k.add(
          loft(
            [
              { y: y + 0.018 + (i % 3) * 0.008, r: r + 0.004 },
              { y: y - 0.018, r: r + 0.005 },
            ],
            { seg: 4, exact: true, from: a, to: a + 0.9 + (i % 3) * 0.35 },
          ),
          0x3a332e,
          { x: 0.05 * Math.sin(Math.min(1, y / 1.2) * 1.57) - (y > 1.2 ? (y - 1.2) * 0.055 : 0), z: 0.01 },
          { edge: 0, ink: 0 },
        );
      }
      for (const [a, b] of [
        [
          [0.02, 1.9, 0],
          [0.42, 2.7, 0.05],
        ],
        [
          [0, 2.3, 0],
          [-0.35, 3.1, -0.2],
        ],
        [
          [0, 2.1, 0],
          [-0.15, 2.8, 0.38],
        ],
      ])
        bough(k, PALE_BARK, a, b, 0.035);
    },
  },
  // an oak: a short thick bole forking into boughs, a broad heaped crown
  broad: {
    aspect: 2.6,
    leaves: 'broad',
    make(k, leaf, d) {
      if (!d) {
        k.add(P.cyl(0.09, 0.17, 1.6, 3), BARK, { y: 0.8 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0.02, 2.1, 0, 0.62, 1.1],
          [0.52, 1.72, 0.15, 0.56, 1.02],
          [-0.5, 1.68, 0.12, 0.58, 0.98],
          [0.02, 1.62, -0.48, 0.55, 0.94],
        ]);
      }
      trunk(
        k,
        BARK,
        [
          [0, -0.05, 0, 0.2],
          [0.02, 0.55, 0.01, 0.145],
          [-0.02, 1.15, 0, 0.12],
          [0, 1.7, 0, 0.05],
        ],
        d,
        6,
      );
      const masses = [
        [0.05, 2.12, 0.02, 0.5, 1.12],
        [0.5, 1.78, 0.22, 0.48, 1.04],
        [-0.48, 1.74, 0.16, 0.5, 1.0],
        [-0.12, 1.72, -0.5, 0.48, 0.96],
        [0.12, 1.55, 0.55, 0.44, 1.02],
        [0.55, 1.42, -0.32, 0.4, 0.9],
        [-0.6, 1.34, -0.2, 0.36, 0.88],
      ];
      crown(k, leaf, d > 1 ? masses : masses.slice(0, 5), [0, 1.65, 0], d, { leaves: 240, leaf: 0.17, wide: 0.34 });
      if (d < 2) return;
      for (const [a, b] of [
        [
          [0, 0.85, 0],
          [0.48, 1.5, 0.15],
        ],
        [
          [0, 0.95, 0],
          [-0.45, 1.5, 0.12],
        ],
        [
          [0, 1.0, 0],
          [-0.08, 1.55, -0.42],
        ],
        [
          [0, 0.8, 0],
          [0.45, 1.3, -0.28],
        ],
      ])
        bough(k, BARK, a, b, 0.07, -0.05);
    },
  },
  // thorn scrub: crooked stems from one root, sparse grey-green leaf, long thorns
  thorn: {
    aspect: 1.8,
    leaves: 'small',
    make(k, leaf, d) {
      if (!d) {
        k.add(P.cyl(0.05, 0.09, 0.9, 3), BARK, { y: 0.4 }, { edge: 0 });
        return farCrown(k, leaf, [
          [0.05, 1.15, 0, 0.55, 1.08],
          [0.5, 0.85, 0.1, 0.5, 1],
          [-0.45, 0.8, -0.15, 0.52, 0.94],
        ]);
      }
      const wood = mix(BARK, leaf, 0.3),
        n = d > 1 ? 7 : 4,
        tips = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.3,
          s = Math.sin(a),
          q = Math.cos(a),
          h = 1.0 + 0.45 * Math.sin(i * 2.3),
          T = [s * 0.62, h, q * 0.62];
        tips.push(T);
        if (d < 2) {
          if (i % 2 === 0)
            k.add(
              P.cyl(0.02, 0.05, h * 1.1, 3),
              wood,
              { x: s * 0.3, y: h * 0.5, z: q * 0.3, rx: q * 0.55, rz: -s * 0.55 },
              { edge: 0 },
            );
          continue;
        }
        k.add(
          tube(
            [
              [s * 0.03, -0.03, q * 0.03, 0.055],
              [s * 0.24 + 0.05 * q, h * 0.42, q * 0.24 - 0.05 * s, 0.042],
              [s * 0.34 - 0.06 * q, h * 0.72, q * 0.34 + 0.06 * s, 0.03],
              [T[0] * 1.15, h * 1.12, T[2] * 1.15, 0.008],
            ],
            { seg: 5, smooth: 2 },
          ),
          wood,
          {},
          { edge: 0 },
        );
        for (let j = 0; j < 5; j++) {
          const t = 0.35 + j * 0.15,
            x = s * (0.12 + t * 0.52),
            z = q * (0.12 + t * 0.52),
            y = h * t * 1.05,
            b = j * 2.4 + i,
            l = 0.16 + 0.05 * (j % 2);
          k.add(
            tube(
              [
                [x, y, z, 0.013],
                [x + Math.sin(b) * l, y + 0.09, z + Math.cos(b) * l, 0.001],
              ],
              { seg: 3, exact: true },
            ),
            mix(wood, 0xd8c8a0, 0.35),
            {},
            { edge: 0, ink: 0 },
          );
        }
      }
      crown(
        k,
        leaf,
        d > 1
          ? tips
              .flatMap((t, i) => [
                [t[0] * 0.95, t[1] * 0.98, t[2] * 0.95, 0.19 + 0.04 * (i % 3), 0.95 + 0.07 * (i % 3)],
                [t[0] * 0.62 + 0.14 * t[2], t[1] * 0.78, t[2] * 0.62 - 0.14 * t[0], 0.16 + 0.04 * (i % 2), 0.88 + 0.06 * (i % 2)],
              ])
              .concat([
                [0, 1.02, 0.05, 0.24, 1.06],
                [0.15, 1.2, -0.1, 0.17, 1.1],
              ])
          : [
              [0, 1.05, 0, 0.52, 1.06],
              [0.38, 0.8, 0.16, 0.44, 1],
              [-0.36, 0.78, -0.2, 0.46, 0.92],
            ],
        [0, 0.7, 0],
        d,
        { sy: 0.72, leaves: 300, leaf: 0.13, wide: 0.22, seg: 7, rows: 4, uv: 0.7 },
      );
    },
  },
  // a dead tree: bare, broken-topped, its branches forking to twigs
  dead: {
    aspect: 7,
    make(k, leaf, d) {
      if (d < 2) {
        k.add(P.cyl(0.06, 0.2, 7, d ? 5 : 3), leaf, { y: 3.5 }, { edge: 0 });
        for (let i = 0; i < (d ? 5 : 2); i++) {
          const a = i * 2.3;
          k.add(
            P.cyl(0.015, 0.06, 2.4, 3),
            leaf,
            { x: Math.sin(a) * 0.55, y: 3.2 + i * 0.75, z: Math.cos(a) * 0.55, rx: Math.cos(a) * 0.75, rz: -Math.sin(a) * 0.75 },
            { edge: 0 },
          );
        }
        return;
      }
      trunk(
        k,
        leaf,
        [
          [0, -0.1, 0, 0.23],
          [0.07, 1.9, 0.03, 0.17],
          [-0.06, 3.9, -0.03, 0.13],
          [0.05, 5.6, 0.02, 0.085],
          [0.02, 6.9, 0, 0.03],
        ],
        d,
        5,
      );
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          s = Math.sin(a),
          q = Math.cos(a),
          y = 2.3 + i * 0.5,
          l = 1.02 - i * 0.065,
          up = 1.1 + 0.25 * (i % 3);
        k.add(
          tube(
            [
              [0, y, 0, 0.075],
              [s * l * 0.45, y + up * 0.3, q * l * 0.45, 0.05],
              [s * l * 0.75, y + up * 0.85, q * l * 0.75, 0.032],
              [s * l * 1.05, y + up * 1.35, q * l * 1.05, 0.004],
            ],
            { seg: 5, smooth: 2 },
          ),
          leaf,
          {},
          { edge: 0 },
        );
        for (const w of [-1, 1]) {
          const x = s * l * 0.6,
            z = q * l * 0.6,
            b = a + w * 0.9;
          k.add(
            tube(
              [
                [x, y + up * 0.55, z, 0.028],
                [x + Math.sin(b) * 0.26, y + up * 0.8, z + Math.cos(b) * 0.26, 0.017],
                [x + Math.sin(b) * 0.36, y + up * 1.3, z + Math.cos(b) * 0.36, 0.002],
              ],
              { seg: 4, smooth: 2, exact: true },
            ),
            leaf,
            {},
            { edge: 0 },
          );
        }
      }
    },
  },
  // a fern: arching fronds from one crown, each with its leaflets in pairs
  fern: {
    aspect: 1.4,
    blades: true,
    make(k, leaf, d) {
      const n = d > 1 ? 11 : d ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + (i % 2) * 0.3,
          s = Math.sin(a),
          q = Math.cos(a),
          L = 0.92 + 0.14 * Math.sin(i * 3.1),
          H = 1.25 - (i % 3) * 0.24, // how high it arches
          at = (t) => [
            s * L * t * (0.55 + 0.45 * t),
            H * Math.sin(Math.min(1, t * 1.02) * 2.35) * (1 - 0.12 * t),
            q * L * t * (0.55 + 0.45 * t),
          ],
          m = d > 1 ? 13 : d ? 4 : 2,
          pos = [],
          col = [],
          c = new THREE.Color(),
          tri = (A, B, C, tone) => {
            pos.push(...A, ...B, ...C);
            c.set(dk(leaf, tone));
            for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
          };
        for (let j = 0; j < m; j++) {
          const A = at(j / m),
            B = at((j + 1) / m),
            t = (j + 0.5) / m,
            w = 0.36 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)),
            tone = (0.72 + 0.4 * t) * (i % 2 ? 1.06 : 0.94);
          for (const e of [-1, 1]) {
            const tip = [
              A[0] * 0.3 + B[0] * 0.7 + e * q * w + s * w * 0.35,
              (A[1] + B[1]) / 2 - w * 0.22,
              A[2] * 0.3 + B[2] * 0.7 - e * s * w + q * w * 0.35,
            ];
            tri(A, B, tip, tone * (e > 0 ? 1.06 : 0.95));
          }
          if (d > 1 && j < 9) tri(A, B, [B[0] + q * 0.022, B[1] + 0.012, B[2] - s * 0.022], 0.6); // the rib
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.computeVertexNormals();
        k.add(g, 0xffffff, {}, { own: true, edge: 0, ink: 0 });
      }
    },
  },
  // tall grass and reeds: bending blades, seed heads
  grass: {
    aspect: 1,
    blades: true,
    make(k, leaf, d) {
      const n = d > 1 ? 26 : d ? 12 : 5,
        r = dice(5),
        pos = [],
        col = [],
        c = new THREE.Color(),
        v = (p, tone) => {
          c.set(dk(leaf, tone));
          pos.push(...p);
          col.push(c.r, c.g, c.b);
        };
      for (let i = 0; i < n; i++) {
        const a = i * 2.4,
          q = 0.08 + 0.5 * Math.sqrt(i / n),
          x = Math.sin(a) * q,
          z = Math.cos(a) * q,
          h = 0.62 + r() * 0.42,
          b = a + (r() - 0.5) * 1.6,
          lean = 0.12 + r() * 0.3,
          w = (d > 1 ? 0.032 : d ? 0.05 : 0.09) * (0.8 + r() * 0.5),
          cx = Math.cos(b) * w,
          cz = -Math.sin(b) * w,
          M = [x + Math.sin(b) * lean * 0.3, h * 0.55, z + Math.cos(b) * lean * 0.3],
          T = [x + Math.sin(b) * lean, h * (1 - lean * 0.35), z + Math.cos(b) * lean],
          tone = 0.9 + r() * 0.25,
          A = [x - cx, 0, z - cz],
          B = [x + cx, 0, z + cz],
          C = [M[0] - cx * 0.8, M[1], M[2] - cz * 0.8],
          D = [M[0] + cx * 0.8, M[1], M[2] + cz * 0.8];
        for (const [p, t] of [
          [A, 0.62],
          [B, 0.62],
          [C, 0.95],
          [B, 0.62],
          [D, 0.95],
          [C, 0.95],
          [C, 0.95],
          [D, 0.95],
          [T, 1.2],
        ])
          v(p, t * tone);
        if (d > 1 && i % 5 === 0) {
          const hx = x * 0.8,
            hz = z * 0.8;
          k.add(P.cyl(0.006, 0.009, 1.0, 3), dk(leaf, 0.85), { x: hx, y: 0.5, z: hz }, { edge: 0, ink: 0 });
          k.add(P.cyl(0.024, 0.026, 0.17, 6), 0x6a4426, { x: hx, y: 0.98, z: hz }, { edge: 0, ink: 0 });
          k.add(P.cone(0.007, 0.09, 3), dk(leaf, 0.85), { x: hx, y: 1.1, z: hz }, { edge: 0, ink: 0 });
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      k.add(g, 0xffffff, {}, { own: true, edge: 0, ink: 0 });
    },
  },
};
const BY_NAME = [
  [/pine|fir|spruce|conifer|taiga/, 'conifer'],
  [/birch|aspen/, 'birch'],
  [/thorn|scrub|bush|brush/, 'thorn'],
  [/dead|bare|burnt|ash/, 'dead'],
  [/fern|bracken/, 'fern'],
  [/grass|reed|rush/, 'grass'],
];
const TALL = new Set(['conifer', 'birch', 'broad', 'pine', 'oak', 'palm', 'willow']);
function shapeOf(forest) {
  const s = plainShape(forest);
  return feline() && TALL.has(s) ? 'cattree' : s;
}
function plainShape(forest) {
  if (forest.tree.shape && SHAPES[forest.tree.shape]) return forest.tree.shape;
  const n = (forest.name || '').toLowerCase();
  for (const [re, s] of BY_NAME) if (re.test(n)) return s;
  return 'broad';
}
// The model of a woodland's tree at a level of detail (0 far, 1 mid, 2 close), cached by shape, colour and detail.
const CACHE = store('trees', 240);
function treeModel(forest, d) {
  if (Q.lite) d = Math.min(1, d);
  const shape = shapeOf(forest),
    key = shape + forest.tree.color + ':' + d + (d > 1 ? Q.label : '');
  if (CACHE.has(key)) return CACHE.get(key);
  const s = SHAPES[shape],
    k = kit();
  s.make(k, leafColor(forest.tree.color), d);
  const g = k.build();
  g.scale(1, 1 / s.aspect, 1);
  if (s.blades) {
    // thin blades and fronds are lit as if they faced the sky, so they do not turn dark edge-on to the light
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) {
      const x = n.getX(i) * 0.35,
        z = n.getZ(i) * 0.35,
        l = Math.hypot(x, 0.94, z);
      n.setXYZ(i, x / l, 0.94 / l, z / l);
    }
  }
  g.computeBoundingSphere();
  g.dispose = () => {}; // kept for the next build
  g.kept = true;
  CACHE.set(key, g);
  return g;
}
// The material for trees: vertex colours, their leaves, and a sway in the wind.
const MATS = {};
// part: its leaves part before the eye (below).
function treeMat(forest, d, part) {
  const shape = shapeOf(forest),
    s = SHAPES[shape],
    leafy = !!s.leaves && d > 0 && !Q.lite,
    both = d > 1 || !!s.blades, // single leaves and blades are seen from both sides
    key = [shape, leafy, both, part, Q.texPx].join(),
    amt = { conifer: 0.025, birch: 0.04, broad: 0.03, dead: 0.015, thorn: 0.02, fern: 0.06, grass: 0.12 }[shape] || 0.03;
  if (MATS[key]) return MATS[key];
  const o = { side: both ? THREE.DoubleSide : THREE.FrontSide };
  if (leafy) o.map = leaves(s.leaves);
  const m = swaying(kitMat(o, { edge: 0, surf: false, leaf: leafy, front: both, ground: !!s.blades }), amt);
  if (part) parting(m, s.blades ? 1.6 : 3.4, leafy);
  m.dispose = () => {};
  return (MATS[key] = m);
}
/* Walking up to a tree or through its boughs, the leaves part before the eye instead of filling the view with dark:
   what is nearer than `near` metres is not drawn, the opening's edge broken up by the leaves.
   Only the trees that near have it (makeLODs, `beside`): a material that may leave points out is dear on a phone, whose graphics
   chip can then no longer tell beforehand which leaves are hidden behind others, and paints them all. */
const parting = (m, near, leafy) =>
  patch(m, 'part' + near + leafy, (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
if ( length( vViewPosition ) < ${near.toFixed(2)}${leafy ? ' + ( tx.r - 0.5 ) * 1.6' : ''} ) discard;`,
    );
  });
// the same for a tree's outline, which is drawn from its far side
const partLine = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vNear;')
    .replace('#include <fog_vertex>', '#include <fog_vertex>\nvNear = length(mvPosition.xyz);');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vNear;')
    .replace('#include <map_fragment>', 'if (vNear < 6.0) discard;\n#include <map_fragment>');
};
/* Close, mid and far. The trees that could ever come within Q.treeNear of the player (the region and a band round it)
   are kept in a list; three instanced meshes draw them, and as the player walks the list is sorted again into the
   three (updateLOD). That is one copy of some thousands of matrices, under a millisecond, every few metres. */
function makeLOD(group, forest, list, tint) {
  // (with no close trees, on Low, the mid ones are those that come near)
  return makeLODs(
    group,
    (d, part) => [treeModel(forest, d), treeMat(forest, d, !!part || (d === 1 && !Q.treeClose))],
    list,
    tint,
    {
      parting: true,
    },
  );
}
/* The same for anything: models(d) gives [geometry, material] for a detail; o: { close, near } metres within which the
   close and the mid one are drawn, instead of the trees' own; parting: the close ones within reach of the eye are drawn apart
   (`beside`), with models(2, true). */
const LINE = 6, // metres before the eye within which a tree's outline is left out
  WALKED = 6; // and walked before the trees are sorted anew
function makeLODs(group, models, list, tint, o) {
  const n = list.length / 16;
  if (!n) return null;
  o = o || {};
  const mk = (d, most, part) => {
    const m = new THREE.InstancedMesh(...models(d, part), most);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    group.add(m);
    return m;
  };
  const close = Q.treeClose ? mk(2, Math.min(n, 700)) : null,
    mid = mk(1, n),
    beside = close && o.parting ? mk(2, Math.min(n, 200), true) : null;
  // on High their shade is thrown by simpler shapes (casters.js); elsewhere by what is seen (scene.js)
  const shade = o.ends ? null : makeCasters(group, models, n);
  for (const m of [close, mid, beside]) if (m) m.userData[shade ? 'noShade' : 'near'] = true;
  // outlined on High (C6): the trees about you, the line swaying with them
  if (close && outlineOn(3) && !o.close) {
    const sway = close.material.userData.sway || 0,
      line = (part) =>
        outlineMat(45, (sh) => (swayPatch(sh, sway), part && partLine(sh)), 'sway' + sway + (part ? 'part' : ''), 0.035);
    addOutline(close, 3, 45, line(false));
    if (beside) addOutline(beside, 3, 45, line(true));
  }
  const far = o.ends ? null : mk(0, n); // (ends: not drawn at all beyond `near`)
  if (shade) far.userData.noShade = true;
  // how far a tree of size 1 reaches from its foot, swaying in a storm
  let broad = 0;
  if (beside) {
    const g = close.geometry.attributes.position;
    for (let i = 0; i < g.count; i++) broad = Math.max(broad, Math.hypot(g.getX(i), g.getZ(i)));
    broad += 3.5 * (close.material.userData.sway || 0) * close.geometry.boundingSphere.radius ** 2 * 4;
  }
  return {
    list: new Float32Array(list),
    tint: new Float32Array(tint),
    n,
    lods: [close, mid, far, beside],
    broad,
    shade,
    at: null,
    o,
  };
}
/* Which way the traveller looks, with room to spare (`inView`): a phone held upright sees a tenth of the world around, and
   what stands behind one's back need not be drawn. The view is a wedge on the map, wider when one looks up or down; it is
   set anew once one has turned TURN, so trees are always there before they come into sight. */
const TURN = 0.17, // radians
  EYE = SEEN,
  SPARE = 11; // metres beside the wedge that still count: a wide tree, and the steps between two sortings
function lookFrom(yaw, pitch, fov, aspect) {
  const up = (fov * Math.PI) / 360,
    lean = Math.abs(pitch) + up,
    half = lean > 1.35 || EYE.wide ? 4 : Math.atan((Math.tan(up) * aspect) / Math.cos(lean)) + TURN + 0.05,
    off = Math.abs(Math.atan2(Math.sin(yaw - EYE.yaw), Math.cos(yaw - EYE.yaw)));
  // (still inside what was sorted for last time?)
  if (EYE.n && !EYE.anew && (EYE.all || off + half <= EYE.half + TURN) && (EYE.all ? half > 1.45 : EYE.half - half < 0.3)) return;
  Object.assign(EYE, { yaw, half, all: half > 1.45, n: EYE.n + 1, anew: false });
  // the wedge's two sides, as the directions that point into it
  const l = yaw + half,
    r = yaw - half;
  EYE.ax = Math.cos(l);
  EYE.az = -Math.sin(l);
  EYE.bx = -Math.cos(r);
  EYE.bz = Math.sin(r);
}
const inView = (dx, dz, more) =>
  EYE.all || (dx * EYE.ax + dz * EYE.az > -SPARE - (more || 0) && dx * EYE.bx + dz * EYE.bz > -SPARE - (more || 0));
/* Each of the meshes holds first what is in view, then what is not but may throw its shade into it, the nearest first:
   the picture draws only the first part (count), the sun's boxes as far as they reach (userData.shade, shadows.js). */
const RINGS = [70 * 70, 190 * 190];
let sortIn = new Uint8Array(0);
// how much larger than its model the thing at j in a list of matrices is, at most
const sizeOf = (L, j) => Math.max(Math.hypot(L[j], L[j + 1], L[j + 2]), Math.hypot(L[j + 8], L[j + 9], L[j + 10]));
function updateLOD(rec, x, z, radius, force) {
  if (rec.shade) sortCasters(rec.shade, rec.list, rec.n, x, z, force);
  const near = rec.o.near || radius,
    moved = !rec.at || Math.abs(rec.at.x - x) + Math.abs(rec.at.z - z) >= (Q.treeClose ? WALKED : 25);
  if (!force && !moved && rec.eye === EYE.n) return;
  if (moved || force) rec.at = { x, z };
  else (x = rec.at.x), (z = rec.at.z); // (turned on the spot: the same trees close and far as before)
  rec.eye = EYE.n;
  const r2 = near ** 2,
    c2 = Q.treeClose ? (rec.o.close || Q.treeClose) ** 2 : 0,
    L = rec.list,
    T = rec.tint,
    n = rec.n,
    M = rec.lods.map((m) => m && m.instanceMatrix.array),
    C = rec.lods.map((m) => m && m.instanceColor.array),
    most = rec.lods[0] ? rec.lods[0].instanceMatrix.count : 0,
    room = rec.lods[3] ? rec.lods[3].instanceMatrix.count : 0,
    at = new Int32Array(16); // for each detail (3: beside the eye): in view, near, further, the rest
  if (sortIn.length < n) sortIn = new Uint8Array(n * 2);
  let close = 0,
    beside = 0;
  for (let i = 0; i < n; i++) {
    const dx = L[i * 16 + 12] - x,
      dz = L[i * 16 + 14] - z,
      q = dx * dx + dz * dz,
      by = beside < room && q < c2 && q < (rec.broad * sizeOf(L, i * 16) + LINE + WALKED) ** 2,
      d = by ? 3 : q < c2 && close < most ? 0 : q < r2 ? 1 : 2;
    if (by) beside++;
    else if (!d) close++;
    at[(sortIn[i] = d * 4 + (inView(dx, dz) ? 0 : q < RINGS[0] ? 1 : q < RINGS[1] ? 2 : 3))]++;
  }
  for (let d = 0; d < rec.lods.length; d++) {
    const m = rec.lods[d],
      o = d * 4,
      a = at[o],
      b = a + at[o + 1],
      c = b + at[o + 2],
      all = rec.shade ? a : c + at[o + 3];
    at[o] = 0;
    at[o + 1] = a;
    at[o + 2] = b;
    at[o + 3] = c;
    if (!m) continue;
    m.count = a;
    m.layers.mask = all ? 1 : 0; // (an empty one is passed by)
    for (const c of m.children) c.layers.mask = a ? 1 : 0;
    m.userData.shade = [b, c, all];
    for (const [buf, w] of [
      [m.instanceMatrix, 16],
      [m.instanceColor, 3],
    ]) {
      buf.clearUpdateRanges();
      if (all) buf.addUpdateRange(0, all * w), (buf.needsUpdate = true); // only as much as there is goes to the graphics chip
    }
  }
  for (let i = 0; i < n; i++) {
    const s = sortIn[i],
      d = s >> 2;
    if (!M[d] || (rec.shade && s & 3)) continue;
    const j = at[s]++;
    for (let k = 0, p = i * 16, q = j * 16; k < 16; k++) M[d][q + k] = L[p + k];
    for (let k = 0; k < 3; k++) C[d][j * 3 + k] = T[i * 3 + k];
  }
}
// Things that have one form near and far, sorted by the view like the trees
function makeSpread(mesh) {
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return {
    list: mesh.instanceMatrix.array.slice(),
    tint: mesh.instanceColor.array.slice(),
    n: mesh.instanceMatrix.count,
    lods: [null, null, mesh],
    at: null,
    o: { near: 1e-6, close: 1e-6 },
  };
}
export {
  BARK,
  TALL,
  bough,
  crown,
  dice,
  dk,
  farCrown,
  mix,
  trunk,
  treeModel,
  treeMat,
  shapeOf,
  SHAPES,
  makeLOD,
  makeLODs,
  makeSpread,
  lookFrom,
  inView,
  SEEN,
  updateLOD,
};
