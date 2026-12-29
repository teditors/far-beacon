/* Broad stairs and sloping stages (commission 14), for peoples who build in steps. They stand on roofs, above the rooms:
   made of the skin's wall, with whatever the skin puts at a stair's foot and head (`newel`). */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { slab } from './cut.js';

// A stage of a platform whose sides lean in: w0 by d0 at its foot (middle x, z0), w1 by d1 at its top (z1), h high.
function stage(B, o) {
  const { x, y, h, w0, d0, z0, w1, d1, z1 } = Object.assign({ x: 0 }, o),
    wall = B.skin.wall(B, {}),
    q = (w, d, z) => [
      [-w / 2, z + d / 2],
      [w / 2, z + d / 2],
      [w / 2, z - d / 2],
      [-w / 2, z - d / 2],
    ],
    a = q(w0, d0, z0),
    b = q(w1, d1, z1),
    pos = [],
    quad = (p, r, s, t) => pos.push(...p, ...r, ...s, ...p, ...s, ...t),
    at = ([X, Z], Y) => [X, Y, Z];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(at(a[i], 0), at(a[j], 0), at(b[j], h), at(b[i], h));
  }
  quad(at(b[0], h), at(b[1], h), at(b[2], h), at(b[3], h));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  B.put(wall.k, g, wall.c, x, y, 0, null, wall.o);
}
/* A flight w wide from (y0, z0) up and back to (y1, z1), between two low walls. */
function flight(B, o) {
  const { x, w, y0, z0, y1, z1, s } = Object.assign({ x: 0, s: 1 }, o),
    rise = y1 - y0,
    run = z0 - z1,
    n = Math.max(3, Math.round(rise / (B.lite ? 0.9 : 0.34))),
    wall = B.skin.wall(B, {}),
    tread = B.skin.tread ? B.skin.tread(B) : { k: B.K.stone, c: B.L.stone, o: { uv: 1.8 } };
  for (let i = 0; i < n; i++) {
    const top = y0 + ((i + 1) * rise) / n,
      deep = run - (i * run) / n; // each step runs back to the head of the stair, so that there is nothing to see under it
    B.put(tread.k, P.box(w, rise / n, deep), tread.c, x, top - rise / n / 2, z1 + deep / 2, null, tread.o);
  }
  const rail = raw(
    slab(
      [
        [z0 + 0.2, y0],
        [z0 + 0.2, y0 + 0.45 * s],
        [z1, y1 + 0.45 * s],
        [z1 - 0.5 * s, y1 + 0.45 * s],
        [z1 - 0.5 * s, y0],
      ],
      0.42 * s,
    ),
  ).rotateY(-Math.PI / 2);
  for (const e of [-1, 1]) {
    const rx = x + e * (w / 2 + 0.21 * s);
    B.put(wall.k, raw(rail.clone()), wall.c, rx, 0, 0, null, wall.o);
    if (B.skin.newel) {
      B.skin.newel(B, B.face(rx, z0 + 0.1, 0), y0, 0.62 * s, true);
      B.skin.newel(B, B.face(rx, z1 - 0.2 * s, 0), y1 + 0.45 * s, 0.4 * s, false);
    }
  }
}
export { flight, stage };
