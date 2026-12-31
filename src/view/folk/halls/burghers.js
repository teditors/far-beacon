/* The burghers' town hall (commission 17): the market floor with the town's own scale, the great hall under its painted ceiling, the gallery, the attic where the
   dragon lives between feasts, and inside the tower a stair that winds round the weights of the clock, past the works, to the bell. The plan is content/halls.js. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { IRON } from '../../houseparts.js';
import { R } from '../../ctx.js';
import { loft, sculpt, tube } from '../../shape.js';
import { banner, clock, steps } from '../burghers.js';
import { crown, perch } from '../cats.js';
import { mix, tone } from '../colour.js';
import { gable } from '../gable.js';
import { stick } from '../stick.js';
import { SILL, banister, broad, cutOut, edges, outline, paneOf, prism, slabBox, slabOf, slabs, soft, stairSide, stairs, wallOf } from './kit.js'; // prettier-ignore

const TAU = Math.PI * 2;
const flat = { edge: 0, ink: 0 };
const EAVES = 10.12; // over the ground floor, inside
const RISE = 8.3; // from there to the ridge
const TOWER = 7.5; // the middle of the tower, both ways, in tiles
const DIAL = 21.0;
/* The windows, for the outside and the inside alike: side, at (tiles along the plan), y, w, h */
const WINDOWS = (() => {
  const out = [];
  for (const side of ['e', 'w'])
    for (const at of [2.7, 4.5, 8.1, 9.9, 13.5, 15.3]) {
      if (side === 'e' || at < 5 || at > 14) out.push({ side, at, y: 1.05, w: 1.1, h: 1.45 });
      out.push({ side, at, y: 4.75, w: 1.15, h: 1.7 });
      out.push({ side, at, y: 7.75, w: 1.15, h: 1.6 });
    }
  for (const at of [2.5, 4.17, 10.83, 12.5]) out.push({ side: 's', at, y: 1.05, w: 1.1, h: 1.45 });
  for (const at of [2.5, 5, 7.5, 10, 12.5]) for (const [y, h] of [[4.75, 1.7], [7.75, 1.6]]) out.push({ side: 's', at, y, w: 1.15, h }); // prettier-ignore
  for (const at of [2, 13]) for (const [y, h] of [[1.05, 1.45], [4.75, 1.7], [7.75, 1.6]]) out.push({ side: 'n', at, y, w: 1.15, h }); // prettier-ignore
  return out;
})();
// what one looks out by under the roof: in front the door the sacks come up to, and windows; u from the middle
const LOFT = {
  s: [{ u: 0, y: 10.45, w: 1.5, h: 2.1, as: 'flat' }, { u: -4, y: 11.4, w: 0.95, h: 1.35, as: 'flat' }, { u: 4, y: 11.4, w: 0.95, h: 1.35, as: 'flat' }, { u: 0, y: 14.3, w: 0.9, h: 1.3, as: 'flat' }], // prettier-ignore
  n: [{ u: -2.6, y: 11.3, w: 1, h: 1.4, as: 'flat' }, { u: 2.6, y: 11.3, w: 1, h: 1.4, as: 'flat' }, { u: 0, y: 14.3, w: 0.9, h: 1.3, as: 'flat' }], // prettier-ignore
};
const PEEP = [-2.45, 2.45].map((u) => ({ u, y: 19.75, w: 0.7, h: 1.15, as: 'flat' })); // beside each face of the clock
const oak = (B) => mix(B.L.wood, B.C.frame, 0.45);
const woody = (B) => B.C.frame;

