/* Creatures (commission 10): one body for each form, real enough to name at a glance and to be wary of, facing +z:
   - hound: a wolf about a metre at the shoulder: deep chest, long muzzle, hackles, a brush of a tail;
   - brute: a troll: hunched, twice a person's weight, arms to its knees, tusks, a mantle of fur down its back;
   - wight: a dead thing in a hooded, ragged robe that hangs clear of the ground, with a skull's face and long hands;
   - serpent: a great snake, its head raised to strike, patterned down its back.
   Each species has its own cut (v, 0 to 3): ears, horns, crests, patterns. c is its own colour (the land's, scene.js);
   everything else is mixed from it, so a pack of anything still stands out against the ground. */
import * as THREE from 'three';
import { kit } from './kit.js';
import { hull, loft, sculpt, sstep, tube } from './shape.js';
import { Q } from './quality.js';
import { WILD } from './wildmodels.js';

const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const BONE = 0xe6dcc0,
  DARK = 0x1c1614;
const rich = () => !Q.lite;
// a lock of fur, a claw, a horn: a curved thing tapering to a point, through three points
const lock = (a, b, c, r, flat) =>
  tube(
    [
      [...a, r],
      [...b, r * 0.72],
      [...c, r * 0.06],
    ],
    { seg: 5, smooth: 2, flat: flat || 0.5 },
  );
const horn = (pts, r) =>
  tube(
    pts.map((p, i) => [...p, r * (1 - (i / (pts.length - 1)) * 0.94)]),
    { seg: 8, smooth: 3 },
  );

