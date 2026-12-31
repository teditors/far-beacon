/* The dome people's great garden (commission 17): a wood in a bubble as high as a church, a stream through it into a pond, and round the tallest tree a stair,
   to a walk between the crowns, to the top of the leaves, and out through the glass. It is as light in there as out of doors: storeys.js, glass. The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { grid, loft, sculpt, tube } from '../../shape.js';
import { crown } from '../cats.js';
import { mix, tone } from '../colour.js';
import { leaves, pale, shade, tuft } from '../domes.js';
import { stick } from '../stick.js';
import { SILL, banister, edges, prism, slabBox, slabs, soft, stairs, wallOf } from './kit.js';

const TAU = Math.PI * 2;
const flat = { edge: 0, ink: 0 };
const leafy = { edge: 0, ink: 0.4 };
const DRUM = 3.3; // how high the wall under the glass stands
const RAD = 14.2; // the bubble, about
const HIGH = 11.5;
const CUT = -0.3; // where it is cut off, of its height
const SIDES = 24;
const MID = [10.5, 10.5];
// a point of the wall under the glass
const RW = RAD * Math.sqrt(1 - CUT * CUT) - 0.12;
const corner = (i, r) => [Math.sin(((i - 0.5) / SIDES) * TAU) * r, Math.cos(((i - 0.5) / SIDES) * TAU) * r];
const bark = (B, i) => ['#a88a68', '#c8b89a', '#8f7a68', '#b08868'][i % 4];
const seeded = (n) => {
  let a = n * 7919 + 13;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};

/* ---------- inside ---------- */
function within(B, G) {
  const { K } = B,
    { X, Z } = G,
    L = G.at('garden'),
    grass = mix(leaves(B, 1), '#a8c86a', 0.45);
  // ---- the ground: lawn, paths of pale stone, water a hand lower
  slabs(G, L, (x0, y0, x1, y1, top, t, zone) => {
    if (zone === 'water') return B.put(K.plain, P.box((x1 - x0) * G.T, 0.1, (y1 - y0) * G.T), '#5fb0bc', (X(x0) + X(x1)) / 2, -0.085, (Z(y0) + Z(y1)) / 2, null, flat); // prettier-ignore
    if (zone === 'path') return slabBox(B, G, K.pave, mix(pale(B), '#e6dcc0', 0.6), {})(x0, y0, x1, y1, top + 0.015, top ? 0.16 : 0.2);
    slabBox(B, G, K.plain, zone === 'bed' ? '#7a5c44' : grass, {})(x0, y0, x1, y1, top, 0.3);
  }, { t: 0.3, zone: (x, y, l) => (l === 'W' ? 'water' : l === 'P' ? 'bed' : l === '.' || l === '1' || /[a-h]/.test(l) ? 'path' : 'lawn') }); // prettier-ignore
  // (under the stair round the tree, moss)
  B.put(K.plain, P.box(3 * G.T, 0.3, 3 * G.T), tone(grass, 0.85), 0, -0.16, 0, null, flat);
  water(B, G, L);
  beds(B, G, L);
  // ---- the trees that carry the walk, each of another kind
  const by = [[10.5, 4.5, palm], [4.5, 10.5, broad], [16.5, 10.5, blossom]]; // prettier-ignore
  by.forEach(([x, y, how], i) => how(B, X(x), Z(y), i));
  giantCrown(B);
  // and lesser ones, where nobody walks
  const r = seeded(5);
  for (const [x, y] of [[6.3, 6.4], [16.6, 13.6], [15.2, 14.9], [5.4, 7.4], [14.5, 7.5], [3.2, 5.4], [16.8, 5.2], [16.2, 17], [4.2, 17.4], [12.4, 2]]) small(B, X(x), Z(y), 2.6 + r() * 2.6, r); // prettier-ignore
  // ---- the walk: pale rings about the trunks, and bridges that hang a little
  for (const id of ['canopy', 'crown']) {
    const q = G.at(id);
    slabs(G, q, (x0, y0, x1, y1, top, t) => {
      const c = mix(B.L.wood, '#e8cfa0', 0.5);
      if (Math.min(x1 - x0, y1 - y0) > 1.1) return slabBox(B, G, K.wood, c, { along: true, uv: 1.4 })(x0, y0, x1, y1, top, t);
      // a bridge: boards on two ropes
      const long = x1 - x0 > y1 - y0,
        n = Math.round((long ? x1 - x0 : y1 - y0) * (B.lite ? 2 : 5));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          dip = -0.03 - 0.05 * Math.sin(u * Math.PI);
        B.put(K.wood, P.box(long ? ((x1 - x0) * G.T) / n - 0.03 : G.T, 0.07, long ? G.T : ((y1 - y0) * G.T) / n - 0.03), i % 3 ? c : tone(c, 0.9), long ? X(x0 + u * (x1 - x0)) : (X(x0) + X(x1)) / 2, top + dip, long ? (Z(y0) + Z(y1)) / 2 : Z(y0 + u * (y1 - y0)), null, soft); // prettier-ignore
      }
    }, { t: 0.16 }); // prettier-ignore
    edges(G, q, ([x0, z0, x1, z1], len) => rope(B, x0, z0, x1, z1, len, q.y));
  }
  // struts from the trunks out under the platforms
  for (const [x, y] of [[10.5, 4.5], [4.5, 10.5], [16.5, 10.5], MID])
    for (let i = 0; i < 8; i++) {
      // prettier-ignore
      const a = (i / 8) * TAU + 0.39,
      s = x === 10.5 && y === 10.5 ? 3.1 : 1.8;
      stick(B, K.wood, bark(B, 0), X(x) + Math.sin(a) * 0.4, 6 - s * 0.9, Z(y) + Math.cos(a) * 0.4, X(x) + Math.sin(a) * s, 5.86, Z(y) + Math.cos(a) * s, 0.14); // prettier-ignore
    }
  drum(B, G);
  frame(B);
  // lamps like seeds, hung in the leaves
  for (const [x, y, z] of [
    [8.3, 2.5, 14.2],
    [12.7, 2.5, 16.6],
    [6.3, 2.6, 9.4],
    [14.9, 2.6, 9.2],
    [8.6, 8.4, 8.6],
    [12.6, 8.4, 12.5],
    [4.5, 8.6, 9.3],
    [16.5, 8.6, 11.8],
    [10.5, 8.6, 5.7],
  ]) {
    // prettier-ignore
    stick(B, K.plain, leaves(B, 2), X(x), y + 0.2, Z(z), X(x) + 0.1, y + 1.3, Z(z), 0.03);
    B.put(K.glow, sculpt(9, 7, (a, b, c) => [a * 0.17 * (1 - b * 0.3), b * 0.25, c * 0.17 * (1 - b * 0.3)]), mix('#eafbd8', B.C.light, 0.3), X(x), y, Z(z), null, flat); // prettier-ignore
    B.light(X(x), y, Z(z));
  }
}
// ropes to hold by, that sag between their posts, with something growing along them
function rope(B, x0, z0, x1, z1, len, y) {
  const { K } = B,
    put = B.face((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0)),
    n = Math.max(1, Math.round(len / 1.3)),
    c = '#d8c49a';
  for (let i = 0; i <= n; i++) put(K.wood, P.cyl(0.04, 0.05, 1.08, 6), bark(B, 1), (i / n - 0.5) * len, y + 0.52, 0, null, flat);
  for (const h of B.lite ? [1.0] : [1.0, 0.55]) {
    const pts = [];
    for (let i = 0; i <= n * 4; i++)
      pts.push([(i / (n * 4) - 0.5) * len, y + h - 0.09 * Math.abs(Math.sin((i / 4) * Math.PI)), 0, 0.028]);
    put(K.plain, tube(pts, { seg: 5 }), c, 0, 0, 0, null, flat);
  }
  if (!B.lite) for (let i = 0; i < n * 2; i++) put(K.plain, tuft(0.3, -0.35 - 0.2 * ((i * 7) % 3), 0.3), leaves(B, i), ((i + 0.5) / (n * 2) - 0.5) * len, y - 0.02, 0.05, null, leafy); // prettier-ignore
}
/* The stream: stones along its edge, a paler line down it, leaves lying on the pond, and where it begins a rock it runs out of */
function water(B, G, L) {
  const { K } = B,
    { X, Z } = G,
    r = seeded(3),
    wet = (x, y) => G.letter(L, x, y) === 'W' || (G.letter(L, x, y) === '1' && G.lift(L, x, y));
  G.each(L, (x, y, l) => {
    if (l !== 'W') return;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      // prettier-ignore
      if (wet(x + dx, y + dy)) continue;
      for (let i = 0; i < (B.lite ? 1 : 3); i++) {
        const u = (i + 0.2 + 0.6 * r()) / 3 - 0.5,
          s = 0.16 + 0.13 * r();
        B.put(K.stone, sculpt(7, 5, (a, b, c) => [a * s * 1.2, b * s * 0.7, c * s]), mix(B.L.stone, '#e8e4d8', 0.4 * r()), X(x + 0.5 + dx * 0.47 + dy * u), -0.02, Z(y + 0.5 + dy * 0.47 + dx * u), { ry: r() * 6 }, soft); // prettier-ignore
      }
    }
    if (r() < 0.5) B.put(K.plain, raw(new THREE.CircleGeometry(0.5, 14)).rotateX(-Math.PI / 2).scale(0.9, 1, 0.28), '#8fd0d4', X(x + 0.5) + r() * 0.3, -0.028, Z(y + 0.5), { ry: r() * 3 }, flat); // prettier-ignore
  });
  for (let i = 0; i < 7; i++) {
    const a = r() * TAU,
      q = 0.5 + r() * 1.5,
      x = X(5.7) + Math.sin(a) * q,
      z = Z(15.3) + Math.cos(a) * q;
    B.put(K.plain, raw(new THREE.CircleGeometry(0.3, 12, 0.3, 5.7)).rotateX(-Math.PI / 2), leaves(B, 0), x, -0.022, z, { ry: r() * 6 }, flat); // prettier-ignore
    if (i % 2) B.put(K.plain, tuft(0.26, 0.2, 0.26), i % 4 === 1 ? '#f4b8c8' : '#fff4f0', x, -0.02, z, null, flat);
  }
  for (const [dx, dy, dz, s] of [[0, 0.5, 0, 0.9], [-0.8, 0.3, 0.2, 0.6], [0.8, 0.35, -0.1, 0.7], [0.1, 1.2, -0.3, 0.6]]) B.put(K.stone, sculpt(8, 6, (a, b, c) => [a * s * 1.1, b * s, c * s * 0.9]), mix(B.L.stone, leaves(B, 0), 0.2), X(15.4) + dx, dy, Z(1.9) + dz, null, soft); // prettier-ignore
  B.put(K.plain, tube([[X(15.3), 1.2, Z(2.2), 0.14], [X(15.2), 0.9, Z(2.5), 0.17], [X(15.1), -0.2, Z(2.7), 0.24]], { seg: 6, smooth: 2 }), '#a8dce0', 0, 0, 0, null, flat); // prettier-ignore
}
/* What is planted: a bed all round against the glass and here and there one between, tall behind and low before */
function beds(B, G, L) {
  const { K } = B,
    { X, Z } = G,
    r = seeded(11),
    petals = B.C.flowers;
  G.each(L, (x, y, l) => {
    const px = X(x + 0.5),
      pz = Z(y + 0.5),
      near = Math.hypot(px, pz) < 10.4;
    if (l === 'P') {
      const n = B.lite ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const h = (near ? 0.7 : 1.1) + r() * (near ? 0.7 : 1.4),
          w = 1.0 + r() * 0.6;
        B.put(K.plain, tuft(w, h, w), tone(leaves(B, Math.floor(r() * 3)), 0.9 + r() * 0.25), px + (r() - 0.5) * 0.9, 0, pz + (r() - 0.5) * 0.9, { ry: r() * 6 }, leafy); // prettier-ignore
      }
      if (!B.lite) for (let i = 0; i < 3; i++) B.put(K.plain, P.blob(0.09 + 0.05 * r()), petals[Math.floor(r() * petals.length)], px + (r() - 0.5) * 1.2, 0.45 + r() * 0.6, pz + (r() - 0.5) * 1.2, null, flat); // prettier-ignore
    } else if (l === 'G' && r() < (B.lite ? 0.12 : 0.3)) {
      // the lawn is not kept short: tufts, and flowers in it
      B.put(K.plain, tuft(0.34, 0.2 + r() * 0.15, 0.34), leaves(B, 1), px + (r() - 0.5), 0, pz + (r() - 0.5), null, leafy);
      if (r() < 0.4) B.put(K.plain, P.blob(0.06), petals[Math.floor(r() * petals.length)], px + (r() - 0.5) * 0.9, 0.2, pz + (r() - 0.5) * 0.9, null, flat); // prettier-ignore
    }
  });
}
// a mass of leaves about a point: a soft ball inside, tufts standing out of it
function mass(B, x, y, z, s, i, r) {
  const { K } = B,
    c = leaves(B, i);
  B.put(K.plain, sculpt(9, 7, (a, b, d) => [a * s * 1.05 * (1 + 0.1 * Math.sin(a * 7 + i)), b * s * 0.72 * (1 + 0.1 * Math.sin(d * 6)), d * s * 1.05]), tone(c, 0.86), x, y, z, null, leafy); // prettier-ignore
  const n = B.lite ? 0 : 7;
  for (let j = 0; j < n; j++) {
    const a = (j / n) * TAU + r(),
      up = r() * 1.3 - 0.35,
      out = Math.cos(up) * s * 0.8;
    B.put(K.plain, tuft(s * 0.95, s * 0.55, s * 0.95), tone(c, 1 + 0.18 * r()), x + Math.sin(a) * out, y + Math.sin(up) * s * 0.55, z + Math.cos(a) * out, { ry: r() * 6 }, leafy); // prettier-ignore
  }
}
const trunk = (B, x, z, h, r0, i, bend) =>
  B.put(B.K.wood, tube([[0, 0, 0, r0 * 1.7], [0.02, 0.5, 0, r0 * 1.05], [bend, h * 0.5, bend * 0.5, r0 * 0.8], [0, h, 0, r0 * 0.55]], { seg: 9, smooth: 3 }), bark(B, i), x, 0, z, null, soft); // prettier-ignore
