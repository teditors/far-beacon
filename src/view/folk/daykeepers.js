/* The daykeepers (commission 14), after Mexica building at its height: platforms in steps, broad stairs, painted stucco,
   carved serpents, crests and feather standards. From a mile away: a flight of stairs into the sky with two bright houses at
   the top of it. Up close: flat roofs with stepped teeth, red bands with rows of discs, cloth for doors, and over every door
   the sign of a day (glyph.js).
   bones: the shapes; skin: what they are made of. See frame.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { R, V } from '../ctx.js';
import { Q } from '../quality.js';
import { loft, sculpt } from '../shape.js';
import { plate, slab } from './cut.js';
import { flight, stage } from './flight.js';
import { gable } from './gable.js';
import { glyph } from './glyph.js';
import { stick } from './stick.js';
import { crown, perch } from './cats.js';
import { mix, tone } from './colour.js';

/* ---------- bones ---------- */
// a flat roof w by d at y: a lip round it and the skin's caps in a row on its edges. gap: [x0, x1] left open at the front
function flat(B, { x, z, y, w, d, gap, sides }) {
  B.skin.edge(B, { x, z, y: y + 0.02, w, d });
  const step = Q.lite ? 3 : B.lite ? 2.2 : 1.05;
  for (const [id, len, ry, ox, oz] of [
    ['f', w, 0, 0, d / 2],
    ['b', w, Math.PI, 0, -d / 2],
    ['r', d, Math.PI / 2, w / 2, 0],
    ['l', d, -Math.PI / 2, -w / 2, 0],
  ]) {
    if (sides && !sides.includes(id)) continue;
    const put = B.face(x + ox * 0.97, z + oz * 0.97, ry),
      n = Math.max(2, Math.round(len / step));
    for (let i = 0; i < n; i++) {
      const at = -len / 2 + ((i + 0.5) * len) / n;
      if (id === 'f' && gap && x + at > gap[0] && x + at < gap[1]) continue;
      B.skin.cap(B, put, at, y + 0.1, 0.62, false);
    }
  }
}
// a room on a roof with a tall painted crest standing on it
function shrine(B, { x, z, y, w, d, h, crest }) {
  B.mass({ x, z, y, w, h, d, bare: !crest });
  B.skin.edge(B, { x, z, y: y + h, w: w + 0.1, d: d + 0.1 });
  const doorway = B.face(x, z + d / 2, 0);
  doorway(B.K.plain, P.box(w * 0.36, h * 0.72, 0.06), '#1c1620', 0, y + h * 0.36, 0.03, null, { ink: 0 });
  if (!crest) return y + h;
  B.mass({ x, z: z - d * 0.06, y: y + h + 0.1, w: w * 0.92, h: crest, d: d * 0.42, bare: true, crest: true });
  flat(B, { x, z: z - d * 0.06, y: y + h + crest + 0.1, w: w * 0.92, d: d * 0.42, sides: 'fb' });
  return y + h + crest + 0.8;
}
const bones = {
  house(B) {
    const { r, kind, w, d, H0 } = B,
      shape = kind === 'inn' ? 1 : kind === 'shop' ? 0 : Math.floor(r() * 3), // 0 rooms in steps, 1 a roof court, 2 a small platform
      side = r() < 0.5 ? -1 : 1;
    B.mass({ y: 0, w, h: H0, d, ground: true });
    let top;
    if (shape === 0) {
      // a room on the roof, a smaller one on that, and stairs along the front from each to the next
      const w1 = w * 0.62,
        d1 = d * 0.66,
        x1 = side * (w - w1) * 0.5 * 0.86,
        z1 = -(d - d1) * 0.5 * 0.8,
        w2 = w1 * 0.55,
        d2 = d1 * 0.6,
        x2 = x1 + side * (w1 - w2) * 0.4,
        z2 = z1 - (d1 - d2) * 0.4;
      flat(B, { x: 0, z: 0, y: H0, w, d });
      B.mass({ x: x1, z: z1, y: H0, w: w1, h: 2.7, d: d1 });
      flat(B, { x: x1, z: z1, y: H0 + 2.7, w: w1, d: d1 });
      B.mass({ x: x2, z: z2, y: H0 + 2.7, w: w2, h: 2.4, d: d2 });
      flat(B, { x: x2, z: z2, y: H0 + 5.1, w: w2, d: d2 });
      flight(B, { x: x1 - side * w1 * 0.3, w: 1.2, y0: H0, z0: z1 + d1 / 2 + 1.5, y1: H0 + 2.7, z1: z1 + d1 / 2 - 0.1, s: 0.6 });
      garden(B, -side * w * 0.36, -d * 0.2, H0, w * 0.2, d * 0.42);
      top = H0 + 5.7;
      if (r() < 0.6 || kind) B.skin.finial(B, x2, H0 + 5.1, z2, 0.8);
      crown(B, x2, H0 + 5.2, z2 + d2 * 0.3, w2 * 0.36, 1.1);
      perch(B, -side * w * 0.3, H0 + 0.35, d * 0.44);
    } else if (shape === 1) {
      // two rooms with a roof on pillars between them, open to the street
      const q = w * 0.29,
        dd = d * 0.8,
        h = 2.8;
      flat(B, { x: 0, z: 0, y: H0, w, d, sides: 'fb' });
      for (const s of [-1, 1]) {
        const hh = h + (s === side ? 1 : 0);
        B.mass({ x: s * (w / 2 - q / 2 - 0.2), z: -d * 0.05, y: H0, w: q, h: hh, d: dd });
        flat(B, { x: s * (w / 2 - q / 2 - 0.2), z: -d * 0.05, y: H0 + hh, w: q, d: dd });
      }
      const span = w - 2 * q - 0.4;
      B.mass({ x: 0, z: -d * 0.3, y: H0, w: span, h, d: d * 0.3, only: 'fb' });
      B.skin.edge(B, { x: 0, z: -d * 0.12, y: H0 + h + 0.05, w: span + 0.3, d: d * 0.66 });
      for (let i = 0, n = Math.max(2, Math.round(span / 1.7)); i <= n; i++)
        B.skin.leg(B, { x: -span / 2 + 0.3 + (i * (span - 0.6)) / n, z: d * 0.17, y0: H0, y1: H0 + h, r: 0.17 });
      garden(B, 0, d * 0.34, H0, span * 0.7, 0.9);
      B.skin.finial(B, side * (w / 2 - q / 2), H0 + h + 1, -d * 0.05, 0.85);
      crown(B, side * (w / 2 - q / 2 - 0.2), H0 + h + 1.1, d * 0.2, q * 0.34, 1.1);
      perch(B, -side * (w / 2 - q / 2 - 0.2), H0 + h + 0.35, d * 0.28);
      top = H0 + h + 2;
    } else {
      // a small platform: two stages, a stair, and one room with its crest
      const y1 = H0 + 3.4,
        fr = d * 0.17;
      flat(B, { x: 0, z: 0, y: H0, w, d, gap: [-1.7, 1.7] });
      stages(B, { y: H0, w: w * 0.8, d: d * 0.92, z: 0, n: 2, h: 1.7, side: w * 0.07, front: fr, back: d * 0.03 });
      flight(B, { x: 0, w: 1.9, y0: H0, z0: d * 0.46 + 0.35, y1, z1: d * 0.46 - 2 * fr, s: 0.8 });
      top = shrine(B, { x: 0, z: -d * 0.2, y: y1, w: w * 0.42, d: d * 0.36, h: 2.3, crest: 1.7 });
      if (kind || r() < 0.4) B.skin.finial(B, 0, top - 0.6, -d * 0.2, 0.8);
      crown(B, 0, top - 0.6, -d * 0.2, w * 0.15, 1.2);
      perch(B, side * w * 0.4, H0 + 0.35, d * 0.44);
    }
    return top;
  },
  great(B) {
    // the stair into the sky: four stages over the hall, one broad double stair up the front, two houses at the top
    const { w, d, H0 } = B,
      n = 4,
      h = 2.6,
      top = H0 + n * h,
      fr = d * 0.115,
      side = w * 0.058;
    B.mass({ y: 0, w, h: H0, d, ground: true, great: true });
    flat(B, { x: 0, z: 0, y: H0, w, d, gap: [-w * 0.3, w * 0.3] });
    stages(B, { y: H0, w: w * 0.96, d: d * 0.96, z: 0, n, h, side, front: fr, back: d * 0.02 });
    const z0 = d * 0.48 + 0.75,
      z1 = d * 0.48 - n * fr,
      each = w * 0.2;
    for (const s of [-1, 1]) flight(B, { x: s * (each / 2 + 0.24), w: each, y0: H0, z0, y1: top, z1, s: 1.1 });
    const deep = d * 0.96 - n * fr - n * d * 0.02,
      wide = w * 0.96 - 2 * n * side,
      z = z1 - deep * 0.55;
    B.great = true;
    let peak = 0;
    for (const s of [-1, 1]) {
      const wall = B.C.wall;
      if (B.C.id !== 'chalk') B.C.wall = mix(wall, B.C.cloth[s > 0 ? 0 : 2 % B.C.cloth.length], 0.72);
      peak = shrine(B, { x: s * wide * 0.26, z, y: top, w: wide * 0.44, d: deep * 0.62, h: 2.9, crest: 3.2 });
      B.C.wall = wall;
      B.skin.finial(B, s * wide * 0.47, top, z1 - 0.7, 1.35);
    }
    // (an ear on each of the two houses, in Super Feline Mode)
    crown(B, 0, peak - 0.7, z, wide * 0.26, 2.6);
    for (const s of [-1, 1]) perch(B, s * w * 0.42, H0 + 0.35, d * 0.44);
    // the fire that is never let out, between the two houses
    B.skin.lamp(B, 0, z1 - 0.8, top);
    B.smoke(0, top + 2.6, z1 - 0.8);
    return peak;
  },
};
// n stages one on another; each draws in by `side` at the sides, `front` and `back`
function stages(B, { y, w, d, z, n, h, side, front, back }) {
  for (let i = 0; i < n; i++) {
    const w0 = w - 2 * side * i,
      d0 = d - (front + back) * i,
      zz = z - ((front - back) / 2) * i,
      lean = 0.34;
    stage(B, { y: y + i * h, h: h - 0.5, w0, d0, z0: zz, w1: w0 - lean * 2, d1: d0 - lean * 2, z1: zz });
    // the panel that stands upright over the slope, painted
    B.mass({ x: 0, z: zz, y: y + (i + 1) * h - 0.62, w: w0 - 0.3, h: 0.6, d: d0 - 0.3, band: true, bare: true });
    B.skin.edge(B, { x: 0, z: zz, y: y + (i + 1) * h, w: w0 - 0.1, d: d0 - 0.1 });
  }
}
// green things in a long box on a roof
function garden(B, x, z, y, w, d) {
  if (B.lite || w < 0.8) return;
  B.put(B.K.stone, P.box(w, 0.4, d), B.L.stone, x, y + 0.2, z, null, { uv: 1.6 });
  for (let i = 0, n = Math.min(9, Math.round((w * d) / 0.4) + 3); i < n; i++) {
    const a = x + (((i * 0.618) % 1) - 0.5) * (w - 0.5),
      b = z + (((i * 0.382 + 0.2) % 1) - 0.5) * (d - 0.4),
      q = 0.3 + (i % 3) * 0.09;
    B.put(
      B.K.plain,
      sculpt(7, 5, (p, t, s) => [p * q, t * q * 1.2, s * q]),
      B.L.snow ? '#a8bcc0' : ['#4f8a3c', '#6aa044', '#3f7a48'][i % 3],
      a,
      y + 0.55,
      b,
      null,
      { ink: 0 },
    );
    if (i % 2) B.put(B.K.plain, P.blob(0.1), B.C.flowers[i % 3], a + 0.1, y + 0.6 + q, b + 0.1, null, { ink: 0 });
  }
}

