/* The people of the towns, drawn where their day has them (commission 11, rules/residents.js): asleep in their beds, at
   the table, by the fire, at the forge, walking to the well with a bucket, on watch with a lamp. Each is an actor
   (actors.js) with a pose. Only so many are drawn at once, the nearest first: no more than the town ever had. */
import { twos } from './folk/meeting.js';
import * as THREE from 'three';
import { R, V } from './ctx.js';
import { creatureActor, personActor, track } from './actors.js';
import { blanketMesh, lay, seatOf } from './rest.js';
import { curledCat } from './catfoes.js';
import { FURS } from './catkit.js';
import { topOf } from './heights.js';
import { asThing, geoOf, stuffMat } from './things.js';
import { kit, kitMat, P } from './kit.js';
import { Q } from './quality.js';
import { feline } from './themeflag.js';

const CLOTH = [0x6a6a5a, 0x7a5a3a, 0x4a5a7a, 0x8a6a4a, 0x5a6a4a, 0x8a4a3a, 0x6a5a7a, 0xa08a60];
const KEEP = { elder: [0x8a2c2c, 0x5a1c1c, 'robe'], inn: [0x7a5a2e, 0, 'apron'], shop: [0x2f5f8f, 0, 'coat'] };
// what is carried, as one small model each
const HELD = {};
function held(what) {
  if (!HELD[what]) {
    const k = kit();
    if (what === 'carry') {
      k.add(P.cyl(0.13, 0.1, 0.24, 8), 0x8a6a44, { y: 0.12 });
      k.add(P.cyl(0.115, 0.115, 0.02, 8), 0x5a8aa8, { y: 0.225 });
      k.add(P.box(0.015, 0.2, 0.015), 0x4a4038, { x: 0.1, y: 0.32, rz: 0.4 });
      k.add(P.box(0.015, 0.2, 0.015), 0x4a4038, { x: -0.1, y: 0.32, rz: -0.4 });
    } else if (what === 'sweep') {
      k.add(P.cyl(0.02, 0.02, 1.5, 6), 0xb08a54, { y: 0.8 });
      k.add(P.cone(0.13, 0.4, 7), 0xd8b060, { y: 0.17 });
      k.add(P.cyl(0.05, 0.06, 0.06, 7), 0x8a3a2a, { y: 0.36 });
    } else if (what === 'feast') {
      // a flat cake with a bite out of it
      k.add(P.cyl(0.12, 0.12, 0.03, 10), 0xe0b060, {});
      k.add(P.blob(0.05), 0xc04a3a, { x: 0.03, y: 0.03 });
    } else {
      k.add(P.box(0.13, 0.03, 0.13), 0x3a3430, { y: 0 });
      k.add(P.box(0.1, 0.17, 0.1), 0xffd890, { y: 0.1 });
      k.add(P.box(0.13, 0.04, 0.13), 0x3a3430, { y: 0.2 });
    }
    HELD[what] = k.build();
    HELD[what].dispose = () => {};
    HELD[what].kept = true;
  }
  const m = new THREE.Mesh(HELD[what], kitMat());
  if (what === 'carry') m.position.set(-0.3, 0.42, 0.06);
  else if (what === 'sweep') m.position.set(0.06, 0.02, 0.5), (m.rotation.x = 0.3);
  else if (what === 'feast') m.position.set(-0.12, 1.2, 0.36);
  else m.position.set(-0.27, 0.92, 0.42);
  return m;
}
/* How the people of a town dress, for personActor (commission 14): null where they have no culture of their own to show.
   Kept from one look to the next, as the whole street asks. */
let bodies = { key: '' };
function bodyOf(town, p) {
  const key = V.S.seed + JSON.stringify(V.S.gen || 0);
  if (bodies.key !== key) bodies = { key };
  if (bodies[town] === undefined) {
    const t = R.townById(V.S, town),
      f = t && R.folkAt(V.S, t);
    bodies[town] = f && { f, one: { body: f.parts.body, palette: R.byId(R.C.folk.palettes, f.palette) }, two: f.two && { body: f.two.id, palette: R.byId(R.C.folk.palettes, f.two.palette) } }; // prettier-ignore
  }
  const b = bodies[town];
  if (!b) return null;
  // in a town of two peoples: the rulers' own, or those whose house it is
  const his = p && b.two && (b.f.how === 'conquest' ? R.holdsWithTwo(b.f, p) : twos(b.f, p.home, p.keeper));
  return his ? b.two : b.one;
}
// ...and of someone met on the road
function bodyOnRoad(name) {
  const f = R.folkOfStranger(V.S, name);
  return f ? { body: f.id, palette: R.byId(R.C.folk.palettes, f.palette) } : null;
}
function figure(p, w, climate) {
  const kp = KEEP[p.keeper],
    sv = p.keeper && !kp && R.byId(R.C.townLife.services, p.keeper),
    cloth = kp ? kp[0] : sv ? sv.color : CLOTH[p.seed % CLOTH.length],
    what = p.keeper || (p.age === 'grown' ? undefined : p.age),
    m = personActor(
      cloth,
      kp ? kp[1] : sv ? sv.hat : 0,
      p.seed % 99991,
      kp ? kp[2] : null,
      what,
      w.pose === 'lie' ? 'bed' : climate,
      bodyOf(p.town, p),
    );
  if (p.age === 'child') m.scale.multiplyScalar(0.6 + (p.seed % 5) * 0.035);
  return m;
}
// where on the seat's own model somebody sits
function onSeat(w, ts) {
  const a = (w.x + w.px - w.on.x - w.on.px) * ts,
    b = (w.y + w.pz - w.on.y - w.on.pz) * ts,
    s = Math.sin(w.on.ry),
    c = Math.cos(w.on.ry);
  return [a * c - b * s, a * s + b * c];
}
/* Draw everyone in an area. at(k, dx, dz): a tile and an offset in metres to a point; blob(r): a shadow; cap: how many
   at most. Returns how many were drawn. */
