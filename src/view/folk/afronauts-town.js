/* The Afronauts' streets (commission 14): a floor made to dance on, lit from under; speakers as tall as a man, a mirror ball
   on a mast, dishes that listen to the sky; round the town a smooth white fence with a line of light, and rockets for gate
   posts. What is lit swells with the beat (beat.js). */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft } from '../shape.js';
import { mix } from './colour.js';
import { slab, starPts } from './cut.js';
import { pave } from './street.js';

const flat = { edge: 0, ink: 0 };
const shine = (T) => mix('#ffffff', T.C.wall, T.C.id === 'neon' ? 0.55 : 0.28);
const disc = (r, t, n) => raw(P.cyl(r, r, t, n || 18)).rotateX(Math.PI / 2);
// a cone of a loudspeaker in the front of a box
function cone(T, put, x, y, z, r) {
  const { K, C } = T;
  put(K.chrome, new THREE.TorusGeometry(r, r * 0.13, 6, 20), shine(T), x, y, z);
  put(K.plain, disc(r * 0.95, 0.04), '#26242e', x, y, z, null, flat);
  put(K.plain, disc(r * 0.55, 0.06), C.cloth[0], x, y, z, null, flat);
  put(K.chrome, P.ball(r * 0.27, 10, 8), shine(T), x, y, z + 0.02);
}
// a stack of them, on the one side of the square and the other
function stack(T, put) {
  const { K, C } = T;
  put(K.plain, P.box(1.7, 1.7, 1), C.id === 'chalk' ? '#e8e8ec' : mix(C.wall, '#2a2230', 0.45), 0, 0.95, 0, null, { gloss: 0.4 });
  put(K.plain, P.box(1.5, 1.2, 0.9), C.id === 'chalk' ? '#2a2a32' : C.cloth[2 % C.cloth.length], 0, 2.42, 0, null, {
    gloss: 0.4,
  });
  put(K.chrome, P.box(1.84, 0.12, 1.1), shine(T), 0, 0.06, 0);
  put(K.chrome, P.box(1.64, 0.1, 1.04), shine(T), 0, 1.82, 0);
  cone(T, put, 0, 0.95, 0.52, 0.66);
  for (const s of [-1, 1]) cone(T, put, s * 0.36, 2.42, 0.47, 0.28);
  put(K.glow, P.box(1.4, 0.07, 0.05), C.light, 0, 1.74, 0.52, null, flat);
}
// a dish on a bent leg, looking up
function dish(T, put, x, z, s, turn) {
  const { K, C } = T;
  put(K.chrome, P.cyl(0.06 * s, 0.14 * s, 1.5 * s, 9), shine(T), x, 0.75 * s, z);
  const bowl = loft(
    [
      { y: 0.42, r: 1.02 },
      { y: 0.2, r: 0.75 },
      { y: 0.05, r: 0.4 },
      { y: 0, r: 0.02 },
    ].map((q) => ({ y: q.y * s, r: q.r * s })),
    { seg: 20 },
  );
  put(K.plain, bowl, C.id === 'neon' ? '#d8d4ee' : '#f4f2ec', x, 1.5 * s, z, { rx: 0.7, ry: turn }, { gloss: 0.5 });
  put(K.chrome, P.cyl(0.025 * s, 0.025 * s, 0.9 * s, 6), shine(T), x + Math.sin(turn) * 0.28 * s, 1.88 * s, z + Math.cos(turn) * 0.28 * s, { rx: 0.7, ry: turn }); // prettier-ignore
  put(K.glow, P.ball(0.1 * s, 8, 6), C.light, x + Math.sin(turn) * 0.56 * s, 2.22 * s, z + Math.cos(turn) * 0.56 * s, null, flat);
}
const things = {
  speakers: (T, put) => stack(T, (k, g, c, x, y, z, ...o) => put(k, g, c, x, y, z - 0.9, ...o)),
  dish: (T, put) => dish(T, put, 0, -0.7, 1.15, 0.4),
  // egg chairs with a low table between them
  pods(T, put) {
    const { K, C } = T;
    for (const s of [-1, 1]) {
      const shell = raw(new THREE.SphereGeometry(0.62, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)).rotateX(-1.05);
      put(K.plain, shell, C.id === 'chalk' ? '#f0f0f4' : C.cloth[s > 0 ? 0 : 1], s * 1.15, 0.86, -0.85, null, { gloss: 0.7 });
      put(K.plain, P.ball(0.4, 10, 8), mix(C.cloth[2 % C.cloth.length], '#ffffff', 0.25), s * 1.15, 0.62, -0.72, null, {
        ink: 0,
      });
      put(K.chrome, P.cyl(0.07, 0.07, 0.4, 8), shine(T), s * 1.15, 0.22, -0.85);
      put(K.chrome, P.cyl(0.4, 0.44, 0.06, 16), shine(T), s * 1.15, 0.03, -0.85);
    }
    put(K.chrome, P.cyl(0.06, 0.06, 0.5, 8), shine(T), 0, 0.25, -0.75);
    put(K.plain, P.cyl(0.42, 0.42, 0.05, 18), C.cloth[1], 0, 0.52, -0.75, null, { gloss: 0.7 });
  },
  // a tall glass in which something slow and warm goes up and down
  lava(T, put) {
    const { K, C } = T;
    for (const [x, h, i] of [
      [-0.5, 2.3, 0],
      [0.45, 1.7, 1],
    ]) {
      put(K.chrome, P.cyl(0.2, 0.34, 0.5, 14), shine(T), x, 0.25, -1);
      put(K.chrome, P.cone(0.2, 0.45, 14), shine(T), x, h + 0.7, -1);
      put(K.glow, loft([{ y: h, r: 0.15 }, { y: 0, r: 0.27 }], { seg: 14 }), mix(C.light, C.cloth[i], 0.55), x, 0.5, -1, null, flat); // prettier-ignore
      for (let q = 0; q < 4; q++)
        put(
          K.plain,
          P.ball(0.1 + (q % 2) * 0.04, 8, 6),
          C.cloth[i],
          x + ((q % 2) - 0.5) * 0.12,
          0.8 + q * h * 0.24,
          -0.86,
          null,
          flat,
        );
    }
  },
  // a round little car on fat wheels
  buggy(T, put) {
    const { K, C } = T;
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        put(
          K.plain,
          raw(new THREE.TorusGeometry(0.3, 0.17, 8, 14)).rotateY(Math.PI / 2),
          '#3a3640',
          s * 0.75,
          0.46,
          -0.6 + e * 0.85,
        );
        put(K.chrome, raw(P.cyl(0.17, 0.17, 0.2, 10)).rotateZ(Math.PI / 2), shine(T), s * 0.77, 0.46, -0.6 + e * 0.85);
      }
    put(K.plain, loft([{ y: 0.95, rx: 0.5, rz: 0.95 }, { y: 0.7, rx: 0.72, rz: 1.35 }, { y: 0.35, rx: 0.5, rz: 1.1 }], { seg: 18, top: true, bottom: true }), C.cloth[0], 0, 0.1, -0.6, null, { gloss: 0.7 }); // prettier-ignore
    put(K.glass, raw(new THREE.SphereGeometry(0.62, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), C.light, 0, 1, -0.7);
    for (const s of [-1, 1]) put(K.glow, P.ball(0.1, 8, 6), C.light, s * 0.4, 0.82, 0.62, null, flat);
    put(K.plain, slab(starPts(0.26, 5, 0.42), 0.04), C.cloth[1], 0, 0.72, 0.72, null, { ink: 0 });
  },
};
const town = {
  things,
  paving(T) {
    const { K, C, L, ts, c, W, at, lite } = T,
      size = T.span;
    // a smooth dark street, and a line of small lamps down each side of it
    const road = C.id === 'chalk' ? '#5a5a64' : mix(mix(L.stone, C.frame, 0.5), '#6a6478', 0.4);
    K.ground.add(P.box(size, 0.1, size), mix(L.stone, '#d8d0dc', 0.3), { y: 0.05 }, { uv: 3, jitter: 0.02 });
    for (const [w, d] of [
      [3.1 * ts, size],
      [size, 3.1 * ts],
    ])
      K.plain.add(P.box(w, 0.1, d), road, { x: w < d ? at(c) : 0, y: w > d ? 0.07 : 0.075, z: w < d ? 0 : at(c) }, flat);
    // three stripes down the middle of each street, that open round a star now and then
    const long = size / 2 - 6.5 * ts,
      far = 6.5 * ts + long / 2;
    for (const e of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const o = at(c) + (i - 1) * 0.62;
        K.plain.add(P.box(0.44, 0.03, long), C.cloth[i % C.cloth.length], { x: o, y: 0.135, z: e * far }, flat);
        K.plain.add(P.box(long, 0.03, 0.44), C.cloth[i % C.cloth.length], { x: e * far, y: 0.135, z: o }, flat);
      }
    for (const e of [-1, 1])
      for (const f of [0.28, 0.78])
        for (const [x, z] of [
          [at(c), e * (6.5 * ts + long * f)],
          [e * (6.5 * ts + long * f), at(c)],
        ]) {
          K.plain.add(P.cyl(1.75, 1.75, 0.03, 22), road, { x, y: 0.15, z }, flat);
          K.plain.add(slab(starPts(1.6, 5, 0.42), 0.03), C.cloth[1], { x, y: 0.165, z, rx: -Math.PI / 2 }, flat);
        }
    if (!lite)
      for (let i = T.lo; i <= T.hi; i++) {
        if (Math.abs(i - c) <= 6) continue;
        for (const s of [-1, 1]) {
          const o = at(c) + s * ts * 1.5;
          for (const [x, z] of [
            [o, at(i)],
            [at(i), o],
          ]) {
            K.plain.add(P.cyl(0.2, 0.2, 0.04, 10), shine(T), { x, y: 0.12, z }, flat); // a rim, or by day they look like stains
            K.neon.add(P.cyl(0.13, 0.13, 0.04, 8), C.cloth[(i + (s > 0 ? 1 : 0)) % 3], { x, y: 0.13, z }, flat);
          }
        }
      }
    // the floor: tiles of colour, some of them lit from under, in rings about the well
    pave(T, 13 * ts, 0.09, road, 'plain');
    if (Q.lite) return;
    for (let x = -6; x <= 6; x++)
      for (let y = -6; y <= 6; y++) {
        const ring = Math.max(Math.abs(x), Math.abs(y));
        if (ring < 1) continue;
        const lit = (x + y) % 2 === 0,
          k = lit ? K.neon : K.plain,
          col = lit ? mix(C.cloth[ring % 3], C.light, 0.15) : mix(road, '#ffffff', 0.16);
        k.add(P.box(ts * 0.93, 0.03, ts * 0.93), col, { x: at(c + x), y: 0.15, z: at(c + y) }, flat);
      }
  },
  square(T) {
    const { at, c, open } = T;
    // four stacks, turned to the middle
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        const x = c + s * 5,
          y = c + e * 5;
        if (open(x, y)) stack(T, T.stand(at(x), at(y), Math.atan2(-s, -e)));
      }
    if (open(c - 4, c - 2)) ball(T, at(c - 4), at(c - 2));
  },
  wall(T, B, ts) {
    const { K, C } = T,
      h = 3.7,
      w = B.skin.wall(B, {});
    B.put(w.k, P.box(ts + 0.02, h + 3, ts * 0.8), w.c, 0, (h - 3) / 2, 0, null, Object.assign({}, w.o, { edge: 0 }));
    B.put(K.chrome, raw(P.cyl(ts * 0.44, ts * 0.44, ts + 0.02, 14)).rotateZ(Math.PI / 2).scale(1, 0.5, 1), shine(T), 0, h, 0, null, { edge: 0 }); // prettier-ignore
    for (const a of [0, Math.PI]) {
      const put = B.face(0, Math.cos(a) * ts * 0.4, a);
      B.skin.face(B, { id: 'w', len: ts, ry: a, put, door: null }, { y: 0, h, w: ts, d: ts });
      put(K.neon, P.box(ts + 0.02, 0.1, 0.06), C.cloth[1], 0, h - 0.5, 0.06, null, flat);
    }
  },
  gate(T, B, tw) {
    // a rocket on its fins
    const r = tw * 0.46;
    B.put(T.K.stone, P.box(tw, 3.4, tw), T.L.stone, 0, -1.4, 0, null, { uv: 2.5 });
    B.skin.dome(B, { y: 9.4, r, h: 6.4, spire: true, drum: 9.2 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      B.skin.fin(B, { x: Math.cos(a) * r * 1.15, z: -Math.sin(a) * r * 1.15, ry: a, y: 0.2, w: r * 0.9, h: 4.4 });
    }
    B.skin.finial(B, 0, 15.6, 0, 0.9);
  },
};
/* The mirror ball: a hundred small squares of glass on a sphere, hung from a bent mast. It turns only in the light that
   comes off it. */