/* ---------- inside ---------- */
function within(B, G) {
  const { K, L, C } = B,
    { X, Z } = G,
    [market, hall, gallery, attic] = ['market', 'hall', 'gallery', 'attic'].map((id) => G.at(id)),
    plaster = mix(C.wall, '#fff6e2', 0.55),
    w0 = X(0.86),
    e0 = X(14.14),
    n0 = Z(0.86),
    s0 = Z(17.14), // prettier-ignore
    beams = [];
  const dress = (cur) => (K.wall.cur = cur);
  // ---- floors
  slabs(G, market, (x0, y0, x1, y1, top, t) => top < 1 && slabBox(B, G, K.pave, mix(L.stone, '#e8dcc4', 0.45), {})(x0, y0, x1, y1, top, t), { t: 0.12 }); // prettier-ignore
  const boards = mix(L.wood, '#c89a62', 0.5),
    floor = (q, k, c) => (slabs(G, q, slabBox(B, G, k, c, { along: true, uv: 1.4 }), { t: 0.14 }), slabs(G, q, (x0, y0, x1, y1, y) => slabBox(B, G, K.wood, tone(woody(B), 0.95), {})(x0, y0, x1, y1, y - 0.14, 0.16), { t: 0.14 })); // prettier-ignore
  floor(hall, K.wood, boards);
  floor(gallery, K.wood, tone(boards, 0.95));
  floor(attic, K.wood, mix(L.wood, '#b08a5c', 0.4));
  // (the landing at the head of the great stair)
  slabOf(B, K.wood, boards, [X(0.8), 3.7, Z(6)], [X(3), 3.4, Z(7)], {});
  // ---- walls, floor by floor, with the same windows as outside
  const sides = { e: [[e0, n0], [e0, s0], (at) => Z(at) - n0], w: [[w0, s0], [w0, n0], (at) => s0 - Z(at)], s: [[e0, s0], [w0, s0], (at) => e0 - X(at)], n: [[w0, n0], [e0, n0], (at) => X(at) - w0] }; // prettier-ignore
  for (const side in sides) {
    const [a, b, u] = sides[side];
    for (const [y0, y1, cur, c] of [
      [0, 3.4, L.solid + ':0', mix(L.stone, plaster, 0.45)],
      [3.4, EAVES, 'plaster:1', plaster],
    ]) {
      // prettier-ignore
      dress(cur);
      const wins = WINDOWS.filter((q) => q.side === side && q.y > y0 && q.y < y1),
        doors = side === 's' && !y0 ? [{ u: u(7.5), y: 0, w: 1.25, h: 2.4, as: 'round' }] : [],
        put = wallOf(B, K.wall, c, a, b, y0, y1, wins.map((q) => ({ u: u(q.at), y: q.y, w: q.w, h: q.h, as: 'flat' })).concat(doors), { t: 0.75 }); // prettier-ignore
      wins.forEach((q, i) => casement(B, G, put, Object.assign({}, q, { u: u(q.at) }), i, y0 ? (q.y > 7 ? 6.9 : 3.7) : 0, beams));
      if (!y0) continue;
      // panels up to the sill, with a rail over them, and a post between every two windows
      const gap = side === 'w' ? [s0 - Z(12), s0 - Z(6)] : null;
      for (const [p, q] of gap ? [[0, gap[0]], [gap[1], put.len]] : [[0, put.len]]) panels(B, put, p, q, 3.7, 0.95); // prettier-ignore
      put(K.wood, P.box(put.len, 0.2, 0.14), woody(B), put.len / 2, 6.82, 0.05, null, soft);
      shields(B, put, side, 7.3, u);
    }
  }
  shop(B, G);
  chamberOf(B, G, hall, gallery, plaster);
  ceiling(B, G);
  // four stone pillars below, four oaks above, and the tower on them
  for (const x of [4.5, 10.5])
    for (const z of [4.5, 10.5]) {
      B.put(K.stone, loft([{ y: 3.0, r: 0.72, n: 5 }, { y: 2.7, r: 0.5, n: 5 }, { y: 0.55, r: 0.5, n: 5 }, { y: 0.4, r: 0.66, n: 5 }, { y: 0, r: 0.7, n: 5 }], { seg: 8, exact: true }), mix(L.stone, plaster, 0.3), X(x), 0, Z(z), null, { uv: 1.6, edge: 0.4 }); // prettier-ignore
      oaken(B, X(x), 3.7, Z(z), EAVES - 3.7, (x > 7 ? 2 : 0) + (z > 7 ? 1 : 0));
    }
  // rails: at the well of the great stair, along the gallery, and up the stairs
  const post = (put, x, y, h, end) => put(K.wood, end ? P.box(0.17, h + 0.16, 0.17) : loft([{ y: h, r: 0.04 }, { y: h * 0.62, r: 0.035 }, { y: h * 0.38, r: 0.075 }, { y: h * 0.12, r: 0.03 }, { y: 0, r: 0.06 }], { seg: 6 }), end ? woody(B) : C.shutter, x, end ? y + h / 2 : y, 0, null, end ? soft : flat), // prettier-ignore
    o = { k: K.wood, c: woody(B), post, foot: true };
  for (const q of [hall, gallery, attic]) edges(G, q, ([x0, z0, x1, z1]) => banister(B, [x0, q.y, z0], [x1, q.y, z1], o));
  // the great stair itself, of oak, as wide as two
  const xm = X(2) - 0.03;
  broad(B, { k: K.wood, c: mix(L.wood, '#c08a50', 0.4), x: X(1.93), w: 2.14 * G.T, y0: 0, z0: Z(14), y1: 3.7, z1: Z(7), rise: 0.185, o: { uv: 1.6 } }); // prettier-ignore
  banister(B, [xm + G.T, 0.1, Z(13.9)], [xm + G.T, 3.7, Z(7.1)], o);
  slabOf(B, K.wood, oak(B), [X(0.8), 3.4, Z(6)], [X(3), 0, Z(6) + 0.1], {});
  slabOf(B, K.wood, oak(B), [X(3) - 0.1, 3.4, Z(6)], [X(3), 0, Z(7)], {});
  // the stairs to the gallery and the attic: treads let into two boards
  for (const q of [hall, gallery]) {
    stairs(G, q, (pts, y) => B.put(K.wood, prism(pts, y - 0.12, y), mix(L.wood, '#c08a50', 0.4), 0, 0, 0, null, soft));
    for (const s of [-1, 1])
      stairSide(G, q, s, (a, b) => {
        stick(B, K.wood, woody(B), a[0], a[1] - 0.16, a[2], b[0], b[1] - 0.16, b[2], 0.24);
        if ((q === hall) === s > 0) banister(B, a, b, Object.assign({}, o, { foot: false }));
      });
  }
  // a wall of cupboards behind the way up to the attic
  slabOf(B, K.wood, oak(B), [X(0.9), 6.9, Z(12)], [X(1.98), EAVES, Z(17)], { uv: 1.6 });
  picture(B, B.face(X(7.5), n0 + 0.04, 0), 0, 7.4, 8.8, 3.1);
  town(B, G, X(4.4), 3.7, Z(8.6));
  attics(B, G, attic, o);
  return { beams };
}
// boards in frames along a wall from u0 to u1, foot at y
function panels(B, put, u0, u1, y, h) {
  if (u1 - u0 < 0.4) return;
  const { K } = B,
    n = Math.max(1, Math.round((u1 - u0) / (B.lite ? 2.4 : 1.05)));
  put(K.wood, P.box(u1 - u0, h, 0.06), oak(B), (u0 + u1) / 2, y + h / 2, 0.03, null, { edge: 0, uv: 1.6 });
  put(K.wood, P.box(u1 - u0, 0.09, 0.13), woody(B), (u0 + u1) / 2, y + h, 0.06, null, soft);
  put(K.wood, P.box(u1 - u0, 0.16, 0.1), woody(B), (u0 + u1) / 2, y + 0.08, 0.05, null, flat);
  for (let i = 0; i < n; i++) put(K.wood, P.box(((u1 - u0) / n) * 0.68, h * 0.55, 0.04), mix(oak(B), '#e0b070', 0.3), u0 + ((i + 0.5) * (u1 - u0)) / n, y + h * 0.54, 0.07, null, soft); // prettier-ignore
}
/* A window from within: leads and small panes, the arms of a guild in some, a seat of light on the floor */
function casement(B, G, put, q, i, floor, beams) {
  const { K, C } = B,
    c = q.y > 4 && i % 3 === 1 ? [C.cloth[i % C.cloth.length], '#ffe9b0'] : ['#ffeec0', '#dff0ea'],
    pts = outline({ u: q.u, y: q.y, w: q.w, h: q.h, as: 'flat' });
  put(K.stain, paneOf(pts, 0), c[1], 0, 0, -0.5, null, flat);
  if (c[0] !== '#ffeec0') {
    const s = q.w * 0.3;
    put(K.stain, paneOf([[q.u, q.y + q.h * 0.28], [q.u + s, q.y + q.h * 0.5], [q.u + s, q.y + q.h * 0.78], [q.u - s, q.y + q.h * 0.78], [q.u - s, q.y + q.h * 0.5]]), c[0], 0, 0, -0.47, null, flat); // prettier-ignore
  }
  put(K.wood, P.box(0.07, q.h, 0.1), woody(B), q.u, q.y + q.h / 2, -0.45, null, flat);
  put(K.wood, P.box(q.w, 0.07, 0.1), woody(B), q.u, q.y + q.h * 0.62, -0.45, null, flat);
  put(K.wood, P.box(q.w + 0.2, 0.08, 0.9), woody(B), q.u, q.y, -0.3, null, soft);
  beams.push({ pts: pts.map(([u, y]) => put.world(u, y, -0.3)), c: [mix(c[0], '#ffe2a0', 0.4), c[1]], out: put.out, half: [G.X(14), G.Z(17)], floor }); // prettier-ignore
}
/* The arms of the guilds along the walls, between the two rows of windows, everybody's as big as everybody's */
function shields(B, put, side, y, u) {
  const { K, C } = B,
    n = B.lite ? 5 : 11,
    marks = 5;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * put.len) / n,
      a = C.cloth[i % C.cloth.length],
      b = i % 2 ? '#fff4d8' : C.metal,
      s = 0.3;
    if (side === 'n' && Math.abs(x - put.len / 2) < 5) continue;
    put(K.plain, paneOf([[0, -s * 1.25], [s * 0.85, -s * 0.4], [s, s], [-s, s], [-s * 0.85, -s * 0.4]]), a, x, y, 0.06, null, flat); // prettier-ignore
    const m = i % marks;
    if (m === 0) put(K.plain, P.box(s * 0.42, s * 1.9, 0.02), b, x, y, 0.07, null, flat);
    else if (m === 1) put(K.plain, raw(new THREE.CircleGeometry(s * 0.5, 14)), b, x, y + 0.05, 0.075, null, flat);
    else if (m === 2) put(K.plain, P.box(s * 1.9, s * 0.45, 0.02), b, x, y + 0.08, 0.07, null, flat);
    else if (m === 3) put(K.plain, P.box(s * 0.8, s * 0.8, 0.02), b, x, y + 0.03, 0.07, { rz: Math.PI / 4 }, flat);
    else for (const e of [-1, 1]) put(K.plain, P.box(s * 1.7, s * 0.24, 0.02), b, x, y + 0.03, 0.07 + e * 0.004, { rz: e * 0.8 }, flat); // prettier-ignore
  }
}
// an oak: its foot of stone, a trunk turned like a rope and painted, and four arms under the ceiling
function oaken(B, x, y, z, h, i) {
  const { K, C } = B,
    c = [C.shutter, C.door, C.cloth[0], C.cloth[1 % C.cloth.length]][i];
  B.put(K.stone, P.box(0.95, 0.4, 0.95), B.L.stone, x, y + 0.2, z, null, { uv: 1.5, edge: 0 });
  B.put(K.wood, P.box(0.62, h - 0.4, 0.62), woody(B), x, y + 0.4 + (h - 0.4) / 2, z, null, { uv: 1.6 });
  for (const q of [0.62, 1.9, 4.2]) B.put(K.plain, P.box(0.72, 0.14, 0.72), C.metal, x, y + q, z, null, flat);
  if (!B.lite)
    for (let j = 0; j < 4; j++) {
      const put = B.face(x + Math.sin((j * Math.PI) / 2) * 0.32, z + Math.cos((j * Math.PI) / 2) * 0.32, (j * Math.PI) / 2);
      for (let q = 0; q < 5; q++) put(K.plain, paneOf([[-0.2, 0], [0.2, 0.34], [0.2, 0.52], [-0.2, 0.18]]), q % 2 ? c : mix(c, '#fff4d8', 0.6), 0, y + 0.72 + q * 0.22, 0.012, null, flat); // prettier-ignore
      for (let q = 0; q < 6; q++) put(K.plain, paneOf([[-0.2, 0.34], [0.2, 0], [0.2, 0.18], [-0.2, 0.52]]), q % 2 ? c : mix(c, '#fff4d8', 0.6), 0, y + 2.1 + q * 0.32, 0.012, null, flat); // prettier-ignore
    }
  for (let j = 0; j < 4; j++) {
    const a = (j * Math.PI) / 2,
      [sx, cz] = [Math.sin(a), Math.cos(a)];
    const put = B.face(x, z, a + Math.PI / 2);
    // (a curved arm)
    put(K.wood, tube([[-0.25, y + h - 2.2, 0, 0.13], [-0.55, y + h - 1.2, 0, 0.15], [-1.7, y + h - 0.25, 0, 0.14]], { seg: 6, smooth: 2 }), oak(B), 0, 0, 0, null, soft); // prettier-ignore
    if (sx > 0.9 || cz > 0.9) continue;
  }
}
/* The ceiling: great beams, small ones across them, and in every square between a painting, no two alike */
function ceiling(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    y = EAVES - 0.27;
  // over the market: beams from wall to wall on the pillars
  for (const z of [4.5, 10.5]) slabOf(B, K.wood, woody(B), [X(0.8), 3.4, Z(z) - 0.24], [X(14.2), 3.0, Z(z) + 0.24], { uv: 1.6 });
  for (let i = 0; i < 8; i++) if (i > 1) slabOf(B, K.wood, oak(B), [X(0.9 + i * 1.8) - 0.1, 3.42, Z(0.8)], [X(0.9 + i * 1.8) + 0.1, 3.2, Z(17.2)], { uv: 1.6 }); // prettier-ignore
  // over the hall
  const xs = [0.8, 2.65, 4.5, 6.5, 8.5, 10.5, 12.35, 14.2],
    zs = [0.8, 2.65, 4.5, 6.5, 8.5, 10.5, 12],
    blue = mix(C.shutter, '#1c3a6a', 0.35),
    gold = mix(C.metal, '#f0c050', 0.6);
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < zs.length - 1; j++) {
      const [x0, x1, z0, z1] = [X(xs[i]), X(xs[i + 1]), Z(zs[j]), Z(zs[j + 1])],
        x = (x0 + x1) / 2,
        z = (z0 + z1) / 2,
        s = Math.min(x1 - x0, z1 - z0) * 0.36,
        c = [blue, C.door, mix(C.cloth[(i + j) % C.cloth.length], '#40302a', 0.15)][(i + 2 * j) % 3],
        flatOn = (g, col, dy, ry) => B.put(K.vault, raw(g).rotateX(Math.PI / 2), col, x, y - dy, z, ry ? { ry } : null, flat);
      flatOn(new THREE.PlaneGeometry(x1 - x0, z1 - z0), c, 0);
      if (B.lite) continue;
      flatOn(new THREE.RingGeometry(s, s * 1.16, 20), gold, 0.02);
      const m = (i * 5 + j * 3) % 6,
        pale = mix(gold, '#fff6de', 0.6);
      if (m === 0) for (let q = 0; q < 8; q++) flatOn(new THREE.CircleGeometry(s * 0.42, 6, 0, Math.PI / 3).translate(s * 0.25, 0, 0), q % 2 ? pale : gold, 0.02 + q * 0.001, (q * TAU) / 8); // prettier-ignore
      else if (m === 1) flatOn(new THREE.CircleGeometry(s * 0.62, 4), pale, 0.02), flatOn(new THREE.CircleGeometry(s * 0.38, 4), c, 0.03, Math.PI / 4); // prettier-ignore
      else if (m === 2) flatOn(new THREE.CircleGeometry(s * 0.55, 20), pale, 0.02), flatOn(new THREE.CircleGeometry(s * 0.5, 20).translate(s * 0.22, 0, 0), c, 0.03); // prettier-ignore
      else if (m === 3) for (let q = 0; q < 3; q++) flatOn(new THREE.CircleGeometry(s * 0.7, 3), q % 2 ? c : pale, 0.02 + q * 0.004, q * 1.05); // prettier-ignore
      else if (m === 4) for (let q = 0; q < 6; q++) flatOn(new THREE.CircleGeometry(s * 0.24, 10).translate(s * 0.5, 0, 0), q % 2 ? gold : pale, 0.02, (q * TAU) / 6); // prettier-ignore
      else for (let q = 0; q < 4; q++) flatOn(new THREE.PlaneGeometry(s * 1.6, s * 0.2), q % 2 ? gold : pale, 0.02 + q * 0.002, (q * TAU) / 8); // prettier-ignore
    }
  for (const x of xs.slice(1, -1))
    slabOf(B, K.wood, woody(B), [X(x) - 0.13, y, Z(0.8)], [X(x) + 0.13, y - 0.36, Z(12)], { uv: 1.6 });
  for (const z of zs.slice(1))
    slabOf(B, K.wood, woody(B), [X(0.8), y, Z(z) - 0.13], [X(14.2), y - 0.36, Z(z) + 0.13], { uv: 1.6 });
  // a wheel of candles over the floor, and another
  for (const z of [4.5, 8.5]) candles(B, X(7.5), Z(z), 7.4, y);
  for (const [x, z] of [[4.4, 14], [10.4, 7.4], [7.5, 14]]) lantern(B, X(x), 2.62, Z(z), 3.2); // prettier-ignore
  for (const [x, z] of [[4, 14.4], [11.8, 14.6]]) lantern(B, X(x), 5.9, Z(z), 6.6); // prettier-ignore
  lantern(B, X(9.4), 9.0, Z(13.4), y);
}
function candles(B, x, z, y, top) {
  const { K, C } = B,
    n = B.lite ? 6 : 12,
    r = 1.15;
  B.put(K.wood, raw(new THREE.TorusGeometry(r, 0.075, 6, 26)).rotateX(Math.PI / 2), woody(B), x, y, z, null, soft);
  B.put(
    K.plain,
    sculpt(8, 6, (a, b, c) => [a * 0.16, b * 0.24, c * 0.16]),
    C.metal,
    x,
    y - 0.05,
    z,
    null,
    soft,
  );
  stick(B, K.plain, IRON, x, y, z, x, top, z, 0.035);
  for (let i = 0; i < 4; i++)
    stick(B, K.wood, woody(B), x, y, z, x + Math.sin(i * 1.571) * r, y, z + Math.cos(i * 1.571) * r, 0.07);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    B.put(K.plain, P.cyl(0.035, 0.035, 0.2, 6), '#fff6e0', x + Math.sin(a) * r, y + 0.17, z + Math.cos(a) * r, null, flat);
    B.put(K.glow, P.cone(0.035, 0.13, 5), C.light, x + Math.sin(a) * r, y + 0.34, z + Math.cos(a) * r, null, flat);
  }
  B.light(x, y + 0.3, z);
}
function lantern(B, x, y, z, top) {
  const { K, C } = B;
  stick(B, K.plain, IRON, x, y + 0.2, z, x, top, z, 0.03);
  B.put(K.glow, P.box(0.24, 0.32, 0.24), C.light, x, y, z, null, flat);
  B.put(K.plain, P.cone(0.26, 0.2, 4), IRON, x, y + 0.26, z, { ry: Math.PI / 4 }, flat);
  B.put(K.plain, P.box(0.3, 0.05, 0.3), IRON, x, y - 0.18, z, null, flat);
  B.light(x, y, z);
}
/* The market floor: the scale, the measures on the wall that everyone is held to, hams, strings of onions, cloth */
function shop(B, G) {
  const { K, C, L } = B,
    { X, Z } = G,
    x = X(7.5),
    z = Z(7.5);
  // a scale on a frame of oak: a beam as long as a cart, a pan to either side, sacks in the one and weights in the other
  for (const s of [-1, 1]) stick(B, K.wood, woody(B), x, 0, z + s * 0.5, x, 2.75, z, 0.2);
  B.put(K.stone, P.box(0.9, 0.16, 1.4), L.stone, x, 0.08, z, null, soft);
  stick(B, K.plain, tone(IRON, 1.6), x - 1.75, 2.42, z, x + 1.75, 2.6, z, 0.14);
  B.put(K.plain, raw(P.cyl(0.24, 0.24, 0.3, 14)).rotateX(Math.PI / 2), C.metal, x, 2.52, z, null, soft);
  for (const s of [-1, 1]) {
    const px = x + s * 1.7,
      py = s < 0 ? 0.42 : 0.62,
      top = s < 0 ? 2.42 : 2.6;
    for (let i = 0; i < 4; i++) stick(B, K.plain, IRON, px, top, z, px + (i % 2 ? 0.46 : -0.46), py + 0.05, z + (i < 2 ? 0.46 : -0.46), 0.025); // prettier-ignore
    B.put(K.wood, P.box(1.1, 0.08, 1.1), mix(L.wood, '#c89a62', 0.5), px, py, z, null, soft);
    if (s < 0) for (const [a, b, c, r] of [[-0.24, 0.3, -0.2, 0.36], [0.26, 0.28, 0.12, 0.34], [0, 0.74, 0, 0.32]]) B.put(K.cloth, sculpt(9, 7, (p, q, t) => [p * r, Math.max(-0.8, q) * r * 0.95 + 0.14 * Math.max(0, q - 0.75) * 4 * r, t * r * 0.9]), '#d8c49a', px + a, py + b, z + c, null, soft); // prettier-ignore
    else for (const [a, c, r] of [[-0.25, -0.2, 0.2], [0.2, -0.18, 0.16], [0.02, 0.22, 0.12], [0.34, 0.2, 0.08]]) (B.put(K.plain, P.cyl(r * 0.8, r, r * 1.5, 12), C.metal, px + a, py + 0.04 + r * 0.75, z + c, null, soft), B.put(K.plain, P.cyl(r * 0.3, r * 0.3, r * 0.4, 8), C.metal, px + a, py + 0.04 + r * 1.7, z + c, null, flat)); // prettier-ignore
  }
  // what a loaf is, a brick, a tile, an ell: iron shapes let into the wall beside the door
  const put = B.face(X(9.2), Z(17.14) - 0.03, Math.PI);
  for (const [u, y, w, h] of [
    [0, 2.3, 1.2, 0.05],
    [-0.3, 1.9, 0.5, 0.3],
    [0.38, 1.9, 0.42, 0.22],
  ]) {
    // prettier-ignore
    put(K.plain, P.box(w, h, 0.05), IRON, u, y, 0, null, flat);
    if (h > 0.1) put(K.plain, P.box(w - 0.1, h - 0.1, 0.06), mix(L.stone, C.wall, 0.4), u, y, 0, null, flat);
  }
  if (B.lite) return;
  // hams and strings of onions from the beams, bolts of cloth on a rack
  for (let i = 0; i < 6; i++) {
    const px = X(11.2 + (i % 3) * 0.75),
      pz = Z(4.5) + (i < 3 ? 0.35 : -0.35);
    stick(B, K.plain, '#c8b088', px, 3.1, pz, px, 2.75, pz, 0.02);
    if (i % 2) B.put(K.plain, loft([{ y: 0.3, r: 0.04 }, { y: 0.15, r: 0.09 }, { y: -0.12, r: 0.17 }, { y: -0.28, r: 0.09 }], { seg: 8, bottom: true }), '#b0603e', px, 2.5, pz, null, soft); // prettier-ignore
    else for (let q = 0; q < 4; q++) B.put(K.plain, P.blob(0.075), q % 2 ? '#e8c890' : '#d8a050', px + (q % 2 ? 0.05 : -0.05), 2.72 - q * 0.12, pz, null, flat); // prettier-ignore
  }
  for (let i = 0; i < 6; i++) B.put(K.cloth, raw(P.cyl(0.13, 0.13, 1.1, 9)).rotateX(Math.PI / 2), C.cloth[i % C.cloth.length], X(13.35), 1.0 + (i % 3) * 0.3, Z(8.2 + (i < 3 ? 0 : 1)), null, soft); // prettier-ignore
}
// the room the mayor lives in, off the hall and under the gallery
function chamberOf(B, G, hall, gallery, plaster) {
  const { K } = B,
    { X, Z } = G,
    y = hall.y,
    top = gallery.y - 0.2,
    door = (u) => ({ u, y, w: 1.05, h: 2.2, as: 'flat' });
  K.wall.cur = 'plaster:1';
  const f = wallOf(B, K.wall, plaster, [X(14.2), Z(12.12)], [X(9.12), Z(12.12)], y, top, [], {}), // (within, looking south)
    a = wallOf(B, K.wall, plaster, [X(9.12), Z(17.2)], [X(9.12), Z(12.12)], y, top, [door(Z(17.2) - Z(14.5))], { t: 0.12 }),
    b = wallOf(B, K.wall, plaster, [X(9), Z(12)], [X(9), Z(17.2)], y, top, [door(Z(14.5) - Z(12))], { t: 0.12 });
  // (wallOf's face looks to +z as it goes to +x: turned about, these look out of the room)
  void f, void a, void b;
  const n = B.face(X(9), Z(12) - 0.01, Math.PI);
  slabOf(B, K.wall, plaster, [X(9), y, Z(12)], [X(14.2), top, Z(12.12)], {});
  panels(B, n, -5.2 * G.T, 0, y, 1.0);
  for (const z of [12.05, 16.9]) slabOf(B, K.wood, woody(B), [X(9) - 0.08, y, Z(z)], [X(9.12) + 0.04, top, Z(z) + 0.2], {});
  // two posts under the front of the gallery, and its great beam, carved
  for (const x of [5.4, 8.9]) stick(B, K.wood, woody(B), X(x), y, Z(12) + 0.1, X(x), top, Z(12) + 0.1, 0.26);
  slabOf(B, K.wood, woody(B), [X(0.8), top + 0.02, Z(12) - 0.06], [X(14.2), top - 0.34, Z(12) + 0.24], { uv: 1.6 });
  if (B.lite) return;
  const put = B.face(X(7.5), Z(12) - 0.08, Math.PI);
  for (let i = 0; i < 17; i++) put(K.plain, P.box(0.34, 0.2, 0.03), i % 2 ? B.C.metal : B.C.door, (i - 8) * 1.0, top - 0.16, 0, { rz: i % 2 ? Math.PI / 4 : 0 }, flat); // prettier-ignore
}
/* The town as it sees itself: a painting of a row of gables, every one of them straight, under a sky with nothing wrong in it */
function picture(B, put, x, y, w, h) {
  const { K, C } = B,
    at = (g, c, u, v, z) => put(K.plain, g, c, x + u, y + v, z, null, flat);
  put(K.wood, P.box(w + 0.4, h + 0.4, 0.1), C.metal, x, y, 0, null, soft);
  at(P.box(w, h, 0.04), '#9cc8dc', 0, 0, 0.05);
  at(P.box(w, h * 0.3, 0.04), '#cfe4dc', 0, -h * 0.05, 0.054);
  at(P.box(w, h * 0.22, 0.04), '#7a9a5a', 0, -h * 0.39, 0.058);
  at(raw(new THREE.CircleGeometry(h * 0.12, 18)), '#fff0b8', -w * 0.36, h * 0.3, 0.08);
  const n = B.lite ? 7 : 13;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * w * 0.94,
      hw = (w * 0.94) / n / 2 - 0.02,
      mid = Math.abs(i - (n - 1) / 2) < 0.6,
      bh = h * (mid ? 0.42 : 0.24 + 0.06 * ((i * 7) % 3)),
      c = mid ? C.wall : [C.cloth[i % C.cloth.length], mix(C.wall, '#ffffff', 0.4), mix(C.cloth[(i + 1) % C.cloth.length], '#fff0d0', 0.5)][i % 3]; // prettier-ignore
    at(P.box(hw * 2, bh, 0.02), c, u, -h * 0.34 + bh / 2, 0.075);
    for (let q = 0; q < 3; q++)
      at(P.box(hw * 2 * (1 - q * 0.3), h * 0.055, 0.02), c, u, -h * 0.34 + bh + (q + 0.5) * h * 0.055, 0.075);
    if (mid) at(P.box(hw * 0.7, h * 0.3, 0.02), C.wall, u, h * 0.18, 0.074), at(paneOf([[-hw * 0.5, 0], [hw * 0.5, 0], [0, h * 0.16]]), C.roof, u, h * 0.33, 0.088); // prettier-ignore
    for (let q = 0; q < 4; q++) at(P.box(hw * 0.4, h * 0.04, 0.02), '#3a4250', u + (q % 2 ? 0.45 : -0.45) * hw, -h * 0.34 + bh * (0.35 + 0.4 * (q >> 1)), 0.088); // prettier-ignore
  }
}
/* A table with the town on it, house by house, each where it is: the town one is in */
function town(B, G, x, y, z) {
  const { K, C, L } = B,
    list = G.S ? R.buildingsOf(G.S, G.town) : [],
    s = 0.062;
  B.put(K.wood, P.box(2.3, 0.1, 2.3), woody(B), x, y + 0.86, z, null, soft);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stick(B, K.wood, woody(B), x + a, y, z + b, x + a, y + 0.85, z + b, 0.14); // prettier-ignore
  B.put(K.plain, P.box(2.16, 0.03, 2.16), '#8aa266', x, y + 0.92, z, null, flat);
  for (const b of list) {
    const w = (b.x1 - b.x0 + 1) * s * 0.92,
      d = (b.y1 - b.y0 + 1) * s * 0.92,
      px = x + ((b.x0 + b.x1 + 1) / 2 - 18) * s,
      pz = z + ((b.y0 + b.y1 + 1) / 2 - 18) * s,
      h = b.great ? 0.2 : 0.09 + 0.03 * ((b.x0 * 7 + b.y0 * 3) % 3);
    if (Math.abs(px - x) > 1.05 || Math.abs(pz - z) > 1.05) continue;
    B.put(K.plain, P.box(w, h, d), b.great ? C.wall : [C.wall, mix(C.wall, '#ffffff', 0.4), C.cloth[(b.x0 + b.y0) % C.cloth.length]][(b.x0 * 3 + b.y0) % 3], px, y + 0.935 + h / 2, pz, null, flat); // prettier-ignore
    B.put(K.plain, P.prism(w * 1.04, Math.min(0.13, w * 0.6), d * 1.02), b.great ? C.roof : mix(C.roof, L.stone, 0.2), px, y + 0.935 + h, pz, null, flat); // prettier-ignore
    if (b.great) B.put(K.plain, P.box(0.08, 0.34, 0.08), C.wall, px, y + 1.12, pz, null, flat), B.put(K.plain, P.cone(0.07, 0.18, 4), C.roof, px, y + 1.38, pz, { ry: Math.PI / 4 }, flat); // prettier-ignore
  }
}
/* The attic: rafters, the boards of the roof, the foot of the tower, and what is only wanted once a year */
function attics(B, G, L, rail) {
  const { K, C } = B,
    { X, Z } = G,
    half = 9.55,
    dark = mix(B.L.wood, '#8a6a48', 0.4),
    z0 = Z(0.72),
    z1 = Z(17.28),
    y0 = EAVES - 0.1,
    k = RISE / 9.97,
    under = (x) => y0 + (9.97 - Math.abs(x)) * k - 0.34,
    n = B.lite ? 5 : 11;
  for (const s of [-1, 1]) {
    // the boards one sees from below
    const g = new THREE.BufferGeometry(),
      p = [[s * half, under(half), z0], [s * half, under(half), z1], [0, under(0), z1], [0, under(0), z0]]; // prettier-ignore
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.flat(), 3));
    g.setIndex(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
    g.computeVertexNormals();
    B.put(K.vault, raw(g), mix(dark, '#d0a070', 0.25), 0, 0, 0, null, flat);
    for (let i = 0; i <= n; i++) {
      const z = z0 + 0.15 + ((z1 - z0 - 0.3) * i) / n;
      stick(B, K.wood, dark, s * half, under(half) - 0.1, z, 0, under(0) - 0.1, z, 0.19);
      // (a tie across, over one's head, but not through the tower)
      if (s > 0 && Math.abs(z - Z(TOWER)) > 4.1) stick(B, K.wood, dark, -4.6, under(4.6) - 0.2, z, 4.6, under(4.6) - 0.2, z, 0.2);
    }
    stick(B, K.wood, tone(dark, 0.9), s * 4.6, under(4.6) - 0.25, z0, s * 4.6, under(4.6) - 0.25, z1, 0.26);
    // where the roof comes down to the floor, a low wall of boards
    slabOf(B, K.wood, dark, [X(s < 0 ? 1.95 : 13.05), L.y, z0], [X(s < 0 ? 1.9 : 13.1), L.y + 1.95, z1], { uv: 1.8 });
  }
  // the two gables, from within
  for (const [z, s, holes] of [
    [z1, 1, LOFT.s],
    [z0, -1, LOFT.n],
  ]) {
    // prettier-ignore
    K.wall.cur = 'plaster:1';
    const put = B.face(0, z, s > 0 ? Math.PI : 0);
    put(K.wall, cutOut([[-half, y0], [half, y0], [half, under(half)], [0, under(0) + 0.2], [-half, under(half)]], holes, 0.5), mix(C.wall, '#d8c8a8', 0.45), 0, 0, 0, null, { uv: 3, edge: 0 }); // prettier-ignore
    for (const q of holes) for (const e of [-1, 1]) put(K.wood, P.box(0.12, q.h + 0.2, 0.14), dark, q.u + e * (q.w / 2 + 0.05), q.y + q.h / 2, 0.02, null, flat); // prettier-ignore
  }
  // a bar across the door in the air
  stick(B, K.wood, woody(B), -0.9, L.y + 1.0, z1 - 0.06, 0.9, L.y + 1.0, z1 - 0.06, 0.12);
  // the tower's foot, as one meets it here
  const a = X(4.32), b = X(10.68), c = Z(4.32), d = Z(10.68), t = { t: 0.3 }; // prettier-ignore
  K.wall.cur = 'plaster:1';
  const wall = mix(C.wall, '#e8d8b8', 0.4),
    top = under(0) + 0.3;
  wallOf(B, K.wall, wall, [a, d], [b, d], L.y, top, [{ u: X(7.5) - a, y: L.y, w: 1.1, h: 2.2, as: 'round' }], t);
  wallOf(B, K.wall, wall, [b, d], [b, c], L.y, top, [], t);
  wallOf(B, K.wall, wall, [b, c], [a, c], L.y, top, [], t);
  wallOf(B, K.wall, wall, [a, c], [a, d], L.y, top, [], t);
  for (const x of [a, b]) for (const z of [c, d]) stick(B, K.wood, dark, x, L.y, z, x, top, z, 0.34);
  for (const z of [c, d]) stick(B, K.wood, dark, a, L.y + 2.7, z, b, L.y + 2.7, z, 0.3);
  dragon(B, X(11.9), L.y, Z(9.4));
  giant(B, X(3.05), L.y, Z(5.6), 0, Math.PI / 2);
  giant(B, X(3.05), L.y, Z(7.8), 1, Math.PI / 2);
  lantern(B, X(7.5), L.y + 2.7, Z(12.2), L.y + 6);
  lantern(B, X(7.5), L.y + 2.7, Z(2.4), L.y + 6);
  void rail;
}
// the dragon that four of them walk about in on the day of the feast, folded up along the wall: all head, and a tail of cloth
function dragon(B, x, y, z) {
  const { K, C } = B,
    c = '#5a9a58',
    n = B.lite ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1),
      r = 0.62 * (1 - t * 0.6);
    B.put(K.cloth, raw(new THREE.TorusGeometry(r, 0.17, 6, 12)), i % 2 ? c : C.cloth[0], x + 0.15 * Math.sin(i * 1.7), y + r + 0.1, z - 0.7 - i * 0.42, null, soft); // prettier-ignore
  }
  B.put(K.plain, loft([{ y: 1.0, rx: 0.3, rz: 0.26 }, { y: 0.7, rx: 0.36, rz: 0.3 }, { y: 0.3, rx: 0.5, rz: 0.42 }, { y: 0, rx: 0.56, rz: 0.5 }], { seg: 10, top: true, bottom: true }), c, x, y + 0.95, z - 0.3, { rx: Math.PI / 2 }, soft); // prettier-ignore
  B.put(K.plain, P.box(0.62, 0.1, 0.85), '#c0392b', x, y + 0.55, z + 0.2, { rx: 0.25 }, soft);
  for (const s of [-1, 1]) {
    B.put(K.plain, P.ball(0.17, 10, 8), '#ffd84a', x + s * 0.3, y + 1.42, z + 0.05, null, soft);
    B.put(K.plain, P.ball(0.075, 8, 6), '#22222a', x + s * 0.3, y + 1.46, z + 0.2, null, flat);
    B.put(K.plain, P.cone(0.1, 0.5, 6), '#f4e6c0', x + s * 0.26, y + 1.78, z - 0.25, { rx: -0.6 }, soft);
    for (let i = 0; i < 4; i++) B.put(K.plain, P.cone(0.05, 0.14, 4), '#fffaf0', x + s * 0.24, y + 0.74, z + 0.05 + i * 0.16, { rx: Math.PI }, flat); // prettier-ignore
  }
}
// a giant of wicker and cloth, as high as the beams, that somebody stands inside
function giant(B, x, y, z, i, ry) {
  const { K, C } = B,
    put = B.face(x, z, ry),
    c = C.cloth[(i + 1) % C.cloth.length];
  put(K.cloth, loft([{ y: 1.9, r: 0.24 }, { y: 1.7, r: 0.4 }, { y: 1.1, r: 0.42 }, { y: 0, r: 0.72 }], { seg: 12, fold: (a, t) => 1 + 0.06 * t * Math.sin(a * 9) }), c, 0, y, 0, null, soft); // prettier-ignore
  put(K.plain, P.box(1.0, 0.08, 0.09), C.metal, 0, y + 1.15, 0.4, null, flat);
  put(
    K.plain,
    sculpt(11, 8, (a, b, d) => [a * 0.32, b * 0.36, d * 0.3]),
    '#f0c8a0',
    0,
    y + 2.12,
    0,
    null,
    soft,
  );
  for (const s of [-1, 1]) {
    put(K.plain, P.ball(0.04, 6, 5), '#22222a', s * 0.12, y + 2.18, 0.28, null, flat);
    put(K.plain, P.ball(0.07, 6, 5), '#e88a78', s * 0.19, y + 2.04, 0.24, null, flat);
    put(K.cloth, tube([[s * 0.36, y + 1.7, 0, 0.12], [s * 0.6, y + 1.3, 0.1, 0.12], [s * 0.5, y + 0.95, 0.35, 0.09]], { seg: 6, smooth: 2 }), tone(c, 0.9), 0, 0, 0, null, soft); // prettier-ignore
  }
  put(K.plain, P.ball(0.06, 6, 5), '#e8a888', 0, y + 2.1, 0.32, null, flat);
  if (i) {
    put(
      K.plain,
      loft(
        [
          { y: 0.42, r: 0.02 },
          { y: 0.1, r: 0.2 },
          { y: 0, r: 0.42 },
        ],
        { seg: 12 },
      ),
      C.door,
      0,
      y + 2.36,
      0,
      null,
      soft,
    );
    put(
      K.plain,
      sculpt(8, 6, (a, b, d) => [a * 0.24, b * 0.26 - 0.05, d * 0.1]),
      '#b8783a',
      0,
      y + 1.88,
      0.26,
      null,
      soft,
    );
  } else {
    put(
      K.plain,
      sculpt(9, 7, (a, b, d) => [a * 0.36, b * 0.3 + 0.08, d * 0.33 - 0.07]),
      '#d8b04a',
      0,
      y + 2.2,
      0,
      null,
      soft,
    );
    for (let q = 0; q < 6; q++) put(K.plain, P.blob(0.08), C.flowers[q % C.flowers.length], Math.cos((q / 5) * Math.PI) * 0.3, y + 2.38 + Math.sin((q / 5) * Math.PI) * 0.12, 0.14, null, flat); // prettier-ignore
  }
}