function hound(k, c, eye, v) {
  const back = dk(c, 0.68),
    pale = mix(c, 0xe6d6bc, 0.5),
    heavy = v === 2 ? 1.14 : v === 1 ? 0.88 : 1,
    o = { bone: 0, edge: 0 },
    seed = v * 1.7,
    shade = (a) => (a < 0.62 ? back : a > 2.05 ? pale : c),
    split = [0.62, 2.05];
  k.add(
    hull(
      [
        { z: 0.54, y: 0.7, w: 0.07, t: 0.08, b: 0.09 },
        { z: 0.46, y: 0.69, w: 0.15 * heavy, t: 0.16, b: 0.19 },
        { z: 0.28, y: 0.7, w: 0.195 * heavy, t: 0.215, b: 0.25 },
        { z: 0.06, y: 0.71, w: 0.2 * heavy, t: 0.19, b: 0.24 },
        { z: -0.16, y: 0.73, w: 0.175 * heavy, t: 0.165, b: 0.19 },
        { z: -0.36, y: 0.75, w: 0.145 * heavy, t: 0.15, b: 0.13 },
        { z: -0.54, y: 0.75, w: 0.155 * heavy, t: 0.16, b: 0.14 },
        { z: -0.69, y: 0.73, w: 0.12, t: 0.13, b: 0.13 },
        { z: -0.77, y: 0.72, w: 0.05, t: 0.06, b: 0.07 },
      ],
      {
        seg: 18,
        split,
        color: v === 3 ? (a, t) => (a < 1.7 && Math.sin(t * 40 + a * 2) > 0.55 ? dk(c, 0.45) : shade(a)) : shade,
        fold: v === 1 ? null : (a, t) => 1 + 0.03 * Math.sin(a * 9 + t * 14 + seed),
      },
    ),
    0xffffff,
    {},
    Object.assign({ own: true }, o),
  );
  // the neck, thick with fur
  k.add(
    tube(
      [
        [0, 0.7, 0.3, 0.2 * heavy],
        [0, 0.83, 0.47, 0.175 * heavy],
        [0, 0.97, 0.6, 0.138],
        [0, 1.05, 0.68, 0.11],
      ],
      { seg: 14, smooth: 2, color: (t, a) => (Math.cos(a) * 1 > 0.55 ? c : c) },
    ),
    0xffffff,
    {},
    Object.assign({ own: true }, o),
  );
  // hackles along the spine and a ruff round the neck
  if (rich() && v !== 1) {
    const n = v === 3 ? 13 : 9;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        z = 0.56 - t * (v === 3 ? 1.1 : 0.75),
        y = t < 0.35 ? 1.04 - t * 0.42 : 0.9 - (t - 0.35) * 0.05,
        h = (v === 3 ? 0.15 : 0.1) * (1 - t * 0.5);
      k.add(lock([0, y - 0.05, z], [0, y + h * 0.7, z - 0.07], [0, y + h, z - 0.17], 0.05, 0.6), back, {}, o);
    }
    for (let i = 0; i < 9; i++) {
      const a = 0.75 + (i / 8) * (Math.PI * 2 - 1.5), // from one side of the nape under the throat to the other
        s = Math.sin(a),
        q = Math.cos(a),
        r = 0.14 * heavy;
      k.add(
        lock(
          [s * r, 0.87 + q * r * 1.0, 0.56 - q * 0.05],
          [s * (r + 0.055), 0.8 + q * (r + 0.05), 0.5 - q * 0.05],
          [s * (r + 0.06), 0.72 + q * (r + 0.05), 0.4 - q * 0.04],
          0.062,
          0.55,
        ),
        i % 2 ? c : pale,
        {},
        o,
      );
    }
  }
  /* the head */
  const hp = [0, 1.02, 0.62],
    h = { bone: 5, pivot: hp, edge: 0 },
    L = v === 2 ? 0.82 : v === 1 ? 1.12 : 1, // the muzzle's length
    mz = (z) => 0.85 + (z - 0.85) * L,
    muz = v === 2 ? 1.35 : v === 1 ? 0.86 : 1;
  k.add(
    hull(
      [
        { z: mz(1.135), y: 1.035, w: 0.022 * muz, t: 0.018, b: 0.016 },
        { z: mz(1.12), y: 1.035, w: 0.042 * muz, t: 0.036, b: 0.03 },
        { z: mz(1.02), y: 1.037, w: 0.053 * muz, t: 0.045, b: 0.036 },
        { z: mz(0.92), y: 1.046, w: 0.063 * muz, t: 0.054, b: 0.042 },
        { z: 0.865, y: 1.06, w: 0.085, t: 0.07, b: 0.056 },
        { z: 0.82, y: 1.08, w: 0.112, t: 0.092, b: 0.08 },
        { z: 0.74, y: 1.09, w: 0.125, t: 0.105, b: 0.1 },
        { z: 0.64, y: 1.08, w: 0.118, t: 0.1, b: 0.11 },
        { z: 0.55, y: 1.05, w: 0.09, t: 0.08, b: 0.09 },
      ],
      {
        seg: 16,
        split: [0.75, 1.75],
        color: (a, t) => (a < 0.75 ? (t > 0.5 ? back : dk(c, 0.82)) : a > 1.75 || t < 0.42 ? pale : c),
      },
    ),
    0xffffff,
    {},
    Object.assign({ own: true }, h),
  );
  // the lower jaw, a little open: a snarl, teeth, a dark mouth
  k.add(
    hull(
      [
        { z: mz(1.075), y: 0.972, w: 0.02 * muz, t: 0.012, b: 0.012 },
        { z: mz(1.05), y: 0.97, w: 0.034 * muz, t: 0.016, b: 0.018 },
        { z: mz(0.92), y: 0.977, w: 0.046 * muz, t: 0.02, b: 0.026 },
        { z: 0.8, y: 1.0, w: 0.085, t: 0.03, b: 0.045 },
        { z: 0.72, y: 1.02, w: 0.09, t: 0.03, b: 0.05 },
      ],
      { seg: 12 },
    ),
    dk(pale, 0.86),
    {},
    h,
  );
  k.add(
    hull(
      [
        { z: mz(1.05), y: 1.0, w: 0.026 * muz, t: 0.02 },
        { z: mz(0.92), y: 1.006, w: 0.042 * muz, t: 0.022 },
        { z: 0.82, y: 1.02, w: 0.075, t: 0.03 },
      ],
      { seg: 8 },
    ),
    0x4a1418,
    {},
    Object.assign({ ink: 0 }, h),
  );
  for (const s of [-1, 1]) {
    k.add(
      lock(
        [s * 0.03 * muz, 1.018, mz(1.09)],
        [s * 0.031 * muz, 0.99, mz(1.093)],
        [s * 0.03 * muz, 0.965, mz(1.088)],
        0.0095,
        0.8,
      ),
      BONE,
      {},
      Object.assign({ ink: 0.3 }, h),
    );
    k.add(
      lock([s * 0.024 * muz, 0.975, mz(1.05)], [s * 0.026 * muz, 1.0, mz(1.055)], [s * 0.026 * muz, 1.018, mz(1.05)], 0.008, 0.8),
      BONE,
      {},
      Object.assign({ ink: 0.3 }, h),
    );
    // ears: pricked, folded or great; they move (actors.js, aMien)
    const E = Object.assign({}, h, { bend: { pivot: [s * 0.07, 1.15, 0.69], w: () => -1 } });
    if (v === 2)
      k.add(
        tube(
          [
            [s * 0.075, 1.17, 0.7, 0.045],
            [s * 0.125, 1.2, 0.72, 0.04],
            [s * 0.155, 1.12, 0.76, 0.03],
            [s * 0.15, 1.05, 0.78, 0.004],
          ],
          { seg: 7, smooth: 2, flat: 0.4 },
        ),
        back,
        {},
        E,
      );
    else {
      const e = v === 1 ? 1.45 : 1;
      k.add(
        loft(
          [
            { y: 1.165 + 0.155 * e, rx: 0.003, rz: 0.003, x: s * 0.098, z: 0.67 },
            { y: 1.165 + 0.1 * e, rx: 0.026 * e, rz: 0.013, x: s * 0.09, z: 0.672 },
            { y: 1.165 + 0.04 * e, rx: 0.045 * e, rz: 0.024, x: s * 0.078, z: 0.68 },
            { y: 1.14, rx: 0.05, rz: 0.035, x: s * 0.07, z: 0.69 },
          ],
          { seg: 10 },
        ),
        back,
        {},
        E,
      );
      k.add(
        loft(
          [
            { y: 1.165 + 0.12 * e, rx: 0.004, rz: 0.004, x: s * 0.093, z: 0.683 },
            { y: 1.165 + 0.05 * e, rx: 0.026 * e, rz: 0.012, x: s * 0.081, z: 0.694 },
            { y: 1.17, rx: 0.028, rz: 0.012, x: s * 0.074, z: 0.708 },
          ],
          { seg: 8 },
        ),
        mix(c, 0xc88a78, 0.55),
        {},
        Object.assign({ ink: 0 }, E),
      );
    }
    // the eye: dark rims, the glow, a slit
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.031, y * 0.021, z * 0.016]),
      DARK,
      { x: s * 0.069, y: 1.108, z: 0.848, ry: s * 0.75, rz: s * 0.4 },
      Object.assign({ ink: 0 }, h),
    );
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.023, y * 0.0145, z * 0.016]),
      eye,
      { x: s * 0.0705, y: 1.108, z: 0.853, ry: s * 0.75, rz: s * 0.4 },
      { bone: 8, pivot: hp, ink: 0, edge: 0 },
    );
    k.add(
      sculpt(6, 5, (x, y, z) => [x * 0.006, y * 0.012, z * 0.006]),
      DARK,
      { x: s * 0.077, y: 1.108, z: 0.867 },
      Object.assign({ ink: 0 }, h),
    );
    // the brow drawn down over it
    k.add(
      tube(
        [
          [s * 0.035, 1.118, 0.868, 0.013],
          [s * 0.07, 1.138, 0.85, 0.016],
          [s * 0.108, 1.145, 0.805, 0.008],
        ],
        { seg: 6, smooth: 2 },
      ),
      back,
      {},
      Object.assign({ ink: 0 }, h),
    );
  }
  k.add(
    sculpt(9, 7, (x, y, z) => [x * 0.03 * muz, y * 0.022, z * 0.02]),
    DARK,
    { y: 1.05, z: mz(1.13) },
    Object.assign({}, h, { gloss: 0.9 }),
  );
  /* the legs: forelegs straight, hind legs with their hocks */
  for (const s of [-1, 1]) {
    const x = s * 0.125 * heavy,
      f = {
        bone: s < 0 ? 1 : 2,
        pivot: [x, 0.74, 0.3],
        bend: { pivot: [x, 0.27, 0.3], w: (a, y) => 1 - sstep(0.24, 0.33, y) },
        edge: 0,
      },
      b = {
        bone: s < 0 ? 2 : 1,
        pivot: [x, 0.76, -0.55],
        bend: { pivot: [x, 0.33, -0.62], w: (a, y) => 1 - sstep(0.28, 0.38, y) },
        edge: 0,
      },
      T = heavy;
    k.add(
      loft(
        [
          { y: 0.86, rx: 0.03, rz: 0.05, x: x * 0.95, z: 0.27 },
          { y: 0.78, rx: 0.068 * T, rz: 0.115, x: x * 1.05, z: 0.29 },
          { y: 0.62, rx: 0.07 * T, rz: 0.1, x: x * 1.12, z: 0.3 },
          { y: 0.48, rx: 0.052 * T, rz: 0.062, x: x * 1.1, z: 0.28 },
          { y: 0.29, rx: 0.038 * T, rz: 0.043, x, z: 0.3 },
          { y: 0.12, rx: 0.034 * T, rz: 0.037, x, z: 0.305, c: pale },
          { y: 0.07, rx: 0.045 * T, rz: 0.052, x, z: 0.325, c: pale },
          { y: 0.035, rx: 0.053 * T, rz: 0.075, x, z: 0.345, c: pale },
          { y: 0, rx: 0.05 * T, rz: 0.072, x, z: 0.345, c: pale },
        ].map((r) => Object.assign({ c }, r)),
        { seg: 11, bottom: true },
      ),
      0xffffff,
      {},
      Object.assign({ own: true }, f),
    );
    k.add(
      loft(
        [
          { y: 0.88, rx: 0.03, rz: 0.06, x: x * 0.8, z: -0.52 },
          { y: 0.78, rx: 0.075 * T, rz: 0.13, x: x * 1.0, z: -0.53 },
          { y: 0.62, rx: 0.08 * T, rz: 0.125, x: x * 1.1, z: -0.5 },
          { y: 0.48, rx: 0.055 * T, rz: 0.08, x: x * 1.08, z: -0.52 },
          { y: 0.36, rx: 0.036 * T, rz: 0.052, x, z: -0.62 },
          { y: 0.29, rx: 0.033 * T, rz: 0.043, x, z: -0.64 },
          { y: 0.12, rx: 0.033 * T, rz: 0.036, x, z: -0.595, c: pale },
          { y: 0.07, rx: 0.043 * T, rz: 0.052, x, z: -0.57, c: pale },
          { y: 0.035, rx: 0.05 * T, rz: 0.073, x, z: -0.55, c: pale },
          { y: 0, rx: 0.048 * T, rz: 0.07, x, z: -0.55, c: pale },
        ].map((r) => Object.assign({ c }, r)),
        { seg: 11, bottom: true },
      ),
      0xffffff,
      {},
      Object.assign({ own: true }, b),
    );
    if (rich())
      for (const [q, z, O] of [
        [0, 0.415, f],
        [1, -0.482, b],
      ])
        for (let i = -1; i < 2; i++)
          k.add(
            lock(
              [x + i * 0.028, 0.03, z - 0.006],
              [x + i * 0.029, 0.026, z + 0.016],
              [x + i * 0.029, 0.004, z + 0.032],
              0.0095,
              0.8,
            ),
            DARK,
            {},
            Object.assign({}, O, { ink: 0.2, q }),
          );
  }
  // the tail: a brush, or a whip
  k.add(
    v === 1 || v === 2
      ? tube(
          [
            [0, 0.79, -0.72, 0.035],
            [0, 0.74, -0.88, 0.032],
            [0, 0.6, -1.02, 0.028],
            [0, 0.52, -1.18, 0.02],
            [0, 0.55, -1.32, 0.004],
          ],
          { seg: 7, smooth: 2 },
        )
      : tube(
          [
            [0, 0.79, -0.7, 0.045],
            [0, 0.75, -0.86, 0.07],
            [0, 0.6, -1.02, 0.095],
            [0, 0.42, -1.12, 0.078],
            [0, 0.28, -1.16, 0.006],
          ],
          { seg: 9, smooth: 3, color: (t) => (t > 0.74 ? back : c) },
        ),
    v === 1 || v === 2 ? c : 0xffffff,
    {},
    { bone: 6, pivot: [0, 0.79, -0.7], edge: 0, own: !(v === 1 || v === 2) },
  );
}

