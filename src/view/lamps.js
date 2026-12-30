/* Lamps and fires that really light what stands round them (commission 14), on High. Street lamps, lanterns and fires were
   a glow at a point; at night the few nearest now throw pools of warm light in steps on ground, walls and people, and the
   nearest of all throws shadows too: it is the one lamp of the scene (`lamp`), moved to where it is wanted and faded out
   and in as it moves, never jumping.
   Where they are: any Points marked userData.lamps (buildings.js), and every fire that burns (fx.js). */
import * as THREE from 'three';
import { P } from './ctx.js';
import { CEL } from './cel.js';
import { burning } from './fx.js';

const MOST = 5, // (the sixth place, U[5], is for a traveller who sees in the dark)
  REACH = 11, // metres a lamp lights
  FIRE = 10;
const v = new THREE.Vector3();
let near = [], // the nearest, first the nearest: { x, y, z, r, key }
  tick = 0,
  held = null, // the one that throws shadows
  up = 0; // how far it has faded in
function look(groups) {
  const got = [];
  const put = (x, y, z, r) => {
    const d = Math.hypot(x - P.x, z - P.z);
    if (d < 70) got.push({ x, y, z, r, d, key: Math.round(x * 2) + ',' + Math.round(z * 2) });
  };
  for (const g of groups)
    if (g)
      g.traverse((o) => {
        if (!o.userData.lamps || !o.visible) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) {
          v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
          put(v.x, v.y, v.z, REACH);
        }
      });
  for (const g of burning()) {
    if (!g.parent) continue;
    g.getWorldPosition(v);
    put(v.x, v.y + 0.9, v.z, FIRE);
  }
  got.sort((a, b) => a.d - b.d);
  near = got.slice(0, MOST);
}
/* Each frame outdoors. night: 0 to 1; lamp: the scene's one point light; t: seconds; still: less motion asked for.
   Returns true when the lamp is in use (so run.js leaves it alone). */
function lampsNow(groups, night, lamp, dt, t, still, sight) {
  const U = CEL.celLamps.value;
  if (night < 0.08) {
    for (const u of U) u.w = 0;
    held = null;
    up = 0;
    return false;
  }
  if (tick++ % 20 === 0) look(groups);
  const k = Math.min(1, night * 1.3),
    waver = (i) => (still ? 1 : 1 + 0.05 * Math.sin(t * 8.1 + i * 2.1) * Math.sin(t * 3.3 + i));
  // the shadows go to the nearest, once it is clearly nearer than the one that has them
  const want = near[0] && near[0].d < 26 ? near[0] : null;
  if (held) {
    const now = near.find((q) => q.key === held.key);
    if (now) held = now;
    const change = !now || (want && want.key !== held.key && want.d < held.d - 1.5);
    up = Math.max(0, Math.min(1, up + (change ? -dt : dt) * 3));
    if (change && up <= 0) held = want;
  } else if (want) (held = want), (up = 0);
  let n = 0;
  for (const q of near) {
    const own = held && q.key === held.key ? 1 - up : 1; // (what the lamp gives, the pools do not give twice)
    if (n < MOST) U[n].set(q.x, q.y, q.z, q.r * waver(n) * own * k * (1 - Math.max(0, q.d - 50) / 20)), n++;
  }
  for (; n < MOST; n++) U[n].w = 0;
  U[MOST].w = 0;
  lamp.shadow.intensity = held ? 1 : 0; // (the traveller's own light throws none)
  // the light of one who sees in the dark: the same near a lamp and far from any, or the ground would change colour in a
  // moment as the last lamp is left behind
  if (sight) U[MOST].set(P.x, P.y + 0.3, P.z, 33 * k);
  if (!held) {
    lamp.intensity = 0;
    return false;
  }
  lamp.position.set(held.x, held.y - 0.1, held.z);
  lamp.distance = held.r * 1.35;
  lamp.intensity = 0.6 * up * k * waver(0);
  return true;
}
// indoors, where the lamps of the street do not reach
// (fire: whether the room's lamp stands at a fire, and so throws shadows)
function noLamps(lamp, fire) {
  lamp.shadow.intensity = fire ? 1 : 0;
  for (const u of CEL.celLamps.value) u.w = 0;
  held = null;
  up = 0;
}
export { lampsNow, noLamps, MOST as LAMPS };