/* ---------- the tower, from the attic to the bell ---------- */
function shaft(B, G) {
  const { K, C } = B,
    { X, Z } = G,
    attic = G.at('attic'),
    clockL = G.at('clock'),
    top = G.at('belfry').y,
    wall = mix(C.wall, '#f4e4c4', 0.5),
    x = X(TOWER),
    z = Z(TOWER),
    wood = mix(B.L.wood, '#c08a50', 0.4),
    dark = woody(B),
    r = 2.62 * G.T; // to the face of the walls
  K.wall.cur = 'plaster:1';
  // ---- the four walls, looking in: a dial in each, and beside it a small window on either hand
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      [sx, cz] = [Math.sin(a), Math.cos(a)],
      // the wall toward (sx, cz), seen from the middle
      p = [x + sx * r + cz * r, z + cz * r - sx * r],
      q = [x + sx * r - cz * r, z + cz * r + sx * r],
      dial = { u: r, y: DIAL - 1.45, w: 2.9, h: 2.9, as: 'circle' },
      low = i ? [] : [{ u: r, y: attic.y, w: 1.1, h: 2.2, as: 'round' }];
    wallOf(B, K.wall, wall, p, q, attic.y, clockL.y, low, { t: 0.3 });
    const put = wallOf(B, K.wall, wall, p, q, clockL.y, top - 0.12, [dial].concat(PEEP.map((h) => Object.assign({}, h, { u: r + h.u }))), { t: 0.45, fine: 14 }); // prettier-ignore
    face(B, put, r, DIAL, 1.45);
    // (the hands, as they are outside: from here they go round the wrong way)
    const [hx, , hz] = put.world(r, 0, -0.18);
    K.clocks.push({ x: hx, y: DIAL, z: hz, ry: a, s: 1.35 });
    for (const y of [13.0, 15.8, clockL.y - 0.2, top - 0.3]) put(K.wood, P.box(r * 2, 0.24, 0.12), dark, r, y, 0.05, null, soft);
    stick(B, K.wood, dark, p[0], attic.y, p[1], p[0], top, p[1], 0.3);
  }
  // ---- the stairs, with a rail on the side of the drop
  const post = (put, u, y, h) => put(K.wood, P.box(0.055, h, 0.055), dark, u, y + h / 2, 0, null, flat),
    rail = { k: K.wood, c: dark, post, h: 0.95, thick: 0.09, gap: 0.5 };
  for (const L of [attic, clockL]) {
    stairs(G, L, (pts, y) => B.put(K.wood, prism(pts, y - 0.13, y), wood, 0, 0, 0, null, soft));
    stairSide(G, L, -1, (a, b) => (banister(B, a, b, rail), stick(B, K.wood, dark, a[0], a[1] - 0.1, a[2], b[0], b[1] - 0.1, b[2], 0.18))); // prettier-ignore
  }
  slabs(G, clockL, slabBox(B, G, K.wood, wood, { along: true, uv: 1.4 }), { t: 0.18, under: 0.3 });
  edges(G, clockL, ([x0, z0, x1, z1]) =>
    banister(B, [x0, clockL.y, z0], [x1, clockL.y, z1], Object.assign({ foot: true }, rail)),
  );
  // ---- the works
  works(B, G, x, clockL.y, Z(7));
  // the weights, big as barrels, on ropes down the middle of the stair, and the pendulum between them
  for (const [dx, y, c] of [
    [-0.55, 12.6, B.L.stone],
    [0.55, 14.9, B.L.stone],
  ]) {
    // prettier-ignore
    stick(B, K.plain, '#b89a68', x + dx, y + 0.9, z, x + dx, clockL.y, z, 0.05);
    B.put(K.stone, loft([{ y: 0.95, r: 0.06 }, { y: 0.8, r: 0.3 }, { y: 0.1, r: 0.36 }, { y: 0, r: 0.3 }], { seg: 12, bottom: true }), c, x + dx, y, z, null, soft); // prettier-ignore
  }
  B.put(K.wood, P.box(1.9, 0.5, 1.1), dark, x, attic.y + 0.25, z, null, soft); // (a box of sand, in case)
  B.put(K.plain, P.box(1.7, 0.04, 0.9), '#e8d4a0', x, attic.y + 0.5, z, null, flat);
  G.turning.push({
    at: [x, clockL.y - 0.1, z],
    swing: [0.085, 3.6],
    make(b) {
      stick(b, b.K.wood, woody(b), 0, 0, 0, 0, -5.4, 0, 0.08);
      b.put(b.K.plain, raw(P.cyl(0.42, 0.42, 0.12, 22)).rotateX(Math.PI / 2), b.C.metal, 0, -5.4, 0, null, {
        edge: 0,
        gloss: 0.7,
      });
    },
  });
  for (const [lx, ly, lz] of [[5.3, 13.4, 9.7], [9.7, 16.6, 5.3], [6, 20.9, 9.75]]) lantern(B, X(lx), ly, Z(lz), ly + 0.5); // prettier-ignore
}
// the back of a dial: milk glass with the light through it, its numbers the wrong way round
function face(B, put, u, y, r) {
  const { K } = B;
  put(K.stain, raw(new THREE.CircleGeometry(r, 30)), '#fff2cc', u, y, -0.4, null, flat);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    put(K.plain, P.box(0.09, i % 3 ? 0.2 : 0.38, 0.02), '#4a4450', u + Math.sin(a) * r * 0.84, y + Math.cos(a) * r * 0.84, -0.34, { rz: -a }, flat); // prettier-ignore
  }
  put(K.wood, raw(new THREE.TorusGeometry(r, 0.09, 6, 30)), woody(B), u, y, 0, null, soft);
}
// a wheel with n teeth, r to their tips
function cog(B, k, c, r, n, t) {
  const pts = [];
  for (let i = 0; i < n * 4; i++) {
    const a = (i / (n * 4)) * TAU,
      q = i % 4 < 2 ? r : r * 0.88;
    pts.push([Math.cos(a) * q, Math.sin(a) * q]);
  }
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))),
    spokes = r > 0.3 ? 5 : 0;
  for (let i = 0; i < spokes; i++) {
    const h = new THREE.Path(),
      a0 = (i / spokes) * TAU + 0.14,
      a1 = ((i + 1) / spokes) * TAU - 0.14;
    h.absarc(0, 0, r * 0.74, a0, a1, false);
    h.absarc(0, 0, r * 0.26, a1 - 0.25, a0 + 0.25, true);
    s.holes.push(h);
  }
  B.put(k, raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 5 })).translate(0, 0, -t / 2), c, 0, 0, 0, null, { edge: 0, gloss: 0.6 }); // prettier-ignore
}
/* The works: a cage of iron as high as a man, wheels in it that take hold of one another, and four shafts from it to the four faces */
function works(B, G, x, y, z) {
  const { K, C } = B,
    iron = tone(IRON, 1.5),
    W = 0.62,
    D = 1.15;
  for (const a of [-W, W])
    for (const b of [-D, D]) {
      stick(B, K.plain, iron, x + a, y, z + b, x + a, y + 1.75, z + b, 0.1);
      B.put(K.plain, P.ball(0.09, 8, 6), C.metal, x + a, y + 1.82, z + b, null, soft);
    }
  for (const h of [0.12, 1.7]) for (const a of [-1, 1]) stick(B, K.plain, iron, x - W, y + h, z + a * D, x + W, y + h, z + a * D, 0.08), stick(B, K.plain, iron, x + a * W, y + h, z - D, x + a * W, y + h, z + D, 0.08); // prettier-ignore
  // the shafts, up and out to the hands
  stick(B, K.plain, iron, x, y + 1.2, z + 0.65, x, DIAL, z + 0.65, 0.07);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) stick(B, K.plain, iron, x, DIAL, z + 0.65, x + a * 3.35, DIAL, z + 0.65 + b * 3.35, 0.06); // prettier-ignore
  B.put(K.plain, P.box(0.3, 0.3, 0.3), C.metal, x, DIAL, z + 0.65, null, soft);
  // each wheel turns as fast as the one that drives it lets it
  const list = [[0, 0.95, -0.8, 0.62, 40, 0.1], [0.3, 1.35, -0.45, 0.24, 16, -0.25], [-0.2, 0.7, -0.05, 0.46, 30, 0.33], [0.25, 1.2, 0.25, 0.3, 20, -0.5], [-0.05, 0.6, 0.6, 0.4, 26, 0.38], [0.05, 1.32, 0.95, 0.34, 22, -0.75]]; // prettier-ignore
  list.forEach(([dx, dy, dz, r, n, speed], i) => {
    G.turning.push({
      at: [x + dx, y + dy, z + dz],
      speed,
      make: (b) => (cog(b, b.K.plain, i % 2 ? tone(IRON, 2) : b.C.metal, r, B.lite ? 10 : n, 0.07), b.put(b.K.plain, raw(P.cyl(0.05, 0.05, 0.5, 8)).rotateX(Math.PI / 2), iron, 0, 0, 0, null, flat)), // prettier-ignore
    });
  });
}