/* ---------- skin ---------- */
const none = { edge: 0, ink: 0 };
const pale = (B) => (B.C.id === 'neon' ? '#8a86b8' : mix('#fbf4e4', B.C.wall, 0.15));
// the colour this house is banded with: its own, unless that would not show on its wall
function paint(B) {
  if (B.paint) return B.paint;
  const far = (a, b) => {
    const p = new THREE.Color(a),
      q = new THREE.Color(b);
    return Math.abs(p.r - q.r) + Math.abs(p.g - q.g) + Math.abs(p.b - q.b);
  };
  return (B.paint = [B.C.shutter, B.C.cloth[0], B.C.trim, B.C.frame].find((c) => far(c, B.C.wall) > 0.42) || B.C.frame);
}
// what is painted shines by itself where the palette has light in it (neon)
const lit = (B) => (B.C.glow ? B.K.neon : B.K.plain);
const second = (B) => B.C.cloth[1] === paint(B) ? B.C.cloth[0] : B.C.cloth[1]; // prettier-ignore
const ring = (r, t, n) =>
  Q.label === 'High'
    ? raw(P.cyl(r, r, t, n || 12)).rotateX(Math.PI / 2)
    : raw(new THREE.CircleGeometry(r, n || (Q.lite ? 6 : 10))).translate(0, 0, t / 2);
