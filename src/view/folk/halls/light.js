/* Daylight indoors (commission 17): coloured glass that burns on the side where the sun is, its colours lying on the floor and creeping across it
   through the day, and the beams between. The sun is the one outside, at its true place for the hour.

     DAY             uniforms: dir (toward the sun), day (0 at night to 1), set each frame by dayInside (run.js)
     stainMat()      a pane of coloured glass seen from within: broken into pieces, dark between them
     beamsOf(list)   for a list of windows [{ pts: [[x, y, z]...], c: [colour, colour above], out: [x, z], half: [x, z], floor }] a group: what falls on the floor, and the beams */
import * as THREE from 'three';
import { patch } from '../../cel.js';
import { Q } from '../../quality.js';

const DAY = { dir: { value: new THREE.Vector3(0, 1, 0) }, day: { value: 1 } };
const VORO = `float hq(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// the piece of glass a point is in (x), and how near its lead (y)
vec2 pieces(vec2 p) {
  vec2 i = floor(p), f = p - i; float a = 9.0, b = 9.0, id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), c = g + 0.15 + 0.7 * vec2(hq(i + g), hq(i + g + 57.3)) - f;
    float d = max(abs(c.x) + abs(c.y) * 0.4, abs(c.y) + abs(c.x) * 0.3);
    if (d < a) { b = a; a = d; id = hq(i + g + 9.1); } else if (d < b) b = d;
  }
  return vec2(id, b - a);
}
vec3 glassy(vec3 base, float id) {
  vec3 c = base * (0.75 + 0.55 * id);
  if (id > 0.86) c = mix(c, vec3(1.0, 0.95, 0.8), 0.7); else if (id < 0.16) c = mix(base, base.brg, 0.55);
  return c;
}
`;
function dayInside(sunAt, day, storm) {
  DAY.dir.value.copy(sunAt).normalize();
  DAY.day.value = day * (storm ? 0.35 : 1);
}
const use = (sh) => {
  sh.uniforms.dDir = DAY.dir;
  sh.uniforms.dDay = DAY.day;
};
let STAIN = null;
function stainMat() {
  if (STAIN) return STAIN;
  STAIN = patch(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'stain', (sh) => {
    use(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 sAt, sOut;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nsAt = position; sOut = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 sAt, sOut;\nuniform vec3 dDir; uniform float dDay;\n' + VORO)
      .replace(
        '#include <color_fragment>',
        `vec3 n = normalize(sOut), base = vColor.rgb;
vec2 p = (abs(n.y) > 0.7 ? sAt.xz : abs(n.x) > abs(n.z) ? sAt.zy : sAt.xy) / vec2(0.42, 0.5);
float w = max(length(dFdx(p)), length(dFdy(p))), near = 1.0 - smoothstep(0.25, 0.7, w);
vec2 q = near > 0.0 ? pieces(p) : vec2(0.5, 1.0);
float to = max(0.0, -dot(n, dDir)), lead = (1.0 - smoothstep(0.05, 0.08 + w * 0.6, q.y)) * near;
vec3 c = mix(glassy(base, 0.5), glassy(base, q.x), near) * (0.12 + dDay * (0.62 + 0.75 * to));
diffuseColor.rgb = mix(c, vec3(0.05, 0.05, 0.08) + c * 0.12, lead * 0.9);`,
      );
  });
  STAIN.dispose = () => {};
  return STAIN;
}
/* What is overhead: no sun ever falls on it, so its form is drawn from the way it faces: pale where it looks down at the lit floor, deeper up its sides */
let VAULT = null;
function vaultMat() {
  if (VAULT) return VAULT;
  VAULT = patch(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'vault', (sh) => {
    use(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 sOut;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nsOut = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 sOut;\nuniform float dDay;')
      .replace(
        '#include <color_fragment>',
        `float dn = abs(normalize(sOut).y), wd = fwidth(dn) * 0.7 + 0.004;
float st = 0.62 + 0.16 * smoothstep(0.72 - wd, 0.72 + wd, dn) + 0.14 * smoothstep(0.93 - wd, 0.93 + wd, dn);
diffuseColor.rgb = vColor.rgb * st * mix(vec3(0.42, 0.36, 0.42), vec3(1.0, 0.97, 0.93), dDay);`,
      );
  });
  VAULT.dispose = () => {};
  return VAULT;
}
/* lying: what falls on the floor, which gives the stone the colour of the glass; else the beam between, which adds a little light */
const BEAMS = {};
function beamMat(lying) {
  const key = lying ? 'patch17' : 'beam';
  if (BEAMS[key]) return BEAMS[key];
  const how = lying ? { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { blending: THREE.AdditiveBlending }; // prettier-ignore
  const BEAM = patch(
    new THREE.MeshBasicMaterial(
      Object.assign({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }, how),
    ),
    key,
    (sh) => {
      // prettier-ignore
      use(sh);
      sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 way; attribute vec4 room; varying vec2 bAt; varying vec2 bPane; varying float bK, bE; varying vec4 bRoom;\nuniform vec3 dDir; uniform float dDay;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
float up = max(0.12, dDir.y);
vec3 land = vec3(position.x - dDir.x / up * (position.y - room.z), room.z + 0.02, position.z - dDir.z / up * (position.y - room.z));
transformed = mix(position, land, way.z);
bAt = land.xz; bE = way.z; bRoom = room; bPane = vec2(abs(way.x) > 0.5 ? position.z : position.x, position.y);
bK = max(0.0, dot(way.xy, dDir.xz)) * dDay * smoothstep(0.1, 0.3, dDir.y);`); // prettier-ignore
      sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 bAt; varying vec2 bPane; varying float bK, bE; varying vec4 bRoom;\n' + VORO)
      .replace('#include <color_fragment>', `vec2 in2 = smoothstep(vec2(0.0), vec2(0.35), bRoom.xy - abs(bAt));
float a = bK * in2.x * in2.y;
if (a < 0.004) discard;
vec3 c = vColor.rgb;
${lying ? `vec2 q = pieces(bPane / vec2(0.42, 0.5));
c = glassy(c, q.x); a = min(1.0, a * 1.5) * 0.92 * smoothstep(0.02, 0.2, q.y);
diffuseColor = vec4((c * 2.3 + 0.2) * a, a);` : 'diffuseColor = vec4(c, a * 0.075 * (1.0 - 0.75 * bE));'}`); // prettier-ignore
    },
  );
  BEAM.dispose = () => {};
  return (BEAMS[key] = BEAM);
}
const _a = new THREE.Color(),
  _b = new THREE.Color();
const beamsOf = (list) => {
  const g = new THREE.Group();
  for (const lying of Q.lite ? [true] : [true, false]) g.add(oneOf(list, lying));
  return g;
};
function oneOf(list, lying) {
  const pos = [],
    col = [],
    way = [],
    room = [];
  for (const w of list) {
    const ys = w.pts.map((p) => p[1]),
      lo = Math.min(...ys),
      hi = Math.max(...ys),
      n = w.pts.length,
      put = (p, e, lying) => {
        pos.push(...p);
        _a.set(w.c[0]).lerp(_b.set(w.c[1]), (p[1] - lo) / (hi - lo || 1));
        col.push(_a.r, _a.g, _a.b);
        way.push(w.out[0], w.out[1], e);
        room.push(w.half[0], w.half[1], w.floor || 0, lying);
      },
      mid = [0, 1, 2].map((k) => w.pts.reduce((a, p) => a + p[k], 0) / n);
    for (let i = 0; i < n; i++) {
      const p = w.pts[i],
        q = w.pts[(i + 1) % n];
      if (lying) {
        put(mid, 1, 1), put(p, 1, 1), put(q, 1, 1);
        continue;
      }
      put(p, 0, 0), put(q, 0, 0), put(q, 1, 0);
      put(p, 0, 0), put(q, 1, 0), put(p, 1, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('way', new THREE.Float32BufferAttribute(way, 3));
  g.setAttribute('room', new THREE.Float32BufferAttribute(room, 4));
  const m = new THREE.Mesh(g, beamMat(lying));
  m.frustumCulled = false;
  m.renderOrder = lying ? 1 : 60;
  m.userData.flat = true;
  return m;
}
export { DAY, beamsOf, dayInside, stainMat, vaultMat };
