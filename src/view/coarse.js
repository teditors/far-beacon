/* A figure from far fewer triangles, for further off (commission 16): crowd.js and actors.js. */
import * as THREE from 'three';
import { idsOf } from './weld.js';
import { smoothNormals } from './outline.js';

/* The same body from far fewer triangles, for further off: points near one another, on the same joint and in the same colour,
   become one. The head keeps more of its shape than the rest, as the face is drawn on it. */
function coarse(geo, cell) {
  const p = geo.attributes.position,
    b = geo.attributes.bone,
    s = geo.attributes.slot,
    c = geo.attributes.color,
    n = p.count,
    at = new Int32Array(n),
    q = (v, k) => Math.round(v / k) + 512,
    used = idsOf(
      n,
      (i) => {
        const k = b.getX(i) > 4.5 ? cell * 0.55 : cell,
          col = s
            ? Math.floor(s.getX(i)) || 5 + Math.round(c.getX(i) * 3)
            : Math.round((c.getX(i) * 9 + c.getY(i) * 3 + c.getZ(i)) * 3);
        return ((q(p.getX(i), k) * 1024 + q(p.getY(i), k)) * 1024 + q(p.getZ(i), k)) * 4096 + b.getX(i) * 64 + (col & 63);
      },
      at,
    ),
    out = new THREE.BufferGeometry(),
    many = new Float32Array(used),
    first = new Int32Array(used).fill(-1);
  for (let i = 0; i < n; i++) {
    many[at[i]]++;
    if (first[at[i]] < 0) first[at[i]] = i;
  }
  for (const k of ['position', 'normal', 'color', 'bone', 'pivot', 'knee', 'slot', 'ink']) {
    const a = geo.attributes[k];
    if (!a) continue;
    const w = a.itemSize,
      sum = k === 'position' || k === 'normal',
      v = new Float32Array(used * w);
    if (sum) for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) v[at[i] * w + j] += a.array[i * w + j] / many[at[i]];
    else for (let i = 0; i < used; i++) for (let j = 0; j < w; j++) v[i * w + j] = a.array[first[i] * w + j];
    if (k === 'normal')
      for (let i = 0; i < used * 3; i += 3) {
        const l = Math.hypot(v[i], v[i + 1], v[i + 2]) || 1;
        (v[i] /= l), (v[i + 1] /= l), (v[i + 2] /= l);
      }
    out.setAttribute(k, new THREE.BufferAttribute(v, w));
  }
  const idx = [],
    get = geo.index ? (i) => at[geo.index.getX(i)] : (i) => at[i],
    total = geo.index ? geo.index.count : n;
  for (let i = 0; i < total; i += 3) {
    const a = get(i),
      d = get(i + 1),
      e = get(i + 2);
    if (a !== d && d !== e && a !== e) idx.push(a, d, e);
  }
  out.setIndex(idx);
  return out;
}
/* The coarse copy of an actor's model, made once and kept with it; it asks for no inner lines (edge). */
function farther(geo) {
  let c = geo.userData.coarse;
  if (!c) {
    c = geo.userData.coarse = coarse(geo, 0.05);
    const n = c.attributes.position.count;
    c.setAttribute('edge', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true));
    if (geo.attributes.outN) smoothNormals(c);
    c.deleteAttribute('ink');
    c.kept = true;
    c.dispose = () => {};
  }
  return c;
}
export { coarse, farther };
