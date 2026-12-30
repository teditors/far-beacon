/* The curve-builders (commission 15), in the spirit of Catalan modernism: walls that swell like waves, windows like eyes, roofs like
   the backs of dragons in broken tile, chimneys like people in helmets, iron like seaweed. From a mile away: tall spires full of holes,
   no two alike, with scaffolding on them. No line is straight and nothing is finished.
   bones: the shapes; skin: what they are made of. See frame.js; the painted surfaces are in broken.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { grid, loft, sculpt, tube } from '../shape.js';
import { comb } from './broken.js';
import { crown, perch } from './cats.js';
import { mix, tone } from './colour.js';
import { stick } from './stick.js';
import { oddHas } from './oddlook.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
// in an impossible town of theirs everything may be carved of one stuff (oddparts.js): its stone, and what its tiles are cut from
const CARVED = {
  ice: ['#b4def0', ['#d4f0fa', '#8cc8e6', '#a8dcf0']],
  sand: ['#e2c288', ['#f2e0b4', '#cfa566', '#e6c892']],
};
const carved = (B) => {
  const o = oddHas(B.st.folk, 'carved');
  return o && CARVED[o.of || 'ice'];
};
const stone = (B) =>
  carved(B)
    ? mix(B.C.wall, carved(B)[0], 0.86)
    : mix(mix(B.C.wall, B.L.stone, 0.12), '#ead2a4', B.C.id === 'earth' ? 0.4 : B.C.id === 'sunset' ? 0.15 : 0);
const iron = (B) => (B.C.id === 'neon' ? mix(B.C.frame, B.C.cloth[1], 0.3) : mix(B.C.frame, '#2c4038', 0.55));
// their tiles: strong colours, a different one for each part
const glaze = (B, i) => {
  const c = B.C.cloth[(((i || 0) % B.C.cloth.length) + B.C.cloth.length) % B.C.cloth.length];
  if (carved(B)) return mix(c, carved(B)[1][(i || 0) % 3], 0.72);
  if (B.C.id === 'chalk') return mix(c, '#8c8c94', 0.5); // (black sherds among white ones are only noise from across a street)
  return B.C.id === 'neon' ? c : mix(c, ['#1f8a94', '#3f9a5a', '#e2a63a', '#2f62a8'][(i || 0) % 4], 0.4);
};
// where the wall of a swelling storey stands, u from -1 to 1 along its front (half: half its width; deep: half its depth)
const EDGE = 4.2; // how square a storey is: 2 is round
const ripple = (a, k, p) => 1 + 0.045 * Math.sin(a * k + p) + 0.02 * Math.sin(a * k * 2.3 + p * 1.7);

/* ---------- bones ---------- */
/* A storey that swells and draws in: x, z its middle, y its foot, w, h, d; k waves round it, p where they begin */
function swell(B, o) {
  const m = Object.assign({ x: 0, z: 0, k: 6, p: 0 }, o),
    wall = B.skin.wall(B, m),
    rings = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4, // from the top
      q = 1 + 0.035 * Math.sin(t * Math.PI) + (i === 0 ? 0.03 : 0);
    rings.push({ y: m.y + m.h * (1 - t), rx: (m.w / 2) * q, rz: (m.d / 2) * q, x: m.x, z: m.z, n: EDGE });
  }
  B.put(wall.k, loft(rings, { seg: 30, top: true, fold: (a) => ripple(a, m.k, m.p) }), wall.c, 0, 0, 0, null, Object.assign({}, wall.o, soft)); // prettier-ignore
  // windows like eyes, on all four sides
  if (m.bare) return m;
  for (const [ry, len, deep] of [
    [0, m.w, m.d],
    [Math.PI, m.w, m.d],
    [Math.PI / 2, m.d, m.w],
    [-Math.PI / 2, m.d, m.w],
  ]) {
    if (len < 1.6) continue;
    const n = Math.max(1, Math.round(len / (B.lite ? 3.6 : 2.7)));
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1,
        s = Math.min(1, Math.abs(u * 0.94) ** (EDGE / 2)),
        c = Math.sqrt(1 - s * s),
        a = Math.atan2(Math.sign(u) * s, c) + ry,
        f = ripple(a, m.k, m.p) * 1.035,
        out = (c ** (2 / EDGE) * deep * f) / 2,
        px = (u * 0.94 * len * f) / 2,
        x = m.x + Math.cos(ry) * px + Math.sin(ry) * out,
        z = m.z - Math.sin(ry) * px + Math.cos(ry) * out,
        put = B.face(x, z, ry + (Math.sign(u) * s ** 6 * Math.PI) / 5);
      B.skin.window(B, put, 0, m.y + m.h * (0.5 + 0.06 * Math.sin(i * 2.1 + m.p)), 0.95 + 0.25 * Math.sin(i * 1.7 + m.p), m.h * 0.42, { i, high: true }); // prettier-ignore
    }
  }
  return m;
}
/* A spire: thin, full of holes, leaning a little into its own curve; built up to `done` of its height, if it is one of those still
   being built. */
