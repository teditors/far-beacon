/* What a town has in common (commission 15): the well in its square, the arch over each gate, and what the land has laid against its
   wall. Until now every people had the same well and the same beam.

     WELL[bones](B, T)       the well, its middle at B's own, at most 2 m out from it and clear at the front
     ARCH[bones](B, T, ts)   what spans a gate between its two towers: nothing lower than 4 m over the road, z outward
     DRESS[land](B, o)       what the land puts on either: along a top w long and d deep at height y
     BANK[land](B, T, ts)    what lies against the outer wall, on the outside, along one stretch of it

   Shapes follow the bones and surfaces the skin, as in a building (frame.js), so a mixed people has its own of these too. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { grid, sculpt, tube } from '../shape.js';
import { mix } from './colour.js';
import { glaze, stone } from './curves.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 },
  soft = { edge: 0 },
  TAU = Math.PI * 2;
const disc = (r, n) => raw(new THREE.CircleGeometry(r, n || 20)).rotateX(-Math.PI / 2);
const across = (r, len, n) => raw(P.cyl(r, r, len, n || 8)).rotateZ(Math.PI / 2);
const bow = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n - 0.5));
// the water in it, dark and a little way down
const water = (B, r, y) => B.put(B.K.plain, disc(r, 18), '#23485c', 0, y, 0, null, flat);
// a ring of stones, n of them, in rows
function curb(B, r, h, n, rows, col) {
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < n; i++) {
      const a = ((i + row * 0.5) / n) * TAU;
      B.put(
        B.K.stone,
        P.box(((TAU * (r + 0.2)) / n) * 1.0, h / rows + 0.01, 0.42),
        mix(col, i % 3 ? '#ffffff' : '#3a3430', 0.05 + ((i * 7 + row * 3) % 4) * 0.025),
        Math.sin(a) * r,
        (row + 0.5) * (h / rows),
        Math.cos(a) * r,
        { ry: a },
        { uv: 2 },
      );
    }
}
function bucket(B, x, y, z, col, s) {
  s = s || 1;
  B.put(B.K.wood, P.cyl(0.24 * s, 0.18 * s, 0.4 * s, 10), col, x, y, z, null, soft);
  for (const o of [-0.1, 0.1])
    B.put(
      B.K.plain,
      raw(new THREE.TorusGeometry((0.215 + o * 0.15) * s, 0.02, 4, 12)).rotateX(Math.PI / 2),
      '#4a4a52',
      x,
      y + o * s,
      z,
      null,
      flat,
    );
}
const sign = (B, x, y, z, s) => B.skin.motif(B, s).forEach(([g, c]) => B.put(B.K.plain, raw(g), c, x, y, z, null, flat));

/* ---------- the well ---------- */
const WELL = {
  // swept, and with a roof better than some people's; the rope is coiled and the crank is oiled
  burghers(B) {
    const { K, C, L } = B,
      n = B.lite ? 8 : 12,
      rf = B.skin.roofing(B);
    curb(B, 1.3, 0.8, n, 2, L.stone);
    water(B, 1.15, 0.36);
    for (const s of [-1, 1]) {
      B.put(K.wood, P.box(0.2, 3, 0.2), C.frame, s * 1.5, 1.5, 0);
      stick(B, K.wood, C.frame, s * 1.5, 2.1, 0, s * 0.85, 2.85, 0, 0.13);
    }
    B.put(K.wood, P.box(3.5, 0.18, 0.2), C.frame, 0, 2.95, 0);
    B.put(rf.k, raw(P.prism(2.5, 1.15, 3.7)).rotateY(Math.PI / 2), rf.c, 0, 3.02, 0, null, rf.o);
    B.put(K.wood, across(0.14, 2.8, 9), L.wood, 0, 2.1, 0, null, soft);
    B.put(K.cloth, across(0.19, 0.7, 9), '#d8c090', 0.1, 2.1, 0, null, soft);
    B.put(K.cloth, P.cyl(0.025, 0.025, 0.7, 5), '#d8c090', 0, 1.78, 0.14, null, flat);
    bucket(B, 0, 1.28, 0.14, L.wood);
    if (B.lite) return { y: 4.15, w: 3.6, d: 0.3 };
    stick(B, K.plain, '#4a4a52', 1.6, 2.1, 0, 1.85, 2.1, 0, 0.06);
    stick(B, K.plain, '#4a4a52', 1.85, 2.1, 0, 1.85, 1.75, 0.2, 0.06);
    sign(B, 0, 3.5, 1.02, 0.6);
    B.skin.finial(B, 1.7, 4.1, 0, 0.35);
    return { y: 4.15, w: 3.2, d: 0.3 };
  },
  // three steps up to it, for a well is a kind of temple: a frame of stone, and the jar comes up through the middle of it
  daykeepers(B) {
    const { K, L } = B,
      w = B.skin.wall(B, {});
    [
      [3.9, 0.22],
      [3.3, 0.44],
      [2.75, 0.9],
    ].forEach(([s, h], i) => {
      for (const e of [-1, 1]) {
        const t = i < 2 ? 0.75 : 0.45; // (each a square ring, open in the middle)
        B.put(K.stone, P.box(s, h, t), mix(L.stone, '#ffffff', 0.12 + 0.08 * i), 0, h / 2, e * (s - t) * 0.5, null, { uv: 2 });
        B.put(K.stone, P.box(t, h, s - 2 * t), mix(L.stone, '#ffffff', 0.12 + 0.08 * i), e * (s - t) * 0.5, h / 2, 0, null, {
          uv: 2,
        });
      }
    });
    B.put(K.plain, P.box(1.9, 0.02, 1.9), '#23485c', 0, 0.6, 0, null, flat);
    for (const s of [-1, 1]) {
      B.put(w.k, P.box(0.5, 2.5, 0.75), w.c, s * 1.2, 2.05, 0, null, w.o);
      B.put(K.stone, P.box(0.3, 0.3, 0.65), L.stone, s * 0.85, 3.05, 0, null, { uv: 2 });
    }
    B.put(K.stone, P.box(3.2, 0.5, 0.95), mix(L.stone, '#ffffff', 0.2), 0, 3.5, 0, null, { uv: 2 });
    B.put(K.wood, across(0.09, 2, 8), L.wood, 0, 2.8, 0, null, soft);
    B.put(K.cloth, P.cyl(0.025, 0.025, 1.1, 5), '#d8c090', 0, 2.25, 0, null, flat);
    B.put(
      K.plain,
      sculpt(10, 7, (a, b, d) => [a * 0.26 * (1 - 0.3 * b), b * 0.32, d * 0.26 * (1 - 0.3 * b)]),
      '#b0603c',
      0,
      1.42,
      0,
      null,
      soft,
    );
    if (!B.lite) for (const z of [0.5, -0.5]) sign(B, 0, 3.5, z, 0.46);
    if (!B.lite) for (const s of [-1, 0, 1]) B.skin.cap(B, B.face(0, 0.2, 0), s * 1.15, 3.75, 0.5, s === 1);
    return { y: 4.2, w: 2.6, d: 0.6 };
  },
  // it does not draw water. It receives it
  afronauts(B) {
    const { K, C } = B,
      shine = mix('#e8e6f0', C.wall, 0.15);
    B.put(K.chrome, raw(new THREE.TorusGeometry(1.45, 0.3, 10, B.lite ? 14 : 28)).rotateX(Math.PI / 2).scale(1, 1.5, 1), shine, 0, 0.45, 0, null, soft); // prettier-ignore
    B.put(
      K.neon,
      raw(new THREE.TorusGeometry(1.45, 0.07, 6, B.lite ? 14 : 28)).rotateX(Math.PI / 2),
      C.cloth[1],
      0,
      0.92,
      0,
      null,
      flat,
    );
    water(B, 1.25, 0.5);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + Math.PI / 6 + Math.PI;
      B.put(
        K.chrome,
        tube(bow(8, (t) => [Math.sin(a) * (1.75 - 1.2 * (t + 0.5) ** 2.2), (t + 0.5) * 3.3, Math.cos(a) * (1.75 - 1.2 * (t + 0.5) ** 2.2), 0.13 - 0.05 * (t + 0.5)]), { seg: 8 }), // prettier-ignore
        shine,
        0,
        0,
        0,
        null,
        soft,
      );
    }
    B.skin.disc(B, { x: 0, y: 3.35, z: 0, r: 0.95, h: 0.4 });
    B.put(K.glow, P.cyl(0.2, 0.2, 0.05, 12), C.light, 0, 3.05, 0, null, flat);
    B.put(K.chrome, P.cyl(0.05, 0.05, 1.5, 7), shine, 0, 2.4, 0, null, soft);
    B.put(K.chrome, P.ball(0.24, 12, 9), shine, 0, 1.6, 0, null, soft);
    if (!B.lite) B.skin.finial(B, 0, 3.6, 0, 0.55);
    return { y: 3.72, w: 1.5, d: 1.5 };
  },
  // rain, caught by a leaf of glass and led down a stalk; nobody has ever lowered anything into it
  domes(B) {
    const { K, C } = B,
      white = mix('#ffffff', C.wall, 0.25),
      leaf = (i) => mix('#6fae5a', C.cloth[i % C.cloth.length], 0.25);
    B.put(K.plain, raw(new THREE.TorusGeometry(1.4, 0.36, 9, B.lite ? 14 : 26)).rotateX(Math.PI / 2).scale(1, 1.25, 1), white, 0, 0.42, 0, null, soft); // prettier-ignore
    water(B, 1.15, 0.52);
    // the stalk rises out of the rim behind and bends over
    B.put(K.plain, tube([[0, 0.3, -1.45, 0.16], [0, 1.6, -1.6, 0.12], [0, 2.8, -1.1, 0.1], [0, 3.3, -0.1, 0.08]], { seg: 8, smooth: 3 }), white, 0, 0, 0, null, soft); // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      B.put(
        K.panes,
        grid(5, 5, false, (r, c) => {
          const v = r / 4,
            u = (c / 4 - 0.5) * 2 * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.04)) * 0.62,
            d = v * 1.75;
          return [Math.sin(a) * d + Math.cos(a) * u, 0.42 * v * v + 0.12 * u * u, Math.cos(a) * d - Math.sin(a) * u];
        }),
        leaf(i),
        0,
        3.3,
        -0.05,
        null,
        soft,
      );
    }
    B.put(K.plain, P.cyl(0.035, 0.02, 1.7, 7), '#9fd0e6', 0, 2.4, -0.05, null, flat);
    if (!B.lite)
      for (let i = 0; i < 7; i++) {
        const a = 0.9 + (i / 6) * (TAU - 1.8);
        B.put(
          K.plain,
          sculpt(6, 4, (x, y, z) => [x * 0.24, y * 0.2, z * 0.24]),
          leaf(i),
          Math.sin(a) * 1.72,
          0.3,
          Math.cos(a) * 1.72,
          null,
          { ink: 0.5 },
        );
      }
    return { y: 3.72, w: 2.2, d: 2.2 };
  },
  // the rim is a wave that has gone right round and met itself; a bough of stone holds the bucket out over it
  curves(B) {
    const { K, L } = B,
      n = B.lite ? 14 : 28,
      w = B.skin.wall(B, null);
    B.put(
      w.k,
      grid(4, n, true, (r, c) => {
        const a = (c / n) * TAU,
          t = r / 3,
          q = 1.38 + 0.12 * Math.sin(a * 5) + 0.42 * t * t;
        return [Math.sin(a) * q, (1 - t) * (0.78 + 0.16 * Math.sin(a * 3)), Math.cos(a) * q];
      }),
      w.c,
      0,
      0,
      0,
      null,
      soft,
    );
    const rim = Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * TAU;
      return [
        Math.sin(a) * (1.36 + 0.12 * Math.sin(a * 5)),
        0.8 + 0.16 * Math.sin(a * 3),
        Math.cos(a) * (1.36 + 0.12 * Math.sin(a * 5)),
        0.17,
      ];
    });
    B.put(K.tiles, tube(rim, { seg: 7 }), glaze(B, 0), 0, 0, 0, null, soft);
    water(B, 1.3, 0.5);
    B.put(K.stone, tube([[-1.55, 0, -0.5, 0.34], [-1.5, 1.5, -0.55, 0.22], [-0.95, 2.8, -0.3, 0.19], [0.1, 3.2, 0, 0.14], [0.75, 2.9, 0.15, 0.08]], { seg: 9, smooth: 3 }), stone(B), 0, 0, 0, null, { uv: 2, edge: 0 }); // prettier-ignore
    B.put(K.stone, tube([[-1.3, 2.1, -0.45, 0.14], [-1.6, 3, -0.7, 0.1], [-1.35, 3.7, -0.8, 0.05]], { seg: 7, smooth: 2 }), stone(B), 0, 0, 0, null, { uv: 2, edge: 0 }); // prettier-ignore
    B.put(K.cloth, P.cyl(0.025, 0.025, 1.6, 5), '#d8c090', 0.12, 2.4, 0, null, flat);
    bucket(B, 0.12, 1.42, 0, L.wood);
    for (let i = 0; i < (B.lite ? 3 : 7); i++) {
      const t = i / 6;
      B.put(K.tiles, sculpt(6, 4, (x, y, z) => [x * 0.26, y * 0.09, z * 0.2]), glaze(B, i), -1.5 + 2.3 * t, 2.95 + 0.62 * Math.sin(t * 2.6 + 0.2), -0.55 + 0.7 * t, { ry: i * 1.3, rz: 0.5 - t }, soft); // prettier-ignore
    }
    return { y: 3.5, w: 1.5, d: 0.5 };
  },
  // a well is a hole. They found the hole. The rest is a wheel, a kettle, half a boat and somebody's umbrella
  finders(B) {
    const { K, C, L } = B,
      n = B.lite ? 7 : 11;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        h = 0.75 + 0.18 * Math.sin(i * 3.7),
        put = B.face(Math.sin(a) * 1.4, Math.cos(a) * 1.4, a),
        c = [L.wood, C.cloth[i % C.cloth.length], L.stone][i % 3];
      put(
        i % 3 === 2 ? K.stone : K.wood,
        P.box((TAU * 1.5) / n, h, 0.22),
        c,
        0,
        h / 2,
        0,
        { rz: 0.05 * Math.sin(i * 5) },
        { uv: 1 },
      );
    }
    water(B, 1.25, 0.38);
    stick(B, K.wood, L.wood, -1.55, 0, -0.35, -1.15, 3, 0, 0.17);
    stick(B, K.wood, C.cloth[1], 1.6, 0, 0.25, 1.05, 3, 0, 0.15);
    stick(B, K.wood, L.wood, -1.5, 2.92, 0, 1.45, 3.04, 0, 0.16);
    // the wheel, with its spokes
    B.put(K.plain, new THREE.TorusGeometry(0.44, 0.055, 6, 18), '#4a4a52', 0, 2.45, 0, null, soft);
    for (let i = 0; i < 4; i++) B.put(K.plain, P.box(0.86, 0.025, 0.025), '#b8b8c0', 0, 2.45, 0, { rz: (i / 4) * Math.PI }, flat);
    B.put(K.cloth, P.cyl(0.025, 0.025, 1.0, 5), '#d8c090', 0.44, 1.95, 0, null, flat);
    // the kettle
    B.put(
      K.chrome,
      sculpt(10, 7, (a, b, d) => [a * 0.27, b * 0.22, d * 0.27]),
      mix('#c07a48', C.cloth[0], 0.2),
      0.44,
      1.32,
      0,
      null,
      soft,
    );
    stick(B, K.chrome, '#c07a48', 0.64, 1.3, 0, 0.88, 1.48, 0, 0.07);
    B.skin.dome(B, { x: 0, z: 0, y: 3.15, r: 1.55, h: 0.85 });
    if (!B.lite) sign(B, -1.05, 1.75, 0.3, 0.6);
    return { y: 3.95, w: 1.3, d: 1.3 };
  },
};

