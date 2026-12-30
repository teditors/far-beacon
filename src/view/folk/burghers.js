/* The burghers (commission 14): a German market town of about 1500. From a mile away: a crowd of tall narrow gables like
   flights of stairs, and one clock tower. Up close: storeys that lean out over the street one above another (jetties), dark
   beams in bright panels, shutters, window boxes, everything straight.
   bones: the shapes; skin: what they are made of. See frame.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt } from '../shape.js';
import { IRON, dark } from '../houseparts.js';
import { plate } from './cut.js';
import { gable } from './gable.js';
import { stick } from './stick.js';
import { crown, perch } from './cats.js';
import { mix, tone } from './colour.js';

const SH = 2.85; // a storey

/* ---------- bones ---------- */
/* The stepped gable: a wall standing up past the roof in n steps, each with its cap. (x, z) the middle of its foot. */
function steps(B, o) {
  const { span, h, y, z, ry, n } = Object.assign({ n: 5 }, o),
    put = B.face(o.x || 0, z, ry || 0),
    wall = B.skin.wall(B, o),
    sh = (h + 0.75) / n;
  for (let i = 0; i < n; i++) {
    const w = (span + 0.5) * (1 - i / n);
    put(wall.k, P.box(w, sh, 0.42), wall.c, 0, y + (i + 0.5) * sh, 0, null, wall.o);
    const next = (span + 0.5) * (1 - (i + 1) / n);
    for (const s of [-1, 1])
      B.skin.cap(B, put, (s * (w + Math.max(next, 0))) / 4, y + (i + 1) * sh, (w - Math.max(next, 0)) / 2, i === n - 1);
  }
  return y + n * sh;
}
const bones = {
  house(B) {
    const { r, kind } = B,
      n = Math.max(1, Math.round(B.w / 6.2)), // a wide house is a row of narrow ones, shoulder to shoulder
      tall = kind ? 2 : r() < 0.35 ? 1 : 2, // storeys over the ground floor
      bw = B.w / n,
      wall = B.C.wall,
      oriel = kind === 'inn' || r() < 0.33 ? (B.doorX > 0 ? 0 : n - 1) : -1;
    B.mass({ y: 0, w: B.w, h: B.H0, d: B.d, ground: true });
    let top = 0;
    for (let i = 0; i < n; i++) {
      if (n > 1) B.C.wall = i ? B.C.another() : wall; // each its own colour
      const t = Math.max(1, tall - (n > 1 && r() < 0.35 ? 1 : 0)),
        x0 = -B.w / 2 + i * bw,
        first = i === 0,
        last = i === n - 1,
        only = 'fb' + (first ? 'l' : '') + (last ? 'r' : ''),
        // how far a storey leans out: front and back, and to a side that has no neighbour
        out = (j) => ({
          x: x0 + bw / 2 + (last ? j / 2 : 0) - (first ? j / 2 : 0),
          w: bw + (first ? j : 0) + (last ? j : 0),
          d: B.d + 2 * j,
        });
      let y = B.H0,
        j = 0;
      for (let q = 0; q < t; q++) {
        j += 0.24;
        const o = out(j);
        B.skin.edge(B, Object.assign({ y }, o));
        B.mass(Object.assign({ y, h: SH, storey: q + i, only }, o));
        y += SH;
      }
      const { x, w, d } = out(j),
        h = w * 0.68 + 0.9 + r() * 0.8,
        stepped = r() < 0.62 || i === oriel;
      B.skin.edge(B, { x, y, w, d });
      gable(B, { x, y, span: w, len: d - (stepped ? 0.5 : 0), h, over: stepped || n > 1 ? 0.12 : 0.5 });
      top = Math.max(top, y + h + 0.7);
      crown(B, x, y + h + (stepped ? 0.7 : 0), d / 2 - (stepped ? 0.1 : 0.4), stepped ? w * 0.075 : 0.5, 1);
      perch(B, x + (stepped ? w * 0.36 : 0.1), y + (stepped ? (h + 0.75) / 5 + 0.1 : h), d / 2 - (stepped ? 0.1 : 1.6));
      for (const [z, ry] of [
        [d / 2 - 0.05, 0],
        [-d / 2 + 0.05, Math.PI],
      ]) {
        if (stepped) steps(B, { x, y, z, ry, span: w, h, n: 5 });
        // the loft: two windows and one over them, and the beam the sacks go up by
        const put = B.face(x, z + (stepped ? 0.21 : 0.07) * Math.cos(ry), ry);
        B.skin.face(B, { id: 'g', len: w, ry, put, door: null }, { y, h, gable: true, w, d });
        if (!stepped && !ry && !B.lite) put(B.K.wood, P.box(0.2, 0.2, 1.5), B.C.frame, 0, y + h * 0.78, 0.6);
      }
      if (i === oriel) {
        // an oriel: a turret hung on the corner, with a pointed hat
        const s = first ? -1 : 1,
          ox = (s * B.w) / 2 + s * 0.15,
          z = B.d / 2 + 0.15;
        B.skin.disc(B, { x: ox, z, y: B.H0 - 0.35, r: 1.35, h: 0.9, cone: true });
        B.skin.dome(B, { x: ox, z, y: y + 0.9, r: 1.45, h: 3.6, spire: true, drum: t * SH + 1.1 });
        B.skin.finial(B, ox, y + 4.5, z, 0.7);
      } else if (n === 1 && r() < 0.6) dormers(B, y, w, d, h);
      if (r() < 0.5 || (kind === 'inn' && first)) stack(B, x + w * 0.22, -d * 0.2, y + h * 0.3, y + h + 1.2);
    }
    B.C.wall = wall;
    return top;
  },
  great(B) {
    // the town hall: an arcade below, two high storeys, a great stepped gable, and the tower with the clock
    B.mass({ y: 0, w: B.w, h: B.H0, d: B.d, ground: true, great: true });
    for (let i = 0, n = Math.max(3, Math.round(B.w / 3)); i <= n; i++) {
      const x = -B.w / 2 + (i * B.w) / n;
      if (Math.abs(x - B.doorX) > 1.1) B.skin.leg(B, { x, z: B.d / 2 + 0.55, y0: 0, y1: B.H0, r: 0.24 });
    }
    let y = B.H0;
    const w = B.w + 0.5,
      d = B.d + 1.1;
    for (let i = 0; i < 2; i++) {
      B.skin.edge(B, { y, w: w + 0.2, d: d + 0.2 });
      B.mass({ y, w, h: 3.5, d, storey: i, great: true });
      y += 3.5;
    }
    B.skin.edge(B, { y, w: w + 0.2, d: d + 0.2 });
    const h = Math.min(w * 0.6, 8);
    gable(B, { y, span: w, len: d - 0.5, h, over: 0.12 });
    for (const [z, ry] of [
      [d / 2 - 0.05, 0],
      [-d / 2 + 0.05, Math.PI],
    ]) {
      steps(B, { y, z, ry, span: w, h, n: 7 });
      B.skin.face(
        B,
        { id: 'g', len: w, ry, put: B.face(0, z + 0.21 * Math.cos(ry), ry), door: null },
        { y, h, gable: true, great: true, w, d },
      );
    }
    crown(B, 0, y + h + 0.7, d / 2 - 0.1, w * 0.055, 1.5);
    for (const s of [-1, 1]) perch(B, s * w * 0.32, y + ((h + 0.75) / 7) * 2 + 0.1, d / 2 - 0.1);
    // the tower stands astride the roof
    const tw = Math.min(4.4, w * 0.4),
      ty = y + h * 0.35,
      th = h * 0.65 + 9;
    B.mass({ x: 0, z: -d * 0.08, y: ty, w: tw, h: th, d: tw, bare: true, tower: true });
    const top = ty + th;
    for (const ry of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const q = B.face(...off(0, -d * 0.08, tw / 2, ry), ry);
      clock(B, q, top - 1.75, Math.min(1.35, tw * 0.34));
    }
    B.skin.edge(B, { x: 0, z: -d * 0.08, y: top, w: tw + 0.4, d: tw + 0.4 });
    // the belfry: four posts, a bell between them, and the spire
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        B.skin.leg(B, { x: (sx * (tw - 0.6)) / 2, z: -d * 0.08 + (sz * (tw - 0.6)) / 2, y0: top, y1: top + 2.3, r: 0.2 });
    B.put(
      B.K.plain,
      loft(
        [
          { y: 1.1, r: 0.12 },
          { y: 0.95, r: 0.42 },
          { y: 0.4, r: 0.52 },
          { y: 0, r: 0.78 },
        ],
        { seg: 14 },
      ),
      B.C.metal,
      0,
      top + 0.75,
      -d * 0.08,
      null,
      { gloss: 0.7 },
    );
    B.skin.dome(B, { x: 0, z: -d * 0.08, y: top + 2.3, r: tw * 0.72, h: 8, spire: true, n: 4 });
    B.skin.finial(B, 0, top + 10.2, -d * 0.08, 1.1);
    return top + 10;
  },
};
const off = (x, z, out, ry) => [x + Math.sin(ry) * out, z + Math.cos(ry) * out];
// two little roofed windows on each slope
function dormers(B, y, w, d, h) {
  if (B.lite) return;
  for (const s of [-1, 1])
    for (const z of [-d * 0.2, d * 0.18]) {
      const x = s * w * 0.27,
        put = B.face(x + s * 0.75, z, (s * Math.PI) / 2),
        wall = B.skin.wall(B, {}),
        rf = B.skin.roofing(B),
        yy = y + h * 0.3;
      put(wall.k, P.box(1.15, 1.3, 1.7), wall.c, 0, yy + 0.65, -0.85, null, wall.o);
      B.skin.window(B, put, 0, yy + 0.7, 0.62, 0.8, {});
      put(rf.k, P.prism(1.6, 0.75, 2), rf.c, 0, yy + 1.3, -0.8, null, rf.o);
    }
}
function stack(B, x, z, y0, y1) {
  B.put(B.K.stone, P.box(0.8, y1 - y0, 0.8), B.L.stone, x, (y0 + y1) / 2, z, null, { uv: 1.8 });
  B.put(B.K.stone, P.box(1.05, 0.2, 1.05), B.L.stone, x, y1, z, null, { uv: 1.8 });
  B.smoke(x, y1 + 0.6, z);
}
/* A clock's face; its hands are drawn by buildings.js from the hour (K.clocks). */
function clock(B, put, y, s) {
  const plate = (r, z, c, o) => put(B.K.plain, raw(P.cyl(r, r, 0.08, 24)).rotateX(Math.PI / 2), c, 0, y, z, null, o);
  plate(s * 1.14, 0.05, B.C.metal);
  plate(s, 0.1, B.C.id === 'chalk' ? '#f8f6f0' : mix('#f4ecd8', B.C.wall, 0.12), { ink: 0 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    put(
      B.K.plain,
      P.box(0.07 * s, (i % 3 ? 0.14 : 0.26) * s, 0.03),
      '#22222a',
      Math.sin(a) * s * 0.82,
      y + Math.cos(a) * s * 0.82,
      0.15,
      { rz: -a },
      { ink: 0 },
    );
  }
  if (B.K.clocks) put({ add: (g, c, at) => B.K.clocks.push(Object.assign({ s }, at)) }, null, null, 0, y, 0.19);
}

/* ---------- skin ---------- */
const board = (w, h, t) => (Q.lite ? raw(new THREE.PlaneGeometry(w, h)).translate(0, 0, t / 2) : P.box(w, h, t)); // on Fallback its face alone
const beam = (B, put, w, h, t, x, y, z, rz) =>
  put(B.C.glow ? B.K.neon : B.K.wood, board(w, h, t), B.C.glow || B.C.frame, x, y, z, rz ? { rz } : null, { uv: 2 });
const skin = {
  // walls: the ground floor in the land's own stone, above it plaster between beams
  wall(B, m) {
    const low = m && m.ground;
    B.K.wall.cur = (low ? B.L.solid : 'plaster') + ':' + (low ? 0 : 1);
    return { k: B.K.wall, c: low ? mix(B.L.stone, B.C.wall, 0.35) : B.C.wall, o: { uv: 3, jitter: 0.03 } };
  },
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m;
    if (m.gable) return loftFace(B, f, m);
    const n = Math.max(1, Math.round(len / (m.great ? 2.3 : 2.45))),
      bay = len / n;
    if (!m.ground) {
      // sill and head beams, posts, and a brace or a cross under each window
      for (const yy of [y + 0.12, y + h - 0.12]) beam(B, put, len + 0.12, 0.24, 0.16, 0, yy, 0.02);
      if (!m.bare) beam(B, put, len, 0.16, 0.12, 0, y + h * 0.36, 0.02);
      for (let i = 0; i <= n; i++) beam(B, put, 0.22, h, 0.15, -len / 2 + i * bay, y + h / 2, 0.02);
      if (m.tower && !B.lite)
        for (const s of [-1, 1])
          for (let q = 0; q < 2; q++)
            beam(B, put, 0.16, h * 0.36, 0.1, s * len * 0.25, y + h * (0.2 + q * 0.28), 0.02, s * (q ? -0.5 : 0.5));
      if (!B.lite && !m.tower)
        for (let i = 0; i < n; i++) {
          const x = -len / 2 + (i + 0.5) * bay,
            hh = h * 0.36 - 0.24,
            a = Math.atan2(bay - 0.3, hh);
          if ((i + (m.storey || 0)) % 2)
            for (const s of [-1, 1]) beam(B, put, 0.13, Math.hypot(bay - 0.3, hh), 0.1, x, y + 0.24 + hh / 2, 0.02, s * a);
          else for (const s of [-1, 1]) beam(B, put, 0.13, hh * 1.2, 0.1, x + s * bay * 0.22, y + 0.24 + hh / 2, 0.02, s * 0.5);
        }
    }
    if (m.bare) return;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay;
      if (f.door !== null && Math.abs(x - f.door) < 1.75) continue;
      skin.window(B, put, x, y + (m.ground ? 1.75 : h * 0.64), Math.min(1.05, bay * 0.46), m.ground ? 1.2 : h * 0.42, {
        box: f.id === 'f' && !m.great,
        shutter: true,
      });
    }
  },
  window(B, put, x, y, w, h, o) {
    const { K, C } = B,
      lit = ['#ffcf80', '#ffc266', '#ffd998'][Math.floor(B.r() * 3)];
    put(K.glass, board(w, h, 0.05), lit, x, y, 0.02);
    if (B.lite) return;
    for (const s of [-1, 1]) put(K.wood, P.box(0.09, h + 0.1, 0.14), C.frame, x + s * (w / 2 + 0.02), y, 0.06);
    for (const s of [-1, 1]) put(K.wood, P.box(w + 0.26, 0.1, 0.18), C.frame, x, y + s * (h / 2 + 0.04), 0.07);
    put(K.plain, P.box(0.04, h, 0.05), '#f0e8d8', x, y, 0.06, null, { ink: 0 });
    for (const q of [-0.17, 0.17]) put(K.plain, P.box(w, 0.035, 0.05), '#f0e8d8', x, y + q * h, 0.06, null, { ink: 0 });
    if (o.shutter)
      for (const s of [-1, 1]) {
        const sx = x + s * (w / 2 + 0.29);
        put(K.wood, P.box(0.42, h, 0.05), C.shutter, sx, y, 0.08, null, { uv: 0.9 });
        put(
          K.plain,
          P.box(0.14, 0.14, 0.02),
          mix(C.shutter, '#ffffff', 0.6),
          sx,
          y + h * 0.18,
          0.115,
          { rz: Math.PI / 4 },
          { ink: 0 },
        );
      }
    if (o.box) {
      put(K.wood, P.box(w + 0.3, 0.2, 0.26), C.frame, x, y - h / 2 - 0.16, 0.2);
      for (let i = 0; i < 5; i++) {
        const fx = x + (i - 2) * (w / 4.4);
        put(
          K.plain,
          sculpt(6, 4, (a, b, c) => [a * 0.13, b * 0.12, c * 0.13]),
          B.L.snow ? '#9ab0b4' : i % 2 ? '#4f8a3c' : '#639a44',
          fx,
          y - h / 2,
          0.2,
          null,
          { ink: 0 },
        );
        put(K.plain, P.blob(0.075), C.flowers[i % C.flowers.length], fx + 0.03, y - h / 2 + 0.11, 0.24, null, { ink: 0 });
      }
    }
  },
  door(B, put, x, m) {
    // boards in a round-headed frame of stone, two steps, and it is shut properly
    const { K, C, L } = B,
      open = B.b.open,
      w = 1.2;
    if (open) leaf(B, put, x - w - 0.14, 0.14);
    else leaf(B, put, x, 0.05);
    for (const s of [-1, 1]) put(K.stone, P.box(0.26, 2.5, 0.34), L.stone, x + s * (w / 2 + 0.13), 1.25, 0.06, null, { uv: 1.5 });
    put(K.stone, P.box(w + 0.7, 0.32, 0.4), L.stone, x, 2.62, 0.08, null, { uv: 1.5 });
    put(K.stone, P.box(0.34, 0.46, 0.46), mix(L.stone, '#ffffff', 0.25), x, 2.66, 0.1, null, { uv: 1.5 });
    put(K.stone, P.box(1.8, 0.16, 0.6), L.stone, x, 0.08, 0.32, null, { uv: 1.2 });
    if (!B.lite) {
      // the lantern beside it
      put(K.plain, P.box(0.05, 0.05, 0.4), IRON, x + 1.05, 2.5, 0.2);
      put(K.glow, P.box(0.2, 0.3, 0.2), C.light, x + 1.05, 2.28, 0.36);
      put(K.plain, P.cone(0.2, 0.18, 4), IRON, x + 1.05, 2.53, 0.36);
      const [lx, lz] = [x + 1.05, B.d / 2 + 0.4];
      if (B.kind) B.light(lx, 2.3, lz);
    }
  },
  roofing(B) {
    B.K.roof.cur = (B.L.roof === 'thatch' ? 'tiles' : B.L.roof) + ':0';
    return { k: B.K.roof, c: B.C.roof, o: { slope: true, uv: 1.7, jitter: 0.04 } };
  },
  // a slab of stone on each step; on the topmost a ball
  cap(B, put, x, y, w, last) {
    put(B.K.stone, P.box(w + 0.16, 0.16, 0.58), mix(B.L.stone, '#ffffff', 0.2), x, y + 0.04, 0, null, { uv: 1.5 });
    if (last && x > 0 && !B.lite) put(B.K.stone, P.ball(0.24, 10, 8), mix(B.L.stone, '#ffffff', 0.2), 0, y + 0.36, 0);
  },
  // at the foot and the head of a stair a stone post with a ball on it
  newel(B, put, y, s) {
    const c = mix(B.L.stone, '#ffffff', 0.2);
    put(B.K.stone, P.box(s * 0.9, s * 1.3, s * 0.9), c, 0, y + s * 0.65, 0, null, { uv: 1.5 });
    put(B.K.stone, P.ball(s * 0.45, 10, 8), c, 0, y + s * 1.7, 0);
  },
  edge(B, o) {
    // the ends of the floor beams, all the way round under the storey that leans out
    B.put(B.K.wood, P.box(o.w + 0.1, 0.2, o.d + 0.1), B.C.frame, o.x || 0, o.y - 0.02, o.z || 0, null, { uv: 2 });
    if (B.lite || o.w < 5) return;
    for (const s of [-1, 1])
      for (let i = 0, n = Math.round(o.w / 1.1); i <= n; i++)
        B.put(
          B.K.wood,
          P.box(0.18, 0.2, 0.5),
          B.C.frame,
          (o.x || 0) - o.w / 2 + 0.1 + (i * (o.w - 0.2)) / n,
          o.y - 0.2,
          (o.z || 0) + (s * (o.d - 0.2)) / 2,
          null,
          { uv: 2 },
        );
  },
  /* A round roof of tiles with ribs of wood: over a round room (drum: how far down its wall goes), a pointed hat (spire,
     n sides) or a dome that may be longer than it is wide (rx, rz). */
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      n = o.n || 12,
      at = { x: o.x || 0, z: o.z || 0 },
      rf = skin.roofing(B),
      ring = (t) => (o.spire ? (1 - t) ** 1.25 * (1 + 0.16 * Math.max(0, 1 - t * 6)) : Math.cos((t * Math.PI) / 2) ** 0.8);
    if (o.drum) {
      const wall = skin.wall(B, {});
      B.put(
        wall.k,
        raw(new THREE.CylinderGeometry(1, 1, o.drum, n)).scale(rx * 0.86, 1, rz * 0.86),
        wall.c,
        at.x,
        o.y - o.drum / 2,
        at.z,
        null,
        wall.o,
      );
      const many = B.lite ? 4 : Math.min(26, Math.max(6, Math.round((rx + rz) * 1.7)));
      for (let i = 0; i < many; i++) {
        const a = ((i + 0.5) / many) * Math.PI * 2,
          px = Math.sin(a) * rx * 0.87,
          pz = Math.cos(a) * rz * 0.87,
          put = B.face(at.x + px, at.z + pz, Math.atan2(px / rx ** 2, pz / rz ** 2));
        if (o.drum > 1.7)
          for (let q = 0; q < Math.floor(o.drum / 2.4) || q < 1; q++)
            skin.window(B, put, 0, o.y - o.drum + 1.35 + q * 2.6, 0.5, 1, {});
        beam(
          B,
          B.face(
            at.x + Math.sin(a + Math.PI / many) * rx * 0.88,
            at.z + Math.cos(a + Math.PI / many) * rz * 0.88,
            a + Math.PI / many,
          ),
          0.16,
          o.drum,
          0.12,
          0,
          o.y - o.drum / 2,
          0,
        );
      }
    }
    const R = o.spire ? 7 : 6,
      rings = [];
    for (let i = R; i >= 0; i--)
      rings.push({
        y: o.h * (o.spire ? i / R : Math.sin(((i / R) * Math.PI) / 2)),
        rx: Math.max(0.02, ring(i / R) * rx),
        rz: Math.max(0.02, ring(i / R) * rz),
      });
    B.put(
      rf.k,
      loft(rings, { seg: n, exact: n < 6, bottom: true }),
      rf.c,
      at.x,
      o.y,
      at.z,
      null,
      Object.assign({}, rf.o, { flat: n < 6 }),
    );
    B.put(
      B.K.wood,
      raw(new THREE.CylinderGeometry(1, 1, 0.2, n)).scale(rx * 1.14, 1, rz * 1.14),
      B.C.frame,
      at.x,
      o.y,
      at.z,
      null,
      { uv: 2 },
    );
    if (!o.spire && !B.lite)
      for (let i = 0; i < 8; i++) {
        // ribs over it
        const a = (i / 8) * Math.PI * 2;
        for (let q = 0; q < 4; q++) {
          const p = [q / 4, (q + 1) / 4].map((t) => [
            Math.sin(a) * ring(t) * rx * 1.01,
            o.h * Math.sin((t * Math.PI) / 2) + 0.04,
            Math.cos(a) * ring(t) * rz * 1.01,
          ]);
          stick(
            B,
            B.K.wood,
            B.C.frame,
            at.x + p[0][0],
            o.y + p[0][1],
            at.z + p[0][2],
            at.x + p[1][0],
            o.y + p[1][1],
            at.z + p[1][2],
            0.14,
          );
        }
      }
  },
  /* A broad ring standing out: boards below, tiles above, and a gallery round its edge with window boxes. cone: a bracket
     drawn in to a point below. */
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0;
    if (o.cone)
      return B.put(
        B.K.wood,
        loft(
          [
            { y: o.h, rx, rz },
            { y: o.h * 0.45, rx: rx * 0.72, rz: rz * 0.72 },
            { y: 0, rx: rx * 0.12, rz: rz * 0.12 },
          ],
          { seg: 12, top: true },
        ),
        B.C.frame,
        x,
        o.y,
        z,
        null,
        { uv: 2 },
      );
    const rf = skin.roofing(B);
    B.put(
      B.K.wood,
      loft(
        [
          { y: 0, rx, rz },
          { y: -o.h * 0.55, rx: rx * 0.55, rz: rz * 0.55 },
        ],
        { seg: 26, bottom: true },
      ),
      mix(B.L.wood, B.C.frame, 0.4),
      x,
      o.y,
      z,
      null,
      { uv: 2 },
    );
    B.put(
      rf.k,
      loft(
        [
          { y: o.h, rx: rx * 0.62, rz: rz * 0.62 },
          { y: o.h * 0.35, rx: rx * 1.02, rz: rz * 1.02 },
          { y: o.h * 0.3, rx: rx * 1.02, rz: rz * 1.02 },
        ],
        { seg: 26, top: true },
      ),
      rf.c,
      x,
      o.y,
      z,
      null,
      rf.o,
    );
    const wall = skin.wall(B, {});
    B.put(
      wall.k,
      raw(new THREE.CylinderGeometry(1, 1, o.h * 0.36, 26)).scale(rx * 0.97, 1, rz * 0.97),
      wall.c,
      x,
      o.y + o.h * 0.16,
      z,
      null,
      wall.o,
    );
    const n = B.lite ? 10 : Math.round((rx + rz) * 1.9);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        px = Math.sin(a) * rx,
        pz = Math.cos(a) * rz,
        put = B.face(x + px, z + pz, a);
      beam(B, put, 0.16, o.h * 0.42, 0.16, 0, o.y + o.h * 0.16, 0);
      stick(B, B.K.wood, B.C.frame, x + px * 0.97, o.y, z + pz * 0.97, x + px * 0.55, o.y - o.h * 0.55, z + pz * 0.55, 0.14);
      if (!B.lite && i % 2) {
        put(B.K.wood, P.box(0.9, 0.18, 0.24), B.C.frame, 0, o.y + 0.02, 0.18);
        for (const q of [-0.28, 0, 0.28]) {
          put(B.K.plain, P.blob(0.12), '#5a9040', q, o.y + 0.17, 0.2, null, { ink: 0 });
          put(B.K.plain, P.blob(0.08), B.C.flowers[(i + (q > 0)) % B.C.flowers.length], q, o.y + 0.29, 0.22, null, { ink: 0 });
        }
      }
    }
  },
  // their sign, s across, as flat pieces one over another [[geometry, colour]...]: a lozenge parted down the middle
  motif(B, s) {
    const q = s / 2,
      half = (e, k) => plate(e > 0 ? [[0, -q * k], [q * 0.8 * k, 0], [0, q * k]] : [[0, q * k], [-q * 0.8 * k, 0], [0, -q * k]], 0.012); // prettier-ignore
    return [
      [plate([[0, -q], [q * 0.8, 0], [0, q], [-q * 0.8, 0]]), B.C.id === 'neon' ? '#d8d4ee' : '#f6f0de'], // prettier-ignore
      [half(1, 0.8), B.C.door],
      [half(-1, 0.8), B.C.frame],
    ];
  },
  // a post with its foot and two brackets; leaning, if its head stands elsewhere (x1, z1)
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1;
    stick(B, B.K.wood, B.C.frame, o.x, o.y0, o.z, x1, o.y1, z1, o.r * 1.8);
    if (o.y0 < 0.5) B.put(B.K.stone, P.box(o.r * 3.4, 0.4, o.r * 3.4), B.L.stone, o.x, o.y0 + 0.2, o.z, null, { uv: 1.2 });
    if (!B.lite && x1 === o.x)
      for (const s of [-1, 1])
        B.put(B.K.wood, P.box(0.13, 0.9, 0.13), B.C.frame, o.x + s * 0.36, o.y1 - 0.4, o.z, { rz: -s * 0.75 }, { uv: 2 });
  },
  // a buttress of beams and plaster, standing in the plane along ry
  fin(B, o) {
    const s = o.w,
      h = o.h * 0.8,
      put = B.face(o.x, o.z, o.ry || 0),
      wall = skin.wall(B, {}),
      n = 4;
    for (let i = 0; i < n; i++) {
      // stepped, as their gables are
      const w = s * (1 - i / n);
      put(wall.k, P.box(w, h / n, 0.4), wall.c, s / 2 - w / 2, o.y + ((i + 0.5) * h) / n, 0, null, wall.o);
      for (const q of [-1, 1]) {
        beam(B, put, w, 0.18, 0.1, s / 2 - w / 2, o.y + ((i + 1) * h) / n - 0.1, q * 0.2);
        beam(B, put, 0.18, h / n, 0.1, s / 2 - w + 0.09, o.y + ((i + 0.5) * h) / n, q * 0.2);
      }
      skin.cap(B, put, s / 2 - w + s / n / 2, o.y + ((i + 1) * h) / n, s / n, false);
    }
  },
  // a street lamp: a straight post, an iron arm to either side, two lanterns polished this morning
  lamp(B, x, z) {
    B.put(B.K.stone, P.box(0.5, 0.36, 0.5), B.L.stone, x, 0.18, z, null, { uv: 1 });
    B.put(B.K.wood, P.box(0.17, 3.2, 0.17), B.C.frame, x, 1.7, z, null, { uv: 1.4 });
    B.put(B.K.plain, P.box(1.2, 0.07, 0.07), IRON, x, 3.12, z);
    B.put(B.K.plain, P.ball(0.1, 8, 6), B.C.metal, x, 3.38, z, null, { gloss: 0.7 });
    for (const s of [-1, 1]) {
      B.put(B.K.glow, P.box(0.24, 0.34, 0.24), B.C.light, x + s * 0.52, 2.78, z);
      B.put(B.K.plain, P.cone(0.26, 0.2, 4), IRON, x + s * 0.52, 3.04, z, { ry: Math.PI / 4 });
      if (!B.lite)
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            B.put(B.K.plain, P.box(0.03, 0.36, 0.03), IRON, x + s * 0.52 + a * 0.13, 2.78, z + b * 0.13, null, { ink: 0 });
      B.light(x + s * 0.52, 2.78, z);
    }
  },
  // a weathercock
  finial(B, x, y, z, s) {
    const g = B.C.metal;
    B.put(B.K.plain, P.cyl(0.03 * s, 0.06 * s, 1.5 * s, 6), IRON, x, y + 0.6 * s, z);
    B.put(B.K.plain, P.ball(0.17 * s, 10, 8), g, x, y + 0.35 * s, z, null, { gloss: 0.7 });
    if (B.lite) return;
    B.put(
      B.K.plain,
      sculpt(10, 7, (a, b, c) => [a * 0.42 * s, (b * 0.26 + 0.12 * Math.abs(a)) * s, c * 0.05 * s]),
      g,
      x,
      y + 1.5 * s,
      z,
      null,
      { gloss: 0.7 },
    );
    B.put(B.K.plain, P.cone(0.2 * s, 0.4 * s, 4), g, x - 0.44 * s, y + 1.72 * s, z, { rz: 0.7 }, { gloss: 0.7 });
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
    if (id === 'hall')
      for (const s of [-1, 1]) {
        const put = B.face(B.doorX + s * 1.9, B.d / 2 + 0.95, 0);
        banner(B, put, 0, B.H0 + 3.1, B.C.cloth[(s + 1) / 2], 0.9, 2.9);
      }
  },
};
// a long banner on a pole that stands out from the wall
function banner(B, put, x, y, col, w, h) {
  put(B.K.wood, P.box(w + 0.3, 0.09, 0.09), B.C.frame, x, y, 0.05);
  put(B.K.plain, P.box(w, h, 0.03), col, x, y - h / 2, 0.05, null, { edge: 0 });
  put(
    B.K.plain,
    P.box(w * 0.42, w * 0.42, 0.05),
    mix(col, '#fff4d8', 0.75),
    x,
    y - h * 0.38,
    0.05,
    { rz: Math.PI / 4 },
    { ink: 0 },
  );
}
// the gable's own face: beams and three windows, in the shape of the roof
function loftFace(B, f, m) {
  const { put, len } = f,
    { y, h } = m;
  for (const t of [0.04, 0.36, 0.66]) {
    const w = len * (1 - t) - 0.5;
    beam(B, put, w, 0.2, 0.1, 0, y + h * t, 0.03);
    if (B.lite) continue;
    for (const s of [-1, 1]) if (t < 0.6) beam(B, put, 0.16, h * 0.31, 0.09, s * w * 0.36, y + h * (t + 0.16), 0.03, s * 0.42);
  }
  if (len > 5)
    for (const s of [-1, 1]) skin.window(B, put, s * len * 0.13, y + h * 0.2, 0.7, h * 0.2, { shutter: !m.great && len > 7 });
  skin.window(B, put, 0, y + h * 0.5, 0.62, h * 0.18, {});
}
function leaf(B, put, x, z) {
  put(B.K.wood, P.box(1.2, 2.3, 0.09), B.C.door, x, 1.25, z, null, { uv: 1.1 });
  if (B.lite) return;
  for (const q of [0.55, 1.95]) put(B.K.plain, P.box(1.05, 0.08, 0.03), IRON, x, q, z + 0.06);
  put(B.K.plain, P.box(0.5, 0.5, 0.03), mix(B.C.door, '#ffffff', 0.35), x, 1.28, z + 0.055, { rz: Math.PI / 4 }, { ink: 0 });
  put(B.K.plain, new THREE.TorusGeometry(0.07, 0.018, 5, 10), IRON, x + 0.44, 1.1, z + 0.075);
}
export { banner, bones, clock, off, skin, steps };
export { town } from './burghers-town.js';
