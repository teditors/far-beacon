/* The daykeepers' streets (commission 14): pale floors swept with water, a narrow canal down each side with gardens afloat
   in it where the land has water to give, the wheel of the days laid in the square, and a wall in steps with painted teeth. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt } from '../shape.js';
import { mix } from './colour.js';
import { pale, paint, plumes, second, serpent } from './daykeepers.js';
import { glyph } from './glyph.js';
import { pave } from './street.js';
import { oddHas } from './oddlook.js';

const none = { edge: 0, ink: 0 };
const WET = ['wet', 'temperate', 'cold'];
const water = (T) => (T.L.snow ? '#cfe4ee' : T.C.id === 'chalk' ? '#8a9298' : '#4a9aa8');
const leaf = (T, i) => (T.L.snow ? ['#a8bcc0', '#b8c8c8'] : ['#4f8a3c', '#6aa044'])[i % 2];
/* a garden: a raft of woven reeds heaped with earth, maize standing in it, and flowers along the edge */
function raft(T, put, x, z, w, d) {
  const { K, C, L } = T;
  put(K.wood, P.box(w, 0.36, d), '#8a7a4a', x, 0.24, z, null, { uv: 0.8 });
  put(K.plain, P.box(w - 0.16, 0.12, d - 0.16), L.snow ? '#e4eef2' : '#5a4630', x, 0.44, z, null, none);
  const n = Math.round(w * d * 1.1);
  for (let i = 0; i < n; i++) {
    const a = x + (((i * 0.618) % 1) - 0.5) * (w - 0.4),
      b = z + ((i + 0.5) / n - 0.5) * (d - 0.4),
      h = 1 + (i % 3) * 0.25;
    if (i % 3 < 2) {
      put(K.plain, P.cyl(0.03, 0.05, h, 5), leaf(T, i), a, 0.5 + h / 2, b, null, none);
      for (const s of [-1, 1]) put(K.plain, raw(P.cone(0.07, 0.62, 4)).scale(1, 1, 0.3), leaf(T, i + 1), a + s * 0.16, 0.5 + h * (0.5 + 0.2 * s), b, { rz: -s * 0.8 }, none); // prettier-ignore
      put(K.plain, P.cone(0.06, 0.24, 5), L.snow ? '#e8e0c8' : '#e8c048', a, 0.5 + h + 0.08, b, null, none);
    } else
      put(
        K.plain,
        sculpt(7, 5, (p, q, s) => [p * 0.26, q * 0.2, s * 0.26]),
        leaf(T, i),
        a,
        0.6,
        b,
        null,
        none,
      );
  }
  for (let i = 0; i < 6; i++) put(K.plain, P.blob(0.09), C.flowers[i % 3], x + (i % 2 ? 1 : -1) * (w / 2 - 0.1), 0.56, z + ((i + 0.5) / 6 - 0.5) * d, null, none); // prettier-ignore
}
const things = {
  // a stone with the sign of a day, and flowers left at its foot
  stone(T, put, r) {
    const { K, L, B } = T;
    put(K.stone, P.box(1.5, 0.3, 0.9), L.stone, 0, 0.15, -0.95, null, { uv: 1.6 });
    put(K.stone, P.box(1.15, 2.1, 0.34), pale(B), 0, 1.35, -0.95, null, { uv: 1.8 });
    put(K.plain, P.box(0.95, 0.95, 0.04), paint(B), 0, 1.8, -0.77, null, none);
    glyph(put, K.plain, pale(B), Math.floor(r() * 20), 0, 1.8, -0.74, 0.76, none);
    for (let i = 0; i < 7; i++) put(K.plain, ringOf(0.07), second(B), -0.36 + (i % 4) * 0.24, 1.1 - Math.floor(i / 4) * 0.24, -0.76, null, none); // prettier-ignore
    for (let i = 0; i < 6; i++)
      put(K.plain, P.blob(0.12), T.C.flowers[i % 3], -0.6 + i * 0.24, 0.36, -0.6 + (i % 2) * 0.12, null, none);
  },
  serpent: (T, put) => {
    put(T.K.stone, P.box(1.2, 0.5, 1.3), T.L.stone, 0, 0.25, -0.75, null, { uv: 1.8 });
    serpent(T.B, put, 0, 0.5, -1.05, 0.72);
  },
  // a loom leaning on the wall with a cloak half made on it
  loom(T, put) {
    const { K, C, L } = T;
    for (const s of [-1, 1]) put(K.wood, P.cyl(0.05, 0.05, 2.3, 6), L.wood, s * 0.75, 1.12, -1, { rx: -0.14 });
    for (const y of [0.42, 2.1]) put(K.wood, P.cyl(0.05, 0.05, 1.8, 6), L.wood, 0, y, -0.9 - y * 0.1, { rz: Math.PI / 2 });
    put(K.plain, P.box(1.3, 1.6, 0.03), '#efe6cf', 0, 1.27, -1.02, { rx: -0.14 }, none);
    for (let i = 0; i < 5; i++)
      put(
        K.plain,
        P.box(1.3, 0.13, 0.05),
        C.cloth[i % C.cloth.length],
        0,
        0.55 + i * 0.17,
        -0.93 - i * 0.024,
        { rx: -0.14 },
        none,
      );
    put(K.wood, P.box(0.5, 0.3, 0.4), L.wood, 0, 0.15, -0.35, null, { uv: 1 });
  },
  // a feather cloak on its stand
  cloak(T, put) {
    const { K, L, B } = T;
    put(K.wood, P.cyl(0.05, 0.06, 2, 6), L.wood, 0, 1, -1);
    put(K.wood, P.cyl(0.04, 0.04, 1.2, 6), L.wood, 0, 1.7, -1, { rz: Math.PI / 2 });
    for (let q = 0; q < 4; q++) plumes(B, put, 0, 1.82 - q * 0.3, -0.95 + q * 0.05, 0.8, 7, -2.6 + 0.0001); // prettier-ignore
    put(K.plain, P.box(1, 0.16, 0.12), second(B), 0, 1.72, -0.85, null, { ink: 0.6 });
  },
  // jars with painted bellies, and a flat stone for the maize
  jars(T, put) {
    const { K, C, L } = T;
    for (const [x, s, i] of [
      [-0.9, 1, 0],
      [-0.2, 0.75, 1],
      [0.35, 0.9, 2],
    ]) {
      const jar = (k) => loft([{ y: 0.95, r: 0.2 }, { y: 0.86, r: 0.15 }, { y: 0.5, r: 0.36 }, { y: 0.2, r: 0.32 }, { y: 0, r: 0.16 }].map((q) => ({ y: q.y * s, r: q.r * s * k })), { seg: 14 }); // prettier-ignore
      put(K.plain, jar(1), i % 2 ? '#c07a48' : '#d8a468', x, 0, -1.05);
      put(K.plain, P.cyl(0.355 * s, 0.355 * s, 0.14 * s, 14), C.cloth[i % C.cloth.length], x, 0.5 * s, -1.05, null, none);
    }
    put(K.stone, P.box(0.8, 0.12, 0.44), L.stone, 1.2, 0.34, -0.8, { rx: 0.16 }, { uv: 1 });
    for (const s of [-1, 1]) put(K.stone, P.box(0.1, 0.3, 0.12), L.stone, 1.2 + s * 0.28, 0.15, -0.75);
    put(K.stone, raw(P.cyl(0.07, 0.07, 0.66, 8)).rotateZ(Math.PI / 2), L.stone, 1.2, 0.46, -0.72);
  },
  garden: (T, put) => raft(T, put, 0, -0.85, 2.4, 1.1),
};
const ringOf = (r) => raw(P.cyl(r, r, 0.05, 10)).rotateX(Math.PI / 2);
const town = {
  things,
  paving(T) {
    const { ts, c, W, at, K, L, B, lite } = T,
      size = T.span,
      floor = mix(L.stone, pale(B), 0.6),
      wet = WET.includes(T.st.folk.land);
    pave(T, 13 * ts, 0.09, floor, 'pave', 3.4);
    for (const [w, d] of [
      [3.1 * ts, size],
      [size, 3.1 * ts],
    ])
      K.pave.add(
        P.box(w, 0.1, d),
        floor,
        { x: w < d ? at(c) : 0, y: w > d ? 0.07 : 0.075, z: w < d ? 0 : at(c) },
        { uv: 3.4, edge: 0, jitter: 0.02 },
      );
    pave(T, size, 0.05, mix(L.stone, L.earth, 0.4), 'pave', 3.2);
    // down each side of the streets: a canal a stride across, with its curb, or where water is dear a painted band
    const strip = (w, d, x, z) => {
      const long = Math.max(w, d);
      if (!wet) return K.plain.add(P.box(Math.min(w, long), 0.1, d), paint(B), { x, y: 0.095, z }, none);
      const t = 0.22;
      K.plain.add(P.box(w, 0.1, d), water(T), { x, y: 0.1, z }, none);
      for (const s of [-1, 1])
        K.stone.add(P.box(w < d ? t : w, 0.2, w < d ? d : t), pale(B), { x: x + (w < d ? (s * (w + t)) / 2 : 0), y: 0.12, z: z + (w < d ? 0 : (s * (d + t)) / 2) }, { uv: 2, edge: 0 }); // prettier-ignore
      if (lite) return;
      // light lying on it in long marks, and slabs to cross by
      for (let i = 0, n = Math.round(long / 1.7); i < n; i++) {
        const q = (i + 0.5) / n - 0.5,
          o = (((i * 0.618) % 1) - 0.5) * 0.5;
        K.plain.add(P.box(w < d ? 0.07 : 0.7, 0.02, w < d ? 0.7 : 0.07), mix(water(T), '#ffffff', 0.45), { x: x + (w < d ? o : q * w), y: 0.155, z: z + (w < d ? q * d : o) }, none); // prettier-ignore
      }
      if (oddHas(T.st.folk, 'skates')) return; // (nobody needs a slab to cross ice, and the gardeners come this way)
      for (let i = 0, n = Math.round(long / 7.8); i < n; i++) {
        const q = (i + 0.5) / n - 0.5;
        K.stone.add(P.box(w < d ? w + 0.7 : 1.5, 0.12, w < d ? 1.5 : d + 0.7), floor, { x: x + (w < d ? 0 : q * w), y: 0.2, z: z + (w < d ? q * d : 0) }, { uv: 2 }); // prettier-ignore
      }
    };
    const len = size / 2 - 6.6 * ts,
      far = (size / 2 + 6.6 * ts) / 2,
      wide = wet ? 1 : 0.4;
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        strip(wide, len, at(c) + s * ts * 1.56, e * far);
        strip(len, wide, e * far, at(c) + s * ts * 1.56);
      }
    wheel(T, 4.9 * ts);
  },
  square(T) {
    const { at, c, open, ts, B } = T,
      wet = WET.includes(T.st.folk.land);
    // a garden in a basin at two corners, and standards and serpents at the others
    for (const [x, y, i] of [
      [c - 5, c - 5, 0],
      [c + 5, c + 5, 1],
      [c + 5, c - 5, 2],
      [c - 5, c + 5, 3],
    ]) {
      if (!open(x, y)) continue;
      const put = T.stand(at(x), at(y), Math.atan2(c - x, c - y));
      if (i < 2) {
        put(T.K.stone, P.box(ts, 0.44, ts), pale(B), 0, 0.22, 0, null, { uv: 2 });
        put(T.K.plain, P.box(ts - 0.5, 0.06, ts - 0.5), wet ? water(T) : '#5a4630', 0, 0.44, 0, null, none);
        raft(T, (k, g, col, X, Y, Z, ...o) => put(k, g, col, X, Y + 0.24, Z, ...o), 0, 0, ts - 1.5, ts - 1.7);
      } else {
        put(T.K.stone, P.box(1.6, 0.8, 1.6), pale(B), 0, 0.4, 0, null, { uv: 2 });
        put(T.K.plain, P.box(1.64, 0.24, 1.64), paint(B), 0, 0.5, 0, null, none);
        serpent(B, put, 0, 0.8, -0.3, 0.95);
        put(T.K.wood, P.cyl(0.07, 0.1, 4.4, 7), T.L.wood, 0, 3, -0.7);
        plumes(B, put, 0, 4.9, -0.7, 2, 9, 1.2);
      }
    }
  },
  wall(T, B, ts) {
    const { K } = T,
      h = 4.2,
      w = B.skin.wall(B, {});
    B.put(w.k, P.box(ts + 0.02, h + 3, ts * 0.86), w.c, 0, (h - 3) / 2, 0, null, Object.assign({}, w.o, { edge: 0 }));
    for (const a of [0, Math.PI]) {
      const put = B.face(0, Math.cos(a) * ts * 0.43, a);
      B.skin.face(B, { id: 'w', len: ts, ry: a, put, door: null }, { y: 0, h, w: ts, d: ts });
      for (let i = 0; i < 3; i++) B.skin.cap(B, B.face(0, Math.cos(a) * ts * 0.38, a), (i - 1) * (ts / 3), h + 0.1, 0.7, false);
    }
    B.put(K.stone, P.box(ts + 0.02, 0.2, ts * 0.94), pale(B), 0, h, 0, null, { uv: 2, edge: 0 });
  },
  gate(T, B, tw) {
    // a tower in three steps with a serpent looking out of it, and its standard
    const { K } = T;
    B.put(K.stone, P.box(tw, 3.4, tw), T.L.stone, 0, -1.4, 0, null, { uv: 2.5 });
    let y = 0;
    [
      [1, 5.2],
      [0.78, 2.6],
      [0.54, 1.9],
    ].forEach(([k, h], i) => {
      B.mass({ y, w: tw * k, h, d: tw * k, bare: i !== 1 });
      B.skin.edge(B, { y: y + h, w: tw * k, d: tw * k });
      y += h;
      for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const put = B.face((Math.sin(a) * tw * k) / 2.1, (Math.cos(a) * tw * k) / 2.1, a);
        for (const s of i < 2 ? [-1, 1] : [0]) B.skin.cap(B, put, s * tw * k * 0.38, y + 0.1, 0.62, false);
      }
    });
    for (const a of [0, Math.PI]) serpent(B, B.face(0, (Math.cos(a) * tw) / 2, a), 0, 3.3, -0.1, 0.8);
    B.skin.finial(B, 0, y, 0, 1.2);
  },
};
/* The wheel of the days round the well: twenty fields with their signs, thirteen dots, a rim of stone. You walk on it. */
function wheel(T, R) {
  const deep = (col) => (new THREE.Color(col).getHSL({}).l > 0.62 ? mix(col, T.C.frame, 0.45) : col); // so that a pale sign shows on it
  const { K, C, B } = T,
    O = T.at(T.c),
    rim = (r0, r1, y, col, kit, from, to) =>
      kit.add(
        raw(new THREE.RingGeometry(r0, r1, to ? 3 : 48, 1, from || 0, to || Math.PI * 2)).rotateX(-Math.PI / 2),
        col,
        { x: O, y, z: O },
        none,
      );
  rim(1.5, R, 0.146, pale(B), K.plain);
  rim(R - 0.45, R, 0.152, paint(B), K.plain);
  if (Q.lite) return;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2,
      half = Math.PI / 20 - 0.012,
      mid = R * 0.74;
    rim(R * 0.58, R - 0.6, 0.152, deep(i % 2 ? second(B) : mix(paint(B), pale(B), 0.15)), K.plain, a - half, half * 2);
    // its sign, lying on the ground with its foot to the middle
    const x = Math.cos(a) * mid,
      z = -Math.sin(a) * mid,
      ry = a - Math.PI / 2,
      s = R * 0.19,
      u = s / 7;
    glyph(
      (k, g, col, gx, gy) => {
        const X = Math.cos(ry) * gx - Math.sin(ry) * gy,
          Z = -Math.sin(ry) * gx - Math.cos(ry) * gy;
        k.add(
          raw(g)
            .rotateX(-Math.PI / 2)
            .rotateY(ry)
            .scale(1, 0.4, 1),
          col,
          { x: O + x + X, y: 0.158, z: O + z + Z },
          none,
        );
      },
      K.plain,
      pale(B),
      i,
      0,
      0,
      0,
      u * 7,
      none,
    );
  }
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2;
    K.plain.add(P.cyl(0.26, 0.26, 0.03, 12), C.cloth[i % 2 ? 0 : 1], { x: O + Math.cos(a) * R * 0.46, y: 0.155, z: O + Math.sin(a) * R * 0.46 }, none); // prettier-ignore
  }
  rim(R * 0.33, R * 0.38, 0.153, paint(B), K.plain);
}
export { raft, town };
