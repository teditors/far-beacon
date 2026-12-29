// Flat shapes cut out and given a thickness (commission 14): stars, fins, collars.
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';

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
const high = () => Q.label === 'High';
// a small ball of light or metal, and a round pane, in as many faces as the quality has to spare
const bead = (r) => (high() ? P.ball(r, 8, 6) : P.ball(r, Q.lite ? 4 : 6, Q.lite ? 3 : 4));
// a ring of round wire, r to its middle and t thick, facing z; below High its face alone
const hoop = (r, t) => (high() ? new THREE.TorusGeometry(r, t, 6, 18) : raw(new THREE.RingGeometry(r - t, r + t, 14)).translate(0, 0, t)); // prettier-ignore
const pane = (r, t) => (high() ? raw(P.cyl(r, r, t, 18)).rotateX(Math.PI / 2) : raw(new THREE.CircleGeometry(r, Q.lite ? 8 : 14)).translate(0, 0, t / 2)); // prettier-ignore
// a flat shape cut from points, facing z, its middle where theirs is; and one with its layers a little apart (skin.motif)
const plate = (pts, z) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))).translate(0, 0, z || 0); // prettier-ignore
const round = (r, z, n) => new THREE.CircleGeometry(r, n || 18).translate(0, 0, z || 0);
export { plate, round, bead, hoop, pane, slab, starPts };
