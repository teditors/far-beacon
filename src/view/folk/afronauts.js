/* The Afronauts (commission 14): they landed. A band's stage of 1975 and the ship it came in. From a mile away: discs on
   legs, domes, and one great ship with its fins up where a town hall ought to be. Up close: chrome, round windows, stripes
   that run round the house, a line of light under everything.
   bones: the shapes; skin: what they are made of. See frame.js. */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt } from '../shape.js';
import { bead, hoop, pane, plate, round, slab, starPts } from './cut.js';
import { stick } from './stick.js';
import { crown, perch } from './cats.js';
import { mix } from './colour.js';
import { oddHas } from './oddlook.js';

/* ---------- bones ---------- */
// four struts: up beside the corners, past the ceiling of the room inside, and then in under the disc
function struts(B, y, rx, rz, r) {
  const up = Math.min(y, B.H0 - 0.2);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = sx * (B.w / 2 + 0.18),
        z = sz * (B.d / 2 + 0.18);
      B.skin.leg(B, { x, z, y0: 0, y1: up, r });
      if (y > up + 0.2) B.skin.leg(B, { x, z, x1: sx * rx * 0.72, z1: sz * rz * 0.72, y0: up, y1: y, r });
    }
}
/* The one hall of theirs that never flew (odd.js): it simply grew here, they say. A round hill of grass over the hall, with
   portholes in it, a tree on top, and washing out. */
