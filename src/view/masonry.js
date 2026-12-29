/* Masonry (commission 10): what ruins and landmarks are built with. A wall is a sheet of stones, a grid in which a stone
   is there or is not; drum() is a round stone with its courses running round it; crag() a rock with planes and ledges;
   things() gathers small models (levelparts.js) into one mesh. */
import * as THREE from 'three';
import { P, gem, kit, raw } from './kit.js';
import { Q } from './quality.js';
import { tools } from './furniture.js';
import { PARTS } from './levelparts.js';
import { asThing, merge, stuffMat } from './things.js';
import { addOutline } from './outline.js';

const PI = Math.PI;
function dice(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (i, j, k) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/* A sheet of stones: nu by nv cells. solid(i, j) says 1 (a stone), 0 (gone: its neighbours' edges are ragged) or 2 (an
   opening made on purpose: clean edges). at(u, v, d) gives the point u, v metres along it, on its front (d = 1) or its
   back (d = -1); col(v, up, back) a colour. Only faces that can be seen are made. */
function sheet(k, nu, nv, du, dv, thick, solid, at, col, uvs, seed) {
  const pos = [],
    uv = [],
    cl = [],
    S = [],
    s = (i, j) => (i < 0 || j < 0 || i >= nu || j >= nv ? -1 : S[j * nu + i]);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) S.push(solid(i, j));
  const pt = (i, j, d) => {
      // a corner that a missing stone touches is knocked about a little
      const near = [s(i - 1, j - 1), s(i, j - 1), s(i - 1, j), s(i, j)],
        torn = near.includes(0) && j > 0;
      const u = i * du + (torn && i > 0 && i < nu ? (hash(i, j, seed) - 0.5) * 0.55 * du : 0),
        v = j * dv + (torn ? (hash(i, j, seed + 5) - 0.6) * 0.7 * dv : 0);
      return [at(u, v, d), u, v];
    },
    c = new THREE.Color(),
    quad = (q, across, up, back) => {
      for (const n of [0, 1, 2, 0, 2, 3]) {
        const [p, u, v] = q[n];
        pos.push(p[0], p[1], p[2]);
        uv.push((across ? across[n] * thick : u) / uvs, (up ? up[n] * thick : v) / uvs);
        c.set(col(v, !!up, back, u));
        cl.push(c.r, c.g, c.b);
      }
    };
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      if (s(i, j) !== 1) continue;
      const a = [pt(i, j, 1), pt(i + 1, j, 1), pt(i + 1, j + 1, 1), pt(i, j + 1, 1)],
        b = [pt(i, j, -1), pt(i + 1, j, -1), pt(i + 1, j + 1, -1), pt(i, j + 1, -1)];
      quad(a, null, null, false);
      quad([b[1], b[0], b[3], b[2]], null, null, true);
      if (s(i - 1, j) !== 1) quad([b[0], a[0], a[3], b[3]], [0, 1, 1, 0]);
      if (s(i + 1, j) !== 1) quad([a[1], b[1], b[2], a[2]], [0, 1, 1, 0]);
      if (s(i, j + 1) !== 1) quad([a[3], a[2], b[2], b[3]], null, [0, 0, 1, 1]);
      if (j > 0 && s(i, j - 1) !== 1) quad([b[0], b[1], a[1], a[0]], null, [0, 0, 1, 1]);
    }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  k.add(g, 0xffffff, {}, { own: true, ownUv: true });
}

// a round stone (a drum of a pillar, a ring) with its courses running round it, not projected through it
function drum(k, rt, rb, h, n, color, place, uvs, lying) {
  const g = new THREE.CylinderGeometry(rt, rb, h, Q.lite ? Math.min(n, 8) : n),
    u = g.attributes.uv,
    nr = g.attributes.normal,
    round = Math.max(1, Math.round((2 * PI * Math.max(rt, rb)) / uvs)); // whole repeats, so it joins
  for (let i = 0; i < u.count; i++)
    if (Math.abs(nr.getY(i)) > 0.9) u.setXY(i, ((u.getX(i) - 0.5) * 2 * rt) / uvs, ((u.getY(i) - 0.5) * 2 * rt) / uvs);
    else u.setXY(i, u.getX(i) * round, (u.getY(i) * h) / uvs);
  if (lying) g.rotateZ(PI / 2);
  k.add(raw(g), color, place, { ownUv: true });
}

/* A crag: rx, ry, rz its size, seed its shape. Planes and corners rather than a ball; ledge (0 to 1) steps it in strata.
   Its foot is flat at y = 0 when `sat`. */
function crag(rx, ry, rz, seed, ledge, sat) {
  const g = gem(Q.lite ? 1 : Math.max(rx, rz) > 4 ? 3 : 2),
    p = g.attributes.position,
    n3 = (x, y, z) => {
      // soft noise, the same at the same place, so that faces stay joined
      const s = seed * 1.7;
      return (
        Math.sin(x * 2.3 + s) * Math.cos(z * 2.1 - s * 0.7) * 0.5 +
        Math.sin(y * 3.1 + x * 1.3 + s * 1.9) * 0.3 +
        Math.sin(z * 4.7 + y * 2.2 - s) * Math.cos(x * 5.1 + s * 0.3) * 0.28
      );
    };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const k = 1 + 0.2 * n3(x, y, z) - 0.1 * Math.abs(Math.sin(x * 6 + z * 5 + seed));
    let out = k;
    if (ledge) {
      const t = (y + 1) * 3.2 + 0.4 * Math.sin(x * 2 + seed),
        f = t - Math.floor(t);
      out *= 1 + ledge * 0.16 * (f < 0.7 ? 0.5 : -0.6);
    }
    x *= out;
    z *= out;
    y *= k;
    if (sat) y = Math.max(-0.12, y);
    p.setXYZ(i, x * rx, y * ry, z * rz);
  }
  return raw(g);
}

// On Fallback a model is not drawn from further than so many times its own size.
const seenTo = (m, times) => {
  if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
  m.userData.seen = m.geometry.boundingSphere.radius * times;
};
/* Small models standing about a place: put(name, x, z, { y, ry, ... }) as many as wanted, then mesh() makes one mesh of
   them. own(fn) adds a model made on the spot with the tools of furniture.js. */
function things(r, more) {
  const list = [],
    add = (fn, x, z, o) => {
      const k = kit(),
        T = tools(k);
      T.weed = (g, c, e) => T.p(g, c, e || {}, { edge: 0, ink: 0 }); // (on land it does not sway as in water)
      fn(T, o);
      if (!k.empty) list.push({ g: asThing(k.build()), x, y: o.y || 0, z, ry: o.ry || 0 });
    };
  return {
    put(name, x, z, o) {
      o = Object.assign({ c: 0x9a948a, y: 0, ry: r() * 6.3, grass: 0x7fa04e }, more, o);
      add((T) => PARTS[name](T, r, o), x, z, o);
    },
    own: (fn, x, z, o) => add(fn, x || 0, z || 0, o || {}),
    mesh(far) {
      if (!list.length) return null;
      const m = new THREE.Mesh(merge(list), stuffMat());
      m.renderOrder = -1;
      addOutline(m, 2, far || 30);
      if (Q.lite) seenTo(m, 45);
      return m;
    },
  };
}
export { crag, dice, drum, hash, seenTo, sheet, things };