function brute(k, c, eye, v) {
  const hide = mix(c, 0xa89478, 0.4),
    pale = mix(hide, 0xe8d8b8, 0.38),
    fur = dk(c, 0.72),
    o = { bone: 0, edge: 0 };
  /* legs: short, bowed, with broad three-toed feet */
  for (const s of [-1, 1]) {
    const x = s * 0.33,
      q = {
        bone: s < 0 ? 1 : 2,
        pivot: [x, 1.02, 0],
        bend: { pivot: [s * 0.4, 0.55, 0.06], w: (a, y) => 1 - sstep(0.46, 0.64, y) },
        edge: 0,
      };
    k.add(
      loft(
        [
          { y: 1.18, rx: 0.2, rz: 0.24, x: s * 0.24, z: -0.03 },
          { y: 0.95, rx: 0.25, rz: 0.28, x: s * 0.31, z: 0.0 },
          { y: 0.72, rx: 0.215, rz: 0.24, x: s * 0.38, z: 0.05 },
          { y: 0.55, rx: 0.175, rz: 0.19, x: s * 0.4, z: 0.07 },
          { y: 0.36, rx: 0.17, rz: 0.185, x: s * 0.4, z: 0.0 },
          { y: 0.17, rx: 0.145, rz: 0.165, x: s * 0.4, z: 0.0 },
          { y: 0.1, rx: 0.175, rz: 0.24, x: s * 0.41, z: 0.07 },
          { y: 0, rx: 0.19, rz: 0.27, x: s * 0.41, z: 0.09 },
        ],
        { seg: 14, bottom: true },
      ),
      hide,
      {},
      q,
    );
    for (let i = -1; i < 2; i++) {
      const tx = s * 0.41 + i * 0.115;
      k.add(
        sculpt(9, 6, (a, b, d) => [a * 0.068, b * 0.062, d * 0.1]),
        hide,
        { x: tx, y: 0.055, z: 0.35 - Math.abs(i) * 0.04 },
        q,
      );
      k.add(
        lock(
          [tx, 0.06, 0.41 - Math.abs(i) * 0.04],
          [tx, 0.055, 0.47 - Math.abs(i) * 0.04],
          [tx, 0.015, 0.52 - Math.abs(i) * 0.04],
          0.034,
          0.8,
        ),
        0x2e2620,
        {},
        Object.assign({}, q, { ink: 0.4 }),
      );
    }
    if (rich())
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05;
        k.add(
          lock(
            [x + s * 0.07 + Math.sin(a) * 0.15, 0.5, 0.03 + Math.cos(a) * 0.16],
            [x + s * 0.07 + Math.sin(a) * 0.2, 0.36, 0.02 + Math.cos(a) * 0.21],
            [x + s * 0.07 + Math.sin(a) * 0.18, 0.22, 0.0 + Math.cos(a) * 0.19],
            0.075,
            0.45,
          ),
          fur,
          {},
          q,
        );
      }
  }
  /* the trunk: a barrel, hunched */
  k.add(
    loft(
      [
        { y: 2.66, rx: 0.2, rz: 0.16, z: -0.1 },
        { y: 2.6, rx: 0.42, rz: 0.29, z: -0.1 },
        { y: 2.44, rx: 0.68, rz: 0.42, z: -0.06 },
        { y: 2.2, rx: 0.79, rz: 0.49, z: 0.02 },
        { y: 1.92, rx: 0.73, rz: 0.51, z: 0.09 },
        { y: 1.6, rx: 0.61, rz: 0.49, z: 0.12 },
        { y: 1.35, rx: 0.56, rz: 0.47, z: 0.1 },
        { y: 1.12, rx: 0.5, rz: 0.4, z: 0.03 },
        { y: 0.95, rx: 0.36, rz: 0.29, z: 0 },
      ],
      { seg: 22, top: true, bottom: true },
    ),
    hide,
    {},
    o,
  );
  // the chest and belly, paler, in slabs
  for (const s of [-1, 1])
    k.add(
      sculpt(12, 8, (x, y, z) => [x * 0.32, y * 0.21, z * 0.13]),
      pale,
      { x: s * 0.29, y: 2.08, z: 0.47, ry: s * 0.42, rz: s * 0.16 },
      o,
    );
  k.add(
    sculpt(14, 9, (x, y, z) => [x * 0.41, y * 0.37, z * 0.2]),
    pale,
    { y: 1.56, z: 0.43 },
    o,
  );
  k.add(
    sculpt(6, 4, (x, y, z) => [x * 0.03, y * 0.03, z * 0.02]),
    dk(pale, 0.55),
    { y: 1.44, z: 0.625 },
    Object.assign({ ink: 0 }, o),
  );
  // the mantle: rows of long fur over the shoulders and down the back
  const rows = rich() ? 5 : 3,
    per = rich() ? 13 : 8;
  for (let r = 0; r < rows; r++) {
    const t = r / (rows - 1),
      y = 2.62 - t * 1.0;
    for (let i = 0; i < per; i++) {
      const u = (i + (r % 2) * 0.5) / per,
        a = 1.45 + u * (Math.PI * 2 - 2.9), // round the back, from arm to arm
        rx = 0.5 + 0.34 * Math.sin(Math.min(1, t * 1.6 + 0.25) * Math.PI * 0.55),
        rz = 0.34 + 0.18 * Math.sin(Math.min(1, t * 1.6 + 0.25) * Math.PI * 0.55),
        s = Math.sin(a),
        q = Math.cos(a),
        z0 = -0.06 + t * 0.12;
      k.add(
        lock(
          [s * rx * 0.88, y + 0.08, z0 + q * rz * 0.88],
          [s * (rx + 0.1), y - 0.08, z0 + q * (rz + 0.1)],
          [s * (rx + 0.08), y - 0.36, z0 + q * (rz + 0.09)],
          0.15,
          0.4,
        ),
        (i + r) % 3 ? fur : dk(c, 0.92),
        {},
        o,
      );
    }
  }
  // a hide about the hips, on a rope
  k.add(
    loft(
      [
        { y: 1.2, rx: 0.535, rz: 0.44, z: 0.05 },
        { y: 1.1, rx: 0.54, rz: 0.445, z: 0.04 },
      ],
      { seg: 18 },
    ),
    0x8a6a3e,
    {},
    o,
  );
  for (const [f, t, len] of [
    [-0.62, 0.62, 0.62],
    [2.45, 3.83, 0.7],
  ])
    k.add(
      loft(
        [
          { y: 1.17, rx: 0.52, rz: 0.43, z: 0.05 },
          { y: 0.9, rx: 0.5, rz: 0.45, z: 0.05 },
          { y: 1.2 - len, rx: 0.42, rz: 0.46, z: 0.05 },
        ],
        { seg: 10, from: f, to: t, fold: (a, u) => 1 + 0.06 * u * Math.sin(a * 11) },
      ),
      0x6a4a2e,
      {},
      o,
    );
  /* the head, low between the shoulders */
  const hp = [0, 2.34, 0.4],
    h = { bone: 5, pivot: hp, edge: 0 };
  k.add(
    sculpt(18, 13, (x, y, z) => {
      const jaw = sstep(0.1, -0.7, y);
      return [x * (0.215 + 0.055 * jaw), y * 0.255, z * (0.235 + 0.05 * jaw) + 0.03 * jaw];
    }),
    hide,
    { y: 2.46, z: 0.6 },
    h,
  );
  k.add(
    tube(
      [
        [-0.21, 2.5, 0.68, 0.035],
        [-0.11, 2.555, 0.81, 0.058],
        [0, 2.53, 0.84, 0.05],
        [0.11, 2.555, 0.81, 0.058],
        [0.21, 2.5, 0.68, 0.035],
      ],
      { seg: 8, smooth: 3 },
    ),
    dk(hide, 0.9),
    {},
    h,
  ); // the brow
  k.add(
    sculpt(12, 8, (x, y, z) => [x * 0.075 * (1.15 - y * 0.5), y * 0.07, z * 0.075]),
    dk(hide, 0.94),
    { y: 2.44, z: 0.865 },
    h,
  ); // the nose
  for (const s of [-1, 1])
    k.add(
      sculpt(6, 4, (x, y, z) => [x * 0.019, y * 0.013, z * 0.01]),
      DARK,
      { x: s * 0.034, y: 2.405, z: 0.925 },
      Object.assign({ ink: 0 }, h),
    );
  // the jaw, thrust forward, and its tusks
  k.add(
    hull(
      [
        { z: 0.93, y: 2.265, w: 0.13, t: 0.03, b: 0.03 },
        { z: 0.9, y: 2.27, w: 0.19, t: 0.06, b: 0.07 },
        { z: 0.78, y: 2.28, w: 0.235, t: 0.075, b: 0.1 },
        { z: 0.6, y: 2.31, w: 0.24, t: 0.07, b: 0.1 },
      ],
      { seg: 16 },
    ),
    hide,
    {},
    h,
  );
  k.add(
    tube(
      [
        [-0.16, 2.325, 0.86, 0.014],
        [0, 2.335, 0.925, 0.016],
        [0.16, 2.325, 0.86, 0.014],
      ],
      { seg: 6, smooth: 3 },
    ),
    DARK,
    {},
    Object.assign({ ink: 0 }, h),
  );
  for (const s of [-1, 1]) {
    k.add(
      horn(
        [
          [s * 0.115, 2.31, 0.9],
          [s * 0.138, 2.39, 0.94],
          [s * 0.128, 2.48, 0.935],
        ],
        0.036,
      ),
      BONE,
      {},
      h,
    );
    for (const x of [0.03, 0.072])
      k.add(
        lock([s * x, 2.325, 0.92], [s * x, 2.35, 0.928], [s * x, 2.37, 0.925], 0.017, 0.7),
        BONE,
        {},
        Object.assign({}, h, { ink: 0.2 }),
      );
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.05, y * 0.03, z * 0.03]),
      DARK,
      { x: s * 0.1, y: 2.5, z: 0.815, ry: s * 0.3 },
      Object.assign({ ink: 0 }, h),
    );
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.031, y * 0.021, z * 0.026]),
      eye,
      { x: s * 0.1, y: 2.497, z: 0.83, ry: s * 0.3 },
      { bone: 8, pivot: hp, ink: 0, edge: 0 },
    );
    k.add(
      tube(
        [
          [s * 0.2, 2.47, 0.58, 0.05],
          [s * 0.3, 2.52, 0.53, 0.04],
          [s * 0.4, 2.56, 0.47, 0.005],
        ],
        { seg: 7, smooth: 2, flat: 0.45 },
      ),
      hide,
      {},
      Object.assign({}, h, { bend: { pivot: [s * 0.2, 2.47, 0.58], w: () => -1 } }),
    ); // an ear
    if (v === 1)
      k.add(
        horn(
          [
            [s * 0.14, 2.64, 0.6],
            [s * 0.3, 2.74, 0.6],
            [s * 0.42, 2.88, 0.68],
            [s * 0.4, 3.04, 0.78],
          ],
          0.075,
        ),
        0x6a5a48,
        {},
        h,
      );
    if (v === 3)
      k.add(
        horn(
          [
            [s * 0.1, 2.68, 0.6],
            [s * 0.16, 2.86, 0.52],
            [s * 0.2, 2.98, 0.38],
            [s * 0.18, 3.0, 0.22],
          ],
          0.06,
        ),
        0x3a332c,
        {},
        h,
      );
  }
  if (v === 2)
    for (let i = 0; i < 7; i++)
      k.add(
        lock(
          [0, 2.66 - i * 0.02, 0.72 - i * 0.09],
          [0, 2.86 - i * 0.03, 0.66 - i * 0.1],
          [0, 2.96 - i * 0.04, 0.52 - i * 0.12],
          0.065,
          0.45,
        ),
        fur,
        {},
        h,
      ); // a crest
  /* the arms: to the knees, great knotted hands */
  for (const s of [-1, 1]) {
    const P = [s * 0.76, 2.3, 0.02],
      E = [s * 0.98, 1.5, 0.08],
      q = { bone: s < 0 ? 3 : 4, pivot: P, bend: { pivot: E, w: (a, y) => 1 - sstep(1.4, 1.62, y) }, edge: 0 };
    k.add(
      loft(
        [
          { y: 2.5, rx: 0.05, rz: 0.05, x: s * 0.7 },
          { y: 2.45, rx: 0.17, rz: 0.17, x: s * 0.73 },
          { y: 2.28, rx: 0.25, rz: 0.265, x: s * 0.8 },
          { y: 2.02, rx: 0.225, rz: 0.24, x: s * 0.89, z: 0.02 },
          { y: 1.74, rx: 0.18, rz: 0.19, x: s * 0.95, z: 0.05 },
          { y: 1.52, rx: 0.165, rz: 0.175, x: s * 0.98, z: 0.07 },
          { y: 1.3, rx: 0.205, rz: 0.21, x: s * 1.0, z: 0.13 },
          { y: 1.05, rx: 0.17, rz: 0.175, x: s * 1.0, z: 0.2 },
          { y: 0.9, rx: 0.125, rz: 0.14, x: s * 0.99, z: 0.25 },
          { y: 0.8, rx: 0.12, rz: 0.18, x: s * 0.985, z: 0.28 },
          { y: 0.66, rx: 0.115, rz: 0.2, x: s * 0.975, z: 0.3 },
          { y: 0.6, rx: 0.09, rz: 0.17, x: s * 0.965, z: 0.3 },
        ],
        { seg: 13, bottom: true },
      ),
      hide,
      {},
      q,
    );
    for (let i = 0; i < 4; i++) {
      const z = 0.44 - i * 0.092;
      k.add(
        tube(
          [
            [s * 0.98, 0.66, z, 0.05],
            [s * 0.985, 0.54, z + 0.01, 0.049],
            [s * 0.93, 0.46, z + 0.012, 0.043],
            [s * 0.87, 0.47, z + 0.012, 0.036],
          ],
          { seg: 7, smooth: 2 },
        ),
        hide,
        {},
        q,
      );
      k.add(
        lock([s * 0.89, 0.465, z + 0.012], [s * 0.85, 0.46, z + 0.012], [s * 0.815, 0.49, z + 0.012], 0.026, 0.8),
        0x2e2620,
        {},
        Object.assign({}, q, { ink: 0.3 }),
      );
    }
    k.add(
      tube(
        [
          [s * 0.93, 0.78, 0.43, 0.055],
          [s * 0.89, 0.66, 0.51, 0.05],
          [s * 0.86, 0.56, 0.5, 0.036],
        ],
        { seg: 7, smooth: 2 },
      ),
      hide,
      {},
      q,
    );
    if (rich())
      for (let i = 0; i < 9; i++) {
        const u = i < 5 ? 0 : 1,
          a = (i % 5) * 0.75 - 1.5 + (s > 0 ? Math.PI / 2 : -Math.PI / 2),
          y = u ? 1.32 : 2.1,
          r = u ? 0.19 : 0.23,
          x0 = s * (u ? 1.0 : 0.87),
          z0 = u ? 0.13 : 0.02;
        k.add(
          lock(
            [x0 + Math.sin(a) * r * 0.85, y + 0.05, z0 + Math.cos(a) * r * 0.85],
            [x0 + Math.sin(a) * (r + 0.055), y - 0.1, z0 + Math.cos(a) * (r + 0.05)],
            [x0 + Math.sin(a) * (r + 0.03), y - 0.27, z0 + Math.cos(a) * (r + 0.03)],
            0.085,
            0.4,
          ),
          fur,
          {},
          q,
        );
      }
  }
}