/* ---------- the gate ---------- */
const ARCH = {
  // a room over the road, from which somebody may ask you your business
  burghers(B, T, ts) {
    const { K, C } = B,
      rf = B.skin.roofing(B),
      d = ts * 0.7;
    B.mass({ y: 4.5, w: ts, h: 2, d, storey: 1, only: 'fb' });
    B.put(K.wood, P.box(ts, 0.3, d + 0.3), C.frame, 0, 4.4, 0);
    B.put(rf.k, raw(P.prism(d + 0.8, 1.5, ts)).rotateY(Math.PI / 2), rf.c, 0, 6.5, 0, null, rf.o);
    if (B.lite) return { y: 8, d: 0.3 };
    for (let i = 0; i < 5; i++) B.put(K.plain, P.box(0.09, 0.5, 0.09), '#3a3a42', (i / 4 - 0.5) * ts * 0.7, 4.1, 0, null, flat); // the grating's teeth
    return { y: 7.95, d: 0.3 };
  },
  // stone laid out over stone until it met, and the day's sign over it
  daykeepers(B, T, ts) {
    const { K, L } = B,
      w = B.skin.wall(B, {}),
      d = ts * 0.62;
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        B.put(K.stone, P.box(0.5 + i * 0.42, 0.45, d - 0.12 * (2 - i)), mix(L.stone, '#ffffff', 0.1 + i * 0.05), s * (ts / 2 - (0.5 + i * 0.42) / 2), 4.25 + i * 0.44, 0, null, { uv: 2 }); // prettier-ignore
    B.put(w.k, P.box(ts, 1.15, d), w.c, 0, 5.9, 0, null, w.o);
    B.skin.edge(B, { y: 6.45, w: ts * 0.98, d });
    for (const a of [0, Math.PI]) {
      const put = B.face(0, (Math.cos(a) * d) / 2, a);
      for (const [g, c] of B.skin.motif(B, 0.9)) put(K.plain, raw(g), c, 0, 5.9, 0.07, null, flat);
      if (!B.lite) for (const s of [-1, 0, 1]) B.skin.cap(B, put, s * ts * 0.32, 6.6, 0.66, false);
    }
    return { y: 6.7, d: d * 0.5 };
  },
  // a ring to come in through, as one should come in: with lights
  afronauts(B, T, ts) {
    const { K, C } = B,
      shine = mix('#e8e6f0', C.wall, 0.15),
      r = ts * 0.5;
    B.put(K.chrome, new THREE.TorusGeometry(r, 0.26, 9, B.lite ? 10 : 22, Math.PI), shine, 0, 4.2, 0, null, soft);
    for (const [k, z] of [[0, 0.24], [1, -0.24]]) B.put(K.neon, new THREE.TorusGeometry(r - 0.12, 0.07, 6, B.lite ? 10 : 22, Math.PI), C.cloth[k % C.cloth.length], 0, 4.2, z, null, flat); // prettier-ignore
    for (const s of [-1, 1]) B.put(K.chrome, P.cyl(0.26, 0.34, 4.2, 10), shine, s * r, 2.1, 0, null, soft);
    for (let i = 0; i < (B.lite ? 3 : 7); i++) {
      const a = ((i + 0.5) / (B.lite ? 3 : 7)) * Math.PI;
      B.put(K.glow, P.ball(0.13, 8, 6), C.light, Math.cos(a) * (r + 0.26), 4.2 + Math.sin(a) * (r + 0.26), 0.12, null, flat);
    }
    B.skin.finial(B, 0, 4.4 + r, 0, 0.8);
    return { y: 4.45 + r, d: 0.4, w: 1.4 };
  },
  // two white stalks that lean together, and their leaves
  domes(B, T, ts) {
    const { K, C } = B,
      white = mix('#ffffff', C.wall, 0.25);
    B.put(
      K.plain,
      tube(
        bow(12, (t) => [t * ts, 4.1 + 2.5 * Math.cos(t * Math.PI) ** 0.75, 0, 0.2]),
        { seg: 8 },
      ),
      white,
      0,
      0,
      0,
      null,
      soft,
    );
    for (const s of [-1, 1]) B.put(K.plain, P.cyl(0.2, 0.26, 4.15, 9), white, s * ts * 0.5, 2.05, 0, null, soft);
    const n = B.lite ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n - 0.5,
        l = [];
      for (let k = 0; k <= 8; k++) l.push(new THREE.Vector2(Math.sin((k / 8) * Math.PI) * 0.36, (k / 8) * 1.45));
      for (let k = 7; k > 0; k--) l.push(new THREE.Vector2(-Math.sin((k / 8) * Math.PI) * 0.36, (k / 8) * 1.45));
      B.put(K.panes, raw(new THREE.ShapeGeometry(new THREE.Shape(l))), mix('#6fae5a', C.cloth[i % C.cloth.length], 0.3), t * ts, 4.2 + 2.5 * Math.cos(t * Math.PI) ** 0.75, 0, { rz: -t * 1.9 }, soft); // prettier-ignore
    }
    return { y: 6.75, d: 0.35, w: 1.6 };
  },
  // a chain hung between two nails, and then turned over
  curves(B, T, ts) {
    const { K } = B,
      w = B.skin.wall(B, null),
      n = B.lite ? 8 : 16,
      up = (t) => 7 - 2.9 * ((Math.cosh(t * 4.2) - 1) / (Math.cosh(2.1) - 1));
    B.put(
      w.k,
      tube(
        bow(n, (t) => [t * ts * 1.04, up(t), 0, 0.52 + 0.1 * Math.cos(t * 12)]),
        { seg: 9 },
      ),
      w.c,
      0,
      0,
      0,
      null,
      soft,
    );
    B.put(
      K.tiles,
      tube(
        bow(n, (t) => [t * ts * 1.04, up(t) + 0.42, 0, 0.36]),
        { seg: 7 },
      ),
      glaze(B, 0),
      0,
      0,
      0,
      null,
      soft,
    );
    if (!B.lite)
      for (let i = 0; i < 5; i++) {
        const t = (i / 4 - 0.5) * 0.7;
        B.put(K.tiles, P.ball(0.24, 9, 7), glaze(B, i + 1), t * ts, up(t) + 0.95, 0, null, soft);
      }
    B.skin.finial(B, 0, 7.75, 0, 0.55, 1);
    return { y: 7.7, d: 0.4, w: 1.2 };
  },
  // whatever was long enough to reach
  finders(B, T, ts) {
    const { K, C, L } = B;
    stick(B, K.wood, L.wood, -ts * 0.52, 4.5, 0.1, ts * 0.52, 4.75, 0.1, 0.26);
    // a ladder, lying down
    for (const y of [5.15, 5.65]) stick(B, K.wood, C.cloth[1], -ts * 0.5, y, -0.05, ts * 0.5, y + 0.12, -0.05, 0.11);
    for (let i = 0; i < (B.lite ? 4 : 9); i++) B.put(K.wood, P.box(0.07, 0.5, 0.07), L.wood, ((i + 0.5) / (B.lite ? 4 : 9) - 0.5) * ts, 5.46, -0.05, null, soft); // prettier-ignore
    // an oar across it, a door over it, and boots on strings
    stick(B, K.wood, C.cloth[2 % C.cloth.length], -ts * 0.42, 5.9, 0.12, ts * 0.38, 6.35, 0.12, 0.12);
    B.put(K.wood, P.box(1.9, 0.85, 0.09), C.cloth[0], 0.2, 5.4, 0.2, { rz: 0.06 }, { uv: 1 });
    sign(B, 0.2, 5.4, 0.27, 0.6);
    if (B.lite) return { y: 6.1, d: 0.3 };
    for (let i = 0; i < 5; i++) {
      const x = (i / 4 - 0.5) * ts * 0.8,
        h = 0.2 + (i % 2) * 0.12;
      B.put(K.plain, P.box(0.025, h, 0.025), '#5a5048', x, 4.55 - h / 2, 0.12, null, flat);
      B.put(i % 2 ? K.chrome : K.cloth, i % 2 ? P.ball(0.12, 8, 6) : P.box(0.22, 0.24, 0.12), C.cloth[i % C.cloth.length], x, 4.45 - h, 0.12, null, soft); // prettier-ignore
    }
    B.skin.dome(B, { x: -ts * 0.3, z: 0, y: 6.2, r: 0.75, h: 0.5 });
    return { y: 6.35, d: 0.3, w: 1.4 };
  },
};