function grown(B) {
  const { w, d, K } = B,
    R = Math.max(w, d) / 2 + 1.6,
    y = B.H0,
    green = ['#6b9446', '#5c8440', '#79a252'];
  B.mass({ y: 0, w, h: B.H0, d, ground: true, great: true });
  B.skin.disc(B, { y: y + 0.2, r: R, h: 1.2 });
  const hill = (r, h, y0, c) =>
    B.put(
      K.plain,
      sculpt(B.lite ? 16 : 26, B.lite ? 6 : 10, (a, b, c2) => [a * r, Math.max(0, b) * h, c2 * r]),
      c,
      0,
      y0,
      0,
    );
  hill(R * 0.94, 6.4, y + 0.6, green[0]);
  hill(R * 0.55, 4.4, y + 5, green[1]);
  for (let i = 0; i < (B.lite ? 5 : 9); i++) {
    const a = (i / (B.lite ? 5 : 9)) * Math.PI * 2;
    B.skin.window(B, B.face(Math.sin(a) * R * 0.9, Math.cos(a) * R * 0.9, a), 0, y + 2.4, 1.1, 1, {});
  }
  if (!Q.lite)
    for (let i = 0; i < (B.lite ? 20 : 70); i++) {
      const a = i * 2.4,
        q = Math.sqrt((i + 6) / 80),
        r = R * 0.92 * q;
      B.put(K.plain, P.box(0.2, 0.2, 0.2), B.C.cloth[i % B.C.cloth.length], Math.sin(a) * r, y + 0.7 + (q < 0.56 ? 4.4 + 4.4 * Math.sqrt(1 - (r / (R * 0.55)) ** 2) : 6.4 * Math.sqrt(1 - (r / (R * 0.94)) ** 2)), Math.cos(a) * r, { rx: 0.7, rz: 0.7 }, flat); // prettier-ignore
    }
  // the tree, which has nothing to hide
  const top = y + 9.4;
  B.put(K.wood, P.cyl(0.28, 0.45, 4.4, 8), B.L.wood, 0, top + 2, 0, null, { uv: 1.4 });
  for (const [x, u, z, s] of [
    [0, 5.4, 0, 2.5],
    [1.6, 4.3, 0.6, 1.7],
    [-1.6, 4.5, -0.5, 1.8],
  ])
    B.put(
      K.plain,
      sculpt(10, 7, (a, b, c) => [a * s, b * s * 0.8, c * s]),
      green[s > 2 ? 2 : 0],
      x,
      top + u,
      z,
    );
  return top + 8;
}
const bones = {
  house(B) {
    const { r, kind, w, d } = B,
      shape = kind === 'inn' ? 1 : kind === 'shop' ? 2 : Math.floor(r() * 3), // 0 a saucer, 1 a stack of pods, 2 two bubbles
      y = B.H0 + 0.7,
      rx = w / 2 + 1.25,
      rz = d / 2 + 1.25;
    B.mass({ y: 0, w, h: B.H0, d, ground: true });
    B.skin.disc(B, { y, rx, rz, h: 1.5 });
    struts(B, y - 0.35, rx, rz, 0.15);
    let top;
    if (shape === 0) {
      B.skin.dome(B, { y: y + 2.1, rx: w * 0.34, rz: d * 0.34, h: Math.min(w, d) * 0.3 + 0.6, drum: 1.1 });
      top = y + 2.7 + Math.min(w, d) * 0.3;
      B.skin.finial(B, 0, top, 0, 0.9);
      crown(B, 0, top - 0.75, 0.2, w * 0.17, 1.7);
    } else if (shape === 1) {
      // pods one over another, each smaller
      const q = Math.min(w, d) * 0.34;
      B.skin.dome(B, { y: y + 4, r: q, h: 0.7, drum: 3 });
      B.skin.disc(B, { y: y + 4.3, r: q * 1.55, h: 1 });
      B.skin.dome(B, { y: y + 6.1, r: q * 0.82, h: q * 0.8, drum: 1.4 });
      top = y + 6.1 + q * 0.8;
      B.skin.finial(B, 0, top, 0, 1.1);
      crown(B, 0, top - q * 0.3, 0.1, q * 0.45, 1.4);
    } else {
      const long = w >= d,
        L = long ? w : d,
        q = Math.min(w, d) * 0.3;
      for (const [s, k] of [
        [-1, 1],
        [1, 0.72],
      ]) {
        const a = s * L * 0.2;
        B.skin.dome(B, {
          x: long ? a : 0,
          z: long ? 0 : a,
          y: y + 1.6 + k * 0.9,
          r: q * k + 0.35,
          h: q * k + 0.6,
          drum: 0.8 + k * 0.6,
        });
      }
      B.skin.fin(B, { x: 0, z: 0, ry: long ? 0 : Math.PI / 2, y: y + 0.9, w: L * 0.3, h: 5.4 });
      crown(B, long ? -L * 0.2 : 0, y + 2.9 + q, long ? 0.2 : -L * 0.2, q * 0.5, 1.4);
      top = y + 6.3;
    }
    perch(B, rx * 0.5, y + 0.6, rz * 0.62);
    return top;
  },
  great(B) {
    if (oddHas(B.st.folk, 'grown')) return grown(B);
    // the ship itself: they never moved out of it. It stands on its legs over the hall, as high as a church
    const { w, d } = B,
      y = B.H0 + 3.2,
      rx = w / 2 + 3.4,
      rz = d / 2 + 3.4,
      m = Math.min(w, d);
    B.mass({ y: 0, w, h: B.H0, d, ground: true, great: true });
    // a neck between the hall and the hull
    B.skin.dome(B, { y: y - 0.4, rx: w * 0.36, rz: d * 0.36, h: 0.5, drum: 2.6 });
    B.skin.disc(B, { y, rx, rz, h: 3.4, great: true });
    struts(B, y - 1, rx, rz, 0.34);
    B.skin.dome(B, { y: y + 6.6, rx: rx * 0.6, rz: rz * 0.6, h: 0.9, drum: 4.6 });
    B.skin.disc(B, { y: y + 7, rx: rx * 0.78, rz: rz * 0.78, h: 1.7 });
    B.skin.dome(B, { y: y + 10.6, rx: rx * 0.46, rz: rz * 0.46, h: m * 0.4, drum: 2.6 });
    const top = y + 10.6 + m * 0.4;
    // fins: two swept back to either side, and the tall one behind
    for (const s of [-1, 1])
      B.skin.fin(B, { x: s * rx * 0.62, z: -rz * 0.12, ry: s > 0 ? 0 : Math.PI, y: y + 1.4, w: rx * 0.66, h: 15, swept: true });
    B.skin.fin(B, { x: 0, z: -rz * 0.6, ry: Math.PI / 2, y: y + 1.8, w: rz * 0.78, h: 20, swept: true });
    B.skin.finial(B, 0, top, 0, 2.6);
    crown(B, 0, top - m * 0.13, 0.3, rx * 0.24, 3);
    for (const s of [-1, 1]) perch(B, s * rx * 0.55, y + 1.4, rz * 0.68);
    return top + 5;
  },
};

