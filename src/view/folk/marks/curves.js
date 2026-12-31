/* What the people of the curves leave on their land (content/marks.js) */
import { grid, loft } from '../../shape.js';
import { slab } from '../cut.js';
import { P, TAU, THREE, ball, flat, lump, mix, moss, raw, ringAt, seeded, soft, stick, tone, tree, tube, tufts } from './kit.js';

const sand = (B) => mix(B.L.stone, '#ecdcb8', 0.55);
const broken = (B, i) => ['#3f78b8', '#e8b040', '#4a9a78', '#d8604a', '#f4efe2'][((i % 5) + 5) % 5];
const shards = (B) => (B.K.patch ? B.K.patch : B.K.tiles);

function lizardbench(B) {
  const { K } = B,
    n = 26,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [
        -3.1 + t * 5.6,
        0.36 + 0.04 * Math.sin(t * 6),
        -0.5 + 0.75 * Math.sin(t * 5.4),
        0.1 + 0.34 * Math.sin(Math.min(1, t * 1.9) * (Math.PI / 2)),
      ];
    });
  B.put(shards(B), tube(line, { seg: 12 }), B.C.wall, 0, 0, 0, null, { edge: 0, uv: 1 });
  // the back one leans on
  B.put(shards(B), grid(3, n, false, (r, i) => {
    const [x, y, z, t] = line[i], up = Math.sin((i / n) * Math.PI) ** 0.6;
    return [x, y + t * 0.6 + [0, 0.6, 0.72][r] * up, z - t * 0.7 - [0, 0.14, 0.3][r] * up];
  }), broken(B, 2), 0, 0, 0, null, { edge: 0, double: true, uv: 1 }); // prettier-ignore
  const [hx, hy, hz] = line[n];
  B.put(shards(B), loft([{ y: 1.25, rx: 0.2, rz: 0.12 }, { y: 0.8, rx: 0.42, rz: 0.26 }, { y: 0.2, rx: 0.5, rz: 0.34 }, { y: -0.2, rx: 0.4, rz: 0.4 }], { seg: 14, top: true, bottom: true }), broken(B, 0), hx, hy + 0.08, hz, { rx: Math.PI / 2, ry: 1.9 }, { edge: 0, uv: 1 }); // prettier-ignore
  for (const s of [-1, 1]) {
    ball(B, K.plain, '#f4c040', hx + 0.3 + (s > 0 ? 0.14 : -0.12), hy + 0.42, hz + s * 0.32, 0.15);
    ball(B, K.plain, '#22202c', hx + 0.38 + (s > 0 ? 0.18 : -0.08), hy + 0.46, hz + s * 0.42, 0.075, flat);
    for (const x of [-0.7, 1.2]) B.put(shards(B), tube([[x, 0.4, 0.1 + s * 0.2, 0.17], [x + 0.2, 0.3, s * 0.75, 0.13], [x + 0.45, 0.05, s * 0.85, 0.12]], { seg: 8, smooth: 3 }), broken(B, 0), 0, 0, 0, null, { edge: 0, uv: 1 }); // prettier-ignore
  }
  tufts(B, 1.6, 3.2, 16, true);
}
function leaningarch(B) {
  const { K } = B,
    n = 22,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1;
      return [
        2.7 * u + 0.25 * (1 - u * u),
        4.7 * (1 - Math.cosh(u * 1.9) / Math.cosh(1.9)) * 1.42,
        0.35 * Math.sin(u * 3),
        0.4 + 0.24 * Math.abs(u),
      ];
    });
  B.put(K.stone, tube(line, { seg: 10 }), sand(B), 0, 0, 0, null, { edge: 0, uv: 2 });
  for (let i = 3; i < n - 2; i += B.lite ? 5 : 2) {
    const [x, y, z, t] = line[i];
    lump(B, x, y + t * 0.6, z, [0.28, 0.26, 0.26], broken(B, i), soft);
  }
  for (const s of [-1, 1]) lump(B, s * 2.7, 0, 0.35 * Math.sin(s * 3), [1.0, 0.55, 0.9], sand(B));
  const [x, y, z] = line[n / 2];
  B.put(
    K.plain,
    tube(
      [
        [x, y - 0.3, z, 0.03],
        [x, y - 1.2, z, 0.03],
      ],
      { seg: 5 },
    ),
    B.C.metal,
    0,
    0,
    0,
    null,
    flat,
  );
  B.put(
    K.plain,
    loft(
      [
        { y: 0.42, r: 0.08 },
        { y: 0.3, r: 0.17 },
        { y: 0, r: 0.26 },
      ],
      { seg: 12, top: true },
    ),
    B.C.metal,
    x,
    y - 1.6,
    z,
    null,
    soft,
  ); // (a bell)
  tufts(B, 1.4, 3.6, 18, true);
}
function mushroomroof(B) {
  const { K } = B;
  B.put(K.stone, loft([{ y: 2.7, r: 0.62 }, { y: 2.2, r: 0.36 }, { y: 1.0, r: 0.4 }, { y: 0.2, r: 0.62 }, { y: 0, r: 0.8 }], { seg: 14, fold: (a) => 1 + 0.06 * Math.sin(a * 3) }), sand(B), 0, 0, 0, null, { edge: 0, uv: 2 }); // prettier-ignore
  const cap = [{ y: 1.35, r: 0.05 }, { y: 1.25, r: 0.7 }, { y: 0.85, r: 1.6 }, { y: 0.3, r: 2.3 }, { y: 0, r: 2.45 }, { y: -0.08, r: 2.2 }, { y: 0.1, r: 0.6 }]; // prettier-ignore
  B.put(shards(B), loft(cap, { seg: 28, fold: (a) => 1 + 0.05 * Math.sin(a * 4 + 1) }), broken(B, 3), 0, 2.6, 0, null, {
    edge: 0,
    uv: 1,
    double: true,
  });
  const r = seeded(5);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      d = i ? 0.75 + 1.25 * r() : 0,
      s = 0.17 + r() * 0.16;
    B.put(
      K.plain,
      P.ball(s, 9, 7),
      '#f6f0e2',
      Math.sin(a) * d,
      3.94 - 0.24 * d * d + 0.02 * d,
      Math.cos(a) * d,
      { sy: 0.5 },
      flat,
    );
  }
  B.put(shards(B), raw(new THREE.TorusGeometry(1.15, 0.24, 8, 26, 4.6)).rotateX(Math.PI / 2), broken(B, 0), 0, 0.42, 0, null, {
    edge: 0,
    uv: 1,
  });
  B.put(K.stone, raw(new THREE.TorusGeometry(1.15, 0.2, 6, 26, 4.6)).rotateX(Math.PI / 2), sand(B), 0, 0.14, 0, null, soft);
  for (let i = 0; i < 4; i++) { // small ones, coming on
    const a = i * 1.5 + 4, d = 2.6 + (i % 2) * 0.6, s = 0.4 + (i % 3) * 0.2;
    B.put(K.plain, P.cyl(0.1 * s, 0.16 * s, s, 8), sand(B), Math.sin(a) * d, s / 2, Math.cos(a) * d, null, soft);
    lump(B, Math.sin(a) * d, s * 0.85, Math.cos(a) * d, [s * 0.7, s * 0.55, s * 0.7], broken(B, 3 + i));
  } // prettier-ignore
}
function drinkingfrog(B) {
  const { K } = B,
    skin = broken(B, 2);
  B.put(shards(B), raw(new THREE.TorusGeometry(1.45, 0.24, 8, 32)).rotateX(Math.PI / 2), broken(B, 0), 0, 0.42, 0.6, null, {
    edge: 0,
    uv: 1,
  });
  B.put(K.stone, raw(new THREE.CylinderGeometry(1.5, 1.62, 0.44, 28, 1, true)), sand(B), 0, 0.2, 0.6, null, {
    edge: 0,
    uv: 2,
    double: true,
  });
  B.put(K.plain, raw(new THREE.CircleGeometry(1.42, 28)).rotateX(-Math.PI / 2), '#6cb4c4', 0, 0.4, 0.6, null, flat);
  B.put(shards(B), P.ball(1, 18, 13), skin, 0, 0.85, -0.8, { sx: 1.05, sy: 0.85, sz: 0.95 }, { edge: 0, uv: 1 });
  B.put(shards(B), P.ball(0.75, 16, 12), skin, 0, 1.55, -0.35, { sx: 1.15, sy: 0.72, sz: 0.95 }, { edge: 0, uv: 1 });
  const f = B.face(0, 0.36, 0);
  f(
    K.plain,
    tube(
      Array.from({ length: 11 }, (_, i) => [
        ((i / 10) * 2 - 1) * 0.62,
        1.5 + 0.17 * ((i / 10) * 2 - 1) ** 2,
        -0.02 - 0.3 * ((i / 10) * 2 - 1) ** 2,
        0.045,
      ]),
      { seg: 5 },
    ),
    '#5a3a3a',
    0,
    0,
    0,
    null,
    flat,
  );
  for (const s of [-1, 1]) {
    ball(B, K.plain, '#f4c040', s * 0.46, 2.08, -0.16, 0.24);
    ball(B, K.plain, '#22202c', s * 0.5, 2.12, 0.03, 0.12, flat);
    B.put(
      shards(B),
      P.ball(0.5, 12, 9),
      tone(skin, 0.9),
      s * 1.0,
      0.55,
      -0.5,
      { sx: 0.6, sy: 0.9, sz: 1.15 },
      { edge: 0, uv: 1 },
    );
    B.put(K.plain, P.ball(0.24, 9, 7), skin, s * 0.62, 0.62, 0.18, { sy: 0.5, sz: 1.3 }, soft);
  }
  B.put(
    K.plain,
    tube(
      [
        [0, 1.5, 0.36, 0.07],
        [0, 1.5, 0.75, 0.065],
        [0, 1.1, 1.02, 0.05],
        [0, 0.4, 1.1, 0.045],
      ],
      { seg: 6, smooth: 4 },
    ),
    '#c4e8f0',
    0,
    0,
    0,
    null,
    flat,
  );
  for (const r of [0.2, 0.42]) ringAt(B, K.plain, '#d8f0f4', 0, 0.42, 1.1, r, 0.02, { rx: Math.PI / 2 }, flat);
  tufts(B, 2, 3, 14, true);
}
function snailstone(B) {
  const { K } = B,
    n = B.lite ? 34 : 64,
    c = sand(B);
  B.put(K.stone, tube([[-1.7, 0.12, 0, 0.1], [-0.9, 0.25, 0.05, 0.3], [0.3, 0.32, 0, 0.42], [1.4, 0.42, 0, 0.36], [2.0, 0.95, 0, 0.32], [2.25, 1.25, 0, 0.26]], { seg: 11, smooth: 4 }), c, 0, 0, 0, null, { edge: 0, uv: 2 }); // prettier-ignore
  const spiral = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n,
      a = -t * 2.6 * TAU - 0.9,
      r = 1.02 * (1 - t) ** 1.1 + 0.02;
    return [-0.1 + Math.cos(a) * r, 1.42 + Math.sin(a) * r, 0, 0.1 + 0.36 * (1 - t)];
  });
  for (const s of [1, -1]) B.put(shards(B), tube(spiral.map(([x, y, , r], i) => [x, y, s * (0.06 + (i / n) * 0.42), r]), { seg: 10 }), s > 0 ? broken(B, 0) : broken(B, 1), 0, 0, 0, null, { edge: 0, uv: 1 }); // prettier-ignore
  for (const s of [-1, 1]) {
    B.put(
      K.stone,
      tube(
        [
          [2.25, 1.3, s * 0.1, 0.07],
          [2.45, 1.95, s * 0.26, 0.05],
        ],
        { seg: 6 },
      ),
      c,
      0,
      0,
      0,
      null,
      soft,
    );
    ball(B, K.plain, '#22202c', 2.46, 2.02, s * 0.27, 0.1, flat);
  }
  // the worn path behind it
  for (let i = 0; i < 9; i++) lump(B, -2.4 - i * 0.75, -0.02, 0.2 * Math.sin(i), [0.55, 0.09, 0.42], '#d8c8a4', flat);
  tufts(B, 1.6, 2.8, 14, true);
}
function chimney(B, x, z, h, i) {
  const { K } = B;
  B.put(i % 2 ? shards(B) : K.stone, loft([{ y: h, r: 0.5 }, { y: h * 0.86, r: 0.6 }, { y: h * 0.5, r: 0.46 }, { y: 0, r: 0.8 }], { seg: 16, fold: (a, t) => 1 + 0.12 * Math.sin(a * 3 + t * 7) }), i % 2 ? broken(B, i) : sand(B), x, 0, z, { rz: [0.06, -0.12, 0.2][i] }, { edge: 0, uv: 1.4 }); // prettier-ignore
  const [tx, ty] = [x - Math.sin([0.06, -0.12, 0.2][i]) * h, h * 0.99];
  if (i === 0) {
    // a helmet, with the eyes in it
    B.put(
      K.plain,
      loft(
        [
          { y: 1.3, r: 0.1 },
          { y: 0.8, r: 0.66 },
          { y: 0.2, r: 0.7 },
          { y: 0, r: 0.5 },
        ],
        { seg: 14, top: true },
      ),
      sand(B),
      tx,
      ty,
      z,
      null,
      soft,
    );
    for (const s of [-1, 1])
      B.put(
        K.plain,
        slab(
          [
            [-0.14, 0],
            [0.14, 0.1],
            [0.12, 0.34],
            [-0.1, 0.24],
          ],
          0.1,
        ),
        '#2e2a34',
        tx + s * 0.27,
        ty + 0.4,
        z + 0.6,
        null,
        flat,
      );
  } else if (i === 1) B.put(shards(B), P.ball(0.62, 14, 10), broken(B, 3), tx, ty + 0.4, z, null, { edge: 0, uv: 1 });
  else B.put(K.plain, raw(P.cone(0.6, 1.3, 12)), broken(B, 1), tx, ty + 0.5, z, { rz: 0.2 }, soft);
}
function oldchimneys(B) {
  const { K } = B;
  lump(B, 0, -0.1, 0, [5.6, 1.15, 4.4], moss(B));
  lump(B, 2.6, -0.1, 1.6, [3.0, 0.9, 2.6], moss(B, 1));
  chimney(B, -2.2, -0.6, 5.2, 0);
  chimney(B, 1.4, -1.6, 6.3, 1);
  chimney(B, 2.4, 1.4, 3.6, 2);
  // the top of a window that used to be upstairs, and a stair that goes up to where it went
  B.face(-0.3, 4.2, 0.1)(K.stone, raw(new THREE.TorusGeometry(0.95, 0.24, 7, 18, Math.PI)), sand(B), 0, 0.02, 0, null, soft);
  B.face(-0.3, 4.2, 0.1)(K.plain, raw(new THREE.CircleGeometry(0.85, 18, 0, Math.PI)), '#2e2a34', 0, 0.02, -0.05, null, {
    edge: 0,
    ink: 0,
    double: true,
  });
  for (let i = 0; i < 7; i++) {
    const a = 2.6 + i * 0.4;
    B.put(
      K.stone,
      P.box(1.1, 0.24, 0.5),
      sand(B),
      -3.6 + Math.sin(a) * 0.9,
      0.5 + i * 0.36,
      1.9 + Math.cos(a) * 0.9,
      { ry: a + Math.PI / 2 },
      { uv: 2, edge: 0 },
    );
  }
  B.put(K.stone, P.cyl(0.26, 0.34, 3.2, 10), sand(B), -3.6, 1.6, 1.9, null, soft);
  tree(B, -0.4, -3.2, 6, {});
  for (let i = 0; i < 9; i++)
    B.put(
      shards(B),
      P.box(0.4, 0.08, 0.3),
      broken(B, i),
      -1.5 + i * 0.6,
      0.12,
      4.6 + 0.4 * Math.sin(i * 2),
      { ry: i, rx: 0.2 },
      { edge: 0, uv: 1 },
    );
  tufts(B, 4.4, 6.6, 34, true);
}
/* The dragon that is asleep: round a hollow open to the front, tail to the left, head to the right */
function dragon(B) {
  const { K } = B,
    n = B.lite ? 46 : 84,
    bones = [[-24, 0.5, -10, 0.35], [-22.5, 0.9, -3, 0.9], [-18, 1.6, 4, 1.9], [-11, 3.0, 8.6, 3.4], [-2, 4.3, 10, 4.9], [7, 4.2, 8, 4.7], [13, 3.0, 2.4, 3.5], [15.2, 2.0, -3.6, 2.4], [14, 1.6, -8.2, 1.9]]; // prettier-ignore
  // (the way it lies: the open side is its front, -z here, so all of it is turned about)
  const pts = bones.map(([x, y, z, r]) => [x, y, -z + 1.5, r]),
    curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z))),
    line = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        p = curve.getPoint(t),
        q = t * (pts.length - 1),
        a = Math.min(pts.length - 2, Math.floor(q)),
        e = q - a,
        m = e * e * (3 - 2 * e);
      return [p.x, p.y, p.z, pts[a][3] * (1 - m) + pts[a + 1][3] * m];
    });
  B.put(shards(B), tube(line, { seg: B.lite ? 10 : 20 }), broken(B, 2), 0, 0, 0, null, { edge: 0, uv: 2 });
  // its back: scales over it like the tiles of a roof, blue to gold to red along it, and a ridge of round ones on top
  for (let i = 2; i < n - 5; i += B.lite ? 3 : 1) {
    const [x, y, z, r] = line[i],
      [x2, , z2] = line[i + 1],
      a = Math.atan2(x2 - x, z2 - z),
      t = i / n;
    for (const b of B.lite ? [-0.7, 0.7] : [-1.15, -0.75, -0.35, 0.35, 0.75, 1.15]) {
      const j = Math.floor(t * 9 + Math.abs(b) * 1.5 + (i % 2) * 0.5),
        [u, v] = [Math.sin(b) * r, Math.cos(b) * r];
      B.put(K.plain, P.ball(1, 8, 5), [broken(B, 0), '#5a98c0', broken(B, 2), '#a8c060', broken(B, 1), '#e88848', broken(B, 3)][((j % 7) + 7) % 7], x + Math.cos(a) * u, y + v, z - Math.sin(a) * u, { ry: a, rz: -b, sx: r * 0.27, sy: 0.13, sz: Math.min(0.62, 0.2 + r * 0.14) }, { edge: 0, ink: 0 }); // prettier-ignore
    }
    if (i % 2 === 0) B.put(K.plain, P.ball(0.24 + r * 0.13, 10, 8), broken(B, i / 2), x, y + r + 0.1, z, null, soft);
  }
  // the head, chin on the ground, on its own tail nearly; the eye is shut
  const h = (k, g, c, x, y, z, t, o) => B.face(13.4, 10.6, -0.55)(k, g, c, x, y, z, t, o || { edge: 0, uv: 2 }),
    skin = broken(B, 2);
  h(shards(B), loft([{ y: 6.2, rx: 0.9, rz: 0.55 }, { y: 5.2, rx: 1.35, rz: 0.85 }, { y: 3.0, rx: 1.5, rz: 1.05 }, { y: 1.0, rx: 2.2, rz: 1.7 }, { y: -0.9, rx: 1.9, rz: 1.7 }], { seg: 18, top: true, bottom: true }), skin, 0, 1.25, 0.2, { rx: Math.PI / 2 }); // prettier-ignore
  for (const s of [-1, 1]) {
    h(shards(B), P.ball(0.85, 14, 10), broken(B, 1), s * 1.35, 2.45, 1.5, { sy: 0.8 });
    h(K.plain, tube(Array.from({ length: 9 }, (_, i) => { const a = -0.9 + (i / 8) * 1.8; return [s * (2.13 - 0.1 * a * a), 2.36 - 0.2 * Math.cos(a), 1.5 + Math.sin(a) * 0.66, 0.07]; }), { seg: 5 }), '#2e2a34', 0, 0, 0, null, flat); // prettier-ignore
    for (let i = 0; i < 5; i++)
      h(K.plain, P.box(0.05, 0.3, 0.05), '#2e2a34', s * (2.2 - i * 0.01), 2.0, 1.1 + i * 0.2, { rz: s * 0.4 }, flat);
    h(K.plain, P.ball(0.3, 9, 7), broken(B, 3), s * 0.55, 1.95, 5.9, null, soft);
    h(K.plain, P.ball(0.13, 8, 6), '#2e2a34', s * 0.6, 2.05, 6.12, null, flat);
    h(
      K.plain,
      tube(
        [
          [s * 1.0, 3.0, -0.2, 0.42],
          [s * 1.5, 4.2, -1.2, 0.3],
          [s * 1.5, 5.4, -1.4, 0.08],
        ],
        { seg: 8, smooth: 4 },
      ),
      sand(B),
      0,
      0,
      0,
      null,
      soft,
    );
    h(
      K.plain,
      tube(
        Array.from({ length: 9 }, (_, i) => [
          s * (0.35 + 1.15 * Math.sin(((i / 8) * Math.PI) / 2)),
          0.95 + 0.22 * Math.sin(i * 0.9),
          6.3 - i * 0.62,
          0.06,
        ]),
        { seg: 5 },
      ),
      '#5a3a3a',
      0,
      0,
      0,
      null,
      flat,
    );
  }
  B.smoke(16.6, 2.6, 16.4 - 0);
  // its paws, before its chest; and a door in its side, for one can go in and lie against the warm part
  for (const [x, z] of [[8.5, 1.6], [-7, 0.6]]) // prettier-ignore
    for (let i = 0; i < 4; i++) {
      B.put(
        shards(B),
        P.ball(1, 12, 8),
        skin,
        x + (i - 1.5) * 0.95,
        0.35,
        z + 0.5 * Math.cos(i - 1.5),
        { sx: 0.6, sy: 0.55, sz: 1.2 },
        { edge: 0, uv: 1 },
      );
      B.put(
        K.plain,
        raw(P.cone(0.2, 0.6, 7)).rotateX(Math.PI / 2),
        '#f6efdc',
        x + (i - 1.5) * 0.95,
        0.3,
        z + 1.45 + 0.5 * Math.cos(i - 1.5),
        null,
        soft,
      );
    }
  // windows where it is highest, like a sail
  const hill = B.face(-2, -4.1, 0);
  for (const [u, w] of [
    [-2.2, 0.75],
    [0, 1.0],
    [2.2, 0.75],
  ]) {
    // prettier-ignore
    hill(K.stone, raw(new THREE.TorusGeometry(w, 0.2, 7, 22)), sand(B), u, 2.6, 0.55, { sy: 1.35, rx: -0.2 }, soft);
    hill(K.glow, raw(new THREE.CircleGeometry(w * 0.95, 20)), '#ffd28a', u, 2.6, 0.5, { sy: 1.35, rx: -0.2 }, flat);
  }
  B.light(-2, 3, -2);
  // in the hollow: a long bench in broken plates that goes where the dragon goes, and a tree
  const seat = Array.from({ length: 31 }, (_, i) => {
    const a = -1.25 + (i / 30) * 2.5;
    return [Math.sin(a) * 7.6 - 1, 0.45, 5.4 - Math.cos(a) * 6.2 + 0.4 * Math.sin(a * 9), 0.42];
  });
  B.put(shards(B), tube(seat, { seg: 9 }), broken(B, 4), 0, 0, 0, null, { edge: 0, uv: 1 });
  tree(B, -13.5, 9.5, 8, { n: 6 });
  tufts(B, 9, 24, 60, true);
}
export { dragon, drinkingfrog, leaningarch, lizardbench, mushroomroof, oldchimneys, snailstone };