/* ---------- outside ---------- */
function outside(B, G) {
  const { K, C, L } = B,
    { X, Z } = G,
    w = B.w + 0.5,
    d = B.d + 0.5,
    y1 = B.H0,
    y2 = SILL + EAVES,
    mid = (y1 + y2) / 2;
  B.mass({ y: 0, w: B.w, h: B.H0, d: B.d, ground: true, great: true, bare: true });
  for (const x of [-3.6, -2.2, -1.02, 1.02, 2.2, 3.6]) B.skin.leg(B, { x: x * 2.55, z: B.d / 2 + 0.55, y0: 0, y1, r: 0.24 }); // prettier-ignore
  B.skin.edge(B, { y: y1, w: w + 0.2, d: d + 0.9, z: 0.35 });
  B.mass({ y: y1, w, h: mid - y1, d, storey: 0, great: true, bare: true });
  B.skin.edge(B, { y: mid, w: w + 0.12, d: d + 0.12 });
  B.mass({ y: mid, w, h: y2 - mid, d, storey: 1, great: true, bare: true });
  B.skin.edge(B, { y: y2 - 0.12, w: w + 0.2, d: d + 0.2 }); // (under the boards of the attic, not over them)
  // the windows where they are within
  for (const q of WINDOWS) {
    const up = q.y > 4,
      ww = up ? w : B.w,
      dd = up ? d : B.d,
      put = q.side === 'e' ? B.face(ww / 2, Z(q.at), Math.PI / 2) : q.side === 'w' ? B.face(-ww / 2, Z(q.at), -Math.PI / 2) : q.side === 's' ? B.face(X(q.at), dd / 2, 0) : B.face(X(q.at), -dd / 2, Math.PI); // prettier-ignore
    B.skin.window(B, put, 0, q.y + SILL + q.h / 2, q.w, q.h, { box: up && q.y < 7 && q.side === 's', shutter: up });
  }
  // ---- the roof, and its two gables like flights of stairs, open where one looks out
  gable(B, { y: y2, span: w, len: d - 0.9, h: RISE, over: 0.12 });
  const n = 8,
    sh = (RISE + 0.75) / n;
  for (const [s, holes] of [
    [1, LOFT.s],
    [-1, LOFT.n],
  ]) {
    // prettier-ignore
    const put = B.face(0, s * (d / 2 + 0.16), s > 0 ? 0 : Math.PI),
      wall = B.skin.wall(B, {}),
      rim = [];
    for (let i = 0; i < n; i++)
      rim.push([((w + 0.5) / 2) * (1 - i / n), y2 + i * sh], [((w + 0.5) / 2) * (1 - i / n), y2 + (i + 1) * sh]);
    const pts = rim.concat(rim.slice().reverse().map(([a, b]) => [-a, b])), // prettier-ignore
      open = holes.map((h) => Object.assign({}, h, { u: -h.u, y: h.y + SILL }));
    put(wall.k, cutOut(pts, open, 0.42), wall.c, 0, 0, 0, null, wall.o);
    for (let i = 0; i < n; i++) {
      const ww = (w + 0.5) * (1 - i / n),
        next = (w + 0.5) * (1 - (i + 1) / n);
      for (const e of [-1, 1]) B.skin.cap(B, B.face(0, s * (d / 2 - 0.05), s > 0 ? 0 : Math.PI), (e * (ww + next)) / 4, y2 + (i + 1) * sh, (ww - next) / 2, i === n - 1); // prettier-ignore
      // a beam along the foot of each step, but not across an opening
      const y = y2 + i * sh + 0.1;
      if (!open.some((h) => y > h.y - 0.1 && y < h.y + h.h + 0.1)) put(C.glow ? K.neon : K.wood, P.box(ww - 0.3, 0.2, 0.1), C.glow || C.frame, 0, y, 0.03, null, { uv: 2 }); // prettier-ignore
    }
    for (const h of open) {
      for (const e of [-1, 1]) put(K.wood, P.box(0.13, h.h + 0.2, 0.16), C.frame, h.u + e * (h.w / 2 + 0.03), h.y + h.h / 2, 0.03, null, { uv: 2 }); // prettier-ignore
      for (const e of [0, 1]) put(K.wood, P.box(h.w + 0.3, 0.13, 0.18), C.frame, h.u, h.y + e * h.h, 0.04, null, { uv: 2 });
      // (what is behind it, from the street)
      put(K.glass, paneOf(outline(h)), '#ffcf80', 0, 0, -0.4, null, flat);
      for (const e of [-1, 1]) put(K.wood, P.box(0.44, h.h, 0.05), C.shutter, h.u + e * (h.w / 2 + 0.32), h.y + h.h / 2, 0.06, null, { uv: 0.9 }); // prettier-ignore
    }
    if (s > 0) {
      // the beam the sacks come up by
      const y = y2 + 4.4;
      put(K.wood, P.box(0.24, 0.24, 2.2), C.frame, 0, y - 1.2, 0.8, null, { uv: 2 });
      stick(B, K.plain, '#b89a68', 0, y - 1.3, d / 2 + 1.8, 0, 5.2, d / 2 + 1.8, 0.05);
      B.put(
        K.cloth,
        sculpt(8, 7, (a, b, c) => [a * 0.36, b * 0.46, c * 0.34]),
        '#d8c49a',
        0,
        4.8,
        d / 2 + 1.8,
        null,
        soft,
      );
    }
  }
  crown(B, 0, y2 + RISE + 0.75, d / 2 - 0.1, w * 0.045, 1.5);
  for (const s of [-1, 1]) perch(B, s * w * 0.32, y2 + 2 * sh + 0.1, d / 2 - 0.1);
  for (const s of [-1, 1]) banner(B, B.face(s * 5.6, d / 2 + 0.6, 0), 0, 7.2, C.cloth[(s + 1) / 2], 1.0, 3.1);
  return tower(B, G, y2);
}
function tower(B, G, y2) {
  const { K, C } = B,
    { X, Z } = G,
    x = X(TOWER),
    z = Z(TOWER),
    w = 5.86 * G.T,
    from = y2 + 3,
    clockY = G.at('clock').y + SILL,
    top = G.at('belfry').y + SILL,
    out = G.at('belfry');
  B.mass({ x, z, y: from, w, h: clockY - from, d: w, bare: true, tower: true });
  B.skin.edge(B, { x, z, y: clockY, w: w + 0.25, d: w + 0.25 });
  B.mass({ x, z, y: clockY, w, h: top - clockY, d: w, bare: true });
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      put = B.face(x + Math.sin(a) * (w / 2), z + Math.cos(a) * (w / 2), a);
    clock(B, put, DIAL + SILL, 1.5);
    for (const q of PEEP) {
      put(K.glass, paneOf(outline(q)), '#ffcf80', 0, SILL, 0.09, null, flat);
      for (const e of [-1, 1]) put(K.wood, P.box(0.1, q.h + 0.1, 0.16), C.frame, q.u + e * (q.w / 2 + 0.02), q.y + SILL + q.h / 2, 0.08, null, soft); // prettier-ignore
      for (const e of [0, 1]) put(K.wood, P.box(q.w + 0.24, 0.1, 0.18), C.frame, q.u, q.y + SILL + e * q.h, 0.08, null, soft);
    }
  }
  // ---- the belfry leans out over the tower on all four sides, as their houses do
  const r = 3.58 * G.T,
    h = 3.0;
  B.skin.edge(B, { x, z, y: top - 0.22, w: r * 2, d: r * 2 });
  slabs(G, out, (x0, y0, x1, y1, y, t) => slabBox(B, G, K.wood, mix(B.L.wood, '#c08a50', 0.4), { along: true, uv: 1.4 })(x0, y0, x1, y1, y + SILL, t), { t: 0.2, under: 0.1 }); // prettier-ignore
  const post = (put, u, y, hh, end) => put(K.wood, P.box(end ? 0.16 : 0.09, hh, end ? 0.16 : 0.09), C.frame, u, y + hh / 2, 0, null, flat), // prettier-ignore
    rail = { k: K.wood, c: C.frame, post, h: 1.05, thick: 0.13, foot: true };
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2,
      at = (u, v) => [x + Math.sin(a) * v + Math.cos(a) * u, top, z + Math.cos(a) * v - Math.sin(a) * u];
    banister(B, at(-r, r), at(r, r), rail);
    // boxes of flowers along it
    if (!B.lite) for (const u of [-2, 0, 2]) {
      const [bx, , bz] = at(u, r + 0.16),
        put = B.face(bx, bz, a);
      put(K.wood, P.box(1.2, 0.22, 0.26), C.frame, 0, top + 0.86, 0, null, soft);
      for (let q = 0; q < 5; q++) put(K.plain, P.blob(0.13), q % 2 ? C.flowers[(q + i) % C.flowers.length] : '#5a9040', (q - 2) * 0.24, top + 1.02, 0, null, flat); // prettier-ignore
    } // prettier-ignore
    const [px, , pz] = at(-3.02 * G.T, 3.02 * G.T);
    B.skin.leg(B, { x: px, z: pz, y0: top, y1: top + h, r: 0.24 });
    // arms from the posts, that meet over the middle of each side
    for (const s of [-1, 1]) {
      const [ax, , az] = at(s * 3.0 * G.T, 3.02 * G.T),
        [bx, , bz] = at(s * 1.7 * G.T, 3.02 * G.T);
      stick(B, K.wood, C.frame, ax, top + h - 1.3, az, bx, top + h - 0.05, bz, 0.16);
    }
  }
  edges(G, out, ([x0, z0, x1, z1]) => banister(B, [x0, top, z0], [x1, top, z1], rail));
  // the ceiling, and the bell on its yoke
  slabOf(B, K.wood, mix(B.L.wood, C.frame, 0.3), [x - r, top + h, z - r], [x + r, top + h + 0.2, z + r], { uv: 1.8 });
  stick(B, K.wood, C.frame, x - 3 * G.T, top + 2.75, z, x + 3 * G.T, top + 2.75, z, 0.34);
  B.put(K.plain, loft([{ y: 1.5, r: 0.12 }, { y: 1.42, r: 0.34 }, { y: 1.1, r: 0.46 }, { y: 0.5, r: 0.56 }, { y: 0.14, r: 0.74 }, { y: 0, r: 0.86 }], { seg: 18 }), C.metal, x, top + 1.05, z, null, { gloss: 0.7 }); // prettier-ignore
  B.put(
    K.plain,
    loft(
      [
        { y: 0.3, r: 0.79 },
        { y: 0.22, r: 0.82 },
      ],
      { seg: 18 },
    ),
    tone(C.metal, 0.75),
    x,
    top + 1.05,
    z,
    null,
    flat,
  );
  B.put(K.plain, P.ball(0.13, 8, 6), IRON, x, top + 0.95, z, null, soft);
  B.skin.dome(B, { x, z, y: top + h + 0.2, r: r * 1.44, h: 10.5, spire: true, n: 4 });
  B.skin.finial(B, x, top + h + 10.4, z, 1.3);
  void steps;
  return top + h + 10.5;
}
export { outside, shaft, within };