function palm(B, x, z, i) {
  const { K } = B,
    h = 10.2;
  trunk(B, x, z, h, 0.36, i, 0);
  const n = B.lite ? 7 : 13;
  for (let j = 0; j < n; j++) {
    // a frond: a long leaf that bends over
    const a = (j / n) * TAU,
      len = 3.6 - (j % 3) * 0.5,
      up = 1.1 - (j % 2) * 0.5;
    B.put(K.plain, raw(grid(7, 2, false, (r, q) => {
      const t = r / 6,
        w = (q - 1) * 0.55 * Math.sin(Math.PI * (0.1 + 0.85 * t));
      return [w, up * Math.sin(t * 2.3) - 1.5 * t * t - 0.18 * Math.abs(q - 1), t * len];
    })), leaves(B, j), x, h - 0.1, z, { ry: a }, leafy); // prettier-ignore
  }
  for (let j = 0; j < 5; j++) B.put(K.plain, P.ball(0.17, 8, 6), '#c87a3a', x + Math.sin(j * 1.3) * 0.36, h - 0.35, z + Math.cos(j * 1.3) * 0.36, null, soft); // prettier-ignore
}
function broad(B, x, z, i) {
  const r = seeded(21);
  trunk(B, x, z, 9.4, 0.42, i, 0);
  for (const [dx, y, dz, s] of [
    [0, 10.2, 0, 1.9],
    [1.5, 9.3, 0.9, 1.3],
    [-1.2, 9.4, 1.3, 1.25],
    [-0.6, 9.2, -1.7, 1.35],
    [1.3, 9.6, -1.2, 1.2],
  ]) {
    // prettier-ignore
    stick(B, B.K.wood, bark(B, i), x, 7.7, z, x + dx, y - 0.3, z + dz, 0.2);
    mass(B, x + dx, y, z + dz, s, i, r);
  }
  // things that hang from it to the ground
  for (let j = 0; j < (B.lite ? 3 : 8); j++) {
    const a = j * 2.4,
      q = 1.9 + (j % 3) * 0.35;
    B.put(B.K.plain, tube([[Math.sin(a) * q, 9.2, Math.cos(a) * q, 0.04], [Math.sin(a) * q * 1.05, 6.5, Math.cos(a) * q, 0.03], [Math.sin(a) * q, 3.4 + (j % 4) * 0.6, Math.cos(a) * q, 0.02]], { seg: 5, smooth: 2 }), leaves(B, j), x, 0, z, null, flat); // prettier-ignore
  }
}
function blossom(B, x, z, i) {
  const r = seeded(33),
    { K } = B,
    pink = mix(B.C.flowers[0], '#ffd0dc', 0.45);
  trunk(B, x, z, 8.6, 0.34, i, 0);
  for (const [dx, y, dz, s] of [
    [0, 9.4, 0, 1.6],
    [1.3, 8.7, 0.7, 1.15],
    [-1.3, 8.8, 0.6, 1.1],
    [0.2, 8.6, -1.5, 1.2],
  ]) {
    // prettier-ignore
    stick(B, K.wood, bark(B, i), x, 7.4, z, x + dx, y - 0.3, z + dz, 0.17);
    B.put(
      K.plain,
      sculpt(9, 7, (a, b, d) => [a * s * 1.05, b * s * 0.75, d * s * 1.05]),
      pink,
      x + dx,
      y,
      z + dz,
      null,
      leafy,
    );
    for (let j = 0; j < (B.lite ? 0 : 9); j++) {
      const a = r() * TAU,
        up = r() * 2 - 0.7,
        o = Math.cos(up) * s;
      B.put(K.plain, tuft(s * 0.7, s * 0.4, s * 0.7), j % 3 ? tone(pink, 1.08) : leaves(B, 1), x + dx + Math.sin(a) * o, y + Math.sin(up) * s * 0.7, z + dz + Math.cos(a) * o, { ry: r() * 6 }, leafy); // prettier-ignore
    }
  }
  // what has come down lies about its foot
  if (!B.lite) for (let j = 0; j < 26; j++) B.put(K.plain, raw(new THREE.CircleGeometry(0.06, 5)).rotateX(-Math.PI / 2), pink, x + (r() - 0.5) * 4.4, 0.02, z + (r() - 0.5) * 4.4, null, flat); // prettier-ignore
}
function small(B, x, z, h, r) {
  const i = Math.floor(r() * 3);
  trunk(B, x, z, h, 0.13, i + 1, 0.15);
  mass(B, x, h + 0.2, z, 0.75 + 0.45 * r(), i, r);
  mass(B, x + 0.5, h - 0.5, z + 0.3, 0.55, i, r);
}
// the crown of the tallest: boughs that go out over everything, between the walk and the top of the stair
function giantCrown(B) {
  const r = seeded(77),
    n = B.lite ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.2,
      q = 4.6 + (i % 3) * 0.9,
      y = 9.2 + (i % 2) * 1.1;
    B.put(B.K.wood, tube([[Math.sin(a) * 0.4, 7.9, Math.cos(a) * 0.4, 0.24], [Math.sin(a) * q * 0.5, y - 0.7, Math.cos(a) * q * 0.5, 0.17], [Math.sin(a) * q, y, Math.cos(a) * q, 0.08]], { seg: 7, smooth: 2 }), bark(B, 3), 0, 0, 0, null, soft); // prettier-ignore
    mass(B, Math.sin(a) * q, y + 0.35, Math.cos(a) * q, 1.55 + 0.3 * r(), i, r);
    if (i % 2) mass(B, Math.sin(a + 0.3) * q * 0.72, y + 0.75, Math.cos(a + 0.3) * q * 0.72, 1.05, i + 1, r);
  }
}
/* The wall under the glass, from within: to the hip it is wall, and over that one looks out between white posts */
function drum(B, G) {
  const { K } = B,
    c = pale(B);
  K.wall.cur = 'plaster:0';
  for (let i = 0; i < SIDES; i++) {
    // (from within one goes round the other way)
    const a = corner(i + 1, RW),
      b = corner(i, RW),
      door = i === 0;
    wallOf(B, K.wall, c, a, b, 0, door ? 2.95 : 1.1, door ? [{ u: Math.hypot(a[0] - b[0], a[1] - b[1]) / 2, y: 0, w: 1.3, h: 2.45, as: 'round' }] : [], { t: 0.3 }); // prettier-ignore
    B.put(K.plain, P.cyl(0.13, 0.13, DRUM, 8), c, b[0], DRUM / 2, b[1], null, soft);
    stick(B, K.plain, c, a[0], door ? 2.95 : 1.12, a[1], b[0], door ? 2.95 : 1.12, b[1], 0.2);
    // (two bars across each light)
    if (!door && !B.lite) stick(B, K.plain, c, a[0], 1.1, a[1], b[0], DRUM, b[1], 0.07);
  }
  B.put(K.plain, raw(new THREE.TorusGeometry(RW, 0.22, 7, 48)).rotateX(Math.PI / 2), c, 0, DRUM, 0, null, soft);
  void G;
}
// the bars of the glass, where they are outside
function frame(B) {
  const { K } = B,
    g = new THREE.IcosahedronGeometry(1, B.lite ? 2 : 5),
    p = g.attributes.position.array,
    seen = new Set(),
    pos = [],
    idx = [],
    yc = DRUM - CUT * HIGH,
    t = B.lite ? 0.07 : 0.05,
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    d = new THREE.Vector3(),
    side = new THREE.Vector3(),
    key = (i) => [p[i], p[i + 1], p[i + 2]].map((v) => Math.round(v * 500)).join(',');
  for (let f = 0; f < p.length; f += 9)
    for (let k = 0; k < 3; k++) {
      const i = f + k * 3,
        j = f + ((k + 1) % 3) * 3,
        id = [key(i), key(j)].sort().join('|');
      if (seen.has(id) || (p[i + 1] < CUT && p[j + 1] < CUT)) continue;
      seen.add(id);
      const out = (v, q) => {
        let y = p[q + 1],
          s = 1;
        if (y < CUT) (s = Math.sqrt(1 - CUT * CUT) / (Math.hypot(p[q], p[q + 2]) || 1)), (y = CUT);
        v.set(p[q] * s * RAD * 0.985, yc + y * HIGH * 0.985, p[q + 2] * s * RAD * 0.985);
      };
      out(a, i), out(b, j);
      // (a way out at the top)
      if (Math.min(Math.hypot(a.x, a.z), Math.hypot(b.x, b.z)) < 3.3 && Math.min(a.y, b.y) > 12) continue;
      d.copy(b).sub(a).normalize();
      side.crossVectors(d, a.clone().setY(a.y - yc)).normalize().multiplyScalar(t); // prettier-ignore
      const inw = a.clone().setY(a.y - yc).normalize().multiplyScalar(-t * 2), // prettier-ignore
        o = pos.length / 3;
      for (const e of [a, b]) pos.push(e.x + side.x, e.y + side.y, e.z + side.z, e.x - side.x, e.y - side.y, e.z - side.z, e.x + inw.x, e.y + inw.y, e.z + inw.z); // prettier-ignore
      idx.push(o, o + 2, o + 3, o + 3, o + 2, o + 5, o + 2, o + 1, o + 5, o + 5, o + 1, o + 4);
    }
  g.dispose();
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  m.setIndex(idx);
  m.computeVertexNormals();
  B.put(K.plain, raw(m), '#f4f6f0', 0, 0, 0, null, flat);
  B.put(K.plain, raw(new THREE.TorusGeometry(3.35, 0.16, 7, 26)).rotateX(Math.PI / 2), pale(B), 0, yc + HIGH * Math.sqrt(1 - (3.35 / RAD) ** 2) * 0.985, 0, null, soft); // prettier-ignore
}

