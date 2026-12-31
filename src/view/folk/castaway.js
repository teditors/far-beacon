/* Castaways (commission 16): wrecked, and making the best of it. Whatever they built before they build still, but of what the sea left them: a hull turned over
   for a roof, the hall up a tree, planks where a wall gave out, a ladder to every window, signal flags across the street. See conditions.js for the parts. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { grid, sculpt, tube } from '../shape.js';
import { diceOf, ROPE, cloth, flat, ladder, leafy, lifted, plank, soft } from './bits.js';
import { mix, tone } from './colour.js';
import { stick } from './stick.js';

const { sin, cos, PI, abs, sign } = Math;
/* The skin of a boat, len long and wide across, deep from rail to keel: u from stern (-1) to bow (1), a from one rail (0) over the keel to the other (PI).
   Keel down, its rail at y 0; `over` turns it over. */
const skinAt = (len, wide, deep, over) => (u, a, out) => {
  const w = (wide / 2) * (u > 0 ? (1 - u ** 2.4) ** 0.72 : 1 - 0.35 * u * u) + (out || 0),
    lift = 0.32 * deep * abs(u) ** 2.6, // its ends rise
    d = deep * (u > 0 ? 1 - 0.3 * u ** 4 : 1) + (out || 0),
    y = lift - d * Math.max(0, sin(a)) ** 0.72;
  return [cos(a) * w, over ? -y : y, (u * len) / 2 + (u > 0.9 ? 0.25 * sin(a) * (over ? 1 : -1) * 0 : 0)];
};
function boatSkin(put, K, C, o) {
  const at = skinAt(o.len, o.wide, o.deep, o.over),
    n = o.lite ? 9 : 16,
    from = o.from === undefined ? -1 : o.from,
    m = o.lite ? 8 : 14,
    strip = (a0, a1, k, out) =>
      grid(n, k, false, (i, j) => at(from + ((0.995 - from) * i) / (n - 1), a0 + ((a1 - a0) * j) / k, out)),
    wood = o.wood || '#8a6442';
  put(K.wood, strip(0, PI, m), wood, 0, o.y, 0, null, { uv: 1.6, edge: 0 });
  // its painted strakes, on both sides, and a rail
  for (const s of [0, 1]) {
    const f = (a) => (s ? PI - a : a);
    put(K.plain, strip(f(0.02), f(0.24), 1, 0.03), o.paint || cloth(C, 0), 0, o.y, 0, null, soft);
    if (!o.lite) put(K.plain, strip(f(0.26), f(0.32), 1, 0.035), '#f0e8d4', 0, o.y, 0, null, flat);
  }
  const line = (a, r, c, out) => put(K.wood, tube(Array.from({ length: 9 }, (_, i) => [...at(from + ((0.995 - from) * i) / 8, a, out), r]), { seg: 5, smooth: 1 }), c, 0, o.y, 0, null, soft); // prettier-ignore
  line(PI / 2, o.len * 0.012 + 0.03, tone(wood, 0.72), 0.04);
  for (const a of [0, PI]) line(a, o.len * 0.007 + 0.03, tone(wood, 0.8), 0.03);
  // its square stern
  if (from === -1) put(K.wood, grid(m + 1, 1, false, (i, j) => (j ? at(-1, (PI * i) / m) : [0, at(-1, 0)[1], -o.len / 2])), tone(wood, 0.86), 0, o.y, 0, null, { uv: 1.6, edge: 0 }); // prettier-ignore
  return at;
}
// a string of signal flags between two points of put's frame
function signals(put, K, C, x0, y0, z0, x1, y1, z1, n, sag) {
  const p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t],
    ry = Math.atan2(-(z1 - z0), x1 - x0);
  put(
    K.plain,
    tube(
      [0, 0.25, 0.5, 0.75, 1].map((t) => [...p(t), 0.025]),
      { seg: 4, smooth: 2 },
    ),
    ROPE,
    0,
    0,
    0,
    null,
    flat,
  );
  for (let i = 0; i < n; i++) {
    const [x, y, z] = p((i + 0.7) / (n + 0.4)),
      a = cloth(C, i),
      b = cloth(C, i + 2);
    put(K.cloth, P.box(0.5, 0.42, 0.02), a, x, y - 0.24, z, { ry }, flat);
    if (Q.lite) continue;
    // no two alike: a bar, a cross, a square in the middle
    if (i % 3 === 0) put(K.plain, P.box(0.17, 0.42, 0.03), b, x, y - 0.24, z, { ry }, flat);
    else if (i % 3 === 1) put(K.plain, P.box(0.22, 0.2, 0.03), '#f4eedc', x, y - 0.24, z, { ry }, flat);
    else put(K.plain, P.box(0.5, 0.14, 0.03), b, x, y - 0.24, z, { ry }, flat);
  }
}
/* The house as it is, but all over its ground storey up in a tree: a deck on that storey, trunks growing up beside it, and a second deck the rest stands on. */
function treed(B, build, up, great) {
  const { K, H0, w, d } = B,
    land = B.st.folk.land,
    bark = mix(B.L.wood, '#6a5238', 0.5),
    // a ship that was to land here is still in the branches it came down in
    ship = great && B.st.folk.parts.bones === 'afronauts',
    lean = ship ? 0.2 : 0,
    [ax, az] = B.at(1, 0).map((q, i) => q - [B.b.cx, B.b.cz][i]), // to the right of the front
    top = lifted(
      B,
      ([x, y, z]) => {
        const u = (x - B.b.cx) * ax + (z - B.b.cz) * az,
          v = y - H0 - (ship ? 4 : 0),
          a = u * cos(lean) + v * sin(lean) - u;
        return [x + a * ax, H0 + (ship ? 4 : 0) + v * cos(lean) - u * sin(lean) + up, z + a * az];
      },
      build,
    ),
    over = great ? 1.5 : 0.9,
    deck = (y, e) => {
      B.put(K.wood, P.box(w + 2 * e, 0.16, d + 2 * e), plank(1), 0, y, 0, null, { uv: 1.3 });
      if (!B.lite)
        for (const s of [-1, 1])
          B.put(K.wood, P.box(w + 2 * e, 0.22, 0.2), tone(plank(1), 0.72), 0, y - 0.16, s * d * 0.42, null, { uv: 1 });
    };
  deck(H0 + 0.1, 0.35);
  deck(H0 + up - 0.04, over);
  // rope to hold on to, round the upper one
  const X = w / 2 + over - 0.08,
    Z = d / 2 + over - 0.08,
    y = H0 + up;
  for (const [a, b, c, e] of [
    [-X, Z, X, Z],
    [X, Z, X, -Z],
    [X, -Z, -X, -Z],
    [-X, -Z, -X, Z],
  ]) {
    // prettier-ignore
    const n = Math.max(2, Math.round(Math.hypot(c - a, e - b) / (B.lite ? 5 : 2.2)));
    for (let i = 0; i < n; i++)
      B.put(K.wood, P.box(0.1, 0.95, 0.1), plank(2), a + ((c - a) * i) / n, y + 0.45, b + ((e - b) * i) / n, null, soft);
    for (const h of B.lite ? [0.85] : [0.85, 0.5]) stick(B, K.plain, ROPE, a, y + h, b, c, y + h, e, 0.05);
  }
  // the trees: at the back corners, and one in front on the side away from the door
  const side = B.doorX > 0 ? -1 : 1,
    R = great ? 0.95 : 0.6;
  [[-side, -1], [side, -1], [side, 1], ...(great ? [[-side, 1]] : [])].forEach(([sx, sz], i) => {
    // prettier-ignore
    const x = sx * (w / 2 + R * 0.75),
      z = sz * (d / 2 + R * 0.45),
      h = y + (great ? 7 : 3.4) + i * 0.7,
      tip = [x + sx * 1.1, h, z + sz * 0.9];
    B.put(K.wood, tube([[x + sx * 0.12, -0.2, z, R * 1.5], [x, 0.9, z, R], [x + sx * 0.25, y * 0.5, z + sz * 0.1, R * 0.82], [x + sx * 0.1, y, z, R * 0.7], [...tip, R * 0.3]], { seg: 9, smooth: 2 }), bark, 0, 0, 0, null, { uv: 1.2, edge: 0 }); // prettier-ignore
    for (let k = 0; k < (B.lite ? 2 : 4); k++) {
      const a = k * 1.9 + i,
        q = great ? 2.1 : 1.35;
      leafy(
        B.put,
        K,
        land,
        tip[0] + sin(a) * q * 0.7 + sx * 0.4,
        h - 0.3 + (k % 2) * q * 0.6,
        tip[2] + cos(a) * q * 0.7 + sz * 0.3,
        q * (1 - k * 0.08),
        k + i,
      );
    }
    // an arm under the deck
    if (!B.lite) stick(B, K.wood, bark, x, y - 1.7, z, x - sx * 1.6, y - 0.2, z - sz * 1.2, R * 0.55, 6);
  });
  // how one goes up, and how the shopping does
  const front = B.face(0, d / 2, 0),
    lx = side * (w / 2 - 0.9);
  ladder(front, K, lx, 0.42, 0.05, H0 + 0.2, 0.6);
  ladder(front, K, lx - side * 1.1, over - 0.15, H0 + 0.2, y, 0.6);
  basket(B, -side * (w / 2 + 0.1), d / 2 + over + 0.55, y + 2.4, H0 * 0.55);
  return top;
}
// a beam with a wheel, a rope and a basket on it
function basket(B, x, z, top, low) {
  const { K } = B;
  B.put(K.wood, P.box(0.16, 0.16, 2.3), plank(3), x, top, z - 0.7, null, soft);
  stick(B, K.wood, plank(3), x, top - 1.7, z - 1.75, x, top - 0.05, z - 0.6, 0.12);
  B.put(K.wood, raw(P.cyl(0.2, 0.2, 0.1, 10)).rotateZ(PI / 2), plank(1), x, top - 0.18, z + 0.2, null, soft);
  B.put(K.plain, P.box(0.04, top - low - 0.4, 0.04), ROPE, x, (top + low) / 2, z + 0.2, null, flat);
  B.put(K.wood, P.cyl(0.42, 0.32, 0.42, 9), '#c09a5c', x, low, z + 0.2, null, { uv: 0.6, edge: 0 });
  for (let i = 0; i < 3; i++) B.put(K.plain, P.ball(0.15, 7, 5), ['#c8502e', '#e8b040', '#7a9a44'][i], x + (i - 1) * 0.2, low + 0.24, z + 0.2 + (i % 2) * 0.12, null, { ink: 0.5, edge: 0 }); // prettier-ignore
}
/* A house under a boat: their own walls and windows, one storey of them over the ground floor, and a hull turned over on top. */
function hulled(B) {
  const { K, C, H0 } = B,
    h = 2.5,
    w = B.w + 0.3,
    d = B.d + 0.3,
    long = w > d * 1.05,
    len = (long ? w : d) + 3,
    wide = (long ? d : w) + 1.3,
    deep = Math.min(5.2, wide * 0.42),
    y = H0 + h;
  B.mass({ y: 0, w: B.w, h: H0, d: B.d, ground: true, great: B.kind === 'elder' });
  B.skin.edge(B, { x: 0, y: H0, w, d });
  B.mass({ y: H0, h, w, d, storey: 0 });
  const turn = long ? (B.doorX > 0 ? PI / 2 : -PI / 2) : 0,
    put = B.face(0, 0, turn),
    at = boatSkin(put, K, C, { len, wide, deep, over: true, y: y - 0.12, lite: B.lite, wood: mix(B.L.wood, '#9a7450', 0.55) });
  // planks nailed over the holes she got
  for (let i = 0; i < (B.lite ? 1 : 4); i++) {
    const u = -0.5 + i * 0.3,
      a = i % 2 ? 0.8 : PI - 0.95,
      [px, py, pz] = at(u, a, 0.06);
    put(
      K.wood,
      P.box(0.16, 0.55, 1.3),
      plank(i),
      px,
      y - 0.12 + py,
      pz,
      { rz: sign(cos(a)) * (PI / 2 - a) * sign(cos(a)) },
      soft,
    );
  }
  // their windows in her side, and their sign beside them
  const flank = at(0, long ? (turn > 0 ? 0.42 : PI - 0.42) : 0.42, 0),
    out = abs(flank[0]);
  if (long) {
    const f = B.face(0, out - 0.3, 0);
    for (const s of B.w > 9 ? [-1, 1] : [0]) {
      const x = s * B.w * 0.27;
      f(K.wood, P.box(1.7, 1.5, 1.3), C.trim, x, y + flank[1] + 0.1, -0.55, null, soft);
      B.skin.window(B, B.face(x, out - 0.18, 0), 0, y + flank[1] + 0.15, 1.05, 1, {});
    }
    if (B.w > 9)
      for (const [g, c] of B.skin.motif(B, 1.2)) f(K.plain, raw(g), c, 0, y + flank[1] + 0.45, 0.12, { rx: -0.5 }, flat);
  } else for (const [g, c] of B.skin.motif(B, 1.1)) B.face(0, d / 2, 0)(K.plain, raw(g), c, 0, y - 0.7, 0.16, null, flat);
  const top = y + deep,
    bow = at(0.98, PI / 2, 0);
  const [bx, bz] = long ? [turn > 0 ? bow[2] : -bow[2], 0] : [0, bow[2]];
  B.skin.finial(B, bx * 0.96, y + bow[1] - 0.2, bz * 0.96, 0.6);
  // a mast through the middle of her with the signal that all is well
  B.put(K.wood, P.cyl(0.07, 0.12, 4, 6), plank(3), 0, top + 1.2, 0, null, soft);
  signals(B.put, K, C, 0, top + 3.1, 0, long ? -B.w * 0.45 : 0, top + 0.1, long ? 0 : -B.d * 0.45, B.lite ? 2 : 5, 0.3);
  return top + 3;
}
// a house that stayed on the ground: mended with whatever came ashore
function mended(B, n) {
  const { K, C, H0 } = B;
  // planks where a wall gave out
  for (const [x, z, len, ry, i] of [
    [-B.w / 2, 0, B.d, -PI / 2, 0],
    [B.w / 2, 0, B.d, PI / 2, 1],
  ]) {
    const put = B.face(x, z, ry),
      q = ((n >> (i + 2)) % 5) / 5 - 0.4;
    for (let k = 0; k < (B.lite ? 2 : 4); k++)
      put(
        K.wood,
        P.box(1.6 + ((n + k) % 3) * 0.3, 0.28, 0.07),
        plank(k + n),
        q * len * 0.7,
        1.0 + k * 0.3,
        0.14,
        { rz: ((k * 7 + n) % 5) * 0.03 - 0.06 },
        soft,
      );
  }
  const front = B.face(0, B.d / 2, 0),
    s = B.doorX > 0 ? -1 : 1,
    x = s * (B.w / 2 - 0.65);
  if (abs(x - B.doorX) > 1.5) ladder(front, K, x, 0.5, 0.05, H0 + 1.9, 0.55);
  if (B.lite) return;
  // rain off the roof, down a bamboo, into a barrel
  const bx = -s * (B.w / 2 + 0.12);
  B.put(K.plain, tube([[bx, H0 + 0.4, -B.d * 0.3, 0.09], [bx, H0 - 0.1, B.d * 0.1, 0.09], [bx - s * 0.18, 1.5, B.d * 0.34, 0.09]], { seg: 6 }), '#b8a552', 0, 0, 0, null, soft); // prettier-ignore
  B.put(K.wood, P.cyl(0.4, 0.36, 1.05, 10), plank(n), bx - s * 0.3, 0.52, B.d * 0.38, null, { uv: 1 });
  B.put(K.plain, raw(new THREE.CircleGeometry(0.35, 10)).rotateX(-PI / 2), '#4a7a90', bx - s * 0.3, 1.06, B.d * 0.38, null, flat);
}

