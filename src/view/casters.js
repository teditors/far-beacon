/* Who throws the shade in a wood (commission 15, after Andrew's report from the phone). The sun's shadows are three boxes
   (shadows.js), and every tree used to be drawn into them in the full shape in which it is seen, wherever its shade fell: in a
   green country that was half of all there was to draw. Now what is seen and what throws shade are two things:

   - near: trees whose shade can fall in the small box ahead of the eye, in their middling shape, dappled as the leaves are;
   - wide: all others, as the bare silhouette, which is all that a shadow forty metres off has to tell. In front those whose shade
     can fall in the second box; the widest box takes every one.

   They are on layers of their own, which the eye does not see. */
import * as THREE from 'three';
import { FR, P } from './ctx.js';
import { Q } from './quality.js';
import { BOXES, NEARBY, SUNS, WIDE, sunWay } from './shadows.js';
import { SEEN } from './seen.js';

const MOST = 500, // so many near ones at most; more are drawn as wide ones
  STEP = 6, // metres walked, and...
  TURNED = 0.25; // ...radians turned, before they are sorted anew
// models(d): [geometry, material] of a detail, as makeLODs has it; n: how many there are
function makeCasters(group, models, n) {
  if (!Q.cascades || !Q.shadows) return null;
  const mk = (d, most, layer) => {
    const m = new THREE.InstancedMesh(...models(d), most);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    m.count = 0;
    m.layers.set(layer);
    m.castShadow = true;
    m.userData.caster = true;
    group.add(m);
    return m;
  };
  const near = mk(1, Math.min(n, MOST), NEARBY),
    wide = mk(0, n, WIDE),
    c = { near, wide, second: 0, at: null, sun: new THREE.Vector3() };
  wide.onBeforeShadow = (r, o, cam, box) => (wide.count = box === SUNS[1].shadow.camera ? c.second : n);
  // how high and how broad the model is, for one of size 1
  const g = models(1)[0];
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox;
  c.high = b.max.y;
  c.broad = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z);
  return c;
}
/* L: the matrices of all n; (x, z): the traveller, in the same coordinates. A tree counts for a box if the band of shade from
   its foot to its top, as the sun sees it, comes within the box, with room for what is walked and turned until the next sorting. */
function sortCasters(c, L, n, x, z, force) {
  const D = sunWay,
    now = c.at;
  if (!force && now && now.wide === SEEN.wide && Math.abs(now.x - x) + Math.abs(now.z - z) < STEP && Math.abs(Math.sin((now.yaw - P.yaw) / 2)) * 2 < TURNED && c.sun.dot(D) > 0.9998) return; // prettier-ignore
  c.at = { x, z, yaw: P.yaw, wide: SEEN.wide };
  c.sun.copy(D);
  const h = Math.hypot(D.x, D.z) || 1e-6,
    ux = D.x / h,
    uz = D.z / h,
    y0 = P.y + FR.y - 2,
    box = BOXES().map((b) => ({
      x: x - Math.sin(P.yaw) * b.half * b.ahead,
      z: z - Math.cos(P.yaw) * b.half * b.ahead,
      r: b.half + STEP + b.half * b.ahead * TURNED + 1 + (SEEN.wide ? 40 : 0),
    })),
    within = (b, px, py, pz, r, up) => {
      const dx = px - b.x,
        dz = pz - b.z;
      if (Math.abs(dz * ux - dx * uz) > b.r + r) return false;
      const foot = D.y * (dx * ux + dz * uz) - h * py;
      return foot - h * up < b.r + r && foot > -b.r - r;
    },
    A = c.near.instanceMatrix.array,
    B = c.wide.instanceMatrix.array,
    most = c.near.instanceMatrix.count;
  let a = 0,
    b = 0,
    e = n; // (the rest are filled in from the end)
  for (let i = 0; i < n; i++) {
    const o = i * 16,
      px = L[o + 12],
      py = L[o + 13] - y0,
      pz = L[o + 14],
      up = Math.hypot(L[o + 4], L[o + 5], L[o + 6]) * c.high,
      r = Math.hypot(L[o], L[o + 1], L[o + 2]) * c.broad + 0.1 * up,
      near = a < most && within(box[0], px, py, pz, r, up),
      j = !near && within(box[1], px, py, pz, r, up) ? b++ : --e;
    if (near) for (let k = 0, q = a++ * 16; k < 16; k++) A[q + k] = L[o + k];
    for (let k = 0, q = j * 16; k < 16; k++) B[q + k] = L[o + k];
  }
  c.second = b;
  c.near.count = a;
  c.near.layers.mask = a ? 1 << NEARBY : 0;
  for (const [m, k] of [
    [c.near, a],
    [c.wide, n],
  ]) {
    m.instanceMatrix.clearUpdateRanges();
    if (k) m.instanceMatrix.addUpdateRange(0, k * 16), (m.instanceMatrix.needsUpdate = true);
  }
}
export { makeCasters, sortCasters };