function wight(k, c, eye, v) {
  // pale cloth over the dark: the robe is the creature's colour, washed out, so that it reads by day and night
  const robe = mix(c, 0x9aa8b4, 0.42),
    deep = dk(robe, 0.5),
    o = { bone: 0, edge: 0 },
    wave = (n, amp, p) => (a, t) => 1 + amp * t * (Math.sin(a * n + p) * 0.65 + Math.sin(a * n * 0.55 + p * 2) * 0.5),
    rings = [
      { y: 2.2, rx: 0.09, rz: 0.09, z: -0.02 },
      { y: 2.15, rx: 0.22, rz: 0.14, z: -0.02 },
      { y: 2.06, rx: 0.325, rz: 0.18, z: -0.02 },
      { y: 1.88, rx: 0.33, rz: 0.2, z: 0.0 },
      { y: 1.55, rx: 0.245, rz: 0.185, z: 0.01 },
      { y: 1.2, rx: 0.265, rz: 0.22, z: 0.0 },
      { y: 0.8, rx: 0.345, rz: 0.3, z: -0.03 },
      { y: 0.45, rx: 0.41, rz: 0.37, z: -0.07 },
    ];
  k.add(loft(rings, { seg: 26, fold: wave(9, 0.12, 1) }), robe, {}, o);
  k.add(
    loft(
      rings.slice(3).map((r) => Object.assign({}, r, { rx: r.rx - 0.03, rz: r.rz - 0.03 })),
      { seg: 14, bottom: true, fold: wave(9, 0.12, 1) },
    ),
    deep,
    {},
    Object.assign({ ink: 0 }, o),
  );
  // the hem in rags, trailing behind
  const n = rich() ? 17 : 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      s = Math.sin(a),
      q = Math.cos(a),
      l = 0.3 + 0.16 * Math.sin(i * 2.4) + (q < 0 ? 0.14 : 0);
    k.add(
      lock(
        [s * 0.4, 0.52, -0.07 + q * 0.36],
        [s * 0.43, 0.45 - l * 0.55, -0.1 + q * 0.4],
        [s * 0.4, 0.42 - l, -0.16 + q * 0.4 - (q < 0 ? 0.1 : 0)],
        0.095,
        0.3,
      ),
      i % 3 ? robe : dk(robe, 0.8),
      {},
      o,
    );
  }
  // a cord, and a tattered cape on the shoulders
  k.add(
    loft(
      [
        { y: 1.47, rx: 0.262, rz: 0.202, z: 0.005 },
        { y: 1.42, rx: 0.264, rz: 0.204, z: 0.005 },
      ],
      { seg: 18 },
    ),
    0x5a4a34,
    {},
    o,
  );
  for (const x of [0.05, 0.1])
    k.add(
      tube(
        [
          [x, 1.44, 0.2, 0.013],
          [x + 0.01, 1.2, 0.25, 0.012],
          [x + 0.01, 0.98 + x, 0.28, 0.016],
        ],
        { seg: 5 },
      ),
      0x5a4a34,
      {},
      o,
    );
  for (let i = 0; i < (rich() ? 14 : 8); i++) {
    const a = 0.75 + (i / (rich() ? 13 : 7)) * (Math.PI * 2 - 1.5),
      s = Math.sin(a),
      q = Math.cos(a);
    k.add(
      lock(
        [s * 0.2, 2.17, q * 0.12 - 0.02],
        [s * 0.39, 2.0, q * 0.24 - 0.02],
        [s * 0.41, 1.66 + 0.1 * Math.sin(i * 1.9), q * 0.28 - 0.03],
        0.12,
        0.35,
      ),
      i % 2 ? dk(robe, 0.82) : dk(robe, 0.7),
      {},
      o,
    );
  }
  /* the head: a skull in a deep hood */
  const hp = [0, 2.2, 0],
    h = { bone: 5, pivot: hp, edge: 0 },
    Y = 2.42;
  k.add(
    loft(
      [
        { y: Y + 0.235, rx: 0.02, rz: 0.03, z: -0.13 },
        { y: Y + 0.215, rx: 0.075, rz: 0.13, z: -0.05 },
        { y: Y + 0.15, rx: 0.135, rz: 0.185, z: -0.02 },
      ],
      { seg: 22, top: true },
    ),
    robe,
    {},
    h,
  );
  k.add(
    loft(
      [
        { y: Y + 0.15, rx: 0.135, rz: 0.185, z: -0.02 },
        { y: Y + 0.05, rx: 0.158, rz: 0.19, z: -0.025 },
        { y: Y - 0.08, rx: 0.155, rz: 0.18, z: -0.025 },
        { y: Y - 0.2, rx: 0.165, rz: 0.16, z: -0.015 },
        { y: Y - 0.29, rx: 0.2, rz: 0.16, z: -0.01 },
      ],
      { seg: 22, from: 0.66, to: Math.PI * 2 - 0.66 },
    ),
    robe,
    {},
    h,
  );
  // the hood's rolled edge about the face, and the dark within
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = -2.6 + (i / 14) * 5.2;
    pts.push([
      Math.sin(a) * 0.125,
      Y - 0.04 + Math.cos(a) * 0.19,
      0.135 - 0.03 * Math.abs(Math.sin(a)) + 0.03 * Math.cos(a),
      0.019,
    ]);
  }
  k.add(tube(pts, { seg: 6 }), dk(robe, 0.8), {}, h);
  k.add(
    sculpt(12, 9, (x, y, z) => [x * 0.125, y * 0.2, z * 0.12]),
    0x0c0e14,
    { y: Y - 0.02, z: 0.0 },
    Object.assign({ ink: 0 }, h),
  );
  k.add(
    sculpt(16, 12, (x, y, z) => {
      const j = sstep(0.05, -0.8, y);
      return [x * (0.088 - 0.032 * j), y * (y < 0 ? 0.135 : 0.105), z * (0.09 - 0.01 * j)];
    }),
    BONE,
    { y: Y, z: 0.05 },
    Object.assign({ ink: 0.4 }, h),
  );
  for (const s of [-1, 1]) {
    k.add(
      sculpt(10, 7, (x, y, z) => [x * 0.03, y * 0.031, z * 0.02]),
      0x0c0a10,
      { x: s * 0.037, y: Y - 0.004, z: 0.122, ry: s * 0.4, rz: -s * 0.2 },
      Object.assign({ ink: 0 }, h),
    );
    k.add(
      sculpt(8, 6, (x, y, z) => [x * 0.0145, y * 0.0145, z * 0.01]),
      eye,
      { x: s * 0.037, y: Y - 0.005, z: 0.139 },
      { bone: 8, pivot: hp, ink: 0, edge: 0 },
    );
    k.add(
      sculpt(6, 4, (x, y, z) => [x * 0.006, y * 0.012, z * 0.008]),
      0x0c0a10,
      { x: s * 0.007, y: Y - 0.05, z: 0.133, rz: s * 0.25 },
      Object.assign({ ink: 0 }, h),
    );
    k.add(
      tube(
        [
          [s * 0.045, Y - 0.05, 0.112, 0.014],
          [s * 0.074, Y - 0.04, 0.08, 0.014],
          [s * 0.083, Y - 0.02, 0.03, 0.008],
        ],
        { seg: 6, smooth: 2 },
      ),
      BONE,
      {},
      Object.assign({ ink: 0 }, h),
    ); // a cheekbone
  }
  for (let i = -3; i <= 3; i++)
    k.add(
      lock(
        [i * 0.0105, Y - 0.078, 0.128 - Math.abs(i) * 0.004],
        [i * 0.0105, Y - 0.092, 0.129 - Math.abs(i) * 0.004],
        [i * 0.0105, Y - 0.107, 0.123 - Math.abs(i) * 0.004],
        0.0052,
        0.9,
      ),
      i % 2 ? 0x2a2420 : 0xf4ecd6,
      {},
      Object.assign({ ink: 0 }, h),
    );
  if (v === 1 || v === 3)
    // a crown: iron points, or antlers
    for (let i = 0; i < (v === 1 ? 7 : 2); i++) {
      if (v === 1) {
        const a = -1.5 + i * 0.5;
        k.add(
          lock(
            [Math.sin(a) * 0.14, Y + 0.12, Math.cos(a) * 0.17 - 0.02],
            [Math.sin(a) * 0.155, Y + 0.22, Math.cos(a) * 0.185 - 0.02],
            [Math.sin(a) * 0.165, Y + 0.3, Math.cos(a) * 0.2 - 0.02],
            0.026,
            0.5,
          ),
          0xb8963e,
          {},
          Object.assign({ gloss: 0.8 }, h),
        );
      } else {
        const s = i ? 1 : -1;
        k.add(
          horn(
            [
              [s * 0.09, Y + 0.17, 0],
              [s * 0.2, Y + 0.34, -0.05],
              [s * 0.3, Y + 0.44, 0.02],
              [s * 0.3, Y + 0.6, 0.06],
            ],
            0.026,
          ),
          0x8a7a62,
          {},
          h,
        );
        k.add(
          horn(
            [
              [s * 0.2, Y + 0.33, -0.05],
              [s * 0.18, Y + 0.45, 0.02],
              [s * 0.2, Y + 0.54, 0.06],
            ],
            0.018,
          ),
          0x8a7a62,
          {},
          h,
        );
        k.add(
          horn(
            [
              [s * 0.3, Y + 0.44, 0.02],
              [s * 0.4, Y + 0.5, 0.04],
              [s * 0.45, Y + 0.6, 0.05],
            ],
            0.016,
          ),
          0x8a7a62,
          {},
          h,
        );
      }
    }
  /* the arms, reaching: wide torn sleeves, long dry hands */
  for (const s of [-1, 1]) {
    const q = { bone: s < 0 ? 3 : 4, pivot: [s * 0.3, 2.06, 0], edge: 0 };
    k.add(
      tube(
        [
          [s * 0.24, 2.08, -0.01, 0.06],
          [s * 0.34, 1.98, 0.0, 0.1],
          [s * 0.42, 1.72, 0.08, 0.1],
          [s * 0.44, 1.52, 0.24, 0.125],
          [s * 0.43, 1.46, 0.4, 0.155],
        ],
        { seg: 14, smooth: 2, open: true },
      ),
      robe,
      {},
      q,
    );
    k.add(
      sculpt(12, 7, (x, y, z) => [x * 0.145, y * 0.145, z * 0.05]),
      0x101218,
      { x: s * 0.43, y: 1.47, z: 0.38 },
      Object.assign({ ink: 0 }, q),
    );
    for (let i = 0; i < 6; i++) {
      const a = 1.2 + i * 0.75;
      k.add(
        lock(
          [s * 0.43 + Math.sin(a) * 0.13, 1.47 + Math.cos(a) * 0.13, 0.37],
          [s * 0.43 + Math.sin(a) * 0.15, 1.36 + Math.cos(a) * 0.14, 0.41],
          [s * 0.43 + Math.sin(a) * 0.13, 1.18 + Math.cos(a) * 0.13 + 0.05 * (i % 2), 0.4],
          0.06,
          0.4,
        ),
        i % 2 ? robe : dk(robe, 0.8),
        {},
        q,
      );
    }
    k.add(
      tube(
        [
          [s * 0.43, 1.48, 0.3, 0.028],
          [s * 0.425, 1.44, 0.52, 0.023],
          [s * 0.42, 1.425, 0.58, 0.036],
          [s * 0.415, 1.41, 0.65, 0.034],
        ],
        { seg: 8, smooth: 2 },
      ),
      BONE,
      {},
      q,
    );
    for (let i = 0; i < 4; i++) {
      const x = s * 0.415 + (i - 1.5) * 0.024;
      k.add(
        tube(
          [
            [x, 1.41, 0.65, 0.0115],
            [x + (i - 1.5) * 0.008, 1.42, 0.735, 0.0095],
            [x + (i - 1.5) * 0.012, 1.375, 0.8, 0.0085],
            [x + (i - 1.5) * 0.012, 1.3, 0.825, 0.002],
          ],
          { seg: 5, smooth: 2 },
        ),
        BONE,
        {},
        q,
      );
    }
    k.add(
      tube(
        [
          [s * 0.38, 1.42, 0.6, 0.011],
          [s * 0.345, 1.39, 0.66, 0.0095],
          [s * 0.345, 1.33, 0.7, 0.002],
        ],
        { seg: 5, smooth: 2 },
      ),
      BONE,
      {},
      q,
    );
  }
}

