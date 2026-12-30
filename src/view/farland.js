/* The far land (commission 14), on High: what lies beyond the drawn regions, out to where the air hides it. It is the real
   world, read off the same noise the regions are cut from (R.landform), so a mountain seen from here is there when you
   come to it, and a town's lights at night are that town's. It takes the place of the painted ridges (skyline.js).
   - one coarse mesh of ground, coloured by its lands, its mountains drawn up a little taller the further off they are, as
     painters do (and lower again as you near them, where the true land takes over);
   - woods as clumps of treetops, a tile to a clump;
   - towns as roofs, a tower, and lit windows at night.
   Built once for the region you are in, in the pauses after it (scene.js buildLate). */
import * as THREE from 'three';
import { HALF, R, TS, WORLD, clamp, mulberry, smooth } from './ctx.js';
import { EHALF } from './terrain.js';
import { celMat } from './cel.js';
import { climateOf } from './look.js';
import { groundColours } from './land/country.js';
import { inParts } from './parts.js';

const REACH = 5200, // metres from the middle of the region to the last of it
  CELL = 56,
  SLICES = 10,
  WOODS = 2300; // how far off woods still have treetops
const PALE = new THREE.Color(0xe9eef6);

// a clump of treetops: pointed for cold lands, round for the others
function clump(pointed) {
  const r = mulberry(pointed ? 5 : 9),
    pos = [],
    idx = [],
    col = [];
  for (let i = 0; i < 9; i++) {
    const x = ((i % 3) - 1) * 9 + (r() - 0.5) * 6,
      z = (Math.floor(i / 3) - 1) * 9 + (r() - 0.5) * 6,
      h = 9 + r() * 6,
      rad = pointed ? 3.4 : 5.2,
      n = 5,
      rows = pointed
        ? [
            [0, 1],
            [1, 0],
          ]
        : [
            [0.1, 0.62],
            [0.55, 1],
            [1, 0.12],
          ],
      tone = 0.86 + r() * 0.28,
      from = pos.length / 3;
    rows.forEach(([y, q], j) => {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.2832 + i;
        pos.push(x + Math.cos(a) * rad * q, y * h, z + Math.sin(a) * rad * q);
        const s = tone * (0.72 + 0.36 * y);
        col.push(s, s, s);
        if (j) {
          const b = from + (j - 1) * n,
            k2 = (k + 1) % n;
          idx.push(b + k, b + n + k, b + k2, b + k2, b + n + k, b + n + k2);
        }
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// a house far off: walls and a gable, two tones
function farHouse() {
  const p = [],
    c = [],
    tri = (a, b, d, w) => (p.push(...a, ...b, ...d), c.push(w, w, w, w, w, w, w, w, w)),
    quad = (a, b, d, e, w) => (tri(a, b, d, w), tri(a, d, e, w)),
    v = (x, y, z) => [x, y, z];
  const [A, B, D, E] = [v(-0.5, 0, -0.5), v(0.5, 0, -0.5), v(0.5, 0, 0.5), v(-0.5, 0, 0.5)],
    up = (q) => [q[0], 0.55, q[2]],
    [a, b, d, e] = [A, B, D, E].map(up),
    r1 = v(0, 1.15, -0.55),
    r2 = v(0, 1.15, 0.55);
  quad(B, A, a, b, 1);
  quad(D, B, b, d, 1);
  quad(E, D, d, e, 1);
  quad(A, E, e, a, 1);
  tri(b, a, r1, 1);
  tri(e, d, r2, 1);
  quad(a, e, r2, r1, 0.45);
  quad(d, b, r1, r2, 0.45);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

const LIGHTS = new THREE.PointsMaterial({
  color: 0xffc46a,
  size: 3.2,
  sizeAttenuation: false,
  transparent: true,
  depthWrite: false,
  opacity: 0,
  fog: false,
});
let kept = null; // { key, form }: the lie of the land, sorted once for a world
/* The far land round the region of base (terrain.js), a little at a time; returns its group. */
function* farLand(S, base) {
  const key = S.seed + '|' + (S.realm || '');
  if (!kept || kept.key !== key) kept = { key, form: R.landform(S.seed, S.world) };
  yield;
  const form = kept.form,
    ox = base.land.cx * R.W + R.W / 2, // the middle of the region, in tiles of the world
    oy = base.land.cy * R.H + R.H / 2,
    at = (x, z) => form(ox + x / TS - 0.5, oy + z / TS - 0.5),
    edge = EHALF - CELL * 2.5,
    n = Math.round(REACH / CELL) * 2,
    half = (n * CELL) / 2,
    N1 = n + 1,
    P = new Float32Array(N1 * N1 * 3),
    C = new Float32Array(N1 * N1 * 3),
    c = new THREE.Color(),
    cols = {},
    woods = [],
    rnd = mulberry(S.seed ^ 77);
  const tall = (d) => 1 + 3.4 * smooth(clamp((d - EHALF) / 2600, 0, 1));
  /* Up close a mountain is a block of the grid; far off the blocks are gathered into ranges with long backs, or the
     horizon would be a row of needles. */
  const forms = new Array(N1 * N1),
    range = [new Float32Array(N1 * N1), new Float32Array(N1 * N1)];
  for (let iz = 0; iz <= n; iz++) {
    for (let ix = 0; ix <= n; ix++) {
      const g = (forms[iz * N1 + ix] = at(-half + ix * CELL, -half + iz * CELL));
      range[0][iz * N1 + ix] = Math.max(0, g.l - 1);
    }
    if ((iz & 3) === 3) yield;
  }
  for (let pass = 0; pass < 4; pass++) {
    const from = range[pass & 1],
      to = range[1 - (pass & 1)],
      step = pass & 1 ? N1 : 1;
    for (let iz = 4; iz < N1 - 4; iz++)
      for (let ix = 4; ix < N1 - 4; ix++) {
        let s = 0;
        for (let q = -4; q <= 4; q++) s += from[iz * N1 + ix + q * step];
        to[iz * N1 + ix] = s / 9;
      }
  }
  yield;
  const heightAt = (x, z, g) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      l = g.l,
      i = clamp(Math.round((z + half) / CELL), 0, n) * N1 + clamp(Math.round((x + half) / CELL), 0, n),
      gather = smooth(clamp((d - EHALF) / 1100, 0, 1)),
      up = Math.max(0, l - 1) * (1 - gather) + 2 * (1 - Math.exp(-range[0][i] * 5)) * gather,
      w = base.big(x * 0.9, z * 0.9),
      ridge = 1 - Math.abs(2 * w - 1), // long backs and gullies, not cones
      crag = up * (20 + 34 * ridge * ridge + 12 * base.mid(x * 0.55, z * 0.55)) * tall(d);
    return (l <= 1 ? Math.max(-0.4, l) * 15 : 15) + crag + base.rough(x, z) * (1 + 0.25 * (tall(d) - 1)) - 3;
  };
  for (let iz = 0; iz <= n; iz++) {
    const z = -half + iz * CELL;
    for (let ix = 0; ix <= n; ix++) {
      const x = -half + ix * CELL,
        k = (iz * N1 + ix) * 3;
      P[k] = x;
      P[k + 2] = z;
      if (Math.abs(x) < edge - CELL && Math.abs(z) < edge - CELL) continue;
      const g = forms[iz * N1 + ix],
        b = g.biome,
        h = heightAt(x, z, g),
        pal = cols[b.id] || (cols[b.id] = groundColours(b));
      P[k + 1] = h;
      if (g.l < 0) c.copy(pal[4]);
      else if (g.l <= 1) c.copy(pal[0]).lerp(pal[1], g.l);
      else c.copy(pal[1]).lerp(pal[2], Math.min(1, (g.l - 1) * 1.4));
      if (g.wood) c.lerp(pal[3], 0.75);
      if (h > 90 && !/hot|desert|ash/.test(climateOf(b))) c.lerp(PALE, smooth(clamp((h - 90) / 90, 0, 1)) * 0.85); // snow on the heights
      if (h > 60 && g.l <= 1.2 && g.l >= 0) c.lerp(pal[2], smooth(clamp((h - 60) / 60, 0, 1)) * 0.6);
      c.multiplyScalar(0.92 + 0.16 * rnd());
      C[k] = c.r;
      C[k + 1] = c.g;
      C[k + 2] = c.b;
      const d = Math.hypot(x, z);
      if (g.wood && d < WOODS && Math.max(Math.abs(x), Math.abs(z)) > edge)
        for (let q = 0; q < 2; q++) woods.push([x + (rnd() - 0.5) * CELL, h, z + (rnd() - 0.5) * CELL, b, 0.8 + rnd() * 0.5]);
    }
    if ((iz & 3) === 3) yield;
  }
  const idx = [];
  for (let iz = 0; iz < n; iz++)
    for (let ix = 0; ix < n; ix++) {
      const x = -half + (ix + 0.5) * CELL,
        z = -half + (iz + 0.5) * CELL;
      if ((Math.abs(x) < edge && Math.abs(z) < edge) || Math.hypot(x, z) > half) continue;
      const a = iz * N1 + ix;
      idx.push(a, a + N1, a + 1, a + 1, a + N1, a + N1 + 1);
    }
  yield;
  const group = new THREE.Group(),
    geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, celMat({}, { ground: true }));
  ground.renderOrder = 62;
  group.add(...inParts(ground, 2500));
  yield;
  // the woods
  const m = new THREE.Matrix4();
  for (const pointed of [true, false]) {
    const all = woods.filter((w) => /cold|polar|tundra|alpine/.test(climateOf(w[3])) === pointed);
    // in slices like a cake's, so that those behind one's back are not drawn
    for (let q = 0; q < SLICES; q++) {
      const list = all.filter((w) => Math.floor(((Math.atan2(w[2], w[0]) / 6.2832 + 1) % 1) * SLICES) === q);
      if (!list.length) continue;
      const mesh = new THREE.InstancedMesh(clump(pointed), celMat({}, {}), list.length);
      list.forEach(([x, h, z, b, s], i) => {
        m.makeRotationY(x + z)
          .scale(new THREE.Vector3(s, s, s))
          .setPosition(x, h, z);
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, c.set((b.forest.tree && b.forest.tree.color) || b.colors[3]));
      });
      mesh.renderOrder = 61;
      group.add(mesh);
    }
    yield;
  }
  // the towns
  const walls = [],
    lamps = [],
    cols2 = S.world.cols * WORLD,
    rows2 = S.world.rows * WORLD,
    near = (v, size) => ((((v + size / 2) % size) + size) % size) - size / 2; // the short way round the world
  for (const t of R.allTowns(S)) {
    const rec = S.areas[R.townArea(S, t)];
    if (!rec || rec.cx === undefined) continue;
    const x0 = near((rec.cx - base.land.cx) * WORLD, cols2) + (t.x + 0.5) * TS - HALF,
      z0 = near((rec.cy - base.land.cy) * WORLD, rows2) + (t.y + 0.5) * TS - HALF;
    if (Math.max(Math.abs(x0), Math.abs(z0)) < EHALF - 60) continue; // drawn whole already
    const r = mulberry((S.seed ^ (rec.cx * 97 + rec.cy * 131)) | 0),
      y0 = heightAt(x0, z0, at(x0, z0)) + 2;
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        d = 9 * Math.sqrt(i) + 4,
        x = x0 + Math.cos(a) * d,
        z = z0 + Math.sin(a) * d,
        tower = i === 0,
        s = tower ? 12 : 8 + r() * 5,
        h = tower ? 30 : s * (0.9 + r() * 0.4);
      walls.push([x, y0, z, s, h, r() * 3.14, r()]);
      lamps.push(x, y0 + h * 0.4, z + s * 0.6);
    }
    yield;
  }
  if (walls.length) {
    const mesh = new THREE.InstancedMesh(farHouse(), celMat({}, {}), walls.length),
      q = new THREE.Quaternion(),
      up = new THREE.Vector3(0, 1, 0);
    walls.forEach(([x, y, z, s, h, a, t], i) => {
      m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, h, s * 1.3));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.set(t < 0.5 ? 0xd8cbb0 : 0xb99f7e));
    });
    mesh.renderOrder = 61;
    group.add(mesh);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(lamps, 3));
    const p = new THREE.Points(g, LIGHTS);
    p.renderOrder = 63;
    group.add(p);
  }
  group.userData.farLand = true;
  return group;
}
// each frame: the windows of far towns, 0 by day to 1 at night
const farLights = (night) => (LIGHTS.opacity = clamp(night * 1.4 - 0.3, 0, 0.95));
export { farLand, farLights };
