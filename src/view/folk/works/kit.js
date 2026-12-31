/* What the smaller buildings of content/works are put together from (commission 17), besides halls/kit.js: a room with real openings in its walls, straight or of many
   sides, seen from within or from without, so that what one sees through a window is what is there. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { loft } from '../../shape.js';
import { stick } from '../stick.js';
import { SILL, T, outline, paneOf, slabBox, slabs, stairs, prism, wallOf } from '../halls/kit.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
const seeded = (n) => {
  let a = n * 7919 + 13;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};
// n windows in a row along a wall that reaches half to either side; those nearer its middle than gap are left out (a door)
const row = (n, half, w, gap) =>
  Array.from({ length: n }, (_, i) => Object.assign({ c: ((i + 0.5) / n - 0.5) * 2 * half }, w)).filter((q) => !gap || Math.abs(q.c) > gap); // prettier-ignore
/* A flat wall from a to b with openings; its face to the left hand of whoever goes from b to a (halls/kit.js, wallOf). holes: { u, y, w, h, as }; frame: the colour
   of what is set round each; glass: false for an open one; bars: how it is divided */
function wall(B, a, b, y0, y1, holes, o) {
  const { K } = B,
    put = wallOf(B, o.k, o.c, a, b, y0, y1, holes, { t: o.t || (o.inside ? 0.25 : 0.12), opt: o.opt });
  for (const w of holes) {
    const r = o.rim || 0.11,
      door = w.y <= y0 + 0.01,
      s = new THREE.Shape(outline(Object.assign({}, w, { w: w.w + r * 2, h: w.h + (door ? r : r * 2), y: door ? w.y : w.y - r })).map(([u, y]) => new THREE.Vector2(u, y))); // prettier-ignore
    s.holes.push(new THREE.Path(outline(w).map(([u, y]) => new THREE.Vector2(u, y))));
    if (o.frame)
      put(o.fk || K.plain, raw(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false })), o.frame, 0, 0, 0, null, soft);
    if (door) continue;
    if (!o.inside && !w.open) put(K.glass, paneOf(outline(w), -0.09), B.C.light, 0, 0, 0, null, flat);
    if (o.inside && o.frame && !w.open) {
      const n = w.bars === undefined ? 1 : w.bars;
      for (let i = 1; i <= n; i++) put(K.plain, P.box(0.045, w.h, 0.045), o.frame, w.u + (i / (n + 1) - 0.5) * w.w, w.y + w.h / 2, -0.15, null, flat); // prettier-ignore
      if (n) put(K.plain, P.box(w.w, 0.045, 0.045), o.frame, w.u, w.y + w.h * 0.55, -0.15, null, flat);
    }
  }
  return put;
}
/* A room hx by hz to each side of (cx, cz), y0 to y1. lights: { s, e, n, w }: the windows of each side, c from its middle toward +x or +z and y from its floor;
   gate: { w, h, as } a door in the south one; skip: sides left out. Gives { s, e, n, w }: a place on each face, u from its middle toward +x or +z */
function room(B, o) {
  const { hx, hz } = o,
    x = o.cx || 0,
    z = o.cz || 0,
    out = {};
  for (const [id, a, b] of [
    ['s', [x - hx, z + hz], [x + hx, z + hz]],
    ['e', [x + hx, z + hz], [x + hx, z - hz]],
    ['n', [x + hx, z - hz], [x - hx, z - hz]],
    ['w', [x - hx, z - hz], [x - hx, z + hz]],
  ]) {
    if (o.skip && o.skip.includes(id)) continue;
    const half = id === 's' || id === 'n' ? hx : hz,
      p = o.inside ? b : a,
      q = o.inside ? a : b,
      // (which way the wall runs, seen from in front of it)
      way = (id === 's' || id === 'w' ? 1 : -1) * (o.inside ? -1 : 1),
      holes = ((o.lights && o.lights[id]) || []).map((w) => Object.assign({}, w, { u: half + way * w.c, y: o.y0 + w.y }));
    if (id === 's' && o.gate)
      holes.push(Object.assign({ w: 1.2, h: 2.4, as: 'flat' }, o.gate, { u: half + way * (o.gate.c || 0), y: o.y0 }));
    const put = wall(B, p, q, o.y0, o.y1, holes, o);
    out[id] = (k, g, c, u, y, d, turn, opt) => put(k, g, c, half + way * u, y, d, turn, opt);
    Object.assign(out[id], { out: put.out, world: (u, y, d) => put.world(half + way * u, y, d) });
  }
  return out;
}
/* The same with n sides about (0, 0), r from its middle to the middle of each; holes(i): the openings of side i (0 to the south, then by the east), u from its middle.
   Gives a list of places on each face */
