/* The dogs and cats of a town (yard.js puts them there), facing +z, on the same joints as the wild creatures (actors.js): 0 body, 1 and 2
   the gait, 5 the head, 6 a tail, 8 the bright eyes; so they walk and look as those do.
   - a golden dog, a beagle, a spotted dog or a black and tan one, its ears flopping, its tongue out, a red collar with a brass tag;
   - a cat, about knee high, its tail up like a question mark. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { hull, loft, sculpt, tube } from './shape.js';

const PI = Math.PI,
  dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex(),
  own = { own: true },
  put = Object.assign,
  oval = (a, b, c, s, r) => sculpt(s || 12, r || 9, (x, y, z) => [x * a, y * b, z * c]);

// a big soft eye: the white, the bright colour, a pupil and a spark of light
function eyeball(k, x, y, z, r, eye, hp, out) {
  const h = { bone: 5, pivot: hp, edge: 0, ink: 0 },
    s = Math.sign(x) || 1,
    ox = s * (out || 0);
  k.add(oval(r, r, r * 0.7, 12, 9), 0xfaf6ec, { x, y, z }, put({}, h, { ink: 0.5 }));
  k.add(
    oval(r * 0.66, r * 0.7, r * 0.4, 10, 8),
    eye,
    { x: x + ox * r * 0.2, y, z: z + r * 0.46 },
    { bone: 8, pivot: hp, edge: 0, ink: 0 },
  );
  k.add(oval(r * 0.34, r * 0.42, r * 0.25, 8, 6), 0x16100e, { x: x + ox * r * 0.25, y, z: z + r * 0.7 }, h);
  k.add(
    oval(r * 0.12, r * 0.12, r * 0.1, 6, 5),
    0xffffff,
    { x: x + ox * r * 0.25 + r * 0.14, y: y + r * 0.2, z: z + r * 0.88 },
    h,
  );
}
const COATS = [
  { back: 0xd89a48, side: 0xe2ae62, belly: 0xf2dcb0, ear: 0xb87830 }, // golden
  { back: 0x2c2422, side: 0xc07a3c, belly: 0xf6efe2, ear: 0x9a5628 }, // a beagle
  { back: 0xf4f0e8, side: 0xf4f0e8, belly: 0xfffaf0, ear: 0x26221f, spots: true },
  { back: 0x26221f, side: 0x2e2927, belly: 0xb87838, ear: 0x1c1917 }, // black and tan
];
function dog(k, eye, v) {
  const C = COATS[v % 4],
    o = { bone: 0, edge: 0 },
    hp = [0, 1.05, 0.58],
    h = { bone: 5, pivot: hp, edge: 0 };
  k.add(
    hull(
      [
        { z: 0.56, y: 0.74, w: 0.08, t: 0.09, b: 0.1 },
        { z: 0.46, y: 0.73, w: 0.17, t: 0.17, b: 0.19 },
        { z: 0.24, y: 0.73, w: 0.215, t: 0.19, b: 0.23 },
        { z: -0.05, y: 0.74, w: 0.205, t: 0.175, b: 0.2 },
        { z: -0.34, y: 0.76, w: 0.18, t: 0.165, b: 0.16 },
        { z: -0.55, y: 0.76, w: 0.17, t: 0.16, b: 0.16 },
        { z: -0.7, y: 0.75, w: 0.09, t: 0.1, b: 0.12 },
      ],
      { seg: 18, split: [0.9, 2.0], color: (a) => (a < 0.9 ? C.back : a > 2.0 ? C.belly : C.side) },
    ),
    0xffffff,
    {},
    put({}, own, o),
  );
  k.add(
    tube(
      [
        [0, 0.76, 0.34, 0.17],
        [0, 0.93, 0.5, 0.145],
        [0, 1.08, 0.62, 0.13],
      ],
      { seg: 14, smooth: 2 },
    ),
    v === 1 ? C.belly : C.side,
    {},
    o,
  );
  // the collar and its tag
  k.add(raw(P.cyl(0.165, 0.175, 0.07, 18).rotateX(0.75)), 0xd02838, { y: 0.94, z: 0.505 }, { bone: 0 });
  k.add(raw(P.cyl(0.05, 0.05, 0.016, 14).rotateX(PI / 2 - 0.4)), 0xf0c030, { y: 0.78, z: 0.655 }, { bone: 0, gloss: 0.8 });
  /* the head: a round skull, a stop, a square soft muzzle */
  const face = v === 1 || v === 0 ? C.belly : v === 3 ? C.belly : C.side;
  k.add(oval(0.165, 0.16, 0.17, 16, 12), C.side, { y: 1.2, z: 0.7 }, h);
  if (v === 1) k.add(oval(0.05, 0.12, 0.12, 10, 8), C.belly, { y: 1.235, z: 0.765 }, put({}, h, { ink: 0 })); // a blaze
  k.add(
    hull(
      [
        { z: 1.06, y: 1.13, w: 0.05, t: 0.04, b: 0.03 },
        { z: 1.03, y: 1.13, w: 0.085, t: 0.065, b: 0.05, n: 2.5 },
        { z: 0.94, y: 1.13, w: 0.092, t: 0.07, b: 0.055, n: 2.4 },
        { z: 0.82, y: 1.14, w: 0.1, t: 0.085, b: 0.06 },
        { z: 0.72, y: 1.15, w: 0.1, t: 0.07, b: 0.06 },
      ],
      { seg: 14 },
    ),
    face,
    {},
    h,
  );
  k.add(oval(0.042, 0.032, 0.03, 10, 8), 0x1a1614, { y: 1.18, z: 1.06 }, put({}, h, { gloss: 0.9 }));
  // the jaw hanging, and the tongue lolling out over it
  k.add(
    hull(
      [
        { z: 0.99, y: 1.035, w: 0.045, t: 0.012, b: 0.02 },
        { z: 0.92, y: 1.045, w: 0.07, t: 0.016, b: 0.032 },
        { z: 0.76, y: 1.09, w: 0.085, t: 0.02, b: 0.04 },
      ],
      { seg: 12 },
    ),
    dk(face, 0.92),
    {},
    h,
  );
  k.add(oval(0.06, 0.03, 0.1, 10, 6), 0x5a1a20, { y: 1.07, z: 0.89 }, put({}, h, { ink: 0 }));
  k.add(
    tube(
      [
        [0.015, 1.07, 0.86, 0.036],
        [0.02, 1.068, 0.98, 0.042],
        [0.024, 1.02, 1.05, 0.044],
        [0.026, 0.94, 1.055, 0.036],
        [0.026, 0.91, 1.05, 0.01],
      ],
      { seg: 8, smooth: 2, flat: 1 },
    ),
    0xe8707c,
    {},
    put({}, h, { ink: 0.5 }),
  );
  for (const s of [-1, 1]) {
    eyeball(k, s * 0.075, 1.245, 0.83, 0.036, eye, hp, -0.6);
    k.add(oval(0.034, 0.012, 0.014, 8, 5), C.back, { x: s * 0.078, y: 1.305, z: 0.832, rz: s * 0.25 }, put({}, h, { ink: 0 }));
    // the ears: broad flaps from the top of the skull
    k.add(
      loft(
        [
          { y: 1.32, rx: 0.02, rz: 0.05, x: s * 0.12, z: 0.69 },
          { y: 1.29, rx: 0.032, rz: 0.075, x: s * 0.165, z: 0.7 },
          { y: 1.18, rx: 0.026, rz: 0.09, x: s * 0.196, z: 0.72 },
          { y: 1.05, rx: 0.022, rz: 0.08, x: s * 0.196, z: 0.74 },
          { y: 0.98, rx: 0.01, rz: 0.03, x: s * 0.19, z: 0.75 },
        ],
        { seg: 12, top: true, bottom: true },
      ),
      C.ear,
      {},
      h,
    );
    for (const [z, b, back] of [
      [0.33, s < 0 ? 1 : 2, false],
      [-0.52, s < 0 ? 2 : 1, true],
    ]) {
      const x = s * 0.125,
        foot = v === 2 ? C.side : C.belly;
      k.add(
        loft(
          [
            { y: 0.86, rx: 0.05, rz: 0.08, x: x * 0.95, z },
            { y: 0.7, rx: 0.08, rz: back ? 0.14 : 0.11, x: x * 1.1, z },
            { y: 0.5, rx: 0.062, rz: back ? 0.09 : 0.07, x: x * 1.1, z: z - (back ? 0.03 : 0) },
            { y: 0.32, rx: 0.048, rz: 0.053, x, z: z - (back ? 0.1 : 0) },
            { y: 0.13, rx: 0.046, rz: 0.05, x, z: z - (back ? 0.05 : 0), c: foot },
            { y: 0.07, rx: 0.062, rz: 0.078, x, z: z + 0.025, c: foot },
            { y: 0.03, rx: 0.068, rz: 0.1, x, z: z + 0.045, c: foot },
            { y: 0, rx: 0.064, rz: 0.095, x, z: z + 0.045, c: foot },
          ].map((r) => put({ c: C.side }, r)),
          { seg: 12, bottom: true },
        ),
        0xffffff,
        {},
        { own: true, bone: b, pivot: [x, 0.74, z], edge: 0 },
      );
    }
  }
  if (C.spots)
    for (let i = 0; i < 22; i++) {
      const a = 0.35 + ((i * 0.618) % 1) * 1.5,
        s = i % 2 ? 1 : -1,
        z = 0.44 - (i / 21) * 0.95,
        r = 0.035 + ((i * 0.37) % 1) * 0.03;
      k.add(
        oval(r, 0.02, r * 1.2, 8, 5),
        0x26221f,
        { x: s * Math.sin(a) * 0.195, y: 0.74 + Math.cos(a) * 0.168, z, rz: -s * a },
        put({}, o, { ink: 0 }),
      );
    }
  // the tail, held high and wagging
  k.add(
    tube(
      [
        [0, 0.83, -0.64, 0.045],
        [0, 0.93, -0.8, 0.05],
        [0, 1.08, -0.9, 0.05],
        [0, 1.25, -0.9, 0.036],
        [0, 1.33, -0.84, 0.006],
      ],
      { seg: 9, smooth: 2, color: (t) => (t > 0.72 ? C.belly : C.back) },
    ),
    0xffffff,
    {},
    { own: true, bone: 6, pivot: [0, 0.85, -0.64], edge: 0 },
  );
}

