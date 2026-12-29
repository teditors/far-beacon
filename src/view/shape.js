/* Shapes with form (commission 10): lofts, tubes and sculpted balls for the modelling kit (kit.js), where a box or a
   cone will not do: a coat with folds, a branch, a jaw. All are closed over smoothly (no seam in their light), and as
   fine as the quality asks (fine()). */
import * as THREE from 'three';
import { Q } from './quality.js';

// sides round a shape, for this quality: n is what Medium gets
const fine = (n) => Math.max(Q.lite ? 4 : 5, Math.round(n * (Q.lite ? 0.42 : Q.outline >= 3 ? 1.35 : Q.outline >= 2 ? 1 : 0.8)));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// a geometry from a grid of points, rows x cols, at(r, c) giving [x, y, z]; ring: whether the columns close round
function grid(rows, cols, ring, at, o) {
  o = o || {};
  const n = ring ? cols : cols + 1,
    pos = [],
    idx = [],
    col = o.color ? [] : null;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < n; c++) {
      pos.push(...at(r, c));
      if (col) col.push(...o.color(r, c));
    }
  const id = (r, c) => r * n + (ring ? c % cols : c);
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < cols; c++) {
      const a = id(r, c),
        b = id(r, c + 1),
        d = id(r + 1, c),
        e = id(r + 1, c + 1);
      // (at the poles of a ball the rings close to a point: one triangle there, not two)
      if (!o.poles || r > 0) idx.push(a, d, b);
      if (!o.poles || r < rows - 2) idx.push(b, d, e);
    }
  for (const [r, up] of [
    [0, true],
    [rows - 1, false],
  ]) {
    if (!ring || !(up ? o.top : o.bottom)) continue;
    // a cap: a fan to the middle of the ring, with points of its own so that its corner stays sharp
    const m = pos.length / 3,
      mid = [0, 0, 0];
    for (let c = 0; c < cols; c++) {
      const p = id(r, c) * 3;
      for (let k = 0; k < 3; k++) mid[k] += pos[p + k] / cols;
      pos.push(pos[p], pos[p + 1], pos[p + 2]);
      if (col) col.push(col[p], col[p + 1], col[p + 2]);
    }
    pos.push(...mid);
    if (col) col.push(...col.slice(id(r, 0) * 3, id(r, 0) * 3 + 3));
    for (let c = 0; c < cols; c++) {
      const a = m + c,
        b = m + ((c + 1) % cols);
      if (up) idx.push(a, b, m + cols);
      else idx.push(b, a, m + cols);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const _c = new THREE.Color();
/* A loft: a skin over level rings, from the top one down. Each ring: { y, r or rx and rz, x, z (its middle), n (2 round,
   3 and more squarer), c (its colour) }. Angle 0 faces +z and grows toward +x. o: seg (sides), top and bottom (caps),
   from and to (angles, for an open strip), fold(angle, t, ring index) a factor on the radius: pleats and creases. */
function loft(rings, o) {
  o = o || {};
  const ring = o.from === undefined,
    seg = o.exact ? o.seg : fine(o.seg || 12),
    coloured = rings.some((r) => r.c !== undefined),
    cols = coloured
      ? rings.map((r) => {
          _c.set(r.c === undefined ? 0xffffff : r.c);
          return [_c.r, _c.g, _c.b];
        })
      : null;
  return grid(
    rings.length,
    seg,
    ring,
    (r, c) => {
      const R = rings[r],
        a = ring ? (c / seg) * Math.PI * 2 : lerp(o.from, o.to, c / seg),
        rx = R.rx === undefined ? R.r : R.rx,
        rz = R.rz === undefined ? (R.r === undefined ? rx : R.r) : R.rz,
        e = 2 / (R.n || 2),
        s = Math.sin(a),
        k = Math.cos(a),
        f = o.fold ? o.fold(a, r / (rings.length - 1), r) : 1;
      return [
        (R.x || 0) + Math.sign(s) * Math.pow(Math.abs(s), e) * rx * f,
        R.y,
        (R.z || 0) + Math.sign(k) * Math.pow(Math.abs(k), e) * rz * f,
      ];
    },
    { top: o.top, bottom: o.bottom, color: cols && ((r) => cols[r]) },
  );
}
/* A hull: a loft lying down, its rings from front (+z) to back: { z, x, y (its middle), w (half its width), t and b (how far
   it goes above and below the middle), n (squareness) }. Angle 0 is up. o: seg, open ends unless front and back caps
   (caps both by default), fold as loft's, color(angle 0 up to PI down, t, ring) giving a colour, and split: angles at which
   that colour changes, where the mesh gets an edge of its own so the change is crisp. */
function hull(rings, o) {
  o = o || {};
  const seg = fine(o.seg || 14),
    A = [];
  for (let c = 0; c < seg; c++) A.push((c / seg) * Math.PI * 2);
  for (const s of o.split || []) A.push(s - 0.012, s + 0.012, Math.PI * 2 - s - 0.012, Math.PI * 2 - s + 0.012);
  A.sort((a, b) => a - b);
  return grid(
    rings.length,
    A.length,
    true,
    (r, c) => {
      const R = rings[r],
        a = A[c],
        e = 2 / (R.n || 2),
        s = Math.sin(a),
        k = Math.cos(a),
        f = o.fold ? o.fold(a, r / (rings.length - 1), r) : 1;
      return [
        (R.x || 0) - Math.sign(s) * Math.pow(Math.abs(s), e) * R.w * f,
        R.y + Math.sign(k) * Math.pow(Math.abs(k), e) * (k > 0 ? R.t : R.b === undefined ? R.t : R.b) * f,
        R.z,
      ];
    },
    {
      top: o.caps !== false,
      bottom: o.caps !== false,
      color:
        o.color &&
        ((r, c) => {
          _c.set(o.color(A[c] > Math.PI ? Math.PI * 2 - A[c] : A[c], r / (rings.length - 1), r));
          return [_c.r, _c.g, _c.b];
        }),
    },
  );
}
/* A tube along points [[x, y, z, radius], ...]: a branch, a tail, a horn. o: seg, flat (squash across, 0 to 1), smooth:
   how many steps between two points (a curve through them); caps at both ends unless o.open. */
function tube(pts, o) {
  o = o || {};
  const seg = o.exact ? o.seg : fine(o.seg || 6),
    sm = o.smooth || 1,
    P = [];
  const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++)
    for (let j = 0; j < sm; j++) {
      const t = j / sm,
        a = at(i - 1),
        b = at(i),
        c = at(i + 1),
        d = at(i + 2);
      P.push(
        [0, 1, 2, 3].map((k) =>
          sm === 1
            ? b[k]
            : 0.5 *
              (2 * b[k] +
                (c[k] - a[k]) * t +
                (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
                (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t),
        ),
      );
    }
  P.push(pts[pts.length - 1]);
  // a frame carried along the line, so the tube does not twist
  const T = new THREE.Vector3(),
    N = new THREE.Vector3(),
    B = new THREE.Vector3(),
    rows = [];
  T.set(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]).normalize();
  N.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0);
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)];
    T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    B.crossVectors(T, N).normalize();
    N.crossVectors(B, T).normalize();
    rows.push([N.x, N.y, N.z, B.x, B.y, B.z]);
  }
  const fl = o.flat || 1;
  return grid(
    P.length,
    seg,
    true,
    (r, c) => {
      const a = (-c / seg) * Math.PI * 2,
        w = rows[r],
        p = P[r],
        ca = Math.cos(a) * p[3],
        sa = Math.sin(a) * p[3] * fl;
      return [p[0] + w[0] * ca + w[3] * sa, p[1] + w[1] * ca + w[4] * sa, p[2] + w[2] * ca + w[5] * sa];
    },
    {
      top: !o.open,
      bottom: !o.open,
      color:
        o.color &&
        ((r, c) => {
          _c.set(o.color(r / (P.length - 1), (c / seg) * Math.PI * 2, r));
          return [_c.r, _c.g, _c.b];
        }),
    },
  );
}
/* A ball pushed about: at(x, y, z) of a unit ball gives the point [x, y, z] it goes to. Good for bodies, heads, crowns. */
function sculpt(segs, rows, at, o) {
  o = o || {};
  const s = o.exact ? segs : fine(segs),
    n = o.exact ? rows : fine(rows);
  return grid(
    n + 1,
    s,
    true,
    (r, c) => {
      const v = Math.max(0.002, Math.min(0.998, r / n)) * Math.PI,
        a = (c / s) * Math.PI * 2;
      return at(Math.sin(a) * Math.sin(v), Math.cos(v), Math.cos(a) * Math.sin(v));
    },
    { poles: true },
  );
}
/* Fold b's normals toward those of a ball round (x, y, z), by k: rounded forms then take the light in one clean band. */
function soften(g, k, x, y, z, sy) {
  const p = g.attributes.position,
    n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    let a = p.getX(i) - x,
      b = (p.getY(i) - y) * (sy || 1),
      c = p.getZ(i) - z;
    const l = Math.hypot(a, b, c) || 1;
    a = lerp(n.getX(i), a / l, k);
    b = lerp(n.getY(i), b / l, k);
    c = lerp(n.getZ(i), c / l, k);
    const m = Math.hypot(a, b, c) || 1;
    n.setXYZ(i, a / m, b / m, c / m);
  }
  return g;
}
export { fine, grid, hull, loft, tube, sculpt, soften, sstep };