// a band along a face, broken at the door
function along(f, gap, each) {
  if (f.door === null || !gap) return each(0, f.len);
  for (const [p, q] of [
    [-f.len / 2, f.door - gap],
    [f.door + gap, f.len / 2],
  ])
    if (q - p > 0.05) each((p + q) / 2, q - p);
}
// a stepped fret: three stairs and a hook, s across; e: which way it climbs
function fret(B, put, x, y, s, c, e) {
  const u = s / 5;
  for (const [a, b, w, h] of [
    [-2, 0, 1, 1],
    [-1, 0.5, 1, 2],
    [0, 1, 1, 3],
    [1.5, 2.5, 2, 0.8],
    [2.1, 1.7, 0.8, 1.2],
  ])
    put(lit(B), P.box(w * u, h * u, 0.05), c, x + e * a * u, y + b * u, 0.03, null, none);
}
const skin = {
  wall(B, m) {
    B.K.wall.cur = 'plaster:0';
    return { k: B.K.wall, c: B.C.wall, o: { uv: 3, jitter: 0.02 } };
  },
  tread: (B) => ({ k: B.K.stone, c: mix(pale(B), B.L.stone, 0.35), o: { uv: 2, jitter: 0.03 } }),
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m,
      { K, C } = B,
      c = paint(B);
    if (m.gable) {
      skin.window(B, put, 0, y + h * 0.36, Math.min(1, len * 0.2), 0.9, {});
      return;
    }
    // discs in a row on a band: the sign of something precious
    const discs = (yy, hh, col, dot) => {
      put(K.plain, P.box(len + 0.05, hh, 0.09), col, 0, yy, 0.02, null, { edge: 0, ink: 0.5 });
      if (B.lite) return;
      const n = Math.max(2, Math.round(len / (hh * 2.1)));
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + ((i + 0.5) * len) / n;
        put(lit(B), ring(hh * 0.33, 0.05), dot, x, yy, 0.075, null, none);
        put(K.plain, ring(hh * 0.15, 0.07), col, x, yy, 0.075, null, none);
      }
    };
    if (m.band) return discs(y + h / 2, h * 0.86, c, pale(B));
    if (m.crest) {
      put(K.plain, P.box(len * 0.98, 0.16, 0.08), pale(B), 0, y + h * 0.16, 0.03, null, none);
      discs(y + h * 0.44, h * 0.3, second(B), pale(B));
      put(K.plain, P.box(len * 0.98, 0.16, 0.08), pale(B), 0, y + h * 0.72, 0.03, null, none);
      return;
    }
    // a red foot to the wall, that leans out a little where it stands on the ground
    const foot = m.ground ? 1.05 : 0.5;
    along(f, 1, (x, l) => {
      if (m.ground)
        put(
          K.wall,
          raw(
            slab(
              [
                [0, 0],
                [0.3, 0],
                [0.06, foot],
                [0, foot],
              ],
              l + (f.door === null ? 0.5 : 0.02),
            ),
          ).rotateY(-Math.PI / 2),
          c,
          x,
          0,
          0,
          null,
          { uv: 3, edge: 0 },
        );
      else put(K.plain, P.box(l + 0.04, foot, 0.06), c, x, y + foot / 2, 0.01, null, none);
      put(lit(B), P.box(l + 0.04, 0.09, 0.08), second(B), x, y + foot + 0.05, 0.03, null, none);
    });
    if (m.bare) {
      if (!B.lite) for (const s of [-1, 1]) fret(B, put, s * len * 0.24, y + h * 0.45, Math.min(1.3, len * 0.3), c, s);
      return;
    }
    if (h > 2.2) discs(y + h - 0.32, 0.42, c, pale(B));
    const n = Math.max(1, Math.round(len / 2.7)),
      bay = len / n;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay;
      if (f.door !== null && Math.abs(x - f.door) < 1.9) continue;
      if ((i + (m.ground ? 0 : 1)) % 2 && !B.lite && bay > 1.7) fret(B, put, x, y + h * 0.48, 1.05, second(B), i % 4 ? 1 : -1);
      else skin.window(B, put, x, y + (m.ground ? 1.9 : h * 0.55), 0.62, 0.78, {});
    }
  },
  window(B, put, x, y, w, h) {
    put(B.K.glass, P.box(w, h, 0.05), '#ffc266', x, y, 0.02);
    if (B.lite) return;
    // a painted frame, wider at its foot, with one bar
    const c = paint(B);
    for (const s of [-1, 1]) put(B.K.plain, P.box(0.13, h + 0.12, 0.11), c, x + s * (w / 2 + 0.06), y, 0.04, null, { edge: 0 });
    put(B.K.plain, P.box(w + 0.42, 0.14, 0.13), c, x, y + h / 2 + 0.07, 0.04, null, { edge: 0 });
    put(B.K.plain, P.box(w + 0.56, 0.12, 0.17), pale(B), x, y - h / 2 - 0.05, 0.05, null, { edge: 0 });
    // no pane in it: poles across the dark, and a mat rolled up under the lintel
    for (const s of [-1, 0, 1]) put(B.K.wood, P.box(0.085, h, 0.06), B.L.wood, x + s * w * 0.29, y, 0.05, null, { ink: 0 });
    put(B.K.plain, P.box(w * 0.98, h * 0.24, 0.12), second(B), x, y + h * 0.38, 0.06, null, { edge: 0 });
  },
  door(B, put, x, m) {
    // no door: a woven cloth, let down when they are out and drawn aside when they are in; over it, the sign of a day
    const { K, C } = B,
      w = 1.2,
      c = paint(B),
      cloth = (B.kind === 'elder' && C.door) || C.cloth[Math.floor(Math.abs(B.b.cx * 3 + B.b.cz)) % C.cloth.length],
      band = cloth === second(B) ? c : second(B);
    if (B.b.open) {
      // drawn to one side, gathered with a cord
      put(
        K.cloth,
        loft(
          [
            { y: 2.36, rx: 0.34, rz: 0.07, x: 0.06 },
            { y: 1.5, rx: 0.24, rz: 0.08, x: 0.02 },
            { y: 1.15, rx: 0.1, rz: 0.07 },
            { y: 0.8, rx: 0.17, rz: 0.09 },
            { y: 0.12, rx: 0.2, rz: 0.1 },
          ],
          { seg: 14, fold: (a) => 1 + 0.12 * Math.sin(a * 7) },
        ),
        cloth,
        x - w / 2 - 0.36,
        0,
        0.36,
        null,
        { edge: 0 },
      );
      put(K.plain, P.cyl(0.12, 0.12, 0.08, 10), band, x - w / 2 - 0.36, 1.15, 0.36, null, { ink: 0 });
    } else {
      put(K.cloth, P.box(w, 2.3, 0.05), cloth, x, 1.22, 0.05, null, { edge: 0 });
      if (!B.lite)
        for (const [yy, hh] of [
          [2.05, 0.1],
          [1.85, 0.05],
          [0.62, 0.22],
          [0.4, 0.06],
        ])
          put(K.plain, P.box(w, hh, 0.02), band, x, yy, 0.085, null, none);
    }
    for (const s of [-1, 1]) {
      put(K.stone, P.box(0.44, 2.42, 0.4), pale(B), x + s * (w / 2 + 0.22), 1.21, 0.1, null, { uv: 1.8 });
      if (!B.lite)
        for (const yy of [0.32, 1.2, 2.08]) put(K.plain, P.box(0.45, 0.24, 0.42), c, x + s * (w / 2 + 0.22), yy, 0.1, null, none);
    }
    put(K.wood, P.box(w + 1.2, 0.26, 0.48), B.L.wood, x, 2.54, 0.1, null, { uv: 1.6 });
    put(K.stone, P.box(1.9, 0.12, 0.7), B.L.stone, x, 0.06, 0.4, null, { uv: 1.4 });
    if (m && m.ground) daySign(B, put, x, B.kind === 'elder' ? 3.12 : 3.02, 0.3);
    if (B.kind) B.light(x, 2.4, B.d / 2 + 0.6);
  },
  roofing(B) {
    B.K.roof.cur = 'thatch:0';
    return {
      k: B.K.roof,
      c: mix(B.C.roof, '#c8a868', B.C.id === 'earth' ? 0.55 : 0.12),
      o: { slope: true, uv: 1.7, jitter: 0.05 },
    };
  },
  // a tooth of the roof: three steps up to a point. On the topmost of a gable, a disc
  cap(B, put, x, y, w, last) {
    const s = Math.min(w, 0.7),
      c = pale(B),
      k = B.K.wall;
    if (w > 0.75) put(B.K.stone, P.box(w + 0.1, 0.14, 0.5), c, x, y + 0.02, 0, null, { uv: 2 });
    put(k, P.box(s, s * 0.42, 0.3), c, x, y + s * 0.21, 0, null, { edge: 0 });
    if (!Q.lite) put(k, P.box(s * 0.62, s * 0.36, 0.3), c, x, y + s * 0.58, 0, null, { edge: 0 });
    if (!B.lite) put(k, P.box(s * 0.26, s * 0.3, 0.3), paint(B), x, y + s * 0.9, 0, null, { edge: 0 });
    if (last && x > 0) put(B.K.plain, ring(0.36, 0.2, 16), second(B), 0, y + 0.9, 0);
  },
  edge(B, o) {
    B.put(B.K.stone, P.box(o.w + 0.36, 0.2, o.d + 0.36), pale(B), o.x || 0, o.y + 0.02, o.z || 0, null, { uv: 2.4 });
    if (!B.lite) B.put(B.K.plain, P.box(o.w + 0.2, 0.1, o.d + 0.2), paint(B), o.x || 0, o.y - 0.13, o.z || 0, null, none);
  },
  // a round platform in rings, each smaller than the one under it; spire: a tall hat of thatch
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      seg = B.lite ? 10 : 24,
      cyl = (k, c, q, h, y, opts, q2) =>
        B.put(k, raw(new THREE.CylinderGeometry(q2 || q, q, h, seg)).scale(rx, 1, rz), c, x, y, z, null, opts);
    if (o.drum) {
      const wall = skin.wall(B, {});
      cyl(wall.k, wall.c, 0.92, o.drum, o.y - o.drum / 2, wall.o);
      cyl(B.K.plain, paint(B), 0.945, Math.min(0.7, o.drum * 0.3), o.y - o.drum + Math.min(0.35, o.drum * 0.15), none);
      cyl(B.K.plain, second(B), 0.945, 0.12, o.y - o.drum * 0.62, none);
      const many = B.lite ? 5 : Math.max(8, Math.round((rx + rz) * 1.7));
      for (let i = 0; i < many; i++) {
        const a = (i / many) * Math.PI * 2,
          px = Math.sin(a) * rx * 0.925,
          pz = Math.cos(a) * rz * 0.925,
          put = B.face(x + px, z + pz, Math.atan2(px / rx ** 2, pz / rz ** 2));
        if (o.drum > 1.6 && i % 2 === 0)
          for (let q = 0; q < Math.max(1, Math.floor(o.drum / 2.8)); q++)
            skin.window(B, put, 0, o.y - 0.95 - q * 2.7, 0.5, 0.7, {});
        else put(B.K.plain, ring(0.17, 0.06), pale(B), 0, o.y - Math.min(0.5, o.drum * 0.4), 0.02, null, none);
      }
    }
    if (o.spire) {
      const rf = skin.roofing(B);
      B.put(
        rf.k,
        loft(
          [1, 0.8, 0.6, 0.4, 0.2, 0].map((t) => ({ y: o.h * t, rx: rx * (1.12 * (1 - t) ** 0.85 + 0.02), rz: rz * (1.12 * (1 - t) ** 0.85 + 0.02) })), // prettier-ignore
          { seg, bottom: true },
        ),
        rf.c,
        x,
        o.y,
        z,
        null,
        rf.o,
      );
      cyl(B.K.plain, paint(B), 1.13, 0.2, o.y + 0.05, { edge: 0 });
      return;
    }
    const n = 4;
    for (let i = 0; i < n; i++) {
      const q = Math.cos((i / n) * 1.35) * 1.02,
        h = o.h / n;
      cyl(B.K.wall, i % 2 ? pale(B) : B.C.wall, q, h, o.y + h * (i + 0.5), { edge: 0.6 }, q * 0.94);
      if (!B.lite) cyl(B.K.plain, i % 2 ? second(B) : paint(B), q * 0.97, 0.12, o.y + h * (i + 1) - 0.04, none);
    }
  },
  // a great round stone, carved: rays, rings, and dots about its rim
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      R4 = (y, k) => ({ y, rx: rx * k, rz: rz * k });
    if (o.cone)
      return B.put(B.K.stone, loft([R4(o.h, 1), R4(o.h * 0.66, 0.96), R4(o.h * 0.6, 0.72), R4(o.h * 0.3, 0.68), R4(o.h * 0.26, 0.4), R4(0, 0.3)], { seg: 14, top: true, bottom: true }), pale(B), x, o.y, z, null, { uv: 2 }); // prettier-ignore
    const ringAt = (k, h, y, c, kit, opt) =>
      B.put(
        kit,
        raw(new THREE.CylinderGeometry(1, 1, h, B.lite ? 14 : 36)).scale(rx * k, 1, rz * k),
        c,
        x,
        o.y + y,
        z,
        null,
        opt,
      );
    ringAt(1, o.h * 0.42, 0, mix(B.L.stone, B.C.wall, 0.5), B.K.stone, { uv: 2.4 });
    ringAt(0.82, o.h * 0.3, o.h * 0.34, pale(B), B.K.stone, { uv: 2.4 });
    ringAt(0.66, o.h * 0.26, o.h * 0.6, B.C.wall, B.K.stone, { uv: 2.4 });
    ringAt(0.72, o.h * 0.4, -o.h * 0.36, pale(B), B.K.stone, { uv: 2.4 });
    ringAt(1.012, o.h * 0.2, 0, paint(B), B.K.plain, none);
    const n = B.lite ? 8 : Math.round((rx + rz) * 1.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        px = Math.sin(a) * rx * 1.01,
        pz = Math.cos(a) * rz * 1.01,
        put = B.face(x + px, z + pz, Math.atan2(px / rx ** 2, pz / rz ** 2));
      put(B.K.plain, ring(Math.min(0.26, o.h * 0.13), 0.08), i % 2 ? pale(B) : second(B), 0, o.y, 0.02, null, none);
      if (!B.lite && i % 2)
        B.put(B.K.plain, raw(P.cone(0.3, 0.9, 4)).scale(1, 1, 0.3), paint(B), x + px * 0.9, o.y + o.h * 0.24, z + pz * 0.9, { ry: Math.atan2(px, pz), rx: 1.35 }, none); // prettier-ignore
    }
  },
  // their sign, s across, as flat pieces one over another [[geometry, colour]...]: the day, with steps going up to it all round
  motif(B, s) {
    const q = s / 14,
      stepped = [[7, 3], [5, 3], [5, 5], [3, 5], [3, 7]], // prettier-ignore
      all = [];
    for (let i = 0; i < 4; i++) {
      const c = [1, 0, -1, 0][i],
        n = [0, 1, 0, -1][i];
      for (const [x, y] of stepped) all.push([(x * c - y * n) * q, (x * n + y * c) * q]);
    }
    return [
      [plate(all), pale(B)],
      [new THREE.CircleGeometry(4.2 * q, 16).translate(0, 0, 0.012), paint(B)],
      [new THREE.CircleGeometry(2.1 * q, 12).translate(0, 0, 0.024), pale(B)],
    ];
  },
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1,
      t = o.r * 2.2;
    stick(B, B.K.stone, pale(B), o.x, o.y0, o.z, x1, o.y1, z1, t);
    for (const q of [0.12, 0.5, 0.88])
      B.put(B.K.plain, P.box(t * 1.12, 0.22, t * 1.12), q === 0.5 ? second(B) : paint(B), o.x + (x1 - o.x) * q, o.y0 + (o.y1 - o.y0) * q, o.z + (z1 - o.z) * q, null, none); // prettier-ignore
  },
  // a standard of long feathers on a pole
  finial(B, x, y, z, s) {
    const { K, C } = B;
    B.put(K.wood, P.cyl(0.05 * s, 0.07 * s, 2.3 * s, 7), B.L.wood, x, y + 1.15 * s, z);
    const put = B.face(x, z, 0);
    plumes(B, put, 0, y + 2.1 * s, 0, 1.5 * s, B.lite ? 5 : 9, 1.25);
    put(K.plain, ring(0.3 * s, 0.12, 14), second(B), 0, y + 2.1 * s, 0.08 * s);
    put(K.plain, ring(0.16 * s, 0.16, 12), C.metal, 0, y + 2.1 * s, 0.08 * s, null, { gloss: 0.7 });
  },
  // a fin is a fan of feathers standing on its edge
  fin(B, o) {
    const put = B.face(o.x, o.z, o.ry || 0),
      n = o.swept ? 7 : 5;
    for (let i = 0; i < n; i++) {
      const a = (o.swept ? 0.75 : 0.5) * ((i / (n - 1)) * 2 - (o.swept ? 0.55 : 1)),
        l = o.h * (1 - 0.14 * Math.abs(i - (n - 1) / 2));
      put(B.K.plain, feather(o.w * 0.17, l), B.C.cloth[i % 3], ((i / (n - 1)) * 2 - 1) * o.w * 0.24, o.y, (i % 2) * 0.12, { rz: -a }, {}); // prettier-ignore
      put(B.K.plain, P.box(o.w * 0.03, l * 0.8, 0.2), pale(B), ((i / (n - 1)) * 2 - 1) * o.w * 0.24 + Math.sin(a) * l * 0.42, o.y + Math.cos(a) * l * 0.42, (i % 2) * 0.12, { rz: -a }, none); // prettier-ignore
    }
    put(B.K.stone, P.box(o.w * 0.9, o.h * 0.1, 0.5), pale(B), 0, o.y + o.h * 0.05, 0, null, { uv: 2 });
  },
  // a fire in a bowl on a stepped post
  lamp(B, x, z, y0) {
    const y = y0 || 0;
    B.put(B.K.stone, P.box(0.74, 0.3, 0.74), B.L.stone, x, y + 0.15, z, null, { uv: 1.6 });
    B.put(B.K.stone, P.box(0.46, 1.1, 0.46), pale(B), x, y + 0.85, z, null, { uv: 1.6 });
    B.put(B.K.plain, P.box(0.5, 0.2, 0.5), paint(B), x, y + 1.1, z, null, none);
    B.put(B.K.stone, loft([{ y: 0.42, r: 0.5 }, { y: 0.3, r: 0.46 }, { y: 0, r: 0.2 }], { seg: 12, top: true, bottom: true }), B.L.stone, x, y + 1.38, z, null, { uv: 1.4 }); // prettier-ignore
    for (const [dx, dz, h] of [
      [0, 0, 0.62],
      [0.16, 0.06, 0.4],
      [-0.14, -0.08, 0.44],
    ])
      B.put(B.K.glow, P.cone(0.15, h, 6), B.C.light, x + dx, y + 1.76 + h / 2, z + dz, null, none);
    B.light(x, y + 2.1, z);
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
  },
  // at the foot of a stair a serpent looks out; at its head a block with a disc
  newel(B, put, y, s, foot) {
    if (foot && !B.lite) return serpent(B, put, 0, y, 0.12, s);
    put(B.K.stone, P.box(s * 1.2, s * 1.2, s * 1.2), pale(B), 0, y + s * 0.6, 0, null, { uv: 1.8 });
    if (!B.lite) put(B.K.plain, ring(s * 0.36, 0.08), paint(B), 0, y + s * 0.6, s * 0.6, null, none);
  },
};
// one feather, w across and l long, standing on its foot
const feather = (w, l) =>
  slab(
    [
      [-w * 0.18, 0],
      [w * 0.18, 0],
      [w * 0.5, l * 0.55],
      [w * 0.42, l * 0.86],
      [0, l],
      [-w * 0.42, l * 0.86],
      [-w * 0.5, l * 0.55],
    ],
    0.05,
  );
