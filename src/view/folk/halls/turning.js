/* What goes round in a great building (commission 17): the works of a clock, a pendulum, a map of the stars. within() and shaft() say what in G.turning:

     { at: [x, y, z], ry, speed (radians a second about its own z) or swing: [how far, how many seconds there and back], or axis: 'y', hours: [[from, to]...] when it is there at all, make(B) }

   or { flock } for things with wings (flutter.js). make puts it together round its own middle. room.js makes a group of each, and turnAll moves the ones of the building one is in. */
import * as THREE from 'three';
import { store } from '../../stores.js';
import { flutter } from './flutter.js';

const LIVE = store('turning', 6); // by building
function* turningOf(list, key, build) {
  const g = new THREE.Group(),
    all = [];
  for (const t of list) {
    if (t.flock) {
      const m = flutter(t.flock);
      g.add(m);
      all.push(Object.assign({ inner: m }, t));
      continue;
    }
    const o = new THREE.Group(),
      inner = new THREE.Group();
    yield* build(t.make, inner);
    o.position.set(...t.at);
    o.rotation.y = t.ry || 0;
    o.add(inner);
    g.add(o);
    all.push(Object.assign({ inner }, t));
  }
  LIVE.set(key, all);
  return g;
}
function turnAll(base, seconds, hour) {
  for (const [key, all] of LIVE)
    if (key.startsWith(base + '|'))
      for (const t of all) {
        if (t.hours) t.inner.visible = t.hours.some(([p, q]) => hour >= p && hour < q);
        if (!t.inner.visible) continue;
        if (t.flock) {
          t.inner.userData.tick(seconds);
          continue;
        }
        const a = t.swing ? t.swing[0] * Math.sin((seconds / t.swing[1]) * Math.PI * 2) : seconds * t.speed;
        t.inner.rotation[t.axis || 'z'] = a;
      }
}
export { turnAll, turningOf };
