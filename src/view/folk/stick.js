// One straight stick between two points of a building's own frame: square, or with `round` sides (commission 14).
import * as THREE from 'three';
import { P, raw } from '../kit.js';

const _p = new THREE.Vector3(),
  _q = new THREE.Vector3(),
  _u = new THREE.Vector3(0, 1, 0),
  _t = new THREE.Quaternion();
function stick(B, k, c, x0, y0, z0, x1, y1, z1, t, round) {
  _p.set(x1 - x0, y1 - y0, z1 - z0);
  const l = _p.length(),
    g = raw(round ? P.cyl(t / 2, t / 2, l, round) : P.box(t, l, t));
  _t.setFromUnitVectors(_u, _p.normalize());
  g.applyQuaternion(_t).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  B.put(k, g, c, 0, 0, 0, null, { uv: 2 });
}
export { stick };