/* ---------- skin ---------- */
const chrome = (B) => mix('#ffffff', B.C.wall, B.C.id === 'neon' ? 0.55 : 0.28);
// half a ring, w thick, standing on y0: one stripe of a rising sun
const arc = (r, w) => new THREE.RingGeometry(r - w, r, 20, 1, 0, Math.PI);
const stripes = (B) => [B.C.cloth[0], B.C.cloth[1], B.C.cloth[2 % B.C.cloth.length]];
const flat = { edge: 0, ink: 0 };
const skin = {
  wall(B, m) {
    // panels, enamelled; the ground storey stands on the land's own stone
    B.K.wall.cur = 'metal:0';
    if (m && m.ground && !B.b.open)
      B.put(B.K.stone, P.box(m.w + 0.24, 0.5, m.d + 0.24), B.L.stone, m.x || 0, 0.25, m.z || 0, null, { uv: 2 });
    return { k: B.K.wall, c: B.C.wall, o: { uv: 3.2, jitter: 0.02 } };
  },
  face(B, f, m) {
    const { put, len } = f,
      { y, h } = m,
      { K, C } = B,
      cut = f.door === null ? null : 1.05,
      // a band along the face, broken at the door
      run = (k, c, yy, hh, t, z, o) => {
        if (cut === null || yy > 2.65) return put(k, P.box(len + 0.04, hh, t), c, 0, yy, z, null, o);
        for (const [p, q] of [
          [-len / 2, f.door - cut],
          [f.door + cut, len / 2],
        ])
          if (q - p > 0.05) put(k, P.box(q - p, hh, t), c, (p + q) / 2, yy, z, null, o);
      };
    if (m.gable) return sunrise(B, f, m);
    run(K.chrome, chrome(B), y + 0.2, 0.36, 0.16, 0.02);
    run(K.chrome, chrome(B), y + h - 0.16, 0.3, 0.2, 0.03);
    if (!B.lite) run(K.glow, C.light, y + h - 0.36, 0.06, 0.08, 0.04, flat);
    if (m.bare) {
      for (const s of [-1, 1]) put(K.glow, P.box(0.08, h * 0.7, 0.06), C.light, s * len * 0.36, y + h * 0.42, 0.04, null, flat);
      return;
    }
    // the stripes that run round the house
    stripes(B).forEach((c, i) => run(K.plain, c, y + h * 0.24 + 0.17 * i, 0.15, 0.05, 0.02, flat));
    const n = Math.max(1, Math.round(len / 2.5)),
      bay = len / n;
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (i + 0.5) * bay;
      if (f.door !== null && Math.abs(x - f.door) < 1.7) continue;
      skin.window(B, put, x, y + h * 0.62, Math.min(1.25, bay * 0.52), 1, {});
    }
  },
  window(B, put, x, y, w) {
    // round, in a thick ring of chrome
    const s = w / 2;
    put(B.K.glass, pane(s, 0.05), B.C.light, x, y, 0.03);
    if (B.lite) return;
    put(B.K.chrome, hoop(s, 0.085), chrome(B), x, y, 0.06, null, { ink: 0.5 });
  },
  door(B, put, x) {
    // a hatch with round corners, a line of light round it, and a ramp
    const { K, C } = B,
      open = B.b.open,
      w = 1.2,
      h = 2.35;
    const leaf = (lx, z) => {
      put(K.plain, P.box(w, h, 0.09), C.door, lx, h / 2 + 0.08, z, null, { gloss: 0.6 });
      put(K.glass, pane(0.27, 0.04), C.light, lx, 1.65, z + 0.05);
      if (B.lite) return;
      put(K.chrome, hoop(0.29, 0.05), chrome(B), lx, 1.65, z + 0.06);
      stripes(B).forEach((c, i) => put(K.plain, P.box(w, 0.09, 0.02), c, lx, 0.72 + i * 0.12, z + 0.055, null, flat));
    };
    if (open) leaf(x - w - 0.2, 0.17);
    else leaf(x, 0.05);
    for (const s of [-1, 1]) put(K.chrome, P.box(0.26, h + 0.2, 0.34), chrome(B), x + s * (w / 2 + 0.13), h / 2 + 0.1, 0.06);
    put(
      K.chrome,
      raw(new THREE.CylinderGeometry(0.86, 0.86, 0.36, 18, 1, false, -Math.PI / 2, Math.PI))
        .rotateX(Math.PI / 2)
        .scale(1, 0.62, 1),
      chrome(B),
      x,
      h + 0.12,
      0.07,
    );
    put(K.chrome, P.box(1.9, 0.1, 0.9), chrome(B), x, 0.05, 0.42, { rx: 0.06 });
    if (!B.lite)
      for (const s of [-1, 1]) put(K.glow, P.box(0.05, h, 0.05), C.light, x + s * (w / 2 + 0.05), h / 2 + 0.1, 0.25, null, flat);
    put(K.plain, slab(starPts(0.32, 5, 0.45), 0.06), C.cloth[1], x, h + 0.4, 0.29, null, { ink: 0 });
    if (B.kind) B.light(x, 2.6, B.d / 2 + 0.5);
  },
  roofing(B) {
    return { k: B.K.chrome, c: mix(chrome(B), B.C.roof, 0.45), o: {} };
  },
  // a rounded lip of chrome, and light under it
  cap(B, put, x, y, w, last) {
    put(
      B.K.chrome,
      raw(P.cyl(0.17, 0.17, w + 0.2, 8))
        .rotateZ(Math.PI / 2)
        .scale(1, 1, 1.9),
      chrome(B),
      x,
      y + 0.04,
      0,
    );
    if (!B.lite) put(B.K.glow, P.box(w, 0.05, 0.05), B.C.light, x, y - 0.13, 0.25, null, flat);
    if (last && x > 0 && !B.lite) put(B.K.plain, slab(starPts(0.55, 5, 0.42), 0.12), B.C.cloth[1], 0, y + 0.72, 0, null, {});
  },
  newel(B, put, y, s) {
    put(B.K.chrome, P.cyl(s * 0.4, s * 0.55, s * 1.2, 12), chrome(B), 0, y + s * 0.6, 0);
    put(B.K.glow, P.ball(s * 0.5, 12, 8), B.C.light, 0, y + s * 1.6, 0, null, flat);
  },
  tread: (B) => ({ k: B.K.chrome, c: chrome(B), o: {} }),
  edge(B, o) {
    B.put(B.K.chrome, P.box(o.w + 0.16, 0.22, o.d + 0.16), chrome(B), o.x || 0, o.y, o.z || 0);
    if (!B.lite) B.put(B.K.glow, P.box(o.w + 0.2, 0.06, o.d + 0.2), B.C.light, o.x || 0, o.y - 0.16, o.z || 0, null, flat);
  },
  /* A bubble: tinted and polished, with ribs of chrome; over a round room of panels and portholes (drum). spire: the nose of
     a rocket. */
  dome(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      R = o.spire ? 7 : 6,
      rings = [];
    if (o.drum) {
      const wall = skin.wall(B, null),
        cyl = (k, c, r, h, y, opts) =>
          B.put(k, raw(new THREE.CylinderGeometry(1, 1, h, B.lite ? 10 : 26)).scale(rx * r, 1, rz * r), c, x, y, z, null, opts);
      cyl(wall.k, wall.c, 0.94, o.drum, o.y - o.drum / 2, Object.assign({}, wall.o));
      cyl(B.K.chrome, chrome(B), 0.99, 0.24, o.y - o.drum + 0.12);
      if (o.drum > 1.6) stripes(B).forEach((c, i) => cyl(B.K.plain, c, 0.95, 0.14, o.y - o.drum + 0.5 + i * 0.16, flat));
      const many = B.lite ? 5 : Math.max(8, Math.round((rx + rz) * 1.8)),
        rows = Math.max(1, Math.floor(o.drum / 3));
      for (let i = 0; i < many; i++) {
        const a = (i / many) * Math.PI * 2,
          px = Math.sin(a) * rx * 0.945,
          pz = Math.cos(a) * rz * 0.945,
          put = B.face(x + px, z + pz, Math.atan2(px / rx ** 2, pz / rz ** 2));
        for (let q = 0; q < rows; q++)
          skin.window(
            B,
            put,
            0,
            o.y - (o.drum > 1.6 ? (rows > 1 ? (o.drum - 1.2) * (q / rows) + 0.8 : 0.75) : o.drum * 0.44),
            o.drum > 1.6 ? 0.85 : 0.5,
            1,
            {},
          );
      }
    }
    for (let i = R; i >= 0; i--) {
      const t = i / R,
        q = o.spire ? Math.sqrt(Math.max(0, 1 - t ** 1.7)) : Math.cos((t * Math.PI) / 2) ** 0.85;
      rings.push({
        y: o.h * (o.spire ? t : Math.sin((t * Math.PI) / 2)),
        rx: Math.max(0.03, q * rx * (o.spire ? 0.9 : 0.97)),
        rz: Math.max(0.03, q * rz * (o.spire ? 0.9 : 0.97)),
      });
    }
    const tint = o.spire ? chrome(B) : mix(B.C.cloth[Math.floor((x + 40.5) % 3)], '#ffffff', 0.18);
    B.put(B.K.chrome, loft(rings, { seg: B.lite ? 14 : 22, bottom: true }), tint, x, o.y, z);
    B.put(
      B.K.chrome,
      raw(new THREE.CylinderGeometry(1, 1, 0.24, B.lite ? 10 : 26)).scale(rx * 1.05, 1, rz * 1.05),
      chrome(B),
      x,
      o.y,
      z,
    );
    if (B.lite) return;
    B.put(
      B.K.glow,
      raw(new THREE.CylinderGeometry(1, 1, 0.07, 26, 1, true)).scale(rx * 1.055, 1, rz * 1.055),
      B.C.light,
      x,
      o.y - 0.17,
      z,
      null,
      flat,
    );
    if (o.spire)
      for (let i = 1; i < 3; i++)
        B.put(
          B.K.plain,
          raw(new THREE.CylinderGeometry(1, 1, 0.3, 18, 1, true)).scale(
            rings[R - i * 2].rx * 1.02,
            1,
            rings[R - i * 2].rz * 1.02,
          ),
          stripes(B)[i],
          x,
          o.y + rings[R - i * 2].y,
          z,
          null,
          flat,
        );
  },
  // the saucer: polished above and below, lamps set in its rim
  disc(B, o) {
    const rx = o.rx || o.r,
      rz = o.rz || o.r,
      x = o.x || 0,
      z = o.z || 0,
      c = chrome(B),
      ring = (y, k) => ({ y, rx: rx * k, rz: rz * k });
    if (o.cone)
      return B.put(B.K.chrome, loft([ring(o.h, 1), ring(o.h * 0.6, 0.86), ring(0, 0.1)], { seg: 14, top: true }), c, x, o.y, z);
    B.put(
      B.K.chrome,
      loft([ring(o.h * 0.75, 0.5), ring(o.h * 0.55, 0.66), ring(o.h * 0.2, 0.93), ring(o.h * 0.08, 1)], {
        seg: B.lite ? 14 : 26,
        top: true,
      }),
      c,
      x,
      o.y,
      z,
    );
    B.put(
      B.K.chrome,
      loft([ring(-o.h * 0.08, 1), ring(-o.h * 0.22, 0.9), ring(-o.h * 0.5, 0.55)], { seg: B.lite ? 14 : 26, bottom: true }),
      mix(c, B.C.roof, 0.35),
      x,
      o.y,
      z,
    );
    const band = B.C.cloth[o.great ? 0 : Math.floor((B.b.cx + 200) % 3)];
    B.put(
      B.K.plain,
      raw(new THREE.CylinderGeometry(1, 1, o.h * 0.17, B.lite ? 12 : 32, 1, true)).scale(rx * 0.995, 1, rz * 0.995),
      band,
      x,
      o.y,
      z,
      null,
      { ink: 0.6 },
    );
    const n = B.lite ? 8 : Math.round((rx + rz) * (o.great ? 1.7 : 1.5));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      B.put(
        B.K.glow,
        bead(o.great ? 0.2 : 0.12),
        i % 2 ? B.C.light : B.C.cloth[1],
        x + Math.sin(a) * rx,
        o.y,
        z + Math.cos(a) * rz,
        null,
        flat,
      );
    }
  },
  // their sign, s across, as flat pieces one over another [[geometry, colour]...]: a star in a ring of light
  motif(B, s) {
    const c = stripes(B);
    return [
      [round(s * 0.5), B.C.light],
      [round(s * 0.43, 0.012), '#2a2436'],
      [plate(starPts(s * 0.4, 5, 0.42), 0.024), c[1]],
    ];
  },
  leg(B, o) {
    const x1 = o.x1 === undefined ? o.x : o.x1,
      z1 = o.z1 === undefined ? o.z : o.z1;
    stick(B, B.K.chrome, chrome(B), o.x, o.y0, o.z, x1, o.y1, z1, o.r * 2, 9);
    if (o.y0 < 0.5) B.put(B.K.chrome, P.cyl(o.r * 1.5, o.r * 2.6, 0.2, 12), chrome(B), o.x, o.y0 + 0.1, o.z);
    if (!B.lite)
      B.put(B.K.plain, P.ball(o.r * 1.45, 10, 8), B.C.cloth[0], (o.x + x1) / 2, (o.y0 + o.y1) / 2, (o.z + z1) / 2, null, {
        gloss: 0.6,
      });
  },
  /* A fin standing in the plane that runs along ry, its foot w long and centred on (x, z). swept: leaning out and back. */
  fin(B, o) {
    const s = o.w,
      h = o.h,
      put = B.face(o.x, o.z, o.ry || 0),
      lean = o.swept ? s * 0.55 : 0,
      pts = [
        [-s / 2, 0],
        [s / 2, 0],
        [s / 2 + lean * 0.6, h * 0.45],
        [s / 2 + lean, h],
        [s / 2 + lean - s * 0.22, h * 0.96],
        [-s * 0.08 + lean * 0.4, h * 0.42],
      ];
    put(B.K.chrome, slab(pts, 0.3), chrome(B), 0, o.y, 0);
    const c = stripes(B);
    for (const f of [0.18, -0.18])
      c.forEach((q, i) =>
        put(
          B.K.plain,
          slab(
            [
              [0.02 * s + lean * (0.28 + i * 0.1), h * (0.3 + i * 0.13)],
              [s / 2 + lean * (0.4 + i * 0.13), h * (0.3 + i * 0.13)],
              [s / 2 + lean * (0.5 + i * 0.13), h * (0.38 + i * 0.13)],
              [0.09 * s + lean * (0.36 + i * 0.1), h * (0.38 + i * 0.13)],
            ],
            0.02,
          ),
          q,
          0,
          o.y,
          f,
          null,
          flat,
        ),
      );
    put(B.K.glow, P.ball(0.2, 8, 6), B.C.light, s / 2 + lean - s * 0.1, o.y + h + 0.1, 0, null, flat);
  },
  // a street lamp: a bent chrome neck with a globe of coloured light
  lamp(B, x, z) {
    const c = B.C.cloth[Math.floor(Math.abs(x * 7 + z)) % 3];
    B.put(B.K.chrome, P.cyl(0.3, 0.4, 0.22, 12), chrome(B), x, 0.11, z);
    B.put(B.K.chrome, P.cyl(0.07, 0.11, 3.1, 9), chrome(B), x, 1.65, z);
    for (const [y, r] of [
      [3.0, 0.3],
      [2.8, 0.22],
    ])
      B.put(B.K.chrome, raw(new THREE.TorusGeometry(r, 0.045, 5, 16)).rotateX(Math.PI / 2), chrome(B), x, y, z);
    B.put(B.K.glow, P.ball(0.36, 14, 10), mix(B.C.light, c, 0.35), x, 3.42, z, null, flat);
    B.light(x, 3.4, z);
  },
  // a mast with rings on it, and a ball of light
  finial(B, x, y, z, s) {
    B.put(B.K.chrome, P.cyl(0.03 * s, 0.09 * s, 2.2 * s, 7), chrome(B), x, y + 1.1 * s, z);
    B.put(B.K.glow, P.ball(0.17 * s, 10, 8), B.C.light, x, y + 2.25 * s, z, null, flat);
    if (!B.lite)
      for (const [q, r] of [
        [0.9, 0.42],
        [1.25, 0.3],
        [1.55, 0.18],
      ])
        B.put(B.K.chrome, raw(new THREE.TorusGeometry(r * s, 0.035 * s, 5, 16)).rotateX(Math.PI / 2), chrome(B), x, y + q * s, z);
  },
  sign(B, id) {
    const [x, z] = B.at(B.doorX, B.d / 2 + 0.2);
    B.K.signs.push({ id, at: { x, z, ry: B.front } });
    if (id !== 'hall') return;
    // a star as tall as a man over the door of the ship
    const put = B.face(B.doorX, B.d / 2 + 0.7, 0);
    put(B.K.chrome, slab(starPts(1.2, 5, 0.42), 0.16), chrome(B), 0, B.H0 + 0.1, 0);
    put(B.K.plain, slab(starPts(0.92, 5, 0.42), 0.2), B.C.cloth[1], 0, B.H0 + 0.1, 0.02, null, { ink: 0 });
  },
};
// the face of a gable: a sun of stripes rising, one round window in it
function sunrise(B, f, m) {
  const { put, len } = f,
    { y, h } = m,
    R = Math.min(len * 0.36, h * 0.6);
  skin.window(B, put, 0, y + h * 0.1 + R * 0.24, R * 0.42, 1, {});
  if (!B.lite) stripes(B).forEach((c, i) => put(B.K.plain, arc(R * (1 - i * 0.2), R * 0.16), c, 0, y + 0.15, 0.04, null, flat));
  if (h > 4) skin.window(B, put, 0, y + h * 0.7, 0.7, 1, {});
  put(B.K.glow, P.box(len * 0.8, 0.07, 0.06), B.C.light, 0, y + 0.1, 0.05, null, flat);
}
export { arc, bones, chrome, skin, stripes };
export { town } from './afronauts-town.js';