function serpent(k, c, eye, v) {
  const back = c,
    pale = mix(c, 0xeadcae, 0.62),
    mark = dk(c, 0.42),
    spot = mix(c, 0xf0d890, 0.5),
    o = { bone: 7, pivot: [0, 0, 0], edge: 0, gloss: 0.18 };
  // its line on the ground, from the tail's tip in curves to where the neck rises
  const path = [
    [1.32, 0.012, -1.5, 0.006],
    [1.22, 0.04, -1.2, 0.045],
    [0.78, 0.075, -1.12, 0.085],
    [0.1, 0.115, -1.3, 0.12],
    [-0.66, 0.145, -1.12, 0.15],
    [-0.98, 0.17, -0.6, 0.172],
    [-0.6, 0.18, -0.16, 0.183],
    [0.12, 0.182, -0.24, 0.186],
    [0.72, 0.18, -0.12, 0.183],
    [0.76, 0.178, 0.34, 0.178],
    [0.24, 0.19, 0.56, 0.166],
    [-0.02, 0.42, 0.66, 0.148],
    [0, 0.72, 0.68, 0.132],
    [0, 0.95, 0.78, 0.115],
    [0, 1.03, 0.92, 0.1],
  ];
  /* The frame of a tube starts from the world's up and is carried along: angle 0 stays the back, so the pattern and the
     pale belly are colours by angle. */
  const seg = 16;
  k.add(
    tube(path, {
      seg,
      smooth: rich() ? 6 : 3,
      color: (t, a) => {
        const d = Math.min(a, Math.PI * 2 - a), // 0 the back, PI the belly
          w = t * 32;
        if (d > 2.05) return pale;
        if (v === 2) return Math.floor(w) % 3 === 0 ? mark : Math.floor(w) % 3 === 1 ? back : spot; // rings
        const f = Math.abs((w % 2) - 1); // 1 at the middle of a mark
        if (v === 1) return f > 0.45 && d < 1.0 ? mark : back;
        return d < f * 1.35 ? mark : d < f * 1.35 + 0.42 ? spot : back; // diamonds with a pale edge
      },
    }),
    0xffffff,
    {},
    Object.assign({ own: true }, o),
  );
  const hp = [0, 1.0, 0.86],
    h = { bone: 5, pivot: hp, edge: 0, gloss: 0.18 },
    wide = v === 0 || v === 3 ? 1.18 : 1;
  if (v === 1)
    // a cobra's hood
    k.add(
      loft(
        [
          { y: 1.06, rx: 0.1, rz: 0.06, z: 0.8 },
          { y: 0.96, rx: 0.25, rz: 0.05, z: 0.75 },
          { y: 0.8, rx: 0.31, rz: 0.045, z: 0.69 },
          { y: 0.6, rx: 0.25, rz: 0.05, z: 0.665 },
          { y: 0.42, rx: 0.13, rz: 0.07, z: 0.65 },
        ].map((r, i) => Object.assign(r, { c: i % 2 ? c : dk(c, 0.8) })),
        { seg: 18, top: true, bottom: true },
      ),
      0xffffff,
      {},
      Object.assign({}, o, { own: true }),
    );
  if (v === 1)
    for (let i = 0; i < 6; i++)
      k.add(
        sculpt(8, 5, (x, y, z) => [x * (0.13 - i * 0.008), y * 0.03, z * 0.02]),
        pale,
        { y: 0.92 - i * 0.075, z: 0.765 - i * 0.012 },
        Object.assign({}, o, { ink: 0 }),
      );
  if (v === 2)
    for (let i = 0; i < 12; i++)
      k.add(
        lock(
          [0, 1.0 - i * 0.055, 0.74 - i * 0.01],
          [0, 1.1 - i * 0.055, 0.67 - i * 0.008],
          [0, 1.13 - i * 0.055, 0.58 - i * 0.004],
          0.04,
          0.35,
        ),
        mark,
        {},
        o,
      ); // a crest of spines
  // the head: a flat wedge, wider than the neck, with its brows over the eyes
  k.add(
    hull(
      [
        { z: 1.33, y: 1.045, w: 0.03, t: 0.022, b: 0.012, n: 2.3 },
        { z: 1.3, y: 1.05, w: 0.07, t: 0.042, b: 0.018, n: 2.4 },
        { z: 1.2, y: 1.06, w: 0.105 * wide, t: 0.06, b: 0.022, n: 2.4 },
        { z: 1.08, y: 1.07, w: 0.142 * wide, t: 0.075, b: 0.026, n: 2.3 },
        { z: 0.96, y: 1.06, w: 0.155 * wide, t: 0.075, b: 0.05 },
        { z: 0.86, y: 1.02, w: 0.115, t: 0.08, b: 0.08 },
        { z: 0.78, y: 0.97, w: 0.09, t: 0.07, b: 0.07 },
      ],
      { seg: 18, split: [0.5, 1.45], color: (a, t) => (a < 0.5 && t > 0.3 ? mark : a > 1.45 ? pale : back) },
    ),
    0xffffff,
    {},
    Object.assign({ own: true }, h),
  );
  // the jaw dropped open: a red mouth, two long fangs, a forked tongue
  k.add(
    hull(
      [
        { z: 1.27, y: 0.95, w: 0.035, t: 0.012, b: 0.014 },
        { z: 1.23, y: 0.952, w: 0.075, t: 0.016, b: 0.024 },
        { z: 1.08, y: 0.98, w: 0.12 * wide, t: 0.02, b: 0.034 },
        { z: 0.94, y: 1.015, w: 0.12 * wide, t: 0.02, b: 0.05 },
      ],
      { seg: 14 },
    ),
    pale,
    {},
    h,
  );
  k.add(
    hull(
      [
        { z: 1.25, y: 0.985, w: 0.055, t: 0.045, b: 0.02 },
        { z: 1.1, y: 1.01, w: 0.1 * wide, t: 0.035, b: 0.018 },
        { z: 0.97, y: 1.03, w: 0.12 * wide, t: 0.01, b: 0.01 },
      ],
      { seg: 10 },
    ),
    0x9a2a30,
    {},
    Object.assign({}, h, { ink: 0, gloss: 0 }),
  );
  for (const s of [-1, 1]) {
    k.add(
      horn(
        [
          [s * 0.05, 1.04, 1.255],
          [s * 0.052, 0.99, 1.27],
          [s * 0.05, 0.945, 1.25],
        ],
        0.014,
      ),
      BONE,
      {},
      Object.assign({}, h, { ink: 0.3 }),
    );
    k.add(
      tube(
        [
          [s * 0.002, 0.975, 1.2, 0.008],
          [s * 0.004, 0.965, 1.36, 0.007],
          [s * 0.01, 0.955, 1.42, 0.006],
          [s * 0.035, 0.965, 1.5, 0.002],
        ],
        { seg: 5, smooth: 2 },
      ),
      0xc02838,
      {},
      Object.assign({}, h, { ink: 0.2 }),
    );
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.019, y * 0.028, z * 0.034]),
      DARK,
      { x: s * 0.108 * wide, y: 1.098, z: 1.13, ry: -s * 0.25 },
      Object.assign({}, h, { ink: 0 }),
    );
    k.add(
      sculpt(9, 6, (x, y, z) => [x * 0.019, y * 0.021, z * 0.026]),
      eye,
      { x: s * 0.113 * wide, y: 1.098, z: 1.133, ry: -s * 0.25 },
      { bone: 8, pivot: hp, ink: 0, edge: 0 },
    );
    k.add(
      sculpt(6, 5, (x, y, z) => [x * 0.006, y * 0.019, z * 0.006]),
      DARK,
      { x: s * 0.13 * wide, y: 1.098, z: 1.14 },
      Object.assign({}, h, { ink: 0 }),
    );
    k.add(
      tube(
        [
          [s * 0.07, 1.115, 1.2, 0.012],
          [s * 0.105 * wide, 1.133, 1.13, 0.02],
          [s * 0.125 * wide, 1.125, 1.03, 0.01],
        ],
        { seg: 6, smooth: 2 },
      ),
      mark,
      {},
      Object.assign({}, h, { ink: 0 }),
    );
    if (v === 3)
      k.add(
        horn(
          [
            [s * 0.09, 1.13, 1.11],
            [s * 0.12, 1.2, 1.08],
            [s * 0.14, 1.27, 1.02],
          ],
          0.026,
        ),
        BONE,
        {},
        h,
      );
  }
}

const MAKE = Object.assign({ hound, brute, wight, serpent }, WILD); // (WILD: wildmodels.js)
// The model of a creature of this form, colour, eyes and cut into kit k.
function creatureInto(k, form, c, eye, v) {
  (MAKE[form] || serpent)(k, c, eye, v || 0);
}
/* A snake's body ripples from the ground up to its neck: how much, and where along the wave, is kept in each point's
   pivot (the actor's shader, bone 7). */
function finish(g) {
  const p = g.attributes.position,
    b = g.attributes.bone,
    w = g.attributes.pivot;
  for (let i = 0; i < p.count; i++)
    if (b.getX(i) === 7) w.setXYZ(i, 0, 0.75 * sstep(0.55, 0.2, p.getY(i)), (1.1 - p.getZ(i)) * 2.2);
  return g;
}
export { creatureInto, finish };
