/* The clouds' shadows on the land (commission 14): one picture, seen from above, of where the sky is covered, drifting with
   the wind over every cel material (cel.js, celCloud), so that the light comes and goes over the hills. The sheet belongs
   to the world and not to the region, so nothing jumps at a border. Medium and High. */
import * as THREE from 'three';
import { FR, V, WORLD, mulberry, smooth } from './ctx.js';
import { CEL } from './cel.js';
import { Q } from './quality.js';

const PX = 256,
  SIZE = 2400; // metres the picture spans before it repeats
function sheet() {
  const r = mulberry(4242),
    T = Float32Array.from({ length: 4096 }, r),
    noise = (x, y, n, salt) => {
      const u = x * n,
        v = y * n,
        a = Math.floor(u),
        b = Math.floor(v),
        f = smooth(u - a),
        g = smooth(v - b),
        at = (i, j) => T[(((i + n) % n) * 73 + ((j + n) % n) * 191 + salt * 977) & 4095];
      return (at(a, b) * (1 - f) + at(a + 1, b) * f) * (1 - g) + (at(a, b + 1) * (1 - f) + at(a + 1, b + 1) * f) * g;
    },
    d = new Uint8Array(PX * PX * 4);
  for (let j = 0; j < PX; j++)
    for (let i = 0; i < PX; i++) {
      const x = i / PX,
        y = j / PX,
        h = noise(x, y, 5, 1) * 0.55 + noise(x, y, 11, 2) * 0.27 + noise(x, y, 23, 3) * 0.13 + noise(x, y, 47, 4) * 0.05;
      d.fill(Math.round(255 * h), (j * PX + i) * 4, (j * PX + i) * 4 + 4);
    }
  const t = new THREE.DataTexture(d, PX, PX, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
/* Each frame. k: how dark a cloud's shadow is now (0 none: at night, in a storm, indoors); t: seconds. */
function cloudShade(k, t) {
  const c = CEL.celCloud.value;
  c.w = Q.cloudShade ? k : 0;
  if (!c.w) return;
  if (!CEL.celCloudT.value) CEL.celCloudT.value = sheet();
  const L = V.base && V.base.land,
    s = V.shift || { x: 0, z: 0 };
  c.x = (L ? L.cx * WORLD : 0) + FR.x + s.x + t * 5.5;
  c.y = (L ? L.cy * WORLD : 0) + FR.z + s.z + t * 2.6;
  c.z = 1 / SIZE;
}
export { cloudShade };