/* The tallest tree and the stair about it: seen from below and, through the way out, from above */
function shaft(B, G) {
  const { K } = B,
    top = G.at('roof').y,
    c = mix(B.L.wood, '#e8cfa0', 0.5);
  B.put(K.wood, loft([{ y: top - 0.4, r: 0.4 }, { y: 12, r: 0.5 }, { y: 6, r: 0.6 }, { y: 1.2, r: 0.62 }, { y: 0.35, r: 0.8 }, { y: 0, r: 1.15 }], { seg: 14, fold: (a, t) => 1 + 0.06 * Math.sin(a * 5 + t * 22) + 0.03 * Math.sin(a * 9 - t * 15) }), bark(B, 3), 0, 0, 0, null, soft); // prettier-ignore
  for (const L of G.list) if (L.stair) stairs(G, L, (pts, y, i) => B.put(K.wood, prism(pts, y - 0.12, y), i % 2 ? c : tone(c, 0.94), 0, 0, 0, null, soft)); // prettier-ignore
  // a rail that winds up with it, on posts, and something climbing it
  const R = 1.49 * G.T,
    n = 3 * 8 * 4,
    pts = [];
  for (let i = 0; i <= n; i++) {
    // (from the south, by the west: as the letters go; square, with soft corners)
    const t = i / n,
      a = (i / 32) * TAU,
      s = Math.sin(-a),
      k = Math.cos(a),
      m = 1 / (Math.abs(s) ** 7 + Math.abs(k) ** 7) ** (1 / 7);
    pts.push([s * m * R + (a % TAU < 0.2 ? 0 : 0), t * top, k * m * R]);
  }
  const off = Math.PI / 8; // (a flight begins half a tile before the south)
  void off;
  for (let f = 0; f < 3; f++) {
    // from the second step of each flight to its last but one, so that one can come and go
    const from = f * 32 + 5,
      to = f * 32 + 27,
      run = [];
    for (let i = from; i <= to; i++) run.push([pts[i][0], pts[i][1] + 1.25, pts[i][2], 0.045]);
    B.put(K.wood, tube(run, { seg: 6 }), bark(B, 1), 0, 0, 0, null, soft);
    for (let i = from; i <= to; i += B.lite ? 4 : 2) {
      stick(B, K.wood, bark(B, 1), pts[i][0], pts[i][1] + 0.1, pts[i][2], pts[i][0], pts[i][1] + 1.25, pts[i][2], 0.05);
      if (!B.lite && i % 4 === 1) B.put(K.plain, tuft(0.4, 0.3, 0.4), leaves(B, i), pts[i][0], pts[i][1] + 1.0, pts[i][2], { ry: i }, leafy); // prettier-ignore
    }
  }
}

