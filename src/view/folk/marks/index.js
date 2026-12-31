/* What a people leaves on its land, drawn (rules/marks.js says what stands where): one function to each, by its id in content/marks.js, in the file of its people.
   Each is made once for a palette and a kind of land and then copied (cachedModel in scene.js). What goes round on it is told in userData.turn, and turnLand moves it. */
import * as THREE from 'three';
import { R } from '../../ctx.js';
import { Q } from '../../quality.js';
import { dice, finish, kits, styleOf } from '../../buildings.js';
import { landFor } from '../conditions.js';
import { start } from '../frame.js';
import * as afronauts from './afronauts.js';
import * as burghers from './burghers.js';
import * as curves from './curves.js';
import * as daykeepers from './daykeepers.js';
import * as domes from './domes.js';
import * as finders from './finders.js';

const BY = Object.assign({}, burghers, daykeepers, domes, afronauts, curves, finders);
const SEEN = { mark: 230, oldhouse: 420 }; // metres; a wonder as far as anything
// the lists that one building has only one of
function manyColours(C, palette, r) {
  const p = R.paletteOf(palette),
    from = (l) => Array.from({ length: 7 }, () => l[Math.floor(r() * l.length)]);
  C.walls = [C.wall, ...Array.from({ length: 6 }, () => C.another())];
  C.roofs = Array.isArray(p.roof) && typeof p.roof[0] === 'string' ? [C.roof, ...from(p.roof)] : [C.roof];
  return C;
}
// of: a people, purely; palette: theirs; biome: the land it stands in
function markStyle(S, of, palette, biome) {
  const st = styleOf(S, null, biome),
    here = R.folkOfLand(S, biome),
    f = { parts: { bones: of, skin: of, life: of }, palette, land: here.land, id: of, mixed: false };
  for (const k in here.parts) f.parts[k] = of;
  landFor(f);
  st.folk = f;
  return st;
}
function* markG(S, q, biome) {
  const st = markStyle(S, q.of, q.palette, biome),
    group = new THREE.Group(),
    turns = [],
    make = function* (fn, to) {
      const K = kits(st),
        r = dice(q.id.length * 131 + q.id.charCodeAt(1)),
        B = start(K, st, r, { cx: 0, cz: 0, w: 4, d: 4, door: 's' });
      manyColours(B.C, q.palette, r);
      B.turning = turns;
      fn(B);
      yield* finish(K, st, to);
    };
  yield* make(BY[q.id], group);
  for (const t of turns.slice()) {
    const o = new THREE.Group(),
      inner = new THREE.Group();
    yield* make(t.make, inner);
    o.position.set(...t.at);
    o.add(inner);
    inner.userData.turn = { speed: t.speed, axis: t.axis || 'z', orbit: t.orbit };
    group.add(o);
  }
  if (q.id === 'mothertree') group.traverse((o) => o.isMesh && (o.userData.unshaded = true)); // (its own leaves would throw stripes on themselves)
  if (SEEN[q.kind])
    group.traverse((o) => {
      if (o.isMesh || o.isPoints) o.userData.seen = Math.min(o.userData.seen || 1e9, Q.lite ? SEEN[q.kind] * 0.6 : SEEN[q.kind]);
    });
  return group;
}
const markKey = (q, biome) => ['mark', q.id, q.palette, biome && biome.id].join(':');

/* All that turns on a land just made: gathered once (its places come one by one), then moved each frame */
function turnLand(land, seconds) {
  if (!land) return;
  let list = land.userData.turns;
  if (!list || land.userData.turnsOf !== land.children.length) {
    list = land.userData.turns = [];
    land.userData.turnsOf = land.children.length;
    land.traverse((o) => o.userData.turn && list.push(o));
  }
  for (const o of list) {
    const { speed, axis, orbit } = o.userData.turn,
      a = seconds * speed;
    if (orbit)
      o.position.set(orbit[0] * Math.cos(a) - orbit[1] * Math.sin(a), orbit[0] * Math.sin(a) + orbit[1] * Math.cos(a), 0);
    else o.rotation[axis] = a;
  }
}

/* What of it is in one's way at (x, z) of the player's land: true if one would stand in it. T: the terrain (V.base) */
function inMark(S, x, z, half, ts) {
  const rec = R.outdoorRec(S);
  if (!rec || rec.kind !== 'region') return false;
  const all = R.marksOf(S, rec.id);
  for (const k in all) {
    const q = all[k],
      cx = ((k % R.W) + 0.5) * ts - half,
      cz = (Math.floor(k / R.W) + 0.5) * ts - half,
      dx = x - cx,
      dz = z - cz;
    if (Math.abs(dx) > 45 || Math.abs(dz) > 45) continue;
    const c = Math.cos(q.ry),
      s = Math.sin(q.ry),
      u = dx * c - dz * s,
      v = dx * s + dz * c;
    for (const [a, b, r] of q.solid) if (Math.hypot(u - a, v - b) < r + 0.35) return true;
  }
  return false;
}
export { BY as MARKS, inMark, markG, markKey, turnLand };
