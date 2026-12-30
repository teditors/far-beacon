/* Small winged things in a building (commission 17): one mesh for all of them, two wings each, worked out anew each frame while one is in there with them.
     { flock: { n, cols, size, beat, path(i, t) } } in G.turning; path gives where the i-th is at t seconds: [x, y, z], and null while it sits still at its last place. */
import * as THREE from 'three';
import { celMat } from '../../cel.js';

const COLS = ['#f4a030', '#5aa8e0', '#f6e060', '#e86a8a', '#fff6ea', '#a878d8'];
function flutter(f) {
  const n = f.n,
    size = f.size || 0.16,
    pos = new Float32Array(n * 4 * 9), // (each wing two triangles)
    col = new Float32Array(n * 4 * 9),
    nor = new Float32Array(n * 4 * 9).fill(0),
    c = new THREE.Color(),
    g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    c.set((f.cols || COLS)[i % (f.cols || COLS).length]);
    for (let v = 0; v < 12; v++) {
      const dark = v % 3 === 2 && v % 6 !== 2 ? 0.45 : 1;
      (col[(i * 12 + v) * 3] = c.r * dark), (col[(i * 12 + v) * 3 + 1] = c.g * dark), (col[(i * 12 + v) * 3 + 2] = c.b * dark), (nor[(i * 12 + v) * 3 + 1] = 1); // prettier-ignore
    }
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, celMat({ side: THREE.DoubleSide }));
  m.frustumCulled = false;
  m.userData.tick = (t) => {
    for (let i = 0; i < n; i++) {
      const [x, y, z, rest] = f.path(i, t),
        [x2, , z2] = f.path(i, t + 0.1),
        a = Math.hypot(x2 - x, z2 - z) > 1e-4 ? Math.atan2(x2 - x, z2 - z) : i * 1.7,
        up = rest ? 1.15 + 0.25 * Math.sin(t * 1.3 + i) : 0.25 + 0.95 * Math.sin(t * (f.beat || 11) + i * 2),
        s = size * (0.8 + 0.4 * ((i * 0.37) % 1)),
        [sa, ca] = [Math.sin(a), Math.cos(a)],
        [su, cu] = [Math.sin(up), Math.cos(up)];
      let o = i * 36;
      const put = (e, across, along) => {
        const u = e * across * cu * s,
          v = along * s;
        (pos[o++] = x + u * ca + v * sa), (pos[o++] = y + across * su * s), (pos[o++] = z - u * sa + v * ca);
      };
      for (const e of [-1, 1]) {
        put(e, 0, 0.35), put(e, 0, -0.15), put(e, 1.1, 0.75); // the fore wing
        put(e, 0, 0.1), put(e, 0.75, -0.75), put(e, 0.95, 0.05); // the hind one
      }
    }
    g.attributes.position.needsUpdate = true;
  };
  m.userData.tick(0);
  return m;
}
/* A way about a room for one of them: slow loops that never repeat, sitting down now and then. r: how far from the middle, y0 to y1 */
const wandering = (r, y0, y1, slow) => (i, t) => {
  const q = t * (slow || 1) * (0.16 + (i % 5) * 0.025) + i * 7.3,
    k = r * (0.45 + 0.5 * Math.abs(Math.sin(q * 0.31 + i)));
  return [
    Math.sin(q) * k + Math.sin(q * 3.1 + i) * 0.4,
    y0 + (y1 - y0) * (0.5 + 0.5 * Math.sin(q * 0.73 + i * 2.1)) + 0.12 * Math.sin(t * 3 + i),
    Math.cos(q * 0.87 + i) * k + Math.cos(q * 2.7) * 0.4,
  ];
};
export { flutter, wandering };
