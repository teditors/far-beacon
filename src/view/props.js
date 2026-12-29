/* What stands in the streets (commission 10): barrels, crates, a potter's kiln, a market stall, washing on a line...
   PROPS[id](K, style, dice, x, z, ry) adds one to a town's kits (buildings.js); content/townlooks.js says which trade has
   which. Also the street lamp, and flags and banners of cloth. */
import * as THREE from 'three';
import { P, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { IRON, dark, face, lantern, turn } from './houseparts.js';
import { Q } from './quality.js';

/* A flag hanging from (x, y, z), w wide and h long, its foot cut in a point (long ones) or a scallop (short ones), with a
   fold or two in it. mark: a second colour, for a band and a disc. */
function flag(K, x, y, z, w, h, col, ry, mark) {
  const long = h > w * 1.2,
    n = Q.lite ? 2 : 6,
    put = face(x, z, ry || 0),
    at = (f, t, out) => {
      const cut = long ? 1 - Math.abs(f - 0.5) * 0.36 : 0.55 + 0.45 * Math.sin(f * Math.PI);
      return [(f - 0.5) * w, -h * t * cut, out + Math.sin(f * 9 + 0.6) * 0.045 * t];
    };
  put(
    K.plain,
    grid(4, n, false, (r, c) => at(c / n, r / 3, 0)),
    col,
    0,
    y,
    0,
    null,
    { edge: 0 },
  );
  if (!mark || Q.lite) return;
  put(
    K.plain,
    grid(2, n, false, (r, c) => at(0.08 + (0.84 * c) / n, r ? 0.2 : 0.12, 0.02)),
    mark,
    0,
    y,
    0,
    null,
    { edge: 0, ink: 0 },
  );
  put(K.plain, raw(P.cyl(w * 0.24, w * 0.24, 0.02, 14)).rotateX(Math.PI / 2), mark, 0, y - h * 0.46, 0.05, null, {
    edge: 0,
    ink: 0,
  });
}
// A barrel of staves standing at (x, z) on y: bellied, hooped, its head set in.
function barrel(K, x, y, z, s, col) {
  const seg = Q.lite ? 8 : 14;
  K.wood.add(
    loft(
      [
        { y: 1, r: 0.31 },
        { y: 0.8, r: 0.37 },
        { y: 0.5, r: 0.4 },
        { y: 0.2, r: 0.37 },
        { y: 0, r: 0.31 },
      ],
      { seg, exact: true },
    ),
    col,
    { x, y, z, s },
    { uv: 0.9 },
  );
  K.wood.add(P.cyl(0.285, 0.285, 0.03, seg), dark(col, 1.2), { x, y: y + 0.95 * s, z, s }, { uv: 0.8 });
  for (const [h, r] of [
    [0.93, 0.34],
    [0.68, 0.402],
    [0.32, 0.402],
    [0.07, 0.34],
  ])
    K.plain.add(P.cyl(r, r, 0.06, seg, 1, true), IRON, { x, y: y + h * s, z, s });
}
// A crate of slats, s across; open: its top off, with room for what is in it.
function crate(K, x, y, z, s, ry, col, open) {
  const put = face(x, z, ry);
  if (Q.lite) return put(K.wood, P.box(s, s, s), col, 0, y + s / 2, 0, null, { uv: 1 });
  put(K.wood, P.box(s * 0.94, s * (open ? 0.72 : 0.94), s * 0.94), dark(col, 0.55), 0, y + s * (open ? 0.38 : 0.5), 0, null, {
    uv: 1,
    edge: 0,
    ink: 0,
  });
  for (const a of [0, 1, 2, 3]) {
    const [ox, oz] = turn(0, s / 2 - 0.02, (a * Math.PI) / 2),
      side = (geo, c, lx, ly, lz) => {
        const [qx, qz] = turn(lx, lz, (a * Math.PI) / 2);
        put(K.wood, geo, c, ox + qx, y + ly, oz + qz, { ry: (a * Math.PI) / 2 }, { uv: 1 });
      };
    for (let i = 0; i < 4; i++) side(P.box(s, s * 0.21, 0.04), col, 0, s * (0.125 + i * 0.25), 0);
    for (const e of [-1, 1]) side(P.box(s * 0.13, s, 0.05), dark(col, 0.86), e * s * 0.42, s * 0.5, 0.03);
  }
  if (!open)
    for (let i = 0; i < 4; i++)
      put(K.wood, P.box(s, 0.04, s * 0.22), col, 0, y + s + 0.01, s * (-0.375 + i * 0.25), null, { uv: 1 });
}
// A heap of round fruit or roots in a box s across, its top at y.
const FOOD = [
  ['#c8382c', '#d8503a'],
  ['#e0a030', '#d88a28'],
  ['#5f9a3c', '#76ac4a'],
  ['#8a4a7a', '#7a3e6e'],
  ['#c07a3a', '#b06a30'],
];
function heap(K, x, y, z, s, ry, kind) {
  const c = FOOD[kind % FOOD.length],
    put = face(x, z, ry);
  for (let i = 0; i < (Q.lite ? 3 : 9); i++) {
    const top = i >= 7,
      lx = top ? (i - 7.5) * s * 0.26 : ((i % 3) - 1) * s * 0.28,
      lz = top ? 0 : (Math.floor(i / 3) - 0.7) * s * 0.27;
    put(K.plain, P.ball(s * 0.155, 8, 6), c[i % 2], lx, y + (top ? s * 0.17 : 0), lz, null, { ink: 0, gloss: 0.35 });
  }
}
// A spoked wheel, its axle along x of the face it is put on.
function wheel(K, put, x, y, z, r) {
  put(K.wood, raw(new THREE.TorusGeometry(r, r * 0.11, 5, 16)).rotateY(Math.PI / 2), '#6a4828', x, y, z);
  put(K.wood, raw(P.cyl(r * 0.18, r * 0.18, 0.2, 8)).rotateZ(Math.PI / 2), '#4a3424', x, y, z);
  if (!Q.lite)
    for (let i = 0; i < 4; i++) put(K.wood, P.box(0.05, r * 1.95, 0.07), '#7a5632', x, y, z, { rx: (i * Math.PI) / 4 });
}

const PROPS = {
  barrel(K, st, r, x, z, ry) {
    const n = 1 + Math.floor(r() * 3),
      cols = ['#8a6038', '#7a5230', '#966a40'];
    for (let i = 0; i < n; i++) {
      const [ox, oz] = turn((i % 2) * 0.95 - 0.3, Math.floor(i / 2) * 0.9, ry || 0);
      barrel(K, x + ox, 0, z + oz, 1 + (i % 2) * -0.12, cols[i % 3]);
    }
  },
  crates(K, st, r, x, z) {
    crate(K, x, 0, z, 1, r() * 0.5, '#b08a54');
    crate(K, x + 1.15, 0, z + 0.1, 0.9, r() * 0.6, '#a07a48', true);
    heap(K, x + 1.15, 0.72, z + 0.1, 0.72, 0.3, Math.floor(r() * 5));
    crate(K, x + 0.1, 1.06, z, 0.72, r() * 0.8, '#bc9660');
  },
  goods(K, st, r, x, z, ry, kind) {
    // what a shop sets out before its door: two open boxes tilted to the street, and a sack
    for (let i = 0; i < 2; i++) {
      const [ox, oz] = turn(0, i * 0.72 - 0.25, ry);
      crate(K, x + ox, i ? 0 : 0.35, z + oz, 0.68, ry, '#b08a54', true);
      heap(K, x + ox, (i ? 0 : 0.35) + 0.52, z + oz, 0.56, ry, kind + i);
    }
  },
  woodpile(K, st, r, x, z, ry) {
    const put = face(x, z, ry);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 5 - row; i++) {
        const lx = -1.1 + i * 0.54 + row * 0.27,
          q = 0.24 + ((i * 7 + row * 5) % 3) * 0.02,
          col = ['#7a5838', '#6a4a2e', '#86643f'][(i + row) % 3];
        put(K.wood, raw(P.cyl(q, q, 1.9, 8)).rotateX(Math.PI / 2), col, lx, 0.26 + row * 0.45, ((i * 3 + row) % 3) * 0.08, null, {
          uv: 1,
        });
        for (const e of [-1, 1]) {
          const ez = e * 0.955 + ((i * 3 + row) % 3) * 0.08;
          put(K.plain, raw(P.cyl(q * 0.82, q * 0.82, 0.02, 8)).rotateX(Math.PI / 2), '#dcb47a', lx, 0.26 + row * 0.45, ez, null, {
            ink: 0,
          });
          if (!Q.lite)
            put(K.plain, raw(P.cyl(q * 0.4, q * 0.4, 0.03, 7)).rotateX(Math.PI / 2), '#c0925a', lx, 0.26 + row * 0.45, ez, null, {
              ink: 0,
            });
        }
      }
    if (Q.lite) return;
    // an axe left in the chopping block
    put(K.wood, P.cyl(0.34, 0.38, 0.6, 10), '#7a5838', 2.1, 0.3, 0.2, null, { uv: 1 });
    put(K.plain, P.cyl(0.3, 0.3, 0.02, 10), '#dcb47a', 2.1, 0.61, 0.2, null, { ink: 0 });
    put(K.wood, P.box(0.06, 0.9, 0.06), '#a87c4a', 1.86, 0.98, 0.2, { rz: 0.55 });
    put(K.plain, P.box(0.3, 0.2, 0.05), '#a8b0bc', 2.1, 0.68, 0.2, { rz: 0.55 });
  },
  anvil(K, st, r, x, z) {
    K.wood.add(P.cyl(0.36, 0.42, 0.6, 10), '#7a5838', { x, y: 0.3, z }, { uv: 1 });
    const c = '#4c5060';
    K.plain.add(P.box(0.42, 0.14, 0.34), c, { x, y: 0.67, z });
    K.plain.add(P.box(0.24, 0.18, 0.24), c, { x, y: 0.82, z });
    K.plain.add(P.box(0.72, 0.2, 0.34), c, { x: x + 0.05, y: 1.0, z }, { gloss: 0.5 });
    K.plain.add(P.cone(0.12, 0.42, 8), c, { x: x - 0.5, y: 1.02, z, rz: Math.PI / 2 }, { gloss: 0.5 });
    K.wood.add(P.box(0.5, 0.05, 0.05), '#a87c4a', { x: x + 0.1, y: 1.14, z, ry: 0.5 });
    K.plain.add(P.box(0.14, 0.13, 0.24), '#8a90a0', { x: x + 0.3, y: 1.17, z: z - 0.1, ry: 0.5 });
    // the forge's coals in a stone hearth, a trough of water by it
    K.stone.add(P.box(1.5, 0.8, 1.3), st.plinth, { x: x + 1.9, y: 0.4, z }, { uv: 1.5 });
    K.plain.add(P.box(1.1, 0.06, 0.9), '#2c2628', { x: x + 1.9, y: 0.82, z });
    for (let i = 0; i < 7; i++)
      K.glow.add(P.blob(0.14 + (i % 3) * 0.03), i % 2 ? 0xff7a2a : 0xffb040, {
        x: x + 1.55 + (i % 4) * 0.22,
        y: 0.86,
        z: z - 0.22 + (i % 3) * 0.2,
      });
    K.lamps.push(x + 1.9, 1.1, z);
  },
  planter(K, st, r, x, z) {
    // a raised bed: rows of herbs, each of its own kind
    K.wood.add(P.box(2.4, 0.55, 0.95), st.trim, { x, y: 0.27, z }, { uv: 1 });
    K.plain.add(P.box(2.24, 0.04, 0.8), '#5a4232', { x, y: 0.55, z }, { ink: 0 });
    for (let i = 0; i < 6; i++) {
      const px = x - 0.95 + i * 0.38,
        kind = (i + Math.floor(r() * 2)) % 3;
      if (kind === 0)
        K.plain.add(
          sculpt(7, 5, (a, b, c) => [a * 0.2, b * 0.2 + 0.14, c * 0.26]),
          '#5c9a44',
          { x: px, y: 0.55, z },
        );
      else
        for (let q = 0; q < 5; q++) {
          const a = q * 1.26,
            h = 0.4 + (q % 2) * 0.12;
          K.plain.add(
            P.cone(0.05, h, 4),
            kind === 1 ? '#76a84e' : '#4f8450',
            {
              x: px + Math.cos(a) * 0.07,
              y: 0.55 + h / 2,
              z: z + Math.sin(a) * 0.2,
              rx: Math.sin(a) * 0.3,
              rz: -Math.cos(a) * 0.3,
            },
            { ink: 0 },
          );
          if (kind === 2)
            K.plain.add(
              P.blob(0.06),
              '#a878d0',
              { x: px + Math.cos(a) * 0.12, y: 0.56 + h, z: z + Math.sin(a) * 0.26 },
              { ink: 0 },
            );
        }
    }
  },
  clothline(K, st, r, x, z, ry) {
    const put = face(x, z, ry),
      cols = st.folk ? st.banners : (st.banners || []).concat(['#4a78a8', '#d09a44', '#a04a78', '#e8e0cc']);
    for (const s of [-1, 1])
      put(K.wood, P.cyl(0.07, 0.08, 2.7, 6), st.trim, s * 2.1, 1.35, 0),
        put(K.wood, P.box(0.08, 0.08, 0.8), st.trim, s * 2.1, 2.6, 0);
    put(
      K.plain,
      tube(
        [
          [-2.1, 2.55, 0, 0.018],
          [0, 2.4, 0, 0.018],
          [2.1, 2.55, 0, 0.018],
        ],
        { seg: 4, smooth: 3 },
      ),
      '#e8e0d0',
      0,
      0,
      0,
      null,
      { ink: 0 },
    );
    for (let i = 0; i < 3; i++) {
      const lx = -1.3 + i * 1.3,
        col = r.pick(cols),
        [ox, oz] = turn(lx, 0.02, ry);
      if (i === 1 && !Q.lite) {
        // a shirt, pegged by its hem
        put(
          K.plain,
          grid(3, 4, false, (a, c) => [(c / 4 - 0.5) * 0.66, -a * 0.42, Math.sin(c * 2) * 0.03]),
          col,
          lx,
          2.42,
          0,
          null,
          { edge: 0 },
        );
        for (const s of [-1, 1]) put(K.plain, P.box(0.2, 0.52, 0.04), col, lx + s * 0.42, 1.78, 0, { rz: s * 0.5 }, { edge: 0 });
      } else {
        const h = 1 + r() * 0.5;
        put(
          K.plain,
          grid(4, 6, false, (a, c) => [(c / 6 - 0.5) * 0.95, (-a / 3) * h, Math.sin(c * 1.7 + a * 0.5) * 0.05]),
          col,
          lx,
          2.44,
          0,
          null,
          { edge: 0 },
        );
      }
      for (const s of [-1, 1]) put(K.wood, P.box(0.03, 0.12, 0.05), '#c8a060', lx + s * 0.3, 2.46, 0, null, { ink: 0 });
    }
  },
  kiln(K, st, r, x, z) {
    // a dome of brick, its mouth aglow, and pots set out to cool
    K.stone.add(
      loft(
        [
          { y: 2.2, r: 0.34 },
          { y: 1.95, r: 0.62 },
          { y: 1.4, r: 1.15 },
          { y: 0.7, r: 1.45 },
          { y: 0, r: 1.5 },
        ],
        { seg: 14, top: true },
      ),
      '#8a5a44',
      { x, y: 0, z },
      { uv: 1.2 },
    );
    K.stone.add(P.cyl(0.36, 0.4, 0.5, 10), '#7a4e3a', { x, y: 2.35, z }, { uv: 1.2 });
    K.stone.add(P.box(1.0, 1.0, 0.6), '#7a4e3a', { x, y: 0.5, z: z + 1.3 }, { uv: 1.2 });
    K.glow.add(P.box(0.6, 0.62, 0.1), 0xff8a34, { x, y: 0.44, z: z + 1.58 });
    K.lamps.push(x, 0.7, z + 1.9);
    K.smoke.push(x, 2.7, z);
    if (!Q.lite)
      for (let i = 0; i < 3; i++)
        K.plain.add(
          loft(
            [
              { y: 0.5, r: 0.12 },
              { y: 0.42, r: 0.1 },
              { y: 0.25, r: 0.2 },
              { y: 0, r: 0.12 },
            ],
            { seg: 10, top: true },
          ),
          ['#c07a4a', '#4a7a8a', '#d0a060'][i],
          { x: x + 1.7 + (i % 2) * 0.45, y: 0, z: z + i * 0.5 - 0.3 },
        );
  },
  stall(K, st, r, x, z, ry) {
    const put = face(x, z, ry),
      stripe = r.pick(st.folk ? st.banners : ['#c04a3a', '#3f74a8', '#3f8a5c', '#c8963a']);
    for (const lx of [-1.35, 1.35])
      for (const lz of [-0.75, 0.75])
        put(K.wood, P.box(0.12, lz > 0 ? 2.35 : 2.7, 0.12), st.trim, lx, lz > 0 ? 1.17 : 1.35, lz, null, { uv: 1 });
    put(K.wood, P.box(2.8, 0.1, 1.3), '#a87c4a', 0, 0.92, 0.1, null, { uv: 1 });
    put(K.wood, P.box(2.7, 0.8, 0.08), '#96703f', 0, 0.45, 0.66, null, { uv: 1 });
    for (let i = 0; i < 3; i++) {
      const [ox, oz] = turn(-0.9 + i * 0.9, 0.15, ry);
      crate(K, x + ox, 0.97, z + oz, 0.62, ry, '#b8925a', true);
      heap(K, x + ox, 1.44, z + oz, 0.54, ry, Math.floor(r() * 5));
    }
    const n = 7;
    for (let i = 0; i < n; i++) {
      const lx = -1.6 + ((i + 0.5) * 3.2) / n,
        col = i % 2 ? '#f0e8d4' : stripe,
        [ex, ez] = turn(lx, 1.12, ry);
      put(K.cloth, P.box(3.2 / n, 0.05, 2.15), col, lx, 2.58, 0.08, { rx: 0.17 }, { edge: 0 });
      flag(K, x + ex, 2.4, z + ez, 3.2 / n, 0.32, col, ry);
    }
  },
  cart(K, st, r, x, z, ry) {
    // two wheels, a bed of boards with sides, its shafts resting on the ground, hay in it
    const put = face(x, z, ry);
    put(K.wood, P.box(1.5, 0.1, 2.4), '#9a7446', 0, 0.86, 0, { rx: 0.14 }, { uv: 1 });
    for (const s of [-1, 1]) {
      for (const h of [0.2, 0.46]) put(K.wood, P.box(0.07, 0.18, 2.4), '#a87c4a', s * 0.74, 0.86 + h, 0, { rx: 0.14 }, { uv: 1 });
      put(K.wood, P.box(0.09, 0.09, 2.2), '#7a5632', s * 0.55, 0.42, -2.0, { rx: 0.3 }, { uv: 1 });
      wheel(K, put, s * 0.95, 0.68, 0.2, 0.66);
    }
    put(K.wood, P.box(1.5, 0.55, 0.07), '#a87c4a', 0, 0.98, 1.2, { rx: 0.14 }, { uv: 1 });
    put(K.wood, raw(P.cyl(0.06, 0.06, 2, 6)).rotateZ(Math.PI / 2), '#4a3424', 0, 0.68, 0.2);
    put(
      K.plain,
      sculpt(10, 6, (a, b, c) => [a * 0.68, Math.max(-0.1, b) * 0.62 * (1 + 0.1 * Math.sin(a * 9 + c * 7)), c * 1.05]),
      '#dcb858',
      0,
      1.0,
      0,
      null,
      {},
    );
  },
  table(K, st, r, x, z, ry) {
    // a board and two benches outside an inn, with a mug left on it
    const put = face(x, z, ry);
    put(K.wood, P.box(1.9, 0.08, 0.75), '#a87c4a', 0, 0.78, 0, null, { uv: 1 });
    for (const s of [-1, 1]) {
      put(K.wood, P.box(0.1, 0.76, 0.6), '#7a5632', s * 0.7, 0.38, 0, null, { uv: 1 });
      put(K.wood, P.box(1.8, 0.07, 0.3), '#a87c4a', 0, 0.45, s * 0.75, null, { uv: 1 });
      for (const e of [-1, 1]) put(K.wood, P.box(0.08, 0.44, 0.24), '#7a5632', e * 0.7, 0.22, s * 0.75, null, { uv: 1 });
    }
    for (const lx of [-0.4, 0.35]) {
      put(K.wood, P.cyl(0.09, 0.1, 0.22, 9), '#c08a4a', lx, 0.93, 0.1, null, { uv: 0.5 });
      put(K.plain, P.cyl(0.08, 0.08, 0.03, 9), '#fff4dc', lx, 1.05, 0.1, null, { ink: 0 });
    }
  },
};
// A street lamp: a post on a foot, an arm with a brace, and a lantern hung from it; its halo shows at night.
function lamp(K, st, x, z) {
  K.wood.add(P.box(0.18, 3.3, 0.18), st.trim, { x, y: 1.65, z }, { uv: 1 });
  K.stone.add(P.cyl(0.26, 0.34, 0.34, 8), st.plinth || '#8a8478', { x, y: 0.17, z }, { uv: 1 });
  K.wood.add(P.box(0.95, 0.1, 0.1), st.trim, { x: x + 0.34, y: 3.15, z });
  if (!Q.lite) K.wood.add(P.box(0.08, 0.62, 0.08), st.trim, { x: x + 0.26, y: 2.9, z, rz: -0.8 });
  lantern(K, x + 0.62, 2.62, z, 1.25);
}
/* A tent, its open end to +z: two crossed poles at each end, a ridge, cloth down to the pegs, a flap tied back, and a
   bedroll seen inside. Adds to kits { cloth, wood, plain }. */
