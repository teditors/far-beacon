/* The inside of a great building as a group (commission 17), built a little at a time as a house's room is (rooms.js, houseG, which hands great buildings
   over to here). Its y is 0 at the top of the ground floor, and it holds:
     what is lower than the ground, if anything is (deep)    the rooms (userData.within)    the stair and its walls (userData.shaft), which are also seen from the roof */
import * as THREE from 'three';
import { R } from '../../ctx.js';
import { Q } from '../../quality.js';
import { flame } from '../../fx.js';
import { store } from '../../stores.js';
import { diceOfHall, finish, kits, styleOf } from '../../buildings.js';
import { start } from '../frame.js';
import { hallFor } from './index.js';
import { beamsOf } from './light.js';
import { turningOf } from './turning.js';
import { EDGE, measures } from './kit.js';

const BOARDS = 0.09; // (rooms.js)
const BUILT = store('halls', 2);
const keyOf = (S, id) => [id, S.seed, Q.label, S.areas[id] ? '' : 'far'].join('|');
const hallReady = (S, id) => BUILT.has(keyOf(S, id));
function* hallG(S, id, L) {
  const key = keyOf(S, id);
  if (BUILT.has(key)) return BUILT.get(key);
  const town = /^h:(.*):\d+_\d+$/.exec(id)[1],
    st = styleOf(S, town),
    G = measures(L.floors),
    group = new THREE.Group(),
    who = hallFor(L.great);
  for (const part of ['deep', 'within', 'shaft']) {
    if (!who[part]) continue;
    const K = kits(st),
      B = start(K, st, diceOfHall(S, id), { cx: 0, cz: 0, w: G.W, d: G.D, door: 's', open: true, kind: 'elder' }),
      g = new THREE.Group();
    Object.assign(G, { S, town, turning: [], holes: [] });
    B.flames = []; // [x, y, z, how wide, how high]
    const got = who[part](B, G) || {};
    yield;
    yield* finish(K, st, g);
    for (const [x, y, z, w, h] of B.flames) {
      const f = flame(w, h);
      f.position.set(x, y, z);
      g.add(f);
    }
    if (G.turning.length)
      g.add(
        yield* turningOf(G.turning, key + '|' + part, function* (make, to) {
          const own = kits(st);
          make(start(own, st, diceOfHall(S, id), { cx: 0, cz: 0, w: G.W, d: G.D, door: 's', open: true, kind: 'elder' }));
          yield* finish(own, st, to);
        }),
      );
    g.userData[part === 'deep' ? 'within' : part] = 1;
    if (part === 'deep') under(g, G.holes);
    // (rooms.js stands the group with the middle of the house's grid at its middle; the hall's own is elsewhere, and its floor lies on the ground)
    g.position.set((EDGE + G.w / 2 - R.W / 2) * G.T, BOARDS, (EDGE + G.d / 2 - R.H / 2) * G.T);
    // (the sun does not come in but by the windows, and those have light of their own: light.js)
    g.traverse((o) => (o.castShadow = false));
    if (got.beams && got.beams.length) g.add(beamsOf(got.beams));
    group.add(g);
    yield;
  }
  group.userData.room = id;
  group.userData.hall = 1;
  BUILT.set(key, group);
  return group;
}
/* What lies lower than the ground (a pool, a mirror, the way down to a cellar) is drawn first of all, and then its opening, which has no colour but only a place in
   the depth of the picture: so the town's ground, drawn after them, does not cover it. holes: { r, x, z, y } a round one, or { box: [x0, z0, x1, z1], y } */
let HOLE = null;
function under(g, holes) {
  g.traverse((o) => (o.renderOrder = -30));
  HOLE = HOLE || Object.assign(new THREE.MeshBasicMaterial({ colorWrite: false }), { dispose() {} });
  for (const h of holes) {
    const m = new THREE.Mesh(
      h.box ? new THREE.PlaneGeometry(h.box[2] - h.box[0], h.box[3] - h.box[1]) : new THREE.CircleGeometry(h.r, 36),
      HOLE,
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(h.box ? (h.box[0] + h.box[2]) / 2 : h.x || 0, h.y, h.box ? (h.box[1] + h.box[3]) / 2 : h.z || 0);
    m.renderOrder = -29;
    g.add(m);
  }
}
export { hallG, hallReady };