// a fan of n feathers from (x, y), l long, spread over `wide` to either side
function plumes(B, put, x, y, z, l, n, wide) {
  for (let i = 0; i < n; i++) {
    const a = ((i / (n - 1)) * 2 - 1) * wide,
      c = B.C.cloth[i % 2 ? 1 : 0];
    put(B.K.plain, feather(l * 0.24, l * (1 - 0.2 * Math.abs(a / wide))), c, x, y, z + (i % 2) * 0.03, { rz: -a }, { edge: 0, ink: 0.7 }); // prettier-ignore
  }
}
/* A serpent's head carved in stone and painted, s to its brow, looking out along z: feathers behind it, jaws apart. */
function serpent(B, put, x, y, z, s) {
  const { K, C } = B,
    c = paint(B),
    bone = '#f8f2e2';
  const jaw = (w, h, l) => raw(loft([{ y: l, rx: w * 0.66, rz: h * 0.62, n: 3 }, { y: l * 0.5, rx: w * 0.9, rz: h * 0.92, n: 3 }, { y: 0, rx: w, rz: h, n: 3 }], { seg: 14, top: true, bottom: true })).rotateX(Math.PI / 2); // prettier-ignore
  plumes(B, put, x, y + s * 0.55, z - s * 0.2, s * 1.35, 7, 1.7);
  put(K.stone, jaw(s * 0.62, s * 0.42, s * 1.35), c, x, y + s * 0.95, z, { rx: -0.16 }, { uv: 2 });
  put(K.stone, jaw(s * 0.54, s * 0.2, s * 1.15), c, x, y + s * 0.22, z, { rx: 0.1 }, { uv: 2 });
  put(
    K.plain,
    P.box(s * 0.8, s * 0.32, s * 0.7),
    C.id === 'chalk' ? '#3a3a42' : '#7a1f1c',
    x,
    y + s * 0.48,
    z + s * 0.35,
    null,
    none,
  );
  for (const e of [-1, 1]) {
    put(K.plain, ring(s * 0.21, 0.08), bone, x + e * s * 0.42, y + s * 1.22, z + s * 0.5, { ry: e * 0.5 }, { ink: 0.6 });
    put(K.plain, ring(s * 0.1, 0.12), '#1c1620', x + e * s * 0.43, y + s * 1.22, z + s * 0.52, { ry: e * 0.5 }, none);
    put(
      K.plain,
      raw(P.cone(s * 0.09, s * 0.36, 5)).rotateX(Math.PI),
      bone,
      x + e * s * 0.3,
      y + s * 0.6,
      z + s * 1.2,
      null,
      none,
    );
    put(K.plain, P.ball(s * 0.07, 6, 5), '#1c1620', x + e * s * 0.16, y + s * 1.2, z + s * 1.36, null, none);
    put(
      K.plain,
      P.box(s * 0.09, 0.03, s * 0.55),
      second(B),
      x + e * s * 0.09,
      y + s * 0.36,
      z + s * 1.4,
      { ry: e * 0.22, rx: 0.3 },
      none,
    );
  }
}
/* The sign of the day this house looks toward, over its door: the same day the rules give its people (R.houseDay), which
   is when they eat before it. */
function daySign(B, put, x, y, z) {
  const i = B.b.home && V.S ? R.houseDay(V.S, B.b.home) : Math.floor(Math.abs(B.b.cx * 7 + B.b.cz * 3)) % 20,
    s = 0.72;
  put(B.K.stone, P.box(1.06, 1.06, 0.16), pale(B), x, y, z, null, { uv: 2 });
  put(B.K.plain, P.box(0.9, 0.9, 0.06), paint(B), x, y, z + 0.07, null, none);
  if (Q.lite) return;
  glyph(put, B.K.plain, pale(B), i, x, y, z + 0.11, s, none);
}
export { town } from './daykeepers-town.js';
export { bones, daySign, feather, flat, paint, pale, plumes, ring, second, serpent, skin };
