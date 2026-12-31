/* Kinds of town, and what stands between the houses, drawn (commission 17; rules/towncorners.js says what stands where).

     cornerTown(T, S, townId, build)   all of it, a piece at a time. T: the town (street.js), build(x, z, ry, i): one of their small houses, 3.4 m square
     basinSheets(S, townId, at, ts)    the water in it, as a mesh of its own, or null

   Shapes follow the bones and surfaces the skin, as everywhere (frame.js). A town of two peoples has things of either's. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { R } from '../ctx.js';
import { grid, loft, sculpt, tube } from '../shape.js';
import { mix, tone } from './colour.js';
import { bench as plankBench, pot } from './bits.js';
import { COMMON } from './common.js';
import { tree as landTree } from './lands.js';
import { glaze } from './curves.js';
import { townOf, wallBlock } from './street.js';
import { basinSheet } from '../water.js';

const { sin, cos, PI, abs } = Math;
const TAU = PI * 2;
const flat = { edge: 0, ink: 0 },
  soft = { edge: 0 };
const GREEN = { cold: '#5f7f68', hot: '#7f9150', steppe: '#87954e', wet: '#4a9152', ashen: '#77806a', temperate: '#55913f' };
const green = (T, i) => tone(GREEN[T.st.folk.land] || GREEN.temperate, [1, 1.1, 0.9][(i || 0) % 3]);
const ring = (r0, r1, n, a0, a1) => raw(new THREE.RingGeometry(r0, r1, n || 32, 1, a0 || 0, a1 || TAU)).rotateX(-PI / 2);
const slab = (r, h, n) => P.cyl(r, r * 1.02, h, n || 24);
// a pool: a rim of h and the water in it
function pool(T, put, r, h, c, n) {
  put(T.K.stone, raw(new THREE.CylinderGeometry(r, r * 1.04, h, n || 24, 1, true)), c, 0, h / 2, 0, null, { uv: 2 });
  put(T.K.stone, ring(r - 0.24, r + 0.05, n || 24), tone(c, 1.08), 0, h + 0.01, 0, null, { uv: 2 });
  put(
    T.K.stone,
    raw(new THREE.CylinderGeometry(r - 0.24, r - 0.24, h, n || 24, 1, true)).scale(-1, 1, 1),
    tone(c, 0.8),
    0,
    h / 2,
    0,
    null,
    soft,
  );
  put(T.K.plain, raw(new THREE.CircleGeometry(r - 0.22, n || 24)).rotateX(-PI / 2), '#4f8fa8', 0, h * 0.72, 0, null, flat);
  put(T.K.plain, ring((r - 0.24) * 0.5, (r - 0.24) * 0.56, n || 24), '#a8d4de', 0, h * 0.72 + 0.012, 0, null, flat);
}
// water through the air, from one place to another: a clear bow
const jet = (T, put, a, b, up, w) =>
  put(T.K.plain, tube([0, 0.25, 0.5, 0.75, 1].map((u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + up * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u, w * (1 - 0.3 * u)]), { seg: 6, smooth: 2 }), '#bfe4ec', 0, 0, 0, null, flat); // prettier-ignore

/* ---------- a place to sit, a thing to look at, water ---------- */
const OF = {
  burghers: {
    bench(T, put, i) {
      const c = i % 2 ? '#f0ebdc' : T.C.shutter;
      put(T.K.wood, P.box(2.3, 0.08, 0.5), c, 0, 0.46, 0, null, { uv: 1 });
      for (const s of [-1, 1]) {
        put(T.K.wood, P.box(0.09, 0.9, 0.09), tone(c, 0.85), s * 1.08, 0.45, -0.22, null, soft);
        put(T.K.wood, P.box(0.09, 0.62, 0.09), tone(c, 0.85), s * 1.08, 0.31, 0.2, null, soft);
        put(T.K.wood, P.box(0.09, 0.06, 0.52), c, s * 1.08, 0.66, 0, null, soft);
      }
      // the back is cut in two humps
      for (let k = 0; k < 9; k++)
        put(
          T.K.wood,
          P.box(0.15, 0.42 + 0.12 * abs(sin((k / 8) * TAU)), 0.04),
          c,
          (k - 4) * 0.245,
          0.74,
          -0.24,
          { rx: -0.1 },
          soft,
        );
      for (const s of [-1, 1])
        pot(put, T.K, s * 1.55, 0, 1.2, '#b8653f', T.C.flowers[(i + (s > 0 ? 1 : 0)) % T.C.flowers.length]);
    },
    // the goose who gave the alarm: larger than she was, and with a chain of office
    statue(T, put) {
      const c = '#5f8a78',
        { K, L } = T;
      put(K.stone, P.box(1.5, 1.1, 1.5), L.stone, 0, 0.55, 0, null, { uv: 2 });
      put(K.stone, P.box(1.75, 0.16, 1.75), tone(L.stone, 1.08), 0, 1.15, 0, null, { uv: 2 });
      put(
        K.plain,
        sculpt(16, 10, (a, b, d) => [a * 0.42, b * 0.44 + (d < 0 ? 0.24 * d * d : 0), d * 0.74]),
        c,
        0,
        1.98,
        0,
        null,
        { gloss: 0.4 },
      );
      put(K.plain, tube([[0, 2.1, 0.45, 0.2], [0, 2.6, 0.66, 0.13], [0, 3.05, 0.56, 0.12], [0, 3.2, 0.72, 0.15], [0, 3.17, 0.86, 0.1]], { seg: 9, smooth: 3 }), c, 0, 0, 0, null, { gloss: 0.4 }); // prettier-ignore
      put(K.plain, P.cone(0.09, 0.32, 7), '#c89a3c', 0, 3.15, 1.06, { rx: PI / 2 }, { gloss: 0.5 });
      for (const s of [-1, 1]) {
        put(K.plain, P.cyl(0.05, 0.05, 0.5, 6), '#c89a3c', s * 0.18, 1.45, 0.05, null, soft);
        put(K.plain, P.box(0.24, 0.05, 0.32), '#c89a3c', s * 0.18, 1.25, 0.12, null, soft);
        put(
          K.plain,
          sculpt(9, 6, (a, b, d) => [a * 0.08, b * 0.3, d * 0.62 - 0.1]),
          tone(c, 0.86),
          s * 0.42,
          2.04,
          -0.05,
          { rz: s * 0.16 },
          soft,
        );
      }
      put(K.plain, raw(new THREE.TorusGeometry(0.25, 0.035, 6, 16)).rotateX(1.2), '#e2b64a', 0, 2.34, 0.56, null, flat);
      put(K.plain, raw(P.cyl(0.11, 0.11, 0.03, 12)).rotateX(PI / 2), '#e2b64a', 0, 2.14, 0.84, null, flat);
      put(K.plain, P.box(0.8, 0.36, 0.03), '#d8b458', 0, 0.62, 0.77, null, { gloss: 0.5 });
    },
    // the pump, scrubbed
    fountain(T, put) {
      const { K, L, C } = T;
      put(K.stone, P.box(2.6, 0.7, 1.3), L.stone, 0, 0.35, 0.5, null, { uv: 2 });
      put(K.plain, P.box(2.2, 0.02, 0.92), '#4f8fa8', 0, 0.71, 0.5, null, flat);
      put(K.stone, P.box(0.85, 2.3, 0.85), tone(L.stone, 1.05), 0, 1.15, -0.6, null, { uv: 2 });
      put(K.stone, P.box(1.05, 0.16, 1.05), L.stone, 0, 2.36, -0.6, null, { uv: 2 });
      put(K.plain, P.ball(0.32, 12, 8), '#e2b64a', 0, 2.72, -0.6, null, { gloss: 0.5 });
      put(
        K.plain,
        tube(
          [
            [0, 1.5, -0.2, 0.07],
            [0, 1.55, 0.2, 0.065],
            [0, 1.36, 0.34, 0.06],
          ],
          { seg: 7, smooth: 2 },
        ),
        '#d8a848',
        0,
        0,
        0,
        null,
        { gloss: 0.5 },
      );
      jet(T, put, [0, 1.34, 0.34], [0, 0.72, 0.5], 0.05, 0.05);
      put(
        K.wood,
        tube(
          [
            [0.44, 1.9, -0.6, 0.05],
            [0.95, 1.75, -0.45, 0.04],
            [1.02, 1.0, -0.3, 0.05],
          ],
          { seg: 6, smooth: 2 },
        ),
        C.shutter,
        0,
        0,
        0,
        null,
        soft,
      );
      T.B.skin.motif(T.B, 0.36).forEach(([g, c]) => put(K.plain, raw(g), c, 0, 1.85, -0.15, null, flat));
    },
  },
  daykeepers: {
    bench(T, put, i) {
      const { K, C, L } = T,
        c = mix(L.stone, '#f2e8d4', 0.6);
      put(K.stone, P.box(2.7, 0.3, 0.9), c, 0, 0.15, 0, null, { uv: 2 });
      put(K.stone, P.box(2.3, 0.16, 0.7), tone(c, 1.06), 0, 0.38, -0.06, null, { uv: 2 });
      put(K.stone, P.box(2.3, 0.5, 0.2), c, 0, 0.7, -0.36, null, { uv: 2 });
      for (const k of [-1, 0, 1])
        put(
          K.plain,
          raw(P.cyl(0.13, 0.13, 0.04, 14)).rotateX(PI / 2),
          C.cloth[(i + k + 3) % C.cloth.length],
          k * 0.72,
          0.72,
          -0.25,
          null,
          flat,
        );
      put(K.cloth, P.box(1, 0.05, 0.52), C.cloth[i % C.cloth.length], 0.45, 0.48, 0, null, { uv: 1, edge: 0 });
    },
    // somebody of stone, who sits and looks at the days going by
    statue(T, put) {
      const { K, C, L } = T,
        c = mix(L.stone, '#cfc4ac', 0.4);
      put(K.stone, P.box(2, 0.4, 2), c, 0, 0.2, 0, null, { uv: 2 });
      put(K.stone, P.box(1.6, 0.4, 1.6), tone(c, 1.06), 0, 0.6, 0, null, { uv: 2 });
      put(K.plain, P.box(1.2, 1.15, 0.8), c, 0, 1.38, -0.1, null, { jitter: 0.04 });
      for (const s of [-1, 1]) {
        put(K.plain, P.box(0.44, 0.38, 1), tone(c, 0.95), s * 0.36, 1.0, 0.26, null, soft); // knees
        put(K.plain, P.box(0.22, 0.86, 0.3), tone(c, 0.95), s * 0.62, 1.4, 0.12, { rx: -0.35 }, soft);
      }
      put(K.plain, P.box(0.96, 0.86, 0.76), tone(c, 1.05), 0, 2.38, -0.04, null, { jitter: 0.03 });
      for (const s of [-1, 1]) {
        put(K.plain, P.box(0.24, 0.08, 0.05), '#3e4450', s * 0.21, 2.46, 0.35, null, flat);
        put(K.plain, raw(P.cyl(0.17, 0.17, 0.1, 14)).rotateZ(PI / 2), C.cloth[1], s * 0.53, 2.36, 0.02, null, soft);
      }
      put(K.plain, P.box(0.13, 0.26, 0.1), tone(c, 0.9), 0, 2.34, 0.36, null, soft);
      put(K.plain, P.box(0.34, 0.06, 0.05), '#6a4a42', 0, 2.12, 0.35, null, flat);
      for (let k = -2; k <= 2; k++)
        put(
          K.plain,
          P.box(0.19, 0.62 - abs(k) * 0.12, 0.08),
          C.cloth[(k + 4) % C.cloth.length],
          k * 0.24,
          3.08 - abs(k) * 0.05,
          -0.1,
          { rz: -k * 0.16 },
          soft,
        );
      put(K.plain, raw(P.cyl(0.34, 0.34, 0.08, 20)).rotateX(PI / 2), C.cloth[0], 0, 1.4, 0.52, null, soft);
      put(K.plain, raw(P.cyl(0.17, 0.17, 0.1, 16)).rotateX(PI / 2), '#e6b84c', 0, 1.4, 0.53, null, flat);
    },
    // water that comes down five steps, and is in no hurry on any
    fountain(T, put) {
      const { K, C, L } = T,
        c = mix(L.stone, '#f2e8d4', 0.55);
      for (let k = 0; k < 4; k++) {
        const z = -0.9 + k * 0.55,
          y = 1.5 - k * 0.36;
        put(K.stone, P.box(2.4, y, 0.56), k % 2 ? c : tone(c, 1.06), 0, y / 2, z, null, { uv: 2 });
        put(K.plain, P.box(0.62, 0.02, 0.57), '#5f9fb4', 0, y + 0.012, z, null, flat);
        put(K.plain, P.box(0.62, 0.36, 0.02), '#a8d4de', 0, y - 0.17, z + 0.285, null, flat);
        for (const s of [-1, 1])
          put(
            K.plain,
            P.box(0.3, 0.05, 0.4),
            C.cloth[(k + (s > 0 ? 1 : 0)) % C.cloth.length],
            s * 0.85,
            y + 0.025,
            z,
            null,
            flat,
          );
      }
      put(K.stone, P.box(2.6, 0.34, 0.9), c, 0, 0.17, 1.25, null, { uv: 2 });
      put(K.plain, P.box(2.2, 0.02, 0.6), '#4f8fa8', 0, 0.345, 1.25, null, flat);
    },
  },
  afronauts: {
    bench(T, put, i) {
      const { K, C } = T,
        n = 9,
        a = (k) => (k / (n - 1) - 0.5) * 1.5;
      put(K.plain, grid(6, n - 1, false, (q, k) => { const u = (q / 6) * TAU; return [sin(a(k)) * (1.9 + 0.3 * cos(u)), 0.46 + 0.07 * sin(u), 1.6 - cos(a(k)) * (1.9 + 0.3 * cos(u))]; }), C.id === 'chalk' ? '#f2f0ec' : C.cloth[i % C.cloth.length], 0, 0, 0, null, { gloss: 0.6 }); // prettier-ignore
      put(
        K.chrome,
        loft(
          [
            { y: 0.42, r: 0.4 },
            { y: 0.24, r: 0.09 },
            { y: 0.03, r: 0.36 },
          ],
          { seg: 16, bottom: true },
        ),
        '#dcdce4',
        0,
        0,
        -0.26,
      );
      for (const k of [1, 7])
        put(K.chrome, P.cyl(0.04, 0.16, 0.42, 8), '#dcdce4', sin(a(k)) * 1.9, 0.21, 1.6 - cos(a(k)) * 1.9, null, soft);
      put(K.neon, grid(4, n - 1, false, (q, k) => { const u = (q / 4) * TAU; return [sin(a(k)) * (2.22 + 0.03 * cos(u)), 0.5 + 0.03 * sin(u), 1.6 - cos(a(k)) * (2.22 + 0.03 * cos(u))]; }), C.light, 0, 0, 0, null, flat); // prettier-ignore
    },
    // she who found the way here by ear
    statue(T, put) {
      const { K, C } = T,
        g = '#d9a441',
        o = { gloss: 0.6 };
      put(K.plain, slab(1.15, 0.3), '#2c2836', 0, 0.15, 0, null, { gloss: 0.4 });
      for (const r of [0.55, 0.72, 0.89, 1.06]) put(K.plain, ring(r - 0.015, r + 0.015, 28), '#5a5468', 0, 0.312, 0, null, flat);
      put(K.plain, loft([{ y: 2.35, r: 0.2 }, { y: 2.1, rx: 0.34, rz: 0.22 }, { y: 1.6, rx: 0.22, rz: 0.18 }, { y: 1.3, rx: 0.32, rz: 0.24 }, { y: 0.5, rx: 0.5, rz: 0.46 }, { y: 0.3, rx: 0.62, rz: 0.56 }], { seg: 16 }), g, 0, 0, 0, null, o); // prettier-ignore
      put(K.plain, P.cyl(0.1, 0.12, 0.3, 10), g, 0, 2.45, 0, null, o);
      put(
        K.plain,
        sculpt(12, 9, (a, b, d) => [a * 0.19, b * 0.25, d * 0.21]),
        g,
        0,
        2.74,
        0.03,
        null,
        o,
      );
      put(
        K.plain,
        sculpt(16, 10, (a, b, d) => [a * 0.5, b * 0.46, d * 0.42 - 0.1]),
        '#8a5a26',
        0,
        2.96,
        -0.06,
        null,
        { jitter: 0.05 },
      );
      for (const s of [-1, 1]) {
        put(
          K.plain,
          tube(
            [
              [s * 0.3, 2.12, 0, 0.09],
              [s * 0.62, 2.25, 0.08, 0.075],
              [s * 0.36, 2.72, 0.1, 0.06],
            ],
            { seg: 8, smooth: 2 },
          ),
          g,
          0,
          0,
          0,
          null,
          o,
        ); // a hand to each ear
        put(K.plain, raw(P.cyl(0.15, 0.15, 0.1, 16)).rotateZ(PI / 2), C.cloth[1], s * 0.25, 2.74, 0.04, null, o);
      }
      put(K.neon, raw(new THREE.TorusGeometry(0.78, 0.03, 6, 30)), C.light, 0, 2.9, -0.4, null, flat);
    },
    fountain(T, put) {
      const { K, C } = T;
      pool(T, put, 1.65, 0.42, '#d8d6e0', 30);
      put(
        K.chrome,
        loft(
          [
            { y: 1.25, r: 0.5 },
            { y: 1.1, r: 0.34 },
            { y: 0.8, r: 0.09 },
            { y: 0.25, r: 0.2 },
          ],
          { seg: 18, top: true },
        ),
        '#e2e2ea',
        0,
        0,
        0,
      );
      for (let i = 0; i < (T.lite ? 5 : 9); i++) {
        const a = (i / (T.lite ? 5 : 9)) * TAU;
        jet(T, put, [sin(a) * 0.45, 1.24, cos(a) * 0.45], [sin(a) * 1.15, 0.32, cos(a) * 1.15], 0.42, 0.035);
      }
      put(K.neon, raw(new THREE.TorusGeometry(1.7, 0.03, 6, 36)).rotateX(PI / 2), C.light, 0, 0.44, 0, null, flat);
    },
  },
  domes: {
    bench(T, put, i) {
      const { K, C, L } = T;
      for (const s of [-1, 1]) {
        for (const e of [-1, 1])
          put(
            K.wood,
            tube(
              [
                [s * 1.1, 0, e * 0.34, 0.035],
                [s * 1.02, 0.52, -e * 0.24, 0.035],
              ],
              { seg: 6 },
            ),
            L.wood,
            0,
            0,
            0,
            null,
            soft,
          );
        put(
          K.wood,
          tube(
            [
              [s * 1.02, 0.5, -0.26, 0.035],
              [s * 1.02, 1.05, -0.46, 0.03],
            ],
            { seg: 6 },
          ),
          L.wood,
          0,
          0,
          0,
          null,
          soft,
        );
      }
      // canvas, sagging a little
      put(K.cloth, grid(6, 8, false, (q, k) => { const u = q / 6, x = k / 8 - 0.5; const z = u < 0.5 ? 0.3 - u * 1.1 : -0.25 - (u - 0.5) * 0.4, y = u < 0.5 ? 0.5 : 0.5 + (u - 0.5) * 1.1; return [x * 2.04, y - 0.1 * (1 - 4 * x * x) * (u < 0.5 ? 1 : 0.4), z]; }), mix(C.cloth[i % C.cloth.length], green(T, i), 0.55), 0, 0, 0, null, { uv: 1, edge: 0 }); // prettier-ignore
      // a hexagon of beans at the end of it
      put(K.wood, P.cyl(0.42, 0.36, 0.55, 6), L.wood, 1.65, 0.28, -0.1, null, { uv: 1 });
      for (let k = 0; k < 3; k++) put(K.plain, tube([[1.65 + 0.2 * sin(k * 2.1), 0.5, -0.1 + 0.2 * cos(k * 2.1), 0.03], [1.65 + 0.1 * sin(k * 2.1 + 1), 1.2, -0.1, 0.025], [1.65, 1.9, -0.1, 0.02]], { seg: 5, smooth: 2 }), green(T, k), 0, 0, 0, null, flat); // prettier-ignore
      if (!T.lite) for (let k = 0; k < 8; k++) put(K.plain, sculpt(7, 4, (a, b, d) => [a * 0.13, b * 0.03, d * 0.09]), green(T, k), 1.65 + 0.16 * sin(k * 1.9), 0.7 + k * 0.15, -0.1 + 0.16 * cos(k * 1.9), { ry: k }, flat); // prettier-ignore
    },
    // the first bean, in copper, as it came up
    statue(T, put) {
      const { K, L } = T,
        c = '#4f9a84',
        o = { gloss: 0.4 };
      put(K.stone, P.cyl(1.1, 1.2, 0.35, 6), L.stone, 0, 0.17, 0, null, { uv: 2 });
      put(
        K.plain,
        sculpt(11, 5, (a, b, d) => [a * 0.75, Math.max(0, b) * 0.28, d * 0.75]),
        '#6a5040',
        0,
        0.34,
        0,
        null,
        soft,
      );
      put(
        K.plain,
        tube(
          [
            [0, 0.4, 0, 0.13],
            [0.12, 1.2, 0, 0.12],
            [0.1, 2, 0.1, 0.11],
            [-0.2, 2.55, 0.2, 0.1],
            [-0.55, 2.5, 0.25, 0.1],
          ],
          { seg: 10, smooth: 3 },
        ),
        c,
        0,
        0,
        0,
        null,
        o,
      );
      for (const s of [-1, 1]) put(K.plain, sculpt(14, 9, (a, b, d) => [a * 0.24 + s * 0.15, b * 0.5 - 0.12 * a * a, d * 0.36]), tone(c, s > 0 ? 1.12 : 0.95), -0.72, 2.18, 0.26, { rz: 0.5 + s * 0.16 }, o); // prettier-ignore
      for (const s of [-1, 1]) put(K.plain, sculpt(11, 5, (a, b, d) => [a * 0.52 + 0.45, b * 0.05 + 0.2 * a, d * 0.3 * (1 - 0.4 * a)]), tone(c, 1.2), 0.08, 1.75, 0.05, { ry: s * 1.3 + 0.4 }, o); // prettier-ignore
    },
    fountain(T, put) {
      const { K, C, L } = T;
      pool(T, put, 1.65, 0.45, L.stone, 6);
      // a leaf to catch the rain, and a leaf under it
      for (const [y, r, a] of [[2, 0.95, 0], [1.25, 0.72, 2.4]]) // prettier-ignore
        put(K.plain, sculpt(16, 6, (p, q, d) => [p * r, (q < 0 ? q * 0.06 : 0.02) + 0.2 * (p * p + d * d), d * r]), green(T, y > 1.5 ? 1 : 0), sin(a) * 0.35, y, cos(a) * 0.35, { rx: 0.14, ry: a }, soft); // prettier-ignore
      put(
        K.plain,
        tube(
          [
            [0, 0.3, 0, 0.08],
            [0.1, 1.2, 0.05, 0.07],
            [0, 2.02, 0, 0.05],
          ],
          { seg: 7, smooth: 2 },
        ),
        green(T, 2),
        0,
        0,
        0,
        null,
        soft,
      );
      jet(T, put, [0.1, 2.1, 0.9], [0.25, 1.4, 0.2], 0.1, 0.03);
      jet(T, put, [0.5, 1.4, -0.6], [0.85, 0.4, -0.95], 0.12, 0.03);
      for (let i = 0; i < 3; i++) {
        put(K.plain, slab(0.2, 0.02, 10), green(T, i), sin(i * 2.1 + 0.7) * 0.95, 0.35, cos(i * 2.1 + 0.7) * 0.95, null, flat);
        put(
          K.plain,
          P.ball(0.07, 7, 5),
          C.flowers[i % C.flowers.length],
          sin(i * 2.1 + 0.7) * 0.95,
          0.42,
          cos(i * 2.1 + 0.7) * 0.95,
          null,
          flat,
        );
      }
    },
  },
  curves: {
    // a creature that has lain down to be sat on
    bench(T, put, i) {
      const { K, C } = T,
        o = { uv: 1, edge: 0 };
      void C;
      const at = (u) => [(u - 0.5) * 3, 0.36 + 0.06 * sin(u * 9 + i), 0.24 * sin(u * TAU)];
      put(K.tiles, tube([0, 0.12, 0.3, 0.5, 0.7, 0.88, 1].map((u, k) => [...at(u), [0.1, 0.24, 0.3, 0.32, 0.3, 0.24, 0.17][k]]), { seg: 12, smooth: 3 }), glaze(T, i), 0, 0, 0, null, o); // prettier-ignore
      put(K.tiles, tube([0.12, 0.3, 0.5, 0.7, 0.88].map((u, k) => { const [x, y, z] = at(u); return [x, y + 0.5 + 0.1 * sin(k * 2), z - 0.28, 0.1]; }), { seg: 9, smooth: 3 }), glaze(T, i + 1), 0, 0, 0, null, o); // prettier-ignore
      for (const u of [0.2, 0.42, 0.64, 0.84]) {
        const [x, y, z] = at(u);
        put(
          K.plain,
          tube(
            [
              [x, y, z - 0.2, 0.05],
              [x, y + 0.5, z - 0.28, 0.045],
            ],
            { seg: 6 },
          ),
          '#efe6d6',
          0,
          0,
          0,
          null,
          soft,
        );
        put(
          K.plain,
          sculpt(8, 6, (a, b, d) => [a * 0.13, b * 0.16, d * 0.18]),
          '#efe6d6',
          x,
          0.13,
          z + 0.12,
          null,
          soft,
        );
      }
      for (const s of [-1, 1]) put(K.plain, P.ball(0.05, 7, 5), '#2c2c34', 1.55, 0.5, s * 0.1, null, flat);
    },
    // nobody has said what it is; children know
    statue(T, put) {
      const { K, C } = T;
      put(
        K.tiles,
        sculpt(16, 8, (a, b, d) => [a * 1.05, Math.max(0, b) * 0.6, d * 1.05]),
        glaze(T, 2),
        0,
        0,
        0,
        null,
        { uv: 1, edge: 0 },
      );
      put(K.wall, loft([0, 1, 2, 3, 4, 5, 6].map((k) => ({ y: 3.1 - k * 0.45, r: [0.12, 0.42, 0.5, 0.34, 0.3, 0.42, 0.55][k], x: 0.12 * sin(k), z: 0.1 * cos(k * 1.3) })), { seg: 14, fold: (a, t) => 1 + 0.09 * sin(a * 5 + t * 7) }), C.wall, 0, 0, 0, null, { uv: 2, edge: 0 }); // prettier-ignore
      for (const s of [-1, 1]) {
        put(
          K.plain,
          sculpt(9, 7, (a, b, d) => [a * 0.13, b * 0.17, d * 0.08]),
          '#23262e',
          s * 0.2,
          2.45,
          0.42,
          { rz: -s * 0.2 },
          flat,
        );
        put(K.plain, P.ball(0.045, 6, 4), '#fff6e0', s * 0.22, 2.5, 0.5, null, flat);
      }
      put(
        K.plain,
        sculpt(9, 5, (a, b, d) => [a * 0.12, b * 0.05, d * 0.06]),
        '#7a3a34',
        0,
        2.12,
        0.4,
        null,
        flat,
      );
      for (let k = 0; k < 5; k++) put(K.tiles, sculpt(8, 6, (a, b, d) => [a * 0.13, b * 0.2, d * 0.13]), glaze(T, k), 0.42 * sin(k * 1.257), 3.2, 0.42 * cos(k * 1.257), { rz: -0.5 * sin(k * 1.257), rx: 0.5 * cos(k * 1.257) }, { uv: 1, edge: 0 }); // prettier-ignore
    },
    fountain(T, put) {
      const { K } = T;
      put(K.tiles, raw(new THREE.TorusGeometry(1.5, 0.26, 10, 34)).rotateX(PI / 2), glaze(T, 0), 0, 0.3, 0, null, {
        uv: 1,
        edge: 0,
      });
      put(K.plain, raw(new THREE.CircleGeometry(1.42, 26)).rotateX(-PI / 2), '#4f9ab0', 0, 0.36, 0, null, flat);
      put(K.plain, ring(0.8, 0.88, 30), '#b2dbe2', 0, 0.372, 0, null, flat);
      // a fish that stands on its chin
      put(
        K.tiles,
        tube(
          [
            [0, 0.55, 0.3, 0.3],
            [0, 0.75, 0, 0.42],
            [0, 1.25, -0.25, 0.36],
            [0, 1.85, -0.1, 0.2],
            [0, 2.2, 0.22, 0.09],
          ],
          { seg: 12, smooth: 3 },
        ),
        glaze(T, 1),
        0,
        0,
        0,
        null,
        { uv: 1, edge: 0 },
      );
      for (const s of [-1, 1]) {
        put(
          K.tiles,
          sculpt(9, 5, (a, b, d) => [a * 0.34 + s * 0.3, b * 0.09, d * 0.2]),
          glaze(T, 3),
          0,
          2.3,
          0.3,
          { rz: s * 0.55 },
          { uv: 1, edge: 0 },
        );
        put(K.plain, P.ball(0.1, 8, 6), '#fbf4e2', s * 0.3, 0.82, 0.3, null, flat);
        put(K.plain, P.ball(0.055, 6, 5), '#23262e', s * 0.36, 0.83, 0.36, null, flat);
      }
      jet(T, put, [0, 0.6, 0.6], [0, 0.38, 1.15], 0.18, 0.05);
    },
  },
  finders: {
    // two chairs that do not know each other, and a trunk
    bench(T, put, i) {
      const { K, C, L } = T;
      if (i % 2) {
        // half a bath, with a cushion
        put(K.plain, grid(8, 12, false, (q, k) => { const u = (q / 8) * PI * 0.62, a = (k / 12 - 0.5) * PI; return [sin(a) * 1.15, 0.42 + 0.62 * (1 - cos(u)) * 0.9 - 0.1, -cos(a) * 0.55 * sin(u) + 0.2]; }), '#f2efe8', 0, 0, 0, null, { gloss: 0.5 }); // prettier-ignore
        put(K.cloth, P.box(1.9, 0.16, 0.6), C.cloth[i % C.cloth.length], 0, 0.42, 0.05, null, { uv: 1 });
        for (const s of [-1, 1])
          put(
            K.plain,
            sculpt(8, 6, (a, b, d) => [a * 0.12, b * 0.2, d * 0.12]),
            '#c89a3c',
            s * 0.8,
            0.18,
            0.1,
            null,
            { gloss: 0.5 },
          );
        return;
      }
      plankBench(put, K, L.wood, 1.2, -0.45, 0, true);
      for (const s of [-1, 1])
        for (const e of [-1, 1]) put(K.wood, P.cyl(0.03, 0.04, 0.46, 6), C.shutter, 0.72 + s * 0.2, 0.23, e * 0.2, null, soft);
      put(K.wood, P.cyl(0.29, 0.29, 0.06, 14), C.shutter, 0.72, 0.48, 0, null, soft);
      put(K.wood, raw(new THREE.TorusGeometry(0.27, 0.035, 6, 16)), C.shutter, 0.72, 0.86, -0.24, { rx: -0.12 }, soft);
      put(K.wood, P.box(0.6, 0.42, 0.5), '#7a4a34', 1.5, 0.22, 0, { ry: 0.12 }, { uv: 1 });
      put(K.plain, P.box(0.62, 0.05, 0.06), '#c89a3c', 1.5, 0.3, 0.24, { ry: 0.12 }, flat);
    },
    // a horse, of ladders, a barrel and an oar
    statue(T, put) {
      const { K, C, L } = T;
      put(K.wood, P.box(2.2, 0.5, 1.4), L.wood, 0, 0.25, 0, null, { uv: 1.5 });
      put(K.wood, raw(P.cyl(0.42, 0.42, 1.35, 14)).rotateX(PI / 2), L.wood, 0, 1.7, -0.05, null, { uv: 1 });
      for (const z of [-0.5, 0, 0.42])
        put(K.plain, raw(new THREE.TorusGeometry(0.43, 0.03, 5, 18)), '#5a5a62', 0, 1.7, z, null, flat);
      for (const s of [-1, 1]) for (const e of [-1, 1]) {
        put(K.wood, tube([[s * 0.28, 1.45, e * 0.5, 0.06], [s * 0.34, 0.95, e * 0.5 + 0.12, 0.05], [s * 0.32, 0.5, e * 0.5, 0.06]], { seg: 6 }), [C.shutter, L.wood, C.cloth[0], C.cloth[2] || C.cloth[1]][(s > 0 ? 1 : 0) + (e > 0 ? 2 : 0)], 0, 0, 0, null, soft); // prettier-ignore
      } // prettier-ignore
      for (const s of [-1, 1])
        put(
          K.wood,
          tube(
            [
              [s * 0.13, 1.9, 0.5, 0.04],
              [s * 0.13, 2.75, 1.0, 0.04],
            ],
            { seg: 5 },
          ),
          C.cloth[1],
          0,
          0,
          0,
          null,
          soft,
        );
      for (let k = 0; k < 4; k++)
        put(K.wood, P.box(0.28, 0.05, 0.05), C.cloth[1], 0, 2.05 + k * 0.2, 0.59 + k * 0.118, null, soft);
      put(
        K.plain,
        sculpt(10, 7, (a, b, d) => [a * 0.17, b * 0.2, d * 0.42]),
        '#a8acb4',
        0,
        2.82,
        1.25,
        { rx: 0.45 },
        { gloss: 0.5 },
      ); // (a kettle)
      for (const s of [-1, 1]) put(K.plain, P.cone(0.07, 0.24, 5), '#a8acb4', s * 0.12, 3.08, 1.0, null, soft);
      for (let k = 0; k < 6; k++)
        put(
          K.plain,
          P.cyl(0.025, 0.05, 0.7, 5),
          k % 2 ? '#d8b463' : '#c9a353',
          0.05 * (k - 2.5),
          1.65,
          -0.95,
          { rx: 0.55 },
          flat,
        );
    },
    // kettles, one under another
    fountain(T, put) {
      const { K, C, L } = T;
      put(K.wood, P.cyl(1.2, 1.08, 0.55, 18), L.wood, 0, 0.27, 0, null, { uv: 1 });
      for (const y of [0.14, 0.42])
        put(K.plain, raw(new THREE.TorusGeometry(1.17, 0.03, 5, 26)).rotateX(PI / 2), '#5a5a62', 0, y, 0, null, flat);
      put(K.plain, raw(new THREE.CircleGeometry(1.1, 22)).rotateX(-PI / 2), '#4f8fa8', 0, 0.56, 0, null, flat);
      put(K.wood, P.cyl(0.07, 0.09, 3, 7), C.shutter, 0, 1.6, -0.2, null, soft);
      const at = [[0.42, 2.7, 1], [-0.42, 2.05, -1], [0.42, 1.4, 1]]; // prettier-ignore
      at.forEach(([x, y, s], k) => {
        const c = ['#c87a4a', '#a8acb4', C.cloth[1]][k];
        put(
          K.plain,
          loft(
            [
              { y: 0.3, r: 0.14 },
              { y: 0.22, r: 0.26 },
              { y: 0, r: 0.3 },
            ],
            { seg: 14, top: true, bottom: true },
          ),
          c,
          x,
          y,
          -0.2,
          null,
          { gloss: 0.5 },
        );
        put(
          K.plain,
          tube(
            [
              [x - s * 0.22, y + 0.08, -0.2, 0.06],
              [x - s * 0.5, y + 0.3, -0.2, 0.04],
            ],
            { seg: 6 },
          ),
          c,
          0,
          0,
          0,
          null,
          { gloss: 0.5 },
        );
        put(K.plain, raw(new THREE.TorusGeometry(0.2, 0.025, 5, 14, PI)), '#3a3a42', x, y + 0.26, -0.2, null, flat);
        const n = at[k + 1];
        jet(T, put, [x - s * 0.52, y + 0.3, -0.2], n ? [n[0], n[1] + 0.3, -0.2] : [x - s * 0.75, 0.58, 0], 0.06, 0.03);
      });
    },
  },
};
const own = (T, kind) => (OF[T.st.folk.parts.bones] || OF.burghers)[kind];

