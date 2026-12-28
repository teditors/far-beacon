/* The one who walks with you (commission 13, rules/company.js). The rules only say that they are with you: where they walk
   is worked out here, each frame, and changes nothing. Out of doors they go a little ahead and to one side, where you can
   see them; where there is a wall there, they fall in behind, along the way you came yourself, so they never have to find
   a way of their own. When you stop they stop, and look about, or at you. Too far behind, they are simply there again. */
import * as THREE from 'three';
import { P, R, TOWN_TS, V } from './ctx.js';
import { SHIFTS, track } from './actors.js';
import { blob } from './fx.js';
import { figure } from './residents.js';
import { homesAt, inWall } from './homestead.js';

const ME = { a: null, trail: [], hx: 0, hz: -1, side: 1, x: 0, z: 0, still: 0, v: 0, px: 0, pz: 0 };
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Is there something in the way there? (a town's walls, as seen from in it or from outside; your own house)
function shut(x, z) {
  const S = V.S,
    kind = R.areaRec(S).kind,
    map = kind === 'town' ? S : V.townAt && V.townId && S.areas[V.townId] ? R.mapOf(S, V.townId) : null;
  if (map) {
    const h = (R.W * TOWN_TS) / 2,
      ox = kind === 'town' ? 0 : V.townAt.x,
      oz = kind === 'town' ? 0 : V.townAt.z,
      wall = (px, pz) => {
        const tx = Math.floor((px - ox + h) / TOWN_TS),
          tz = Math.floor((pz - oz + h) / TOWN_TS);
        return tx >= 0 && tz >= 0 && tx < R.W && tz < R.H && map.terrain[tz * R.W + tx] === R.WALL;
      };
    for (const [a, b] of [
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
    ])
      if (wall(x + a, z + b)) return true;
  }
  if (kind === 'region' && inWall(homesAt(S), x, z)) return true;
  const land = V.terrain;
  return (
    kind === 'region' &&
    !!land.waterAt &&
    land.waterAt(x, z) > land.height(x, z) + 0.7 &&
    !(land.deck && land.deck(x, z) > land.waterAt(x, z))
  );
}
const clear = (x0, z0, x1, z1) => {
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.7);
  for (let i = 1; i <= n; i++) if (shut(x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n)) return false;
  return true;
};
// Drawn with everything else that can change (scene.js buildDynamic).
function drawMate(group, ground) {
  ME.a = null;
  const c = R.mateHere(V.S);
  if (!c || R.areaRec(V.S).kind === 'house') return;
  const g = new THREE.Group(),
    m = figure({ seed: c.seed, age: 'grown', keeper: null }, {}, c.climate);
  g.add(m, blob(0.5));
  const key = 'p:mate:' + c.id;
  if (ME.key !== key || Math.hypot(ME.x - P.x, ME.z - P.z) > 40) place(key);
  g.position.set(ME.x, ground(ME.x, ME.z), ME.z);
  group.add(g);
  ME.a = track(g, m, { key, near: 40, speed: 2.4, ground, rise: false });
  ME.a.to.set(ME.x, g.position.y, ME.z);
}
function place(key) {
  ME.key = key;
  ME.trail = [{ x: P.x, z: P.z }];
  ME.hx = -Math.sin(P.yaw);
  ME.hz = -Math.cos(P.yaw);
  ME.x = P.x - ME.hz * 1.6 + ME.hx * 1.5;
  ME.z = P.z + ME.hx * 1.6 + ME.hz * 1.5;
  if (shut(ME.x, ME.z)) (ME.x = P.x), (ME.z = P.z);
}
SHIFTS.push((dx, dz) => {
  ME.x += dx;
  ME.z += dz;
  ME.px += dx;
  ME.pz += dz;
  for (const q of ME.trail) (q.x += dx), (q.z += dz);
  if (ME.a) (ME.a.to.x += dx), (ME.a.to.z += dz);
});
// Each frame, before the actors move.
function mateFrame(dt) {
  const a = ME.a;
  if (!a || !V.S) return;
  const last = ME.trail[ME.trail.length - 1],
    gone = Math.hypot(P.x - last.x, P.z - last.z),
    g = a.g.position;
  ME.x = g.x;
  ME.z = g.z;
  // how fast you go, so that they keep up instead of trailing after
  const went = Math.hypot(P.x - ME.px, P.z - ME.pz);
  ME.px = P.x;
  ME.pz = P.z;
  if (dt > 0 && went < 5) ME.v += (went / dt - ME.v) * Math.min(1, dt * 5);
  if (gone > 0.5) {
    if (gone < 12) {
      const k = Math.min(1, gone * 0.35);
      ME.hx += ((P.x - last.x) / gone - ME.hx) * k;
      ME.hz += ((P.z - last.z) / gone - ME.hz) * k;
    }
    ME.trail.push({ x: P.x, z: P.z });
    if (ME.trail.length > 60) ME.trail.shift();
    ME.still = 0;
  } else ME.still += dt;
  const far = Math.hypot(P.x - g.x, P.z - g.z);
  if (far > 45) {
    // left behind by more than a walk (a jump, a fall): there again, beside you
    place(ME.key);
    g.set(ME.x, a.ground ? a.ground(ME.x, ME.z) : g.y, ME.z);
    a.to.copy(g);
    return;
  }
  const l = Math.hypot(ME.hx, ME.hz) || 1,
    hx = ME.hx / l,
    hz = ME.hz / l;
  if (ME.still < 0.45) {
    // on the way: ahead and to the side, whichever side is open, else in your steps behind
    let to = null;
    for (const s of [ME.side, -ME.side]) {
      const x = P.x + hx * 5.6 - hz * 1.25 * s,
        z = P.z + hz * 5.6 + hx * 1.25 * s;
      if (!shut(x, z) && clear(P.x, P.z, x, z) && clear(g.x, g.z, x, z)) {
        to = { x, z };
        ME.side = s;
        break;
      }
    }
    if (!to) {
      // the step nearest to them that they can get to, going toward you
      let i = ME.trail.length - 1,
        back = 0;
      while (i > 0 && back < 2.2) (back += Math.hypot(ME.trail[i].x - ME.trail[i - 1].x, ME.trail[i].z - ME.trail[i - 1].z)), i--;
      let n = 0;
      for (let k = i; k >= 0; k--)
        if (clear(g.x, g.z, ME.trail[k].x, ME.trail[k].z)) {
          n = k;
          break;
        }
      to = ME.trail[Math.min(n, i)];
    }
    a.to.x = to.x;
    a.to.z = to.z;
    const d = Math.hypot(to.x - g.x, to.z - g.z);
    a.speed = Math.max(1.6, ME.v * 0.95 + d * 1.6);
    a.face = Math.atan2(hx, hz);
  } else {
    // you have stopped: they come to a stand, not on top of you, and turn to you if you look at them
    if (far < 1.3) {
      const x = g.x - hz * ME.side * 0.8,
        z = g.z + hx * ME.side * 0.8;
      if (!shut(x, z)) (a.to.x = x), (a.to.z = z), (a.speed = 1.5);
    } else if (far > 8.5) {
      const i = ME.trail.length - 1,
        x = P.x + hx * 3.4 - hz * 1.4 * ME.side,
        z = P.z + hz * 3.4 + hx * 1.4 * ME.side,
        to = !shut(x, z) && clear(g.x, g.z, x, z) ? { x, z } : ME.trail[Math.max(0, i - 4)];
      a.to.x = to.x;
      a.to.z = to.z;
      a.speed = 3.2;
    } else if (ME.still < 0.6) {
      a.to.x = g.x;
      a.to.z = g.z;
    }
    const at = Math.atan2(g.x - P.x, g.z - P.z),
      seen = Math.abs(wrapA(at - Math.atan2(-Math.sin(P.yaw), -Math.cos(P.yaw)))) < 0.5;
    if (ME.still > 1.2) a.face = seen ? Math.atan2(P.x - g.x, P.z - g.z) : Math.atan2(hx, hz) + Math.sin(ME.still * 0.21) * 0.9;
  }
}

export { drawMate, mateFrame, ME as MATE };
