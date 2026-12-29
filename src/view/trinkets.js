/* Small things (commissions 7 and 10): cups, loaves, books, tools, bones... what can be picked up. Models as in
   furniture.js: (T, colour, thing), in metres, standing on y = 0, facing +z. Each is drawn for what tells it from its
   neighbours at arm's length: the handle of a jug, the crust of a loaf, the teeth of a skull. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { DARKWOOD, GOLD, IRON, both, candle, dk, jar, mix, ring, seg } from './furniture.js';

const flat = { ink: 0, edge: 0 };
// round about the y axis: [y, radius] from the top down
const lathe = (pts, o) =>
  loft(
    pts.map(([y, r]) => ({ y, r })),
    Object.assign({ seg: 11 }, o),
  );
const HANDLE = 0xb88848;
// a tool's handle lying along x from a to b
const haft = (T, a, b, y, r, c) =>
  T.w(raw(P.cyl(r, r * 1.15, b - a, 7)).rotateZ(Math.PI / 2), c || HANDLE, { x: (a + b) / 2, y });
const handle = (r, t) => raw(ring(r, t, Math.PI * 1.15)).rotateZ(-Math.PI * 0.575);

const TRINKETS = {
  cup(T, c, t) {
    T.m(
      lathe(
        [
          [0.11, 0.048],
          [0.105, 0.042],
          [0.02, 0.036],
          [0, 0.04],
        ],
        { bottom: true },
      ),
      c,
      {},
      { edge: 0, gloss: t.g ? 0.7 : 0.1 },
    );
    T.p(P.cyl(0.042, 0.042, 0.004, seg(10)), 0x7a2c30, { y: 0.092 }, flat);
    T.m(handle(0.028, 0.008), c, { x: 0.046, y: 0.058 }, { gloss: t.g ? 0.7 : 0.1 });
    if (t.g) T.m(P.cyl(0.0475, 0.047, 0.012, seg(11), 1, true), dk(c, 1.2), { y: 0.085 }, flat);
  },
  plate(T, c, t) {
    T.m(
      lathe(
        [
          [0.024, 0.13],
          [0.012, 0.095],
          [0.004, 0.08],
          [0, 0.07],
        ],
        { top: false, bottom: true, seg: 14 },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.p(P.cyl(0.093, 0.09, 0.004, seg(14)), dk(c, 0.72), { y: 0.012 }, flat);
    T.p(P.cyl(0.082, 0.082, 0.004, seg(14)), dk(c, 0.92), { y: 0.0145 }, flat);
    // what is left of a meal: a crust, a rind of cheese
    T.p(raw(P.ball(0.034, 8, 6).scale(1.2, 0.7, 0.8)), 0xb87a3c, { x: 0.025, y: 0.03, z: 0.01, ry: 0.5 }, { ink: 0.4 });
    T.p(raw(P.cyl(0.036, 0.036, 0.02, 3)), 0xf0c850, { x: -0.035, y: 0.026, z: -0.02, ry: 1 }, { ink: 0.4 });
    if (t.g)
      T.p(
        raw(ring(0.107, 0.006))
          .rotateX(Math.PI / 2)
          .scale(1, 0.3, 1),
        t.g === 2 ? GOLD : 0x4a78a8,
        { y: 0.02 },
        flat,
      );
  },
  bowl(T, c, t) {
    T.m(
      lathe(
        [
          [0.085, 0.115],
          [0.08, 0.105],
          [0.05, 0.09],
          [0.018, 0.055],
          [0.012, 0.04],
          [0, 0.045],
        ],
        { bottom: true },
      ),
      c,
      {},
      { edge: 0, gloss: t.g ? 0.5 : 0.1 },
    );
    T.p(P.cyl(0.1, 0.1, 0.004, seg(12)), 0x8e4e20, { y: 0.07 }, flat); // stew
    for (const [x, z, q] of [
      [0.03, 0.02, 0xd8582c],
      [-0.04, 0.01, 0xe8c868],
      [0.0, -0.045, 0x6a9a48],
    ])
      T.p(P.box(0.022, 0.012, 0.022), q, { x, y: 0.075, z, ry: x * 40 }, flat);
    if (t.g) T.p(P.cyl(0.1165, 0.111, 0.014, seg(12), 1, true), 0xf2e2b8, { y: 0.077 }, flat);
  },
  jug(T, c) {
    T.p(
      lathe(
        [
          [0.28, 0.062],
          [0.265, 0.052],
          [0.22, 0.05],
          [0.17, 0.082],
          [0.11, 0.1],
          [0.04, 0.078],
          [0, 0.062],
        ],
        {},
      ),
      c,
      {},
      { edge: 0, gloss: 0.4 },
    );
    T.p(P.cyl(0.044, 0.044, 0.004, seg(10)), 0x5a9ac0, { y: 0.25 }, flat);
    T.p(raw(P.cone(0.03, 0.05, 6)).rotateZ(-2.1), c, { x: 0.066, y: 0.272 }, { ink: 0 });
    T.p(raw(ring(0.07, 0.012, Math.PI * 1.1)).rotateZ(Math.PI * 0.45), c, { x: -0.062, y: 0.185 });
    T.p(P.cyl(0.0985, 0.1005, 0.014, seg(11), 1, true), 0xf2dfb4, { y: 0.125 }, flat);
  },
  pot(T, c) {
    // a cooking pot on three feet, with ears and a wooden lid
    T.m(
      lathe(
        [
          [0.26, 0.15],
          [0.245, 0.135],
          [0.2, 0.16],
          [0.13, 0.18],
          [0.07, 0.15],
          [0.045, 0.1],
        ],
        { bottom: true, seg: 13 },
      ),
      dk(c, 1.2),
      {},
      { edge: 0, gloss: 0.4 },
    );
    for (let i = 0; i < 3; i++)
      T.m(P.cyl(0.018, 0.012, 0.08, 6), dk(c, 0.9), { x: Math.sin(i * 2.094) * 0.11, y: 0.04, z: Math.cos(i * 2.094) * 0.11 });
    T.w(P.cyl(0.142, 0.142, 0.02, seg(13)), 0xb08048, { y: 0.268 });
    T.w(P.ball(0.026, 8, 5), 0x8a5a30, { y: 0.295 });
    both((s) => T.m(raw(ring(0.035, 0.009)).rotateY(0), dk(c, 0.9), { x: s * 0.175, y: 0.21 }));
  },
  pan(T, c) {
    T.m(
      lathe(
        [
          [0.045, 0.15],
          [0.04, 0.135],
          [0.012, 0.115],
          [0, 0.11],
        ],
        { bottom: true, seg: 14 },
      ),
      dk(c, 1.1),
      {},
      { edge: 0, gloss: 0.4 },
    );
    T.p(P.cyl(0.118, 0.115, 0.004, seg(14)), dk(c, 0.6), { y: 0.016 }, flat);
    T.p(P.cyl(0.05, 0.055, 0.006, 9), 0xfaf6ea, { x: -0.02, y: 0.02, z: 0.02 }, flat); // an egg
    T.p(
      sculpt(8, 5, (a, b, e) => [a * 0.02, Math.max(0, b) * 0.014, e * 0.02]),
      0xf4b430,
      { x: -0.02, y: 0.023, z: 0.02 },
      flat,
    );
    T.w(P.box(0.24, 0.018, 0.032), 0x8a5a30, { x: 0.26, y: 0.045, rz: 0.08 });
  },
  kettle(T, c) {
    T.m(
      lathe(
        [
          [0.2, 0.06],
          [0.185, 0.085],
          [0.12, 0.13],
          [0.05, 0.125],
          [0.01, 0.1],
          [0, 0.1],
        ],
        { bottom: true, seg: 13 },
      ),
      c,
      {},
      { edge: 0, gloss: 0.7 },
    );
    T.m(
      lathe(
        [
          [0.235, 0.012],
          [0.222, 0.02],
          [0.212, 0.012],
          [0.206, 0.06],
        ],
        { top: true },
      ),
      dk(c, 0.85),
      {},
      { edge: 0 },
    );
    T.m(
      tube(
        [
          [0.1, 0.08, 0, 0.03],
          [0.16, 0.12, 0, 0.022],
          [0.2, 0.19, 0, 0.015],
        ],
        { seg: 8, smooth: 2 },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.m(raw(ring(0.105, 0.009, Math.PI)), DARKWOOD, { y: 0.17 }, { ink: 1 });
  },
  spoon(T, c) {
    T.m(
      sculpt(9, 5, (a, b, e) => [a * 0.034, 0.012 + b * 0.007, e * 0.022]),
      c,
      { x: 0.1 },
      { edge: 0 },
    );
    T.p(
      sculpt(8, 4, (a, b, e) => [a * 0.024, 0.017 + b * 0.004, e * 0.014]),
      dk(c, 0.7),
      { x: 0.1 },
      flat,
    );
    T.m(
      tube(
        [
          [0.07, 0.012, 0, 0.006],
          [-0.02, 0.016, 0, 0.005],
          [-0.09, 0.012, 0, 0.008],
        ],
        { seg: 6 },
      ),
      c,
      {},
      { edge: 0 },
    );
  },
  knife(T, c) {
    T.m(
      grid(2, 5, false, (r, q) => [
        0.0 + q * 0.036,
        0.012,
        r ? 0.016 - (q === 5 ? 0.016 : 0) : -0.016 + Math.pow(q / 5, 3) * 0.016,
      ]),
      0xdfe3ea,
      {},
      {},
    );
    T.m(P.box(0.17, 0.006, 0.006), 0xaab0ba, { x: 0.085, y: 0.011, z: 0.012 }, flat);
    T.w(P.box(0.11, 0.02, 0.028), 0x7a4426, { x: -0.055, y: 0.012 });
    for (const x of [-0.03, -0.08]) T.m(P.cyl(0.005, 0.005, 0.024, 6), GOLD, { x, y: 0.012 }, flat);
  },
  bottle(T, c) {
    T.m(
      lathe(
        [
          [0.27, 0.018],
          [0.255, 0.018],
          [0.25, 0.014],
          [0.19, 0.018],
          [0.16, 0.044],
          [0.02, 0.046],
          [0, 0.04],
        ],
        { seg: 11 },
      ),
      c,
      {},
      { edge: 0, gloss: 1 },
    );
    T.p(P.cyl(0.012, 0.011, 0.03, 7), 0xc89a5e, { y: 0.28 });
    T.p(P.cyl(0.047, 0.047, 0.055, seg(11), 1, true, 0, Math.PI), 0xf2e6c8, { y: 0.09, ry: -Math.PI / 2 }, flat);
    T.p(P.box(0.03, 0.02, 0.004), 0xa83a36, { y: 0.09, z: 0.048 }, flat);
  },
  bread(T, c) {
    // a loaf with three cuts across its crust
    T.p(
      sculpt(12, 8, (a, b, e) => [a * 0.15, 0.052 + (b > 0 ? b * 0.065 : b * 0.05), e * 0.09]),
      c,
      {},
      { edge: 0 },
    );
    for (const x of [-0.07, 0, 0.07])
      T.p(
        sculpt(7, 4, (a, b, e) => [a * 0.012 + e * 0.02, b * 0.006, e * 0.055]),
        0xf6e2ac,
        { x, y: 0.114 - Math.abs(x) * 0.14, rz: -x * 3 },
        flat,
      );
  },
  cheese(T, c) {
    // a wheel with a wedge cut out, its rind red
    T.p(P.cyl(0.12, 0.12, 0.08, seg(16), 1, false, 0, Math.PI * 1.65), c, { y: 0.04 });
    T.p(P.cyl(0.122, 0.122, 0.078, seg(16), 1, true, 0, Math.PI * 1.65), 0xc85a34, { y: 0.04 }, { ink: 0 });
    for (const a of [0, Math.PI * 1.65])
      T.p(
        raw(new THREE.PlaneGeometry(0.12, 0.08))
          .translate(0.06, 0, 0)
          .rotateY(a - Math.PI / 2),
        0xf8e498,
        { y: 0.04 },
        flat,
      ),
        T.p(
          raw(new THREE.PlaneGeometry(0.12, 0.08))
            .rotateY(Math.PI)
            .translate(0.06, 0, 0)
            .rotateY(a - Math.PI / 2),
          0xf8e498,
          { y: 0.04 },
          flat,
        );
    for (const [x, z] of [
      [0.04, 0.05],
      [0.06, -0.03],
      [-0.02, -0.06],
    ])
      T.p(P.cyl(0.012, 0.012, 0.003, 7), dk(c, 0.8), { x, y: 0.081, z }, flat);
  },
  apple(T, c) {
    T.p(
      sculpt(11, 8, (a, b, e) => {
        const r = Math.hypot(a, e);
        return [a * 0.045, 0.043 + b * 0.042 - (b > 0 ? 0.016 * Math.max(0, 1 - r * 2.2) : 0), e * 0.045];
      }),
      c,
      {},
      { edge: 0, gloss: 0.7 },
    );
    T.p(
      tube(
        [
          [0, 0.066, 0, 0.004],
          [0.006, 0.1, 0, 0.004],
        ],
        { seg: 5 },
      ),
      0x5a3a20,
      {},
      { ink: 0 },
    );
    T.p(
      sculpt(6, 4, (a, b, e) => [a * 0.024, b * 0.003, e * 0.012]),
      0x6aa040,
      { x: 0.028, y: 0.094, rz: 0.3 },
      { edge: 0 },
    );
  },
  fish(T, c) {
    T.m(
      sculpt(12, 8, (a, b, e) => [a * 0.17, 0.034 + b * 0.034, e * 0.055 * (1 - Math.max(0, -a) * 0.5)]),
      mix(c, 0x8aa0b0, 0.4),
      {},
      { edge: 0, gloss: 0.6 },
    );
    T.p(
      sculpt(10, 5, (a, b, e) => [a * 0.14, 0.03 + b * 0.034, 0.012 + e * 0.048]),
      mix(c, 0xf0e8d8, 0.5),
      {},
      flat,
    );
    T.p(
      grid(3, 2, false, (r, q) => [-0.15 - q * 0.05, 0.034, (r - 1) * (0.012 + q * 0.03) + (q === 2 && r === 1 ? 0 : 0)]),
      c,
      {},
      {},
    );
    T.p(
      grid(3, 2, false, (r, q) => [-0.15 - q * 0.05, 0.033, (1 - r) * (0.012 + q * 0.03)]),
      c,
      {},
      flat,
    );
    T.p(P.cyl(0.011, 0.011, 0.006, 8), 0xf4ecd0, { x: 0.12, y: 0.062, z: 0.004, rz: -0.5 }, flat);
    T.p(P.cyl(0.006, 0.006, 0.008, 7), 0x1a1a22, { x: 0.12, y: 0.063, z: 0.004, rz: -0.5 }, flat);
    for (const x of [0.07, 0.0, -0.06])
      T.p(P.box(0.006, 0.004, 0.05), dk(c, 0.55), { x, y: 0.066 - Math.abs(x) * 0.09, ry: 0.3 }, flat);
  },
  mushroom(T, c) {
    for (const [x, z, s] of [
      [0, 0, 1],
      [0.05, 0.03, 0.6],
      [-0.045, 0.035, 0.7],
    ]) {
      T.p(
        lathe(
          [
            [0.075, 0.014],
            [0.03, 0.013],
            [0, 0.02],
          ],
          { seg: 8 },
        ),
        0xf4ecdc,
        { x, z, s },
        { edge: 0 },
      );
      T.p(
        sculpt(11, 6, (a, b, e) => [a * 0.058, 0.07 + Math.max(-0.12, b) * 0.048, e * 0.058]),
        c,
        { x, z, s },
        { edge: 0 },
      );
      if (s === 1)
        for (let i = 0; i < 4; i++)
          T.p(
            P.ball(0.009, 6, 4),
            dk(c, 0.72),
            { x: x + Math.sin(i * 1.6) * 0.033, y: 0.104, z: z + Math.cos(i * 1.6) * 0.033, sy: 0.6 },
            flat,
          );
    }
  },
  herbs(T, c) {
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) * 0.16;
      T.p(
        tube(
          [
            [-0.14, 0.02, s * 0.03, 0.004],
            [-0.04, 0.024, s * 0.03, 0.004],
            [0.09, 0.03, s * 0.28, 0.004],
          ],
          { seg: 4 },
        ),
        dk(c, 0.8),
        {},
        { ink: 0 },
      );
      for (let q = 0; q < 3; q++)
        T.p(
          sculpt(6, 4, (a, b, e) => [a * 0.032, b * 0.006, e * 0.014]),
          dk(c, 0.95 + ((i + q) % 3) * 0.14),
          { x: 0.02 + q * 0.05, y: 0.034 + (i % 2) * 0.012, z: s * (0.12 + q * 0.09), ry: -s * 1.6 + (q % 2 ? 0.7 : -0.7) },
          { edge: 0 },
        );
    }
    T.p(raw(P.cyl(0.024, 0.024, 0.03, 8)).rotateZ(Math.PI / 2), 0xe0c080, { x: -0.06, y: 0.024 });
  },
  basket(T, c) {
    T.c(
      lathe(
        [
          [0.2, 0.19],
          [0.185, 0.19],
          [0.18, 0.175],
          [0, 0.13],
        ],
        { bottom: true, seg: 14 },
      ),
      c,
      {},
      { edge: 0 },
    );
    for (const [y, r] of [
      [0.05, 0.146],
      [0.1, 0.159],
      [0.15, 0.171],
    ])
      T.p(P.cyl(r, r - 0.003, 0.014, seg(14), 1, true), dk(c, 0.7), { y }, flat);
    T.p(P.cyl(0.165, 0.165, 0.004, seg(14)), dk(c, 0.45), { y: 0.165 }, flat);
    T.p(raw(ring(0.17, 0.013, Math.PI)), dk(c, 0.9), { y: 0.18 });
  },
  candle(T, c) {
    T.m(
      lathe(
        [
          [0.022, 0.07],
          [0.014, 0.062],
          [0.01, 0.05],
          [0, 0.055],
        ],
        { top: true, bottom: true, seg: 12 },
      ),
      0xc09a50,
      {},
      { edge: 0 },
    );
    T.m(handle(0.022, 0.005), 0xc09a50, { x: 0.07, y: 0.022 }, { ink: 0 });
    candle(T, 0, 0.015, 0, 0.13, 0.021);
    T.p(
      sculpt(6, 4, (a, b, e) => [a * 0.009, b * 0.022, e * 0.009]),
      c,
      { x: 0.02, y: 0.11, z: 0.006 },
      flat,
    ); // a drip
  },
  lamp(T, c, t) {
    if (t.g === 2) {
      // a branched candelabrum
      T.m(
        lathe(
          [
            [0.34, 0.014],
            [0.25, 0.014],
            [0.23, 0.03],
            [0.21, 0.014],
            [0.07, 0.016],
            [0.03, 0.05],
            [0.01, 0.085],
            [0, 0.085],
          ],
          { top: true, bottom: true },
        ),
        c,
        {},
        { edge: 0 },
      );
      T.m(raw(ring(0.13, 0.01, Math.PI)).rotateZ(Math.PI), c, { y: 0.35 });
      for (const x of [-0.13, 0, 0.13])
        T.m(P.cyl(0.032, 0.018, 0.02, 9), dk(c, 1.15), { x, y: 0.355 }), candle(T, x, 0.36, 0, x ? 0.09 : 0.13, 0.014);
      return;
    }
    // an oil lamp: a flat body with a spout, a flame at its lip, and a ring to hold it by
    T.m(
      sculpt(12, 7, (a, b, e) => [
        a * 0.085 + Math.pow(Math.max(0, a), 4) * 0.06,
        0.036 + b * 0.034,
        e * 0.075 * (1 - Math.max(0, a) * 0.55),
      ]),
      c,
      {},
      { edge: 0, gloss: t.g ? 0.6 : 0.2 },
    );
    T.m(P.cyl(0.022, 0.026, 0.012, 9), dk(c, 0.8), { x: -0.015, y: 0.072 });
    T.m(handle(0.028, 0.008), c, { x: -0.085, y: 0.045, ry: Math.PI });
    T.f(
      sculpt(7, 6, (a, b, e) => [a * 0.014 * (1 - b * 0.6), 0.03 + b * 0.034, e * 0.014 * (1 - b * 0.6)]),
      0xffd060,
      { x: 0.128, y: 0.05 },
    );
  },
  candlestick(T, c) {
    T.m(
      lathe(
        [
          [0.25, 0.034],
          [0.235, 0.018],
          [0.16, 0.014],
          [0.14, 0.026],
          [0.12, 0.014],
          [0.05, 0.018],
          [0.02, 0.05],
          [0, 0.065],
        ],
        { top: true, bottom: true },
      ),
      c,
      {},
      { edge: 0 },
    );
    candle(T, 0, 0.24, 0, 0.14, 0.02);
  },
  broom(T, c) {
    T.w(raw(P.cyl(0.014, 0.014, 1.15, 7)).rotateX(Math.PI / 2), HANDLE, { y: 0.05, z: 0.18 });
    T.c(
      loft(
        [
          { y: 0, rx: 0.03, rz: 0.03 },
          { y: -0.1, rx: 0.07, rz: 0.04 },
          { y: -0.4, rx: 0.15, rz: 0.045 },
        ],
        { seg: 14, bottom: true, fold: (a, t) => 1 + 0.12 * t * Math.sin(a * 9) },
      ),
      c,
      { y: 0.05, z: -0.36, rx: Math.PI / 2 },
      { edge: 0 },
    );
    for (const z of [-0.42, -0.5])
      T.p(
        raw(P.cyl(0.06, 0.06, 0.018, 10, 1, true))
          .rotateX(Math.PI / 2)
          .scale(1 + (z + 0.42) * -4, 0.72, 1),
        0xa83a36,
        { y: 0.05, z },
        flat,
      );
  },
  bucket(T, c) {
    T.w(
      lathe(
        [
          [0.27, 0.15],
          [0, 0.115],
        ],
        { bottom: true, seg: 13 },
      ),
      c,
      {},
      { edge: 0 },
    );
    for (const [y, r] of [
      [0.22, 0.147],
      [0.06, 0.126],
    ])
      T.m(P.cyl(r, r - 0.004, 0.024, seg(13), 1, true), IRON, { y }, { gloss: 0.4 });
    T.p(P.cyl(0.136, 0.136, 0.004, seg(13)), 0x5a9ac0, { y: 0.235 }, flat);
    T.m(raw(ring(0.145, 0.007, Math.PI)).rotateX(0.5), IRON, { y: 0.26 });
  },
  hammer(T, c) {
    haft(T, -0.18, 0.15, 0.03, 0.014);
    T.m(P.box(0.055, 0.055, 0.13), dk(c, 1.2), { x: 0.15, y: 0.03 });
    T.m(P.box(0.062, 0.062, 0.03), dk(c, 1.45), { x: 0.15, y: 0.03, z: 0.07 });
  },
  tongs(T, c) {
    both((s) =>
      T.m(
        tube(
          [
            [-0.26, 0.012, s * 0.045, 0.009],
            [0.06, 0.012, s * 0.008, 0.009],
            [0.1, 0.012, -s * 0.01, 0.01],
            [0.15, 0.012, -s * 0.05, 0.01],
            [0.21, 0.012, -s * 0.008, 0.009],
          ],
          { seg: 6, smooth: 2 },
        ),
        dk(c, 1.2),
        {},
        { edge: 0 },
      ),
    );
    T.m(P.cyl(0.015, 0.015, 0.03, 8), dk(c, 1.6), { x: 0.08, y: 0.015 });
  },
  saw(T, c) {
    T.m(
      grid(2, 14, false, (r, q) => [-0.16 + (q / 14) * 0.44, 0.012, r ? 0.055 + (q % 2) * 0.014 : -0.055 + (q / 14) * 0.06]),
      0xd4d8e0,
      {},
      { edge: 0 },
    );
    T.w(P.box(0.1, 0.026, 0.14), 0x9a5a30, { x: -0.21, y: 0.014, z: 0.005, ry: 0.2 });
    T.p(P.box(0.035, 0.03, 0.07), 0x2a2020, { x: -0.215, y: 0.014, z: 0.005, ry: 0.2 }, flat);
  },
  scythe(T, c) {
    T.w(
      tube(
        [
          [-0.75, 0.03, 0.05, 0.017],
          [-0.2, 0.03, -0.02, 0.017],
          [0.3, 0.03, 0.03, 0.017],
          [0.7, 0.03, -0.03, 0.019],
        ],
        { seg: 7, smooth: 2 },
      ),
      HANDLE,
      {},
      { edge: 0 },
    );
    for (const x of [-0.35, 0.1]) T.w(P.cyl(0.013, 0.013, 0.13, 6), DARKWOOD, { x, y: 0.09 });
    T.m(
      grid(2, 8, false, (r, q) => {
        const t = q / 8,
          a = t * 1.0;
        return [0.7 - Math.sin(a) * 0.35 * t, 0.03, 0.62 * Math.sin(t * 1.4) + (r ? 0 : -0.075 * (1 - t))].map((v, i) =>
          i === 0 && !r ? v + 0.03 * (1 - t) : v,
        );
      }),
      0xd4d8e0,
      {},
      {},
    );
    T.m(
      grid(2, 8, false, (r, q) => {
        const t = q / 8,
          a = t * 1.0;
        return [0.7 - Math.sin(a) * 0.35 * t, 0.029, 0.62 * Math.sin(t * 1.4) + (r ? -0.075 * (1 - t) : 0)];
      }),
      0xb0b6c0,
      {},
      flat,
    );
  },
  pick(T, c) {
    haft(T, -0.42, 0.36, 0.04, 0.02);
    T.m(
      tube(
        [
          [0.27, 0.04, -0.3, 0.006],
          [0.34, 0.04, -0.16, 0.022],
          [0.36, 0.04, 0, 0.034],
          [0.34, 0.04, 0.16, 0.022],
          [0.27, 0.04, 0.3, 0.006],
        ],
        { seg: 6, smooth: 2 },
      ),
      dk(c, 1.25),
      {},
      { edge: 0 },
    );
  },
  shovel(T, c) {
    haft(T, -0.45, 0.42, 0.04, 0.017);
    T.w(raw(P.cyl(0.018, 0.018, 0.14, 7)).rotateX(Math.PI / 2), HANDLE, { x: -0.46, y: 0.04 });
    T.m(
      sculpt(10, 6, (a, b, e) => [
        a * 0.16 + (a < 0 ? 0.03 : 0),
        b * 0.014 + a * a * 0.02,
        Math.sign(e) * Math.pow(Math.abs(e), 0.6) * 0.12,
      ]),
      dk(c, 1.3),
      { x: 0.55, y: 0.03 },
      { edge: 0 },
    );
  },
  horseshoe(T, c) {
    T.m(
      raw(ring(0.065, 0.016, Math.PI * 1.45))
        .rotateZ(-Math.PI * 0.225)
        .rotateX(Math.PI / 2)
        .scale(1, 0.55, 1.15),
      dk(c, 1.4),
      { y: 0.009 },
      {},
    );
    for (let i = 0; i < 6; i++) {
      const a = -0.45 + i * 0.8;
      T.p(P.box(0.007, 0.004, 0.012), 0x22222a, { x: Math.cos(a) * 0.065, y: 0.018, z: Math.sin(a) * 0.075 }, flat);
    }
  },
  chain(T, c) {
    for (let i = 0; i < 9; i++) {
      const a = i * 0.55;
      T.m(
        raw(ring(0.026, 0.0075))
          .scale(1.35, 1, 1)
          .rotateX(i % 2 ? Math.PI / 2 : 0.35),
        dk(c, 1.3),
        { x: -0.17 + i * 0.043, y: i % 2 ? 0.01 : 0.02, z: Math.sin(a) * 0.05, ry: -Math.cos(a) * 0.5 },
        { edge: 0 },
      );
    }
  },
  net(T, c) {
    T.c(
      sculpt(13, 6, (a, b, e) => [
        a * 0.3 * (1 + 0.12 * Math.sin(e * 9)),
        Math.max(0, b) * 0.13 * (1 + 0.3 * Math.sin(a * 7 + e * 5)),
        e * 0.22,
      ]),
      dk(c, 0.75),
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 7; i++)
      both((s) =>
        T.p(
          tube(
            [0, 0.25, 0.5, 0.75, 1].map((q) => {
              const x = (q - 0.5) * 0.52,
                z = s * (q - 0.5) * 0.34 + (i - 3) * 0.055,
                h = Math.max(0, 1 - (x / 0.31) ** 2 - (z / 0.23) ** 2);
              return [x, 0.012 + Math.sqrt(h) * 0.135, z, 0.005];
            }),
            { seg: 4 },
          ),
          mix(c, 0xf0e4c0, 0.45),
          {},
          flat,
        ),
      );
    for (let i = 0; i < 4; i++)
      T.p(P.ball(0.034, 8, 6), i % 2 ? 0xc84a34 : 0xe0b060, {
        x: Math.sin(i * 1.7 + 0.4) * 0.27,
        y: 0.035,
        z: Math.cos(i * 1.7 + 0.4) * 0.2,
      });
  },
  // a fisher's float: red above the water and white below, on a peg the line goes through
  float(T) {
    T.p(P.ball(0.07, 12, 8), 0xf4ecdc, { y: 0.1 }, { edge: 0 });
    T.p(
      raw(new THREE.SphereGeometry(0.0715, seg(12), 5, 0, Math.PI * 2, 0, Math.PI / 2)),
      0xd8402c,
      { y: 0.101 },
      { edge: 0, ink: 0.4 },
    );
    T.w(P.cyl(0.011, 0.009, 0.26, 7), 0x8a5a34, { y: 0.115 });
    T.p(raw(ring(0.016, 0.005)), 0x6a6e78, { y: 0.255 });
    T.c(
      tube(
        [
          [0, 0.25, 0, 0.005],
          [0.06, 0.2, 0.03, 0.005],
          [0.12, 0.05, 0.06, 0.005],
          [0.2, 0.006, 0.02, 0.005],
          [0.17, 0.006, -0.07, 0.005],
        ],
        { seg: 5, smooth: 3 },
      ),
      0xe8dcc0,
      {},
      flat,
    );
  },
  spindle(T, c) {
    T.w(raw(P.cyl(0.007, 0.004, 0.32, 6)).rotateZ(Math.PI / 2), c, { y: 0.045 });
    T.w(raw(P.cyl(0.045, 0.045, 0.016, 12)).rotateZ(Math.PI / 2), dk(c, 0.75), { x: -0.1, y: 0.045 });
    T.c(
      sculpt(9, 6, (a, b, e) => [a * 0.075, 0.045 + b * 0.034, e * 0.034]),
      0xf0e4c8,
      { x: 0.0 },
      { edge: 0 },
    );
  },
  yarn(T, c) {
    T.c(P.ball(0.065, 12, 8), c, { y: 0.063 }, { edge: 0 });
    for (let i = 0; i < 6; i++)
      T.p(
        raw(ring(0.0655, 0.004))
          .rotateY(i * 0.55)
          .rotateX(i % 2 ? 0.7 : -0.5),
        dk(c, i % 2 ? 0.7 : 1.25),
        { y: 0.063 },
        flat,
      );
    T.p(
      tube(
        [
          [0.05, 0.02, 0.03, 0.005],
          [0.11, 0.006, 0.06, 0.005],
          [0.15, 0.006, 0.0, 0.005],
          [0.2, 0.006, 0.03, 0.005],
        ],
        { seg: 5, smooth: 2 },
      ),
      c,
      {},
      { ink: 0 },
    );
  },
  inkpot(T, c) {
    T.m(
      lathe(
        [
          [0.055, 0.018],
          [0.05, 0.016],
          [0.04, 0.03],
          [0.01, 0.038],
          [0, 0.036],
        ],
        { top: true, bottom: true, seg: 9 },
      ),
      dk(c, 1.4),
      {},
      { edge: 0 },
    );
    T.p(
      tube(
        [
          [0, 0.045, 0, 0.003],
          [0.03, 0.14, 0, 0.003],
          [0.075, 0.25, 0, 0.002],
        ],
        { seg: 4, smooth: 2 },
      ),
      0xf4ecd8,
      {},
      { ink: 0 },
    );
    for (const w of [1, -1])
      T.p(
        grid(6, 1, false, (r, q) => {
          const t = r / 5,
            y = 0.12 + t * 0.14,
            x = 0.022 + t * t * 0.056;
          return [
            x + (w > 0 ? 1 : -1) * (q ? 1 : 0) * 0.034 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)),
            y + (q ? 0.016 : 0),
            0,
          ];
        }),
        w > 0 ? 0xfaf6ea : 0xe4dcc8,
        {},
        { edge: 0 },
      ),
        T.p(
          grid(6, 1, false, (r, q) => {
            const t = r / 5,
              y = 0.12 + t * 0.14,
              x = 0.022 + t * t * 0.056;
            q = 1 - q;
            return [
              x + (w > 0 ? 1 : -1) * (q ? 1 : 0) * 0.034 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)),
              y + (q ? 0.016 : 0),
              0,
            ];
          }),
          w > 0 ? 0xfaf6ea : 0xe4dcc8,
          {},
          flat,
        );
  },
  book(T, c) {
    // boards and spine round a block of pages, gold on the cover, a ribbon
    T.p(P.box(0.205, 0.009, 0.28), c, { y: 0.0045 });
    T.p(P.box(0.205, 0.009, 0.28), c, { y: 0.0545 });
    T.p(P.box(0.012, 0.06, 0.28), dk(c, 0.85), { x: -0.1, y: 0.0295 });
    T.p(P.box(0.19, 0.044, 0.262), 0xf4e8c8, { x: 0.001, y: 0.029 });
    for (const y of [0.018, 0.029, 0.04]) T.p(P.box(0.1915, 0.002, 0.2635), 0xc8b890, { x: 0.001, y }, flat);
    for (const z of [-0.105, 0.105]) T.m(P.box(0.15, 0.002, 0.008), GOLD, { x: 0.008, y: 0.06, z }, flat);
    T.m(P.cyl(0.036, 0.036, 0.003, 4), GOLD, { x: 0.008, y: 0.06 }, flat);
    T.p(P.box(0.012, 0.003, 0.06), 0xc83a3a, { x: 0.03, y: 0.028, z: 0.155 }, flat);
  },
  ledger(T, c) {
    // open, with columns of figures
    both((s) => {
      T.p(P.box(0.2, 0.012, 0.28), c, { x: s * 0.102, y: 0.007 });
      T.p(
        sculpt(10, 5, (a, b, e) => {
          const q = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.25);
          return [q(a) * 0.093, Math.max(0, b) * 0.024, q(e) * 0.13];
        }),
        0xf8f0da,
        { x: s * 0.096, y: 0.012 },
        { edge: 0 },
      );
      for (let i = 0; i < 6; i++)
        T.p(P.box(0.13 - ((i * 5) % 3) * 0.02, 0.002, 0.006), 0x5a4a4a, { x: s * 0.096, y: 0.0365, z: -0.09 + i * 0.034 }, flat);
    });
  },
  scroll(T, c) {
    T.p(raw(P.cyl(0.028, 0.028, 0.27, 10)).rotateZ(Math.PI / 2), c, { y: 0.03 });
    both(
      (s) => (
        T.w(raw(P.cyl(0.01, 0.01, 0.05, 7)).rotateZ(Math.PI / 2), 0x7a4426, { x: s * 0.155, y: 0.03 }),
        T.w(P.ball(0.016, 7, 5), 0x7a4426, { x: s * 0.185, y: 0.03 })
      ),
    );
    T.p(raw(P.cyl(0.0295, 0.0295, 0.022, 10, 1, true)).rotateZ(Math.PI / 2), 0xb8343a, { y: 0.03 }, flat);
    T.p(P.cyl(0.018, 0.018, 0.012, 9), 0xc83a3a, { y: 0.034, z: 0.03, rx: 1.1 });
  },
  map(T, c) {
    T.p(
      grid(3, 6, false, (r, q) => [(q / 6 - 0.5) * 0.46, 0.006 + (q % 2) * 0.008, (r / 2 - 0.5) * 0.34]),
      c,
      {},
      {},
    );
    const at = (x, z) => 0.012 + 0.004;
    T.p(
      sculpt(9, 4, (a, b, e) => [a * 0.12 + e * 0.02, b * 0.003, e * 0.085]),
      0x86aa66,
      { x: -0.06, y: at(), z: 0.02 },
      flat,
    );
    T.p(
      sculpt(9, 4, (a, b, e) => [a * 0.07, b * 0.003, e * 0.11]),
      0x6aa0c4,
      { x: 0.15, y: at(), z: -0.02 },
      flat,
    );
    T.p(
      tube(
        [
          [-0.16, 0.019, 0.09, 0.004],
          [-0.08, 0.019, 0.02, 0.004],
          [-0.02, 0.019, 0.04, 0.004],
          [0.04, 0.019, -0.06, 0.004],
        ],
        { seg: 4, smooth: 2 },
      ),
      0x8a4a2c,
      {},
      flat,
    );
    both((s) => T.p(P.box(0.05, 0.003, 0.011), 0xc82c2c, { x: 0.05, y: 0.02, z: -0.08, ry: s * 0.78 }, flat));
  },
  painting(T, c) {
    // a gold frame round a small landscape: sky, hills, a red-roofed house, a moon
    const g = { y: 0.235, rx: -0.15 },
      at = (x, y, z) => ({
        x,
        y: 0.235 + y * Math.cos(0.15) + z * Math.sin(0.15),
        z: z * Math.cos(0.15) - y * Math.sin(0.15),
        rx: -0.15,
      });
    T.p(P.box(0.52, 0.42, 0.02), 0x9cc4dc, g);
    for (const s of [-1, 1])
      T.m(P.box(0.6, 0.045, 0.045), GOLD, at(0, s * 0.215, 0.012)), T.m(P.box(0.045, 0.43, 0.045), GOLD, at(s * 0.28, 0, 0.012));
    T.p(P.box(0.5, 0.15, 0.006), 0x7a9a5a, at(0, -0.12, 0.013), flat);
    T.p(raw(P.cyl(0.17, 0.17, 0.006, 16, 1, false, Math.PI / 2, Math.PI)).rotateX(-Math.PI / 2), c, at(-0.1, -0.05, 0.012), flat);
    T.p(
      raw(P.cyl(0.12, 0.12, 0.007, 16, 1, false, Math.PI / 2, Math.PI)).rotateX(-Math.PI / 2),
      dk(c, 1.3),
      at(0.12, -0.05, 0.012),
      flat,
    );
    T.p(P.box(0.07, 0.05, 0.006), 0xf4ead0, at(0.06, -0.08, 0.018), flat);
    T.p(raw(P.cyl(0.055, 0.055, 0.007, 3)).rotateX(-Math.PI / 2), 0xc84a34, at(0.06, -0.035, 0.019), flat);
    T.p(raw(P.cyl(0.032, 0.032, 0.006, 12)).rotateX(Math.PI / 2), 0xf8f0c8, at(0.15, 0.13, 0.013), flat);
  },
  vase(T, c, t) {
    T.p(
      lathe(
        [
          [0.32, 0.062],
          [0.305, 0.045],
          [0.26, 0.04],
          [0.2, 0.085],
          [0.13, 0.1],
          [0.05, 0.062],
          [0.01, 0.05],
          [0, 0.056],
        ],
        {},
      ),
      c,
      {},
      { edge: 0, gloss: 0.5 },
    );
    if (t.g)
      for (const [y, r] of [
        [0.22, 0.0745],
        [0.09, 0.0835],
      ])
        T.p(P.cyl(r + 0.004, r + 0.002, 0.01, seg(11), 1, true), 0xf4e6c0, { y }, flat);
    // flowers in it
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257,
        x = Math.sin(a) * 0.075,
        z = Math.cos(a) * 0.075,
        y = 0.44 + (i % 2) * 0.05,
        q = [0xe86a5a, 0xf4c84a, 0xf4ecdc, 0x8a78c8, 0xe86a5a][i];
      T.p(
        tube(
          [
            [0, 0.28, 0, 0.005],
            [x * 0.6, 0.37, z * 0.6, 0.005],
            [x, y, z, 0.005],
          ],
          { seg: 4 },
        ),
        0x5a8a40,
        {},
        { ink: 0 },
      );
      T.p(
        sculpt(9, 5, (u, v, w) => {
          const k = 0.036 * (0.8 + 0.35 * Math.cos(Math.atan2(u, w) * 5));
          return [u * k, v * 0.016, w * k];
        }),
        q,
        { x, y, z, rx: z * 5, rz: -x * 5 },
        { edge: 0 },
      );
      T.p(P.ball(0.011, 6, 4), 0xf4c030, { x: x * 1.08, y: y + 0.014, z: z * 1.08 }, flat);
    }
  },
  doll(T, c) {
    // a rag doll sitting: a red dress, button eyes, yarn hair
    T.c(
      lathe(
        [
          [0.17, 0.035],
          [0.12, 0.045],
          [0.02, 0.1],
          [0, 0.1],
        ],
        { bottom: true },
      ),
      0xc84a4a,
      {},
      { edge: 0 },
    );
    T.c(P.ball(0.055, 11, 8), 0xf0ccaa, { y: 0.215 }, { edge: 0 });
    T.c(
      sculpt(11, 7, (a, b, e) => [a * 0.062, b * 0.06 + 0.01, e * 0.062 - 0.012]),
      0xd8902c,
      { y: 0.222, z: -0.008 },
      { edge: 0 },
    );
    both((s) => {
      T.c(P.ball(0.02, 7, 5), 0xd8902c, { x: s * 0.066, y: 0.19 });
      T.c(
        tube(
          [
            [s * 0.032, 0.155, 0, 0.018],
            [s * 0.085, 0.1, 0.03, 0.017],
          ],
          { seg: 7 },
        ),
        0xf0ccaa,
        {},
        { edge: 0 },
      );
      T.c(
        tube(
          [
            [s * 0.035, 0.02, 0.07, 0.02],
            [s * 0.05, 0.02, 0.15, 0.02],
          ],
          { seg: 7 },
        ),
        0xf4ecdc,
        {},
        { edge: 0 },
      );
      T.p(raw(P.cyl(0.009, 0.009, 0.006, 8)).rotateX(Math.PI / 2), 0x22242c, { x: s * 0.019, y: 0.22, z: 0.054 }, flat);
    });
    T.p(P.box(0.022, 0.004, 0.004), 0xc03838, { y: 0.198, z: 0.053 }, flat);
    T.p(P.box(0.012, 0.012, 0.004), 0xf4d060, { y: 0.13, z: 0.047 }, flat);
  },
  toy(T, c) {
    // a wooden horse on wheels
    T.w(P.box(0.2, 0.014, 0.075), 0xc84a3a, { y: 0.034 });
    for (const x of [-0.07, 0.07])
      both((s) => T.w(raw(P.cyl(0.026, 0.026, 0.012, 10)).rotateX(Math.PI / 2), 0xe8c050, { x, y: 0.026, z: s * 0.045 }));
    for (const x of [-0.05, 0.05]) both((s) => T.w(P.box(0.018, 0.08, 0.016), c, { x, y: 0.08, z: s * 0.018 }));
    T.w(
      sculpt(11, 7, (a, b, e) => [a * 0.078, b * 0.034, e * 0.034]),
      c,
      { y: 0.135 },
      { edge: 0 },
    );
    T.w(
      tube(
        [
          [0.05, 0.14, 0, 0.026],
          [0.085, 0.2, 0, 0.022],
        ],
        { seg: 8 },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.w(
      tube(
        [
          [0.075, 0.212, 0, 0.022],
          [0.13, 0.192, 0, 0.015],
        ],
        { seg: 8 },
      ),
      c,
      {},
      { edge: 0 },
    );
    both(
      (s) => (
        T.w(P.cone(0.008, 0.026, 5), c, { x: 0.075, y: 0.238, z: s * 0.012 }),
        T.p(P.ball(0.005, 5, 4), 0x20202a, { x: 0.098, y: 0.213, z: s * 0.019 }, flat)
      ),
    );
    T.p(
      tube(
        [
          [0.066, 0.23, 0, 0.012],
          [0.045, 0.2, 0, 0.013],
          [0.028, 0.166, 0, 0.01],
        ],
        { seg: 6 },
      ),
      0x5a3420,
      {},
      { edge: 0 },
    );
    T.p(
      tube(
        [
          [-0.074, 0.15, 0, 0.009],
          [-0.1, 0.12, 0, 0.012],
          [-0.098, 0.08, 0, 0.005],
        ],
        { seg: 6 },
      ),
      0x5a3420,
      {},
      { edge: 0 },
    );
    T.c(P.box(0.05, 0.008, 0.072), 0x3f6ea0, { y: 0.17 });
  },
  flute(T, c) {
    T.w(raw(P.cyl(0.013, 0.014, 0.36, 9)).rotateZ(Math.PI / 2), c, { y: 0.014 });
    for (let i = 0; i < 6; i++) T.p(P.cyl(0.0055, 0.0055, 0.004, 7), 0x2a1a14, { x: -0.02 + i * 0.03, y: 0.0275 }, flat);
    T.p(P.cyl(0.007, 0.007, 0.004, 8), 0x2a1a14, { x: -0.12, y: 0.0275, sx: 1.4 }, flat);
    for (const x of [-0.17, -0.07, 0.17])
      T.m(raw(P.cyl(0.0155, 0.0155, 0.012, 9, 1, true)).rotateZ(Math.PI / 2), GOLD, { x, y: 0.014 }, flat);
  },
  lute(T, c) {
    // lying on its back: a pear of a body, a rose, strings, a bent-back head
    T.w(
      sculpt(14, 8, (a, b, e) => {
        const z = e < 0 ? e * 0.2 : e * 0.2 * (1 + e * 0.25),
          w = 0.17 * (1 - Math.max(0, e) * 0.3);
        return [a * w, b > 0 ? 0.08 + b * 0.008 : 0.08 + b * 0.075, z];
      }),
      dk(c, 0.75),
      {},
      { edge: 0, gloss: 0.4 },
    );
    T.w(
      sculpt(14, 5, (a, b, e) => {
        const z = e < 0 ? e * 0.19 : e * 0.19 * (1 + e * 0.25),
          w = 0.16 * (1 - Math.max(0, e) * 0.3);
        return [a * w, 0.088 + b * 0.004, z];
      }),
      0xe8c080,
      {},
      flat,
    );
    T.p(P.cyl(0.042, 0.042, 0.004, 14), 0x4a2a1c, { y: 0.093, z: 0.03 }, flat);
    T.p(P.cyl(0.026, 0.026, 0.005, 6), 0xc89050, { y: 0.0935, z: 0.03 }, flat);
    T.w(P.box(0.044, 0.026, 0.34), 0x5a3420, { y: 0.09, z: 0.37 });
    T.w(P.box(0.05, 0.022, 0.14), 0x5a3420, { y: 0.062, z: 0.585, rx: 0.75 });
    for (let i = 0; i < 3; i++)
      both((s) =>
        T.w(
          raw(P.cyl(0.007, 0.007, 0.05, 5)).rotateZ(Math.PI / 2),
          0xe0c890,
          { x: s * 0.045, y: 0.08 - i * 0.026, z: 0.555 + i * 0.03 },
          { ink: 0 },
        ),
      );
    T.w(P.box(0.09, 0.012, 0.016), 0x5a3420, { y: 0.095, z: -0.09 });
    for (let i = 0; i < 4; i++) T.p(P.box(0.003, 0.003, 0.62), 0xfaf4e0, { x: -0.0135 + i * 0.009, y: 0.107, z: 0.22 }, flat);
  },
  drum(T, c) {
    T.w(P.cyl(0.18, 0.18, 0.22, seg(16)), c, { y: 0.12 });
    for (const y of [0.025, 0.215]) T.p(P.cyl(0.188, 0.188, 0.026, seg(16), 1, true), 0xb8403a, { y });
    T.c(P.cyl(0.182, 0.182, 0.006, seg(16)), 0xf4e8cc, { y: 0.23 }, { ink: 0 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      T.p(
        P.box(0.007, 0.19, 0.007),
        0xf4e8cc,
        { x: Math.sin(a) * 0.186, y: 0.12, z: Math.cos(a) * 0.186, ry: a, rz: i % 2 ? 0.27 : -0.27 },
        flat,
      );
    }
    both(
      (s) => (
        T.w(raw(P.cyl(0.008, 0.01, 0.26, 6)).rotateZ(Math.PI / 2), 0xd0a468, { x: 0, y: 0.243, z: s * 0.03, ry: s * 0.35 }),
        T.w(P.ball(0.016, 7, 5), 0xd0a468, { x: 0.12, y: 0.246, z: s * 0.03 - s * 0.043 })
      ),
    );
  },
  statuette(T, c) {
    // a robed figure with raised hands on a plinth
    T.p(P.box(0.13, 0.05, 0.13), dk(c, 0.8), { y: 0.025 });
    T.p(
      lathe(
        [
          [0.27, 0.024],
          [0.24, 0.04],
          [0.18, 0.032],
          [0.05, 0.055],
        ],
        { fold: (a, t) => 1 + 0.12 * t * Math.sin(a * 6) },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.p(P.ball(0.03, 10, 7), dk(c, 1.12), { y: 0.3 }, { edge: 0 });
    both((s) =>
      T.p(
        tube(
          [
            [s * 0.03, 0.245, 0, 0.014],
            [s * 0.075, 0.255, 0.012, 0.012],
            [s * 0.082, 0.325, 0.015, 0.01],
          ],
          { seg: 6, smooth: 2 },
        ),
        c,
        {},
        { edge: 0 },
      ),
    );
    T.m(raw(ring(0.045, 0.006)), GOLD, { y: 0.315, z: -0.022 }, { ink: 0 });
  },
  holy(T, c) {
    // a sunburst on a chain
    T.m(P.cyl(0.032, 0.032, 0.014, 14), dk(c, 1.1), { y: 0.01 });
    for (let i = 0; i < 8; i++)
      T.m(
        raw(P.cone(0.013, 0.05, 4))
          .rotateX(Math.PI / 2)
          .translate(0, 0, 0.055)
          .rotateY((i * Math.PI) / 4),
        c,
        { y: 0.009 },
        { edge: 0 },
      );
    T.p(P.ball(0.012, 8, 5), 0xc83a4a, { y: 0.018 }, flat);
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI * 1.7 + 0.45;
      T.m(P.ball(0.007, 5, 4), c, { x: Math.sin(a) * 0.075, y: 0.006, z: -0.14 + Math.cos(a) * 0.065 }, flat);
    }
  },
  keepsake(T, c) {
    // an open locket with a face in it, on its chain
    T.m(P.cyl(0.028, 0.028, 0.01, 14), c, { y: 0.006 });
    T.p(P.cyl(0.021, 0.021, 0.003, 12), 0xf4ead4, { y: 0.0115 }, flat);
    T.p(P.cyl(0.01, 0.01, 0.003, 9), 0xc8906a, { y: 0.013 }, flat);
    T.m(P.cyl(0.028, 0.028, 0.006, 14), dk(c, 1.15), { x: -0.052, y: 0.016, rz: 0.4 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI * 1.7 + 0.45;
      T.m(P.ball(0.005, 5, 4), c, { x: Math.sin(a) * 0.05, y: 0.005, z: -0.085 + Math.cos(a) * 0.045 }, flat);
    }
  },
  ring(T, c) {
    T.m(raw(ring(0.017, 0.0045)).rotateX(Math.PI / 2), dk(c, 1.35), { y: 0.005 }, { edge: 0 });
    T.m(P.blob(0.0085), 0x58b0a0, { x: 0, y: 0.009, z: 0.018 }, { flat: true });
  },
  comb(T, c) {
    T.p(P.box(0.13, 0.008, 0.024), c, { y: 0.005, z: -0.018 });
    for (let i = 0; i < 11; i++) T.p(P.box(0.006, 0.006, 0.042), c, { x: -0.058 + i * 0.0116, y: 0.005, z: 0.013 }, { ink: 0 });
  },
  mirror(T, c) {
    T.m(P.cyl(0.08, 0.08, 0.014, seg(16)), GOLD, { y: 0.008 });
    T.m(P.cyl(0.066, 0.066, 0.004, seg(16)), mix(c, 0x9cc8e4, 0.6), { y: 0.0165 }, flat);
    for (const x of [-0.012, 0.018]) T.p(P.box(x < 0 ? 0.018 : 0.007, 0.002, 0.09), 0xf8fcff, { x, y: 0.0195, ry: 0.6 }, flat);
    T.m(
      tube(
        [
          [0.075, 0.009, 0, 0.01],
          [0.12, 0.009, 0, 0.008],
          [0.17, 0.009, 0, 0.011],
          [0.19, 0.009, 0, 0.014],
        ],
        { seg: 7 },
      ),
      GOLD,
      {},
      { edge: 0 },
    );
  },
  dice(T, c) {
    for (const [x, z, a, n] of [
      [-0.018, 0, 0.3, 5],
      [0.022, 0.014, 1.0, 2],
    ]) {
      T.p(P.box(0.026, 0.026, 0.026), c, { x, y: 0.013, z, ry: a });
      for (let i = 0; i < n; i++) {
        const q = [
          [-1, -1],
          [1, 1],
          [-1, 1],
          [1, -1],
          [0, 0],
        ][i];
        T.p(
          P.cyl(0.0024, 0.0024, 0.001, 6),
          0x20202a,
          {
            x: x + (q[0] * Math.cos(a) + q[1] * Math.sin(a)) * 0.007,
            y: 0.0267,
            z: z + (-q[0] * Math.sin(a) + q[1] * Math.cos(a)) * 0.007,
          },
          flat,
        );
      }
    }
  },
  urn(T, c) {
    T.p(
      lathe(
        [
          [0.52, 0.024],
          [0.5, 0.032],
          [0.485, 0.02],
          [0.465, 0.1],
          [0.45, 0.1],
          [0.42, 0.075],
          [0.34, 0.16],
          [0.24, 0.17],
          [0.1, 0.085],
          [0.05, 0.06],
          [0.03, 0.095],
          [0, 0.1],
        ],
        { top: true, bottom: true, seg: 13 },
      ),
      c,
      {},
      { edge: 0 },
    );
    for (const [y, r] of [
      [0.3, 0.1695],
      [0.27, 0.1725],
    ])
      T.p(P.cyl(r, r, 0.012, seg(13), 1, true), dk(c, 0.6), { y }, flat);
    both((s) =>
      T.p(raw(ring(0.052, 0.014, Math.PI * 1.1)).rotateZ(s > 0 ? -Math.PI * 0.55 : Math.PI * 0.45), dk(c, 0.92), {
        x: s * 0.14,
        y: 0.37,
      }),
    );
  },
  bones(T, c) {
    // long bones with knuckled ends, a few ribs and a skull among them
    const bone = (x, z, ry, l, y) => {
      T.p(raw(P.cyl(0.012, 0.012, l, 7)).rotateZ(Math.PI / 2), c, { x, y, z, ry }, { edge: 0 });
      both((s) =>
        both((q) =>
          T.p(
            P.ball(0.018, 7, 5),
            c,
            {
              x: x + Math.cos(ry) * s * l * 0.5 + Math.sin(ry) * q * 0.012,
              y,
              z: z - Math.sin(ry) * s * l * 0.5 + Math.cos(ry) * q * 0.012,
            },
            { edge: 0 },
          ),
        ),
      );
    };
    bone(-0.04, 0.12, 0.3, 0.36, 0.018);
    bone(0.0, -0.02, -0.5, 0.34, 0.03);
    bone(-0.12, -0.06, 1.3, 0.24, 0.018);
    for (let i = 0; i < 3; i++)
      T.p(
        raw(ring(0.075, 0.008, Math.PI * 0.9)).rotateX(0.5),
        dk(c, 0.95),
        { x: -0.18 + i * 0.05, y: 0.0, z: 0.02 + i * 0.02, ry: 0.6 },
        { edge: 0 },
      );
    TRINKETS.skull(Object.assign({}, T, { at: { x: 0.17, z: 0.02, ry: 0.5, s: 0.85 } }), c, {});
  },
  skull(T, c) {
    const at = T.at || { x: 0, z: 0, ry: 0, s: 1 },
      put = (g, col, x, y, z, o, k) => {
        const ca = Math.cos(at.ry),
          sa = Math.sin(at.ry);
        T.p(
          g,
          col,
          Object.assign(
            { x: at.x + (x * ca + z * sa) * at.s, y: y * at.s, z: at.z + (-x * sa + z * ca) * at.s, ry: at.ry, s: at.s },
            k,
          ),
          o,
        );
      };
    put(
      sculpt(13, 9, (a, b, e) => [a * 0.078, b * 0.076, e * (e < 0 ? 0.1 : 0.082)]),
      c,
      0,
      0.118,
      -0.012,
      { edge: 0 },
    );
    put(
      sculpt(10, 6, (a, b, e) => [a * 0.058, b * 0.05, e * 0.035]),
      c,
      0,
      0.068,
      0.052,
      { edge: 0 },
    ); // cheeks and upper jaw
    put(P.box(0.074, 0.02, 0.05), c, 0, 0.013, 0.05, {}); // the lower jaw
    const dark = 0x241c1c;
    both((s) =>
      put(
        sculpt(9, 6, (a, b, e) => [a * 0.021 + b * s * 0.004, b * 0.022, e * 0.012]),
        dark,
        s * 0.032,
        0.103,
        0.07,
        flat,
      ),
    );
    put(raw(P.cyl(0.013, 0.013, 0.012, 3)).rotateX(Math.PI / 2), dark, 0, 0.074, 0.084, flat);
    for (let i = 0; i < 6; i++) put(P.box(0.0085, 0.017, 0.008), 0xfaf4e2, -0.027 + i * 0.0108, 0.033, 0.079, flat);
    put(P.box(0.07, 0.003, 0.01), dark, 0, 0.0245, 0.075, flat);
  },
  shell(T, c) {
    // a scallop: ribs fanning from the hinge
    T.p(
      grid(
        6,
        16,
        false,
        (r, q) => {
          const t = r / 5,
            a = (q / 16 - 0.5) * 2.5,
            l = 0.085 * t * (1 + 0.05 * Math.cos(a * 14) * t);
          return [
            Math.sin(a) * l,
            0.006 + Math.sin(t * Math.PI * 0.85) * 0.026 + 0.004 * Math.cos(a * 14) * t,
            Math.cos(a) * l - 0.04,
          ];
        },
        {
          color: (r, q) => {
            const k = C3(c, r % 2 ? 0.86 : 1.06);
            return k;
          },
        },
      ),
      c,
      {},
      { own: true, edge: 0 },
    );
    T.p(P.box(0.036, 0.012, 0.016), dk(c, 0.9), { y: 0.007, z: -0.044 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 5 - 0.5) * 2.1;
      T.p(
        P.box(0.003, 0.003, 0.06),
        dk(c, 0.62),
        { x: Math.sin(a) * 0.045, y: 0.033, z: Math.cos(a) * 0.045 - 0.04, ry: a, rx: 0.06 },
        flat,
      );
    }
  },
  coral(T, c) {
    const branch = (x, y, z, a, b, l, r, d) => {
      const x1 = x + Math.sin(a) * Math.cos(b) * l,
        y1 = y + Math.cos(a) * l,
        z1 = z + Math.sin(a) * Math.sin(b) * l;
      T.p(
        tube(
          [
            [x, y, z, r],
            [x1, y1, z1, r * 0.72],
          ],
          { seg: 6 },
        ),
        dk(c, 0.85 + d * 0.13),
        {},
        { edge: 0 },
      );
      if (d < 3)
        branch(x1, y1, z1, a + 0.45, b + 0.8, l * 0.72, r * 0.72, d + 1),
          branch(x1, y1, z1, a - 0.55, b - 0.5, l * 0.68, r * 0.7, d + 1);
      else T.p(P.ball(r * 0.95, 6, 5), 0xffd8c8, { x: x1, y: y1, z: z1 }, { edge: 0 });
    };
    T.p(
      sculpt(8, 4, (a, b, e) => [a * 0.05, Math.max(0, b) * 0.02, e * 0.045]),
      dk(c, 0.7),
      {},
      { edge: 0 },
    );
    branch(0, 0.01, 0, 0.05, 0, 0.1, 0.018, 1);
    branch(0.01, 0.01, 0, 0.7, 0.4, 0.08, 0.014, 2);
  },
  helmet(T, c) {
    // a dome with a brow band, cheek guards, a nose bar and a crest
    const s = dk(c, 1.45);
    T.m(
      sculpt(14, 9, (a, b, e) => [a * 0.13, 0.1 + Math.max(-0.05, b) * 0.15, e * 0.15]),
      s,
      {},
      { edge: 0 },
    );
    T.m(P.cyl(0.139, 0.139, 0.03, seg(14), 1, true), GOLD, { y: 0.1, sz: 1.12 });
    T.p(P.box(0.2, 0.075, 0.02), 0x1c1a20, { y: 0.05, z: 0.105 }, flat);
    T.m(P.box(0.026, 0.12, 0.022), GOLD, { y: 0.065, z: 0.158 });
    both((q) => T.m(P.box(0.02, 0.12, 0.13), s, { x: q * 0.124, y: 0.045, z: 0.02 }));
    T.m(P.box(0.24, 0.1, 0.02), s, { y: 0.05, z: -0.13 });
    for (const x of [-0.012, 0.012])
      T.p(
        grid(2, 12, false, (r, q) => {
          const a = (q / 12) * 2.6 - 1.1,
            l = r ? 0.15 : 0.225;
          return [x, 0.1 + Math.cos(a) * l, -Math.sin(a) * l * 1.02];
        }),
        0xc83a40,
        {},
        { edge: 0 },
      );
    T.p(
      grid(2, 12, false, (r, q) => {
        const a = (q / 12) * 2.6 - 1.1;
        return [r ? 0.012 : -0.012, 0.1 + Math.cos(a) * 0.225, -Math.sin(a) * 0.225];
      }),
      0xd8504a,
      {},
      { edge: 0 },
    );
  },
  shield(T, c) {
    T.w(P.cyl(0.32, 0.32, 0.03, seg(20)), c, { y: 0.025 });
    for (let i = 0; i < 4; i++)
      T.p(P.cyl(0.3, 0.3, 0.006, 8, 1, false, (i * Math.PI) / 2, Math.PI / 4), 0xb8343a, { y: 0.042 }, flat);
    T.m(raw(ring(0.315, 0.02)).rotateX(Math.PI / 2), 0xb8bcc6, { y: 0.03 }, { edge: 0 });
    T.m(
      sculpt(12, 6, (a, b, e) => [a * 0.085, Math.max(0, b) * 0.07, e * 0.085]),
      0xc8ccd6,
      { y: 0.04 },
      { edge: 0 },
    );
    for (let i = 0; i < 8; i++)
      T.m(P.ball(0.014, 6, 4), 0xd8dce4, { x: Math.sin(i * 0.785) * 0.27, y: 0.046, z: Math.cos(i * 0.785) * 0.27 }, flat);
  },
  shards(T, c) {
    for (let i = 0; i < 6; i++) {
      const a = i * 1.15,
        s = 0.06 - i * 0.004;
      T.p(
        grid(3, 3, false, (r, q) => [
          (q / 3 - 0.5) * s * (2 - r * 0.6),
          0.012 + Math.sin((q / 3) * Math.PI) * 0.018,
          (r / 2 - 0.5) * s * 1.8,
        ]),
        i % 2 ? c : dk(c, 0.8),
        { x: Math.sin(a) * 0.09, z: Math.cos(a) * 0.08, ry: a * 2 },
        {},
      );
      T.p(
        grid(3, 3, false, (r, q) => [
          (0.5 - q / 3) * s * (2 - r * 0.6),
          0.011 + Math.sin((q / 3) * Math.PI) * 0.018,
          (r / 2 - 0.5) * s * 1.8,
        ]),
        dk(c, 0.6),
        { x: Math.sin(a) * 0.09, z: Math.cos(a) * 0.08, ry: a * 2 },
        flat,
      );
    }
  },
  ladle(T, c) {
    T.m(
      lathe(
        [
          [0.05, 0.05],
          [0.03, 0.045],
          [0.005, 0.025],
          [0, 0.012],
        ],
        { bottom: true },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.p(P.cyl(0.044, 0.044, 0.003, 10), dk(c, 0.55), { y: 0.042 }, flat);
    T.m(
      tube(
        [
          [0.045, 0.045, 0, 0.007],
          [0.15, 0.06, 0, 0.006],
          [0.28, 0.05, 0, 0.006],
          [0.31, 0.03, 0, 0.007],
        ],
        { seg: 6, smooth: 2 },
      ),
      c,
      {},
      { edge: 0 },
    );
  },
  scales(T, c) {
    T.m(
      lathe(
        [
          [0.34, 0.008],
          [0.33, 0.018],
          [0.31, 0.01],
          [0.05, 0.012],
          [0.03, 0.05],
          [0, 0.075],
        ],
        { top: true, bottom: true },
      ),
      c,
      {},
      { edge: 0 },
    );
    T.m(
      tube(
        [
          [-0.17, 0.3, 0, 0.007],
          [-0.08, 0.322, 0, 0.009],
          [0, 0.31, 0, 0.011],
          [0.08, 0.322, 0, 0.009],
          [0.17, 0.3, 0, 0.007],
        ],
        { seg: 6 },
      ),
      c,
      {},
      { edge: 0 },
    );
    both((s) => {
      const y = s > 0 ? 0.11 : 0.15;
      T.m(
        lathe(
          [
            [0.018, 0.068],
            [0, 0.03],
          ],
          { bottom: true },
        ),
        dk(c, 1.15),
        { x: s * 0.17, y },
        { edge: 0 },
      );
      for (let i = 0; i < 3; i++)
        T.p(
          tube(
            [
              [s * 0.17, 0.3, 0, 0.003],
              [s * 0.17 + Math.sin(i * 2.094) * 0.064, y + 0.018, Math.cos(i * 2.094) * 0.064, 0.003],
            ],
            { seg: 4 },
          ),
          dk(c, 0.8),
          {},
          flat,
        );
      if (s > 0)
        for (let i = 0; i < 3; i++)
          T.m(
            P.cyl(0.02, 0.02, 0.008, 9),
            0xf0c040,
            { x: 0.17 + (i - 1) * 0.012, y: y + 0.014 + i * 0.008, z: (i % 2) * 0.014 },
            { ink: 0 },
          );
    });
  },
  censer(T, c) {
    T.m(
      lathe(
        [
          [0.19, 0.008],
          [0.17, 0.022],
          [0.14, 0.055],
          [0.12, 0.072],
          [0.1, 0.072],
          [0.05, 0.05],
          [0.025, 0.02],
          [0, 0.045],
        ],
        { top: true, bottom: true },
      ),
      c,
      {},
      { edge: 0 },
    );
    for (let i = 0; i < 6; i++)
      T.f(P.box(0.012, 0.024, 0.004), 0xff8a34, {
        x: Math.sin(i * 1.047) * 0.062,
        y: 0.137,
        z: Math.cos(i * 1.047) * 0.062,
        ry: i * 1.047,
      });
    T.p(
      tube(
        [
          [0, 0.2, 0, 0.012],
          [0.02, 0.25, 0, 0.018],
          [-0.015, 0.31, 0, 0.022],
          [0.02, 0.38, 0, 0.012],
        ],
        { seg: 7, smooth: 2 },
      ),
      0xe4e0dc,
      {},
      { edge: 0, ink: 0 },
    );
  },
  offering(T, c) {
    T.w(
      lathe(
        [
          [0.075, 0.13],
          [0.06, 0.115],
          [0.02, 0.06],
          [0, 0.065],
        ],
        { bottom: true },
      ),
      0x9a6a40,
      {},
      { edge: 0 },
    );
    for (const [x, z, col] of [
      [-0.045, 0.01, 0xc83a2c],
      [0.045, 0.02, 0xe8b830],
      [0, -0.05, 0x7aa040],
      [0.005, 0.055, 0xc83a2c],
    ])
      T.p(P.ball(0.042, 9, 7), col, { x, y: 0.088, z }, { edge: 0, gloss: 0.5 });
    T.p(
      sculpt(8, 5, (a, b, e) => [a * 0.05, b * 0.03, e * 0.028]),
      0xd09a50,
      { y: 0.135 },
      { edge: 0 },
    );
    both((s) =>
      T.p(
        sculpt(6, 4, (a, b, e) => [a * 0.03, b * 0.003, e * 0.014]),
        0x5a9040,
        { x: s * 0.09, y: 0.1, rz: s * 0.4 },
        { edge: 0 },
      ),
    );
  },
};
const _c = new THREE.Color();
const C3 = (hex, k) => (_c.set(hex).multiplyScalar(k), [_c.r, _c.g, _c.b]);
export { TRINKETS };