/* ---------- the land ---------- */
const CLOTHS = (B, i) => B.C.cloth[i % B.C.cloth.length];
const DRESS = {
  cold(B, { y, w, d }) {
    B.put(B.K.plain, sculpt(10, 5, (a, b, e) => [Math.sign(a) * Math.abs(a) ** 0.6 * (w / 2 + 0.06), Math.max(-0.1, b) * 0.26, e * (d / 2 + 0.16)]), '#e8f0f6', 0, y - 0.02, 0, null, soft); // prettier-ignore
    if (B.lite) return;
    for (let i = 0; i < 6; i++) B.put(B.K.plain, raw(P.cone(0.05, 0.3 + (i % 3) * 0.13, 5)).rotateX(Math.PI), '#c4e2f0', (i / 5 - 0.5) * w * 0.9, y - 0.24, d / 2 + 0.1, null, flat); // prettier-ignore
  },
  hot(B, { y, w, d }) {
    for (const s of B.lite ? [1] : [-1, 1])
      B.put(
        B.K.cloth,
        grid(4, 6, false, (r, c) => [
          (c / 6 - 0.5) * w * 0.94,
          0.05 - (r / 3) * 0.5 - 0.1 * Math.sin((c / 6) * Math.PI * 3) ** 2 * (r / 3),
          s * (d / 2 + 0.05 + (r / 3) * 0.5),
        ]),
        CLOTHS(B, s > 0 ? 0 : 1),
        0,
        y,
        0,
        null,
        soft,
      );
  },
  wet(B, { y, w, d }) {
    B.put(
      B.K.plain,
      sculpt(9, 4, (a, b, e) => [a * w * 0.42, Math.max(-0.1, b) * 0.12, e * (d / 2 + 0.08)]),
      '#5f7d3a',
      w * 0.05,
      y - 0.03,
      0,
      null,
      soft,
    );
    for (let i = 0; i < (B.lite ? 3 : 7); i++) {
      const h = 0.45 + ((i * 5) % 4) * 0.2;
      B.put(B.K.plain, raw(P.cone(0.08, h, 4)).rotateX(Math.PI), i % 2 ? '#4f7a3a' : '#6a8f45', (i / 6 - 0.5) * w * 0.9, y - h / 2, (i % 2 ? 1 : -1) * (d / 2 + 0.08), null, { ink: 0.4 }); // prettier-ignore
    }
  },
  ashen(B, { y, w, d }) {
    B.put(
      B.K.plain,
      sculpt(9, 4, (a, b, e) => [a * w * 0.5, Math.max(-0.1, b) * 0.14, e * (d / 2 + 0.1)]),
      '#8a8488',
      0,
      y - 0.03,
      0,
      null,
      soft,
    );
    // a storm lamp under it, on a short chain
    B.put(B.K.plain, P.cyl(0.02, 0.02, 0.5, 4), '#2c282b', w * 0.36, y - 0.25, d / 2 + 0.2, null, flat);
    B.put(B.K.plain, P.cyl(0.13, 0.15, 0.3, 8), '#2c282b', w * 0.36, y - 0.62, d / 2 + 0.2, null, soft);
    B.put(B.K.glow, P.cyl(0.155, 0.155, 0.16, 8), '#ffb050', w * 0.36, y - 0.62, d / 2 + 0.2, null, flat);
  },
  steppe(B, { y, w, d }) {
    for (let i = 0; i < (B.lite ? 3 : 6); i++)
      B.put(
        B.K.cloth,
        grid(2, 6, false, (r, c) => [
          (c / 6) * 0.95,
          -r * 0.13 * (1 - c / 8) - 0.3 * (c / 6) ** 1.6,
          0.1 * Math.sin(c * 1.1 + i),
        ]),
        CLOTHS(B, i),
        (i / 6 - 0.45) * w,
        y + 0.02,
        (i % 2 ? 1 : -1) * (d / 2 + 0.05),
        { ry: 0.25 * Math.sin(i) },
        soft,
      );
  },
  temperate(B, { y, w, d }) {
    const n = B.lite ? 5 : 11;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5,
        x = t * w * 0.96,
        h = y - 0.02 - 0.32 * Math.sin((t + 0.5) * TAU) ** 2;
      B.put(
        B.K.plain,
        sculpt(6, 4, (a, b, e) => [a * 0.24, b * 0.17, e * 0.17]),
        i % 2 ? '#5f8f3c' : '#739f48',
        x,
        h,
        d / 2 + 0.1,
        null,
        { ink: 0.5 },
      );
      if (i % 2 && !B.lite)
        B.put(B.K.plain, P.ball(0.075, 6, 5), ['#f2ead8', '#d8505a', '#e8c040'][i % 3], x, h + 0.02, d / 2 + 0.27, null, flat);
    }
  },
};
// a long low heap along the foot of the wall, out from z0
const drift = (B, ts, z0, out, h, col, k) =>
  B.put(
    B.K.plain,
    grid(4, 6, false, (r, c) => {
      const u = c / 6 - 0.5,
        v = r / 3, // (from the wall down to the foot of it)
        e = 1 + 0.16 * Math.cos(u * TAU); // comes back to the same at both ends, so that one length meets the next
      return [u * (ts + 0.02), v === 1 ? -0.12 : h * e * (1 - v) ** 1.4, z0 + v * out * e];
    }),
    col,
    0,
    0,
    0,
    null,
    Object.assign({ jitter: 0.02 }, soft),
    k,
  );
