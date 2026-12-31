/* How a people builds (commission 14). A building is the BONES of one culture under the SKIN of a culture, which for most
   is the same one, coloured by a PALETTE, in the materials of its LAND. The four never look inside one another:

     bones (burghers.js, afronauts.js...: `bones`)   which shapes stand where: house(B) and great(B). They only ask for
           parts by what they are: a storey, a roof, a dome, a stair, a step's cap, a leg
     skin  (the same files: `skin`)   what each such part is made of and dressed with: face, door, roofing, cap, dome...
     colour.js   the palettes and the materials of the lands      fixes.js   what the land asks of any building

   A mixed people is simply bones from one file and skin from another: so a new shape must be asked for from the skin, and a
   new skin must answer everything asked for below (SKIN lists it; a test checks).

   B, the building being made: K the town's kits (buildings.js), st its style, r its dice, b its block (cx, cz, w, d, door,
   doorOff, open, kind), C its colours (colour.js), L its land's materials, skin. In B's own frame z runs out of its front,
   x to the right as you come out of the door; B.w across the front, B.d deep. Up to H0 stand the walls the rules know, with
   the door where they put it; above that the bones may do as they please. */
import { P, warped } from '../kit.js';
import { face, turn } from '../houseparts.js';
import { Q } from '../quality.js';
import { coloursOf, stuffOf } from './colour.js';
import { fixes } from './fixes.js';
import { oddHas } from './oddlook.js';
import { befallen } from './conditions.js';
import { buildMet } from './meeting.js';
import * as burghers from './burghers.js';
import * as afronauts from './afronauts.js';
import * as daykeepers from './daykeepers.js';
import * as curves from './curves.js';
import * as domes from './domes.js';
import * as finders from './finders.js';

import { hallFor } from './halls/index.js';
import { measures } from './halls/kit.js';

const FOLK = { burghers, afronauts, daykeepers, domes, curves, finders };
const H0 = 3.3; // the height of the ground storey: over the rooms' ceilings (rooms.js)
// what every skin must answer, and the bones may ask for
const SKIN = [
  'wall',
  'face',
  'door',
  'roofing',
  'cap',
  'dome',
  'disc',
  'leg',
  'finial',
  'edge',
  'sign',
  'window',
  'fin',
  'lamp',
  'newel',
  'motif', // their sign, flat, for sails and streamers (lands.js)
];
const RY = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };

/* The four parts of a town's people as they may be drawn here: a culture without its shapes yet gives way. */
const drawn = (parts) => FOLK[parts.bones] && FOLK[parts.skin] && parts;

