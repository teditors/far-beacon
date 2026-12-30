/* More models for strange.js (commission 15): what stands in other worlds, and on the odd grounds of this one (hot springs, plains
   of glass, salt, bog, meadow, ash, a frozen lake). Built as those of wonders.js, and added to them. `up`: it floats (metres). */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { sculpt, tube } from '../shape.js';
import { dk } from '../furniture.js';
import { mix } from '../plants.js';
import { TAU, WONDERS, ball, bare, cluster, gem, none, rock } from './wonders.js';

Object.assign(WONDERS, {
  /* ---------- other worlds ---------- */
  // a tree of glass: it rings when the wind is up
  glasstree: {
    r: 3,
    make(T, c, d) {
      const G = 0x9adcd4;
      T.m(tube([[0, -0.2, 0, 0.3], [0.1, 1.6, 0, 0.2], [-0.05, 3.4, 0, 0.14], [0, 5.2, 0, 0.05]], { seg: 5, exact: true }), dk(G, 0.8), {}, { flat: true, gloss: 1 }); // prettier-ignore
      for (let i = 0; i < (d ? 13 : 7); i++) {
        const a = i * 2.4,
          y = 1.9 + i * (d ? 0.26 : 0.46),
          l = 2.0 - i * (d ? 0.115 : 0.2);
        T.m(tube([[0, y - 0.35, 0, 0.07], [Math.cos(a) * l, y + 0.35, Math.sin(a) * l, 0.03]], { seg: 4, exact: true }), G, {}, { flat: true, gloss: 1 }); // prettier-ignore
        for (let j = 0; j < (d ? 4 : 2); j++) {
          const u = 0.45 + j * (d ? 0.19 : 0.45);
          T.m(raw(new THREE.OctahedronGeometry(0.34, 0).scale(0.5, 1.25, 0.24)), [0xb8f0e4, 0x8ad0e8, 0xd8c8f4, 0xf4d8e4][(i + j) % 4], { x: Math.cos(a) * l * u, y: y + 0.3 * u - 0.45 + 0.75 * (j % 2), z: Math.sin(a) * l * u, ry: a + j, rz: 0.2 }, { flat: true, gloss: 1 }); // prettier-ignore
        }
      }
    },
  },
  prisms: { r: 4, make: (T, c, d) => cluster(T, 0x8ed4dc, d, 11, 5.4, 0.62) },
  // land that has forgotten to come down, with its roots hanging out
  skyisle: {
    r: 0,
    up: [16, 34],
    own: true,
    make(T, c, d) {
      T.p(raw(sculpt(d ? 17 : 9, d ? 10 : 6, (a, b, e) => { const m = Math.hypot(a, e), an = Math.atan2(e, a), w = 1 + 0.13 * Math.sin(an * 3 + 1) + 0.07 * Math.sin(an * 7); return b > 0.05 ? [a * 5 * w, 0.5 * b, e * 5 * w] : [a * 5 * w, b * (4.6 + 1.3 * Math.sin(an * 5)) * (1 - 0.35 * m) - 0.1, e * 5 * w]; })), dk(c.stone, 0.95), {}, { flat: true, edge: 0 }); // prettier-ignore
      T.p(sculpt(d ? 17 : 9, 5, (a, b, e) => { const an = Math.atan2(e, a), w = 1.03 + 0.13 * Math.sin(an * 3 + 1) + 0.07 * Math.sin(an * 7); return [a * 5 * w, 0.42 + 0.34 * b, e * 5 * w]; }), dk(c.leaf, 1.1), {}, none); // prettier-ignore
      for (const [x, z, s] of [
        [0.6, 0.4, 1.7],
        [-1.9, 1.0, 1.15],
        [1.5, -2.0, 1.0],
      ]) {
        T.p(
          tube(
            [
              [x, 0.3, z, 0.17 * s],
              [x + 0.2, 1.5 * s, z, 0.1 * s],
            ],
            { seg: 5 },
          ),
          0x6a5444,
          {},
          none,
        );
        T.p(sculpt(d ? 12 : 6, d ? 7 : 4, (a, b, e) => { const w = 1 + 0.12 * Math.sin(a * 6 + e * 5 + x); return [a * s * w, b * s * 0.8 * w, e * s * w]; }), dk(c.leaf, 0.9), { x: x + 0.2, y: 2.2 * s, z }, { edge: 0, shade: (u) => 0.66 + 0.38 * u }); // prettier-ignore
      }
      if (d) for (let i = 0; i < 12; i++) { const a = i * 2.4, o = 0.7 + 0.28 * i; T.p(tube([[Math.cos(a) * o, -1.4, Math.sin(a) * o, 0.09], [Math.cos(a) * o * 1.05, -4 - (i % 3), Math.sin(a) * o, 0.05], [Math.cos(a) * o * 0.9, -6 - (i % 4) * 1.2, Math.sin(a) * o * 1.1, 0.02]], { seg: 4, smooth: 2 }), 0x7a6650, {}, none); } // prettier-ignore
    },
  },
  // a needle, and nothing at all to say why
  gnomon: {
    r: 3,
    make(T, c, d) {
      T.m(raw(P.cone(1.15, 27, 4)), 0x2a2834, { y: 13.3, ry: 0.6 }, { flat: true, gloss: 0.8 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        T.p(P.box(i % 3 ? 0.35 : 0.6, 0.25, i % 3 ? 0.9 : 1.5), i % 3 ? 0x8a8494 : 0xd8b45a, { x: Math.cos(a) * 7, y: 0.05, z: Math.sin(a) * 7, ry: Math.PI / 2 - a }, none); // prettier-ignore
      }
    },
  },
  // stairs, a landing, a door; and the other side of the door is this side
  doorway: {
    r: 4,
    make(T, c, d) {
      const S = 0xc8bca8;
      for (let i = 0; i < 9; i++) T.s(P.box(2.3 + (8 - i) * 0.05, 1.5 + i * 0.36, 0.62), dk(S, 0.92 + 0.08 * (i % 2)), { y: -0.47 + i * 0.18, z: 3.4 - i * 0.58, rz: 0.02 * Math.sin(i * 4) }); // prettier-ignore
      T.s(P.box(2.7, 0.4, 2.0), S, { y: 3.32, z: -2.4 });
      if (d) for (const [x, y, z, s] of [[0.7, 1.7, -2.6, 0.45], [-0.8, 0.9, -2.0, 0.35], [0.2, 2.3, -1.9, 0.3]]) rock(T, dk(S, 0.85), x, y, z, s, s * 0.8, s, d, x); // prettier-ignore
      for (const e of [-1, 1]) T.w(P.box(0.24, 2.7, 0.3), 0x6a4a34, { x: e * 0.78, y: 4.85, z: -2.5 });
      T.w(P.box(1.95, 0.28, 0.36), 0x6a4a34, { y: 6.3, z: -2.5 });
      T.w(P.box(1.28, 2.55, 0.09), 0x3f6f8a, { x: 0.32, y: 4.82, z: -2.08, ry: -0.72 });
      T.m(
        sculpt(7, 5, (a, b, e) => [a * 0.08, b * 0.08, e * 0.08]),
        0xe0b850,
        { x: 0.72, y: 4.8, z: -1.6 },
        bare,
      );
      T.f(P.box(1.3, 2.5, 0.02), 0xf6e4b0, { y: 4.82, z: -2.56 });
    },
  },
  // a tree with its roots in the air and its leaves on the ground; it seems well
  upsidedown: {
    r: 4,
    own: true,
    make(T, c, d) {
      const bark = 0x7a604a;
      T.p(
        tube(
          [
            [0, 0.7, 0, 0.2],
            [0.12, 2.5, 0, 0.3],
            [-0.05, 4.6, 0, 0.5],
          ],
          { seg: d ? 9 : 4, smooth: 2 },
        ),
        bark,
        {},
        none,
      );
      for (let i = 0; i < (d ? 11 : 6); i++) {
        const a = i * 2.4,
          l = 1.7 + 0.9 * ((i * 0.618) % 1);
        T.p(tube([[0, 4.2, 0, 0.32], [Math.cos(a) * l * 0.55, 5.2 + 0.2 * (i % 3), Math.sin(a) * l * 0.55, 0.19], [Math.cos(a) * l, 6.3 + 0.35 * (i % 4), Math.sin(a) * l, 0.09], [Math.cos(a + 0.4) * l * 1.35, 7.0 + 0.5 * (i % 3), Math.sin(a + 0.4) * l * 1.35, 0.02]], { seg: d ? 6 : 3, smooth: 2 }), dk(bark, 0.95 + 0.08 * (i % 3)), {}, none); // prettier-ignore
      }
      for (const [i, [x, y, z, s]] of [[0, 0.8, 0, 1.7], [1.7, 0.5, 0.4, 1.2], [-1.5, 0.5, 0.9, 1.25], [0.2, 0.45, -1.7, 1.15]].entries()) T.p(sculpt(d ? 13 : 7, d ? 7 : 4, (a, b, e) => { const w = 1 + 0.11 * Math.sin(a * 7 + e * 6 + i); return [a * s * w, Math.max(-0.5, b) * s * 0.75 * w, e * s * w]; }), dk(c.leaf, 0.95 + 0.08 * (i % 3)), { x, y, z }, { edge: 0, shade: (u) => 0.7 + 0.35 * u }); // prettier-ignore
    },
  },
  // a small moon. It has come down to rest, or been put down
  moonlet: {
    r: 6,
    make(T, c, d) {
      const M = 0xf0e2bc;
      T.p(sculpt(d ? 26 : 12, d ? 17 : 8, (a, b, e) => {
        let w = 1;
        for (const [x, y, z, q] of [[0.7, 0.5, 0.5, 0.36], [-0.5, 0.2, 0.84, 0.3], [0.1, 0.9, -0.42, 0.33], [-0.9, 0.35, -0.2, 0.28], [0.6, -0.1, -0.79, 0.34], [0.25, 0.1, 0.96, 0.2]]) { const l = Math.hypot(a - x, b - y, e - z) / q; if (l < 1) w -= 0.055 * (1 - l * l); else if (l < 1.25) w += 0.012; } // prettier-ignore
        return [a * 4.6 * w, b * 4.6 * w, e * 4.6 * w];
      }), M, { y: 3.7 }, { edge: 0, shade: (u) => 0.8 + 0.24 * u }); // prettier-ignore
      ball(T, 0x8d84a4, 0, 3.7, 0, 4.47, 4.47, 4.47, 0, bare); // darker within: it shows where the craters are deep
      T.w(raw(P.box(0.09, 5.4, 0.09)), 0x8a6a48, { x: 4.6, y: 2.6, z: 1.8, rz: 0.3 }, none); // a ladder has been leant on it
      T.w(raw(P.box(0.09, 5.4, 0.09)), 0x8a6a48, { x: 4.4, y: 2.6, z: 2.5, rz: 0.3 }, none);
      for (let i = 0; i < 9; i++) T.w(raw(P.box(0.07, 0.07, 0.78)), 0x9a7a54, { x: 5.2 - i * 0.165, y: 0.35 + i * 0.55, z: 2.15, ry: 0.27 }, bare); // prettier-ignore
    },
  },
  // of whatever this was, one hand is still above the ash
  hand: {
    r: 5,
    own: true,
    make(T, c, d) {
      const S = mix(c.stone, 0x8a827c, 0.5),
        fing = (x, z, l, w, b, o) =>
          T.p(tube([[x, 3.2, z, w], [x * 1.18, 3.2 + l * 0.42, z + b * 0.5, w * 0.95], [x * 1.3, 3.2 + l * 0.78, z + b * 1.5, w * 0.84], [x * 1.3, 3.2 + l * (o || 1), z + b * 2.9, w * 0.5]], { seg: d ? 8 : 5, smooth: d ? 2 : 1 }), S, {}, { edge: 0 }); // prettier-ignore
      T.p(raw(sculpt(d ? 14 : 8, d ? 9 : 5, (a, b, e) => [Math.sign(a) * Math.pow(Math.abs(a), 0.7) * (1.35 + 0.4 * b), b * 2.3, e * (0.62 + 0.1 * a)])), S, { y: 1.7 }, { edge: 0 }); // prettier-ignore
      fing(-1.35, 0, 2.6, 0.36, 0.35);
      fing(-0.47, 0.02, 3.3, 0.4, 0.3);
      fing(0.45, 0.02, 3.1, 0.4, 0.42);
      fing(1.3, 0, 1.3, 0.38, 0.1, 0.85); // (broken off)
      T.p(tube([[1.3, 1.5, 0.1, 0.48], [2.5, 2.6, 0.5, 0.42], [3.0, 3.8, 1.0, 0.26]], { seg: d ? 8 : 5, smooth: 2 }), S, {}, { edge: 0 }); // prettier-ignore
      if (d) for (const x of [-1.62, -0.58, 0.56]) T.m(raw(new THREE.TorusGeometry(0.42, 0.09, 6, 14)), x === -0.58 ? 0xc89a40 : dk(S, 0.9), { x, y: 4.1, z: 0.12, rx: 1.5 }, bare); // prettier-ignore
      T.p(tube([[2.8, 0.1, 2.4, 0.4], [3.6, 0.25, 2.9, 0.36], [4.5, 0.1, 3.0, 0.24]], { seg: 7, smooth: 2 }), dk(S, 0.95), {}, { edge: 0 }); // prettier-ignore
    },
  },
  // a looking glass, taller than a house, in which the sky is not quite the same
  mirror: {
    r: 3,
    make(T, c, d) {
      const F = 0xb8924a;
      T.m(raw(new THREE.TorusGeometry(2.1, 0.2, d ? 7 : 4, d ? 30 : 14).scale(1, 1.5, 1)), F, { y: 3.3 }, { edge: 0, gloss: 1 });
      T.m(raw(new THREE.CircleGeometry(2.05, d ? 30 : 14).scale(1, 1.5, 1)), 0xb4d4e4, { y: 3.3, z: 0.03 }, { edge: 0, ink: 0, gloss: 1 }); // prettier-ignore
      T.m(raw(new THREE.CircleGeometry(2.05, d ? 30 : 14).scale(1, 1.5, 1)), 0x3a4a70, { y: 3.3, z: -0.03, ry: Math.PI }, { edge: 0, ink: 0, gloss: 1 }); // prettier-ignore
      for (const [x, y, w, h, a] of [[-0.5, 4.2, 0.5, 2.0, 0.5], [0.15, 3.7, 0.18, 2.6, 0.5]]) T.p(raw(P.box(w, h, 0.01)), 0xe6f4fa, { x, y, z: 0.14, rz: -a }, bare); // prettier-ignore
      for (const [x, y, s] of [[0.5, 4.6, 0.09], [-0.8, 3.0, 0.07], [0.9, 3.3, 0.08], [-0.2, 5.0, 0.06], [0.1, 2.1, 0.08], [-1.1, 4.2, 0.05]]) T.f(raw(P.cone(s, 0.01, 4)), 0xfff4d0, { x, y, z: -0.14, rx: Math.PI / 2 }); // prettier-ignore
      for (const e of [-1, 1]) T.m(tube([[e * 1.5, 1.4, 0, 0.18], [e * 2.1, 0.4, 0.2, 0.2], [e * 2.7, -0.1, 0.5, 0.16]], { seg: 6, smooth: 2 }), F, {}, { edge: 0, gloss: 1 }); // prettier-ignore
      T.m(
        sculpt(9, 6, (a, b, e) => [a * 0.55, b * 0.42, e * 0.22]),
        dk(F, 1.15),
        { y: 6.6 },
        { edge: 0, gloss: 1 },
      );
    },
  },
  /* ---------- the odd grounds ---------- */
  // hot springs build themselves basins, one spilling into the next
  terraces: {
    r: 5,
    make(T, c, d) {
      for (const [i, [x, z, h, s]] of [
        [0, 0, 2.6, 1.7],
        [2.1, 0.9, 1.9, 1.5],
        [-1.6, 1.8, 1.6, 1.55],
        [0.9, 2.9, 1.0, 1.45],
        [-2.9, 0.1, 0.9, 1.3],
        [3.7, 2.6, 0.6, 1.2],
      ].entries()) {
        // prettier-ignore
        const wob = (an) => 1 + 0.1 * Math.sin(an * 3 + i * 2) + 0.05 * Math.sin(an * 7 + i);
        T.p(sculpt(d ? 24 : 11, d ? 8 : 5, (a, b, e) => { const m = Math.hypot(a, e) || 1, an = Math.atan2(e, a), t = Math.min(1, m * 1.0); return b > 0 ? [a * s * wob(an), h + (m > 0.82 ? 0.09 : -0.07), e * s * wob(an)] : [(a / m) * s * wob(an) * (1.0 + 0.13 * -b), (h + 2) * (1 + b) - 2 + 0.05 * Math.sin(an * 11 + b * 5), (e / m) * s * wob(an) * (1.0 + 0.13 * -b)]; }), [0xf0e4cc, 0xe8cfa8, 0xf4ead8][i % 3], { x, z }, { edge: 0, shade: (u) => 0.78 + 0.26 * u }); // prettier-ignore
        // colours by heat, as rings: one over another would flicker from far off
        for (const [q, q0, col] of [[0.86, 0.76, 0xe0944a], [0.76, 0.62, 0xd8c860], [0.62, 0.4, 0x58c0b0], [0.4, 0, 0x2f8fb8]])
          T.p(raw(new THREE.RingGeometry(s * q0, s * q, d ? 22 : 10)), col, { x, y: h + 0.03, z, rx: -Math.PI / 2 }, bare); // prettier-ignore
      }
    },
  },
  // it breathes out now and then; between whiles it hums
  fumarole: {
    r: 3,
    make(T, c, d) {
      T.p(raw(sculpt(d ? 14 : 8, d ? 9 : 5, (a, b, e) => { const t = (b + 1) / 2, m = Math.hypot(a, e) || 1, w = (1.7 - 1.25 * Math.pow(t, 0.6)) * (1 + 0.14 * Math.sin(Math.atan2(e, a) * 5 + t * 5)); return [(a / m) * w * (m > 0.05 ? 1 : 0.0), t * 2.6 - 0.2, (e / m) * w * (m > 0.05 ? 1 : 0.0)]; })), 0x453e3e, {}, { flat: true, edge: 0 }); // prettier-ignore
      T.f(
        sculpt(8, 4, (a, b, e) => [a * 0.36, b * 0.1, e * 0.36]),
        0xff7a2c,
        { y: 2.4 },
      );
      if (d) for (let i = 0; i < 4; i++) { const a = i * 1.7; T.f(tube([[Math.cos(a) * 0.5, 2.1, Math.sin(a) * 0.5, 0.05], [Math.cos(a + 0.2) * 0.72, 1.4, Math.sin(a + 0.2) * 0.72, 0.045], [Math.cos(a) * 1.1, 0.5, Math.sin(a) * 1.1, 0.02]], { seg: 4, smooth: 2 }), 0xf0602a, {}); } // prettier-ignore
    },
  },
  // salt, that the wind has carved into chessmen
  saltpillar: {
    r: 2.5,
    make(T, c, d) {
      // eaten thin at the waist and capped with what the wind has not got to yet, blushing at the foot
      for (const [x, z, h, w, q] of [
        [0, 0, 6.2, 0.95, 0.5],
        [2.0, 0.9, 3.9, 0.7, -0.35],
        [-1.6, 1.4, 2.6, 0.6, 0.2],
        [0.9, -1.8, 1.5, 0.7, 0],
      ])
        for (let s = 0; s < 3; s++) {
          const [y0, y1, a0, a1, col] = [
            [-0.6, 0.26, 1.35, 0.62, 0xe8b8b0],
            [0.22, 0.74, 0.62, 0.5, 0xf4ece4],
            [0.7, 1, 1.05, 0.72, 0xfffaf2],
          ][s];
          T.p(raw(sculpt(d ? 13 : 7, d ? 8 : 4, (a, b, e) => { const u = (b + 1) / 2, y = y0 + (y1 - y0) * u, m = Math.hypot(a, e) || 1, an = Math.atan2(e, a), k = m < 0.05 ? 0 : w * (a0 + (a1 - a0) * u) * (1 + 0.13 * Math.sin(an * 5 + s) + 0.06 * Math.sin(u * 19)) * (s === 2 ? Math.min(1, (1 - u) * 3 + 0.25) * Math.min(1, u * 4 + 0.5) : 1); return [(a / m) * k + q * y * y, y * h, (e / m) * k]; })), col, { x, z }, { flat: true, edge: 0 }); // prettier-ignore
        }
    },
  },
  // an oak the bog has kept: black, bare, and lights about it that lead nowhere good
  bogoak: {
    r: 3.5,
    make(T, c, d) {
      const B = 0x2c2622;
      T.p(tube([[0, -0.4, 0, 0.6], [0.5, 1.1, 0.1, 0.44], [0.3, 2.5, -0.1, 0.34], [1.1, 3.7, 0, 0.2], [1.0, 4.9, 0.3, 0.05]], { seg: d ? 9 : 4, smooth: 2 }), B, {}, none); // prettier-ignore
      for (const [y, a, l, u] of [[1.9, 2.6, 1.9, 1.0], [2.7, 4.3, 1.6, 0.5], [3.1, 1.0, 1.8, 1.1], [2.3, 5.6, 1.5, 1.5]])
        T.p(tube([[0.35, y - 0.2, 0, 0.2], [0.35 + Math.cos(a) * l * 0.6, y + u * 0.3, Math.sin(a) * l * 0.6, 0.13], [0.35 + Math.cos(a) * l, y + u, Math.sin(a) * l, 0.04], [0.35 + Math.cos(a + 0.3) * l * 1.35, y + u * 1.05, Math.sin(a + 0.3) * l * 1.35, 0.015]], { seg: d ? 6 : 3, smooth: 2 }), B, {}, none); // prettier-ignore
      for (let i = 0; i < 5; i++) { const a = i * 1.25; T.p(tube([[Math.cos(a) * 0.4, 0.7, Math.sin(a) * 0.4, 0.2], [Math.cos(a) * 1.3, 0.35, Math.sin(a) * 1.3, 0.15], [Math.cos(a) * 2.1, -0.3, Math.sin(a) * 2.1, 0.08]], { seg: d ? 5 : 3, smooth: 2 }), B, {}, none); } // prettier-ignore
      for (let i = 0; i < 5; i++) T.f(sculpt(7, 5, (p, q, e) => [p * 0.09, q * (q > 0 ? 0.2 : 0.09), e * 0.09]), 0xa8f0c0, { x: Math.cos(i * 2.4) * (1.5 + 0.35 * i), y: 0.8 + 0.4 * (i % 3), z: Math.sin(i * 2.4) * (1.5 + 0.35 * i) }); // prettier-ignore
    },
  },
  // flowers one looks up at
  greatflower: {
    r: 2,
    make(T, c, d) {
      for (const [i, [x, z, h, s]] of [
        [0, 0, 3.3, 1],
        [1.2, 0.7, 2.4, 0.8],
        [-0.9, 1.1, 1.9, 0.7],
      ].entries()) {
        const col = [0xe06a8c, 0xf0c040, 0x9a78d8][i];
        T.p(tube([[x, -0.1, z, 0.09], [x + 0.2, h * 0.5, z, 0.075], [x, h, z + 0.1, 0.06]], { seg: d ? 6 : 3, smooth: 2 }), 0x5a8a44, {}, none); // prettier-ignore
        for (const e of [-1, 1]) T.p(sculpt(d ? 10 : 6, 4, (a, b, q) => [a * 0.62 + 0.62, b * 0.03 + 0.4 * Math.sin((a + 1) * 1.4), q * 0.22 * (1 - a * a * 0.8)]), 0x669a4c, { x: x + 0.1, y: h * 0.3 + e * 0.12, z, ry: e * 1.4 + i }, none); // prettier-ignore
        for (let j = 0, m = d ? 9 : 5; j < m; j++) T.p(sculpt(d ? 9 : 5, d ? 4 : 3, (a, b, q) => [a * 0.46 * s + 0.6 * s, b * 0.03 + 0.17 * (a + 1) * (a + 1) * 0.5 * s, q * (d ? 0.21 : 0.36) * s * (1.1 - a * a * 0.6)]), dk(col, j % 2 ? 1.06 : 0.94), { x, y: h, z: z + 0.1, ry: (j / m) * TAU, rz: 0.1 }, none); // prettier-ignore
        T.p(sculpt(d ? 11 : 6, 5, (a, b, e) => [a * 0.32 * s, b * 0.17 * s, e * 0.32 * s]), i === 1 ? 0x6a4428 : 0xf4d060, { x, y: h + 0.09, z: z + 0.1 }, none); // prettier-ignore
      }
    },
  },
  // waves that the frost caught standing
  frozenwave: {
    r: 4,
    make(T, c, d) {
      for (const [x, z, s, a] of [[0, 0, 1, 0], [2.6, 1.8, 0.7, 0.3], [-2.4, 2.1, 0.62, -0.25]])
        T.m(raw(sculpt(d ? 17 : 9, d ? 11 : 6, (p, q, e) => { const t = (q + 1) / 2, w = 1 - p * p * 0.55; return [p * 3.1 * s, t * 2.9 * w * s - 0.2, (e * 0.75 * (1.05 - t) + 1.5 * t * t * t - 0.4 * t) * s]; })), 0x9ccce4, { x, z, ry: a }, { edge: 0, gloss: 1, shade: (u) => 0.72 + 0.42 * u }); // prettier-ignore
      if (d) for (let i = 0; i < 9; i++) T.m(raw(P.cone(0.09, 0.5 + 0.3 * (i % 3), 4)), 0xe4f4fa, { x: -1.5 + i * 0.38, y: 2.1 - 0.05 * (i - 4) * (i - 4), z: 1.15, rx: Math.PI }, bare); // prettier-ignore
    },
  },
});
