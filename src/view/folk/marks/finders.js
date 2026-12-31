/* What the finders leave on their land (content/marks.js) */
import { loft } from '../../shape.js';
import { slab } from '../cut.js';
import { boat } from '../finders.js';
import { thing, umbrella } from '../halls/finders.js';
import {
  P,
  TAU,
  THREE,
  ball,
  flat,
  ivy,
  lump,
  mix,
  moss,
  raw,
  ringAt,
  seeded,
  soft,
  stick,
  tone,
  tree,
  tube,
  tufts,
  turning,
} from './kit.js';

const any = (B, i) => B.C.cloth[((i % B.C.cloth.length) + B.C.cloth.length) % B.C.cloth.length];
const tin = '#b8bcc4';
const pan = (B, x, y, z, r, c, t) => {
  B.put(
    B.K.plain,
    loft(
      [
        { y: 0.12, r },
        { y: 0, r: r * 0.9 },
      ],
      { seg: 14, top: true, bottom: true },
    ),
    c,
    x,
    y,
    z,
    t,
    soft,
  );
};

function loosedoor(B) {
  const { K } = B,
    f = B.face(0, 0, 0.0);
  for (const s of [-1, 1]) f(K.wood, P.box(0.16, 2.6, 0.24), '#f0e8d4', s * 0.68, 1.3, 0, { rz: 0.03 }, soft);
  f(K.wood, P.box(1.65, 0.2, 0.3), '#f0e8d4', -0.04, 2.66, 0, { rz: 0.03 }, soft);
  f(K.wood, P.box(1.18, 2.45, 0.1), any(B, 0), 0, 1.28, 0, { rz: 0.03 }, soft);
  for (const s of [-1, 1]) {
    const g = B.face(0, s * 0.055, s > 0 ? 0 : Math.PI);
    for (const y of [0.62, 1.8]) for (const x of [-0.28, 0.28]) g(K.plain, P.box(0.4, y > 1 ? 0.8 : 0.7, 0.03), tone(any(B, 0), 1.16), x - y * 0.03 * s, y, 0, { rz: 0.03 * s }, soft); // prettier-ignore
    ball(B, K.plain, B.C.metal, 0.44, 1.2, s * 0.12, 0.07);
    g(K.plain, raw(new THREE.TorusGeometry(0.1, 0.025, 5, 14)), B.C.metal, 0, 1.52, 0.04, null, flat);
  }
  B.put(K.plain, P.box(1.2, 0.05, 0.6), '#a8764a', 0, 0.04, 0.75, null, soft); // (a mat)
  for (const [x, c] of [
    [-0.95, 1],
    [-1.2, 2],
  ])
    thing(B, 8, any(B, c), x, 0, 0.5, 0.36, 1.4); // (boots, put off) // prettier-ignore
  B.put(
    K.plain,
    loft(
      [
        { y: 0.44, r: 0.24 },
        { y: 0, r: 0.17 },
      ],
      { seg: 12 },
    ),
    '#c0714a',
    1.1,
    0,
    0.35,
    null,
    { edge: 0, double: true },
  );
  lump(B, 1.1, 0.4, 0.35, [0.3, 0.42, 0.3], moss(B));
  ball(B, K.plain, any(B, 1), 1.2, 0.86, 0.45, 0.08, flat);
  tufts(B, 0.8, 2, 14, true);
}
function panman(B) {
  const { K } = B;
  B.put(K.wood, P.cyl(0.05, 0.06, 2.4, 7), B.L.wood, 0, 1.2, 0, null, soft);
  stick(B, K.wood, B.L.wood, -1.15, 1.6, 0, 1.15, 1.75, 0, 0.07);
  B.put(
    K.cloth,
    loft(
      [
        { y: 1.25, rx: 0.34, rz: 0.2 },
        { y: 0.8, rx: 0.36, rz: 0.24 },
        { y: 0, rx: 0.55, rz: 0.42 },
      ],
      { seg: 14 },
    ),
    any(B, 0),
    0,
    0.55,
    0,
    null,
    { edge: 0, double: true },
  );
  for (const s of [-1, 1]) stick(B, K.cloth, any(B, 0), s * 0.25, 1.68, 0, s * 0.86, 1.67 + s * 0.05, 0, 0.24);
  for (let i = 0; i < 3; i++) ball(B, K.plain, B.C.metal, 0.02, 0.95 + i * 0.25, 0.32 - i * 0.03, 0.05, flat);
  for (const [x, y, r, c] of [[-1.1, 1.3, 0.24, tin], [1.12, 1.42, 0.2, '#d08a4a'], [0.8, 1.35, 0.15, tin], [-0.75, 1.3, 0.14, '#d08a4a']]) pan(B, x, y, 0.02, r, c, { rx: 1.5 }); // prettier-ignore
  // a colander for a face, and a kettle's lid
  B.put(K.plain, P.ball(0.34, 14, 10), tin, 0, 2.2, 0, null, soft);
  for (let i = 0; i < 2; i++) ball(B, K.plain, '#2e2a34', i ? 0.13 : -0.13, 2.26, 0.3, 0.055, flat);
  B.put(
    K.plain,
    tube(
      [
        [-0.14, 2.08, 0.31, 0.02],
        [0, 2.03, 0.33, 0.02],
        [0.14, 2.09, 0.31, 0.02],
      ],
      { seg: 4, smooth: 3 },
    ),
    '#2e2a34',
    0,
    0,
    0,
    null,
    flat,
  );
  B.put(K.plain, loft([{ y: 0.42, r: 0.3 }, { y: 0.1, r: 0.32 }, { y: 0.06, r: 0.56 }, { y: 0, r: 0.56 }], { seg: 16, top: true, bottom: true }), any(B, 2), 0, 2.44, 0, { rz: 0.12 }, soft); // prettier-ignore
  for (const [x, y, z, c] of [
    [-0.95, 1.86, 0, '#4a6a9a'],
    [0.62, 1.86, 0, '#c0603a'],
    [0.1, 3.0, 0, '#5a5a62'],
  ]) {
    // prettier-ignore
    B.put(K.plain, P.ball(0.11, 9, 7), c, x, y, z, { sx: 1.35 }, flat);
    ball(B, K.plain, c, x + 0.13, y + 0.1, z, 0.07, flat);
    B.put(K.plain, raw(P.cone(0.025, 0.08, 5)).rotateZ(-Math.PI / 2), '#f0b040', x + 0.22, y + 0.1, z, null, flat);
  }
  tufts(B, 0.3, 2, 26, true);
}
function oarpost(B) {
  const { K } = B;
  stick(B, K.wood, B.L.wood, 0, 0, 0, 0.12, 4.0, 0, 0.18);
  for (let i = 0; i < 5; i++) {
    const a = 0.5 + i * 2.1,
      f = B.face(0.03 * i, 0, a - Math.PI / 2),
      c = any(B, i);
    f(K.wood, P.cyl(0.045, 0.045, 1.7, 7), B.L.wood, 0.5, 3.6 - i * 0.48, 0.1, { rz: Math.PI / 2 + 0.08 * (i % 3) }, soft);
    f(K.wood, slab([[0, -0.07], [0.3, -0.2], [0.85, -0.17], [0.95, 0], [0.85, 0.17], [0.3, 0.2], [0, 0.07]], 0.05), c, 1.3, 3.6 - i * 0.48 + 0.065 * (i % 3), 0.1, { rz: 0.08 * (i % 3) }, soft); // prettier-ignore
    if (!B.lite)
      f(K.plain, P.box(0.42, 0.05, 0.07), '#fff6e0', 1.76, 3.6 - i * 0.48 + 0.1 * (i % 3), 0.1, { rz: 0.08 * (i % 3) }, flat);
  }
  thing(B, 1, any(B, 2), 0.13, 4.0, 0, 0.4, 0);
  thing(B, 0, any(B, 3), -0.8, 0, 0.4, 0.7, 0.4);
  ringAt(B, K.plain, '#f4ecd8', 0.45, 0.45, 0.2, 0.36, 0.1, { ry: 0.5, rx: -0.2 });
  tufts(B, 0.4, 1.6, 12, true);
}
function bathbed(B) {
  const { K } = B,
    white = '#f6f4ee';
  B.put(K.plain, loft([{ y: 0.72, rx: 1.2, rz: 0.58, n: 2.6 }, { y: 0.62, rx: 1.12, rz: 0.52, n: 2.6 }, { y: 0.2, rx: 0.95, rz: 0.42, n: 2.6 }, { y: 0, rx: 0.7, rz: 0.3 }], { seg: 26 }), white, 0, 0.24, 0, null, { edge: 0, double: true }); // prettier-ignore
  B.put(K.plain, raw(new THREE.CylinderGeometry(1, 1, 0.04, 24)).scale(1.1, 1, 0.5), '#6a4a34', 0, 0.82, 0, null, flat);
  for (const [x, z] of [[-0.7, 0.32], [0.7, 0.32], [-0.7, -0.32], [0.7, -0.32]]) ball(B, K.plain, B.C.metal, x, 0.14, z, 0.14); // prettier-ignore
  const r = seeded(3);
  for (let i = 0; i < (B.lite ? 12 : 34); i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()),
      [x, z] = [Math.sin(a) * d * 0.98, Math.cos(a) * d * 0.42],
      h = 0.25 + r() * 0.5;
    if (i % 3 === 0) lump(B, x, 0.82, z, [0.2, 0.26, 0.2], moss(B, i));
    else {
      stick(B, K.plain, moss(B, i), x, 0.82, z, x * 1.1, 0.82 + h, z * 1.1, 0.025);
      for (let q = 0; q < 4; q++)
        ball(
          B,
          K.plain,
          any(B, i),
          x * 1.1 + Math.sin(q * 1.57) * 0.07,
          0.84 + h,
          z * 1.1 + Math.cos(q * 1.57) * 0.07,
          0.055,
          flat,
        );
      ball(B, K.plain, '#f4d060', x * 1.1, 0.87 + h, z * 1.1, 0.05, flat);
    }
  }
  B.put(
    K.plain,
    tube(
      [
        [-1.3, 0, 0, 0.05],
        [-1.3, 1.3, 0, 0.05],
        [-1.1, 1.45, 0, 0.05],
        [-0.92, 1.3, 0, 0.055],
      ],
      { seg: 6, smooth: 3 },
    ),
    B.C.metal,
    0,
    0,
    0,
    null,
    soft,
  );
  for (const s of [-1, 1]) B.put(K.plain, P.box(0.05, 0.05, 0.2), B.C.metal, -1.3, 1.1, s * 0.13, null, flat), ball(B, K.plain, s > 0 ? '#c04a3a' : '#3a6ab0', -1.3, 1.1, s * 0.26, 0.06, flat); // prettier-ignore
  ball(B, K.plain, '#8cc8e0', -0.92, 1.14, 0, 0.035, flat);
  tufts(B, 1.3, 2.6, 18, true);
}
function highchair(B) {
  const { K } = B,
    y = 3.1,
    c = any(B, 0);
  for (const [x, z] of [[-0.7, 0.6], [0.7, 0.6], [-0.7, -0.6], [0.7, -0.6]]) stick(B, K.wood, B.L.wood, x * 1.5, 0, z * 1.5, x * 0.85, y, z * 0.85, 0.12); // prettier-ignore
  for (const h of [1.0, 2.0]) for (const s of [-1, 1]) stick(B, K.wood, B.L.wood, -0.95, h, s * 0.75, 0.95, h + 0.1, s * 0.75, 0.07); // prettier-ignore
  B.put(K.wood, P.box(1.8, 0.12, 1.6), B.L.wood, 0, y, 0, null, soft);
  // the ladder
  for (const s of [-1, 1]) stick(B, K.wood, tone(B.L.wood, 1.15), s * 0.28, 0, 2.3, s * 0.28, y + 0.7, 0.7, 0.07);
  for (let i = 0; i < 9; i++)
    stick(
      B,
      K.wood,
      tone(B.L.wood, 1.15),
      -0.28,
      0.35 + i * 0.36,
      2.15 - i * 0.153,
      0.28,
      0.35 + i * 0.36,
      2.15 - i * 0.153,
      0.045,
    );
  // the armchair, a wing to each side
  B.put(K.cloth, P.box(1.0, 0.42, 0.85), c, 0, y + 0.38, -0.05, null, soft);
  B.put(K.cloth, P.box(0.82, 0.2, 0.75), tone(c, 1.14), 0, y + 0.66, 0.02, null, soft);
  B.put(
    K.cloth,
    slab(
      [
        [-0.5, 0],
        [0.5, 0],
        [0.54, 1.1],
        [0.3, 1.32],
        [-0.3, 1.32],
        [-0.54, 1.1],
      ],
      0.24,
    ),
    c,
    0,
    y + 0.5,
    -0.45,
    { rx: -0.14 },
    soft,
  );
  for (const s of [-1, 1]) B.put(K.cloth, P.box(0.22, 0.42, 0.85), tone(c, 0.9), s * 0.56, y + 0.72, -0.02, null, soft), B.put(K.cloth, raw(P.cyl(0.14, 0.14, 0.88, 10)).rotateX(Math.PI / 2), c, s * 0.56, y + 0.95, -0.02, null, soft); // prettier-ignore
  umbrella(B, 0.75, y + 2.5, -0.6, 1.0, any(B, 2), 0.4);
  stick(B, K.wood, B.L.wood, 0.75, y, -0.6, 0.75, y + 2.5, -0.6, 0.05);
  B.put(K.plain, raw(P.cyl(0.05, 0.075, 0.6, 9)).rotateX(Math.PI / 2 - 0.15), B.C.metal, -0.75, y + 1.15, 0.5, null, soft); // (a glass to look through)
  stick(B, K.wood, B.L.wood, -0.75, y, 0.5, -0.75, y + 1.1, 0.5, 0.04);
  tufts(B, 0.8, 2.4, 14, true);
}
function oldheap(B) {
  const { K } = B,
    r = seeded(8);
  lump(B, 0, -0.1, -0.4, [4.4, 2.0, 3.4], moss(B));
  lump(B, 1.8, -0.1, 0.8, [3.0, 1.2, 2.4], moss(B, 1));
  for (let i = 0; i < (B.lite ? 9 : 24); i++) {
    const a = r() * TAU,
      d = 0.6 + r() * 3.0,
      y = 1.85 * Math.sqrt(Math.max(0, 1 - (d / 4.2) ** 2)) - 0.12;
    thing(
      B,
      i * 5 + 1,
      mix(any(B, i), moss(B), 0.3),
      Math.sin(a) * d * 1.15,
      y,
      -0.4 + Math.cos(a) * d * 0.9,
      0.55 + r() * 0.35,
      r() * 6,
    );
  }
  // the end of a bed, half a clock, and on the top what was worth keeping
  const f = B.face(-1.9, 2.1, -0.25),
    c = mix(B.C.metal, moss(B), 0.25);
  f(K.plain, tube([[-0.8, 0, 0, 0.06], [-0.8, 1.5, 0, 0.06], [-0.4, 1.9, 0, 0.06], [0.4, 1.9, 0, 0.06], [0.8, 1.5, 0, 0.06], [0.8, 0, 0, 0.06]], { seg: 7, smooth: 3 }), c, 0, 0, 0, { rz: 0.12 }, soft); // prettier-ignore
  for (let i = -2; i <= 2; i++) f(K.plain, P.cyl(0.03, 0.03, 1.7, 6), c, i * 0.27, 0.95, 0, { rz: 0.12 }, soft);
  f(K.plain, raw(new THREE.CircleGeometry(0.6, 22)), '#f4ecd8', 3.4, 0.75, 0.6, { rx: -0.35 }, { edge: 0, double: true });
  f(K.plain, raw(new THREE.TorusGeometry(0.6, 0.08, 6, 22)), c, 3.4, 0.75, 0.6, { rx: -0.35 }, soft);
  for (const [a, l] of [[0.5, 0.4], [2.7, 0.28]]) f(K.plain, P.box(0.05, l, 0.02), '#2e2a34', 3.4 + Math.sin(a) * l * 0.45, 0.75 + Math.cos(a) * l * 0.42, 0.64, { rz: -a, rx: -0.35 }, flat); // prettier-ignore
  B.put(K.plain, loft([{ y: 0.72, r: 0.1 }, { y: 0.6, r: 0.13 }, { y: 0.36, r: 0.3 }, { y: 0.1, r: 0.2 }, { y: 0, r: 0.22 }], { seg: 16, top: true }), any(B, 1), 0.2, 1.84, -0.4, null, soft); // prettier-ignore
  for (let i = 0; i < 3; i++) B.put(K.plain, P.blob(0.1), B.C.flowers[i], 0.12 + i * 0.09, 2.72 + (i % 2) * 0.1, -0.4, null, flat), stick(B, K.plain, moss(B, i), 0.2, 2.5, -0.4, 0.12 + i * 0.09, 2.7, -0.4, 0.025); // prettier-ignore
  tree(B, -2.6, -2.2, 5.4, {});
  ivy(B, B.face(1.8, 2.8, 0), 0, 1.0, 3, 0.8, 9);
  tufts(B, 4, 6.2, 34, true);
}
/* The wheel: 19 m from its middle to where the seats hang. All of it turns; what hangs from it stays the right way up, near enough, each on its own hook */
const WHEEL = { r: 17, y: 21.8, speed: 0.05 };
function greatwheel(B) {
  const { K } = B,
    { r: R, y } = WHEEL,
    lite = B.lite;
  for (const z of [-2.6, 2.6]) {
    for (const s of [-1, 1]) {
      stick(B, K.wood, B.L.wood, s * 8, 0, z * 1.5, 0, y, z, 0.6);
      stick(B, K.wood, tone(B.L.wood, 0.86), s * 6.1, 5, z * 1.38, s * -3.2, 12.2, z * 1.18, 0.28);
      B.put(K.stone, P.box(2.2, 1.0, 2.2), B.L.stone, s * 8, 0.3, z * 1.5, null, { uv: 2, edge: 0.3 });
    }
    ringAt(B, K.plain, any(B, 0), 0, y, z * 1.1, 1.0, 0.25);
  }
  stick(B, K.wood, tone(B.L.wood, 0.7), 0, y, -3.2, 0, y, 3.2, 0.7);
  turning(B, [0, y, 0], { speed: WHEEL.speed }, (q) => {
    for (const z of [-1.7, 1.7]) {
      ringAt(q, q.K.wood, any(q, 1), 0, 0, z, R, 0.24);
      ringAt(q, q.K.wood, any(q, 3), 0, 0, z, R * 0.62, 0.14);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        stick(q, q.K.wood, i % 2 ? '#f2ead6' : any(q, 0), 0, 0, z, Math.sin(a) * R, Math.cos(a) * R, z, 0.17);
        q.put(
          q.K.glow,
          P.ball(0.2, 8, 6),
          i % 2 ? '#ffe0a0' : q.C.light,
          Math.sin(a + 0.196) * R,
          Math.cos(a + 0.196) * R,
          z * 1.12,
          null,
          flat,
        );
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      stick(q, q.K.wood, tone(q.L.wood, 0.8), Math.sin(a) * R, Math.cos(a) * R, -2, Math.sin(a) * R, Math.cos(a) * R, 2, 0.22);
    }
  });
  // the seats, each turned as far back as the wheel has turned: always level
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    turning(B, [0, y, 0], { speed: WHEEL.speed, orbit: [Math.sin(a) * R, Math.cos(a) * R] }, (q) => {
      for (const s of [-1, 1])
        for (const e of [-1, 1]) stick(q, q.K.plain, '#cdb88a', 0, 0, s * 1.2, e * 1.0, -2.5, s * 0.8, 0.07);
      seat(q, i);
    });
  }
  // where one gets on, with a rope for those who wait, and a hut made of one piano
  B.put(K.wood, P.box(6.5, 0.3, 5.0), B.L.wood, 0, 0.85, 0, null, { edge: 0.4, uv: 1.4 });
  for (let i = 0; i < 3; i++)
    B.put(K.wood, P.box(2.4, 0.26, 0.5), B.L.wood, 0, 0.16 + i * 0.27, 3.9 - i * 0.45, null, { edge: 0.4, uv: 1.4 });
  B.put(K.wood, P.box(2.0, 1.6, 0.9), '#5a3a34', 5.4, 0.8, 4.2, { ry: -0.3 }, soft);
  B.face(5.4, 4.2, -0.3)(K.plain, P.box(1.7, 0.08, 0.4), '#f6f2e6', 0, 0.95, 0.6, null, flat);
  umbrella(B, 5.4, 3.5, 4.3, 1.6, any(B, 2), 0.3);
  stick(B, K.wood, B.L.wood, 5.4, 0, 4.3, 5.4, 3.5, 4.3, 0.09);
  const r = seeded(12);
  for (let i = 0; i < (lite ? 8 : 22); i++)
    thing(B, i, any(B, i), -11 + r() * 22, 0, 6 + r() * 3 * (i % 2 ? 1 : -4.6), 0.6 + r() * 0.5, r() * 6);
  B.light(0, 3, 3);
  B.light(0, y, 3.4);
  tufts(B, 7, 20, 50, true);
}
// a boat, a bath, a bed, half a coach, a sofa, a teacup, a pulpit, a cupboard: with its floor at -3.3
function seat(q, i) {
  const { K } = q,
    c = any(q, i),
    y = -3.6;
  if (i === 0) {
    const hull = Object.assign(Object.create(q), {
      put: (k, g, col, x, yy, z, t, o) => q.put(k, raw(g).rotateX(0), col, x, yy, z, t, o),
    });
    q.put(K.wood, P.box(2.2, 0.16, 1.2), c, 0, y + 0.15, 0, null, soft);
    void boat, hull; // (upside down is how a finder's boat lies on a house; this one is the right way up)
    for (const s of [-1, 1])
      q.put(
        K.wood,
        slab(
          [
            [-1.7, 0.9],
            [-1.1, 0.05],
            [1.1, 0.05],
            [1.9, 1.05],
          ],
          0.1,
        ),
        c,
        0,
        y + 0.1,
        s * 0.62,
        { rx: s * 0.2 },
        soft,
      );
    for (const s of [-1, 1]) q.put(K.wood, P.box(0.12, 0.95, 1.1), tone(c, 0.85), s * 1.35, y + 0.55, 0, { rz: -s * 0.6 }, soft);
    for (const x of [-0.6, 0.5]) q.put(K.wood, P.box(0.34, 0.08, 1.2), q.L.wood, x, y + 0.6, 0, null, soft);
  } else if (i === 1 || i === 5) {
    const bath = i === 1;
    q.put(K.plain, loft(bath ? [{ y: 1.0, rx: 1.35, rz: 0.75, n: 2.6 }, { y: 0.2, rx: 1.0, rz: 0.52, n: 2.6 }, { y: 0, rx: 0.7, rz: 0.35 }] : [{ y: 1.4, r: 1.35 }, { y: 0.8, r: 1.2 }, { y: 0.2, r: 0.7 }, { y: 0, r: 0.55 }], { seg: 24, bottom: true }), bath ? '#f6f4ee' : c, 0, y, 0, null, { edge: 0, double: true }); // prettier-ignore
    if (!bath) {
      ringAt(q, K.plain, c, 1.45, y + 0.8, 0, 0.42, 0.1);
      ringAt(q, K.plain, '#f6f4ee', 0, y + 1.4, 0, 1.35, 0.07, { rx: Math.PI / 2 }, flat);
    } else
      q.put(
        K.plain,
        tube(
          [
            [-1.3, 0.9, 0, 0.06],
            [-1.35, 1.7, 0, 0.06],
            [-0.9, 1.75, 0, 0.09],
          ],
          { seg: 6, smooth: 3 },
        ),
        q.C.metal,
        0,
        y,
        0,
        null,
        soft,
      );
  } else if (i === 2) {
    q.put(K.wood, P.box(2.5, 0.3, 1.5), q.L.wood, 0, y + 0.45, 0, null, soft);
    q.put(K.cloth, P.box(2.3, 0.3, 1.4), c, 0.05, y + 0.72, 0, null, soft);
    q.put(K.plain, P.ball(0.34, 10, 7), '#fffaf0', -0.95, y + 0.98, 0, { sy: 0.5, sz: 1.5 }, soft);
    for (const s of [-1, 1]) for (const z of [-0.7, 0.7]) q.put(K.plain, P.cyl(0.05, 0.05, s < 0 ? 1.7 : 1.2, 7), q.C.metal, s * 1.25, y + (s < 0 ? 0.85 : 0.6), z, null, soft), ball(q, K.plain, q.C.metal, s * 1.25, y + (s < 0 ? 1.75 : 1.25), z, 0.1); // prettier-ignore
  } else if (i === 3) {
    q.put(
      K.wood,
      slab(
        [
          [-1.2, 0.3],
          [1.0, 0.3],
          [1.2, 0.9],
          [1.2, 2.2],
          [-1.2, 2.2],
          [-1.5, 0.9],
        ],
        1.4,
      ),
      c,
      0,
      y,
      0,
      null,
      soft,
    );
    for (const s of [-1, 1])
      for (const x of [-0.55, 0.5]) q.put(K.glow, P.box(0.75, 0.75, 0.05), '#ffe0a0', x, y + 1.65, s * 0.71, null, flat);
    for (const s of [-1, 1]) for (const x of [-0.9, 0.8]) ringAt(q, K.wood, '#f2ead6', x, y + 0.3, s * 0.8, 0.42, 0.07); // prettier-ignore
  } else if (i === 4) {
    q.put(K.cloth, P.box(2.4, 0.6, 1.1), c, 0, y + 0.35, 0, null, soft);
    q.put(
      K.cloth,
      slab(
        [
          [-1.25, 0],
          [1.25, 0],
          [1.2, 0.9],
          [0.6, 1.15],
          [0, 0.95],
          [-0.6, 1.15],
          [-1.2, 0.9],
        ],
        0.3,
      ),
      tone(c, 0.92),
      0,
      y + 0.5,
      -0.5,
      null,
      soft,
    );
    for (const s of [-1, 1])
      q.put(K.cloth, raw(P.cyl(0.26, 0.26, 1.15, 12)).rotateX(Math.PI / 2), tone(c, 1.1), s * 1.2, y + 0.85, 0, null, soft);
  } else if (i === 6) {
    q.put(
      K.wood,
      loft(
        [
          { y: 1.5, r: 0.85, n: 6 },
          { y: 0.5, r: 0.8, n: 6 },
          { y: 0, r: 0.35, n: 6 },
        ],
        { seg: 24, bottom: true },
      ),
      '#7a4f34',
      0,
      y,
      0,
      null,
      { edge: 0, double: true },
    );
    q.put(K.cloth, P.box(0.7, 0.8, 0.04), c, 0, y + 1.0, 0.84, null, soft);
    q.put(K.wood, P.box(1.0, 0.08, 0.6), '#7a4f34', 0, y + 1.75, 0.6, { rx: 0.4 }, soft);
  } else {
    q.put(K.wood, P.box(1.7, 2.3, 1.0), c, 0, y + 1.15, 0, null, soft);
    for (const s of [-1, 1]) q.put(K.wood, P.box(0.75, 1.9, 0.06), tone(c, 1.15), s * 0.4, y + 1.2, 0.52, s > 0 ? { ry: 0.5 } : null, soft), ball(q, K.plain, q.C.metal, s * 0.08, y + 1.2, 0.6, 0.05, flat); // prettier-ignore
    // (and the cat)
    q.put(K.plain, P.ball(0.24, 10, 8), '#3a3440', 0.45, y + 2.55, 0.1, { sx: 1.5 }, flat);
    ball(q, K.plain, '#3a3440', 0.82, y + 2.72, 0.2, 0.17, flat);
    for (const s of [-1, 1]) q.put(K.plain, raw(P.cone(0.06, 0.14, 4)), '#3a3440', 0.82 + s * 0.09, y + 2.9, 0.2, null, flat);
  }
}
export { bathbed, greatwheel, highchair, loosedoor, oarpost, oldheap, panman };
