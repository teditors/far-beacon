/* What the dome people leave on their land (content/marks.js) */
import { loft } from '../../shape.js';
import { P, TAU, THREE, ball, flat, lump, mix, moss, raw, ringAt, seeded, soft, stick, tone, tree, tube, tufts } from './kit.js';

const pale = (B) => mix('#f4f2ea', B.C.wall, 0.12);
const glassy = '#cfe8e4';
// a bubble one sees through: only its frame, and a gleam. r wide, from y up
function bubble(B, x, y, z, r, o) {
  o = o || {};
  const { K } = B,
    n = o.n || 6,
    c = o.c || pale(B),
    t = o.t || 0.035 * Math.sqrt(r),
    P3 = (a, b) => [x + Math.sin(a) * Math.cos(b) * r, y + Math.sin(b) * r, z + Math.cos(a) * Math.cos(b) * r];
  const lo = o.lo === undefined ? 0 : o.lo; // the lowest ring's height as an angle
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const pts = [];
      for (let j = 0; j <= 7; j++) {
        const b = lo + ((Math.PI / 2 - lo) * j) / 7;
        if (o.gone && o.gone(i, j)) break;
        pts.push([...P3((i / n) * TAU + s * (j / 7) * 0.9 * (TAU / n), b), t]);
      }
      if (pts.length > 1) B.put(K.plain, tube(pts, { seg: 5 }), c, 0, 0, 0, null, flat);
    }
  for (const b of [0, 0.42, 0.85]) if (!o.gone || b < 0.5) ringAt(B, K.plain, c, x, y + Math.sin(lo + b) * r, z, Math.cos(lo + b) * r, t, { rx: Math.PI / 2 }, flat); // prettier-ignore
  if (!o.gone) for (const [a, w] of [[-0.6, 0.5], [-0.48, 0.3]]) B.put(K.glow, tube([0, 1, 2, 3].map((j) => [...P3(a, 0.35 + j * w * 0.4), t * 0.8]), { seg: 4 }), '#f8fffc', 0, 0, 0, null, flat); // prettier-ignore
}
function flower(B, x, y, z, h, c) {
  const { K } = B;
  B.put(
    K.plain,
    tube(
      [
        [x, y, z, 0.03],
        [x + h * 0.08, y + h * 0.6, z, 0.025],
        [x, y + h, z, 0.02],
      ],
      { seg: 5, smooth: 3 },
    ),
    '#5f9a50',
    0,
    0,
    0,
    null,
    flat,
  );
  for (let i = 0; i < 6; i++) B.put(K.plain, P.ball(h * 0.11, 8, 6), c, x + Math.sin((i / 6) * TAU) * h * 0.13, y + h * 1.02, z + Math.cos((i / 6) * TAU) * h * 0.13, null, flat); // prettier-ignore
  ball(B, K.plain, '#f4d060', x, y + h * 1.06, z, h * 0.08, flat);
}
function bellglass(B) {
  const { K } = B;
  B.put(
    K.plain,
    loft(
      [
        { y: 0.42, r: 0.95 },
        { y: 0.3, r: 1.1 },
        { y: 0, r: 1.15 },
      ],
      { seg: 24, top: true },
    ),
    pale(B),
    0,
    0,
    0,
    null,
    soft,
  );
  lump(B, 0, 0.38, 0, [0.8, 0.22, 0.8], moss(B));
  flower(B, 0, 0.5, 0, 0.75, B.C.flowers[0]);
  bubble(B, 0, 0.85, 0, 0.98, { lo: -0.4 });
  ball(B, K.plain, pale(B), 0, 1.88, 0, 0.1);
  tufts(B, 1.2, 2.2, 12);
}
function hives(B) {
  const { K } = B;
  for (const [x, z, s] of [
    [-1.6, 0, 1],
    [0.2, -1.2, 1.2],
    [1.7, 0.2, 0.9],
  ]) {
    // prettier-ignore
    for (const a of [0, 2.1, 4.2]) stick(B, K.wood, B.L.wood, x + Math.sin(a) * 0.4, 0, z + Math.cos(a) * 0.4, x + Math.sin(a) * 0.25, 0.7, z + Math.cos(a) * 0.25, 0.06);
    B.put(K.plain, loft([{ y: 1.1, r: 0.03 }, { y: 1.0, r: 0.24 }, { y: 0.72, r: 0.46 }, { y: 0.36, r: 0.56 }, { y: 0.08, r: 0.44 }, { y: 0, r: 0.3 }], { seg: 18, fold: (a, t) => 1 + 0.03 * Math.sin(t * 26) }), pale(B), x, 0.65, z, { s }, soft); // prettier-ignore
    const f = B.face(x, z, 0.4 * x);
    f(K.plain, raw(new THREE.CircleGeometry(0.11, 12)), '#3a3440', 0, 0.65 + 0.4 * s, 0.56 * s, null, flat);
    f(K.plain, P.box(0.34, 0.04, 0.2), B.L.wood, 0, 0.65 + 0.26 * s, 0.6 * s, null, flat);
  }
  const r = seeded(4);
  for (let i = 0; i < (B.lite ? 4 : 14); i++)
    ball(B, K.plain, i % 2 ? '#f0c040' : '#4a3a30', (r() - 0.5) * 4, 1.2 + r() * 1.3, (r() - 0.5) * 3, 0.035, flat);
  tufts(B, 0.6, 3.6, 40, true);
}
function raincup(B) {
  const { K } = B;
  B.put(
    K.plain,
    tube(
      [
        [0, 0, 0, 0.26],
        [0.22, 1.1, 0, 0.16],
        [0.1, 2.4, 0, 0.13],
        [0, 3.1, 0, 0.2],
      ],
      { seg: 10, smooth: 4 },
    ),
    pale(B),
    0,
    0,
    0,
    null,
    soft,
  );
  B.put(K.plain, loft([{ y: 1.25, r: 1.6 }, { y: 0.9, r: 1.3 }, { y: 0.4, r: 0.75 }, { y: 0, r: 0.16 }], { seg: 30, fold: (a, t) => 1 + 0.05 * (1 - t) * Math.sin(a * 5) }), pale(B), 0, 3.0, 0, null, { edge: 0, double: true }); // prettier-ignore
  B.put(K.plain, raw(new THREE.CircleGeometry(1.1, 24)).rotateX(-Math.PI / 2), '#8cc8d0', 0, 3.82, 0, null, flat);
  B.put(
    K.plain,
    tube(
      [
        [0.24, 1.5, 0.05, 0.05],
        [0.4, 1.45, 0.4, 0.05],
        [0.4, 1.15, 0.52, 0.045],
      ],
      { seg: 6, smooth: 3 },
    ),
    pale(B),
    0,
    0,
    0,
    null,
    soft,
  );
  B.put(K.plain, P.cyl(0.02, 0.03, 0.6, 5), '#bfe4ec', 0.4, 0.84, 0.52, null, flat);
  B.put(
    K.plain,
    loft(
      [
        { y: 0.5, r: 0.55 },
        { y: 0.2, r: 0.42 },
        { y: 0, r: 0.3 },
      ],
      { seg: 18 },
    ),
    pale(B),
    0.4,
    0,
    0.6,
    null,
    { edge: 0, double: true },
  );
  B.put(K.plain, raw(new THREE.CircleGeometry(0.46, 16)).rotateX(-Math.PI / 2), '#8cc8d0', 0.4, 0.4, 0.6, null, flat);
  tufts(B, 0.7, 1.8, 16, true);
}
function pebblelamps(B) {
  const { K } = B;
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 1.7,
      z = 0.7 * Math.sin(i * 1.7),
      s = 0.3 + 0.12 * ((i * 5) % 3);
    lump(B, x, 0.06, z, [s * 1.3, s * 0.85, s], pale(B));
    B.put(K.glow, P.ball(s * 0.34, 10, 7), B.C.light, x, 0.08 + s * 0.68, z, null, flat);
    if (i % 3 === 0) B.light(x, 0.6, z);
  }
  tufts(B, 1, 5, 14);
}
function mossring(B) {
  const { K } = B;
  for (let i = 0; i < 9; i++) {
    if (i === 0) continue; // (a way in)
    const a = (i / 9) * TAU,
      [x, z] = [Math.sin(a) * 3.4, Math.cos(a) * 3.4];
    lump(B, x, 0, z, [0.62, 0.5, 0.62], moss(B, i));
    B.put(K.plain, P.cyl(0.42, 0.5, 0.3, 12), mix(pale(B), moss(B), 0.3), x, 0.1, z, null, soft);
  }
  lump(B, 0, 0.1, 0, [0.62, 1.15, 0.5], mix(B.L.stone, '#e4e4dc', 0.5));
  lump(B, 0.1, 0.02, 0.1, [0.95, 0.3, 0.9], moss(B, 1));
  // raked, round and round
  for (let i = 0; i < 4; i++) ringAt(B, K.plain, '#e8e0cc', 0, 0.02, 0, 1.2 + i * 0.42, 0.045, { rx: Math.PI / 2 }, flat);
  for (let i = 0; i < 8; i++)
    flower(B, Math.sin(i * 2.4) * 4.3, 0, Math.cos(i * 2.4) * 4.3, 0.42, B.C.flowers[i % B.C.flowers.length]);
}
function oldbubble(B) {
  const { K } = B;
  B.put(K.plain, raw(new THREE.CylinderGeometry(4.6, 4.8, 0.7, 26, 1, true)), mix(pale(B), moss(B), 0.25), 0, 0.3, 0, null, {
    edge: 0.3,
    double: true,
  });
  bubble(B, 0, 0.6, 0, 4.5, {
    n: 9,
    t: 0.08,
    c: mix(pale(B), moss(B), 0.18),
    gone: (i, j) => j > [6, 7, 4, 2, 3, 1, 2, 5, 6][i],
  });
  tree(B, 0, -1.5, 9.4, { w: 0.4, n: 7 });
  tree(B, -2.2, 0.6, 5, { n: 4 });
  const r = seeded(9);
  for (let i = 0; i < (B.lite ? 14 : 40); i++) {
    // it has gone on, outward
    const a = r() * TAU,
      d = 1 + r() * 5.6,
      s = 0.35 + r() * 0.55;
    lump(B, Math.sin(a) * d, 0, Math.cos(a) * d, [s, s * 0.9, s], moss(B, i));
    if (i % 3 === 0) flower(B, Math.sin(a) * d, s * 0.6, Math.cos(a) * d, 0.6, B.C.flowers[(i / 3) % B.C.flowers.length]);
  }
  for (let i = 0; i < 6; i++) B.put(K.plain, raw(new THREE.CircleGeometry(0.6, 3)), glassy, Math.sin(i * 1.9) * 5.3, 0.12, Math.cos(i * 1.9) * 5.3, { rx: -1.4, ry: i }, { edge: 0, ink: 0.4, double: true }); // prettier-ignore
}
/* The first tree, through what was the first dome, with their round houses in it like fruit */
function mothertree(B) {
  const { K } = B,
    bark = mix(B.L.wood, '#a08a72', 0.6),
    r = seeded(21),
    H = 44;
  B.put(K.plain, loft([{ y: 27, r: 1.7 }, { y: 18, r: 2.3 }, { y: 9, r: 3.0 }, { y: 3, r: 4.1 }, { y: 0, r: 6.2 }, { y: -1, r: 7.4 }], { seg: B.lite ? 14 : 26, fold: (a, t) => 1 + 0.1 * Math.sin(a * 5 + t * 5) + 0.05 * Math.sin(a * 11) }), bark, 0, 0, 0, null, soft); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.2,
      l = 10 + r() * 5;
    B.put(K.plain, tube([[Math.sin(a) * 4, 2.6, Math.cos(a) * 4, 1.2], [Math.sin(a) * 7, 0.7, Math.cos(a) * 7, 0.75], [Math.sin(a + 0.2) * l, -0.2, Math.cos(a + 0.2) * l, 0.3]], { seg: 7, smooth: 3 }), bark, 0, 0, 0, null, soft); // prettier-ignore
  }
  // branches, and on each its cloud of leaves
  const tips = [];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      y0 = 15 + (i % 6) * 2.2,
      l = 9 + r() * 8 - Math.max(0, i - 7) * 1.5,
      y1 = y0 + 8 + r() * 7,
      tip = [Math.sin(a) * l, y1, Math.cos(a) * l];
    tips.push(tip);
    B.put(K.plain, tube([[Math.sin(a) * 1.2, y0, Math.cos(a) * 1.2, 1.1], [Math.sin(a) * l * 0.55, y0 + (y1 - y0) * 0.35, Math.cos(a) * l * 0.55, 0.75], [...tip, 0.4]], { seg: 7, smooth: 3 }), bark, 0, 0, 0, null, soft); // prettier-ignore
  }
  tips.push([0, H - 7, 0]);
  tips.forEach(([x, y, z], i) => {
    const s = 6.6 + (i % 3) * 1.3;
    for (let j = 0; j < (B.lite ? 2 : 4); j++) {
      const a = j * 2.1 + i,
        q = j ? 0.62 : 1;
      B.put(K.plain, sculpt9(B), moss(B, i + j), x + (j ? Math.sin(a) * s * 0.75 : 0), y + (j ? 1.5 - j * 0.8 : 1.5), z + (j ? Math.cos(a) * s * 0.75 : 0), { sx: s * q, sy: s * 0.62 * q, sz: s * q }, { edge: 0, ink: 0.6 }); // prettier-ignore
    }
  });
  // the first dome, that it went through: the ring of it still about its foot
  const c = pale(B);
  B.put(K.plain, raw(new THREE.CylinderGeometry(11.6, 11.9, 0.9, 40, 1, true)), c, 0, 0.05, 0, null, { edge: 0.3, double: true });
  bubble(B, 0, 0.4, 0, 11.4, { n: 14, t: 0.13, c, gone: (i, j) => j > [4, 5, 5, 3, 4, 5, 4, 2, 0, 2, 4, 5, 5, 4][i] });
  // round houses hung among the leaves, with their lamps lit; a stair of steps let into the trunk; a bridge
  for (const [i, s] of [
    [0, 2.3],
    [2, 2.0],
    [4, 2.5],
    [6, 1.9],
    [8, 2.2],
    [9, 1.8],
  ]) {
    // prettier-ignore
    const [x, y, z] = tips[i],
      hy = y - 6.2;
    stick(B, K.plain, '#d8ccb0', x, y - 1, z, x, hy + s, z, 0.09);
    B.put(K.plain, P.ball(s, B.lite ? 12 : 20, B.lite ? 9 : 14), c, x, hy, z, null, soft);
    for (let q = 0; q < 5; q++) {
      const a = q * 1.26 + i;
      B.face(x + Math.sin(a) * s * 0.985, z + Math.cos(a) * s * 0.985, a)(
        K.glow,
        raw(new THREE.CircleGeometry(s * 0.27, 16)),
        B.C.light,
        0,
        hy + 0.1,
        0.03,
        null,
        flat,
      );
    }
    ringAt(B, K.wood, B.L.wood, x, hy - s * 0.42, z, s * 1.16, 0.16, { rx: Math.PI / 2 });
  }
  for (let i = 0; i < 46; i++) {
    const a = i * 0.36,
      y = 0.6 + i * 0.42,
      d = 3.0 + 2.6 * Math.max(0, 1 - y / 7) - Math.min(0.9, y * 0.04);
    B.put(K.wood, P.box(0.34, 0.12, 1.5), B.L.wood, Math.sin(a) * (d + 0.4), y, Math.cos(a) * (d + 0.4), { ry: a }, soft);
  }
  for (const [p, q] of [
    [0, 2],
    [4, 6],
  ]) {
    // prettier-ignore
    const [a, b] = [tips[p], tips[q]],
      pts = Array.from({ length: 11 }, (_, j) => {
        const t = j / 10;
        return [a[0] + (b[0] - a[0]) * t, a[1] - 7 + (b[1] - a[1]) * t - 2.4 * Math.sin(t * Math.PI), a[2] + (b[2] - a[2]) * t, 0.13];
      });
    B.put(K.wood, tube(pts, { seg: 5 }), B.L.wood, 0, 0, 0, null, soft);
    B.put(
      K.plain,
      tube(
        pts.map(([x, y, z]) => [x, y + 1.1, z, 0.05]),
        { seg: 4 },
      ),
      '#d8ccb0',
      0,
      0,
      0,
      null,
      flat,
    );
  }
  for (let i = 0; i < 9; i++) B.light(Math.sin(i * 2.4) * 9, 12 + i, Math.cos(i * 2.4) * 9);
  for (let i = 0; i < 40; i++) {
    const a = r() * TAU,
      d = 7 + r() * 16;
    if (i % 2) lump(B, Math.sin(a) * d, 0, Math.cos(a) * d, [0.6, 0.45, 0.6], moss(B, i));
    else flower(B, Math.sin(a) * d, 0, Math.cos(a) * d, 0.6, B.C.flowers[(i / 2) % B.C.flowers.length]);
  }
}
let ball9 = {};
const sculpt9 = (B) => (ball9[B.lite] = ball9[B.lite] || raw(new THREE.IcosahedronGeometry(1, B.lite ? 1 : 2))).clone();
void tone;
export { bellglass, bubble, hives, mossring, mothertree, oldbubble, pebblelamps, raincup };