/* ---------- on the ground of one kind of town ---------- */
// a hedge, from the middle of its tile half way to each neighbour that is hedge too
function hedge(T, put, joined, i) {
  const { K, C, lite } = T,
    dry = T.st.folk.land === 'hot' || T.st.folk.land === 'ashen',
    c = dry ? C.wall : green(T, i),
    kit = dry ? K.wall : K.plain,
    h = dry ? 0.8 : 1.35,
    o = dry ? { uv: 2 } : { jitter: 0.08 };
  put(kit, dry ? P.box(0.7, h, 0.7) : sculpt(lite ? 8 : 12, lite ? 5 : 8, (a, b, d) => [a * 0.78, b * 0.8, d * 0.78]), c, 0, h / 2, 0, null, o); // prettier-ignore
  for (const [dx, dz] of joined)
    put(
      kit,
      P.box(dx ? T.ts / 2 : dry ? 0.6 : 1, h, dz ? T.ts / 2 : dry ? 0.6 : 1),
      c,
      (dx * T.ts) / 4,
      h / 2,
      (dz * T.ts) / 4,
      null,
      o,
    );
  if (T.st.folk.land === 'cold') {
    for (const [dx, dz] of joined)
      put(
        K.plain,
        P.box(dx ? T.ts / 2 : 1.04, 0.14, dz ? T.ts / 2 : 1.04),
        '#eef4f8',
        (dx * T.ts) / 4,
        h + 0.04,
        (dz * T.ts) / 4,
        null,
        flat,
      );
    return;
  }
  if (dry) pot(put, K, 0, 0, 1.1, T.L.stone, C.flowers[i % C.flowers.length]);
  else if (!lite && i % 2)
    for (let k = 0; k < 6; k++)
      put(
        K.plain,
        P.ball(0.085, 6, 4),
        C.flowers[i % C.flowers.length],
        0.72 * sin(k * 2.4 + i),
        0.5 + 0.13 * k,
        0.72 * cos(k * 2.4 + i),
        null,
        flat,
      );
}
/* One side of an arcade, a tile wide: an arch on two pillars, and the roof from it over the walk behind. Each people's arch: pointed, stepped, round, of struts. */
const ARCHED = {
  burghers: (u) => Math.sqrt(Math.max(0, 1 - u * u)),
  daykeepers: (u) => (abs(u) < 0.34 ? 1 : abs(u) < 0.67 ? 0.62 : 0.3) * (abs(u) < 0.99 ? 1 : 0),
  afronauts: (u) => Math.pow(Math.max(0, 1 - Math.pow(abs(u), 3.4)), 0.42),
  domes: (u) => (abs(u) < 0.5 ? 1 : (1 - abs(u)) * 2),
  curves: (u) => 1 - Math.pow(abs(u), 2.2),
  finders: (u) => Math.max(0, 1 - abs(u + 0.12) * 0.92),
};
function arch(T, put, q, i) {
  const { K, C, L, ts, lite, B } = T,
    bones = T.st.folk.parts.bones,
    H = 3.75,
    w = ts / 2,
    op = w - 0.27,
    rise = 1.35,
    y0 = 2,
    f = ARCHED[bones] || ARCHED.burghers,
    n = lite ? 8 : 18,
    s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.lineTo(-w, H);
  s.lineTo(w, H);
  s.lineTo(w, 0);
  s.lineTo(op, 0);
  for (let k = 0; k <= n; k++) {
    const u = 1 - (2 * k) / n;
    s.lineTo(u * op, y0 + rise * f(Math.max(-0.995, Math.min(0.995, u))));
  }
  s.lineTo(-op, 0);
  put(K.wall, raw(new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false, curveSegments: 1 })).translate(0, 0, -0.18), C.walls ? C.walls[i % C.walls.length] : C.wall, 0, 0, 0, null, { uv: 2 }); // prettier-ignore
  put(K.stone, P.box(2 * op, 0.5, 0.34), L.stone, 0, 0.25, 0, null, { uv: 2 }); // the low wall one leans on
  put(K.stone, P.box(2 * op, 0.09, 0.5), tone(L.stone, 1.1), 0, 0.54, 0, null, { uv: 2 });
  put(K.wood, P.box(ts, 0.14, 0.5), C.trim || C.frame, 0, H + 0.05, 0, null, soft);
  if (q.corner) return;
  // the roof, down toward the garden
  const rf = B.skin.roofing(B),
    dz = ts * 0.98;
  put(rf.k, P.box(ts + 0.02, 0.14, dz + 0.5), rf.c, 0, H + 0.42, -dz / 2 + 0.05, { rx: 0.17 }, rf.o);
  put(K.wood, P.box(ts, 0.12, 0.14), C.frame, 0, H + 0.62, -dz + 0.12, null, soft);
  put(K.wood, P.box(0.13, H + 0.6, 0.13), C.frame, -w + 0.07, (H + 0.6) / 2, -dz + 0.12, null, soft);
  if (i % 2 === 0) put(K.plain, P.cyl(0.11, 0.15, 0.3, 8), T.C.light || '#ffd890', 0, H - 0.55, -0.6, null, flat);
}
// a bed in the garden of the court: a low hedge in the shape of what they like, flowers in it, and something clipped in the middle
function bed(T, put, i) {
  const { K, C, lite } = T,
    n = { daykeepers: 4, domes: 6, burghers: 4 }[T.st.folk.parts.bones] || 24;
  put(
    K.plain,
    raw(new THREE.TorusGeometry(1.55, 0.2, 6, n)).rotateX(PI / 2),
    green(T, 2),
    0,
    0.2,
    0,
    { ry: PI / n },
    { jitter: 0.06 },
  );
  put(K.plain, slab(1.45, 0.12, n), '#6a4e3a', 0, 0.06, 0, { ry: PI / n }, soft);
  for (let k = 0; k < (lite ? 7 : 20); k++) {
    const a = k * 2.4,
      d = 0.55 + 0.7 * Math.sqrt((k % 10) / 10);
    put(K.plain, P.cyl(0.015, 0.02, 0.3, 4), green(T, 1), sin(a) * d, 0.24, cos(a) * d, null, flat);
    put(K.plain, P.ball(0.095, 7, 5), C.flowers[(i + (k % 2)) % C.flowers.length], sin(a) * d, 0.42, cos(a) * d, null, flat);
  }
  put(K.plain, sculpt(lite ? 8 : 13, lite ? 6 : 9, (a, b, d) => { const r = 0.5 * (1 - 0.35 * b) * (1 + 0.12 * sin(b * 9)); return [a * r, 0.9 + b * 0.85, d * r]; }), green(T, 0), 0, 0.1, 0, null, { jitter: 0.07 }); // prettier-ignore
}
// letters nobody can read from here, and their sign over them: on a wall, or on a stone of its own
function writing(T, put, z, y, w, i) {
  const { K, C } = T,
    c = T.st.folk.parts.skin === 'curves' ? '#f2ead8' : mix(T.L.stone, '#f4ecd8', 0.6);
  put(K.plain, P.box(w, 1.25, 0.08), c, 0, y, z, null, soft);
  put(K.plain, P.box(w + 0.16, 0.1, 0.16), C.trim || C.frame, 0, y + 0.66, z, null, soft);
  for (let k = 0; k < 6; k++) {
    const l = w * (0.5 + 0.32 * abs(sin(k * 2.7 + i)));
    put(
      K.plain,
      P.box(l, 0.06, 0.02),
      mix(c, '#2c2430', 0.78),
      -(w - 0.24 - l) / 2,
      y + 0.42 - k * 0.16,
      z + Math.sign(z) * 0.045,
      null,
      flat,
    );
  }
}
function stele(T, put, q, i) {
  const { K, L, B } = T;
  put(K.stone, P.box(2.1, 0.3, 0.7), L.stone, 0, 0.15, 0, null, { uv: 2 });
  put(K.stone, P.box(1.8, 2.2, 0.34), L.stone, 0, 1.35, 0, null, { uv: 2 });
  writing(T, put, 0.2, 1.35, 1.5, i);
  B.skin.motif(B, 0.3).forEach(([g, c]) => put(K.plain, raw(g), c, 0, 2.24, 0.19, null, flat));
}

