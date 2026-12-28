/* The game of the land in Super Feline Mode (commission 12), on the same joints as what they stand in for (wildmodels.js):
   - footstools on turned legs, buttoned and tasselled, for a herd: soft, warm, and made to be slept on;
   - budgies, a gull, a heron and a parrot, for the birds;
   - a kitten, for the fox; a lawnmower, for the boar: it goes in a straight line;
   - the Red Dot, for the lantern stag; and for the walking hill, a bed that nobody has made. */
import * as THREE from 'three';
import { hull, loft, sculpt, tube } from './shape.js';
import { WILD } from './wildmodels.js';

const put = Object.assign,
  dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex(),
  oval = (a, b, c, s, r) => sculpt(s || 12, r || 9, (x, y, z) => [x * a, y * b, z * c]),
  // a box with soft corners
  soft = (a, b, c, p, s) => {
    const f = (t) => Math.sign(t) * Math.pow(Math.abs(t), p || 0.4);
    return sculpt(s || 20, 12, (x, y, z) => [f(x) * a, f(y) * b, f(z) * c]);
  },
  body = { bone: 0, edge: 0 };

function button(k, x, y, z, r, eye, h) {
  k.add(oval(r, r, r * 0.6), 0xfaf6ec, { x, y, z }, h);
  k.add(oval(r * 0.68, r * 0.7, r * 0.42, 10, 8), eye, { x, y, z: z + r * 0.4 }, put({}, h, { bone: 8, ink: 0 }));
  k.add(oval(r * 0.34, r * 0.42, r * 0.25, 8, 6), 0x16100e, { x, y, z: z + r * 0.68 }, put({}, h, { ink: 0 }));
}
function footstool(k, eye, v) {
  const [col, trim] = [
      [0xb04a5a, 0xf0d890],
      [0x4a7a8a, 0xf0e8d8],
      [0x8a9a4a, 0xe8c070],
      [0x7a5a9a, 0xf0d0e0],
    ][v % 4],
    h = { bone: 5, pivot: [0, 0.62, 0.4], edge: 0, ink: 0 };
  k.add(soft(0.36, 0.17, 0.5, 0.45), col, { y: 0.66 }, body);
  k.add(soft(0.35, 0.045, 0.49, 0.4), 0x7a5434, { y: 0.49 }, body);
  for (const x of [-0.16, 0.16])
    for (const z of [-0.25, 0, 0.25]) k.add(oval(0.03, 0.018, 0.03, 8, 5), trim, { x, y: 0.822, z }, put({ ink: 0 }, body));
  for (const s of [-1, 1])
    for (const b of [0, 1]) {
      const x = s * 0.26,
        z = b ? -0.36 : 0.36,
        o = { bone: s < 0 === !b ? 1 : 2, pivot: [x, 0.47, z], edge: 0 };
      k.add(
        loft(
          [
            { y: 0.49, rx: 0.05, rz: 0.05, x, z },
            { y: 0.38, rx: 0.062, rz: 0.062, x, z },
            { y: 0.3, rx: 0.032, rz: 0.032, x, z },
            { y: 0.2, rx: 0.048, rz: 0.048, x, z },
            { y: 0.07, rx: 0.024, rz: 0.024, x, z },
            { y: 0, rx: 0.034, rz: 0.034, x, z },
          ],
          { seg: 10, bottom: true },
        ),
        0x7a5434,
        {},
        o,
      );
      k.add(oval(0.025, 0.06, 0.025, 7, 6), trim, { x: s * 0.35, y: 0.52, z: b ? -0.47 : 0.47 }, body);
    }
  for (const s of [-1, 1]) button(k, s * 0.12, 0.69, 0.475, 0.062, eye, h);
}
const BUDGIES = [
  { leg: 0.08, size: 0.2, body: 0x5ab04a, belly: 0xf0e05a, head: 0xf0e05a, beak: 0xe0a040, bill: 0.05 },
  { leg: 0.12, size: 0.3, body: 0x9aa4ae, belly: 0xf8f8f4, head: 0xf8f8f4, beak: 0xf0b030, bill: 0.12, neck: 0.1, ruff: 0 },
  { body: 0x7a90a4, belly: 0xe8ecee, head: 0xe8ecee, beak: 0xe0a030, cap: 0x26303a },
  { leg: 0.08, size: 0.2, body: 0x3a8ad0, belly: 0xf4f0e8, head: 0xf4f0e8, beak: 0xe0a040, bill: 0.05 },
];
function mower(k, eye, v) {
  const col = [0xd0402a, 0x3a8a3a, 0xe8a020, 0x3a5a9a][v % 4],
    h = { bone: 5, pivot: [0, 0.5, 0.4], edge: 0, ink: 0 };
  k.add(soft(0.38, 0.17, 0.48, 0.5), col, { y: 0.36, z: 0.05 }, body);
  k.add(soft(0.4, 0.05, 0.5, 0.4), dk(col, 0.6), { y: 0.22, z: 0.05 }, body);
  k.add(soft(0.2, 0.13, 0.22, 0.5), 0x3a3a40, { y: 0.58, z: -0.02 }, body);
  k.add(oval(0.09, 0.05, 0.09), 0xd8d8d8, { y: 0.72, z: -0.02 }, body);
  k.add(
    tube(
      [
        [0.16, 0.6, 0.12, 0.03],
        [0.25, 0.66, 0.2, 0.035],
        [0.27, 0.78, 0.2, 0.045],
      ],
      { seg: 8 },
    ),
    0x8a8a90,
    {},
    body,
  );
  for (const s of [-1, 1]) {
    for (const z of [0.36, -0.3])
      k.add(
        oval(0.07, 0.15, 0.15, 16, 8),
        0x26262a,
        { x: s * 0.4, y: 0.15, z },
        { bone: s < 0 ? 1 : 2, pivot: [s * 0.4, 0.15, z], edge: 0 },
      );
    k.add(
      tube(
        [
          [s * 0.22, 0.42, -0.36, 0.025],
          [s * 0.22, 0.8, -0.72, 0.025],
          [s * 0.2, 1.05, -0.95, 0.025],
          [0, 1.07, -0.97, 0.034],
        ],
        { seg: 7, smooth: 2 },
      ),
      0xb8b8c0,
      {},
      body,
    );
    button(k, s * 0.15, 0.47, 0.47, 0.085, eye, h);
  }
  // the grass bag, swollen; and what is under it, showing a little
  k.add(soft(0.27, 0.2, 0.24, 0.65), 0x5a7a4a, { y: 0.42, z: -0.55 }, { bone: 6, pivot: [0, 0.45, -0.35], edge: 0 });
  k.add(
    hull(
      [
        { z: 0.56, y: 0.2, w: 0.3, t: 0.012, b: 0.012 },
        { z: 0.6, y: 0.2, w: 0.24, t: 0.006, b: 0.006 },
      ],
      { seg: 10 },
    ),
    0xe8e8ee,
    {},
    body,
  );
}
function redDot(k) {
  const o = { bone: 8, pivot: [0, 0.4, 0], edge: 0, ink: 0 };
  k.add(oval(0.3, 0.02, 0.3, 24, 5), 0xff2a20, { y: 0.04 }, o);
  k.add(oval(0.17, 0.03, 0.17, 20, 5), 0xff9a80, { y: 0.045 }, o);
  k.add(oval(0.09, 0.09, 0.09, 14, 10), 0xff2a20, { y: 0.55 }, o);
}
function bed(k, eye, v) {
  const o = body,
    wood = 0x8a5a34;
  k.add(soft(1.75, 0.3, 2.4, 0.25, 28), wood, { y: 1.05 }, o);
  k.add(soft(1.7, 0.36, 2.3, 0.3, 28), 0xf4f0e8, { y: 1.5 }, o);
  // the duvet, half off
  k.add(
    sculpt(34, 14, (x, y, z) => {
      const f = (t) => Math.sign(t) * Math.pow(Math.abs(t), 0.4),
        w = Math.sin(x * 5 + z * 3) * 0.08 + Math.sin(z * 9 - x * 2) * 0.06;
      return [f(x) * 1.95, y * 0.36 + w - Math.max(0, Math.abs(f(x)) - 0.85) * 1.7, f(z) * 1.55];
    }),
    [0x5a8ac0, 0xc06a7a, 0x7aa05a, 0xd0a04a][v % 4],
    { x: 0.16, y: 1.88, z: 0.65 },
    o,
  );
  for (const s of [-1, 1]) k.add(soft(0.68, 0.24, 0.42, 0.6), 0xffffff, { x: s * 0.8, y: 2.02, z: -1.65, ry: s * 0.12 }, o);
  k.add(soft(1.85, 0.85, 0.12, 0.35), dk(wood, 0.85), { y: 1.85, z: -2.45 }, o);
  k.add(soft(1.8, 0.32, 0.12, 0.35), dk(wood, 0.85), { y: 1.25, z: 2.42 }, o);
  for (const s of [-1, 1]) {
    k.add(oval(0.17, 0.17, 0.17), 0xe8c070, { x: s * 1.72, y: 2.72, z: -2.45 }, o);
    for (const b of [0, 1]) {
      const x = s * 1.5,
        z = b ? -2.1 : 2.1;
      k.add(
        loft(
          [
            { y: 1.0, rx: 0.2, rz: 0.2, x, z },
            { y: 0.6, rx: 0.12, rz: 0.12, x, z },
            { y: 0.3, rx: 0.18, rz: 0.18, x, z },
            { y: 0, rx: 0.13, rz: 0.13, x, z },
          ],
          { seg: 12, bottom: true },
        ),
        wood,
        {},
        { bone: s < 0 === !b ? 1 : 2, pivot: [x, 1.0, z], edge: 0 },
      );
    }
    button(k, s * 0.5, 1.3, 2.52, 0.16, eye, { bone: 5, pivot: [0, 1.3, 2.4], edge: 0, ink: 0 });
  }
}
// The kitten is catfoes.js's own house cat, in a coat of its own.
const COAT = [0xe08a3a, 0x8f8f98, 0x26252a, 0xf2efe8];
const CATWILD = {
  grazer: (k, eye, v) => footstool(k, eye, v),
  bird: (k, eye, v) => WILD.bird(k, 0, eye, v, BUDGIES[v % 4]),
  boar: (k, eye, v) => mower(k, eye, v),
  lantern: (k) => redDot(k),
  hill: (k, eye, v) => bed(k, eye, v),
};
export { CATWILD, COAT };
