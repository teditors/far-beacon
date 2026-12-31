/* What the Afronauts leave on their land (content/marks.js) */
import { loft } from '../../shape.js';
import { plate, slab, starPts } from '../cut.js';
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
  soft,
  stick,
  tone,
  tree,
  tube,
  tufts,
  turning,
} from './kit.js';

const gold = (B) => mix('#e8b23c', B.C.metal, 0.4);
const dark = '#2a2436';
const neon = (B, i) => B.C.cloth[i % B.C.cloth.length];

function mast(B) {
  const { K } = B;
  for (const a of [0, 2.1, 4.2]) stick(B, K.chrome, '#c8ccd8', Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95, 0, 5.2, 0, 0.1);
  B.put(K.chrome, P.cyl(0.07, 0.12, 4, 9), gold(B), 0, 6.6, 0, null, soft);
  for (let i = 0; i < 4; i++) ringAt(B, K.plain, neon(B, i), 0, 1.4 + i * 0.95, 0, 0.72 - i * 0.14, 0.05, { rx: Math.PI / 2 });
  turning(B, [0, 6.3, 0], { speed: 0.12, axis: 'y' }, (q) => {
    q.put(q.K.plain, loft([{ y: 0.95, r: 1.7 }, { y: 0.55, r: 1.35 }, { y: 0.15, r: 0.7 }, { y: 0, r: 0.1 }], { seg: 26 }), gold(q), 0, 0, 0.1, { rx: 1.0 }, { edge: 0, double: true, gloss: 0.5 }); // prettier-ignore
    q.put(
      q.K.plain,
      tube(
        [
          [0, 0.1, 0.2, 0.05],
          [0, 1.0, 1.5, 0.05],
        ],
        { seg: 6 },
      ),
      '#c8ccd8',
      0,
      0,
      0,
      null,
      soft,
    );
    q.put(q.K.glow, P.ball(0.13, 10, 8), neon(q, 1), 0, 1.0, 1.55, null, flat);
  });
  ball(B, K.glow, '#ff7a5a', 0, 8.7, 0, 0.12, flat);
  B.light(0, 6.6, 0);
  // the ear at the foot, worn bright
  B.put(
    K.plain,
    loft(
      [
        { y: 0.5, r: 0.34 },
        { y: 0.2, r: 0.16 },
        { y: 0, r: 0.07 },
      ],
      { seg: 14 },
    ),
    gold(B),
    0,
    1.35,
    0.42,
    { rx: 1.3 },
    { edge: 0, double: true },
  );
  tufts(B, 1.1, 2, 10);
}
function starpost(B) {
  const { K } = B;
  B.put(K.chrome, P.cyl(0.1, 0.12, 3.6, 10), '#c8ccd8', 0, 1.8, 0, null, soft);
  ringAt(B, K.plain, gold(B), 0, 4.1, 0, 0.5, 0.08);
  B.put(K.plain, slab(starPts(0.4, 5, 0.42), 0.1), neon(B, 1), 0, 4.1, 0, null, soft);
  for (let i = 0; i < 3; i++) {
    const a = [1.3, -1.6, 0.1][i],
      f = B.face(0, 0, a);
    f(K.plain, slab([[-0.2, -0.2], [1.5, -0.2], [1.9, 0], [1.5, 0.2], [-0.2, 0.2]], 0.07), i === 2 ? dark : neon(B, i), 0, 3.2 - i * 0.55, 0.12, i === 2 ? { rz: 1.2 } : null, soft); // prettier-ignore
    if (!B.lite && i < 2)
      for (let j = 0; j < 4; j++) f(K.glow, P.box(0.2, 0.06, 0.02), B.C.light, 0.15 + j * 0.3, 3.2 - i * 0.55, 0.17, null, flat);
  }
  tufts(B, 0.3, 1, 8, true);
}
function ringpad(B) {
  const { K } = B;
  B.put(K.plain, raw(new THREE.CylinderGeometry(6.2, 6.4, 0.16, 48)), '#4a4458', 0, 0.05, 0, null, soft);
  for (let i = 0; i < 4; i++)
    ringAt(B, i % 2 ? K.glow : K.plain, i % 2 ? neon(B, i) : gold(B), 0, 0.15, 0, 1.5 + i * 1.5, 0.08, { rx: Math.PI / 2 }, flat);
  B.put(K.plain, raw(plate(starPts(1.2, 5, 0.42))).rotateX(-Math.PI / 2), B.C.light, 0, 0.16, 0, null, flat);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ball(B, K.glow, i % 3 ? B.C.light : '#ff7a5a', Math.sin(a) * 6.1, 0.24, Math.cos(a) * 6.1, 0.14, flat);
  }
  // the broom
  stick(B, K.wood, B.L.wood, 6.9, 0, 0.6, 6.5, 1.7, 0.2, 0.05);
  B.put(K.plain, raw(P.cone(0.2, 0.5, 8)), '#d8b050', 6.92, 0.22, 0.62, { rz: 0.22 }, soft);
  B.light(0, 0.6, 0);
}
function bassstone(B) {
  const { K } = B,
    boxes = [[0, 0, 2.5, 2.3, 1.8, 0], [0.1, 2.3, 2.0, 1.7, 1.5, 0.05], [-0.1, 4.0, 1.5, 1.2, 1.2, -0.06]]; // prettier-ignore
  boxes.forEach(([x, y, w, h, d, ry], i) => {
    B.put(K.wood, P.box(w, h, d), i % 2 ? neon(B, 2) : dark, x, y + h / 2, 0, { ry }, soft);
    const f = B.face(x + Math.sin(ry) * (d / 2), Math.cos(ry) * (d / 2), ry),
      cones = i === 0 ? [[0, 1.12, 0.86]] : i === 1 ? [[-0.45, 0.85, 0.42], [0.45, 0.85, 0.42]] : [[0, 0.6, 0.4]]; // prettier-ignore
    for (const [u, v, r] of cones) {
      f(K.plain, raw(new THREE.TorusGeometry(r, 0.09, 7, 26)), gold(B), u, y + v, 0.03, null, soft);
      f(
        K.plain,
        raw(new THREE.ConeGeometry(r, r * 0.45, 24, 1, true)).rotateX(-Math.PI / 2),
        '#4a4054',
        u,
        y + v,
        -0.1 + r * 0.05,
        null,
        { edge: 0, double: true },
      );
      f(K.plain, raw(new THREE.CircleGeometry(r * 0.96, 24)), '#3a3244', u, y + v, 0.012, null, flat);
      f(K.plain, raw(new THREE.SphereGeometry(r * 0.36, 14, 8, 0, TAU, 0, Math.PI / 2)).rotateX(Math.PI / 2).scale(1, 1, 0.5), neon(B, i), u, y + v, 0.02, null, soft); // prettier-ignore
    }
  });
  // the grass lies flat before it
  for (let i = 0; i < 4; i++)
    ringAt(B, K.plain, moss(B, i), 0, 0.03, 2.4 + i * 0.1, 0.9 + i * 0.75, 0.07, { rx: Math.PI / 2 }, flat);
  B.put(K.chrome, P.cyl(0.03, 0.03, 1.6, 6), '#c8ccd8', 0.4, 6, 0, { rz: -0.2 }, soft);
}
function goldgate(B) {
  const { K } = B,
    pts = (r, y) =>
      Array.from({ length: 17 }, (_, i) => [Math.cos((i / 16) * Math.PI) * r, y + Math.sin((i / 16) * Math.PI) * r * 0.95, 0]);
  for (const s of [-1, 1]) {
    B.put(
      K.plain,
      slab(
        [
          [-0.6, 0],
          [0.6, 0],
          [0.36, 3.6],
          [-0.36, 3.6],
        ],
        0.9,
      ),
      gold(B),
      s * 2.6,
      0,
      0,
      null,
      soft,
    );
    for (let i = 0; i < 3; i++)
      B.put(K.plain, P.box(1.05 - i * 0.1, 0.18, 0.98), [neon(B, 0), dark, neon(B, 2)][i], s * 2.6, 0.7 + i * 1.0, 0, null, soft);
  }
  [[2.6, 0.4, gold(B)], [3.15, 0.16, neon(B, 1)], [2.1, 0.12, dark]].forEach(([r, t, c]) => B.put(K.plain, tube(pts(r, 3.5).map((p) => [...p, t]), { seg: 9 }), c, 0, 0, 0, null, soft)); // prettier-ignore
  for (const z of [1, -1]) B.put(K.plain, slab(starPts(0.62, 8, 0.5), 0.1), B.C.light, 0, 6.05, z * 0.36, null, soft);
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) / 9) * Math.PI;
    B.put(K.glow, P.ball(0.09, 8, 6), B.C.light, Math.cos(a) * 2.6, 3.5 + Math.sin(a) * 2.5, 0.42, null, flat);
  }
  B.light(0, 5.4, 0.6);
}
function oldpod(B) {
  const { K } = B,
    q = Object.assign(Object.create(B), {
      put: (k, g, c, x, y, z, t, o) =>
        B.put(
          k,
          raw(g)
            .applyMatrix4(turned(t, x, y, z))
            .applyMatrix4(LEAN),
          c,
          0,
          0,
          0,
          null,
          o,
        ),
    });
  const hullC = mix(gold(B), moss(B), 0.4);
  q.put(K.plain, loft([{ y: 7.4, r: 0.1 }, { y: 6.2, r: 0.8 }, { y: 4.2, r: 1.6 }, { y: 2.0, r: 1.9 }, { y: 0.4, r: 1.5 }, { y: 0, r: 1.1 }], { seg: 20, bottom: true }), hullC, 0, 0, 0, null, soft); // prettier-ignore
  for (const y of [1.2, 3.4, 5.2]) q.put(K.plain, raw(new THREE.TorusGeometry([1.83, 1.8, 1.26][[1.2, 3.4, 5.2].indexOf(y)], 0.09, 6, 26)), mix(neon(B, 1), moss(B), 0.3), 0, y, 0, { rx: Math.PI / 2 }, soft); // prettier-ignore
  for (const a of [0.4, 2.5, 4.6]) q.put(K.plain, slab([[0, 0], [1.9, -1.0], [1.7, 0.6], [0, 2.4]], 0.14), mix(neon(B, 0), moss(B), 0.35), Math.sin(a) * 1.4, 0.8, Math.cos(a) * 1.4, { ry: a - Math.PI / 2 }, soft); // prettier-ignore
  q.put(K.plain, raw(new THREE.TorusGeometry(0.62, 0.12, 7, 20)), gold(B), 0, 3.6, 1.7, { rx: -0.1 }, soft);
  q.put(K.glass, raw(new THREE.CircleGeometry(0.56, 18)), B.C.light, 0, 3.6, 1.72, { rx: -0.1 }, flat);
  // the door, off, and leaning
  B.put(
    K.plain,
    slab(
      [
        [-0.6, 0],
        [0.6, 0],
        [0.6, 1.5],
        [0, 2.0],
        [-0.6, 1.5],
      ],
      0.14,
    ),
    hullC,
    2.4,
    0.05,
    2.5,
    { rx: -0.3, ry: 0.6 },
    soft,
  );
  for (let i = 0; i < 7; i++)
    B.face(2.4, 2.5, 0.6)(K.plain, P.box(0.26, 0.03, 0.03), '#f4ecd8', 0, 0.55 + i * 0.16, 0.05 - i * 0.05, { rx: -0.3 }, flat);
  for (let i = 0; i < 16; i++)
    lump(B, -3 + i * 0.42, 0.1 + (i % 4) * 0.4, 0.6 * Math.sin(i * 2) - 0.6, [0.6, 0.45, 0.6], moss(B, i));
  tree(B, -3.8, -1.4, 5.2, {});
  ivy(B, B.face(0, 1.9, 0), 0.4, 2.7, 3.4, 1.8, 16);
  for (let i = 0; i < 3; i++) ball(B, K.plain, '#5a4a3a', 3.4 - i * 0.3, 0.2, -1.2 + i * 0.3, 0.14); // (a nest of them, in the engine)
  tufts(B, 3, 5.4, 30, true);
}
const turned = (t, x, y, z) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((t && t.rx) || 0, (t && t.ry) || 0, (t && t.rz) || 0, 'YXZ')).setPosition(x, y, z); // prettier-ignore
const LEAN = new THREE.Matrix4().makeRotationZ(1.28).setPosition(3.4, 1.25, 0);
/* The record: 21 m to each side of its middle, a third of it in the ground */
function goldrecord(B) {
  const { K } = B,
    R = 21,
    y = 13.5,
    g = gold(B),
    n = B.lite ? 48 : 96;
  B.put(K.plain, raw(new THREE.CylinderGeometry(R, R, 0.9, n)).rotateX(Math.PI / 2), g, 0, y, 0, null, { edge: 0, gloss: 0.6 });
  for (const s of [1, -1]) {
    const f = B.face(0, s * 0.46, s > 0 ? 0 : Math.PI);
    // the groove: bands of it, light and less light, and between the songs a smooth ring
    for (let i = 0; i < (B.lite ? 6 : 15); i++) {
      const r = R - 0.9 - i * (B.lite ? 2.1 : 0.84);
      f(
        K.plain,
        raw(new THREE.RingGeometry(r - (i % 4 === 3 ? 0.14 : 0.42), r, n)),
        i % 4 === 3 ? '#fff0b8' : tone(g, i % 2 ? 0.84 : 0.93),
        0,
        y,
        0.02,
        null,
        flat,
      );
    }
    f(K.plain, raw(new THREE.CircleGeometry(6.6, 48)), neon(B, s > 0 ? 0 : 1), 0, y, 0.03, null, flat);
    f(K.plain, raw(new THREE.RingGeometry(6.1, 6.4, 48)), g, 0, y, 0.05, null, flat);
    f(K.plain, raw(new THREE.CircleGeometry(0.75, 20)), dark, 0, y, 0.07, null, flat);
    // what is on the label: who they are, how to get there, and dancing
    f(K.plain, raw(plate(starPts(1.4, 14, 0.24))), '#fff4cc', -2.9, y + 2.2, 0.06, null, flat);
    for (let i = 0; i < 5; i++) f(K.plain, raw(new THREE.CircleGeometry(0.24 + (i === 2 ? 0.2 : 0), 14)), '#fff4cc', -0.6 + i * 0.95, y + 2.7 - i * 0.12, 0.06, null, flat), i === 2 && f(K.plain, raw(new THREE.RingGeometry(0.55, 0.64, 20)), '#fff4cc', -0.6 + i * 0.95, y + 2.46, 0.06, null, flat); // prettier-ignore
    for (const [x, arm] of [
      [-2.2, 1],
      [0, -1],
      [2.2, 1],
    ]) {
      // prettier-ignore
      const line = (pts) => f(K.plain, tube(pts.map(([a, b]) => [x + a, y - 3.4 + b, 0.05, 0.13]), { seg: 5 }), '#fff4cc', 0, 0, 0, null, flat);
      line([
        [0, 0.2],
        [0.05, 1.3],
      ]);
      line([
        [-0.75, 1.2 + arm * 0.7],
        [0, 1.15],
        [0.8, 1.2 - arm * 0.55],
      ]);
      line([
        [-0.55, -0.9],
        [-0.35, -0.3],
        [0, 0.2],
        [0.55, -0.25],
        [0.35, -0.95],
      ]);
      f(K.plain, raw(new THREE.CircleGeometry(0.36, 16)), '#fff4cc', x + 0.05, y - 1.65, 0.06, null, flat);
    }
  }
  ringAt(B, K.plain, tone(g, 1.12), 0, y, 0, R, 0.55, null, { edge: 0, gloss: 0.6 });
  // the earth it went into, and a needle as long as a tree, which is what the wind goes along
  for (let i = 0; i < 18; i++) lump(B, -17 + i * 2, -0.2, 1.6 * Math.sin(i * 2.1), [2.2, 1.0 + (i % 3) * 0.4, 1.9], moss(B, i));
  B.put(K.chrome, tube([[24, 0, 9, 0.55], [23.5, 13, 8, 0.4], [21, 20, 6.5, 0.34], [14.6, 21.5, 3.4, 0.3], [11.3, 20.4, 1.2, 0.22]], { seg: 9, smooth: 4 }), '#d8dce8', 0, 0, 0, null, soft); // prettier-ignore
  B.put(K.plain, P.box(1.5, 0.9, 1.0), neon(B, 2), 11.3, 20.3, 1.1, { rz: -0.4, ry: 0.4 }, soft);
  B.put(K.stone, raw(P.cyl(2.0, 2.4, 1.0, 20)), B.L.stone, 24, 0.4, 9, null, { uv: 2, edge: 0.3 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    ball(B, K.glow, B.C.light, Math.sin(a) * 26, 0.3, Math.cos(a) * 11, 0.22, flat);
  }
  for (const x of [-12, 0, 12]) B.light(x, 2, 4);
  tufts(B, 6, 28, 50, true);
}
export { bassstone, goldgate, goldrecord, mast, oldpod, ringpad, starpost };