/* ---------- boats ---------- */
function boat(T, put, i) {
  const { K, C, L, lite } = T,
    bones = T.st.folk.parts.bones,
    big = i % 3 === 0,
    len = big ? 5.4 : 3.2,
    w = big ? 1.75 : 1.15,
    c = C.cloth[i % C.cloth.length],
    end = { daykeepers: 0.9, afronauts: 0.5, curves: 0.35 }[bones] || 0.6;
  if (bones === 'finders' && !big) {
    // a bath, or a wardrobe lying on its back
    if (i % 2)
      put(K.plain, loft([{ y: 0.62, rx: 0.62, rz: 1.1 }, { y: 0.05, rx: 0.42, rz: 0.85 }], { seg: 18 }), '#f2efe8', 0, 0, 0, null, { gloss: 0.5 }); // prettier-ignore
    else put(K.wood, P.box(1.2, 0.6, 2.2), L.wood, 0, 0.3, 0, null, { uv: 1 });
    put(K.wood, P.cyl(0.04, 0.05, 2.3, 6), L.wood, 0, 1.5, 0.2, null, soft);
    put(K.cloth, P.box(1.1, 1.1, 0.03), c, 0, 1.95, 0.24, { ry: 0.3 }, { uv: 1, edge: 0 });
    return;
  }
  // the hull: ribs from bow to stern
  const m = lite ? 8 : 14,
    ribs = 8,
    wide = (u) => Math.pow(Math.max(0, 1 - Math.pow(abs(u), 2.6)), end) * (w / 2),
    lift = (u) => 0.55 + 0.42 * Math.pow(abs(u), 3) * (bones === 'daykeepers' ? 2 : 1);
  put(K.wood, grid(m, ribs, false, (r, k) => { const u = (r / m) * 2 - 1, a = (k / ribs) * PI; return [-cos(a) * wide(u), lift(u) - sin(a) * (0.62 + 0.42 * abs(u) ** 3), (u * len) / 2]; }), c, 0, 0, 0, null, { uv: 1 }); // prettier-ignore
  put(
    K.wood,
    grid(m, 2, false, (r, k) => {
      const u = (r / m) * 2 - 1;
      return [(1 - k) * wide(u) * 0.96, lift(u) - 0.22, (u * len) / 2];
    }),
    L.wood,
    0,
    0,
    0,
    null,
    { uv: 1, edge: 0 },
  ); // the boards within // prettier-ignore
  for (const s of [-1, 1]) put(K.wood, tube(Array.from({ length: 7 }, (_, k) => { const u = (k / 6) * 1.94 - 0.97; return [s * wide(u), lift(u) + 0.02, (u * len) / 2, 0.045]; }), { seg: 5, smooth: 2 }), tone(c, 0.7), 0, 0, 0, null, soft); // prettier-ignore
  if (!big) {
    put(K.wood, P.box(w * 0.8, 0.05, 0.3), tone(L.wood, 1.1), 0, 0.52, 0.1, null, soft);
    for (const s of [-1, 1]) put(K.wood, P.cyl(0.03, 0.03, 2, 5), L.wood, s * 0.25, 0.62, 0.1, { rx: PI / 2, ry: s * 0.1 }, soft);
    return;
  }
  // a mast, and a sail that is mostly put away
  put(K.wood, P.cyl(0.06, 0.09, 4.6, 7), L.wood, 0, 2.6, 0.5, null, soft);
  if (bones === 'afronauts') {
    put(
      K.plain,
      sculpt(16, 9, (a, b, d) => [a * 0.75, Math.max(0, b) * 0.95, d * 1.1]),
      '#f0eef4',
      0,
      0.5,
      -0.7,
      null,
      { gloss: 0.6 },
    );
    put(
      K.neon,
      raw(new THREE.TorusGeometry(0.76, 0.03, 5, 20))
        .rotateX(PI / 2)
        .scale(1, 1, 1.45),
      C.light,
      0,
      0.62,
      -0.7,
      null,
      flat,
    );
  } else {
    put(
      K.cloth,
      raw(P.cyl(0.13, 0.17, 2.6, 8)).rotateX(PI / 2),
      C.cloth[(i + 1) % C.cloth.length],
      0,
      1.75,
      -0.8,
      { rx: 0.08 },
      { uv: 1, edge: 0 },
    );
    put(K.wood, P.box(w * 0.72, 0.5, 1), C.wall, 0, 0.72, -1.6, null, soft); // the cabin
    put(K.wood, P.box(w * 0.85, 0.08, 1.15), C.roof, 0, 1, -1.6, null, soft);
    if (bones === 'burghers') pot(put, K, 0, -0.95, 0.8, '#b8653f', C.flowers[i % C.flowers.length]);
  }
  put(K.cloth, P.box(0.02, 0.28, 0.6), C.cloth[(i + 2) % C.cloth.length], 0, 4.72, 0.22, null, flat);
}
function* harbour(T, k, box) {
  const { K, C, L, ts, at } = T,
    x = (box.x0 + box.x1) / 2;
  for (const b of k.water) {
    const n = b.y1 - b.y0 + 1,
      out = k.side; // the water is on this side of the quay
    let i = b.y0;
    for (let y = b.y0 + 1; y < b.y1; y += 2, i++) {
      yield;
      // moored along the quay, and a few out on the water, turned as the wind had them
      const near = i % 2;
      if (near) boat(T, T.stand(at(out > 0 ? b.x0 : b.x1) - out * (ts * 0.5 - 1.15), at(y), 0), i);
      else if (n > 4) boat(T, T.stand(at(x) + out * 1.5, at(y), 0.5 + i), i + 1);
    }
    const stone = tone(L.stone, 1.05),
      X0 = at(b.x0) - ts / 2,
      X1 = at(b.x1) + ts / 2,
      Z0 = at(b.y0) - ts / 2,
      Z1 = at(b.y1) + ts / 2,
      put = T.stand(0, 0, 0);
    // the edge, all round
    for (const [
      cx,
      cz,
      w,
      d,
    ] of [[X0 - 0.2, (Z0 + Z1) / 2, 0.6, Z1 - Z0 + 1], [X1 + 0.2, (Z0 + Z1) / 2, 0.6, Z1 - Z0 + 1], [(X0 + X1) / 2, Z0 - 0.2, X1 - X0 + 1, 0.6], [(X0 + X1) / 2, Z1 + 0.2, X1 - X0 + 1, 0.6]]) // prettier-ignore
      put(K.stone, P.box(w, 0.42, d), stone, cx, 0.2, cz, null, { uv: 2 });
    const q = out > 0 ? X0 - 0.2 : X1 + 0.2;
    for (let y = b.y0; y <= b.y1; y += 2) {
      put(K.plain, loft([{ y: 0.95, r: 0.17 }, { y: 0.84, r: 0.2 }, { y: 0.78, r: 0.12 }, { y: 0.4, r: 0.15 }], { seg: 10, top: true }), '#3c3c46', q, 0, at(y), null, { gloss: 0.3 }); // prettier-ignore
    }
  }
  // at the far corner a light for whoever comes in, however that may be
  const b = k.water[1],
    put = T.stand(at(k.side > 0 ? b.x1 : b.x0), at(b.y1), 0),
    n = { daykeepers: 4, domes: 6 }[T.st.folk.parts.bones] || 16;
  put(K.stone, slab(1.7, 1, n), L.stone, 0, 0.5, 0, null, { uv: 2 });
  put(
    K.wall,
    loft(
      [
        { y: 6.2, r: 0.75 },
        { y: 1, r: 1.25 },
      ],
      { seg: n, exact: true },
    ),
    C.wall,
    0,
    0,
    0,
    null,
    { uv: 2 },
  );
  for (const y of [2.4, 4.2])
    put(K.plain, P.cyl(1.25 - (y + 0.8) * 0.085 + 0.09, 1.25 - y * 0.085 + 0.1, 0.8, n), C.cloth[0], 0, y + 0.2, 0, null, soft);
  put(K.wood, slab(1.05, 0.16, n), C.trim || C.frame, 0, 6.3, 0, null, soft);
  put(K.glow, P.cyl(0.42, 0.42, 0.9, 10), C.light || '#ffd890', 0, 6.85, 0, null, flat);
  const rf = T.B.skin.roofing(T.B);
  put(rf.k, P.cone(0.95, 0.95, n), rf.c, 0, 7.75, 0, null, rf.o);
  T.K.lamps.push(at(k.side > 0 ? b.x1 : b.x0), 6.8, at(b.y1));
}
/* The river: its banks, the arches it comes in and goes out by, the little bridges, and the houses that stand on the large one. */
function* river(T, k, build) {
  const { K, C, L, ts, at } = T,
    put = T.stand(0, 0, 0),
    y0 = k.water[0].y0,
    y1 = k.water[0].y1,
    Z0 = at(y0) - ts / 2,
    Z1 = at(y1) + ts / 2;
  let i = 0;
  for (const b of k.water) {
    const X0 = at(b.x0) - ts / 2,
      X1 = at(b.x1) + ts / 2;
    for (const z of [Z0 - 0.15, Z1 + 0.15])
      put(K.stone, P.box(X1 - X0 + 0.3, 0.42, 0.55), tone(L.stone, 1.05), (X0 + X1) / 2, 0.2, z, null, { uv: 2 });
    for (let x = b.x0 + 1; x < b.x1; x += 3, i++) if (i % 2) boat(T, T.stand(at(x), Z0 + 1.2, PI / 2 + 0.06), 1 + i * 2);
    yield;
  }
  for (const [x, s] of [
    [k.lo, 1],
    [k.hi, -1],
  ]) {
    // prettier-ignore
    const p = T.stand(at(x), (Z0 + Z1) / 2, (s * PI) / 2),
      w = Z1 - Z0 + 1.6;
    if (!k.walled) {
      p(K.stone, P.box(w, 2.6, ts * 0.8), L.stone, 0, 1.3, 0, null, { uv: 2 });
      p(K.stone, P.box(w + 0.4, 0.3, ts * 0.8 + 0.4), tone(L.stone, 1.1), 0, 2.7, 0, null, { uv: 2 });
    }
    const z = k.walled ? ts / 2 + 0.06 : ts * 0.4 + 0.03;
    p(
      K.plain,
      raw(new THREE.CircleGeometry(1.9, 20, 0, PI)).scale(Math.min(1.6, (w - 1.4) / 3.8), 1, 1),
      '#1c222c',
      0,
      0.2,
      z,
      null,
      flat,
    );
    for (let q = -3; q <= 3; q++)
      p(
        K.plain,
        P.box(0.07, 1.95 * Math.sqrt(1 - (q / 4) ** 2), 0.05),
        '#4a4a54',
        q * 0.65,
        0.2 + 0.97 * Math.sqrt(1 - (q / 4) ** 2),
        z + 0.05,
        null,
        flat,
      );
  }
  // the small bridges: a step up and a step down, and a rail for leaning on
  const cuts = [];
  for (let j = 1; j < k.water.length; j++) if (k.water[j].x0 - k.water[j - 1].x1 === 2) cuts.push(k.water[j].x0 - 1);
  for (const x of cuts) {
    const p = T.stand(at(x), (Z0 + Z1) / 2, 0),
      len = Z1 - Z0;
    p(K.wood, P.box(ts - 0.5, 0.16, len + 0.6), L.wood, 0, 0.16, 0, null, { uv: 1 });
    for (const s of [-1, 1]) {
      const m = 8;
      p(K.wood, tube(Array.from({ length: m + 1 }, (_, q) => [s * (ts / 2 - 0.3), 0.95 + 0.3 * sin((q / m) * PI), (q / m - 0.5) * len, 0.05]), { seg: 6, smooth: 2 }), C.shutter, 0, 0, 0, null, soft); // prettier-ignore
      for (let q = 0; q <= m; q += 1) p(K.wood, P.box(0.09, 0.95 + 0.3 * sin((q / m) * PI), 0.09), C.shutter, s * (ts / 2 - 0.3), (0.95 + 0.3 * sin((q / m) * PI)) / 2, (q / m - 0.5) * len, null, soft); // prettier-ignore
    }
    yield;
  }
  // the houses on the bridge, on brackets over the water
  for (const q of k.things.filter((o) => o.kind === 'onbridge')) {
    yield* build(at(q.x), at(q.y), q.ry, q.x * 7 + q.n);
    const p = T.stand(at(q.x), at(q.y), q.ry);
    for (const s of [-1.2, 0, 1.2])
      p(
        K.wood,
        tube(
          [
            [s, 0.1, -1.4, 0.11],
            [s, 0.42, -2, 0.09],
          ],
          { seg: 5 },
        ),
        C.frame,
        0,
        0,
        0,
        null,
        soft,
      );
  }
}
// The field for the next ship: rings and spokes painted on the ground, a sign for whoever looks down, and lights
function landing(T) {
  const { K, C, ts, at, c } = T,
    put = T.stand(at(c), at(c), 0),
    white = '#efeaf2',
    paint = (r, w, col, a, b) => put(K.plain, ring(r, r + w, 48, a, b), col, 0, 0.19, 0, null, flat);
  paint(ts * 1.2, 0.45, white);
  paint(ts * 2.4, 0.8, C.cloth[0]);
  paint(ts * 3.5, 0.4, white);
  for (let i = 0; i < 12; i++)
    paint(ts * 4.1, 0.6, i % 2 ? C.cloth[1 % C.cloth.length] : white, (i / 12) * TAU, (0.62 / 12) * TAU);
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 3; k++) {
      const a = PI / 4 + (i * PI) / 2,
        d = ts * (2.95 + k * 0.3);
      put(K.plain, raw(new THREE.ShapeGeometry(new THREE.Shape([[-0.8, 0], [0, 0.55], [0.8, 0], [0.8, 0.28], [0, 0.83], [-0.8, 0.28]].map(([x, y]) => new THREE.Vector2(x, y))))).rotateX(-PI / 2), k === 1 ? C.cloth[0] : white, sin(a) * d, 0.192, cos(a) * d, { ry: a }, flat); // prettier-ignore
    }
}
function light(T, put, i) {
  const { K, C } = T;
  put(
    K.chrome,
    loft(
      [
        { y: 0.5, r: 0.34 },
        { y: 0.34, r: 0.5 },
        { y: 0, r: 0.62 },
      ],
      { seg: 18, top: true },
    ),
    '#d8d8e2',
    0,
    0.02,
    0,
  );
  put(
    K.glow,
    sculpt(12, 6, (a, b, d) => [a * 0.3, Math.max(0, b) * 0.28, d * 0.3]),
    i % 2 ? C.light : mix(C.light, C.cloth[0], 0.6),
    0,
    0.5,
    0,
    null,
    flat,
  );
  put(K.neon, raw(new THREE.TorusGeometry(0.62, 0.03, 5, 22)).rotateX(PI / 2), C.light, 0, 0.1, 0, null, flat);
}

