/* What a cat fears, and cats themselves (commission 9, Super Feline Mode; redrawn in commission 10), facing +z:
   - the dog next door, for a hound: a golden dog, a beagle, a spotted dog or a black and tan one, its ears flopping, its
     tongue out, a red collar with a brass tag;
   - the vacuum cleaner, for a brute: an upright one as tall as a door, its bag swollen, its headlight on you, a ribbed
     hose at each side;
   - the spray bottle, for a wight: it floats, half full, its trigger under your nose, drops hanging about it;
   - the cucumber, for a serpent: a very long one, warty and striped, reared up, with eyes;
   - the dust bunny, for the docile ones; and the town cat, which walks with its person, and a cat curled asleep.
   Same joints as the creatures they stand in for (actors.js): 0 body, 1 and 2 the gait, 3 and 4 the arms, 5 the head,
   6 a tail, 7 a serpent's body, 8 the bright eyes; so they walk, look and lunge as those do. */
import * as THREE from 'three';
import { P, kit, raw } from './kit.js';
import { CATWILD, COAT } from './catwild.js';
import { hull, loft, sculpt, tube } from './shape.js';
import { store } from './stores.js';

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
function vacuum(k, eye, v) {
  const C = [0xc83a3a, 0x3a78b8, 0x4a9a68, 0x8a58a8][v % 4],
    GREY = 0x3a3a42,
    SILVER = 0xb8bcc4,
    o = { bone: 0 },
    s = { bone: 0, edge: 0 },
    hp = [0, 0.4, 0.6];
  // the floor head: a low wide shell with a chrome lip and its brush
  k.add(
    hull(
      [
        { z: 0.86, y: 0.2, w: 0.5, t: 0.04, b: 0.1, n: 4 },
        { z: 0.82, y: 0.2, w: 0.6, t: 0.16, b: 0.14, n: 4 },
        { z: 0.5, y: 0.2, w: 0.63, t: 0.32, b: 0.14, n: 3.6 },
        { z: 0.1, y: 0.2, w: 0.6, t: 0.4, b: 0.14, n: 3.4 },
        { z: -0.3, y: 0.2, w: 0.46, t: 0.3, b: 0.14, n: 3 },
        { z: -0.42, y: 0.2, w: 0.3, t: 0.14, b: 0.1, n: 3 },
      ],
      { seg: 22 },
    ),
    C,
    {},
    s,
  );
  k.add(P.box(1.3, 0.09, 0.16), SILVER, { y: 0.13, z: 0.82 }, put({ gloss: 0.6 }, o));
  for (let i = 0; i < 13; i++) k.add(P.box(0.06, 0.12, 0.05), 0x2a2620, { x: (i / 12 - 0.5) * 1.14, y: 0.05, z: 0.86 }, s);
  for (const [x, b] of [
    [-0.56, 1],
    [0.56, 2],
  ]) {
    const w = { bone: b, pivot: [x, 0.24, -0.26] };
    k.add(raw(P.cyl(0.24, 0.24, 0.13, 16).rotateZ(PI / 2)), 0x26262c, { x, y: 0.24, z: -0.26 }, w);
    k.add(raw(P.cyl(0.12, 0.12, 0.15, 12).rotateZ(PI / 2)), SILVER, { x, y: 0.24, z: -0.26 }, w);
    for (let i = 0; i < 4; i++)
      k.add(raw(P.box(0.02, 0.05, 0.2).rotateX((i * PI) / 4)), GREY, { x: x * 1.13, y: 0.24, z: -0.26 }, w);
  }
  // the body leaning back a little: a motor housing, the swollen cloth bag, the long handle
  k.add(
    loft(
      [
        { y: 1.0, r: 0.3 },
        { y: 0.92, r: 0.38 },
        { y: 0.62, r: 0.42 },
        { y: 0.44, r: 0.4 },
      ],
      { seg: 18, top: true },
    ),
    GREY,
    { z: -0.14 },
    s,
  );
  for (let i = 0; i < 5; i++) k.add(P.box(0.32, 0.024, 0.03), 0x18181c, { y: 0.62 + i * 0.06, z: 0.275 }, s); // its grille
  k.add(
    loft(
      [
        { y: 2.42, r: 0.07, z: -0.22 },
        { y: 2.32, r: 0.17, z: -0.2 },
        { y: 2.0, r: 0.34, z: -0.16 },
        { y: 1.55, r: 0.44, z: -0.12 },
        { y: 1.2, r: 0.42, z: -0.12 },
        { y: 1.02, r: 0.3, z: -0.14 },
        { y: 0.95, r: 0.27, z: -0.14 },
      ].map((r, i) => put(r, { c: i > 4 ? SILVER : C })),
      { seg: 20, top: true, fold: (a, t) => 1 + 0.035 * Math.sin(a * 5 + t * 5) },
    ),
    0xffffff,
    {},
    put({}, own, s),
  );
  k.add(P.box(0.34, 0.24, 0.05), 0xf4ead0, { y: 1.6, z: 0.31, rx: -0.12 }, o); // a maker's plate
  k.add(P.box(0.22, 0.05, 0.03), C, { y: 1.62, z: 0.345, rx: -0.12 }, s);
  k.add(
    tube(
      [
        [0, 0.9, -0.5, 0.05],
        [0, 2.0, -0.6, 0.05],
        [0, 2.75, -0.62, 0.045],
      ],
      { seg: 10 },
    ),
    SILVER,
    {},
    put({ gloss: 0.6 }, s),
  );
  k.add(
    tube(
      [
        [0, 2.7, -0.62, 0.06],
        [0, 2.95, -0.62, 0.065],
        [0, 3.12, -0.52, 0.06],
        [0, 3.1, -0.36, 0.055],
        [0, 2.92, -0.38, 0.05],
        [0, 2.72, -0.58, 0.045],
      ],
      { seg: 10, smooth: 3 },
    ),
    GREY,
    {},
    s,
  );
  // the cord, coiled on its hooks
  for (let i = 0; i < 3; i++)
    k.add(
      raw(new THREE.TorusGeometry(0.2 + i * 0.012, 0.022, 6, 18).scale(0.6, 1.5, 1).rotateY(0)),
      0x1c1c20,
      { y: 1.75, z: -0.68 - i * 0.04 },
      s,
    );
  // the headlight: a wide lamp with two glaring eyes in it
  k.add(oval(0.36, 0.115, 0.06, 18, 8), 0x26262c, { y: 0.42, z: 0.66, rx: -0.55 }, { bone: 5, pivot: hp, edge: 0 });
  for (const e of [-1, 1]) {
    k.add(
      oval(0.135, 0.085, 0.05, 14, 8),
      0xfff6c8,
      { x: e * 0.16, y: 0.435, z: 0.69, rx: -0.4 },
      { bone: 5, pivot: hp, edge: 0, ink: 0 },
    );
    k.add(
      oval(0.085, 0.062, 0.04, 12, 8),
      eye,
      { x: e * 0.15, y: 0.435, z: 0.722, rx: -0.3 },
      { bone: 8, pivot: hp, edge: 0, ink: 0 },
    );
    k.add(oval(0.016, 0.05, 0.02, 8, 6), 0x140e0c, { x: e * 0.145, y: 0.435, z: 0.758 }, { bone: 5, pivot: hp, edge: 0, ink: 0 });
    k.add(P.box(0.26, 0.045, 0.1), dk(C, 0.7), { x: e * 0.17, y: 0.535, z: 0.68, rz: e * 0.32, rx: 0.3 }, { bone: 5, pivot: hp });
    // a ribbed hose for an arm, ending in a nozzle
    const b = { bone: e < 0 ? 3 : 4, pivot: [e * 0.44, 1.75, 0], edge: 0 },
      pts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      pts.push([e * (0.4 + 0.3 * Math.sin(t * 2.4)), 1.78 - t * 1.12, 0.02 + 0.34 * t * t, i % 2 ? 0.105 : 0.082]);
    }
    k.add(tube(pts, { seg: 11, color: (t, a, r) => (r % 2 ? 0x5c5c66 : 0x34343a) }), 0xffffff, {}, put({ own: true }, b));
    k.add(
      loft(
        [
          { y: 0.72, r: 0.1 },
          { y: 0.6, r: 0.1 },
          { y: 0.46, rx: 0.23, rz: 0.1, n: 3 },
          { y: 0.38, rx: 0.25, rz: 0.1, n: 3 },
        ],
        { seg: 16, bottom: true },
      ),
      SILVER,
      { x: e * (0.4 + 0.3 * Math.sin(2.4)), z: 0.36 },
      put({}, b, { gloss: 0.5 }),
    );
  }
}
function sprayBottle(k, eye, v) {
  const C = [0xe8344a, 0x2f9ad0, 0xf08a28, 0x48a858][v % 4],
    o = { bone: 0 },
    s = { bone: 0, edge: 0 },
    hp = [0, 2.35, 0],
    h = { bone: 5, pivot: hp };
  // the bottle: clear above, water below with its bright line
  const WATER = 0x5ab4e4,
    CLEAR = 0xdceef4;
  k.add(
    loft(
      [
        { y: 2.2, r: 0.17, c: CLEAR },
        { y: 2.08, r: 0.18, c: CLEAR },
        { y: 1.95, r: 0.3, c: CLEAR },
        { y: 1.8, r: 0.4, c: CLEAR },
        { y: 1.5, r: 0.43, c: CLEAR },
        { y: 1.495, r: 0.432, c: 0xf4fcff },
        { y: 1.455, r: 0.432, c: 0xf4fcff },
        { y: 1.45, r: 0.43, c: WATER },
        { y: 1.1, r: 0.38, c: WATER }, // (a waist, to hold it by)
        { y: 0.8, r: 0.43, c: WATER },
        { y: 0.62, r: 0.43, c: dk(WATER, 0.86) },
        { y: 0.55, r: 0.38, c: dk(WATER, 0.8) },
      ],
      { seg: 24, bottom: true },
    ),
    0xffffff,
    {},
    { own: true, bone: 0, edge: 0, gloss: 0.5 },
  );
  // a label with a drop on it
  k.add(raw(new THREE.CylinderGeometry(0.436, 0.415, 0.34, 14, 1, true, -0.75, 1.5)), 0xfaf4e4, { y: 1.02 }, s);
  k.add(oval(0.07, 0.08, 0.02, 10, 8), 0x2f7ab0, { y: 0.98, z: 0.42 }, put({}, s, { ink: 0 }));
  k.add(raw(P.cone(0.062, 0.12, 10).scale(1, 1, 0.3)), 0x2f7ab0, { y: 1.08, z: 0.42 }, put({}, s, { ink: 0 }));
  k.add(raw(P.cyl(0.215, 0.215, 0.17, 18)), dk(C, 0.8), { y: 2.24 }, o); // the ribbed collar
  for (let i = 0; i < 18; i++)
    k.add(
      P.box(0.03, 0.15, 0.03),
      C,
      { x: Math.sin((i / 18) * 2 * PI) * 0.215, y: 2.24, z: Math.cos((i / 18) * 2 * PI) * 0.215, ry: (i / 18) * 2 * PI },
      s,
    );
  k.add(
    tube(
      [
        [0.05, 2.2, 0, 0.022],
        [0.05, 1.3, 0.03, 0.022],
        [0.1, 0.62, 0.1, 0.022],
      ],
      { seg: 6 },
    ),
    0xffffff,
    {},
    s,
  );
  // the pump head: a pistol's shape, its nozzle to you
  k.add(
    hull(
      [
        { z: 0.62, y: 2.62, w: 0.09, t: 0.09, b: 0.09, n: 2.6 },
        { z: 0.5, y: 2.62, w: 0.14, t: 0.15, b: 0.12, n: 2.8 },
        { z: 0.2, y: 2.6, w: 0.17, t: 0.2, b: 0.16, n: 3 },
        { z: -0.12, y: 2.55, w: 0.18, t: 0.24, b: 0.22, n: 3 },
        { z: -0.36, y: 2.5, w: 0.13, t: 0.18, b: 0.12, n: 2.6 },
        { z: -0.44, y: 2.48, w: 0.06, t: 0.08, b: 0.05 },
      ],
      { seg: 18 },
    ),
    C,
    {},
    put({ edge: 0, gloss: 0.4 }, h),
  );
  k.add(P.cyl(0.13, 0.15, 0.24, 14), C, { y: 2.38 }, h);
  k.add(raw(P.cyl(0.1, 0.115, 0.13, 12).rotateX(PI / 2)), 0xf8f4ec, { y: 2.62, z: 0.67 }, h);
  k.add(raw(P.cyl(0.03, 0.03, 0.02, 8).rotateX(PI / 2)), 0x1c1816, { y: 2.62, z: 0.745 }, put({}, h, { edge: 0, ink: 0 }));
  for (const e of [-1, 1]) {
    eyeball(k, e * 0.115, 2.76, 0.4, 0.082, eye, hp, -0.5);
    k.add(P.box(0.17, 0.04, 0.09), dk(C, 0.68), { x: e * 0.12, y: 2.86, z: 0.42, rz: e * 0.35, rx: 0.2 }, h);
  }
  k.add(
    tube(
      [
        [0, 2.52, 0.4, 0.05],
        [0, 2.36, 0.42, 0.055],
        [0, 2.18, 0.5, 0.05],
        [0, 2.08, 0.58, 0.04],
      ],
      { seg: 9, smooth: 2 },
    ),
    dk(C, 0.86),
    {},
    { bone: 3, pivot: [0, 2.5, 0.36], edge: 0 },
  );
  // drops hanging about it
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = 0.045 + (i % 3) * 0.02,
      t = { x: Math.sin(a) * (0.62 + (i % 4) * 0.08), y: 0.9 + ((i * 0.37) % 1) * 1.7, z: Math.cos(a) * 0.66 };
    k.add(oval(r, r, r, 9, 7), 0x9ad4f0, t, put({ gloss: 0.8 }, s));
    k.add(raw(P.cone(r * 0.82, r * 2, 9)), 0x9ad4f0, { x: t.x, y: t.y + r * 1.2, z: t.z }, s);
  }
}
function cucumber(k, eye) {
  const SKIN = 0x3f8a3c,
    DEEP = 0x2c6a30,
    PALE = 0x9cc862,
    o = { bone: 7, pivot: [0, 0, 0], edge: 0, gloss: 0.3 },
    path = [
      [0.86, 0.17, -1.5, 0.05],
      [0.8, 0.2, -1.38, 0.15],
      [0.52, 0.24, -1.0, 0.225],
      [-0.04, 0.26, -0.78, 0.25],
      [-0.44, 0.265, -0.38, 0.255],
      [-0.28, 0.27, 0.12, 0.255],
      [-0.02, 0.4, 0.44, 0.245],
      [0, 0.72, 0.62, 0.235],
      [0, 1.02, 0.72, 0.225],
    ];
  k.add(
    tube(path, {
      seg: 20,
      smooth: 5,
      color: (t, a) => (Math.cos(a) < -0.72 ? PALE : Math.sin(a * 5 + 0.6 * Math.sin(t * 9)) > 0.3 ? DEEP : SKIN),
    }),
    0xffffff,
    {},
    put({ own: true }, o),
  );
  // warts along it
  const c = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  for (let i = 0; i < 34; i++) {
    const t = 0.1 + (i / 34) * 0.88,
      p = c.getPoint(t),
      d = c.getTangent(t),
      a = ((i * 0.618) % 1) * 3.6 - 1.8,
      side = new THREE.Vector3(d.z, 0, -d.x).normalize(),
      up = new THREE.Vector3().crossVectors(d, side).normalize(),
      r = 0.235;
    p.addScaledVector(side, Math.sin(a) * r).addScaledVector(up, Math.cos(a) * r);
    k.add(oval(0.03, 0.03, 0.03, 7, 5), PALE, { x: p.x, y: p.y, z: p.z }, put({}, o, { ink: 0 }));
  }
  k.add(
    tube(
      [
        [0.86, 0.17, -1.48, 0.045],
        [0.9, 0.22, -1.62, 0.035],
        [0.86, 0.3, -1.72, 0.045],
      ],
      { seg: 7, smooth: 2 },
    ),
    0x7a8a3a,
    {},
    o,
  ); // the stalk
  // the raised end, looking at you: eyes, a wide mouth, the withered flower for a tuft
  const hp = [0, 1.0, 0.72],
    h = { bone: 5, pivot: hp, edge: 0, gloss: 0.3 };
  k.add(oval(0.24, 0.27, 0.25, 18, 14), SKIN, { y: 1.12, z: 0.76 }, h);
  k.add(oval(0.17, 0.13, 0.06, 14, 9), PALE, { y: 1.0, z: 0.955, rx: 0.4 }, put({}, h, { ink: 0 }));
  k.add(
    tube(
      [
        [-0.13, 1.035, 0.975, 0.006],
        [-0.06, 1.0, 1.02, 0.013],
        [0.06, 1.0, 1.02, 0.013],
        [0.13, 1.035, 0.975, 0.006],
      ],
      { seg: 6, smooth: 3 },
    ),
    0x1c3a1c,
    {},
    put({}, h, { ink: 0, gloss: 0 }),
  );
  for (const e of [-1, 1]) eyeball(k, e * 0.115, 1.27, 0.92, 0.105, eye, hp, -0.4);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 2 * PI;
    k.add(
      oval(0.05, 0.02, 0.1, 8, 5),
      0xf0cc48,
      { x: Math.sin(a) * 0.07, y: 1.41, z: 0.74 + Math.cos(a) * 0.07, ry: a, rx: -0.6 },
      put({}, h, { gloss: 0 }),
    );
  }
}
function dustBunny(k, eye) {
  const FLUFF = 0xa6a6ae,
    o = { bone: 0, edge: 0 },
    hp = [0, 0.55, 0.12],
    h = { bone: 5, pivot: hp, edge: 0 },
    tuft = (r) =>
      sculpt(16, 11, (x, y, z) => {
        const f = 1 + 0.08 * Math.sin(Math.atan2(x, z) * 7 + y * 6) + 0.05 * Math.sin(y * 13);
        return [x * r * f, y * r * 0.9 * f, z * r * f];
      });
  k.add(tuft(0.34), FLUFF, { y: 0.31, z: -0.1 }, o);
  k.add(tuft(0.13), 0xc8c8d0, { y: 0.34, z: -0.47 }, o); // a scut
  k.add(tuft(0.23), dk(FLUFF, 1.07), { y: 0.6, z: 0.2 }, h);
  // wisps standing off it, and what it has gathered: a thread, a button, a crumb
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      y = 0.12 + ((i * 0.37) % 1) * 0.45,
      q = 0.3;
    k.add(
      tube(
        [
          [Math.sin(a) * q, y, Math.cos(a) * q - 0.1, 0.045],
          [Math.sin(a) * (q + 0.1), y + 0.05, Math.cos(a) * (q + 0.1) - 0.1, 0.028],
          [Math.sin(a + 0.3) * (q + 0.17), y + 0.03, Math.cos(a + 0.3) * (q + 0.17) - 0.1, 0.002],
        ],
        { seg: 6, smooth: 2 },
      ),
      i % 3 ? FLUFF : 0xbcbcc4,
      {},
      o,
    );
  }
  k.add(raw(P.cyl(0.05, 0.05, 0.018, 12).rotateZ(PI / 2)), 0xd04a4a, { x: 0.335, y: 0.4, z: -0.12 }, { bone: 0 });
  k.add(
    tube(
      [
        [-0.2, 0.55, -0.3, 0.01],
        [-0.36, 0.4, -0.12, 0.01],
        [-0.3, 0.24, 0.08, 0.01],
        [-0.38, 0.12, 0.1, 0.01],
      ],
      { seg: 5, smooth: 3 },
    ),
    0x3a88c8,
    {},
    o,
  );
  for (const s of [-1, 1]) {
    k.add(
      loft(
        [
          { y: 1.3, rx: 0.012, rz: 0.01, x: s * 0.2, z: 0.1 },
          { y: 1.2, rx: 0.05, rz: 0.028, x: s * 0.185, z: 0.11 },
          { y: 1.0, rx: 0.062, rz: 0.035, x: s * 0.14, z: 0.15 },
          { y: 0.76, rx: 0.045, rz: 0.035, x: s * 0.085, z: 0.18 },
        ],
        { seg: 11 },
      ),
      FLUFF,
      {},
      h,
    );
    k.add(
      oval(0.034, 0.18, 0.012, 9, 8),
      0xe0b0b4,
      { x: s * 0.15, y: 1.05, z: 0.172, rz: -s * 0.22, rx: -0.16 },
      put({}, h, { ink: 0 }),
    );
    eyeball(k, s * 0.095, 0.655, 0.39, 0.052, eye, hp, -0.3);
    k.add(
      oval(0.075, 0.05, 0.13, 10, 7),
      dk(FLUFF, 0.92),
      { x: s * 0.15, y: 0.05, z: 0.14 },
      { bone: s < 0 ? 1 : 2, pivot: [s * 0.15, 0.2, 0.05], edge: 0 },
    );
  }
  k.add(oval(0.026, 0.02, 0.016, 8, 6), 0xe08a94, { y: 0.585, z: 0.43 }, put({}, h, { ink: 0 }));
}
/* ---------- cats ---------- */
const light = (fur) => (fur === 0x26252a ? 0x3a393f : 0xf2ece2);
// a cat's face at (x, y, z) looking along ry: the skull, muzzle, ears, whiskers; shut: asleep
function catFace(k, fur, x, y, z, ry, s, h, shut) {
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
    if (shut) k.add(P.box(0.036 * s, 0.006 * s, 0.006 * s), dk(fur, 0.4), at(e * 0.042, 0.012, 0.088, { rz: -e * 0.25 }), q);
    else {
      k.add(oval(0.021 * s, 0.018 * s, 0.012 * s, 9, 7), 0x8ad04a, at(e * 0.042, 0.018, 0.08), put({}, q, { bone: 8 }));
      k.add(oval(0.005 * s, 0.015 * s, 0.008 * s, 6, 5), 0x101010, at(e * 0.042, 0.018, 0.09), q);
    }
    for (const w of [-1, 1])
      k.add(P.box(0.1 * s, 0.003 * s, 0.003 * s), 0xf4f4f4, at(e * 0.09, -0.028 + w * 0.01, 0.085, { rz: e * w * 0.12 }), q);
  }
  k.add(oval(0.012 * s, 0.009 * s, 0.008 * s, 7, 5), 0xf0909c, at(0, -0.012, 0.106), q);
}
// a town cat (C9.5): about knee high, walking the streets with its person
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
/* A cat curled asleep (for Super Feline Mode's rooms: on beds, tables, chests and rugs; view/things.js), about 0.5 m
   long, its chin on its paws and its tail round it. Kept by fur; a plain kit model, so it merges with the furniture. */