function many(B, o) {
  const { n, r } = o,
    R = r / Math.cos(Math.PI / n),
    at = (i) => [Math.sin(((i - 0.5) / n) * TAU) * R, Math.cos(((i - 0.5) / n) * TAU) * R],
    half = R * Math.sin(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const a = at(i),
      b = at(i + 1),
      put = wall(B, o.inside ? b : a, o.inside ? a : b, o.y0, o.y1, (o.holes ? o.holes(i) || [] : []).map((w) => Object.assign({}, w, { u: half + (o.inside ? -w.u : w.u), y: o.y0 + w.y })), o); // prettier-ignore
    return Object.assign((k, g, c, u, y, d, turn, opt) => put(k, g, c, half + (o.inside ? -u : u), y, d, turn, opt), { half });
  });
}
// a rim of stone about the foot of a square building, h from its middle to its edge (not under it: its own floor lies lower)
function foot(B, h) {
  for (const [x, z, w, d] of [[0, h - 0.4, h * 2, 0.8], [0, 0.4 - h, h * 2, 0.8], [h - 0.4, 0, 0.8, h * 2 - 1.6], [0.4 - h, 0, 0.8, h * 2 - 1.6]]) B.put(B.K.stone, P.box(w, SILL - 0.015, d), B.L.stone, x, SILL / 2 - 0.0075, z, null, { uv: 2, edge: 0 }); // prettier-ignore
}
// a level disc or a ring of n sides laid down, its top at y, t thick
const disc = (B, k, c, r, y, t, n, o) => B.put(k, raw(new THREE.CylinderGeometry(r, r, t, n || 24, 1, false, Math.PI / (n || 24))), c, 0, y - t / 2, 0, null, Object.assign({ edge: 0, uv: 2.4 }, o)); // prettier-ignore
function ringSlab(B, k, c, r1, r0, y, t, n, o) {
  const pts = (r) =>
      Array.from(
        { length: n },
        (_, i) => new THREE.Vector2(Math.sin(((i + 0.5) / n) * TAU) * r, Math.cos(((i + 0.5) / n) * TAU) * r),
      ),
    s = new THREE.Shape(pts(r1));
  s.holes.push(new THREE.Path(pts(r0)));
  B.put(k, raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })).rotateX(-Math.PI / 2), c, 0, y - t, 0, null, Object.assign({ edge: 0, uv: 2.4 }, o)); // prettier-ignore
}
// the floor of a sheet, all of it, in one stuff
const floor = (B, G, id, k, c, o) => slabs(G, G.at(id), slabBox(B, G, k, c, Object.assign({ along: true, uv: 1.6 }, o)), { t: (o && o.t) || 0.26, under: (o && o.under) }); // prettier-ignore
// the steps of every stair there is, in one stuff; up: SILL if seen from without
const flights = (B, G, k, c, up) => {
  for (const L of G.list) if (L.stair && L.stair.length) stairs(G, L, (pts, y, i) => B.put(k, prism(pts, y - 0.1 + (up || 0), y + (up || 0)), i % 2 ? c : c, 0, 0, 0, null, soft)); // prettier-ignore
};
// a lamp that hangs from y1 to y: a globe in a cap
function hung(B, x, y, z, y1, c, r) {
  stick(B, B.K.plain, '#5a4a3a', x, y + 0.2, z, x, y1, z, 0.03);
  B.put(
    B.K.plain,
    loft(
      [
        { y: 0.3, r: 0.05 },
        { y: 0.2, r: 0.18 },
        { y: 0, r: 0.3 },
      ],
      { seg: 12, top: true },
    ),
    c,
    x,
    y,
    z,
    null,
    soft,
  );
  B.put(B.K.glow, P.ball(r || 0.15, 10, 8), B.C.light, x, y - 0.03, z, null, flat);
  B.light(x, y, z);
}
// posts for a banister (halls/kit.js), plain ones
const rail = (k, c, o) => Object.assign({ k, c, gap: 0.6, thick: 0.1, post: (put, u, y, h) => put(k, P.box(0.07, h, 0.07), c, u, y + h / 2, 0, null, soft) }, o); // prettier-ignore
const sack = (B, x, y, z, s, c, i) => {
  B.put(B.K.plain, loft([{ y: 0.95 * s, r: 0.2 * s }, { y: 0.8 * s, r: 0.11 * s }, { y: 0.62 * s, r: 0.27 * s }, { y: 0.2 * s, r: 0.33 * s }, { y: 0, r: 0.26 * s }], { seg: 10 }), c || '#e4d4b0', x, y, z, { ry: i || 0, rz: 0.06 * Math.sin((i || 0) * 3) }, soft); // prettier-ignore
};
export { SILL, T, TAU, disc, flat, flights, floor, foot, hung, many, rail, ringSlab, room, row, sack, seeded, soft, wall };