/* ---------- in the streets ---------- */
// what the sea has left lying about: by turns an anchor, crates and a coil of rope, a wheel, a lady from the bow of a ship
const LEFT = [
  (put, K) => {
    const iron = '#4c5258';
    put(K.plain, P.box(0.14, 1.7, 0.12), iron, 0, 0.95, 0.1, { rx: -0.12 }, soft);
    put(K.wood, P.box(1.1, 0.13, 0.13), plank(3), 0, 1.6, 0.02, null, soft);
    put(K.plain, tube([[-0.62, 0.62, 0.2, 0.05], [-0.42, 0.26, 0.2, 0.08], [0, 0.12, 0.2, 0.1], [0.42, 0.26, 0.2, 0.08], [0.62, 0.62, 0.2, 0.05]], { seg: 6, smooth: 2 }), iron, 0, 0, 0, null, soft); // prettier-ignore
    put(K.plain, raw(new THREE.TorusGeometry(0.14, 0.035, 5, 12)), iron, 0, 1.92, 0, null, soft);
  },
  (put, K, C, i) => {
    put(K.wood, P.box(0.95, 0.75, 0.8), plank(i), -0.4, 0.4, 0, { ry: 0.1 }, { uv: 1 });
    put(K.wood, P.box(0.75, 0.6, 0.65), plank(i + 1), -0.3, 1.06, 0, { ry: -0.25 }, { uv: 1 });
    for (let k = 0; k < 4; k++) put(K.plain, raw(new THREE.TorusGeometry(0.34 - k * 0.03, 0.055, 5, 14)).rotateX(PI / 2), ROPE, 0.62, 0.1 + k * 0.1, 0.25, null, { ink: 0.5, edge: 0 }); // prettier-ignore
  },
  (put, K, C) => {
    put(K.plain, raw(new THREE.TorusGeometry(0.62, 0.06, 6, 20)), '#8a5a34', 0, 1.05, 0.16, { rx: -0.14 }, soft);
    for (let k = 0; k < 4; k++) put(K.wood, P.box(0.07, 1.75, 0.07), '#8a5a34', 0, 1.05, 0.16, { rz: (k * PI) / 4, rx: 0 }, soft);
    put(K.plain, raw(P.cyl(0.14, 0.14, 0.12, 10)).rotateX(PI / 2), '#d0a040', 0, 1.05, 0.2, null, soft);
    put(K.cloth, P.box(0.8, 0.04, 0.5), cloth(C, 1), 0, 0.12, 0.35, { ry: 0.2 }, soft);
  },
  // still looking ahead
  (put, K, C) => {
    put(K.wood, P.box(0.8, 0.5, 0.6), plank(3), 0, 0.25, 0, null, { uv: 1 });
    put(K.plain, sculpt(10, 8, (a, b, c) => [a * 0.26 * (1 - 0.35 * b), 1.1 + b * 0.62, c * 0.24 * (1 - 0.3 * b) + b * b * 0.1]), cloth(C, 0), 0, 0, 0.05, { rx: 0.14 }, soft); // prettier-ignore
    put(K.plain, P.ball(0.17, 10, 8), '#d8a878', 0, 1.9, 0.27, null, soft);
    put(
      K.plain,
      sculpt(9, 6, (a, b, c) => [a * 0.21, b * 0.24 - 0.04, c * 0.2 - 0.05]),
      '#c08a34',
      0,
      1.95,
      0.24,
      null,
      { ink: 0.5, edge: 0 },
    );
    for (const s of [-1, 1]) put(K.plain, tube([[s * 0.2, 1.62, 0.16, 0.065], [s * 0.34, 1.3, 0.1, 0.06], [s * 0.18, 1.12, 0.3, 0.05]], { seg: 5, smooth: 1 }), '#d8a878', 0, 0, 0, null, soft); // prettier-ignore
  },
];
/* A machine: a great wheel of bamboo that somebody walks in, a belt to a small one, and an arm with a spoon at the end of it. What it does is not certain. */
function machine(put, K, C) {
  const cane = '#c8b058',
    old = '#a08c44',
    wheel = (x, y, z, r, n) => {
      for (const s of [-0.28, 0.28])
        put(K.plain, raw(new THREE.TorusGeometry(r, 0.05, 5, Q.lite ? 12 : 22)), cane, x, y, z + s, null, soft);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2;
        put(K.wood, P.box(0.09, 0.05, 0.6), plank(i), x + sin(a) * r, y + cos(a) * r, z, { rz: -a }, flat);
        if (i % 2 === 0 && i < n / 1)
          put(K.plain, P.box(0.05, r, 0.05), old, x + (sin(a) * r) / 2, y + (cos(a) * r) / 2, z + 0.28, { rz: -a }, flat);
      }
    };
  wheel(-0.9, 1.5, 0, 1.35, 14);
  wheel(1.35, 2.2, 0, 0.42, 6);
  for (const s of [-0.42, 0.42]) {
    for (const [a, b] of [[-1.7, -0.9], [-0.1, -0.9]]) put(K.plain, tube([[a, 0, s, 0.07], [b, 1.6, s, 0.06]], { seg: 6 }), cane, 0, 0, 0, null, soft); // prettier-ignore
    put(
      K.plain,
      tube(
        [
          [1.35, 0, s, 0.07],
          [1.35, 3.1, s, 0.05],
        ],
        { seg: 6 },
      ),
      cane,
      0,
      0,
      0,
      null,
      soft,
    );
  }
  for (const [y0, y1] of [[2.84, 2.62], [0.17, 1.78]]) put(K.plain, tube([[-0.9, y0, 0.05, 0.03], [1.35, y1, 0.05, 0.03]], { seg: 4 }), ROPE, 0, 0, 0, null, flat); // prettier-ignore
  put(
    K.plain,
    tube(
      [
        [0.7, 3.45, 0, 0.06],
        [1.35, 3.05, 0, 0.06],
        [2.5, 2.2, 0, 0.045],
      ],
      { seg: 6 },
    ),
    cane,
    0,
    0,
    0,
    null,
    soft,
  );
  put(
    K.plain,
    sculpt(8, 5, (a, b, c) => [a * 0.24, Math.min(0, b) * 0.2, c * 0.2]),
    '#b06a38',
    2.55,
    2.12,
    0,
    null,
    soft,
  );
  put(K.wood, P.cyl(0.42, 0.34, 0.6, 10), cloth(C, 1), 2.45, 0.32, 0, null, { uv: 1 });
  put(K.cloth, P.box(0.55, 0.36, 0.02), cloth(C, 0), 0.7, 3.6, 0, null, flat);
}
// a hammock between two posts, with somebody's hat in it
function hammock(put, K, C, i) {
  for (const s of [-1, 1]) put(K.wood, P.cyl(0.08, 0.11, 2.2, 6), plank(i), s * 1.5, 1.1, 0, { rz: -s * 0.08 }, soft);
  put(
    K.cloth,
    grid(3, Q.lite ? 6 : 10, false, (r, c) => {
      const u = (c / (Q.lite ? 6 : 10)) * 2 - 1,
        v = r - 1;
      return [u * 1.45, 1.65 - 0.95 * (1 - u * u) + abs(v) * 0.16 * (1 - u * u), v * 0.42 * (1 - u ** 4)];
    }),
    cloth(C, i),
    0,
    0,
    0,
    null,
    soft,
  );
}
function centre(T, put, after) {
  const { K, C } = T,
    side = (x, z, ry) => T.stand(T.place.x + cos(T.place.ry) * x + sin(T.place.ry) * z, T.place.z - sin(T.place.ry) * x + cos(T.place.ry) * z, T.place.ry + (ry || 0)), // prettier-ignore
    boat = side(0, 0, PI / 2),
    o = { len: 7.2, wide: 2.7, deep: 1.35, lite: T.lite, wood: '#a87a4a' };
  if (after === 'roof') {
    const y = 2.35;
    boatSkin(boat, K, C, Object.assign(o, { over: true, y }));
    for (const z of [-2.7, 0, 2.5])
      for (const s of [-1, 1]) boat(K.wood, P.cyl(0.09, 0.12, y + 0.15, 7), plank(1), s * 1.12, (y + 0.15) / 2, z, null, soft);
    boat(K.wood, P.box(0.95, 0.08, 4.2), plank(2), 0, 0.76, 0, null, { uv: 1 });
    for (const z of [-1.6, 1.6]) boat(K.wood, P.box(0.6, 0.72, 0.1), plank(3), 0, 0.36, z, null, soft);
    for (const s of [-1, 1]) {
      boat(K.wood, P.box(0.34, 0.07, 4.0), plank(0), s * 0.78, 0.45, 0, null, { uv: 1 });
      for (const z of [-1.5, 1.5]) boat(K.wood, P.box(0.28, 0.42, 0.09), plank(3), s * 0.78, 0.21, z, null, soft);
    }
    for (const z of [-1.5, 0, 1.5]) {
      boat(K.plain, P.box(0.03, 0.7, 0.03), ROPE, 0, y + 0.55, z, null, flat);
      boat(K.glow, P.box(0.2, 0.26, 0.2), C.light, 0, y + 0.1, z, null, flat);
      boat(K.plain, P.cyl(0.08, 0.17, 0.09, 6), '#5a4a38', 0, y + 0.27, z, null, flat);
    }
    const [lx, lz] = [T.place.x, T.place.z];
    K.lamps.push(lx, y, lz);
    signals(put, K, C, -3.6, 2.6, 1.5, 3.6, 2.6, 1.5, 8, 0.25);
    return;
  }
  // on the slip: props under her, and rollers
  const y = 1.75,
    done = after === 'launch',
    at = boatSkin(boat, K, C, Object.assign(o, { y, from: done ? -1 : -0.12 }));
  for (const z of [-2.4, -0.7, 1.0, 2.5])
    for (const s of [-1, 1]) boat(K.wood, P.box(0.11, 1.5, 0.11), plank(3), s * 1.12, 0.72, z, { rz: s * 0.32 }, soft);
  for (let i = 0; i < 5; i++)
    boat(K.wood, raw(P.cyl(0.13, 0.13, 2.2, 7)).rotateZ(PI / 2), plank(i), 0, 0.13, -2.8 + i * 1.4, null, soft);
  boat(K.wood, P.box(0.2, 0.16, 6.4), tone(o.wood, 0.7), 0, y - 1.36, 0, null, { uv: 1 });
  if (!done) {
    // the half that has no planks yet: ribs, and the sky through them
    for (let i = 0; i < 5; i++) {
      const u = -0.95 + i * 0.19;
      boat(K.wood, tube(Array.from({ length: 9 }, (_, k) => [...at(u, (PI * k) / 8, -0.03), 0.055]), { seg: 5, smooth: 1 }), plank(i), 0, y, 0, null, soft); // prettier-ignore
    }
    for (const a of [0.02, 0.5, PI - 0.5, PI - 0.02]) boat(K.wood, tube(Array.from({ length: 5 }, (_, k) => [...at(-0.97 + k * 0.22, a, 0), 0.045]), { seg: 5 }), plank(0), 0, y, 0, null, soft); // prettier-ignore
    // planks on trestles, a pot of pitch, a saw
    const q = side(-0.4, 1.95);
    for (const x of [-1.1, 1.1])
      for (const s of [-1, 1]) q(K.wood, P.box(0.09, 0.85, 0.09), plank(3), x, 0.4, s * 0.16, { rx: s * 0.3 }, soft);
    for (let i = 0; i < 3; i++)
      q(K.wood, P.box(3.1, 0.07, 0.22), plank(i), 0.1 * i, 0.86 + i * 0.075, (i - 1) * 0.05, { ry: 0.03 * i }, soft);
    q(K.plain, P.cyl(0.24, 0.2, 0.34, 9), '#33302e', 2.1, 0.18, 0, null, soft);
    ladder(side(2.0, 1.36), K, 0, 0, 0, 1.9, 0.5);
    return;
  }
  // finished: a deck, a mast, a sail with their sign on it, and all their flags
  boat(K.wood, grid(9, 1, false, (i, j) => { const u = -1 + (i / 8) * 1.98, p = at(u, 0, -0.06); return [j ? -p[0] : p[0], p[1] - 0.12, p[2]]; }), plank(0), 0, y, 0, null, { uv: 1, edge: 0 }); // prettier-ignore
  boat(K.wood, P.cyl(0.07, 0.11, 6.6, 8), plank(1), 0, y + 3.1, 0.5, null, soft);
  boat(K.wood, raw(P.cyl(0.05, 0.05, 3.5, 6)).rotateZ(PI / 2), plank(3), 0, y + 5.5, 0.62, null, soft);
  boat(
    K.cloth,
    grid(6, 6, false, (i, j) => [(j / 3 - 1) * 1.6 * (1 - i * 0.02), 5.45 - i * 0.68, 0.7 + 0.42 * sin((i / 5) * PI)]),
    '#f2e8d0',
    0,
    y,
    0,
    null,
    soft,
  );
  for (const [g, c] of T.B.skin.motif(T.B, 1.7)) boat(K.plain, raw(g), c, 0, y + 3.75, 1.2, null, flat);
  signals(boat, K, C, 0, y + 6.3, 0.5, 0, y + 0.8, 3.4, T.lite ? 3 : 6, 0.2);
  signals(boat, K, C, 0, y + 6.3, 0.5, 0, y + 0.6, -3.4, T.lite ? 3 : 6, 0.2);
  ladder(side(-1.4, 1.42), K, 0, 0, 0, 1.75, 0.5);
}
const castaway = {
  // bleached by the sun and the salt
  bend(C) {
    const old = (c, t) => mix(c, '#f1e4c6', t);
    C.wall = old(C.wall, 0.28);
    C.cloth = C.cloth.map((c) => old(c, 0.16));
    C.roof = mix(C.roof, '#a08a68', 0.25);
    C.door = old(C.door, 0.14);
    C.shutter = old(C.shutter, 0.14);
  },
  building(B, build) {
    const n = diceOf(B, 'wreck'),
      great = B.kind === 'elder';
    if (great) return treed(B, build, 5.6, true);
    if (B.kind === 'inn' || n % 4 === 0) return hulled(B);
    if (n % 3 === 0) return treed(B, build, 2.7);
    const top = build();
    mended(B, n >> 4);
    return top;
  },
  great: (B, build) => build(), // (their hall has stood here longer than they have been wrecked)
  town(T, { along, about, palm }) {
    const { K, C, at, c, ts, lite, open } = T;
    // masts beside the streets, with flags from one to the other
    let i = 0;
    for (const e of [-1, 1])
      for (const q of lite ? [8] : [8, 13])
        for (const turned of [false, true]) {
          const a = at(c) + e * q * ts,
            put = T.stand(turned ? a : at(c), turned ? at(c) : a, turned ? PI / 2 : 0),
            off = 1.86 * ts;
          const held = [-1, 1].map((s) => {
            const u = Math.round(c + (turned ? e * q : s * 1.86)),
              v = Math.round(c + (turned ? -s * 1.86 : e * q));
            if (!open(u, v)) return 5.4;
            put(K.wood, P.cyl(0.07, 0.14, 8.4, 7), plank(i), s * off, 4.2, 0, null, soft);
            put(K.wood, P.box(0.1, 0.1, 2.3), plank(3), s * off, 7.2, 0, null, soft);
            if (!lite && (i + (s > 0 ? 1 : 0)) % 3 === 0) {
              put(K.wood, P.cyl(0.52, 0.4, 0.75, 9), plank(1), s * off, 6.3, 0, null, { uv: 0.8 });
              ladder(put, K, s * off, 0.2, 0.05, 6, 0.42);
            }
            return 7.1;
          });
          signals(put, K, C, -off, held[0], 0, off, held[1], 0, lite ? 5 : 11, 1.1);
          i++;
        }
    if (Q.lite) return;
    about(T, 9, true, (put, k) => LEFT[k % 4](put, K, C, k));
    about(T, 2, false, (put) => machine(put, K, C));
    about(T, 5, false, (put, k) => hammock(put, K, C, k));
    if (['hot', 'wet', 'temperate'].includes(T.st.folk.land)) about(T, 5, false, (put, k) => palm(T, put, k));
  },
  centre,
};
export { castaway, signals, skinAt };