/* ---------- outside ---------- */
function outside(B, G) {
  const { K } = B,
    c = pale(B),
    y = SILL + DRUM,
    own = !!B.skin.tube; // (only their own bubbles are more than half a ball)
  // the wall in flat lengths, the one in front with the door
  for (let i = 0; i < SIDES; i++) {
    const a = corner(i, RW),
      b = corner(i + 1, RW),
      wall = B.skin.wall(B, {}),
      len = Math.hypot(a[0] - b[0], a[1] - b[1]),
      door = i === 0;
    wallOf(B, wall.k, wall.c, a, b, 0, door ? y : SILL + 1.1, door ? [{ u: len / 2, y: 0, w: 1.2, h: 2.4, as: 'flat' }] : [], { t: 0.2, opt: wall.o }); // prettier-ignore
    const put = B.face((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (i / SIDES) * TAU);
    if (!door) put(K.panes, raw(new THREE.PlaneGeometry(len, DRUM - 0.95)), leaves(B, i), 0, SILL + 1.1 + (DRUM - 1.1) / 2, -0.05, null, { edge: 0 }); // prettier-ignore
    B.put(K.plain, P.cyl(0.17, 0.17, y, B.lite ? 6 : 10), c, a[0], y / 2, a[1], null, soft);
    if (door) B.skin.door(B, B.face(0, a[1], 0), B.doorX, { y: 0, h: DRUM, ground: true, great: true });
    else if (!B.lite && i % 2) for (const s of [-1, 0, 1]) put(K.plain, tuft(0.7, 0.75, 0.5), leaves(B, i + s + 3), s * 1.0, 0.1, 0.35, null, leafy); // prettier-ignore
  }
  B.put(K.plain, raw(new THREE.TorusGeometry(RW + 0.05, 0.26, 7, B.lite ? 24 : 48)).rotateX(Math.PI / 2), c, 0, y, 0, null, soft);
  B.skin.dome(B, { x: 0, z: 0, y, r: RAD, h: own ? HIGH : G.at('roof').y - DRUM - 0.2, cut: own ? CUT : undefined, bubble: 1, great: true, hole: 3.3 }); // prettier-ignore
  // small ones at the corners, where things are begun from seed
  [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ].forEach(([sx, sz], i) => {
    // prettier-ignore
    const r = [2.3, 1.9, 2.5, 2.1][i],
      x = sx * (B.w / 2 - r * 0.7),
      z = sz * (B.d / 2 - r * 0.7);
    B.put(K.plain, P.cyl(r * 0.96, r, 0.9, B.lite ? 10 : 20), c, x, 0.45, z, null, soft);
    B.skin.dome(B, { x, z, y: 0.9, r, h: r, cut: -0.3, bubble: 1, i });
    if (own) B.skin.tube(B, x, 1.1, z, x * 0.8, 1.1, z * 0.8, 0.5);
    B.skin.finial(B, x, 0.9 + r * (own ? 1.28 : 0.95), z, 0.6);
  });
  // ---- outside the glass, on top: a round deck on legs, and over the way in a bubble of its own
  const L = G.at('roof'),
    top = L.y + SILL,
    R = 4.05 * G.T;
  const deck = mix(c, B.L.wood, 0.25);
  slabs(G, L, (x0, y0, x1, y1, h, t) => slabBox(B, G, K.wood, deck, { along: true, uv: 1.4 })(x0, y0, x1, y1, h + SILL, t), { t: 0.16, under: 0 }); // prettier-ignore
  // (what the tiles leave of the round)
  B.put(
    K.plain,
    raw(new THREE.RingGeometry(2.05 * 1.42, R, B.lite ? 18 : 36)).rotateX(-Math.PI / 2),
    deck,
    0,
    top - 0.02,
    0,
    null,
    flat,
  );
  B.put(
    K.plain,
    raw(new THREE.TorusGeometry(R, 0.17, 7, B.lite ? 18 : 36)).rotateX(Math.PI / 2),
    c,
    0,
    top - 0.05,
    0,
    null,
    soft,
  );
  B.put(
    K.plain,
    raw(new THREE.TorusGeometry(R, 0.06, 6, B.lite ? 18 : 36)).rotateX(Math.PI / 2),
    c,
    0,
    top + 1.05,
    0,
    null,
    soft,
  );
  const n = B.lite ? 10 : 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      [s, k] = [Math.sin(a), Math.cos(a)];
    B.put(K.plain, P.cyl(0.045, 0.05, 1.05, 6), c, s * R, top + 0.52, k * R, null, flat);
    if (i % 2 === 0) stick(B, K.plain, c, s * R, top - 0.1, k * R, s * (R + 0.4), top - 1.3, k * (R + 0.4), 0.2, 8);
    if (!B.lite && i % 2) B.put(K.plain, tuft(0.6, 0.45, 0.6), leaves(B, i), s * (R - 0.05), top, k * (R - 0.05), null, leafy);
  }
  edges(G, L, ([x0, z0, x1, z1]) => banister(B, [x0, top, z0], [x1, top, z1], { k: K.plain, c, gap: 0.8, thick: 0.08, post: (put, u, py, h) => put(K.plain, P.cyl(0.035, 0.035, h, 6), c, u, py + h / 2, 0, null, flat) })); // prettier-ignore
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stick(B, K.plain, c, sx * 1.52 * G.T, top, sz * 1.52 * G.T, sx * 1.4 * G.T, top + 2.6, sz * 1.4 * G.T, 0.15, 8); // prettier-ignore
  B.skin.dome(B, { x: 0, z: 0, y: top + 2.5, r: 2.7, h: own ? 1.7 : 2, cut: 0, bubble: 1, i: 1 });
  B.skin.finial(B, 0, top + 4.2, 0, 1.4);
  B.light(0, top + 2.3, 0);
  crown(B, 0, top + 4.0, 0.3, 1.6, 3);
  void shade;
  return top + 6;
}
export { outside, shaft, within };
