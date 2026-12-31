/* What the daykeepers leave on their land (content/marks.js) */
import { grid, loft } from '../../shape.js';
import { slab } from '../cut.js';
import { P, TAU, THREE, ball, flat, ivy, lump, mix, moss, raw, soft, stick, tone, tree, tube, tufts } from './kit.js';

const red = (B) => B.C.walls[0];
const pale = '#f4e8cc';
const pic = (B, put, x, y, z, s) => {
  for (const [g, c] of B.skin.motif(B, s)) put(B.K.plain, g, c, x, y, z, null, flat);
};
const steps = (B, n, w, h, c) => {
  for (let i = 0; i < n; i++) B.put(B.K.stone, P.box(w - (i * w * 0.72) / n, h, w - (i * w * 0.72) / n), i % 2 ? tone(c, 0.92) : c, 0, h * (i + 0.5), 0, null, { uv: 2.4, edge: 0.3 }); // prettier-ignore
};

function daystone(B) {
  const { K } = B;
  B.put(K.stone, P.box(1.8, 0.4, 1.4), mix(B.L.stone, pale, 0.4), 0, 0.2, 0, null, { uv: 2, edge: 0.4 });
  B.put(K.plain, slab([[-0.62, 0], [0.62, 0], [0.7, 2.6], [0.45, 3.0], [-0.45, 3.0], [-0.7, 2.6]], 0.5), mix(B.L.stone, red(B), 0.35), 0, 0.4, 0, null, soft); // prettier-ignore
  for (const s of [1, -1]) {
    const f = B.face(0, s * 0.26, s > 0 ? 0 : Math.PI);
    f(K.plain, P.box(1.0, 1.0, 0.04), pale, 0, 2.4, 0.01, null, flat);
    pic(B, f, 0, 2.4, 0.05, 0.42);
    for (let i = 0; i < 3; i++) f(K.plain, P.ball(0.09, 9, 7), B.C.cloth[1], -0.28 + i * 0.28, 1.6, 0.03, null, flat);
    f(K.plain, P.box(0.8, 0.12, 0.05), B.C.cloth[0], 0, 1.3, 0.02, null, flat);
  }
  B.put(
    K.plain,
    loft(
      [
        { y: 0.22, r: 0.2 },
        { y: 0, r: 0.12 },
      ],
      { seg: 10 },
    ),
    red(B),
    0.62,
    0.4,
    0.52,
    null,
    { edge: 0, double: true },
  );
  for (let i = 0; i < 4; i++) B.put(K.plain, P.blob(0.08), B.C.flowers[i % B.C.flowers.length], 0.62 + Math.sin(i * 1.7) * 0.1, 0.68, 0.52 + Math.cos(i * 1.7) * 0.1, null, flat); // prettier-ignore
  tufts(B, 1.2, 2.2, 14, true);
}
function firestep(B) {
  const { K } = B,
    c = mix(B.L.stone, red(B), 0.45);
  steps(B, 4, 4.6, 0.42, c);
  for (const a of [0, 1, 2, 3]) B.face(Math.sin((a * Math.PI) / 2) * 1.1, Math.cos((a * Math.PI) / 2) * 1.1, (a * Math.PI) / 2)(K.plain, P.box(0.9, 0.3, 0.05), pale, 0, 1.46, 0.02, null, flat); // prettier-ignore
  B.put(
    K.plain,
    loft(
      [
        { y: 0.55, r: 0.62 },
        { y: 0.2, r: 0.5 },
        { y: 0, r: 0.24 },
      ],
      { seg: 16 },
    ),
    tone(red(B), 0.7),
    0,
    1.68,
    0,
    null,
    { edge: 0, double: true },
  );
  B.put(K.plain, P.cyl(0.5, 0.4, 0.1, 14), '#5a4a48', 0, 2.05, 0, null, flat);
  for (let i = 0; i < 5; i++)
    B.put(
      K.glow,
      P.blob(0.1),
      i % 2 ? '#ff8a3a' : '#ffc05a',
      Math.sin(i * 1.3) * 0.25,
      2.12,
      Math.cos(i * 1.3) * 0.25,
      null,
      flat,
    );
  B.smoke(0, 2.5, 0);
  B.light(0, 2.4, 0);
  tufts(B, 2.9, 4, 14, true);
}
function sunpair(B) {
  const { K } = B;
  for (const s of [-1, 1]) {
    B.put(K.stone, P.box(0.95, 3.9, 0.95), mix(B.L.stone, pale, 0.35), s * 1.3, 1.95, 0, null, { uv: 2, edge: 0.4 });
    B.put(K.stone, P.box(1.25, 0.35, 1.25), red(B), s * 1.3, 4.05, 0, null, { uv: 2, edge: 0.4 });
    B.put(K.stone, P.box(1.5, 0.3, 1.5), B.L.stone, s * 1.3, 0.12, 0, null, { uv: 2, edge: 0.4 });
    for (const z of [1, -1]) {
      const f = B.face(s * 1.3, z * 0.48, z > 0 ? 0 : Math.PI);
      for (let i = 0; i < 4; i++) f(K.plain, P.box(0.62, 0.42, 0.03), B.C.cloth[(i + (s > 0 ? 1 : 0)) % B.C.cloth.length], 0, 0.95 + i * 0.75, 0.01, null, flat), pic(B, f, 0, 0.95 + i * 0.75, 0.04, 0.17); // prettier-ignore
    }
  }
  // the line the sun comes in by, laid out in white stones
  for (let i = 0; i < 9; i++) lump(B, 0.03 * Math.sin(i * 3), 0, 1.4 + i * 0.75, [0.24, 0.16, 0.2], '#f6f0e0');
  B.put(K.plain, P.cyl(0.6, 0.66, 0.3, 16), red(B), 0, 0.15, 9, null, soft);
  ball(B, K.plain, '#f0c040', 0, 0.55, 9, 0.3);
}
function shadetree(B) {
  const { K } = B;
  tree(B, 0, 0, 8.6, { w: 0.5, n: 7 });
  for (let i = 0; i < 5; i++) B.put(K.plain, P.cyl(0.74 - i * 0.035, 0.78 - i * 0.035, 0.3, 14), i % 2 ? pale : B.C.cloth[(i / 2) % B.C.cloth.length], 0, 0.75 + i * 0.3, 0, null, flat); // prettier-ignore
  B.put(K.stone, raw(new THREE.CylinderGeometry(1.75, 1.8, 0.46, 16)), mix(B.L.stone, pale, 0.4), 0, 0.23, 0, null, {
    uv: 2,
    edge: 0.4,
  });
  for (let i = 0; i < 9; i++) {
    // gourds hung in it, with something in some of them that rattles
    const a = i * 2.4,
      r = 1.2 + (i % 3) * 0.7,
      y = 3.9 + (i % 4) * 0.35;
    stick(B, K.plain, '#cdb88a', Math.sin(a) * r, y, Math.cos(a) * r, Math.sin(a) * r, y + 1.5, Math.cos(a) * r, 0.025);
    B.put(K.plain, loft([{ y: 0.5, r: 0.06 }, { y: 0.36, r: 0.1 }, { y: 0.18, r: 0.2 }, { y: 0, r: 0.06 }], { seg: 10 }), B.C.cloth[i % B.C.cloth.length], Math.sin(a) * r, y - 0.45, Math.cos(a) * r, null, soft); // prettier-ignore
  }
}
function mazebed(B) {
  const { K } = B;
  for (let j = 0; j < 3; j++) {
    const r = 4.6 - j * 1.6;
    B.put(
      K.plain,
      raw(new THREE.CylinderGeometry(r, r + 0.16, 0.4, 24)),
      mix(B.L.stone, '#8a6a4a', 0.55),
      0,
      0.12 + j * 0.34,
      0,
      null,
      { edge: 0.4 },
    );
    const n = Math.round(r * (B.lite ? 2.6 : 5.4));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + j,
        d = r - 0.55,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d,
        y = 0.3 + j * 0.34;
      if ((i + j) % 3 === 0) {
        lump(B, x, y, z, [0.34, 0.26, 0.34], ['#e89a3a', '#d8c04a', '#6a9a4a'][i % 3]);
        continue;
      }
      const h = 1.7 + ((i * 7) % 5) * 0.13;
      stick(B, K.plain, '#8fae52', x, y, z, x, y + h, z, 0.05);
      for (let q = 0; q < 3; q++) B.put(K.plain, slab([[0, 0], [0.62, -0.18], [0.3, 0.1]], 0.02), moss(B, i + q), x, y + 0.45 + q * 0.42, z, { ry: q * 2.2 + i }, flat); // prettier-ignore
      B.put(K.plain, sculptCob, '#f0c84a', x + 0.07, y + h * 0.66, z, { rz: -0.3 }, flat);
    }
  }
  stick(B, K.wood, B.L.wood, 0, 0.8, 0, 0, 3.4, 0, 0.1);
  B.put(K.cloth, P.box(0.7, 1.1, 0.04), B.C.cloth[0], 0.36, 2.8, 0, null, { edge: 0, double: true });
}
const sculptCob = P.box(0.12, 0.34, 0.12);
function oldtemple(B) {
  const { K } = B,
    c = mix(mix(B.L.stone, red(B), 0.25), moss(B), 0.2);
  for (let i = 0; i < 4; i++) {
    const w = 9.4 - i * 2.0;
    B.put(
      K.stone,
      P.box(w, 1.25, w * 0.92),
      c,
      0.15 * i,
      0.55 + i * 1.2,
      -0.7 - 0.1 * i,
      { ry: 0.015 * i },
      { uv: 2.6, edge: 0.4 },
    );
    // earth has come down over it, and grass on that
    B.put(
      K.plain,
      P.box(w * 0.99, 0.16, w * 0.91),
      moss(B, i),
      0.15 * i,
      1.22 + i * 1.2,
      -0.7 - 0.1 * i,
      { ry: 0.015 * i },
      { edge: 0, ink: 0.6 },
    );
    for (let j = 0; j < 9; j++) {
      const a = j * 0.7 + i * 1.3;
      lump(B, Math.max(-w / 2, Math.min(w / 2, Math.sin(a) * w * 0.7)), 1.0 + i * 1.2, -0.7 + Math.max(-w * 0.46, Math.min(w * 0.46, Math.cos(a) * w * 0.7)), [0.85, 0.4 + (j % 3) * 0.14, 0.75], moss(B, i + j)); // prettier-ignore
    }
  }
  for (let i = 0; i < 9; i++) if (i !== 3 && i !== 6) B.put(K.stone, P.box(2.2 - (i % 2) * 0.3, 0.4, 0.75), mix(B.L.stone, pale, 0.3), 0.1 * Math.sin(i * 3), 0.3 + i * 0.5, 4.1 - i * 0.5, { rz: 0.04 * Math.sin(i * 5) }, { uv: 2, edge: 0.4 }); // prettier-ignore
  // still a little of the colour, on the side out of the rain; and a face
  const f = B.face(0, 3.72, 0);
  f(K.plain, P.box(1.6, 0.8, 0.05), red(B), -2.6, 0.75, 0, null, flat);
  pic(B, f, -2.6, 0.75, 0.05, 0.34);
  f(K.plain, P.box(1.4, 0.7, 0.05), mix(B.C.cloth[1], '#c8b898', 0.4), 2.8, 0.7, 0, { rz: 0.03 }, flat);
  tree(B, 1.3, -1.2, 6.2, { y: 4.6, w: 0.42 });
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3;
    B.put(K.plain, tube([[1.3, 5.0, -1.2, 0.26], [1.3 + Math.sin(a) * 1.6, 4.5, -1.2 + Math.cos(a) * 1.5, 0.2], [1.3 + Math.sin(a) * 2.7, 2.6, -1.0 + Math.cos(a) * 2.6, 0.15], [1.3 + Math.sin(a) * 4.0, 0.4, -0.9 + Math.cos(a) * 3.8, 0.1]], { seg: 6, smooth: 3 }), mix(B.L.wood, '#b8a888', 0.5), 0, 0, 0, null, soft); // prettier-ignore
  }
  ivy(B, B.face(0, 3.7, 0), 3.4, 1.1, 1.6, 1.0, 8);
  tufts(B, 5.4, 8, 30, true);
}
/* Three rings of a serpent round a stair hill. Its scales are the years' days */
function serpent(B) {
  const { K } = B,
    n = 7,
    c = mix(B.L.stone, pale, 0.45);
  for (let i = 0; i < n; i++) {
    const w = 17 - i * 2.15;
    B.put(K.stone, P.box(w, 2.2, w), i % 2 ? c : mix(c, red(B), 0.35), 0, 1.1 + i * 2.2, 0, null, { uv: 3, edge: 0.4 });
  }
  for (const a of [0, 1, 2, 3]) {
    const s = Math.sin((a * Math.PI) / 2),
      k = Math.cos((a * Math.PI) / 2);
    for (let i = 0; i < n * 3; i++) B.put(K.stone, P.box(k ? 2.6 : 0.95, 0.74, k ? 0.95 : 2.6), tone(c, 1.05), s * (9.0 - i * 0.36), 0.36 + i * 0.733, k * (9.0 - i * 0.36), null, { uv: 2, edge: 0.3 }); // prettier-ignore
  }
  const top = n * 2.2;
  B.put(K.stone, P.box(3.1, 2.3, 3.1), red(B), 0, top + 1.1, 0, null, { uv: 2.4, edge: 0.4 });
  for (const a of [0, 1, 2, 3]) B.face(Math.sin((a * Math.PI) / 2) * 1.56, Math.cos((a * Math.PI) / 2) * 1.56, (a * Math.PI) / 2)(K.plain, P.box(0.9, 1.6, 0.04), '#2c2430', 0, top + 0.8, 0.01, null, flat); // prettier-ignore
  B.put(K.stone, P.box(3.7, 0.4, 3.7), pale, 0, top + 2.4, 0, null, { uv: 2, edge: 0.4 });
  for (let i = 0; i < 8; i++) B.put(K.plain, slab([[-0.2, 0], [0.2, 0], [0.3, 1.1], [0, 1.7], [-0.3, 1.1]], 0.12), B.C.cloth[i % B.C.cloth.length], (i - 3.5) * 0.44, top + 2.6, 0, null, soft); // prettier-ignore
  // the serpent: from the tail far out, round and in, and its head at the front, down on the ground
  const turns = 1.62,
    m = B.lite ? 60 : 130,
    line = Array.from({ length: m + 1 }, (_, i) => {
      const t = i / m,
        a = -t * turns * TAU + turns * TAU,
        r = 14.6 + 11.5 * (1 - t) + 0.9 * Math.sin(a * 7),
        thick = 0.3 + 2.0 * Math.sin(Math.min(1, t * 1.5) * (Math.PI / 2));
      return [Math.sin(a) * r, thick * 0.62 + (t > 0.94 ? (t - 0.94) * 22 : 0), Math.cos(a) * r, thick];
    });
  B.put(K.stone, tube(line, { seg: B.lite ? 7 : 11 }), mix('#2fae94', B.C.cloth[2], 0.15), 0, 0, 0, null, { uv: 2, edge: 0 });
  // feathers down its back, every fifth a colour of its own
  for (let i = 4; i < m - 3; i += B.lite ? 4 : 1) {
    const [x, y, z, t] = line[i],
      [x2, , z2] = line[i + 1],
      ry = Math.atan2(x2 - x, z2 - z);
    B.put(K.plain, slab([[-0.5 * t, 0], [0.42 * t, 0], [-0.5 * t, 1.0 * t], [-0.75 * t, 0.7 * t]], 0.16), i % 5 ? B.C.cloth[Math.floor(i / 5) % B.C.cloth.length] : '#f4d060', x, y + t * 0.75, z, { ry: ry - Math.PI / 2 }, soft); // prettier-ignore
  }
  const [hx, hy, hz] = line[m],
    [px, , pz] = line[m - 4],
    ry = Math.atan2(hx - px, hz - pz),
    h = (k, g, col, x, y, z, t, o) => B.face(hx, hz, ry)(k, g, col, x, hy + y, z, t, o || soft);
  h(K.stone, loft([{ y: 3.6, rx: 0.9, rz: 0.5, n: 3 }, { y: 2.4, rx: 1.5, rz: 0.9, n: 3 }, { y: 0.6, rx: 2.1, rz: 1.5, n: 2.6 }, { y: -0.8, rx: 1.5, rz: 1.3, n: 2.4 }], { seg: 18, top: true, bottom: true }), mix('#2fae94', B.C.cloth[2], 0.15), 0, 0.5, 0.4, { rx: Math.PI / 2 }, { uv: 2, edge: 0 }); // prettier-ignore
  for (const s of [-1, 1]) {
    h(K.plain, P.ball(0.52, 12, 9), '#fff6e0', s * 1.45, 1.35, 1.3);
    h(K.plain, P.ball(0.26, 10, 8), '#22202c', s * 1.78, 1.45, 1.55, null, flat);
    for (let i = 0; i < 4; i++)
      h(
        K.plain,
        raw(P.cone(0.16, 0.5, 6)).rotateX(Math.PI),
        '#fff6e0',
        s * (0.35 + (i % 2) * 0.45),
        -0.75,
        3.7 - i * 0.55,
        null,
        flat,
      );
    for (let i = 0; i < 6; i++) h(K.plain, slab([[-0.3, 0], [0.3, 0], [0.42, 1.7], [0, 2.5], [-0.42, 1.7]], 0.14), B.C.cloth[i % B.C.cloth.length], s * (0.9 + i * 0.35), 0.9 - i * 0.2, -0.7, { rz: -s * (0.35 + i * 0.32), rx: -0.4 }); // prettier-ignore
  }
  h(K.cloth, grid(3, 9, false, (r, q) => [(r - 1) * 0.3 * (1 + (q > 6 ? (q - 6) * 0.6 : 0)), -0.55 - q * 0.05 + 0.1 * Math.sin(q), 4 + q * 0.4]), B.C.cloth[0], 0, 0, 0, null, { edge: 0, double: true }); // prettier-ignore
  tufts(B, 11, 30, 60, true);
}
export { daystone, firestep, mazebed, oldtemple, serpent, shadetree, sunpair };
