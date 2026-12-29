/* The gardeners of the frozen canals (commission 14): in the one town of the daykeepers that stands on the ice they pole up
   and down the canals on skates, as if nothing had happened. They are nobody the rules know: part of the scenery, like smoke.
     skaters(S, id, body)   the figures, as a group in the town's own frame, or null
     glide(now)             moves them (run.js, each frame) */
import * as THREE from 'three';
import { R } from '../ctx.js';
import { personActor } from '../actors.js';
import { P, kit, kitMat } from '../kit.js';
import { Q, lookOn } from '../quality.js';

const TS = 35 / 9,
  NEAR = 7.4 * TS,
  LONG = 9 * TS;
let on = [];
let pole = null;
function gear() {
  if (!pole) {
    const k = kit();
    k.add(P.cyl(0.025, 0.03, 2.5, 6), 0x8a6a40, { x: 0.34, y: 1.2, z: 0.2, rx: 0.28 });
    for (const s of [-1, 1]) k.add(P.box(0.03, 0.07, 0.42), 0xd8e4ec, { x: s * 0.1, y: 0.02, z: 0.03 });
    pole = k.build();
    pole.dispose = () => {};
    pole.kept = true;
  }
  return new THREE.Mesh(pole, kitMat());
}
function skaters(S, id, body) {
  on = [];
  const t = R.townById(S, id);
  if (!t || !t.odd || Q.lite || !R.folkOn(S) || !lookOn('folk')) return null;
  const f = R.folkAt(S, t),
    m = Math.floor(S.time + 360) % 1440;
  if (!f.odd || f.parts.bones !== 'daykeepers' || f.land !== 'cold' || m < 7 * 60 || m > 19 * 60) return null;
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const who = new THREE.Group();
    who.add(personActor(0x6a6a5a, 0, 4711 + i * 977, null, i === 3 ? 'old' : undefined, 'cold', body), gear());
    who.userData.skate = i;
    g.add(who);
    on.push(who);
  }
  glide(performance.now());
  return g;
}
const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function glide(now) {
  for (const o of on) {
    const i = o.userData.skate,
      // along the canal and back in about forty seconds, in long pushes, turning at the ends
      u = ((still ? 0 : now / 1000) / 40 + i * 0.27) % 1,
      out = u < 0.5,
      v = out ? u * 2 : 2 - u * 2,
      push = v + Math.sin(v * Math.PI * 14) * 0.008,
      a = (i % 2 ? -1 : 1) * (NEAR + push * LONG),
      sway = Math.sin(v * Math.PI * 14) * 0.13,
      way = (i % 2 ? -1 : 1) * (out ? 1 : -1),
      lane = 2.06 * TS + sway; // (the street's middle is half a tile from the town's)
    if (i < 2) o.position.set(lane, 0.17, a), (o.rotation.y = way > 0 ? 0 : Math.PI);
    else o.position.set(a, 0.17, lane), (o.rotation.y = (way * Math.PI) / 2);
    o.rotation.z = sway * 0.7;
    // round at the ends, not in one frame
    const end = Math.min(v, 1 - v) * 40;
    if (end < 1) o.rotation.y += (1 - end) * (Math.PI / 2) * (out === v < 0.5 ? -1 : 1);
  }
}
export { glide, skaters };