function spire(B, x, y, z, r, h, i, done) {
  const wall = B.skin.wall(B, null),
    k = 5 + (i % 4),
    fat = 0.55 + ((i * 7) % 5) * 0.08,
    bend = r * 0.25 * Math.sin(i * 2.4),
    up = done || 1,
    rows = B.lite ? 6 : 10,
    size = (t) => r * Math.max(0.1, (1 - t ** 2.3) ** fat) * (1 + 0.05 * Math.sin(t * 9 + i)),
    at = (t, a) => {
      const v = (1 - t) * up,
        q = size(v) * (1 + 0.07 * Math.cos(a * k + v * 1.6));
      return [x + Math.sin(a) * q + bend * v * v, y + v * h, z + Math.cos(a) * q];
    };
  B.put(B.K.comb, comb(rows, B.lite ? 9 : 16, at, k * 2, Math.max(5, Math.round((h * up) / 1.35))), i % 3 ? wall.c : tone(wall.c, 0.93), 0, 0, 0, null, { ownUv: true, edge: 0 }); // prettier-ignore
  if (done) return y + h * up;
  B.skin.finial(B, x + bend, y + h * 0.985, z, r * 0.62, i);
  return y + h + r * 1.5;
}
// Poles, planks and a ladder about something round, from y0 to y1
function scaffold(B, x, z, r, y0, y1) {
  const { K, L } = B,
    n = B.lite ? 4 : 6,
    wood = mix(L.wood, '#b98a52', 0.5),
    at = (i) => [x + Math.sin((i / n) * TAU + 0.3) * r, z + Math.cos((i / n) * TAU + 0.3) * r];
  for (let i = 0; i < n; i++) {
    const [ax, az] = at(i),
      [bx, bz] = at(i + 1);
    stick(B, K.wood, wood, ax, y0, az, ax, y1 + 0.5 + (i % 3) * 0.4, az, 0.13);
    for (let y = y0 + 1.7; y < y1; y += 1.9) {
      stick(B, K.wood, tone(wood, 1.08), ax, y, az, bx, y, bz, 0.12);
      if (!B.lite && (i + Math.round(y)) % 2) stick(B, K.wood, wood, ax, y, az, bx, y + 1.5, bz, 0.07);
    }
  }
  for (let y = y0 + 1.7; y < y1; y += 3.8) B.put(K.wood, raw(new THREE.RingGeometry(r * 0.72, r * 1.08, n, 1)).rotateX(-Math.PI / 2), tone(wood, 1.1), x, y + 0.08, z, { ry: 0.3 }, soft); // prettier-ignore
}
// A roof like the back of something asleep: w by d, h high, its ridge along the longer side, in humps
function dragon(B, o) {
  const { x, y, z, w, d, h } = o,
    long = w >= d,
    L = long ? w : d,
    S = long ? d : w,
    roof = B.skin.roofing(B),
    n = B.lite ? 8 : 16,
    ridge = (t) => h * (0.62 + 0.3 * Math.sin(t * 5.2 + 0.6) * (1 - t * 0.4) + 0.12 * Math.sin(t * 11)) * Math.sin(Math.min(1, t * 6 + 0.25, (1 - t) * 6 + 0.25) * (Math.PI / 2)), // prettier-ignore
    side = (t) => 0.08 * S * Math.sin(t * 9 + 1),
    m = B.lite ? 5 : 8;
  B.put(
    roof.k,
    grid(n + 1, m, false, (r, c) => {
      const t = r / n,
        a = (c / m) * Math.PI,
        u = Math.cos(a) * (S / 2 + 0.28) * (1 + side(t) / S),
        v = Math.max(0, Math.sin(a)) ** 0.75 * ridge(t),
        l = (t - 0.5) * (L + 0.5);
      return long ? [x + l, y + v, z - u] : [x + u, y + v, z + l];
    }),
    roof.c,
    0,
    0,
    0,
    null,
    Object.assign({}, roof.o, soft),
  );
  // the spine
  for (let i = 0, q = B.lite ? 5 : 11; i < q; i++) {
    const t = (i + 0.5) / q,
      l = (t - 0.5) * L,
      s = 0.24 + 0.16 * Math.sin(t * Math.PI);
    B.put(B.K.tiles, sculpt(7, 5, (a, b, c) => [a * s, b * s * 1.15, c * s]), glaze(B, 1), x + (long ? l : 0), y + ridge(t) + s * 0.3, z + (long ? 0 : l), null, soft); // prettier-ignore
  }
  return y + h;
}
const bones = {
  house(B) {
    const { r, w, d, kind } = B,
      shape = kind === 'inn' ? 0 : kind === 'shop' ? 1 : Math.floor(r() * 3), // 0 waves, 1 the dragon, 2 the mushrooms
      y0 = B.H0,
      p = r() * 6;
    B.mass({ y: 0, w, h: y0, d, ground: true });
    B.skin.edge(B, { w, d, y: y0 });
    if (shape === 0) {
      const n = Math.min(w, d) > 5 ? 2 : 1,
        h = 2.8;
      let y = y0;
      for (let i = 0; i < n; i++) {
        const q = 1.01 - i * 0.05;
        swell(B, { y, w: w * q, d: d * q, h, k: 7, p: p + i * 0.8 });
        lip(B, y + h, w * (q + 0.035), d * (q + 0.035), 7, p + i * 0.8 + 0.5);
        y += h;
      }
      // on the terrace the chimneys stand about and look over the edge
      const c = Math.max(2, Math.round((w * d) / 22));
      for (let i = 0; i < c; i++)
        helmet(B, (((i + 0.5) / c) * 2 - 1) * w * 0.32, y, (i % 2 ? 1 : -1) * d * 0.2, 0.8 + r() * 0.35, i);
      B.smoke(((0.5 / c) * 2 - 1) * w * 0.32, y + 2.6, -d * 0.2);
      crown(B, 0, y, 0, 1.2, 1.5);
      return y + 2.4;
    }
    if (shape === 1) {
      const h = 2.6,
        T = Math.min(w, d) * 0.24;
      swell(B, { y: y0, w: w * 0.98, d: d * 0.98, h, k: 5, p });
      const top = dragon(B, { x: 0, y: y0 + h, z: 0, w: w * 1.02, d: d * 1.02, h: Math.min(w, d) * 0.46 });
      // a round turret at one corner, with a bulb on it
      const tx = (r() < 0.5 ? -1 : 1) * (w / 2 - T * 0.7),
        tz = d / 2 - T * 0.7;
      swell(B, { x: tx, z: tz, y: y0, w: T * 2, d: T * 2, h: h + 2.2, k: 3, p, bare: true });
      B.skin.dome(B, { x: tx, z: tz, y: y0 + h + 2.2, r: T * 1.12, h: T * 1.7, i: 2 });
      B.skin.finial(B, tx, y0 + h + 2.2 + T * 1.65, tz, 0.55, 1);
      helmet(B, -tx * 0.7, y0 + h + Math.min(w, d) * 0.3, -d * 0.12, 0.85, 1);
      B.smoke(-tx * 0.7, y0 + h + Math.min(w, d) * 0.3 + 2, -d * 0.12);
      crown(B, 0, top - 0.7, 0, 1.2, 1.4);
      return top + 1.5;
    }
    // two or three round towers grown together, under caps like mushrooms
    const s = Math.min(w, d),
      long = w >= d;
    let top = 0;
    [
      [-0.24, 0.34, 3.4],
      [0.27, 0.27, 1.9],
      [0.04, 0.2, 5.0],
    ].forEach(([u, q, h], i) => {
      const x = long ? u * w : (i - 1) * 0.12 * w,
        z = long ? (i === 2 ? -0.2 : 0.04) * d : u * d,
        R = Math.max(s, (long ? w : d) * 0.8) * q;
      swell(B, { x, z, y: y0, w: R * 2, d: R * 2, h, k: 4, p: p + i, bare: i === 2 });
      B.skin.disc(B, { x, z, y: y0 + h + 0.2, r: R * 1.35, h: R * 1.1, cone: true, i });
      const t = y0 + h + 0.2 + R * 1.15;
      B.skin.finial(B, x, t, z, 0.5, i);
      top = Math.max(top, t);
    });
    crown(B, 0, y0 + 0.2, d * 0.3, 1, 1.5);
    return top + 1;
  },
  great(B) {
    // spires round a porch, one for each generation, and the last not finished: there is always a last
    const { w, d } = B,
      s = Math.min(w, d),
      R = s * 0.17,
      y = B.H0;
    B.mass({ y: 0, w, h: y, d, ground: true, great: true });
    B.skin.edge(B, { w, d, y });
    swell(B, { y, w: w * 0.96, d: d * 0.96, h: 3.4, k: 8, p: 1 });
    lip(B, y + 3.4, w * 1.0, d * 1.0, 8, 1.6);
    const y1 = y + 3.3;
    let top = 0;
    const list = [
      [-0.32, 0.3, 1.0, 15],
      [0.31, 0.31, 0.94, 18],
      [0, -0.06, 1.35, 26],
      [-0.31, -0.31, 0.9, 13.5],
      [0.33, -0.28, 1.05, 17],
    ];
    list.forEach(([u, v, q, h], i) => {
      const x = u * w,
        z = v * d,
        done = i === 4 ? 0.62 : 0;
      top = Math.max(top, spire(B, x, y1 - 0.3, z, R * q, h, i, done));
      if (done) {
        scaffold(B, x, z, R * q * 1.3, y1, y1 + h * 0.7);
        crane(B, x, y1 + h * 0.66, z, R * 1.6);
      }
    });
    // and a little scaffolding on the greatest, where somebody has had another idea
    scaffold(B, 0, -0.06 * d, R * 1.35 * 1.12, y1 + 10.5, y1 + 14.5);
    // a round window over the porch, all petals
    const put = B.face(0, d * 0.5, 0);
    for (let i = 0; i < (B.lite ? 6 : 12); i++) {
      const a = (i / (B.lite ? 6 : 12)) * TAU;
      put(B.K.glass, raw(new THREE.CircleGeometry(0.34, 8)).scale(1, 0.62, 1), ['#ffc266', '#ffe0a8', '#ff9a5c'][i % 3], Math.cos(a) * 0.95, y + 1.75 + Math.sin(a) * 0.95, 0.12, { rz: a }, flat); // prettier-ignore
    }
    put(B.K.plain, raw(new THREE.TorusGeometry(1.42, 0.17, 7, 22)), tone(stone(B), 0.86), 0, y + 1.75, 0.08, null, soft);
    crown(B, 0, y1 + 0.2, d * 0.36, 1.4, 2.6);
    for (const k of [-1, 1]) perch(B, k * w * 0.4, y1 + 0.3, d * 0.45);
    return top + 1;
  },
};
// The edge of a floor: a slab whose rim goes in and out, further than the wall does
function lip(B, y, w, d, k, p) {
  const c = tone(B.skin.wall(B, null).c, 1.05),
    ring = (e, dy) => ({ y: y + dy, rx: (w / 2) * e, rz: (d / 2) * e, n: EDGE });
  B.put(B.K.plain, loft([ring(0.95, 0.22), ring(1.03, 0.14), ring(1.04, -0.05), ring(0.96, -0.2)], { seg: 30, top: true, fold: (a) => ripple(a, k, p) }), c, 0, 0, 0, null, soft); // prettier-ignore
}
/* A chimney like somebody in a helmet: a twisted body, a round head with two dark eyes, a cap of tile */
function helmet(B, x, y, z, s, i) {
  const c = i % 3 === 1 ? glaze(B, i) : tone(B.skin.wall(B, null).c, 1.03),
    k = i % 3 === 1 ? B.K.tiles : B.K.plain;
  B.put(k, loft([{ y: 1.25, r: 0.25 }, { y: 0.8, r: 0.21 }, { y: 0.35, r: 0.34 }, { y: -0.2, r: 0.42 }], { seg: 9, fold: (a, t) => 1 + 0.16 * Math.sin(a * 3 + t * 5) }), c, x, y, z, { s }, soft); // prettier-ignore
  B.put(B.K.plain, sculpt(10, 7, (a, b, d) => [a * 0.36, b * 0.36 + 0.1 * Math.max(0, b), d * 0.36]), tone(B.skin.wall(B, null).c, 1.06), x, y + 1.5 * s, z, { s }, soft); // prettier-ignore
  if (!B.lite) for (const e of [-1, 1]) B.put(B.K.plain, raw(new THREE.CircleGeometry(0.09, 8)).scale(1, 1.7, 1), '#2b2630', x + e * 0.14 * s, y + 1.5 * s, z + 0.355 * s, { s, ry: e * 0.35 }, flat); // prettier-ignore
  B.put(B.K.tiles, loft([{ y: 0.62, r: 0.02 }, { y: 0.4, r: 0.12 }, { y: 0.2, r: 0.32 }, { y: 0.06, r: 0.42 }], { seg: 9, fold: (a, t) => 1 + 0.12 * t * Math.sin(a * 4) }), glaze(B, i + 1), x, y + 1.62 * s, z, { s }, soft); // prettier-ignore
}
// a wooden crane, that has been up there longer than anybody remembers
function crane(B, x, y, z, s) {
  const { K, L } = B,
    c = mix(L.wood, '#c08a4a', 0.5);
  stick(B, K.wood, c, x, y - 1, z, x, y + s * 1.7, z, 0.2);
  stick(B, K.wood, c, x - s * 0.8, y + s * 1.2, z, x + s * 1.9, y + s * 1.9, z, 0.16);
  stick(B, K.wood, tone(c, 0.8), x, y + s * 1.7, z, x + s * 1.9, y + s * 1.9, z, 0.07);
  stick(B, K.wood, '#4a4038', x + s * 1.85, y + s * 1.88, z, x + s * 1.85, y + s * 0.8, z, 0.04);
  B.put(
    K.tiles,
    sculpt(7, 5, (a, b, d) => [a * 0.4, Math.max(-0.5, b) * 0.4, d * 0.4]),
    glaze(B, 0),
    x + s * 1.85,
    y + s * 0.7,
    z,
    null,
    soft,
  );
}