let drawnAt = -1e9,
  jumped = false;
function drawPeople(group, area, ts, at, blob, climate, cap, eye) {
  const list = [],
    now = V.S.time;
  // when minutes went by since the last look they are where they are: nobody runs across the town (the streets and the
  // rooms of one look are drawn one after another, at the same time)
  if (now !== drawnAt) jumped = Math.abs(now - drawnAt) > 4;
  drawnAt = now;
  for (const e of R.peopleIn(V.S, area)) {
    const { p, w } = e,
      [x, y, z] = at(w.y * R.W + w.x, w.px * ts, w.pz * ts);
    list.push({ p, w, x, y, z, d: Math.hypot(x - eye.x, z - eye.z) });
  }
  list.sort((a, b) => a.d - b.d);
  for (const { p, w, x, y, z } of list.slice(0, cap)) {
    const g = new THREE.Group(),
      m = figure(p, w, climate),
      key = 'p:' + p.town + ':' + p.id,
      still = ['lie', 'sit', 'eat', 'work', 'warm', 'groove', 'feast', 'breathe', 'tile', 'rummage'].includes(w.pose);
    g.add(m);
    if (w.pose !== 'lie' && w.pose !== 'sit' && w.pose !== 'eat') g.add(blob(0.5));
    if (['carry', 'lamp', 'sweep', 'feast'].includes(w.pose)) m.add(held(w.pose));
    g.position.set(x, y, z);
    g.rotation.y = w.ry;
    group.add(g);
    // measured from the bed or the seat itself, and from who is on it (rest.js)
    let laid = null,
      over = null,
      high = w.h;
    if (w.pose === 'lie') {
      const bed = w.on ? geoOf(V.S, area, w.on) : geoOf(V.S, area, { k: 'bed', g: 0, x: p.seed % 7, y: p.seed % 5 }),
        side = w.on
          ? ((w.x + w.px - w.on.x - w.on.px) * Math.cos(w.ry) - (w.y + w.pz - w.on.y - w.on.pz) * Math.sin(w.ry)) * ts
          : 0;
      laid = lay(m, bed, side);
      over = blanketMesh(laid);
      over.visible = false; // until they are in it (actors.js)
      const there = new THREE.Group(); // it stays where the bed is while they walk to it
      there.position.set(x - Math.cos(w.ry) * side, y, z + Math.sin(w.ry) * side);
      there.rotation.y = w.ry;
      if (!w.on) {
        // no bed for them: a pallet of straw on the floor
        const straw = new THREE.Mesh(asThing(bed), stuffMat());
        straw.userData.bed = 1;
        there.add(straw);
      }
      there.add(over);
      // Super Feline Mode: their cat sleeps on their feet, as cats do
      if (feline() && p.age !== 'child' && p.seed % 3 && !Q.lite) {
        const cat = new THREE.Mesh(asThing(curledCat(FURS[p.seed % FURS.length])), stuffMat());
        cat.position.set(side, topOf(laid.over).at(side, 0.62) - 0.02, 0.62);
        cat.rotation.y = p.seed % 6;
        over.add(cat);
      }
      group.add(there);
    } else if (w.on) high = seatOf(geoOf(V.S, area, w.on), ...onSeat(w, ts));
    track(g, m, {
      key,
      near: jumped ? 0.01 : ts > 2 ? 45 : 14,
      hurry: 1.2, // the traveller covers the ground quickly: whoever walks by must keep up with the clock
      speed: (p.age === 'child' && w.doing === 'play') || (w.walking && ts > 2) ? 2.4 : 1.5,
      roam: w.walking || still ? 0 : w.pose === 'play' ? ts * 0.42 : ts > 2 ? ts * 0.14 : 0,
      rise: false,
      pose: w.pose,
      high,
      laid,
      over,
    });
    // Super Feline Mode: most of them have a cat, which goes where they go
    if (feline() && !w.walking && w.pose !== 'lie' && p.age !== 'child' && p.seed % 3 && !Q.lite) {
      const cg = new THREE.Group();
      cg.add(creatureActor('housecat', 0xffffff, [0x2a2a30, 0xd88a3a, 0xe8e0d4, 0x8a8a90][p.seed % 4]));
      cg.position.set(x + Math.min(1.1, ts * 0.45), y, z + 0.4);
      group.add(cg);
      track(cg, cg.children[0], { key: 'cat:' + key, speed: 2, roam: ts > 2 ? 1.4 : 0.2, rise: false });
    }
  }
  return Math.min(cap, list.length);
}
export { bodyOf, bodyOnRoad, figure, drawPeople };