function tent(K, x, y, z, ry, col, s) {
  s = s || 1;
  const put = (k, geo, c, lx, ly, lz, o, opts) =>
      face(x, z, ry)(k, raw(geo).scale(s, s, s), c, lx * s, y + ly * s, lz * s, o, opts),
    W = 1.55,
    H = 2.1,
    L = 1.7;
  for (const e of [-1, 1])
    for (const q of [-1, 1]) put(K.wood, P.cyl(0.05, 0.06, 2.85, 6), '#7a5632', q * 0.68, 1.22, e * L, { rz: q * 0.6 });
  put(K.wood, raw(P.cyl(0.05, 0.05, L * 2 + 0.5, 6)).rotateX(Math.PI / 2), '#7a5632', 0, H + 0.04, 0);
  for (const q of [-1, 1]) {
    // the cloth, sagging a little between ridge and pegs
    put(
      K.cloth,
      grid(6, 8, false, (r, c) => {
        const t = r / 5,
          f = (c / 8) * 2 - 1,
          sag = Math.sin(t * Math.PI) * (0.1 + 0.05 * (1 - f * f));
        return [q * (0.03 + W * t - sag), H * (1 - t) - sag * 0.6 + 0.02, f * L * (1 + 0.04 * t)];
      }),
      col,
      0,
      0,
      0,
      null,
      { uv: 1.6 },
    );
    for (const f of [-0.95, 0, 0.95]) {
      put(K.wood, P.box(0.06, 0.3, 0.06), '#5a4028', q * (W + 0.32), 0.1, f * L, { rz: q * -0.4 }, { ink: 0 });
      put(
        K.plain,
        tube(
          [
            [q * (W - 0.05), 0.1, f * L, 0.014],
            [q * (W + 0.32), 0.18, f * L, 0.014],
          ],
          { seg: 4 },
        ),
        '#e8dcc0',
        0,
        0,
        0,
        null,
        { ink: 0 },
      );
    }
    // the front flaps, drawn aside
    put(
      K.cloth,
      grid(4, 3, false, (r, c) => [
        q * (0.05 + (W * r) / 3 - (c / 3) * 0.42 * (r / 3)),
        H * (1 - r / 3),
        L + 0.05 + (c / 3) * 0.12,
      ]),
      dark(col, 0.9),
      0,
      0,
      0,
      null,
      { uv: 1.6 },
    );
  }
  // the back, and the dark inside
  const tri = (zz, w, h, c, k) =>
    put(
      k,
      grid(2, 2, false, (r, cc) => [r ? (cc / 2 - 0.5) * 2 * w : 0, r ? 0.02 : h, zz]),
      c,
      0,
      0,
      0,
      null,
      { edge: 0, ink: 0 },
    );
  tri(-L + 0.05, W, H, dark(col, 0.8), K.cloth);
  put(K.plain, P.box(W * 1.7, 0.03, L * 1.9), '#4a3a30', 0, 0.02, 0, null, { ink: 0 });
  put(
    K.plain,
    sculpt(10, 5, (a, b, c) => [a * 0.42, 0.14 + b * 0.12, c * 0.95]),
    '#9a4a3a',
    -0.35,
    0,
    0.35,
  );
  put(
    K.plain,
    sculpt(8, 5, (a, b, c) => [a * 0.36, 0.2 + b * 0.12, c * 0.2]),
    '#f0e6d0',
    -0.35,
    0.05,
    -0.55,
  );
}
export { tent, PROPS, barrel, crate, flag, heap, lamp, wheel };