/* ---------- skin ---------- */
const skin = {
  wall(B, m) {
    B.K.wall.cur = 'plaster:1';
    if (m && m.ground && !B.b.open)
      B.put(B.K.stone, P.box(m.w + 0.24, 0.36, m.d + 0.24), B.L.stone, m.x || 0, 0.18, m.z || 0, null, { uv: 2 });
    return { k: B.K.wall, c: stone(B), o: { uv: 4, jitter: 0.012 } };
  },
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m,
      { K } = B,
      c = stone(B);
    if (m.gable) return skin.window(B, put, 0, y + h * 0.34, Math.min(1.4, len * 0.3), h * 0.34, {});
    // a skin of plaster over the wall that comes and goes like water, thick at the foot
    const door = f.door,
      gap = 1.05,
      parts = door === null ? [[-len / 2, len / 2]] : [[-len / 2, door - gap], [door + gap, len / 2]], // prettier-ignore
      q = (f.ry || 0) * 2 + len,
      out = (x, t) => 0.05 + 0.1 * (1 + Math.sin(x * 1.5 + q + t * 1.1)) * (0.45 + 0.55 * Math.abs(t * 2 - 1));
    for (const [a, b] of parts) {
      if (b - a < 0.4) continue;
      const n = Math.max(2, Math.round((b - a) / (B.lite ? 1.6 : 0.75))),
        rows = B.lite ? 2 : 4,
        X = (i) => a + ((b - a) * i) / n;
      const put1 = (kit, col, foot, head, more) =>
        put(kit, grid(rows + 1, n, false, (r, i) => {
          const t = 1 - r / rows,
            x = X(i),
            yy = y + foot + (head(x) - foot) * t,
            ends = i === 0 || i === n ? 0.3 : 1;
          return [x, yy, out(x, (yy - y) / h) * ends + more];
        }), col, 0, 0, 0, null, soft); // prettier-ignore
      put1(K.wall, tone(c, 1.02), 0, () => h, 0);
      // and up to the knee, broken tile, its upper edge a wave
      if (m.ground)
        put1(K.tiles, glaze(B, Math.round(B.b.cx + B.b.cz + 90)), 0, (x) => 0.75 + 0.22 * Math.sin(x * 2.1 + q), 0.035);
    }
    // the corners swell into pillars, out of plumb
    for (const s of [-1, 1])
      put(K.plain, loft([{ y: y + h, r: 0.24, x: s * 0.05 }, { y: y + h * 0.72, r: 0.17 }, { y: y + h * 0.3, r: 0.2, x: -s * 0.05 }, { y: y - 0.02, r: 0.36 }], { seg: 7 }), tone(c, 0.96), (s * len) / 2, 0, -0.03, null, soft); // prettier-ignore
    if (m.bare) return;
    const n = Math.max(1, Math.round(len / 2.9)),
      bay = len / n;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay;
      if (door !== null && Math.abs(x - door) < 1.75) continue;
      skin.window(B, put, x, y + h * (0.57 + 0.03 * Math.sin(i * 2.3 + q)), Math.min(1.25, bay * 0.5), h * 0.4, {
        i,
        z: out(x, 0.57),
      });
    }
  },
  // an eye: a pane with a lid above and below, and iron like weed across the foot of it
  window(B, put, x, y, w, h, o) {
    const { K } = B,
      c = tone(stone(B), 0.9),
      z = (o && o.z) || 0.04,
      tilt = 0.12 * Math.sin((o && o.i ? o.i : 0) * 2.7 + w * 9),
      lit = ['#ffcf80', '#ffc266', '#ffd998'][Math.floor(B.r() * 3)];
    put(K.glass, raw(new THREE.CircleGeometry(0.5, B.lite ? 8 : 14)).scale(w, h, 1), lit, x, y, z + 0.04, { rz: tilt }, flat);
    put(
      K.plain,
      raw(new THREE.TorusGeometry(0.5, 0.075, 6, B.lite ? 9 : 16)).scale(w * 1.1, h * 1.08, 1.8),
      c,
      x,
      y,
      z + 0.03,
      { rz: tilt },
      soft,
    );
    if (B.lite) return;
    // the bar down the middle is a bone
    put(K.plain, loft([{ y: h * 0.5, r: 0.08 }, { y: 0, r: 0.035 }, { y: -h * 0.5, r: 0.09 }], { seg: 6 }), c, x, y, z + 0.08, { rz: tilt }, flat); // prettier-ignore
    if (o && o.high) weed(B, put, x, y - h * 0.42, w * 1.25, z + 0.3);
  },
  door(B, put, x) {
    const { K, C } = B,
      w = 1.2,
      h = 2.4,
      c = tone(stone(B), 0.9),
      n = B.lite ? 8 : 14;
    // a mouth in the wall: thick lips, wider at the foot, and tile in the hollow over it
    const arch = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n) * 1.16 - 0.08 * Math.PI;
      arch.push([
        Math.cos(a) * (w / 2 + 0.24 + 0.05 * Math.sin(i * 1.9)),
        Math.max(0, h - 0.85 + Math.sin(a) * 1.12),
        0.12,
        0.17,
      ]);
    }
    arch.unshift([w / 2 + 0.42, 0.05, 0.16, 0.26]);
    arch.push([-w / 2 - 0.42, 0.05, 0.16, 0.26]);
    put(
      K.plain,
      tube(
        arch.map(([a, b, d, r]) => [a, b, d, r]),
        { seg: 7, smooth: 1 },
      ),
      c,
      x,
      0,
      0.02,
      null,
      soft,
    );
    // the wall filled in behind them, where the skin of plaster stops
    for (const s of [-1, 1])
      put(K.tiles, P.box(0.5, h + 0.75, 0.1), glaze(B, 2), x + s * (w / 2 + 0.24), (h + 0.75) / 2, 0.05, null, soft);
    put(K.tiles, P.box(w + 0.98, 0.72, 0.1), glaze(B, 2), x, h + 0.36, 0.05, null, soft);
    // the leaf: planks with a wave in them, and an eye to look out of
    const leaf = B.b.open ? x - w - 0.36 : x,
      z = B.b.open ? 0.2 : 0.06;
    put(K.wood, P.box(w, h - 0.1, 0.07), C.door, leaf, (h - 0.1) / 2 + 0.05, z, null, { along: true, uv: 1 });
    if (!B.lite)
      for (let i = 0; i < 3; i++)
        put(K.plain, tube([[-0.32 + i * 0.32, 0.2, 0, 0.022], [-0.24 + i * 0.3, 0.9, 0, 0.022], [-0.4 + i * 0.36, 1.6, 0, 0.022], [-0.26 + i * 0.26, 2.15, 0, 0.022]], { seg: 5, smooth: 1 }), iron(B), leaf, 0, z + 0.05, null, flat); // prettier-ignore
    put(K.stone, loft([{ y: 0.19, rx: w * 0.75, rz: 0.75 }, { y: 0, rx: w * 0.8, rz: 0.8 }], { seg: 12, top: true }), B.L.stone, x, 0, 0.4, null, { uv: 2, edge: 0 }); // prettier-ignore
    const [lx, lz] = [x + 1.15, 0.45];
    put(K.plain, tube([[1.02, 2.2, 0.1, 0.03], [1.1, 2.62, 0.3, 0.03], [1.15, 2.5, 0.45, 0.03]], { seg: 5, smooth: 1 }), iron(B), x, 0, 0, null, flat); // prettier-ignore
    put(
      K.glow,
      sculpt(8, 6, (a, b, d) => [a * 0.13, b * 0.2, d * 0.13]),
      B.C.light,
      lx,
      2.28,
      lz,
      null,
      flat,
    );
    if (B.kind) B.light(x, 2.6, B.d / 2 + 0.9);
  },
  roofing: (B) => ({ k: B.K.tiles, c: glaze(B, Math.floor(B.r() * 4)), o: {} }),
  // the lip of a step runs like the back of a bench: up, over and along
  cap(B, put, x, y, w) {
    const n = Math.max(2, Math.round(w / (B.lite ? 1.4 : 0.55))),
      pts = [];
    for (let i = 0; i <= n; i++) pts.push([(i / n - 0.5) * w, 0.08 * Math.sin(i * 1.3), 0.06 * Math.cos(i * 1.3), 0.19]);
    put(B.K.tiles, tube(pts, { seg: 6, smooth: 1 }), glaze(B, Math.round(w * 3)), x, y + 0.05, 0, null, soft);
  },
  newel(B, put, y, s) {
    put(B.K.plain, loft([{ y: s * 0.9, r: s * 0.24 }, { y: s * 0.4, r: s * 0.34 }, { y: 0, r: s * 0.5 }], { seg: 8, fold: (a, t) => 1 + 0.12 * Math.sin(a * 3 + t * 4) }), tone(stone(B), 0.96), 0, y, 0, null, soft); // prettier-ignore
    put(
      B.K.tiles,
      sculpt(8, 6, (a, b, c) => [a * s * 0.36, b * s * 0.36, c * s * 0.36]),
      glaze(B, 1),
      0,
      y + s * 1.12,
      0,
      null,
      soft,
    );
  },
  tread: (B) => ({ k: B.K.plain, c: tone(stone(B), 1.03), o: { edge: 0 } }),
  edge(B, o) {
    const x = o.x || 0,
      z = o.z || 0,
      c = glaze(B, Math.round(o.w * 5 + o.y)),
      n = B.lite ? 14 : 34,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        s = Math.sin(a),
        k = Math.cos(a),
        e = 2 / 9;
      pts.push([
        x + Math.sign(s) * Math.abs(s) ** e * (o.w / 2 + 0.06),
        o.y + 0.1 * Math.sin(a * 11),
        z + Math.sign(k) * Math.abs(k) ** e * (o.d / 2 + 0.06),
        0.23,
      ]);
    }
    B.put(B.K.tiles, tube(pts, { seg: 6, smooth: 0 }), c, 0, 0, 0, null, soft);
  },
  /* A dome of theirs is a bulb with ribs in it, all tile. */
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      big = Math.max(rx, rz),
      h = o.h * (o.spire ? 1.25 : 1.08),
      c = glaze(B, o.i === undefined ? Math.round(big * 4) : o.i),
      k = Math.max(5, Math.min(11, Math.round(big * 2.2)));
    if (o.drum) {
      const w = skin.wall(B, null);
      B.put(w.k, raw(new THREE.CylinderGeometry(0.95, 1, o.drum, B.lite ? 10 : 20)).scale(rx, 1, rz), w.c, x, o.y - o.drum / 2, z, null, Object.assign({}, w.o, soft)); // prettier-ignore
      if (o.drum > 0.9)
        for (let i = 0, n = Math.min(8, Math.round(big * 3)); i < n; i++) {
          const a = (i / n) * TAU;
          skin.window(
            B,
            B.face(x + Math.sin(a) * rx * 0.98, z + Math.cos(a) * rz * 0.98, a),
            0,
            o.y - o.drum / 2,
            0.7,
            o.drum * 0.6,
            { i },
          );
        }
    }
    const rows = [];
    for (let i = 0, n = B.lite ? 5 : 8; i <= n; i++) {
      const t = i / n; // from the top
      const q = Math.sin(Math.acos(1 - t) * 0.985 + 0.015) * (1 + 0.07 * Math.sin(t * Math.PI));
      rows.push({ y: o.y + h * (1 - t) ** 0.94, rx: rx * q, rz: rz * q, x, z });
    }
    B.put(B.K.tiles, loft(rows, { seg: B.lite ? 12 : 22, top: true, fold: (a, t) => 1 + 0.05 * Math.sin(a * k) * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) }), c, 0, 0, 0, null, soft); // prettier-ignore
    if (!o.great) return;
    // the greatest is not finished
    scaffold(B, x + rx * 0.72, z + rz * 0.3, 1.5, o.y - 1, o.y + h * 0.8);
  },
  // a saucer turns into a mushroom
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      h = o.cone ? o.h : o.h * 1.5,
      c = glaze(B, o.i === undefined ? Math.round(rx * 3) : o.i + 1),
      ring = (y, q) => ({ y: o.y + y, rx: rx * q, rz: rz * q, x, z }),
      k = 5 + (Math.round(rx) % 4);
    B.put(B.K.tiles, loft([ring(h, 0.03), ring(h * 0.86, 0.3), ring(h * 0.5, 0.66), ring(h * 0.14, 0.94), ring(-0.05 * h, 1)], { seg: B.lite ? 11 : 20, top: true, fold: (a, t) => 1 + 0.06 * t * Math.sin(a * k + 1) }), c, 0, 0, 0, null, soft); // prettier-ignore
    B.put(B.K.plain, loft([ring(-0.05 * h, 1), ring(-0.12 * h, 0.96), ring(-0.02 * h, 0.55)], { seg: B.lite ? 11 : 20, fold: (a) => 1 + 0.06 * Math.sin(a * k + 1) }), tone(stone(B), 0.9), 0, 0, 0, null, soft); // prettier-ignore
  },
  // their sign: a line that comes round to itself and does not close
  motif(B, s) {
    const pts = [],
      n = 30;
    for (const e of [0.045, -0.045])
      for (let i = 0; i <= n; i++) {
        const t = e > 0 ? i / n : 1 - i / n,
          a = t * TAU * 1.75,
          r = s * (0.06 + 0.32 * t) + e * s;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
    return [
      [new THREE.CircleGeometry(s * 0.5, 22), tone(stone(B), 1.06)],
      [
        new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, 0.012),
        glaze(B, 0),
      ],
    ];
  },
  // a pillar like a tree: it leans, and has arms at the top
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1,
      c = tone(stone(B), 0.94),
      h = o.y1 - o.y0,
      k = o.r;
    B.put(B.K.plain, tube([[o.x, o.y0 - 0.05, o.z, k * 1.6], [o.x + (x1 - o.x) * 0.3 + k * 0.5, o.y0 + h * 0.35, o.z + (z1 - o.z) * 0.3, k * 0.95], [x1, o.y1, z1, k * 1.15]], { seg: 7, smooth: 2 }), c, 0, 0, 0, null, soft); // prettier-ignore
    if (B.lite || h < 1.6) return;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + x1;
      B.put(B.K.plain, tube([[x1, o.y1 - h * 0.28, z1, k * 0.6], [x1 + Math.sin(a) * k * 2.2, o.y1 - h * 0.1, z1 + Math.cos(a) * k * 2.2, k * 0.5], [x1 + Math.sin(a) * k * 3.4, o.y1, z1 + Math.cos(a) * k * 3.4, k * 0.55]], { seg: 5, smooth: 1 }), c, 0, 0, 0, null, soft); // prettier-ignore
    }
  },
  // a tall leaf of tile, blown to one side
  fin(B, o) {
    const s = o.w,
      h = o.h,
      put = B.face(o.x, o.z, o.ry || 0),
      n = B.lite ? 5 : 9;
    put(B.K.tiles, loft(Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, // from the top
        v = 1 - t;
      return { y: o.y + h * v, rx: Math.max(0.03, s * 0.46 * Math.sin((0.06 + 0.8 * t) * Math.PI) * (1 + 0.1 * Math.sin(v * 9))), rz: 0.12 + 0.14 * t, x: (o.swept ? s * 0.45 : s * 0.2) * Math.sin(v * 2.6) * v }; // prettier-ignore
    }), { seg: 10, top: true }), glaze(B, Math.round(h * 2)), 0, 0, 0, null, soft); // prettier-ignore
  },
  // iron like something that grew under the sea, holding up a drop of light
  lamp(B, x, z) {
    const { K } = B,
      c = iron(B);
    B.put(
      K.tiles,
      loft(
        [
          { y: 0.55, r: 0.2 },
          { y: 0.25, r: 0.4 },
          { y: 0, r: 0.5 },
        ],
        { seg: 9, top: true },
      ),
      glaze(B, 1),
      x,
      0,
      z,
      null,
      soft,
    );
    B.put(K.plain, tube([[0, 0.4, 0, 0.09], [0.12, 1.2, 0.05, 0.065], [-0.1, 2.2, 0, 0.055], [0.15, 3.05, 0, 0.05], [0.62, 3.2, 0, 0.045], [0.72, 2.85, 0, 0.04]], { seg: 6, smooth: 2 }), c, x, 0, z, null, soft); // prettier-ignore
    if (!B.lite)
      for (const s of [-1, 1]) B.put(K.plain, tube([[-0.05, 2.0, 0, 0.04], [s * 0.35, 2.35, 0.05, 0.035], [s * 0.42, 2.75, 0, 0.03], [s * 0.22, 2.85, 0, 0.03]], { seg: 5, smooth: 1 }), c, x, 0, z, null, flat); // prettier-ignore
    B.put(
      K.glow,
      sculpt(9, 7, (a, b, d) => [a * 0.19 * (1 - b * 0.35), b * 0.28, d * 0.19 * (1 - b * 0.35)]),
      B.C.light,
      x + 0.72,
      2.58,
      z,
      null,
      flat,
    );
    B.light(x + 0.72, 2.6, z);
  },
  // on top of anything: a stalk with fruit on it, each a colour of its own, and a cross of four arms like a flower
  finial(B, x, y, z, s, i) {
    i = i || 0;
    const { K } = B;
    B.put(K.plain, loft([{ y: 1.1 * s, r: 0.1 * s }, { y: 0.5 * s, r: 0.13 * s }, { y: -0.1 * s, r: 0.3 * s }], { seg: 7 }), tone(stone(B), 1.02), x, y, z, null, soft); // prettier-ignore
    B.put(
      K.tiles,
      sculpt(9, 7, (a, b, d) => [a * 0.3 * s, b * 0.34 * s, d * 0.3 * s]),
      glaze(B, i),
      x,
      y + 0.85 * s,
      z,
      null,
      soft,
    );
    if (i % 2)
      B.put(K.tiles, sculpt(8, 6, (a, b, d) => [a * 0.2 * s, (b > 0 ? b * 1.8 : b) * 0.26 * s, d * 0.2 * s]), glaze(B, i + 1), x, y + 1.35 * s, z, null, soft); // prettier-ignore
    else
      for (let k = 0; k < (B.lite ? 2 : 4); k++) {
        const a = (k * Math.PI) / 2 + i,
          e = k % 2 ? 1 : 0;
        if (B.lite) B.put(K.tiles, P.box(e ? 0.14 * s : 0.7 * s, e ? 0.7 * s : 0.14 * s, 0.14 * s), glaze(B, i + 1), x, y + 1.45 * s, z, null, soft); // prettier-ignore
        else B.put(K.tiles, sculpt(6, 5, (p, q, d) => [p * 0.17 * s, q * 0.17 * s, d * 0.17 * s]), glaze(B, i + 1), x + Math.cos(a - i) * 0.26 * s, y + 1.45 * s + Math.sin(a - i) * 0.26 * s, z, null, soft); // prettier-ignore
      }
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
    if (id !== 'hall') return;
    const put = B.face(B.doorX, B.d / 2 + 0.42, 0);
    for (const [g, c] of skin.motif(B, 1.5)) put(B.K.plain, g, c, 0, B.H0 + 0.1, 0, null, flat);
    put(B.K.plain, raw(new THREE.TorusGeometry(0.76, 0.1, 6, 20)), tone(stone(B), 0.88), 0, B.H0 + 0.1, 0, null, soft);
  },
};
// a rail of iron like seaweed, w wide, before a window
function weed(B, put, x, y, w, z) {
  const c = iron(B),
    n = Q.label === 'High' ? 5 : 3;
  put(B.K.plain, tube([[-w / 2, 0.34, -0.26, 0.03], [-w * 0.42, 0.4, 0, 0.035], [0, 0.32, 0.08, 0.035], [w * 0.42, 0.4, 0, 0.035], [w / 2, 0.34, -0.26, 0.03]], { seg: 5, smooth: 1 }), c, x, y, z, null, flat); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * w * 0.86,
      s = i % 2 ? 1 : -1;
    put(B.K.plain, tube([[u, 0.36, 0.03, 0.03], [u + s * 0.16, 0.18, 0.09, 0.035], [u - s * 0.1, -0.06, 0.05, 0.05]], { seg: 5, smooth: 1 }), c, x, y, z, null, flat); // prettier-ignore
  }
  put(
    B.K.plain,
    sculpt(9, 4, (a, b, d) => [a * w * 0.52, b * 0.1, d * 0.3]),
    tone(stone(B), 0.95),
    x,
    y - 0.1,
    z - 0.12,
    null,
    soft,
  );
}
export { bones, glaze, helmet, iron, scaffold, skin, stone, weed };
export { town } from './curves-town.js';
