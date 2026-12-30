/* The sun's shadows, from near to far (commission 14). On High three boxes of shadow lie one inside the other: a small one
   just ahead of the eye, fine enough for a hand or a fence; one as wide as a town; and one as wide as the drawn land, so
   that a wood or a hill far off still throws its shade. Each is a light of its own to Three.js; the second and third are
   black, so only their shadows count (cel.js reads them, `sunShade`). The two far ones are drawn anew only every few
   frames, as nothing out there moves fast enough to tell.
   The other levels have the one box they always had. What a level draws is `cascades` in quality.js. */
import * as THREE from 'three';
import { P } from './ctx.js';
import { Q } from './quality.js';

// half: metres from the middle of the box to its side; px: points along a side; every: drawn each so many frames;
// ahead: how far before the eye its middle lies, as a share of half
const ONE = [{ half: 110, px: 2048, every: 1, ahead: 0, bias: -0.0006, normal: 0.12, deep: 347, far: 700 }];
const lights = [null, new THREE.DirectionalLight(0x000000, 1), new THREE.DirectionalLight(0x000000, 1)],
  drawnAt = [null, null, null];
let sun, lamp, camera, renderer;
// layers seen by the sun's boxes alone: trees as they throw shade (casters.js), in the two small boxes and in the two wide ones
const NEARBY = 4,
  WIDE = 5;
// once, from scene.js, which makes the sun
function initShadows(o) {
  ({ sun, lamp, camera, renderer } = o);
  lights[0] = sun;
  lights.forEach((l, i) => {
    if (i < 2) l.shadow.camera.layers.enable(NEARBY);
    if (i) l.shadow.camera.layers.enable(WIDE);
  });
  for (const l of lights.slice(1)) {
    l.visible = false;
    o.scene.add(l, l.target);
  }
}
let list = ONE,
  n = 0;
// The level of graphics in force: how many boxes, how fine.
function setShadows() {
  const on = !!Q.shadows;
  renderer.shadowMap.enabled = on;
  renderer.shadowMap.type = THREE.PCFShadowMap; // read and cut by cel.js
  // the lamp's own shadows (lamps.js), all round it
  const l = lamp.shadow;
  lamp.castShadow = on && !!Q.lampShade;
  if (lamp.castShadow) {
    l.mapSize.set(Q.lampShade, Q.lampShade);
    l.camera.near = 0.25;
    l.bias = -0.004;
    l.normalBias = 0.03;
    l.radius = 2;
    l.autoUpdate = false;
    l.needsUpdate = true; // (once, so that there is a picture to read)
  }
  list = Q.cascades || [Object.assign({}, ONE[0], { px: Q.shadowPx || 2048 })];
  lights.forEach((l, i) => {
    const c = on && list[i];
    l.castShadow = !!c;
    if (i) l.visible = !!c;
    drawnAt[i] = null;
    if (!c) {
      if (l.shadow.map) l.shadow.map.dispose(), (l.shadow.map = null);
      return;
    }
    const sh = l.shadow;
    if (sh.mapSize.x !== c.px) {
      sh.mapSize.set(c.px, c.px);
      if (sh.map) sh.map.dispose(), (sh.map = null);
    }
    Object.assign(sh.camera, { left: -c.half, right: c.half, top: c.half, bottom: -c.half, near: 10, far: c.far });
    sh.camera.updateProjectionMatrix();
    sh.bias = c.bias;
    sh.normalBias = c.normal;
    sh.autoUpdate = c.every === 1;
  });
}
/* Each frame, once the sun's direction is known (sun.position, light.js). Every box follows the traveller in whole steps
   of its own grain, so the shadows' edges stand still as one walks. on: whether the sun throws shadows here at all. */
const sX = new THREE.Vector3(),
  sY = new THREE.Vector3(),
  sD = new THREE.Vector3(),
  ahead = new THREE.Vector3();
function aimSun(on) {
  n++;
  if (lamp.castShadow && lamp.intensity > 0.02 && n % 2) lamp.shadow.needsUpdate = true;
  sD.copy(sun.position).normalize();
  sX.set(-sD.z, 0, sD.x).normalize();
  sY.crossVectors(sD, sX);
  camera.getWorldDirection(ahead).setY(0).normalize();
  lights.forEach((l, i) => {
    const c = list[i];
    if (!c) return;
    l.castShadow = !!on && !!Q.shadows;
    if (i) l.visible = l.castShadow;
    // a far box is left as it was between its turns, unless the sun or the traveller has moved a good way
    const x0 = P.x + ahead.x * c.half * c.ahead,
      z0 = P.z + ahead.z * c.half * c.ahead,
      was = drawnAt[i];
    if (c.every > 1 && was && (n + i) % c.every && was.d.dot(sD) > 0.99999 && Math.hypot(x0 - was.x, z0 - was.z) < c.half * 0.1)
      return;
    drawnAt[i] = { d: sD.clone(), x: x0, z: z0 };
    l.shadow.needsUpdate = true;
    const step = (c.half * 2) / c.px,
      a = x0 * sX.x + z0 * sX.z,
      b = x0 * sY.x + (P.y - 2) * sY.y + z0 * sY.z,
      da = Math.round(a / step) * step - a,
      db = Math.round(b / step) * step - b;
    l.target.position.set(x0 + sX.x * da + sY.x * db, P.y - 2 + sY.y * db, z0 + sX.z * da + sY.z * db);
    if (i || Q.cascades) l.position.copy(sD).multiplyScalar(c.deep);
    l.position.add(l.target.position);
  });
}
// (after a new land is built, or the world's origin moves: every box anew)
const freshShadows = () => drawnAt.fill(null);
/* Hills throw shade too: a second mesh over the same points, seen only by the two wide boxes, of which only the side away
   from the sun is drawn, so that no slope shades itself. */
const HILLS = 3, // the layer they are on
  hillMat = new THREE.MeshBasicMaterial({ side: THREE.FrontSide, shadowSide: THREE.BackSide });
for (const l of lights.slice(1)) l.shadow.camera.layers.enable(HILLS);
function hillShade(ground) {
  const m = new THREE.Mesh(ground.geometry, hillMat);
  m.layers.set(HILLS);
  m.position.copy(ground.position);
  m.castShadow = true;
  return m;
}
// How many of a mesh's instances a box of shadow wants: more than the eye sees, as shade falls from behind one's back (plants.js)
const all = (m, i) => (m.userData.shade ? m.userData.shade[i] : m.count);
// Instances spread over the whole land: drawn into the widest box only.
function farCaster(m) {
  let was = 0;
  m.castShadow = true;
  m.onBeforeShadow = (r, o, cam, box) => {
    was = m.count;
    m.count = box === lights[2].shadow.camera ? all(m, 2) : 0;
  };
  m.onAfterShadow = () => (m.count = was);
}
// Instances near the traveller, spread all round: for the sun only, not for a lamp's six faces.
function nearCaster(m) {
  let was = 0;
  m.castShadow = true;
  m.onBeforeShadow = (r, o, cam, box) => {
    was = m.count;
    const i = Q.cascades ? lights.findIndex((l) => l.shadow.camera === box) : 2;
    m.count = box.isPerspectiveCamera || (m.userData.grass && Q.cascades && i) ? 0 : all(m, i); // (ferns and the like: in the nearest box)
  };
  m.onAfterShadow = () => (m.count = was);
}
const BOXES = () => list;
export {
  BOXES,
  NEARBY,
  WIDE,
  sD as sunWay,
  nearCaster,
  farCaster,
  hillShade,
  initShadows,
  setShadows,
  aimSun,
  freshShadows,
  lights as SUNS,
};
