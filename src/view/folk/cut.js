// Flat shapes cut out and given a thickness (commission 14): stars, fins, collars.
import * as THREE from 'three';
import { raw } from '../kit.js';

// pts: [[x, y], ...] round the shape; t thick, its middle at z 0
function slab(pts, t) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })).translate(0, 0, -t / 2);
}
// a star of n points, r out to a point, k of that in to the corners between
function starPts(r, n, k) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2,
      q = i % 2 ? r * k : r;
    out.push([Math.cos(a) * q, Math.sin(a) * q]);
  }
  return out;
}
export { slab, starPts };
