/* What the daykeepers wear (commission 14; see wear.js): woven cotton with banded hems, a cloak knotted on one shoulder,
   broad collars of feathers, discs of gold or stone at the ears, and hair wound up over the brow. The older and the more
   asked for their advice, the longer the feathers. */
import * as THREE from 'three';
import { P as PT, raw, perched, warped } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';
import { slab } from './cut.js';

const EYE_Y = 1.638,
  COTTON = 0xf2e8d2,
  GREEN = 0x2f8a6a;
const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const pickOf = (r) => (n, l) => l[Math.floor(r(n) * l.length) % l.length];
const plume = (w, l) =>
  slab(
    [
      [-w * 0.2, 0],
      [w * 0.2, 0],
      [w * 0.5, l * 0.6],
      [w * 0.36, l * 0.9],
      [0, l],
      [-w * 0.36, l * 0.9],
      [-w * 0.5, l * 0.6],
    ],
    0.006,
  );
const daykeepers = {
  tones: [0xa8714a, 0x96603c, 0xb57e56, 0x84523a, 0xc08a60],
  dress(L, r, what, C) {
    const pick = pickOf(r),
      apron = L.outfit === 'apron',
      healer = ['healer', 'temple'].includes(what);
    if (r(51) < 0.88) L.skin = pick(50, this.tones);
    L.hair = what === 'old' || what === 'elder' ? pick(5, [0xb8b4b0, 0xd8d4d0]) : pick(5, [0x1c1614, 0x17141a, 0x2a1c18]);
    L.hairdo = L.bust ? pick(8, ['wound', 'wound', 'braid']) : pick(8, ['bowl', 'topknot', 'bowl']);
    if (what === 'elder') L.hairdo = 'bowl';
    if (what === 'child') L.hairdo = L.bust ? 'braid' : 'bowl';
    L.beard = 0;
    L.stubble = 0;
    L.scarf = 0;
    L.apron = 0;
    L.hatKind = 0;
    L.stole = 0;
    if (!apron) L.outfit = L.bust || healer || what === 'elder' ? 'robe' : 'plain';
    L.blouse = L.bust && !apron && what !== 'elder' ? (r(52) < 0.7 ? COTTON : pick(53, C.cloth)) : 0;
    if (L.blouse === L.cloth) L.blouse = COTTON;
    if (L.blouse) L.sleeve = L.blouse;
    L.legs = L.skin;
    L.shoes = 1;
    L.boot = 0xb0804a; // sandals
    L.discs = C.metal;
    L.collar = what === 'elder' ? 3 : what === 'child' ? 0 : r(55) < 0.55 ? 2 : 1;
    L.plumes = [pick(56, C.cloth), C.cloth[0] === C.cloth[1] ? GREEN : pick(57, C.cloth)];
    L.crest = what === 'elder' ? 13 : 0; // long feathers are for the one who counts the days
    L.fillet = what !== 'elder' && what !== 'child' && r(58) < 0.4 ? pick(62, C.cloth) : 0;
    L.flower = L.bust && what !== 'elder' && r(63) < 0.5 ? pick(64, C.cloth) : 0;
    L.long = C.metal === 0xd4d4da ? 0x34343c : GREEN;
    L.cloak = 0; // theirs is knotted on the shoulder, not laid over both
    if (!apron && what !== 'child' && (!L.bust || what === 'elder') && (what || r(59) < 0.9)) {
      L.tilma = pick(66, C.cloth);
      if (L.tilma === L.cloth) L.tilma = L.trim;
      L.tilmaBand = pick(67, [...C.cloth, COTTON]);
      if (L.tilmaBand === L.tilma) L.tilmaBand = COTTON;
    }
    L.belted = 0;
    if (!what) L.satchel = 0;
    L.tuft = L.hairdo === 'topknot' && r(65) < 0.6 ? pick(68, C.cloth) : 0;
    if (what === 'elder') (L.staff = 1), (L.build = 'plain');
  },
  on(k, L, B, T) {
    const o = { bone: 0 },
      gold = Object.assign({ gloss: 0.85 }, o);
    if (L.blouse) {
      // a broad square blouse over the skirt, with woven bands at its hem and down its middle
      const body = (g) => [
          { y: 1.482, rx: 0.074 + g, rz: 0.07 + g, z: -0.01 },
          { y: 1.455, rx: B.sh * 0.8 + g, rz: 0.086 + g, z: -0.012, n: 2.3 },
          { y: 1.39, rx: B.sh + 0.05 + g, rz: 0.118 + g, z: -0.004, n: 2.6 },
          { y: 1.22, rx: B.sh + 0.058 + g, rz: 0.138 + g, z: 0.002, n: 2.7 },
          { y: 1.0, rx: B.sh + 0.05 + g, rz: 0.148 + g, z: 0.002, n: 2.7 },
          { y: 0.8, rx: B.sh + 0.062 + g, rz: 0.162 + g, z: 0.002, n: 2.7 },
        ],
        at = (y0, y1, g) => [y0, y1].map((y) => ({ y, rx: B.sh + 0.062 + g, rz: 0.162 + g, z: 0.002, n: 2.7 }));
      k.add(loft(body(0), { seg: 24, fold: (a, t) => 1 + 0.03 * t * Math.sin(a * 8) }), L.blouse, {}, o);
      k.add(loft(at(0.86, 0.795, 0.004), { seg: 24 }), L.trim, {}, Object.assign({ edge: 0 }, o));
      k.add(loft(at(0.91, 0.878, 0.004), { seg: 24 }), L.cloth, {}, Object.assign({ edge: 0 }, o));
      // the panel woven for the breast, and a band from it down to the hem
      const front = (y0, y1, a, g) =>
        loft([y0, (y0 + y1) / 2, y1].map((y) => {
          const t = y > 1.22 ? (1.39 - y) / 0.17 : 1;
          return { y, rx: B.sh + 0.05 + 0.008 * t + g, rz: (y > 1.22 ? 0.118 + 0.02 * t : 0.138 + ((1.22 - y) / 0.42) * 0.024) + g, z: 0, n: 2.65 };
        }), { seg: 10, from: -a, to: a }); // prettier-ignore
      const flat = Object.assign({ edge: 0, ink: 0 }, o);
      k.add(front(1.385, 1.17, 0.62, 0.007), L.trim, {}, flat);
      k.add(front(1.36, 1.195, 0.5, 0.01), L.cloth, {}, flat);
      k.add(front(1.31, 1.245, 0.36, 0.013), L.plumes[0] === L.cloth ? L.trim : L.plumes[0], {}, flat);
      k.add(front(1.17, 0.88, 0.16, 0.007), L.trim, {}, flat);
    }
    if (L.outfit === 'plain') {
      // the long end of the hip cloth, hanging in front, with its border
      k.add(loft([{ y: 1.06, rx: 0.058, rz: 0.012, z: 0.122 }, { y: 0.8, rx: 0.064, rz: 0.012, z: 0.178 }, { y: 0.55, rx: 0.07, rz: 0.01, z: 0.196 }], { seg: 10, bottom: true }), L.plumes[0], {}, o); // prettier-ignore
      k.add(PT.box(0.135, 0.045, 0.014), L.trim, { y: 0.585, z: 0.196 }, Object.assign({ ink: 0 }, o));
    }
    if (L.tilma !== undefined) {
      // the cloak: over the left shoulder, under the right arm, its knot on the right
      const ring = (y, x, z, dx, g) => ({ y, rx: x + (g || 0), rz: z + (g || 0), x: dx, z: -0.02 }),
        rows = [
          ring(1.492, 0.08, 0.08, -0.01),
          ring(1.452, B.sh * 0.92 + 0.02, 0.102, 0),
          ring(1.385, B.sh + 0.075, 0.132, 0.01),
          ring(1.18, B.sh + 0.092, 0.17, 0.016),
          ring(0.88, B.sh + 0.108, 0.208, 0.018),
          ring(0.56, B.sh + 0.122, 0.236, 0.02),
        ],
        open = { seg: 26, from: -0.62, to: Math.PI * 2 - 1.75, fold: (a, t) => 1 + 0.07 * t * Math.sin(a * 9 + (L.seed || 0)) };
      k.add(loft(rows, open), L.tilma, {}, o);
      const band = (y0, y1, c) => {
        const f = (y) => (0.88 - y) / 0.32;
        k.add(loft([y0, y1].map((y) => ring(y, B.sh + 0.108 + 0.014 * f(y), 0.208 + 0.028 * f(y), 0.018, 0.005)), Object.assign({}, open, { fold: (a) => open.fold(a, 0.92) })), c, {}, Object.assign({ edge: 0 }, o)); // prettier-ignore
      };
      band(0.64, 0.565, L.tilmaBand);
      if (!Q.lite) band(0.71, 0.685, L.plumes[1]);
      k.add(
        sculpt(10, 6, (x, y, z) => [x * 0.034, y * 0.028, z * 0.03]),
        L.tilma,
        { x: -B.sh * 0.62, y: 1.472, z: 0.052 },
        o,
      );
      for (const e of [-1, 1]) k.add(loft([{ y: 0, rx: 0.012, rz: 0.01 }, { y: -0.11, rx: 0.026, rz: 0.008 }], { seg: 7, bottom: true }), L.tilmaBand, { x: -B.sh * 0.62 + e * 0.02, y: 1.462, z: 0.085, rz: e * 0.3, rx: -0.25 }, o); // prettier-ignore
    }
    if (L.collar) {
      // the collar: rows of short feathers, or a plain woven band
      const n = Q.lite ? 1 : L.collar;
      for (let i = 0; i < n; i++) {
        const g = (L.blouse || L.tilma !== undefined ? 0.016 : 0) + i * 0.03 * (L.collar > 2 ? 1.25 : 1),
          y = 1.492 - i * 0.03;
        k.add(
          loft(
            [
              { y, rx: 0.07 + g, rz: 0.072 + g * 0.8, z: -0.004 },
              { y: y - 0.026, rx: 0.106 + g * 1.3, rz: 0.1 + g * 0.8, z: 0.002 },
              { y: y - 0.052, rx: 0.13 + g * 1.4, rz: 0.114 + g * 0.8, z: 0.006 },
            ],
            { seg: Q.lite ? 16 : 40, fold: (a, t) => 1 + 0.05 * t * Math.sin(a * 20) },
          ),
          [L.trim, L.plumes[0], L.plumes[1]][i % 3],
          { y: 0.004 * (n - i) },
          Object.assign({ edge: 0 }, o),
        );
      }
      if (L.discs && L.collar > 1 && !L.blouse)
        for (let i = 0; i < 5; i++) {
          const a = (i - 2) * 0.34;
          k.add(raw(PT.cyl(0.017, 0.017, 0.01, 10)).rotateX(Math.PI / 2), L.discs, { x: Math.sin(a) * 0.155, y: 1.37 + 0.02 * Math.abs(i - 2), z: 0.156 * Math.cos(a * 0.8), ry: a }, Object.assign({ ink: 0 }, gold)); // prettier-ignore
        }
    }
    // on a cat only the great crest, up between its ears
    if (L.cat) return void (L.crest && warped(perched, () => crest(k, L, T)));
    if (L.discs)
      for (const s of [-1, 1])
        k.add(raw(PT.cyl(0.024, 0.024, 0.014, 12)).rotateZ(Math.PI / 2), L.discs, { x: s * 0.083, y: EYE_Y - 0.036, z: -0.012 }, Object.assign({ gloss: 0.85, ink: 0 }, T.head)); // prettier-ignore
    if (L.fillet)
      // a woven ribbon round the brow, tied behind with two ends
      k.add(loft([{ y: 0.011, rx: 0.099, rz: 0.116 }, { y: -0.011, rx: 0.099, rz: 0.116 }], { seg: 20 }), L.fillet, { y: EYE_Y + 0.066, z: -0.008, rx: -0.06 }, T.head); // prettier-ignore
    if (L.flower)
      // a flower over one ear
      for (let i = 0; i < 6; i++) {
        const a = (i / 5) * Math.PI * 2,
          q = i < 5 ? 0.019 : 0;
        k.add(PT.ball(i < 5 ? 0.0145 : 0.012, 7, 5), i < 5 ? L.flower : 0xf0c040, { x: 0.1 + (i < 5 ? 0 : 0.008), y: EYE_Y + 0.045 + Math.cos(a) * q, z: 0.022 + Math.sin(a) * q }, Object.assign({ ink: 0 }, T.head)); // prettier-ignore
      }
    if (L.tuft)
      // two feathers stuck in the topknot
      for (const e of [-1, 1])
        k.add(plume(0.035, e < 0 ? 0.2 : 0.15), e < 0 ? L.tuft : L.long, { x: 0.012 * e, y: EYE_Y + 0.13, z: -0.075, rz: e * 0.35 - 0.1, rx: -0.45 }, Object.assign({ edge: 0 }, T.head)); // prettier-ignore
    if (L.crest) crest(k, L, T);
  },
};
function crest(k, L, T) {
  // the crest of the one who counts the days: long green feathers over a low crown of gold and short bright ones
  const n = L.crest;
  k.add(loft([{ y: 0.03, rx: 0.1, rz: 0.117 }, { y: -0.012, rx: 0.098, rz: 0.115 }], { seg: 20 }), L.discs || 0xd0a040, { y: EYE_Y + 0.07, z: -0.008, rx: -0.06 }, Object.assign({ gloss: 0.7 }, T.head)); // prettier-ignore
  for (const [row, many, len, w, wide] of [
    [0, n, 0.46, 0.04, 1.12],
    [1, 11, 0.17, 0.036, 1.2],
    [2, 11, 0.105, 0.034, 1.25],
  ])
    for (let i = 0; i < (Q.lite && row ? 5 : many); i++) {
      const a = ((i / ((Q.lite && row ? 5 : many) - 1)) * 2 - 1) * wide,
        l = len * (row ? 1 : 1 - 0.3 * (a / wide) ** 2);
      k.add(
        plume(w * (Q.lite && row ? 2 : 1), l),
        row === 1 ? L.plumes[0] : row === 2 ? L.trim : i % 2 ? L.long : dk(L.long, 0.82),
        { x: Math.sin(a) * 0.088, y: EYE_Y + 0.085 + 0.02 * Math.cos(a), z: -0.045 + row * 0.014, rz: -a, rx: -0.2 },
        Object.assign({ edge: 0 }, T.head),
      );
    }
}
// hair close to the head all round, t thick, cut to a line across the brow
function cap(k, L, o, T, t, low) {
  k.add(
    T.shell(
      (a, y) => y - (Math.abs(a) < 1 ? 0.05 : Math.min(T.hairline(a, 0), low === undefined ? 1 : low)),
      (a, y) => t * (1 + 0.1 * Math.sin(a * 16)),
      { y0: 0.121, y1: -0.088, seg: 34 },
    ),
    L.hair,
    { y: EYE_Y },
    o,
  );
}
const HAIR = {
  // cut straight at the brow and the jaw
  bowl: (k, L, o, T) => cap(k, L, o, T, 0.018, -0.045),
  topknot(k, L, o, T) {
    cap(k, L, o, T, 0.012);
    k.add(
      sculpt(12, 8, (x, y, z) => [x * 0.034, y * 0.05, z * 0.034]),
      L.hair,
      { y: EYE_Y + 0.155, z: -0.04 },
      o,
    );
    k.add(PT.cyl(0.024, 0.028, 0.024, 10), L.trim, { y: EYE_Y + 0.122, z: -0.036 }, o);
  },
  // two braids wound round the head, their ends tucked up over the brow in two soft loops
  wound(k, L, o, T) {
    cap(k, L, o, T, 0.014);
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const t = i / 9,
          a = Math.PI - t * 2.55;
        pts.push([s * Math.sin(a) * 0.092, EYE_Y - 0.02 + t * 0.125, Math.cos(a) * 0.108 - 0.012, 0.018 + 0.004 * (i % 2)]);
      }
      pts.push(
        [s * 0.06, EYE_Y + 0.165, 0.066, 0.027],
        [s * 0.052, EYE_Y + 0.182, 0.04, 0.026],
        [s * 0.03, EYE_Y + 0.15, 0.02, 0.018],
      );
      k.add(tube(pts, { seg: 7, smooth: 1 }), L.hair, {}, o);
      k.add(PT.cyl(0.024, 0.024, 0.016, 10), L.trim, { x: s * 0.062, y: EYE_Y + 0.108, z: 0.078, rx: 0.5, rz: -s * 0.3 }, o);
    }
  },
};
export { HAIR, daykeepers };
