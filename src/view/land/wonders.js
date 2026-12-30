/* Models of what grows and stands in the strange countries and in other worlds (commission 15). Which stands where is strange.js.
   Each: { r: metres it needs round it, make(T, c, d, r) }. T: the tools of furniture.js; c: { leaf, stone }, the land's own colours
   (only asked for by those with `own`); d: 1 near, 0 far off (a third of the faces will do); r: a die. All at their true size, foot at 0. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { sculpt, tube } from '../shape.js';
import { dk } from '../furniture.js';
import { mix } from '../plants.js';

const none = { edge: 0 },
  bare = { edge: 0, ink: 0 },
  TAU = Math.PI * 2;
const ball = (T, c, x, y, z, rx, ry, rz, d, o) =>
  T.p(
    sculpt(d ? 12 : 6, d ? 8 : 4, (a, b, e) => [a * rx, b * ry, e * rz]),
    c,
    { x, y, z },
    o || none,
  );
// a lump of rock: planes, not a ball
const rock = (T, c, x, y, z, rx, ry, rz, d, k) =>
  T.p(
    raw(
      sculpt(d ? 9 : 6, d ? 6 : 4, (a, b, e) => {
        const w = 1 + 0.16 * Math.sin(a * 7 + (k || 0)) * Math.cos(e * 5 + b * 4 + (k || 0));
        return [Math.sign(a) * Math.pow(Math.abs(a), 0.75) * rx * w, Math.sign(b) * Math.pow(Math.abs(b), 0.7) * ry, Math.sign(e) * Math.pow(Math.abs(e), 0.75) * rz * w]; // prettier-ignore
      }),
    ),
    c,
    { x, y, z },
    { flat: true, edge: 0 },
  );
const gem = (T, c, x, y, z, w, h, rz, rx, ry, d) => {
  // a crystal: six sides and a slanted point
  const g = raw(P.cyl(w * 0.86, w, h, 6)),
    t = raw(P.cone(w * 0.86, w * 1.5, 6)),
    q = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)),
    up = (l) => new THREE.Vector3(0, l, 0).applyMatrix4(q);
  const a = up(h / 2),
    b = up(h + w * 0.75);
  T.m(g, c, { x: x + a.x, y: y + a.y, z: z + a.z, rx, ry, rz }, { flat: true, gloss: 1 });
  T.m(t, dk(c, 1.12), { x: x + b.x, y: y + b.y, z: z + b.z, rx, ry, rz }, { flat: true, gloss: 1 });
};
const cluster = (T, c, d, n, h, w) => {
  for (let i = 0; i < (d ? n : Math.ceil(n / 2)); i++) {
    const a = i * 2.4,
      o = i ? 0.14 + 0.09 * i : 0,
      k = 1 - i / (n * 1.35);
    gem(T, i % 3 === 1 ? dk(c, 0.82) : i % 3 ? dk(c, 1.12) : c, Math.cos(a) * o * w * 2.2, -0.3, Math.sin(a) * o * w * 2.2, w * (0.5 + 0.5 * k), h * k * k + 0.4, -Math.cos(a) * o * 0.75, Math.sin(a) * o * 0.75, a, d); // prettier-ignore
  }
};

const WONDERS = {
  /* ---------- the strange-hued country ---------- */
  // a tree that could not decide which way was up and settled for round
  coil: {
    r: 3,
    own: true,
    make(T, c, d) {
      const bark = mix(0x6a5470, c.leaf, 0.25),
        pts = [],
        n = d ? 30 : 13;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          a = t * TAU * 2.6,
          o = 0.15 + 1.15 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * 0.9;
        pts.push([Math.cos(a) * o, -0.2 + t * 8.2, Math.sin(a) * o, 0.42 * (1 - t * 0.78)]);
      }
      T.p(tube(pts, { seg: d ? 8 : 4, exact: true }), bark, {}, none);
      // its fronds: each rolled up like a fern's
      for (let j = 0; j < (d ? 11 : 6); j++) {
        const t = 0.42 + (j / (d ? 11 : 6)) * 0.58,
          a = t * TAU * 2.6,
          p = pts[Math.round(t * n)],
          b = a + 0.4 + (j % 2) * 1.2,
          L = [];
        for (let i = 0; i <= (d ? 13 : 7); i++) {
          const u = i / (d ? 13 : 7),
            w = u * 5.4,
            s = 1 - u * 0.86,
            f = 0.9 + Math.sin(w) * s * 0.85,
            h = 0.95 - Math.cos(w) * s * 0.85 - 0.1;
          L.push([
            p[0] + Math.cos(b) * f * (u < 0.01 ? 0 : 1),
            p[1] + h,
            p[2] + Math.sin(b) * f * (u < 0.01 ? 0 : 1),
            0.13 * (1 - u * 0.5),
          ]);
        }
        T.p(tube(L, { seg: d ? 6 : 3, exact: true }), dk(c.leaf, 0.95 + 0.14 * (j % 3)), {}, none);
      }
    },
  },
  // mushrooms one could stable a horse under
  parasol: {
    r: 4,
    own: true,
    make(T, c, d) {
      const hats = [0xc8504a, mix(c.leaf, 0x8a5ab0, 0.55), 0xd89a4a];
      for (const [i, [x, z, h, w]] of [
        [0, 0, 6.4, 2.9],
        [2.7, 1.1, 3.7, 1.7],
        [-1.9, 1.9, 2.3, 1.15],
        [0.7, -2.3, 1.4, 0.75],
      ].entries()) {
        // prettier-ignore
        if (!d && i > 2) break;
        const hat = i === 1 ? hats[1] : hats[0],
          bx = x * 0.12;
        T.p(tube([[x, -0.2, z, w * 0.2], [x + bx, h * 0.45, z, w * 0.13], [x - bx * 0.3, h, z, w * 0.15]], { seg: d ? 10 : 5, smooth: 2 }), 0xe8dcc4, {}, none); // prettier-ignore
        T.p(raw(P.cyl(w * 0.26, w * 0.13, h * 0.05, d ? 12 : 6)), 0xd8c8a8, { x: x + bx * 0.6, y: h * 0.7, z }, none);
        T.p(
          sculpt(d ? 22 : 10, d ? 9 : 5, (a, b, e) => {
            const up = b > -0.15;
            return [a * w, up ? h + 0.42 * w * b : h + w * (-0.06 + 0.22 * (1 + b)) * (1 - Math.hypot(a, e) * 0.9), e * w];
          }),
          hat,
          { x, z },
          { edge: 0, shade: (u) => 0.72 + 0.34 * u },
        );
        if (!d) continue;
        for (let j = 0; j < 22; j++) {
          // gills
          const a = (j / 22) * TAU;
          T.p(raw(P.box(w * 0.66, w * 0.05, 0.03)), 0xd8b8a0, { x: x + Math.cos(a) * w * 0.5, y: h - w * 0.035, z: z + Math.sin(a) * w * 0.5, ry: -a }, bare); // prettier-ignore
        }
        for (let j = 0; j < 12; j++) {
          const a = j * 2.4,
            o = 0.22 + 0.62 * ((j * 0.618) % 1),
            s = w * (0.07 + 0.05 * (j % 3));
          ball(
            T,
            0xf4ead4,
            x + Math.cos(a) * o * w,
            h + 0.42 * w * Math.sqrt(1 - o * o) - 0.01,
            z + Math.sin(a) * o * w,
            s,
            s * 0.3,
            s,
            0,
            bare,
          );
        }
      }
    },
  },
  /* ---------- a glowing country ---------- */
  // a bare tree hung with lights: seeds, that shine to bring the moths
  lightbearer: {
    r: 3,
    make(T, c, d) {
      const bark = 0x4a5a64;
      T.p(tube([[0, -0.2, 0, 0.42], [0.16, 1.6, 0.05, 0.27], [-0.05, 3.4, 0, 0.2], [0.05, 5, 0, 0.1]], { seg: d ? 9 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      for (let i = 0; i < (d ? 12 : 7); i++) {
        const a = i * 2.4,
          y = 2.6 + i * (d ? 0.21 : 0.36),
          l = 2.7 - i * (d ? 0.13 : 0.2),
          X = Math.cos(a) * l,
          Z = Math.sin(a) * l,
          hang = 1.5 + 0.9 * ((i * 0.618) % 1);
        T.p(tube([[0, y - 0.3, 0, 0.1], [X * 0.5, y + 1.0, Z * 0.5, 0.065], [X * 0.95, y + 0.75, Z * 0.95, 0.04], [X, y + 0.75 - hang, Z, 0.014]], { seg: d ? 5 : 3, smooth: d ? 3 : 1 }), bark, {}, none); // prettier-ignore
        T.f(sculpt(d ? 8 : 5, d ? 6 : 4, (p, q, e) => [p * 0.17 * (1 - q * 0.35), q * 0.27, e * 0.17 * (1 - q * 0.35)]), i % 3 ? 0x8af0d0 : 0xd8f8a0, { x: X, y: y + 0.55 - hang, z: Z }); // prettier-ignore
        if (d) ball(T, bark, X, y + 0.82 - hang, Z, 0.1, 0.07, 0.1, 0, bare);
      }
    },
  },
  // small lights in the grass, in rings
  glowcaps: {
    r: 2,
    make(T, c, d) {
      for (let i = 0; i < (d ? 13 : 6); i++) {
        const a = i * (d ? 0.483 : 1.05) + 0.1 * Math.sin(i * 7),
          o = 1.25 + 0.22 * Math.sin(i * 5),
          h = 0.24 + 0.34 * ((i * 0.618) % 1),
          x = Math.cos(a) * o,
          z = Math.sin(a) * o;
        T.p(raw(P.cyl(0.035, 0.05, h + 0.1, 5)), 0xc8dcd0, { x, y: h / 2 - 0.05, z }, bare);
        T.f(sculpt(d ? 9 : 5, 4, (p, q, e) => [p * 0.17, Math.max(-0.15, q) * 0.16, e * 0.17]), i % 4 ? 0x74e4cc : 0xb8f0ff, { x, y: h, z }); // prettier-ignore
      }
    },
  },
  /* ---------- a drowned country ---------- */
  // a tree on stilts, for when the water comes
  stilted: {
    r: 3.5,
    own: true,
    make(T, c, d) {
      const bark = 0x7a6a58,
        leaf = mix(0x4a7a4a, c.leaf, 0.4);
      for (let i = 0; i < (d ? 10 : 6); i++) {
        const a = (i / (d ? 10 : 6)) * TAU + 0.3 * Math.sin(i * 3),
          o = 2.1 + 0.8 * ((i * 0.618) % 1);
        T.p(tube([[0, 3.3, 0, 0.12], [Math.cos(a) * o * 0.6, 2.75, Math.sin(a) * o * 0.6, 0.1], [Math.cos(a) * o * 0.96, 1.2, Math.sin(a) * o * 0.96, 0.085], [Math.cos(a) * o, -0.3, Math.sin(a) * o, 0.07]], { seg: d ? 6 : 3, smooth: d ? 3 : 1 }), bark, {}, none); // prettier-ignore
      }
      T.p(tube([[0, 2.9, 0, 0.3], [0.1, 4.4, 0, 0.24], [0, 5.6, 0.1, 0.13]], { seg: d ? 8 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      for (const [i, [x, y, z, s]] of [
        [0, 6.2, 0, 1.7],
        [1.7, 5.6, 0.6, 1.25],
        [-1.6, 5.5, 0.7, 1.3],
        [0.2, 5.4, -1.7, 1.2],
        [-0.5, 5.3, 1.8, 1.05],
      ].entries()) {
        // prettier-ignore
        T.p(sculpt(d ? 13 : 6, d ? 7 : 4, (a, b, e) => { const w = 1 + 0.12 * Math.sin(a * 6 + e * 5 + i); return [a * s * w, b * s * 0.5 * w, e * s * w]; }), dk(leaf, 1.08 - i * 0.05), { x, y, z }, { edge: 0, shade: (u) => 0.62 + 0.42 * u }); // prettier-ignore
        // what the last flood left in it, hanging
        if (d) for (let j = 0; j < 4; j++) T.p(raw(P.cone(0.05, 0.8 + 0.5 * (j % 2), 4)), 0x8a9a72, { x: x + Math.cos(j * 1.9 + i) * s * 0.75, y: y - 0.65, z: z + Math.sin(j * 1.9 + i) * s * 0.75, rx: Math.PI }, bare); // prettier-ignore
      }
    },
  },
  /* ---------- a sweet-watered country ---------- */
  // blossom, all year
  blossom: {
    r: 3.5,
    make(T, c, d) {
      const bark = 0x5a4242;
      T.p(tube([[0, -0.2, 0, 0.36], [0.24, 1.1, 0.05, 0.25], [-0.05, 2.1, 0, 0.2]], { seg: d ? 9 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      const M = [[0, 4.3, 0, 1.75], [1.75, 3.6, 0.4, 1.35], [-1.7, 3.5, 0.5, 1.4], [0.3, 3.5, -1.75, 1.3], [-0.3, 3.4, 1.8, 1.3], [1.2, 4.3, 1.2, 1.0], [-1.1, 4.4, -1.1, 1.05]]; // prettier-ignore
      for (const [i, [x, y, z, s]] of M.slice(0, d ? 7 : 5).entries()) {
        if (d) T.p(tube([[0, 1.9, 0, 0.13], [x * 0.5, y - 0.95, z * 0.5, 0.09], [x * 0.9, y - 0.2, z * 0.9, 0.04]], { seg: 5, smooth: 2 }), bark, {}, none); // prettier-ignore
        T.p(sculpt(d ? 14 : 7, d ? 8 : 4, (a, b, e) => { const w = 1 + 0.08 * Math.sin(a * 11 + i) * Math.sin(e * 10 + b * 7) + 0.07 * Math.sin(a * 5 + e * 4 + i); return [a * s * w, b * s * 0.66 * w, e * s * w]; }), [0xf0b8c8, 0xf6ccd6, 0xe8a4ba][i % 3], { x, y, z }, { edge: 0, shade: (u) => 0.76 + 0.28 * u }); // prettier-ignore
        if (d)
          for (let j = 0; j < 9; j++) {
            const a = j * 2.4 + i,
              v = 0.75 - j * 0.15,
              q = Math.sqrt(Math.max(0, 1 - v * v));
            ball(
              T,
              0xfbdde4,
              x + Math.cos(a) * q * s * 0.97,
              y + v * s * 0.64,
              z + Math.sin(a) * q * s * 0.97,
              0.2,
              0.13,
              0.2,
              0,
              bare,
            );
          }
      }
      if (!d) return;
      for (let j = 0; j < 46; j++) {
        // and under it, what has fallen
        const a = j * 2.4,
          o = 0.5 + 0.44 * Math.sqrt(j);
        T.p(raw(P.cone(0.09, 0.012, 5)), j % 3 ? 0xf6ccd6 : 0xffeef0, { x: Math.cos(a) * o, y: 0.03, z: Math.sin(a) * o }, bare);
      }
    },
  },
  /* ---------- a parched country, or a dry one ---------- */
  // something very large lay down here, long ago
  ribs: {
    r: 7,
    make(T, c, d) {
      const B = 0xe0d4ba,
        n = d ? 9 : 6;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          x = -4.6 + t * 8.4,
          s = Math.sin((0.18 + t * 0.72) * Math.PI),
          h = 1.6 + 3.1 * s,
          w = 1.0 + 1.55 * s;
        ball(T, dk(B, 0.92), x, 0.25, 0, 0.42, 0.42, 0.36, d);
        for (const e of [-1, 1]) {
          if (e > 0 && i === (d ? 5 : 3)) {
            T.p(tube([[x, 0.3, 0.2, 0.2], [x + 0.1, 0.55, w * 0.8, 0.17], [x + 0.2, 0.95, w * 1.05, 0.1]], { seg: d ? 7 : 4, smooth: 2 }), B, {}, none); // prettier-ignore
            continue; // (one is broken)
          }
          T.p(tube([[x, 0.2, e * 0.2, 0.22], [x + 0.1, h * 0.34, e * w * 1.05, 0.2], [x + 0.15, h * 0.78, e * w * 0.98, 0.15], [x + 0.25, h, e * w * 0.32, 0.06]], { seg: d ? 7 : 4, smooth: d ? 3 : 1 }), dk(B, 0.95 + 0.07 * (i % 2)), {}, none); // prettier-ignore
        }
      }
      // the skull
      T.p(sculpt(d ? 16 : 8, d ? 10 : 6, (a, b, e) => [a * (a > 0 ? 1.9 : 1.0) , b * (0.95 - 0.35 * Math.max(0, a)), e * (0.95 - 0.42 * Math.max(0, a))]), B, { x: 5.4, y: 0.75, rz: -0.14 }, none); // prettier-ignore
      for (const e of [-1, 1]) {
        ball(T, 0x3a3028, 5.75, 1.15, e * 0.7, 0.36, 0.34, 0.2, d, bare);
        T.p(tube([[5.0, 1.3, e * 0.7, 0.24], [4.5, 2.2, e * 1.5, 0.18], [5.0, 3.1, e * 2.0, 0.04]], { seg: d ? 7 : 4, smooth: 2 }), dk(B, 0.86), {}, none); // prettier-ignore
        if (d) for (let j = 0; j < 4; j++) T.p(raw(P.cone(0.09, 0.4, 5)), dk(B, 1.05), { x: 6.2 + j * 0.24, y: 0.16, z: e * (0.52 - j * 0.07), rx: Math.PI }, bare); // prettier-ignore
      }
    },
  },
  /* ---------- a hollow country ---------- */
  // the wind has gone through this stone so long that it has a way through
  arch: {
    r: 6,
    own: true,
    make(T, c, d) {
      const n = d ? 11 : 7;
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          a = t * Math.PI,
          w = 1.75 - 0.72 * Math.sin(a);
        rock(T, dk(c.stone, 0.9 + 0.14 * ((i * 0.618) % 1)), Math.cos(a) * 4.1, Math.sin(a) * 5.3 + 0.1, 0.35 * Math.sin(t * 9), w, w * 0.92, w * 0.95, d, i); // prettier-ignore
      }
      if (d) for (const [x, z, s] of [[2.4, 2.4, 0.8], [-5.4, 1.4, 0.7], [5.9, -0.8, 0.6]]) rock(T, dk(c.stone, 0.92), x, 0.1, z, s, s * 0.7, s, d, x); // prettier-ignore
    },
  },
  // a stone like a flute stood on end
  flute: {
    r: 2.5,
    own: true,
    make(T, c, d) {
      T.p(raw(sculpt(d ? 13 : 7, d ? 13 : 6, (a, b, e) => { const t = (b + 1) / 2, m = Math.hypot(a, e) || 1, w = (1.15 - 0.55 * t + 0.13 * Math.sin(t * 13)) * Math.min(1, (1 - t) * 9 + 0.45); return [(a / m) * w * (m > 0.05 ? 1 : 0) + 0.3 * Math.sin(t * 3), t * 6.6 - 0.2, (e / m) * w * 0.8 * (m > 0.05 ? 1 : 0)]; })), c.stone, {}, { flat: true, edge: 0 }); // prettier-ignore
      for (const [y, s, e] of [[1.7, 0.34, 1], [3.0, 0.4, 1], [4.2, 0.3, 1], [5.2, 0.24, 1], [2.4, 0.36, -1], [3.7, 0.32, -1]]) // prettier-ignore
        T.p(sculpt(d ? 10 : 6, d ? 7 : 4, (a, b, q) => [a * s, b * s * 1.25, q * 0.16]), 0x1c1a20, { x: 0.3 * Math.sin((y / 6.6) * 3), y, z: e * (0.89 - 0.44 * (y / 6.6) + 0.1 * Math.sin((y / 6.6) * 13)) }, bare); // prettier-ignore
    },
  },
  /* ---------- a hallowed country ---------- */
  // a ring of stones round a tree with ribbons in it: somebody still comes
  ring: {
    r: 7,
    own: true,
    make(T, c, d, r) {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          h = 2.3 + 0.9 * ((i * 0.618) % 1),
          x = Math.cos(a) * 5.3,
          z = Math.sin(a) * 5.3;
        if (i === 4) {
          rock(T, c.stone, x, 0.2, z, 0.7, 0.4, 1.7, d, 2);
          continue;
        } // (one lies down) // prettier-ignore
        T.p(raw(sculpt(d ? 8 : 5, d ? 7 : 4, (p, q, e) => { const w = 1 - 0.22 * q; return [Math.sign(p) * Math.pow(Math.abs(p), 0.5) * 0.32 * w, Math.sign(q) * Math.pow(Math.abs(q), 0.6) * h * 0.55 + 0.05 * Math.sin(e * 3), Math.sign(e) * Math.pow(Math.abs(e), 0.5) * 0.66 * w]; })), dk(c.stone, 0.95 + 0.12 * (i % 3)), { x, y: h * 0.48, z, ry: -a, rz: 0.07 * Math.sin(i * 5) }, { flat: true, edge: 0 }); // prettier-ignore
        if (d)
          T.m(
            raw(P.cyl(0.02, 0.24, 0.02, 12)),
            0xd8b24a,
            { x: Math.cos(a) * 4.93, y: h * 0.66, z: Math.sin(a) * 4.93, rz: Math.PI / 2, ry: -a },
            bare,
          ); // a sun, cut in the inner side and gilded // prettier-ignore
      }
      const bark = 0x8a7a66;
      T.p(tube([[0, -0.2, 0, 0.42], [0.12, 1.3, 0, 0.27], [0, 2.6, 0.05, 0.19]], { seg: d ? 9 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      const inks = [0xc84a3a, 0xe0b040, 0x3a78a8, 0xf0e8d8, 0x5a9a5a];
      for (let i = 0; i < (d ? 9 : 5); i++) {
        const a = i * 2.4,
          l = 1.7 + 0.5 * (i % 2),
          x = Math.cos(a) * l,
          z = Math.sin(a) * l,
          y = 3.5 + 0.24 * i;
        T.p(tube([[0, 2.3, 0, 0.1], [x * 0.5, y - 0.4, z * 0.5, 0.07], [x, y, z, 0.03]], { seg: d ? 5 : 3, smooth: 2 }), bark, {}, none); // prettier-ignore
        T.p(sculpt(d ? 11 : 6, d ? 6 : 4, (p, q, e) => { const w = 1 + 0.12 * Math.sin(p * 7 + e * 6 + i); return [p * w, q * 0.55 * w, e * w]; }), i % 3 ? 0xd8b858 : 0xe6cc74, { x, y: y + 0.3, z }, { edge: 0, shade: (u) => 0.72 + 0.32 * u }); // prettier-ignore
        for (let j = 0; j < (d ? 3 : 1); j++) T.c(raw(P.box(0.11, 1.0 + 0.3 * j, 0.015)), inks[(i + j) % 5], { x: x * (0.55 + 0.2 * j), y: y - 0.75, z: z * (0.55 + 0.2 * j), ry: a + j }, bare); // prettier-ignore
      }
    },
  },
  /* ---------- a silent country ---------- */
  // stones a little too much like people, all of them looking the same way
  watchers: {
    r: 4,
    turn: 0.6,
    own: true,
    make(T, c, d) {
      const col = mix(c.stone, 0xc8c4bc, 0.45);
      for (let i = 0; i < (d ? 8 : 6); i++) {
        const x = ((i % 4) - 1.5) * 1.75 + 0.5 * Math.sin(i * 4),
          z = (i > 3 ? 1.5 : -0.9) + 0.6 * Math.cos(i * 7),
          h = (1.6 + 0.75 * ((i * 0.618) % 1)) / 2,
          tone = dk(col, 0.92 + 0.14 * (i % 3)),
          lean = 0.03 * Math.sin(i * 9);
        // a robe of stone, narrow shoulders, and a head bent a little forward
        T.p(tube([[x, -0.3, z, 0.46 * h], [x, 0.5 * h, z, 0.4 * h], [x + lean, 1.15 * h, z, 0.33 * h], [x + lean, 1.42 * h, z + 0.02, 0.27 * h], [x + lean, 1.52 * h, z + 0.05, 0.13 * h]], { seg: d ? 9 : 5, exact: true }), tone, {}, { flat: true, edge: 0 }); // prettier-ignore
        T.p(sculpt(d ? 10 : 6, d ? 8 : 5, (a, b, e) => [a * 0.19 * h, b * 0.27 * h, e * 0.21 * h]), tone, { x: x + lean, y: 1.75 * h, z: z + 0.1 * h, rx: 0.2 }, { edge: 0 }); // prettier-ignore
        // no face; only where one would be, a hollow
        if (d) T.p(sculpt(8, 6, (a, b, e) => [a * 0.12 * h, b * 0.17 * h, e * 0.05]), 0x2c2a2c, { x: x + lean, y: 1.73 * h, z: z + 0.28 * h, rx: 0.2 }, bare); // prettier-ignore
      }
    },
  },
  /* ---------- a bitter country ---------- */
  // sulphur, in a crust and in crystals, round something that still breathes
  sulphur: {
    r: 3.8,
    make(T, c, d) {
      // a mound in dripping steps, its mouth full of green water, and yellow needles standing all over it
      for (const [h, w, q] of [[0.55, 3.4, 0xb8a040], [1.25, 2.5, 0xd8c050], [2.0, 1.7, 0xe8d468], [2.8, 1.05, 0xf2e488]])
        T.p(raw(sculpt(d ? 18 : 9, d ? 7 : 4, (a, b, e) => { const m = Math.hypot(a, e) || 1, an = Math.atan2(e, a), k = w * (1 + 0.1 * Math.sin(an * 4 + h * 3) + 0.05 * Math.sin(an * 9 + h)) * (b > 0 ? 1 : 1 - 0.18 * b); return b > 0 ? [a * k, h + 0.06 * (1 - m), e * k] : [(a / m) * k * (m < 0.05 ? 0 : 1), h + b * (h > 1 ? 0.8 : 1.4), (e / m) * k * (m < 0.05 ? 0 : 1)]; })), q, {}, { flat: true, edge: 0 }); // prettier-ignore
      T.p(raw(P.cyl(0.72, 0.72, 0.06, d ? 14 : 8)), 0x6ab890, { y: 2.9 }, bare);
      T.p(raw(P.cyl(0.4, 0.4, 0.06, d ? 12 : 7)), 0x3a8a78, { y: 2.96 }, bare);
      for (let i = 0; i < (d ? 22 : 10); i++) {
        const a = i * 2.4,
          k = i % 3,
          o = [3.0, 2.1, 1.4][k] * (0.93 + 0.08 * Math.sin(i * 5)),
          y = [0.5, 1.2, 1.95][k];
        gem(T, [0xf0dc5a, 0xe0c23a, 0xf6ec98][i % 3], Math.cos(a) * o, y, Math.sin(a) * o, 0.13 + 0.05 * (i % 4), 0.6 + 0.9 * ((i * 0.618) % 1), -Math.cos(a) * 0.45, Math.sin(a) * 0.45, a, d); // prettier-ignore
      }
    },
  },
  /* ---------- a teeming country ---------- */
  // a tree with more tenants than leaves
  hivetree: {
    r: 3,
    own: true,
    make(T, c, d) {
      const bark = 0x6a5440;
      T.p(tube([[0, -0.2, 0, 0.55], [0.1, 1.8, 0, 0.36], [-0.1, 3.8, 0.1, 0.27], [0, 5.6, 0, 0.12]], { seg: d ? 9 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      for (let i = 0; i < (d ? 8 : 5); i++) {
        const a = i * 2.4,
          y = 2.9 + i * 0.36,
          l = 2.3 - i * 0.1,
          x = Math.cos(a) * l,
          z = Math.sin(a) * l;
        T.p(tube([[0, y - 0.4, 0, 0.16], [x * 0.55, y + 0.25, z * 0.55, 0.11], [x * 1.15, y + 0.45, z * 1.15, 0.04]], { seg: d ? 6 : 3, smooth: 2 }), bark, {}, none); // prettier-ignore
        T.p(sculpt(d ? 10 : 6, d ? 6 : 4, (p, q, e) => { const w = 1 + 0.13 * Math.sin(p * 7 + e * 5 + i); return [p * 0.95 * w, q * 0.5 * w, e * 0.95 * w]; }), dk(c.leaf, 0.95 + 0.1 * (i % 3)), { x: x * 1.05, y: y + 0.85, z: z * 1.05 }, { edge: 0, shade: (u) => 0.66 + 0.38 * u }); // prettier-ignore
        // hives like baskets, nests like bottles
        const s = 0.42 + 0.1 * (i % 3);
        T.p(
          tube(
            [
              [x * 0.8 + 0.05, y + 0.4, z * 0.8, 0.02],
              [x * 0.8, y - 0.1, z * 0.8, 0.02],
            ],
            { seg: 3 },
          ),
          bark,
          {},
          bare,
        );
        T.p(sculpt(d ? 11 : 6, d ? 9 : 4, (p, q, e) => { const w = 1 + (d ? 0.07 * Math.sin(q * 20) : 0) - 0.25 * q; return [p * s * w, q * s * 1.45, e * s * w]; }), i % 2 ? 0xd8a848 : 0xb89468, { x: x * 0.8, y: y - 0.55, z: z * 0.8 }, none); // prettier-ignore
        if (d) ball(T, 0x2c2018, x * 0.8 + Math.cos(a) * s * 1.02, y - 0.75, z * 0.8 + Math.sin(a) * s * 1.02, 0.11, 0.11, 0.11, 0, bare); // prettier-ignore
      }
    },
  },
  /* ---------- a heavy country ---------- */
  // round stones that have sunk by their own weight, and the ground cracked round them
  sunken: {
    r: 4,
    own: true,
    make(T, c, d) {
      for (const [i, [x, z, s, up]] of [
        [0, 0, 2.3, 0.5],
        [3.3, 1.3, 1.25, 0.25],
        [-2.6, 2.4, 0.95, 0.35],
      ].entries()) {
        // prettier-ignore
        T.p(raw(sculpt(d ? 17 : 9, d ? 11 : 6, (a, b, e) => [a * s, b * s, e * s])), dk(mix(c.stone, 0x3c3a48, 0.55), 1 - i * 0.05), { x, y: s * up, z }, { edge: 0 }); // prettier-ignore
        if (d) T.m(raw(new THREE.TorusGeometry(s * 1.004, 0.05, 5, 26)), 0x9a8ac0, { x, y: s * up, z, rx: 1.3 + i * 0.4, ry: i }, bare); // prettier-ignore
        for (let j = 0; j < (d ? 9 : 5); j++) {
          // the earth pushed up round it, in plates
          const a = (j / (d ? 9 : 5)) * TAU + i;
          T.p(raw(P.box(s * 0.62, 0.16, s * 0.5)), dk(c.stone, 0.78), { x: x + Math.cos(a) * s * 1.12, y: 0.1, z: z + Math.sin(a) * s * 1.12, ry: -a, rz: -0.42 }, { flat: true, edge: 0 }); // prettier-ignore
        }
      }
    },
  },
  /* ---------- a burned country ---------- */
  // of a farm, the fire leaves the chimney
  hearthstack: {
    r: 4,
    make(T, c, d) {
      const S = 0x6a5e58;
      T.s(P.box(1.5, 1.7, 1.1), S, { y: 0.75 });
      T.s(P.box(0.85, 3.6, 0.75), dk(S, 0.92), { y: 3.2, rz: 0.025 });
      T.s(P.box(1.05, 0.2, 0.95), dk(S, 0.8), { y: 5.0, x: -0.04 });
      T.p(P.box(0.8, 0.8, 0.2), 0x17110f, { y: 0.55, z: 0.5 }, bare);
      T.s(P.box(1.7, 0.18, 0.4), dk(S, 1.15), { y: 1.15, z: 0.6 });
      for (const [x, z, h, w, e] of [[-2.6, 0.2, 0.9, 0.3, 2.4], [0.4, 3.0, 0.55, 3.6, 0.3], [2.7, 1.2, 1.25, 0.3, 1.5]]) T.s(P.box(w, h, e), dk(S, 0.86), { x, y: h / 2 - 0.1, z }); // prettier-ignore
      for (let i = 0; i < (d ? 5 : 2); i++) T.w(raw(P.box(0.2, 0.2, 2.6 - i * 0.3)), 0x1f1a19, { x: -1.3 + i * 0.8, y: 0.45 + 0.2 * (i % 2), z: 1.5, rx: 0.3 - i * 0.12, ry: i * 0.5 }, { edge: 0 }); // prettier-ignore
    },
  },
  /* ---------- a rich country ---------- */
  // an orchard nobody planted, so full that it leans
  golden: {
    r: 3.5,
    make(T, c, d) {
      const bark = 0x6a4e38;
      T.p(tube([[0, -0.2, 0, 0.36], [0.3, 1.2, 0, 0.27], [0.1, 2.3, 0, 0.2]], { seg: d ? 9 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
      for (const [i, [x, y, z, s]] of [
        [0, 3.7, 0, 1.6],
        [1.5, 3, 0.5, 1.2],
        [-1.4, 3, 0.4, 1.25],
        [0.2, 2.9, -1.5, 1.15],
        [0, 2.9, 1.5, 1.15],
      ].entries()) {
        // prettier-ignore
        if (d) T.p(tube([[0.1, 2, 0, 0.12], [x * 0.7, y - 0.6, z * 0.7, 0.05]], { seg: 5 }), bark, {}, none);
        T.p(sculpt(d ? 13 : 7, d ? 7 : 4, (a, b, e) => { const w = 1 + 0.1 * Math.sin(a * 7 + e * 6 + i); return [a * s * w, b * s * 0.75 * w, e * s * w]; }), dk(0x5a8a3e, 0.95 + 0.07 * (i % 3)), { x, y, z }, { edge: 0, shade: (u) => 0.66 + 0.38 * u }); // prettier-ignore
        for (let j = 0; j < (d ? 9 : 4); j++) {
          const a = j * 2.4 + i,
            v = 0.35 - j * (d ? 0.13 : 0.25),
            q = Math.sqrt(1 - v * v);
          T.m(sculpt(d ? 8 : 5, d ? 6 : 4, (p, w, e) => [p * 0.17, w * 0.18, e * 0.17]), j % 4 ? 0xf0b83a : 0xe88a2c, { x: x + Math.cos(a) * q * s, y: y + v * s * 0.75, z: z + Math.sin(a) * q * s }, bare); // prettier-ignore
        }
      }
      if (d) for (let j = 0; j < 9; j++) ball(T, 0xe0a030, Math.cos(j * 2.4) * (0.8 + 0.2 * j), 0.12, Math.sin(j * 2.4) * (0.8 + 0.2 * j), 0.15, 0.15, 0.15, 0, bare); // prettier-ignore
    },
  },
  /* ---------- a great-wooded country ---------- */
  // the tree the others are the children of; there is a way in between its roots
  colossus: {
    r: 8,
    own: true,
    make(T, c, d) {
      const bark = 0x6a5844,
        N = d ? 9 : 6;
      T.p(sculpt(d ? 26 : 11, d ? 16 : 7, (a, b, e) => {
        const t = (b + 1) / 2, m = Math.hypot(a, e) || 1, an = Math.atan2(e, a),
          foot = Math.pow(1 - Math.min(1, t * 4.4), 2),
          w = (2.5 - 1.25 * t) * (1 + 0.05 * Math.sin(an * 13 + t * 6)) + foot * (1.6 + 1.5 * Math.max(0, Math.cos(an * N * 0.5) * Math.cos(an * N * 0.5)));
        return [(a / m) * w * (m > 0.02 ? 1 : 0), t * 31 - 0.6, (e / m) * w * (m > 0.02 ? 1 : 0)];
      }), bark, {}, { edge: 0, shade: (u) => 0.75 + 0.3 * u }); // prettier-ignore
      // the way in
      T.p(sculpt(d ? 12 : 7, d ? 10 : 5, (a, b, e) => [a * (0.95 - 0.35 * b), b * 1.75, e * 0.7]), 0x181210, { y: 1.25, z: 3.25 }, bare); // prettier-ignore
      for (let i = 0; i < (d ? 12 : 6); i++) {
        // shelves of fungus, like steps
        const a = 0.7 + i * 0.52,
          y = 2.6 + i * 0.95;
        T.p(sculpt(d ? 12 : 6, 5, (p, q, e) => [p * 0.95, q * 0.17, e * 0.75]), i % 2 ? 0xd8a864 : 0xe6c890, { x: Math.sin(a) * (2.75 - i * 0.035), y, z: Math.cos(a) * (2.75 - i * 0.035), ry: a }, none); // prettier-ignore
      }
      const M = [[0, 34, 0, 7.4], [6.6, 29.5, 1.5, 5.2], [-6.2, 30, 2.4, 5.4], [1.2, 29, -6.6, 5.1], [-1.6, 28.4, 6.8, 4.9], [4.6, 33, -3.4, 4.6], [-4.4, 34, -3, 4.6]]; // prettier-ignore
      for (const [i, [x, y, z, s]] of M.slice(0, d ? 7 : 5).entries()) {
        T.p(tube([[0, 23 + (i % 3), 0, 0.85], [x * 0.55, y - 3.6, z * 0.55, 0.55], [x * 0.9, y - 1, z * 0.9, 0.2]], { seg: d ? 7 : 4, smooth: 2 }), bark, {}, none); // prettier-ignore
        T.p(sculpt(d ? 17 : 9, d ? 9 : 5, (a, b, e) => { const w = 1 + 0.09 * Math.sin(a * 8 + i) * Math.sin(e * 7 + b * 5) + 0.08 * Math.sin(a * 5 + e * 4 + i); return [a * s * w, b * s * 0.56 * w, e * s * w]; }), dk(c.leaf, 0.94 + 0.09 * (i % 3)), { x, y, z }, { edge: 0, shade: (u) => 0.6 + 0.42 * u }); // prettier-ignore
      }
      if (d) for (let i = 0; i < 9; i++) T.p(tube([[Math.sin(i * 0.7) * 5.5, 28, Math.cos(i * 0.7) * 5.5, 0.05], [Math.sin(i * 0.7) * 5.2, 19 - (i % 3) * 2.5, Math.cos(i * 0.7) * 5.2, 0.05], [Math.sin(i * 0.7) * 5.4, 11 - (i % 4) * 2, Math.cos(i * 0.7) * 5.4, 0.03]], { seg: 3, smooth: 2 }), 0x5a7a40, {}, bare); // prettier-ignore
    },
  },
};
export { WONDERS, ball, bare, cluster, gem, none, rock, TAU };