const blades = (B, ts, z, h, cols, n) => {
  for (let i = 0; i < n; i++) {
    const s = Math.sin(i * 12.9 + B.b.cx * 3.1 + B.b.cz * 1.7);
    B.put(B.K.plain, P.cone(0.07, h * (0.75 + 0.35 * s), 3), cols[i % cols.length], ((i + 0.5 + s * 0.4) / n - 0.5) * ts, h * 0.4, z + 0.35 * Math.sin(i * 7.7), { rz: 0.18 * s, rx: 0.12 }, flat); // prettier-ignore
  }
};
const BANK = {
  cold: (B, T, ts) => drift(B, ts, ts * 0.4, 2.1, 1.35, '#e4ecf2'),
  hot: (B, T, ts) => drift(B, ts, ts * 0.4, 2.4, 1.1, '#dcb984'),
  ashen: (B, T, ts) => drift(B, ts, ts * 0.4, 1.7, 0.95, '#6a6468'),
  wet(B, T, ts) {
    drift(B, ts, ts * 0.4, 0.9, 0.5, '#556b38');
    if (!B.lite) blades(B, ts, ts * 0.4 + 0.75, 1.5, ['#7a9a4a', '#5f8a45', '#8fae58'], 6);
  },
  steppe(B, T, ts) {
    drift(B, ts, ts * 0.4, 0.9, 0.35, '#a8924e');
    if (!B.lite) blades(B, ts, ts * 0.4 + 0.65, 1.1, ['#c8aa58', '#b0964c', '#d8bc6c'], 7);
  },
  temperate(B, T, ts) {
    drift(B, ts, ts * 0.4, 0.8, 0.35, '#6f8a48');
    if (B.lite) return;
    for (let i = 0; i < 3; i++) {
      const s = Math.sin(i * 5.1 + B.b.cx + B.b.cz * 2.3);
      B.put(B.K.plain, sculpt(7, 5, (a, b, d) => [a * (0.62 + 0.2 * s), Math.max(-0.3, b) * (0.8 + 0.3 * s), d * 0.3]), i % 2 ? '#5a8a3c' : '#6c9a48', ((i + 0.5) / 3 - 0.5) * ts, 0.75 + 0.35 * s, ts * 0.42, null, { ink: 0.5 }); // prettier-ignore
    }
  },
};

/* ---------- putting them there ---------- */
// The well of T's people, in B's frame (wallBlock in street.js gives one at a place).
function commonWell(T, B) {
  const bones = B.st.folk.parts.bones,
    top = WELL[bones](B, T);
  if (!Q.lite) DRESS[B.st.folk.land](B, top);
}
function commonArch(T, B, ts) {
  const top = ARCH[B.st.folk.parts.bones](B, T, ts);
  DRESS[B.st.folk.land](B, Object.assign({ w: ts * 0.9 }, top));
}
const commonBank = (T, B, ts) => BANK[B.st.folk.land](B, T, ts);
export { ARCH, BANK, DRESS, WELL, commonArch, commonBank, commonWell };