const CURLED = store('sleeping cats', 24);
function curledCat(fur) {
  if (CURLED.has(fur)) return CURLED.get(fur);
  const k = kit(),
    q = { edge: 0 };
  k.add(
    sculpt(18, 12, (x, y, z) => [x * 0.25, 0.1 + y * (y > 0 ? 0.115 : 0.1), z * 0.2]),
    fur,
    {},
    q,
  );
  k.add(oval(0.12, 0.1, 0.12, 12, 9), dk(fur, 0.94), { x: -0.12, y: 0.1, z: 0.07 }, q); // a haunch
  catFace(k, fur, 0.16, 0.12, 0.13, 0.5, 1, {}, true);
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const a = PI + 0.5 - i * 0.36;
    pts.push([Math.cos(a) * 0.25 - 0.01, 0.045, Math.sin(a) * 0.225 + 0.02, i === 8 ? 0.012 : 0.036]);
  }
  k.add(
    tube(pts, { seg: 8, smooth: 2, color: (t) => (t > 0.82 ? light(fur) : dk(fur, 0.9)) }),
    0xffffff,
    {},
    put({ own: true }, q),
  );
  const g = k.build();
  CURLED.set(fur, g);
  return g;
}
// The feline foes, by form. eye: the temper's colour; v: 0 to 3, which of its kind. (For a town cat, eye is its fur.)
function catCreature(k, form, eye, v) {
  if (form === 'hound') dog(k, eye, v || 0);
  else if (form === 'brute') vacuum(k, eye, v || 0);
  else if (form === 'wight') sprayBottle(k, eye, v || 0);
  else if (form === 'housecat') houseCat(k, eye);
  else if (form === 'dustbunny') dustBunny(k, eye);
  else if (form === 'fox') houseCat(k, COAT[v || 0]);
  else if (CATWILD[form]) CATWILD[form](k, eye, v || 0);
  else cucumber(k, eye);
}
export { catCreature, curledCat };