function ball(T, x, z) {
  const { K, C, lite } = T,
    put = T.stand(x, z, Math.PI / 4),
    H = 8.5,
    R = 1.25;
  put(K.chrome, P.cyl(0.8, 1, 0.3, 16), shine(T), 0, 0.15, 0);
  put(K.chrome, P.cyl(0.1, 0.17, H, 10), shine(T), -1.4, H / 2, 0);
  put(K.chrome, new THREE.TorusGeometry(1.4, 0.1, 8, 20, Math.PI), shine(T), 0, H, 0);
  put(K.chrome, P.cyl(0.03, 0.03, 1, 6), shine(T), 1.4, H - 0.5, 0);
  put(K.chrome, P.ball(R, 16, 12), shine(T), 1.4, H - 1 - R, 0);
  if (lite) return;
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * Math.PI,
      n = Math.round(Math.sin(a) * 18);
    for (let j = 0; j < n; j++) {
      const b = (j / n) * Math.PI * 2,
        lit = (i * 7 + j * 3) % 5 === 0;
      put(
        lit ? K.glow : K.chrome,
        raw(P.box(0.33, 0.33, 0.03)).translate(0, 0, R + 0.015).rotateX(a - Math.PI / 2).rotateY(b), // prettier-ignore
        lit ? mix(C.light, C.cloth[(i + j) % 3], 0.5) : mix(shine(T), C.cloth[(i * j) % 3], 0.25),
        1.4,
        H - 1 - R,
        0,
        null,
        flat,
      );
    }
  }
}
export { town };