function start(K, st, r, b) {
  const front = b.ry !== undefined ? b.ry : RY[b.door] || 0,
    side = b.door === 'e' || b.door === 'w',
    w = side ? b.d : b.w,
    d = side ? b.w : b.d,
    // along the front, from its middle, as turn() measures it
    doorX = (b.doorOff || 0) * { s: 1, n: -1, e: -1, w: 1 }[b.door || 's'],
    at = (x, z) => {
      const [ox, oz] = turn(x, z, front);
      return [b.cx + ox, b.cz + oz];
    };
  const B = {
    K,
    st,
    r,
    b,
    w,
    d,
    doorX,
    H0,
    front,
    lite: Q.lite || Q.plainFolk, // the shapes and bands, without the small things on them
    kind: b.kind,
    C: coloursOf(st, r, b),
    L: stuffOf(st.folk),
    skin: FOLK[st.folk.parts.skin].skin,
    at,
    // one piece, in the building's own frame: B.put(kit, geometry, colour, x, y, z, { ry, rx, rz, sx... }, opts)
    put: face(b.cx, b.cz, front),
    // a place on a wall that looks along ry (0 is the front), its middle at (x, z)
    face(x, z, ry) {
      const [ox, oz] = at(x, z);
      return face(ox, oz, front + ry);
    },
    light(x, y, z) {
      const [ox, oz] = at(x, z);
      K.lamps.push(ox, y, oz);
    },
    smoke(x, y, z) {
      const [ox, oz] = at(x, z);
      K.smoke.push(ox, y, oz);
    },
  };
  /* A storey, or any block of building: x, z its middle, y its foot, w, h, d. The skin makes its walls and dresses its
     faces; o: { x, z, y, w, h, d, ground: the storey with the door, bare: no windows, only: which sides are dressed
     ('f', 'b', 'l', 'r') } */
  B.mass = (o) => {
    const m = Object.assign({ x: 0, z: 0 }, o),
      wall = B.skin.wall(B, m);
    if (m.ground && b.open) shell(B, m, wall);
    else B.put(wall.k, P.box(m.w, m.h, m.d), wall.c, m.x, m.y + m.h / 2, m.z, null, wall.o);
    for (const [id, x, z, len, ry] of [
      ['f', 0, m.d / 2, m.w, 0],
      ['b', 0, -m.d / 2, m.w, Math.PI],
      ['r', m.w / 2, 0, m.d, Math.PI / 2],
      ['l', -m.w / 2, 0, m.d, -Math.PI / 2],
    ]) {
      if (m.only && !m.only.includes(id)) continue;
      const f = { id, len, ry, put: B.face(m.x + x, m.z + z, ry), door: m.ground && id === 'f' ? doorX : null };
      B.skin.face(B, f, m);
      if (f.door !== null) B.skin.door(B, f.put, doorX, m);
    }
    if (B.C.glow) alight(B, m);
    return m;
  };
  return B;
}
// A palette with light in its edges (neon): a line up each corner and along the top, dark by day.
function alight(B, m) {
  const c = B.C.glow,
    t = 0.09,
    o = { edge: 0, ink: 0 };
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      B.put(B.K.neon, P.box(t, m.h, t), c, m.x + sx * (m.w / 2 + 0.1), m.y + m.h / 2, m.z + sz * (m.d / 2 + 0.1), null, o);
  for (const s of [-1, 1]) {
    B.put(B.K.neon, P.box(m.w + 0.3, t, t), c, m.x, m.y + m.h, m.z + s * (m.d / 2 + 0.13), null, o);
    B.put(B.K.neon, P.box(t, t, m.d + 0.3), c, m.x + s * (m.w / 2 + 0.13), m.y + m.h, m.z, null, o);
  }
}
/* Four thin walls with a doorway, for a building one can walk into: its room is drawn by rooms.js, just inside them. */
function shell(B, m, wall) {
  const t = 0.18,
    gw = 1.2,
    gh = 2.4;
  for (const [id, x, z, len, ry] of [
    ['f', 0, m.d / 2 - t / 2, m.w, 0],
    ['b', 0, -m.d / 2 + t / 2, m.w, 0],
    ['r', m.w / 2 - t / 2, 0, m.d - 2 * t, Math.PI / 2],
    ['l', -m.w / 2 + t / 2, 0, m.d - 2 * t, Math.PI / 2],
  ]) {
    const put = B.face(m.x + x, m.z + z, ry),
      seg = (p, q, y0, y1) =>
        q - p > 0.01 &&
        put(
          wall.k,
          P.box(q - p, y1 - y0, t),
          wall.c,
          (p + q) / 2,
          (y0 + y1) / 2,
          0,
          null,
          Object.assign({}, wall.o, { edge: 0 }),
        ),
      o = B.doorX;
    if (id !== 'f') seg(-len / 2, len / 2, 0, m.h);
    else {
      seg(-len / 2, o - gw / 2, 0, m.h);
      seg(o + gw / 2, len / 2, 0, m.h);
      seg(o - gw / 2, o + gw / 2, gh, m.h);
    }
  }
}

/* One building of a town whose people have a culture. Leaves b.doorAt, as buildings.js does. */
function folkBuilding(K, st, r, b) {
  // (in a town of two peoples: whose it is, and what the others have done to it)
  if (st.folk.how && st.folk.how !== 'marriage') return buildMet(K, st, r, b, (s, more) => made(K, s, r, b, more), start).top;
  return made(K, st, r, b).top;
}
function made(K, st, r, b, more) {
  const B = start(K, st, r, b);
  if (more) more(B);
  const bones = FOLK[st.folk.parts.bones].bones,
    build = () =>
      b.great
        ? hallFor(b.great).outside(B, Object.assign(measures(b.floors), { turning: (b.turning = []) }))
        : b.kind === 'elder'
          ? bones.great(B)
          : bones.house(B);
  let top;
  if (oddHas(st.folk, 'sinking') && b.kind !== 'elder') {
    // sinking: everything over the ground storey leans, each house its own way
    const a = r() * Math.PI * 2,
      k = (0.045 + r() * 0.04) * (oddHas(st.folk, 'sinking').by || 1),
      dx = Math.sin(a) * k,
      dz = Math.cos(a) * k;
    top = warped((p) => {
      for (let i = 0; i < p.length; i += 3) {
        const up = p[i + 1] - H0;
        if (up > 0) (p[i] += up * dx), (p[i + 2] += up * dz);
      }
    }, build);
  } else top = befallen(B, build); // (what has happened to them: conditions.js)
  const [x, z] = B.at(B.doorX, B.d / 2);
  b.doorAt = { x, z, ry: B.front };
  fixes(B, top);
  if (b.kind || (b.sign && b.sign !== 'house')) B.skin.sign(B, b.kind === 'elder' ? 'hall' : b.kind || b.sign);
  return { B, top };
}

// A street lamp of theirs at (x, z) of the town.
function folkLamp(K, st, r, x, z) {
  const B = start(K, st, r, { cx: 0, cz: 0, w: 1, d: 1 });
  B.skin.lamp(B, x, z);
}
export { FOLK, H0, SKIN, drawn, folkBuilding, folkLamp, start };
