/* What lies about in each country (commission 15): the small things that say where one is, added to those of rocks.js, with how often
   each lies in a land of each climate. T: the tools of furniture.js; r: a die; o: the land's own colours. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { sculpt, tube } from '../shape.js';
import { dk } from '../furniture.js';
import { EXTRA, SCATTER, leafLump } from '../rocks.js';

const none = { edge: 0 },
  bare = { edge: 0, ink: 0 };
/* A ribbed stem along pts [[out, up, radius], ...], in the upright plane that looks toward `a` from (x, z): a dark core, and n
   pale ribs standing out of it, so that it is drawn by its own form. */
function ribbed(T, pts, a, n, c, x, z) {
  const u = Math.cos(a),
    v = Math.sin(a),
    at = (o, y, side) => [(x || 0) + u * o - v * side, y, (z || 0) + v * o + u * side],
    last = pts.length - 1;
  T.p(tube(pts.map(([o, y, q]) => [...at(o, y, 0), q * 0.86]), { seg: 8, smooth: 2 }), dk(c, 0.62), {}, none); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const b = (i / n) * Math.PI * 2,
      line = pts.map(([o, y, q], k) => {
        const p0 = pts[Math.max(0, k - 1)],
          p1 = pts[Math.min(last, k + 1)],
          l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1,
          s = Math.cos(b) * q * 0.88;
        return [...at(o - ((p1[1] - p0[1]) / l) * s, y + ((p1[0] - p0[0]) / l) * s, Math.sin(b) * q * 0.88), k === last ? q * 0.12 : q * 0.21]; // prettier-ignore
      });
    T.p(tube(line, { seg: 3, smooth: 2, exact: true }), dk(c, i % 2 ? 1.08 : 1.18), {}, bare);
  }
}
const star = (T, x, y, z, s, c, n) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283;
    T.p(raw(P.cone(0.32 * s, s, 4).scale(1, 1, 0.4)), c, { x: x + Math.cos(a) * s * 0.35, y: y + s * 0.2, z: z + Math.sin(a) * s * 0.35, rz: -Math.cos(a) * 0.9, rx: Math.sin(a) * 0.9 }, bare); // prettier-ignore
  }
};
Object.assign(SCATTER, {
  // the tall cactus of a desert in a story, but as they are: ribbed, slim, its arms at odd heights
  saguaro(T, r) {
    const G = 0x64925c;
    ribbed(T, [[0, -0.1, 0.13], [0, 0.6, 0.16], [0, 1.7, 0.165], [0, 2.5, 0.14], [0, 2.78, 0.05]], 0, 10, G); // prettier-ignore
    for (const [a, y, l, up] of [[0.2, 1.05, 0.5, 1.15], [3.0, 1.45, 0.42, 0.75], [1.8, 1.75, 0.36, 0.4]]) // prettier-ignore
      ribbed(T, [[0.1, y, 0.075], [l * 0.75, y + 0.02, 0.09], [l, y + 0.24, 0.1], [l, y + up * 0.8, 0.095], [l, y + up, 0.035]], a, 7, G); // prettier-ignore
    star(T, 0, 2.76, 0, 0.12, 0xf4ecd0, 5);
    star(T, Math.cos(0.2) * 0.5, 2.18, Math.sin(0.2) * 0.5, 0.1, 0xf4ecd0, 5);
  },
  // barrel cactuses, sitting together like hedgehogs, each in its hat of flowers
  barrel(T, r) {
    for (const [x, z, s] of [
      [0, 0, 0.34],
      [0.52, 0.16, 0.24],
      [0.1, -0.5, 0.2],
      [-0.42, 0.24, 0.16],
    ]) {
      // prettier-ignore
      const n = 13;
      T.p(
        sculpt(12, 8, (a, b, e) => [a * s * 0.84, s * 0.82 + b * s * 0.92, e * s * 0.84]),
        dk(0x6a8f50, 0.6),
        { x, z },
        none,
      );
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283,
          p = [-0.9, -0.45, 0.1, 0.6, 0.93].map((b) => {
            const w = Math.sqrt(1 - b * b) * s * 0.93;
            return [Math.cos(a) * w, s * 0.82 + b * s * 0.97, Math.sin(a) * w, 0.045 * s + 0.01];
          });
        T.p(tube(p, { seg: 3, smooth: 2, exact: true }), dk(0x7fa35a, i % 2 ? 1 : 1.14), { x, z }, bare);
      }
      star(T, x, s * 1.68, z, s * 0.42, 0xf0823c, 6);
    }
  },
  // a century plant: a rosette of swords, and out of it the one great flower it makes before it dies
  century(T, r) {
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        up = 0.25 + 0.72 * (i / 17),
        l = 0.95 - 0.22 * (i / 17);
      T.p(raw(P.cone(0.1, l, 4).scale(1, 1, 0.42)), dk(0x7f9f92, 0.86 + 0.3 * (i / 17)), { x: Math.cos(a) * l * 0.42 * Math.cos(up), y: 0.06 + l * 0.46 * Math.sin(up + 0.1), z: Math.sin(a) * l * 0.42 * Math.cos(up), rz: -Math.cos(a) * (1.5 - up), rx: Math.sin(a) * (1.5 - up) }, none); // prettier-ignore
    }
    T.p(tube([[0, 0.2, 0, 0.055], [0.05, 1.6, 0, 0.04], [0, 3.1, 0.03, 0.02]], { seg: 5, smooth: 2 }), 0x9a9058, {}, none); // prettier-ignore
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        y = 1.75 + i * 0.155,
        l = 0.5 - i * 0.04;
      T.p(tube([[0.03, y, 0, 0.018], [Math.cos(a) * l, y + 0.12, Math.sin(a) * l, 0.01]], { seg: 3 }), 0x9a9058, {}, bare); // prettier-ignore
      T.p(sculpt(8, 5, (p, q, e) => [p * 0.15, q * 0.06, e * 0.15]), i % 2 ? 0xe2c25a : 0xd4ac48, { x: Math.cos(a) * l, y: y + 0.15, z: Math.sin(a) * l }, none); // prettier-ignore
    }
  },
  // what a million ants have built: red clay, in towers
  termites(T, r) {
    for (const [
      x,
      z,
      h,
      w,
    ] of [[0, 0, 2.1, 0.34], [0.34, 0.14, 1.4, 0.26], [-0.3, 0.2, 1.05, 0.25], [0.05, -0.32, 0.8, 0.24], [-0.42, -0.2, 0.5, 0.18]]) // prettier-ignore
      T.p(
        sculpt(13, 12, (a, b, e) => {
          const t = (b + 1) / 2,
            k = w * (1 - 0.78 * t) * (1 + 0.2 * Math.sin(Math.atan2(e, a) * 4 + t * 4 + x * 9)) + 0.03,
            m = Math.hypot(a, e) || 1,
            cap = t > 0.97 ? 0.3 : 1;
          return [(a / m) * k * cap + 0.06 * Math.sin(t * 6 + z * 5), t * h - 0.1, (e / m) * k * cap];
        }),
        dk(0xb0663c, 0.94 + r() * 0.12),
        { x, z },
        none,
      );
  },
  // a dry weed that has let go of the ground
  tumbleweed(T, r) {
    for (let i = 0; i < 34; i++) {
      // (each twig an arc, somewhere on a ball that is not quite one)
      const u = r() * 6.283,
        v = Math.acos(1 - 2 * r()),
        w = r() * 6.283,
        R = 0.26 + 0.12 * r(),
        A = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)],
        s = Math.hypot(A[0], A[2]) || 1,
        E1 = [A[2] / s, 0, -A[0] / s],
        E2 = [A[1] * E1[2], A[2] * E1[0] - A[0] * E1[2], -A[1] * E1[0]],
        p = [-0.8, -0.27, 0.27, 0.8].map(
          (q) =>
          [0, 1, 2].map((k) => (A[k] * Math.cos(q) + (E1[k] * Math.cos(w) + E2[k] * Math.sin(w)) * Math.sin(q)) * R + (k === 1 ? 0.34 : 0)).concat(0.011), // prettier-ignore
        );
      T.p(tube(p, { seg: 3, exact: true }), [0xb8995c, 0x9a7c48, 0x86693c][i % 3], {}, bare);
    }
  },
  // slag, with the fire not yet out of it
  cinders(T, r) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = 0.1 + 0.17 * Math.sqrt(i) * 1.2,
        s = 0.26 - i * 0.014;
      T.s(raw(sculpt(6, 4, (p, q, e) => [p * s * (1 + 0.25 * Math.sin(q * 9 + i)), q * s * 0.8, e * s])), i % 3 ? 0x2c282b : 0x453d3e, { x: Math.cos(a) * d, y: i < 3 ? 0.2 : 0.06, z: Math.sin(a) * d, ry: a }, { flat: true }); // prettier-ignore
    }
    for (let i = 0; i < 5; i++) {
      const a = 0.7 + i * 1.25;
      T.f(sculpt(5, 3, (p, q, e) => [p * 0.09, q * 0.05, e * 0.045]), i % 2 ? 0xff7a2c : 0xff9a3c, { x: Math.cos(a) * 0.24, y: 0.13, z: Math.sin(a) * 0.24, ry: -a }); // prettier-ignore
    }
  },
  // black glass, where the ground once ran
  obsidian(T, r) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = i ? 0.14 + 0.055 * i : 0,
        h = 0.95 - i * 0.075;
      T.m(raw(P.cone(0.15 - i * 0.007, h, 5).scale(1, 1, 0.6)), i % 3 ? 0x1f1c26 : 0x37323f, { x: Math.cos(a) * d, y: h * 0.4, z: Math.sin(a) * d, rz: -Math.cos(a) * (0.12 + d), rx: Math.sin(a) * (0.12 + d), ry: a }, { flat: true, gloss: 1 }); // prettier-ignore
    }
  },
  // the low red shrubs of the far north, a hand high
  tundra(T, r) {
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        d = 0.27 * Math.sqrt(i);
      leafLump(T, Math.cos(a) * d, 0.02, Math.sin(a) * d, 0.17 + 0.08 * r(), [0x9c3a2c, 0xb4562c, 0x7c2c34, 0xa87c38][i % 4], r);
    }
  },
  // plates of ice stood on end, where the ground froze and had nowhere to go
  icefins(T, r) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = i ? 0.12 + 0.075 * i : 0,
        h = 1.15 - i * 0.1;
      T.m(raw(P.cone(0.3 - i * 0.015, h, 5).scale(1, 1, 0.3)), i % 2 ? 0x8fc0dc : 0xb4dcee, { x: Math.cos(a) * d, y: h * 0.36, z: Math.sin(a) * d, rz: 0.45 * Math.sin(i * 2.1), rx: 0.35 * Math.cos(i * 1.3), ry: a }, { flat: true, gloss: 0.9 }); // prettier-ignore
    }
  },
  // leaves one could shelter under, at the edge of a bog
  umbrellas(T, r) {
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4 + 0.3,
        d = 0.2 + 0.13 * i,
        h = 1.25 - 0.12 * i,
        s = 0.55 - 0.035 * i,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      T.p(tube([[x * 0.2, -0.05, z * 0.2, 0.035], [x * 0.7, h * 0.6, z * 0.7, 0.028], [x, h, z, 0.018]], { seg: 4, smooth: 2 }), 0x6f8a4e, {}, bare); // prettier-ignore
      T.p(
        sculpt(20, 5, (p, q, e) => {
          const b = Math.atan2(e, p),
            m = Math.hypot(p, e),
            w = 1 + 0.13 * Math.cos(b * 7);
          return [p * s * w, (q > 0 ? 0.0 : -0.03) + m * m * 0.2 * s - 0.1 * s + 0.05 * s * Math.cos(b * 7) * m, e * s * w];
        }),
        dk(0x4e8a46, 0.9 + 0.12 * (i % 3)),
        { x, y: h, z, rz: -Math.cos(a) * 0.35, rx: Math.sin(a) * 0.35 },
        none,
      );
    }
  },
});
Object.assign(SCATTER, {
  // heather in flower: a low cushion of wiry stems, purple to the tips
  heather(T, r) {
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4,
        d = 0.24 * Math.sqrt(i),
        s = 0.27 - 0.018 * i;
      T.p(
        sculpt(6, 3, (p, q, e) => [p * s * (1 + 0.12 * Math.sin(e * 9 + i)), Math.max(-0.2, q) * s * 0.7, e * s]),
        [0x5c4a3c, 0x64503f][i % 2],
        { x: Math.cos(a) * d, y: 0.06, z: Math.sin(a) * d },
        none,
      );
      for (let k = 0; k < 6; k++) {
        const b = k * 2.4 + i,
          t = Math.sqrt((k + 0.5) / 6),
          h = 0.2 + 0.1 * r();
        T.p(
          raw(new THREE.ConeGeometry(0.065, h, 3, 1, true)),
          [0x9a5c94, 0xae72a4, 0x844a80][(k + i) % 3],
          {
            x: Math.cos(a) * d + Math.cos(b) * t * s,
            y: 0.06 + s * 0.7 * Math.sqrt(1 - t * t * 0.8) + h * 0.3,
            z: Math.sin(a) * d + Math.sin(b) * t * s,
            rz: -Math.cos(b) * t * 0.6,
            rx: Math.sin(b) * t * 0.6,
          },
          bare,
        );
      }
    }
  },
  // bog cotton: white tufts nodding on thin stalks
  cotton(T, r) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = 0.13 * Math.sqrt(i),
        h = 0.42 + 0.22 * r(),
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      T.p(
        tube(
          [
            [x, -0.05, z, 0.012],
            [x * 1.3, h, z * 1.3, 0.008],
          ],
          { seg: 3 },
        ),
        0x8a8a50,
        {},
        bare,
      );
      T.p(
        sculpt(6, 4, (p, q, e) => [p * 0.055, q * 0.075, e * 0.055]),
        0xe6e2d8,
        { x: x * 1.3 + 0.02, y: h + 0.02, z: z * 1.3 },
        bare,
      );
    }
  },
  // salt, grown into blocks where a pool dried
  saltcrust(T, r) {
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        d = i ? 0.16 + 0.07 * i : 0,
        s = 0.3 - 0.024 * i;
      T.p(
        P.box(s, s * (0.7 + 0.5 * r()), s * 0.9),
        [0xe8e2d8, 0xd8d0c4, 0xe4d2c8][i % 3],
        { x: Math.cos(a) * d, y: s * 0.2, z: Math.sin(a) * d, ry: a, rz: 0.35 * Math.sin(i * 2.1), rx: 0.3 * Math.cos(i * 1.7) },
        none,
      );
    }
  },
  // glasswort: the one plant that likes it, red and jointed
  glasswort(T, r) {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        d = 0.09 * Math.sqrt(i),
        h = 0.2 + 0.14 * r();
      T.p(
        tube(
          [
            [Math.cos(a) * d, -0.03, Math.sin(a) * d, 0.028],
            [Math.cos(a) * d * 1.5, h * 0.6, Math.sin(a) * d * 1.5, 0.034],
            [Math.cos(a) * d * 1.8, h, Math.sin(a) * d * 1.8, 0.012],
          ],
          { seg: 4 },
        ),
        [0xa84438, 0xbc5a40, 0x8c8a4c][i % 3],
        {},
        bare,
      );
    }
  },
});
// names, and how often: as LANDS in rocks.js. 0 takes one of those away.
Object.assign(EXTRA, {
  hot: {
    open: { cactus: 0, saguaro: 0.022, barrel: 0.03, century: 0.018, termites: 0.008, tumbleweed: 0.02 },
    wood: { cactus: 0, saguaro: 0.07, barrel: 0.06, century: 0.03, termites: 0.012 },
  },
  steppe: { open: { tumbleweed: 0.025, century: 0 }, wood: { tumbleweed: 0.03 } },
  ashen: { open: { cinders: 0.05, obsidian: 0.045 }, wood: { cinders: 0.07, obsidian: 0.02 } },
  cold: { open: { tundra: 0.05, icefins: 0.026 }, wood: { tundra: 0.07 } },
  wet: { open: { umbrellas: 0.03 }, wood: { umbrellas: 0.1 } },
  // the three written by hand have all they have from here
  salt: { open: { saltcrust: 0.09, glasswort: 0.09, dry: 0.02 }, wood: { dry: 0.16, glasswort: 0.08, saltcrust: 0.06 } },
  moor: { open: { heather: 0.34, cotton: 0.05 }, wood: { heather: 0.34, fern: 0.06, stump: 0.04, log: 0.04 } },
  taiga: { open: { drift: 0.06, stump: 0.02, log: 0.015 }, wood: { drift: 0.06, stump: 0.08, log: 0.08 } },
});
