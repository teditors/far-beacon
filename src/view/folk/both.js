/* What the marriage of two peoples has made that neither of them had (commission 15; the words are in content/mixing.js): one thing in the
   square of each such town, some five metres high, by the ids of the two in the order of the alphabet. Each is one idea, seen across a
   square: a clock with fins, a dragon of teacups. thing(T, put): put is in its own frame, its feet at 0, z toward the well. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { bubble } from './bubble.js';
import { clock } from './burghers.js';
import { mix, tone } from './colour.js';
import { slab } from './cut.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
const LEAF = ['#5f9a4a', '#7fae52', '#4a8450'];
const cl = (B, i) => B.C.cloth[((i % B.C.cloth.length) + B.C.cloth.length) % B.C.cloth.length];
const ball = (r, n) => sculpt(n || 12, Math.ceil((n || 12) * 0.7), (a, b, c) => [a * r, b * r, c * r]);
const ringOf = (r, t, n) => raw(new THREE.TorusGeometry(r, t, 6, n || 24));
const lying = (r, t, n) => ringOf(r, t, n).rotateX(Math.PI / 2);
const steps = (T, put, l, c, y0) => {
  let y = y0 || 0;
  l.forEach(([w, h], i) => {
    put(T.K.plain, P.box(w, h, w), i % 2 ? tone(c, 0.9) : c, 0, y + h / 2, 0, null, soft);
    y += h;
  });
  return y;
};
const leaves = (T, put, x, y, z, r, i) =>
  put(T.K.plain, sculpt(8, 6, (a, b, c) => [a * r * (1 + 0.14 * Math.sin(a * 7 + b * 5)), b * r * 0.85, c * r]), LEAF[i % 3], x, y, z, null, { ink: 0.5, edge: 0 }); // prettier-ignore
const glass = (T, put, x, y, z, r, detail) =>
  put(T.K.bubble, bubble(r, r, r, -0.8, detail || 1, y, r * 1.2), '#5c9a4a', x, y, z, null, { ownUv: true, edge: 0 });

const THINGS = {
  // a clock with fins, that is going to leave at noon
  'afronauts+burghers'(T, put) {
    const { K, B } = T;
    put(K.plain, loft([{ y: 6.2, r: 0.04 }, { y: 5.4, r: 0.42 }, { y: 4.2, r: 0.82 }, { y: 2.4, r: 0.9 }, { y: 1.1, r: 0.62 }, { y: 0.8, r: 0.5 }], { seg: 18 }), B.C.wall, 0, 0, 0, null, soft); // prettier-ignore
    put(
      K.plain,
      loft(
        [
          { y: 6.3, r: 0.03 },
          { y: 5.4, r: 0.46 },
          { y: 5.2, r: 0.5 },
        ],
        { seg: 18 },
      ),
      cl(B, 0),
      0,
      0,
      0,
      null,
      soft,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4,
        f = slab([[0, 2.2], [0, 1.0], [0.9, 0], [1.25, 0], [1.05, 1.0], [0.55, 1.9]], 0.12); // prettier-ignore
      put(K.wood, f, cl(B, 1), Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55, { ry: a - Math.PI / 2 }, soft);
    }
    clock(B, (k, g, c, x, y, z, t, o) => put(k, g, c, x, y, (z || 0) + 0.8, t, o), 3.4, 0.72);
    for (const y of [1.5, 4.5]) put(K.chrome, lying(y < 2 ? 0.76 : 0.76, 0.06), B.C.metal, 0, y, 0, null, soft);
    put(K.plain, P.cyl(1.7, 1.9, 0.16, 20), T.L.stone, 0, 0.1, 0, null, soft);
  },
  // a shell of tile, as high as two people, on its edge
  'afronauts+curves'(T, put) {
    const { K, B } = T,
      n = T.lite ? 26 : 52,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = t * TAU * 1.95 + 0.4,
        r = 0.16 + 2.0 * t ** 1.5;
      pts.push([Math.cos(a) * r, 2.75 + Math.sin(a) * r, 0.5 * (1 - t), 0.1 + 0.72 * t ** 1.35]);
    }
    put(K.tiles, tube(pts, { seg: T.lite ? 9 : 14 }), cl(B, 0), 0, 0, 0, null, soft);
    const e = pts[n];
    put(K.chrome, ringOf(e[3] * 1.05, 0.09, 24).rotateX(Math.PI / 2 + 0.3), B.C.metal, e[0], e[1] + 0.12, e[2], null, soft);
    put(
      K.plain,
      raw(new THREE.CircleGeometry(e[3] * 0.98, 20)).rotateX(-Math.PI / 2 + 0.3),
      '#2a2230',
      e[0],
      e[1] + 0.15,
      e[2],
      null,
      flat,
    );
    put(K.stone, P.cyl(1.5, 1.8, 0.7, 14), T.L.stone, 0, 0.35, 0, null, { uv: 2 });
  },
  // steps, and on them a sun with its planets
  'afronauts+daykeepers'(T, put) {
    const { K, B } = T,
      y = steps(T, put, [[3.6, 0.5], [2.9, 0.5], [2.2, 0.5], [1.5, 0.5]], B.C.wall); // prettier-ignore
    for (let i = 0; i < 4; i++)
      put(K.plain, P.box(3.62 - i * 0.7, 0.12, 3.62 - i * 0.7), cl(B, i), 0, 0.46 + i * 0.5, 0, null, soft);
    put(K.chrome, P.cyl(0.07, 0.1, 2.0, 8), B.C.metal, 0, y + 1, 0, null, soft);
    put(K.glow, ball(0.52, 16), B.C.light, 0, y + 2.1, 0, null, soft);
    for (const [r, s, a, i] of [
      [1.05, 0.17, 0.6, 1],
      [1.6, 0.27, 2.6, 0],
      [2.2, 0.2, 4.4, 2],
      [2.75, 0.33, 5.6, 1],
    ]) {
      // prettier-ignore
      put(K.chrome, lying(r, 0.028, 36).rotateZ(0.12 * (i - 1)), B.C.metal, 0, y + 2.1, 0, null, flat);
      const px = Math.sin(a) * r,
        py = y + 2.1 + Math.sin(0.12 * (i - 1)) * px;
      put(K.plain, ball(s, 12), cl(B, i), px, py, Math.cos(a) * r, null, soft);
      if (s > 0.3) put(K.plain, lying(s * 1.6, 0.045, 20).rotateX(0.4), B.C.trim, px, py, Math.cos(a) * r, null, flat);
    }
  },
  // a green moon with a ring
  'afronauts+domes'(T, put) {
    const { K, B } = T;
    put(K.plain, ball(1.35, 20), '#6f9c5c', 0, 3.6, 0, null, soft);
    for (let i = 0; i < (T.lite ? 7 : 18); i++) {
      const u = 1 - (2 * (i + 0.5)) / (T.lite ? 7 : 18),
        a = i * 2.4,
        q = Math.sqrt(1 - u * u) * 1.28;
      leaves(T, put, Math.sin(a) * q, 3.6 + u * 1.28, Math.cos(a) * q, 0.34 + (i % 3) * 0.09, i);
    }
    put(K.chrome, raw(new THREE.CylinderGeometry(2.45, 2.45, 0.07, 40, 1, true)).rotateZ(0.32), B.C.metal, 0, 3.6, 0, null, flat);
    put(
      K.plain,
      raw(new THREE.RingGeometry(1.85, 2.45, 40))
        .rotateX(-Math.PI / 2)
        .rotateZ(0.32),
      cl(B, 0),
      0,
      3.63,
      0,
      null,
      flat,
    );
    put(
      K.plain,
      raw(new THREE.RingGeometry(1.85, 2.45, 40))
        .rotateX(Math.PI / 2)
        .rotateZ(0.32),
      cl(B, 1),
      0,
      3.57,
      0,
      null,
      flat,
    );
    for (let i = 0; i < 3; i++)
      stick(
        Object.assign({}, B, { put }),
        K.plain,
        '#f0f0ea',
        Math.sin(i * 2.09) * 1.3,
        0,
        Math.cos(i * 2.09) * 1.3,
        0,
        2.5,
        0,
        0.13,
        8,
      );
    put(K.plain, P.cyl(1.7, 1.8, 0.14, 24), '#f0f0ea', 0, 0.12, 0, null, soft);
  },
  // the band with nobody in it
  'afronauts+finders'(T, put) {
    const { K, B } = T,
      horn = (x, y, z, s, ry, c) => put(K.chrome, loft([{ y: 1.5 * s, r: 0.62 * s }, { y: 1.3 * s, r: 0.36 * s }, { y: 0.9 * s, r: 0.15 * s }, { y: 0, r: 0.07 * s }], { seg: 14 }), c, x, y, z, { ry, rx: 0.95 }, soft); // prettier-ignore
    put(K.patch, P.cyl(1.9, 2.0, 0.5, 14), B.C.door, 0, 0.25, 0, null, soft);
    // the big drum with a face on it, a boot to beat it, pans round about
    put(K.plain, raw(P.cyl(0.95, 0.95, 0.75, 20)).rotateX(Math.PI / 2), cl(B, 0), 0, 1.5, 0, null, soft);
    put(K.plain, raw(new THREE.CircleGeometry(0.88, 20)), '#f4ead2', 0, 1.5, 0.39, null, flat);
    for (const s of [-1, 1]) put(K.plain, raw(new THREE.CircleGeometry(0.1, 10)), '#2a2230', s * 0.3, 1.68, 0.4, null, flat);
    put(K.plain, ringOf(0.36, 0.05, 14).rotateZ(Math.PI), '#2a2230', 0, 1.42, 0.39, { sy: 0.45 }, flat);
    horn(-0.95, 1.7, 0, 1.15, -0.5, '#e0b050');
    horn(0.95, 1.7, 0, 0.95, 0.5, '#d8d8e0');
    horn(0, 2.4, -0.1, 1.35, 0, '#e8c060');
    stick(Object.assign({}, B, { put }), K.wood, T.L.wood, 0, 0.5, -0.5, 0, 4.6, -0.5, 0.16, 7);
    for (let i = 0; i < 5; i++) put(K.plain, sculpt(10, 5, (a, b, c) => [a * 0.36, Math.max(-0.2, b) * 0.12, c * 0.36]), i % 2 ? '#d8b050' : cl(B, i), Math.sin(i * 1.26) * 0.36, 3.5 + (i % 3) * 0.4, -0.5 + Math.cos(i * 1.26) * 0.3, { rz: 0.3 * Math.sin(i * 2) }, soft); // prettier-ignore
    put(
      K.plain,
      sculpt(9, 6, (a, b, c) => [a * 0.16, b * 0.16, c * 0.34 + 0.12]),
      '#6a4430',
      0.75,
      0.95,
      0.7,
      { ry: -0.6 },
      soft,
    );
    put(K.plain, P.cyl(0.13, 0.15, 0.55, 9), '#6a4430', 0.78, 1.2, 0.55, null, soft);
    put(K.plain, ball(0.2, 10), cl(B, 2), 0, 4.7, -0.5, null, soft);
  },
  // the clock that has melted
  'burghers+curves'(T, put) {
    const { K, B } = T,
      w = B.skin.wall(B, {});
    put(w.k, sculpt(16, 12, (a, b, c) => {
      const u = (b + 1) / 2,
        q = 1.05 - 0.55 * u + 0.16 * Math.sin(u * 9);
      return [a * q + 0.45 * Math.sin(u * 3.2), u * 4.6, c * q * 0.75];
    }), w.c, 0, 0, 0, null, soft); // prettier-ignore
    // its face, running down over the edge
    const n = 26,
      o = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        drip = Math.max(0, -Math.cos(a)) ** 3;
      o.push([Math.sin(a) * (1.12 - drip * 0.25), Math.cos(a) * 1.05 - drip * (1.0 + 0.4 * Math.sin(a * 5))]);
    }
    put(K.plain, slab(o.map(([x, y]) => [x * 1.13, y * 1.1]), 0.1), B.C.metal, 0.5, 3.6, 0.72, null, soft); // prettier-ignore
    put(K.plain, slab(o, 0.12), '#f6eedc', 0.5, 3.6, 0.76, null, flat);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        drip = Math.max(0, -Math.cos(a)) ** 3;
      put(
        K.plain,
        P.box(0.075, i % 3 ? 0.16 : 0.28, 0.03),
        '#2a2a34',
        0.5 + Math.sin(a) * 0.86,
        3.6 + Math.cos(a) * 0.82 - drip * 0.7,
        0.84,
        { rz: -a },
        flat,
      );
    }
    if (K.clocks) put({ add: (g, c, at) => K.clocks.push(Object.assign({ s: 0.85 }, at)) }, null, null, 0.5, 3.6, 0.9);
    for (let i = 0; i < 3; i++) put(K.tiles, ball(0.3 - i * 0.06, 9), cl(B, i), 0.4 + i * 0.12, 4.65 + i * 0.36, 0, null, soft);
  },
  // the clock with twenty doors
  'burghers+daykeepers'(T, put) {
    const { K, B } = T,
      y = steps(T, put, [[3.0, 0.45], [2.5, 0.45]], T.L.stone); // prettier-ignore
    put(K.plain, P.box(1.9, 4.2, 1.5), B.C.wall, 0, y + 2.1, 0, null, soft);
    clock(B, (k, g, c, x, yy, z, t, o) => put(k, g, c, x, yy, (z || 0) + 0.72, t, o), y + 3.35, 0.62);
    for (let i = 0; i < 20; i++) {
      const x = ((i % 5) - 2) * 0.35,
        h = y + 0.4 + Math.floor(i / 5) * 0.52,
        open = i === 13;
      put(K.plain, P.box(0.27, 0.4, 0.06), open ? '#2a2230' : cl(B, i), x, h, 0.76, null, { ink: 0.6, edge: 0 });
      if (open) {
        put(K.plain, P.box(0.27, 0.4, 0.05), cl(B, i), x + 0.17, h, 0.88, { ry: -1.3 }, flat);
        put(K.plain, ball(0.1, 8), '#c89058', x, h + 0.02, 0.96, null, soft);
        put(K.plain, P.cyl(0.06, 0.12, 0.2, 7), cl(B, 1), x, h - 0.12, 0.95, null, flat);
      }
    }
    for (const s of [-1, 1]) put(K.plain, slab([[-1.35, 0], [0, 1.15], [1.35, 0], [1.35, 0.2], [0, 1.38], [-1.35, 0.2]], 1.9), s > 0 ? cl(B, 0) : cl(B, 0), 0, y + 4.1 + (s > 0 ? 0 : 0.001), 0, null, soft); // prettier-ignore
    for (let i = 0; i < 7; i++) put(K.plain, sculpt(6, 5, (a, b, c) => [a * 0.1, b * 0.42, c * 0.05]), cl(B, i), (i - 3) * 0.2, y + 5.6 - Math.abs(i - 3) * 0.09, 0, { rz: -(i - 3) * 0.2 }, soft); // prettier-ignore
    for (const s of [-1, 1]) {
      stick(Object.assign({}, B, { put }), K.plain, B.C.metal, s * 1.12, y + 4.0, 0.3, s * 1.12, y + 1.6 + s * 0.5, 0.3, 0.035);
      put(
        K.plain,
        sculpt(8, 7, (a, b, c) => [a * 0.16, b * 0.3, c * 0.16]),
        T.L.wood,
        s * 1.12,
        y + 1.4 + s * 0.5,
        0.3,
        null,
        soft,
      );
    }
  },
  // the clock of glass, wound by a bean
  'burghers+domes'(T, put) {
    const { K, B } = T,
      X = Object.assign({}, B, { put });
    put(K.stone, P.cyl(1.35, 1.6, 0.7, 14), T.L.stone, 0, 0.35, 0, null, { uv: 2 });
    for (const s of [-1, 1]) stick(X, K.wood, B.C.frame, s * 1.15, 0.6, 0, s * 0.95, 4.6, 0, 0.18);
    stick(X, K.wood, B.C.frame, -1.1, 4.6, 0, 1.1, 4.6, 0, 0.2);
    glass(T, put, 0, 3.0, 0, 1.3, 2);
    put(K.plain, ringOf(1.36, 0.1, 30), B.C.metal, 0, 3.0, 0.25, null, soft);
    for (let i = 0; i < 12; i++) put(K.plain, P.box(0.09, i % 3 ? 0.2 : 0.36, 0.05), '#f8f4e6', Math.sin(i * 0.5236) * 1.08, 3 + Math.cos(i * 0.5236) * 1.08, 0.98, { rz: -i * 0.5236 }, flat); // prettier-ignore
    if (K.clocks) put({ add: (g, c, at) => K.clocks.push(Object.assign({ s: 1.05 }, at)) }, null, null, 0, 3.0, 1.32);
    // the bean, round and round one post and along the top
    const pts = [];
    for (let i = 0; i <= 30; i++)
      pts.push([1.15 - i * 0.0067 + Math.sin(i * 0.9) * 0.2, 0.6 + i * 0.137, Math.cos(i * 0.9) * 0.2, 0.045]);
    put(K.plain, tube(pts, { seg: 5 }), LEAF[2], 0, 0, 0, null, flat);
    for (let i = 2; i < 30; i += T.lite ? 5 : 2)
      leaves(T, put, pts[i][0] + 0.1, pts[i][1], pts[i][2] * 1.5, 0.15 + (i % 3) * 0.03, i);
    for (let i = 0; i < 6; i++) leaves(T, put, 0.8 - i * 0.34, 4.8 + 0.1 * Math.sin(i * 2), 0, 0.22, i);
  },
  // the cupboard as high as a house
  'burghers+finders'(T, put) {
    const { K, B } = T,
      w = 3.0,
      h = 4.9;
    put(K.wood, P.box(w + 0.3, 0.3, 1.2), B.C.frame, 0, 0.15, 0, null, soft);
    put(K.wood, P.box(w, h, 1.0), mix(T.L.wood, B.C.frame, 0.4), 0, h / 2 + 0.3, 0, null, { uv: 1.5 });
    const cols = T.lite ? 4 : 6,
      rows = T.lite ? 6 : 9;
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = ((i + 0.5) / cols - 0.5) * (w - 0.2),
          y = 0.45 + ((j + 0.5) / rows) * (h - 0.35),
          n = i * 5 + j * 7,
          out = n % 13 === 4 ? 0.34 : 0;
        put(K.wood, P.box(((w - 0.2) / cols) * 0.86, ((h - 0.35) / rows) * 0.82, 0.1 + out), n % 3 ? mix(cl(B, n), T.L.wood, 0.35) : tone(T.L.wood, 1.3), x, y, 0.52 + out / 2, null, { ink: 0.7, edge: 0 }); // prettier-ignore
        put(K.plain, raw(new THREE.PlaneGeometry(0.2, 0.09)), '#f8f2e0', x, y + 0.08, 0.578 + out, null, flat);
        if (!T.lite) put(K.plain, P.ball(0.03, 5, 4), B.C.metal, x, y - 0.08, 0.59 + out, null, flat);
        if (out) put(K.plain, i % 2 ? ball(0.13, 7) : P.box(0.2, 0.2, 0.16), cl(B, n + 1), x, y + 0.22, 0.65, { rz: 0.3 }, soft);
      }
    // gables like stairs on top, and a ladder on wheels
    put(K.wood, slab([[-1.6, 0], [1.6, 0], [1.6, 0.35], [1.1, 0.35], [1.1, 0.75], [0.6, 0.75], [0.6, 1.15], [-0.6, 1.15], [-0.6, 0.75], [-1.1, 0.75], [-1.1, 0.35], [-1.6, 0.35]], 0.9), B.C.frame, 0, h + 0.3, 0, null, soft); // prettier-ignore
    const X = Object.assign({}, B, { put });
    for (const s of [-1, 1]) stick(X, K.wood, tone(T.L.wood, 1.35), 0.75 + s * 0.26, 0.1, 1.45, 0.75 + s * 0.26, h, 0.62, 0.08);
    for (let i = 1; i < 11; i++)
      put(K.wood, P.box(0.52, 0.05, 0.06), tone(T.L.wood, 1.35), 0.75, 0.1 + i * 0.44, 1.45 - i * 0.075, null, flat);
  },
  // the serpent one can sit on
  'curves+daykeepers'(T, put) {
    const { K, B } = T,
      n = T.lite ? 24 : 48,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = t * TAU * 1.35;
      pts.push([
        Math.cos(a) * (2.6 - t * 1.5),
        0.3 + 0.26 * Math.sin(t * 13) + t ** 5 * 3.4,
        Math.sin(a) * (2.6 - t * 1.5),
        0.16 + 0.34 * Math.sin(Math.min(1, t * 1.7) * 1.57),
      ]);
    }
    put(K.tiles, tube(pts, { seg: T.lite ? 8 : 12 }), cl(B, 0), 0, 0, 0, null, soft);
    for (let i = 4; i < n - 3; i += T.lite ? 4 : 2)
      put(K.plain, P.cone(0.13, 0.36, 5), cl(B, 1 + (i % 3)), pts[i][0], pts[i][1] + pts[i][3] + 0.1, pts[i][2], null, soft);
    // its head, in a ruff of feathers, jaws a little open: it is pleased with everybody
    const [x, y, z] = pts[n],
      a = TAU * 1.35,
      ry = Math.PI - a + 0.6;
    for (let i = 0; i < 9; i++) {
      const q = (i / 8 - 0.5) * 3.5;
      put(
        K.plain,
        sculpt(6, 6, (p, b, c) => [p * 0.17, b * 0.62 + 0.62, c * 0.05]),
        cl(B, i),
        x,
        y + 0.1,
        z,
        { ry, rz: q },
        soft,
      );
    }
    put(
      K.tiles,
      sculpt(12, 8, (p, b, c) => [p * 0.42, b * 0.32 + 0.14, c * 0.72 + 0.35]),
      cl(B, 0),
      x,
      y + 0.15,
      z,
      { ry },
      soft,
    );
    put(
      K.tiles,
      sculpt(12, 6, (p, b, c) => [p * 0.36, b * 0.13 - 0.2, c * 0.6 + 0.32]),
      cl(B, 1),
      x,
      y + 0.12,
      z,
      { ry },
      soft,
    );
    for (const s of [-1, 1]) {
      const c = Math.cos(ry),
        d = Math.sin(ry);
      put(K.plain, ball(0.13, 9), '#f8f4e8', x + s * 0.3 * c + 0.45 * d, y + 0.52, z - s * 0.3 * d + 0.45 * c, null, soft);
      put(K.plain, ball(0.07, 7), '#22202a', x + s * 0.36 * c + 0.53 * d, y + 0.54, z - s * 0.36 * d + 0.53 * c, null, flat);
    }
  },
  // the tree with glass fruit
  'curves+domes'(T, put) {
    const { K, B } = T,
      w = B.skin.wall(B, {}).c;
    put(K.plain, tube([[0, -0.1, 0, 0.85], [0.1, 0.7, 0, 0.48], [-0.12, 1.8, 0.05, 0.38], [0.05, 2.9, 0, 0.34]], { seg: 12, smooth: 2 }), w, 0, 0, 0, null, soft); // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.3,
        r = 1.35 + (i % 2) * 0.35,
        y = 3.5 + (i % 3) * 0.62,
        s = 0.62 + (i % 3) * 0.13,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      put(
        K.plain,
        tube(
          [
            [0.05, 2.6, 0, 0.3],
            [x * 0.55, 3.0, z * 0.55, 0.2],
            [x, y - s * 0.9, z, 0.15],
          ],
          { seg: 8, smooth: 2 },
        ),
        w,
        0,
        0,
        0,
        null,
        soft,
      );
      glass(T, put, x, y, z, s);
      put(K.plain, P.cyl(0.05, 0.07, s * 0.7, 6), '#6a4a30', x, y - s * 0.4, z, null, flat);
      leaves(T, put, x, y + s * 0.12, z, s * 0.52, i);
    }
    glass(T, put, 0, 5.2, 0, 0.95, 2);
    leaves(T, put, 0, 5.25, 0, 0.6, 1);
    put(
      K.plain,
      tube(
        [
          [0.05, 2.8, 0, 0.32],
          [0, 4.4, 0, 0.18],
        ],
        { seg: 9 },
      ),
      w,
      0,
      0,
      0,
      null,
      soft,
    );
  },
  // the dragon of teacups
  'curves+finders'(T, put) {
    const { K, B } = T,
      n = T.lite ? 16 : 34,
      china = ['#f6f2e6', '#cfe0ea', '#f0d8d0', cl(B, 0), '#e8e0c4', cl(B, 1)],
      at = (t) => [
        (t - 0.5) * 5.2,
        1.5 + 1.15 * Math.sin(t * 8.2 + 0.4) + t * 1.2,
        0.75 * Math.sin(t * 6.5),
        0.2 + 0.5 * Math.sin(Math.min(1, t * 1.25) * 2.2),
      ];
    put(
      K.plain,
      tube(
        Array.from({ length: n }, (_, i) => at(i / (n - 1))),
        { seg: 10 },
      ),
      tone(cl(B, 2), 0.8),
      0,
      0,
      0,
      null,
      soft,
    );
    for (let i = 0; i < n; i++) {
      const [x, y, z, r] = at(i / (n - 1));
      for (let k = 0; k < (T.lite ? 3 : 6); k++) {
        const a = (k / (T.lite ? 3 : 6)) * TAU + i * 0.5;
        put(K.plain, sculpt(7, 5, (p, b, c) => [p * 0.17, Math.min(0.5, b) * 0.17, c * 0.17]), china[(i * 5 + k) % 6], x, y + Math.cos(a) * r, z + Math.sin(a) * r, { rx: a }, { ink: 0.6, edge: 0 }); // prettier-ignore
      }
      if (i % 3 === 1 && i < n - 4)
        put(
          K.plain,
          raw(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12)).rotateZ(Math.PI / 2),
          china[i % 6],
          x,
          y + r + 0.22,
          z,
          null,
          soft,
        ); // a plate on edge
    }
    // the head is a teapot
    const [x, y, z] = at(1);
    put(
      K.plain,
      sculpt(14, 9, (a, b, c) => [a * 0.62, b * 0.5, c * 0.55]),
      cl(B, 0),
      x + 0.35,
      y + 0.15,
      z,
      null,
      soft,
    );
    put(
      K.plain,
      tube(
        [
          [0.8, 0.1, 0, 0.16],
          [1.2, 0.2, 0, 0.12],
          [1.42, 0.52, 0, 0.1],
        ],
        { seg: 8, smooth: 1 },
      ),
      cl(B, 0),
      x,
      y,
      z,
      null,
      soft,
    );
    put(
      K.plain,
      sculpt(9, 5, (a, b, c) => [a * 0.33, b * 0.14, c * 0.33]),
      cl(B, 1),
      x + 0.35,
      y + 0.64,
      z,
      null,
      soft,
    );
    put(K.plain, ball(0.09, 8), '#e0b04a', x + 0.35, y + 0.83, z, null, soft);
    for (const s of [-1, 1]) {
      put(K.plain, ball(0.13, 9), '#f8f4e8', x + 0.62, y + 0.36, z + s * 0.4, null, soft);
      put(K.plain, ball(0.065, 7), '#22202a', x + 0.71, y + 0.38, z + s * 0.45, null, flat);
      for (const t of [0.24, 0.72]) {
        const [px, py, pz] = at(t);
        stick(
          Object.assign({}, B, { put }),
          K.plain,
          tone(cl(B, 2), 0.8),
          px,
          py,
          pz + s * 0.3,
          px + 0.1,
          0,
          pz + s * 0.75,
          0.26,
          7,
        );
        put(
          K.plain,
          sculpt(8, 5, (a, b, c) => [a * 0.3, Math.max(0, b) * 0.24, c * 0.26]),
          china[1],
          px + 0.18,
          0.02,
          pz + s * 0.78,
          null,
          soft,
        );
      }
    }
  },
  // gardens on a stair, under a glass sun
  'daykeepers+domes'(T, put) {
    const { K, B } = T;
    let y = 0;
    for (let i = 0; i < 4; i++) {
      const w = 3.9 - i * 0.85;
      put(K.plain, P.box(w, 0.62, w), i % 2 ? tone(B.C.wall, 0.92) : B.C.wall, 0, y + 0.31, 0, null, soft);
      put(K.plain, P.box(w + 0.1, 0.1, w + 0.1), cl(B, i), 0, y + 0.6, 0, null, soft);
      y += 0.62;
      const n = T.lite ? 2 : 4 - Math.floor(i / 2);
      for (let s = 0; s < 4; s++)
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) / n - 0.5) * w * 0.94,
            e = w / 2 - 0.16;
          leaves(T, put, [u, e, -u, -e][s], y + 0.14, [e, -u, -e, u][s], 0.21 + ((k + s + i) % 3) * 0.05, k + s + i);
        }
    }
    put(K.plain, P.cyl(0.08, 0.1, 1.3, 8), B.C.metal, 0, y + 0.6, 0, null, soft);
    put(K.panes, ball(0.78, 14), '#f0c860', 0, y + 1.95, 0, null, soft);
    put(K.glow, ball(0.42, 10), B.C.light, 0, y + 1.95, 0, null, flat);
    for (let i = 0; i < 12; i++) put(K.plain, slab([[-0.12, 0.88], [0.12, 0.88], [0, i % 2 ? 1.25 : 1.5]], 0.08), B.C.metal, 0, y + 1.95, 0, { rz: (i / 12) * TAU }, soft); // prettier-ignore
  },
  // the wheel of twenty wheels
  'daykeepers+finders'(T, put) {
    const { K, B } = T,
      X = Object.assign({}, B, { put }),
      R = 2.05,
      y = 2.95;
    for (const s of [-1, 1]) for (const e of [-1, 1]) stick(X, K.wood, T.L.wood, s * 1.5, 0, e * 0.7, 0, y, e * 0.32, 0.2, 7);
    put(K.wood, ringOf(R, 0.09, 40), T.L.wood, 0, y, 0, null, soft);
    put(K.wood, ringOf(R * 0.42, 0.07, 24), B.C.door, 0, y, 0, null, soft);
    for (let i = 0; i < 10; i++) put(K.wood, P.box(0.08, R * 2, 0.07), T.L.wood, 0, y, 0, { rz: (i / 10) * Math.PI }, soft);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU,
        x = Math.sin(a) * R,
        yy = y + Math.cos(a) * R,
        c = cl(B, i);
      put(K.wood, ringOf(0.27, 0.045, 12), c, x, yy, 0.08, null, soft);
      if (!T.lite)
        for (const e of [0, 1]) put(K.wood, P.box(0.5, 0.035, 0.04), c, x, yy, 0.08, { rz: a + (e * Math.PI) / 2 }, flat);
      // something hung from each: a pan, a bell, a boot, a key
      put(K.plain, i % 4 === 0 ? ball(0.11, 7) : i % 4 === 1 ? P.box(0.16, 0.24, 0.05) : i % 4 === 2 ? P.cone(0.11, 0.22, 8) : P.cyl(0.12, 0.12, 0.05, 9), i % 2 ? B.C.metal : cl(B, i + 1), x, yy - 0.4, 0.2, null, soft); // prettier-ignore
    }
    for (const [g, c] of B.skin.motif(B, 1.3)) put(K.plain, g, c, 0, y, 0.16, null, flat);
    put(K.stone, P.box(3.8, 0.3, 2.2), T.L.stone, 0, 0.12, 0, null, { uv: 2 });
  },
  // the glasshouse of bottles
  'domes+finders'(T, put) {
    const { K, B } = T,
      col = ['#6fae7a', '#8fc4b4', '#c8a050', '#7a9cc0', '#a8c86a', '#c07a6a'],
      rows = T.lite ? 5 : 9;
    put(
      K.plain,
      sculpt(16, 8, (a, b, c) => [a * 1.7, Math.max(0, b) * 2.9 + 0.2, c * 1.7]),
      '#3f6a40',
      0,
      0,
      0,
      null,
      soft,
    );
    for (let j = 0; j < rows; j++) {
      const t = (j + 0.5) / rows,
        a0 = t * 1.45,
        r = Math.cos(a0) * 1.95,
        y = 0.25 + Math.sin(a0) * 3.1,
        n = Math.max(4, Math.round(r * (T.lite ? 5 : 11)));
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) * 0.5) / n) * TAU;
        if (j < rows * 0.55 && Math.cos(a) > 0.93) continue; // the way in
        // the bottom of a bottle, looking out
        put(K.plain, raw(new THREE.CircleGeometry(T.lite ? 0.26 : 0.15, 8)).rotateX(-a0).rotateY(a), col[(i * 3 + j) % 6], Math.sin(a) * r, y, Math.cos(a) * r, null, flat); // prettier-ignore
        if (!T.lite && (i + j) % 5 === 0) put(K.plain, raw(P.cyl(0.05, 0.09, 0.4, 6)).rotateX(Math.PI / 2 - a0).rotateY(a), col[(i + j) % 6], Math.sin(a) * (r + 0.16), y + 0.05, Math.cos(a) * (r + 0.16), null, flat); // prettier-ignore
      }
    }
    put(K.wood, ringOf(0.72, 0.09, 16), T.L.wood, 0, 0.9, 1.95, { sy: 1.25 }, soft);
    put(K.plain, raw(new THREE.CircleGeometry(0.68, 16)), '#20301f', 0, 0.9, 1.93, { sy: 1.25 }, flat);
    leaves(T, put, 0, 3.5, 0, 0.5, 0);
    leaves(T, put, 0.35, 3.8, 0.1, 0.36, 1);
  },
};
export { THINGS };