/* ---------- all of it ---------- */
function* cornerTown(T, S, townId, build) {
  const k = R.cornersOf(S, townId);
  if (!k) return;
  const { K, ts, at } = T,
    theirs = townOf(T.st),
    has = (kinds, x, y) => k.things.some((q) => kinds.includes(q.kind) && q.x === x && q.y === y);
  k.walled = !!S.areas[townId].walled;
  if (k.sort === 'quay' && k.water.length) yield* harbour(T, k, k.water[0]);
  if (k.sort === 'river') yield* river(T, k, build);
  if (k.sort === 'landing') landing(T);
  if (k.water.length)
    for (const b of k.water) {
      // under the water it is dark
      const w = (b.x1 - b.x0 + 1) * ts,
        d = (b.y1 - b.y0 + 1) * ts;
      T.stand(at(b.x0) - ts / 2 + w / 2, at(b.y0) - ts / 2 + d / 2, 0)(K.plain, raw(new THREE.PlaneGeometry(w, d)).rotateX(-PI / 2), '#2f5866', 0, 0.14, 0, null, flat); // prettier-ignore
    }
  let i = Math.floor(T.r() * 7);
  for (const q of k.things) {
    i++;
    const x = at(q.x),
      z = at(q.y),
      put = T.stand(x, z, q.ry);
    if (['bench', 'statue', 'fountain'].includes(q.kind))
      own(T, q.kind)(
        T,
        q.kind === 'bench' && q.at !== 'water' ? T.stand(x - sin(q.ry) * 0.6, z - cos(q.ry) * 0.6, q.ry) : put,
        i,
      );
    else if (q.kind === 'tree') {
      if (T.st.folk.land === 'temperate' && i % 3 === 0) COMMON.fruit(T, put, i);
      else landTree(T, put, i);
    } else if (q.kind === 'hedge')
      hedge(T, T.stand(x, z, 0), [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => has(['hedge', 'tree'], q.x + dx, q.y + dy)), i); // prettier-ignore
    else if (q.kind === 'arch') arch(T, put, q, i);
    else if (q.kind === 'bed') bed(T, put, i);
    else if (q.kind === 'light') light(T, put, i);
    else if (q.kind === 'stele') stele(T, put, q, i);
    else if (q.kind === 'wall') {
      const B = wallBlock(T, x, z, 0),
        end = !has(['wall'], q.x - 1, q.y) || !has(['wall'], q.x + 1, q.y);
      if (end) theirs.gate(T, B, ts * 1.05, true);
      else theirs.wall(T, B, ts);
      if (q.read && !end) for (const s of [1, -1]) writing(T, put, s * (ts / 2 + 0.12), 1.75, 2.6, i);
    }
    yield;
  }
}
const basinSheets = (S, townId, at, ts) => {
  const k = R.cornersOf(S, townId);
  if (!k || !k.water.length) return null;
  const f = R.folkAt(S, R.townById(S, townId));
  return basinSheet(
    k.water.map((b) => [at(b.x0) - ts / 2, at(b.y0) - ts / 2, at(b.x1) + ts / 2, at(b.y1) + ts / 2]),
    { cold: '#7fa8b8', wet: '#4f8f86', hot: '#4fa3a8', ashen: '#6a7f86' }[f.land] || '#4f93a4',
    f.land === 'cold' ? 1 : 0,
  );
};
export { basinSheets, cornerTown };