const light = (fur) => (fur === 0x26252a ? 0x3a393f : 0xf2ece2);
// a cat's face at (x, y, z) looking along ry: the skull, muzzle, ears, whiskers
function catFace(k, fur, x, y, z, ry, s, h) {
  const c = Math.cos(ry),
    n = Math.sin(ry),
    at = (a, b, d, more) => put({ x: x + (a * c + d * n) * s, y: y + b * s, z: z + (-a * n + d * c) * s, ry }, more),
    q = put({}, h, { edge: 0, ink: 0 });
  k.add(oval(0.1 * s, 0.088 * s, 0.092 * s, 14, 10), fur, at(0, 0, 0), put({}, h, { edge: 0 }));
  for (const e of [-1, 1]) {
    k.add(oval(0.036 * s, 0.03 * s, 0.032 * s, 9, 7), light(fur), at(e * 0.022, -0.03, 0.082), q);
    k.add(
      raw(
        P.cone(0.042 * s, 0.095 * s, 4)
          .scale(1, 1, 0.55)
          .rotateZ(-e * 0.28),
      ),
      fur,
      at(e * 0.062, 0.1, 0),
      put({}, h, { edge: 0 }),
    );
    k.add(
      raw(
        P.cone(0.025 * s, 0.062 * s, 4)
          .scale(1, 1, 0.4)
          .rotateZ(-e * 0.28),
      ),
      0xf0a0b0,
      at(e * 0.061, 0.094, 0.016),
      q,
    );
    k.add(oval(0.021 * s, 0.018 * s, 0.012 * s, 9, 7), 0x8ad04a, at(e * 0.042, 0.018, 0.08), put({}, q, { bone: 8 }));
    k.add(oval(0.005 * s, 0.015 * s, 0.008 * s, 6, 5), 0x101010, at(e * 0.042, 0.018, 0.09), q);
    for (const w of [-1, 1])
      k.add(P.box(0.1 * s, 0.003 * s, 0.003 * s), 0xf4f4f4, at(e * 0.09, -0.028 + w * 0.01, 0.085, { rz: e * w * 0.12 }), q);
  }
  k.add(oval(0.012 * s, 0.009 * s, 0.008 * s, 7, 5), 0xf0909c, at(0, -0.012, 0.106), q);
}
function houseCat(k, fur) {
  const o = { bone: 0, edge: 0 },
    hp = [0, 0.32, 0.22];
  k.add(
    hull(
      [
        { z: 0.27, y: 0.31, w: 0.05, t: 0.06, b: 0.06 },
        { z: 0.2, y: 0.29, w: 0.075, t: 0.075, b: 0.08 },
        { z: 0.05, y: 0.28, w: 0.08, t: 0.075, b: 0.085 },
        { z: -0.12, y: 0.285, w: 0.085, t: 0.08, b: 0.075 },
        { z: -0.24, y: 0.29, w: 0.078, t: 0.08, b: 0.07 },
        { z: -0.31, y: 0.29, w: 0.035, t: 0.05, b: 0.05 },
      ],
      { seg: 14, split: [0.8, 2.2], color: (a, t, r) => (a > 2.2 ? light(fur) : a < 0.8 || r % 2 ? dk(fur, 0.88) : fur) },
    ),
    0xffffff,
    {},
    put({ own: true }, o),
  );
  catFace(k, fur, 0, 0.42, 0.3, 0, 1, { bone: 5, pivot: hp });
  for (const [x, z, b] of [
    [-0.05, 0.17, 1],
    [0.05, 0.17, 2],
    [-0.052, -0.21, 2],
    [0.052, -0.21, 1],
  ])
    k.add(
      loft(
        [
          { y: 0.3, rx: 0.02, rz: 0.035 },
          { y: 0.24, rx: 0.036, rz: z < 0 ? 0.06 : 0.042 },
          { y: 0.13, rx: 0.022, rz: 0.026 },
          { y: 0.05, rx: 0.02, rz: 0.022, c: light(fur) },
          { y: 0.02, rx: 0.026, rz: 0.038, z: 0.012, c: light(fur) },
          { y: 0, rx: 0.024, rz: 0.036, z: 0.012, c: light(fur) },
        ].map((r) => put({ c: fur }, r)),
        { seg: 9, bottom: true },
      ),
      0xffffff,
      { x, z },
      { own: true, bone: b, pivot: [x, 0.26, z], edge: 0 },
    );
  // the tail, up like a question mark
  k.add(
    tube(
      [
        [0, 0.32, -0.28, 0.022],
        [0, 0.42, -0.37, 0.023],
        [0, 0.56, -0.38, 0.022],
        [0, 0.66, -0.33, 0.02],
        [0, 0.66, -0.26, 0.006],
      ],
      { seg: 8, smooth: 3, color: (t) => (t > 0.8 ? light(fur) : fur) },
    ),
    0xffffff,
    {},
    { own: true, bone: 6, pivot: [0, 0.32, -0.28], edge: 0 },
  );
}
// eye: a dog's eyes, or a cat's fur; v: 0 to 3, which dog
const HOUSE = { hound: dog, housecat: houseCat };
export { HOUSE };
