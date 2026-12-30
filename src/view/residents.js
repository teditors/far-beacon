/* The people of the towns, drawn where their day has them (commission 11, rules/residents.js): asleep in their beds, at
   the table, by the fire, at the forge, walking to the well with a bucket, on watch with a lamp. Each is an actor
   (actors.js) with a pose. Only so many are drawn at once, the nearest first: no more than the town ever had. */
import { steams } from './motes.js';
import { twos } from './folk/meeting.js';
import * as THREE from 'three';
import { R, V } from './ctx.js';
import { creatureActor, personActor, track } from './actors.js';
import { blanketMesh, lay, seatOf } from './rest.js';
import { curledCat } from './catfoes.js';
import { FURS } from './catkit.js';
import { topOf } from './heights.js';
import { supperOn } from './folk/customs.js';
import { asThing, geoOf, stuffMat } from './things.js';
import { kit, kitMat, P } from './kit.js';
import { Q } from './quality.js';
import { feline } from './themeflag.js';
import { living } from './people.js';

const CLOTH = [0x6a6a5a, 0x7a5a3a, 0x4a5a7a, 0x8a6a4a, 0x5a6a4a, 0x8a4a3a, 0x6a5a7a, 0xa08a60];
const KEEP = { elder: [0x8a2c2c, 0x5a1c1c, 'robe'], inn: [0x7a5a2e, 0, 'apron'], shop: [0x2f5f8f, 0, 'coat'] };
// what is carried, as one small model each
const HELD = {};
// each modelled round the hand that holds it; [how it hangs: upright, and leaning so]
const HOLDS = {
  carry: [1, 0, 0],
  lamp: [1, 0, 0],
  sweep: [1, 0.35, 0.12],
  dig: [1, 0.28, 0],
  feast: [0],
  hammer: [0],
};
function held(what) {
  if (!HELD[what]) {
    const k = kit(),
      wood = { skin: undefined };
    if (what === 'carry') {
      k.add(P.cyl(0.13, 0.1, 0.24, 10), 0x8a6a44, { y: -0.34 });
      for (const y of [-0.27, -0.41])
        k.add(P.cyl(0.128 + (y + 0.27) * 0.12, 0.128 + (y + 0.27) * 0.12, 0.022, 10), 0x4a4440, { y });
      k.add(P.cyl(0.115, 0.115, 0.02, 10), 0x5a8aa8, { y: -0.235 });
      for (const s of [-1, 1]) k.add(P.box(0.012, 0.25, 0.012), 0x4a4038, { x: s * 0.063, y: -0.115, rz: s * 0.52 });
      k.add(P.cyl(0.013, 0.013, 0.09, 6), 0x9a7a4a, { rx: Math.PI / 2 });
    } else if (what === 'sweep') {
      k.add(P.cyl(0.016, 0.018, 1.35, 6), 0xb08a54, { y: -0.2 }, wood);
      for (let i = 0; i < 9; i++)
        k.add(P.cone(0.035, 0.36, 5), i % 2 ? 0xd8b060 : 0xc09848, { x: Math.sin(i * 2.4) * 0.05, y: -0.93, z: Math.cos(i * 2.4) * 0.05, rx: -Math.cos(i * 2.4) * 0.16, rz: Math.sin(i * 2.4) * 0.16 }); // prettier-ignore
      k.add(P.cyl(0.045, 0.06, 0.07, 8), 0x8a3a2a, { y: -0.79 });
    } else if (what === 'dig') {
      k.add(P.cyl(0.017, 0.017, 1.1, 6), 0xb08a54, { y: -0.18 }, wood);
      k.add(P.box(0.15, 0.022, 0.03), 0x9a7a4a, { y: 0.37 });
      k.add(P.box(0.18, 0.26, 0.016), 0x8a9098, { y: -0.82 }, { gloss: 0.5 });
      k.add(P.cone(0.09, 0.08, 4), 0x8a9098, { y: -0.98, rx: Math.PI, sz: 0.1 }, { gloss: 0.5 });
    } else if (what === 'hammer') {
      k.add(P.cyl(0.013, 0.015, 0.34, 6), 0x9a7044, { z: 0.1, rx: Math.PI / 2 }, wood);
      k.add(P.box(0.055, 0.13, 0.055), 0x6a7078, { z: 0.265 }, { gloss: 0.6 });
      k.add(P.box(0.062, 0.02, 0.062), 0x80888f, { y: -0.06, z: 0.265 }, { gloss: 0.8 });
    } else if (what === 'feast') {
      // a flat cake with a bite out of it
      k.add(P.cyl(0.1, 0.1, 0.028, 10), 0xe0b060, { z: 0.06 });
      k.add(P.blob(0.045), 0xc04a3a, { x: 0.02, y: 0.03, z: 0.07 });
    } else {
      // a lamp by its ring
      k.add(P.box(0.13, 0.03, 0.13), 0x3a3430, { y: -0.31 });
      k.add(P.box(0.1, 0.17, 0.1), 0xffd890, { y: -0.21 });
      k.add(P.box(0.13, 0.04, 0.13), 0x3a3430, { y: -0.11 });
      k.add(P.box(0.012, 0.1, 0.012), 0x3a3430, { y: -0.05 });
    }
    HELD[what] = k.build();
    HELD[what].dispose = () => {};
    HELD[what].kept = true;
  }
  const m = new THREE.Mesh(HELD[what], kitMat()),
    [up, rx, rz] = HOLDS[what];
  m.rotation.set(rx || 0, 0, rz || 0);
  m.userData.up = up;
  if (!living()) {
    // (life switched off: held out stiffly, as before)
    m.position.set(
      -0.27,
      { carry: 0.84, sweep: 1.02, feast: 1.2 }[what] || 1.13,
      { carry: 0.06, sweep: 0.3, feast: 0.36 }[what] || 0.42,
    );
  }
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
    bodies[town] = f && { f, one: { body: f.parts.body, palette: R.paletteOf(f.palette) }, two: f.two && { body: f.two.id, palette: R.paletteOf(f.two.palette) } }; // prettier-ignore
  }
  const b = bodies[town];
  if (!b) return null;
  // in a town of two peoples: the rulers' own, or those whose house it is
  const his = p && b.two && (b.f.how === 'conquest' ? R.holdsWithTwo(b.f, p) : twos(b.f, p.home, p.keeper));
  return his ? b.two : b.one;
}
// the one colour of hair of a town where everyone is brother and sister (hidden.js): what the clue says must be so
function kinHair(town) {
  const at = 'hair:' + town;
  bodyOf(town); // (so that what is kept is this world's)
  if (bodies[at] === undefined) {
    const t = R.townById(V.S, town),
      h = t && R.hidesOf(V.S, t);
    bodies[at] = h && h.c.id === 'kin' ? [0xa04e26, 0xb8863e][V.S.seed % 2] : 0;
  }
  return bodies[at];
}
// ...and of someone met on the road
function bodyOnRoad(name) {
  const f = R.folkOfStranger(V.S, name);
  return f ? { body: f.id, palette: R.paletteOf(f.palette) } : null;
}
const RESTS = ['eat', 'sit', 'groove', 'feast', 'breathe', 'warm'];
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
      w.pose === 'lie' ? 'bed' : living() && RESTS.includes(w.pose) ? 'rest' : climate,
      bodyOf(p.town, p),
      kinHair(p.town),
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
      key = 'p:' + p.town + ':' + p.id + (y > 4 ? ':up' : ''), // (up on a roof they have come out of a door there, not up the wall)
      // the same work as the hands of that trade do it (life.js)
      trade = p.keeper || (p.job && p.job.id),
      pose = !living()
        ? w.pose
        : w.pose === 'sweep'
          ? 'brush'
          : w.pose === 'work'
            ? { smith: 'hammer', mason: 'hammer', washer: 'wash', gravedigger: 'dig' }[trade] || 'make'
            : w.pose,
      thing = ['carry', 'lamp', 'sweep', 'feast'].includes(w.pose)
        ? w.pose
        : ['hammer', 'dig'].includes(pose) && trade !== 'smith'
          ? pose
          : null,
      hand = thing && held(thing),
      still = ['lie', 'sit', 'eat', 'work', 'warm', 'groove', 'feast', 'breathe', 'tile', 'rummage'].includes(w.pose);
    g.add(m);
    if (w.pose !== 'lie' && w.pose !== 'sit' && w.pose !== 'eat') g.add(blob(0.5));
    if (hand) m.add(hand);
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
      pose,
      craft: trade,
      held: living() && hand,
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
  if (living()) suppers(group, area, ts, at, list);
  return Math.min(cap, list.length);
}
// (commission 16) their dish of the day in the middle of every table that somebody eats at
function suppers(group, area, ts, at, list) {
  const eat = list.filter(({ w }) => w.pose === 'eat' && w.on);
  if (!eat.length) return;
  const tables = R.thingsLeft(V.S, area).filter((t) => t.k === 'table' || t.k === 'longtable'),
    set = new Set();
  for (const { p, w } of eat) {
    const by = tables
      .map((t) => ({ t, d: Math.hypot(t.x + t.px - w.on.x - w.on.px, t.y + t.pz - w.on.y - w.on.pz) }))
      .sort((a, b) => a.d - b.d)[0];
    if (!by || by.d > 2.2 || set.has(by.t)) continue;
    set.add(by.t);
    const m = supperOn(R.townById(V.S, p.town), p.home);
    if (!m) return;
    // where there is most room between the jugs and the plates that stand there already; a smaller helping if that is not much
    const T = by.t,
      top = topOf(geoOf(V.S, area, T)),
      high = top.at(0, 0),
      s = Math.sin(T.ry),
      c = Math.cos(T.ry),
      on = R.thingsLeft(V.S, area)
        .filter((q) => q !== T && q.h > 0.4)
        .map((q) => [(q.x + q.px - T.x - T.px) * ts, (q.y + q.pz - T.y - T.pz) * ts])
        .map(([a, b]) => [a * c - b * s, a * s + b * c]);
    let best = { v: -1, a: 0, b: 0 };
    for (let a = -1.2; a <= 1.21; a += 0.1)
      for (let b = -0.4; b <= 0.41; b += 0.1) {
        if ([-0.17, 0.17].some((e) => Math.abs(top.at(a + e, b) - high) > 0.04 || Math.abs(top.at(a, b + e) - high) > 0.04))
          continue;
        const v = Math.min(0.5, ...on.map(([p, q]) => Math.hypot(p - a, q - b) - 0.1)) - Math.hypot(a, b) * 0.05;
        if (v > best.v) best = { v, a, b };
      }
    if (best.v < 0.1) continue;
    const { a, b } = best,
      [x, y, z] = at(T.y * R.W + T.x, T.px * ts + a * c + b * s, T.pz * ts - a * s + b * c);
    m.position.set(x, y + high, z);
    m.rotation.y = T.ry;
    m.scale.setScalar(Math.max(0.55, Math.min(1, best.v / 0.27)));
    group.add(steams(m, 0.12));
  }
}
export { held, bodyOf, bodyOnRoad, figure, drawPeople };
