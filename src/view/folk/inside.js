/* The insides of a people's houses (commission 14): walls, floor, ceiling, windows, door frames and the colours of the cloth,
   for rooms.js, which gives the shape of a room as the rules have it. Like a building's outside it follows the SKIN, the
   palette and the land. What stands in the room is of their own making too (furniture.js here, by ownOf), in their colours (dyeOf).

     insideOf(S, id, L)   null where nobody of a culture lives, or { wall, wcol, floor, fcol, ceil, ccol, beam, frame, trim, curtain
                          (a colour or null), wallOn(put, len, low), windowOn(put, q) , over(put), below(add) }
       wallOn   dresses a stretch of wall len long: put(kit, geometry, colour, x, y, z, turn, opts), its middle at x 0, z into
                the room; low: it reaches the floor (not a piece over a doorway)
       windowOn the frame of a window q.w by q.h with its middle at height q.y, on kits; the pane too if it is not a rectangle
       over     over a doorway, seen from the room: their sign, their cloth
       below    things flat on the floor of the room, from its middle

   A new people adds an entry to INSIDE, by the name of its skin. */
import { second, twos } from './meeting.js';
import * as THREE from 'three';
import { R } from '../ctx.js';
import { P, raw } from '../kit.js';
import { LOOK_SWITCHES, Q, lookOn } from '../quality.js';
import { grid } from '../shape.js';
import { FOLK } from './frame.js';
import { coloursOf, mix, stuffOf, tone } from './colour.js';
import { hoop, plate, starPts } from './cut.js';
import { ROOMS as MORE } from './inside-more.js';

LOOK_SWITCHES.push(['furnish', 'Furniture of each people’s own making']);
const flat = { edge: 0, ink: 0 };
const CEIL = 2.9;
const FLOOR = 0.0912; // (the top of the bare floor is at 0.09)
const lying = (w, d) => raw(new THREE.PlaneGeometry(w, d)).rotateX(-Math.PI / 2);
// short boards laid slantwise in rows, each row the other way
function herring(k, w, d, cx, cz, cols) {
  const l = 0.62,
    row = l * Math.SQRT1_2 + 0.075;
  let i = 0;
  for (let r = 0; (r + 1) * row < w - 0.05; r++)
    for (let z = 0.3; z < d - 0.3; z += 0.212) {
      i++;
      k.add(lying(0.142, l), cols[(i * 7 + r * 3 + (i >> 2)) % cols.length], { x: cx - w / 2 + (r + 0.5) * row, y: FLOOR, z: cz - d / 2 + z, ry: r % 2 ? 0.785 : -0.785 }, { uv: 0.8, edge: 0, ink: 0 }); // prettier-ignore
    }
}
// squares of two colours, a border left bare round them, some of them worn away
function squares(k, w, d, cx, cz, a, b) {
  const n = Math.max(3, Math.round((w - 0.6) / 0.52)),
    m = Math.max(3, Math.round((d - 0.6) / 0.52)),
    p = (w - 0.6) / n,
    q = (d - 0.6) / m;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      if ((i * 5 + j * 11 + i * j) % 17 === 3) continue;
      k.add(lying(p * 0.985, q * 0.985), tone((i + j) % 2 ? a : b, 0.96 + ((i * 3 + j * 5) % 4) * 0.02), { x: cx + (i + 0.5 - n / 2) * p, y: FLOOR, z: cz + (j + 0.5 - m / 2) * q }, flat); // prettier-ignore
    }
}
const INSIDE = {
  // panelled to the elbow, whitewashed above, scrubbed below
  burghers(I) {
    const { C, L, great } = I,
      wood = mix(C.frame, '#a87a4c', 0.35),
      panel = mix(C.door, wood, 0.35);
    return {
      wall: 'plaster',
      wcol: mix(C.wall, '#fbf6ea', 0.6),
      floor: great ? 'stone' : 'wood',
      fcol: great ? mix(L.stone, '#e8d8b8', 0.35) : '#c49a68',
      ceil: 'wood',
      ccol: mix(wood, '#e0c090', 0.3),
      beam: C.frame,
      frame: wood,
      trim: C.frame,
      // (commission 16) boards as they come, or laid in a herringbone, or painted in squares and worn by the door
      below(k, w, d, cx, cz) {
        const how = Math.round(w * 10 + d * 13) % 3,
          c = '#c49a68';
        if (great || !how || Q.lite || !lookOn('furnish')) return;
        if (how === 1) herring(k.wood, w, d, cx, cz, [c, tone(c, 0.88), tone(c, 1.08), mix(c, C.frame, 0.22)]);
        else squares(k.cloth, w, d, cx, cz, mix(C.door, c, 0.45), mix('#f2e6cc', c, 0.3));
      },
      curtain: C.cloth[1],
      wallOn(put, k, len, low) {
        if (low && len > 0.3) {
          put(k.wood, P.box(len, 0.86, 0.02), panel, 0, 0.5, -0.004, null, { uv: 1 });
          put(k.wood, P.box(len, 0.07, 0.05), wood, 0, 0.97, 0, null, { along: true });
          if (!I.lite)
            for (let i = 0, n = Math.max(1, Math.round(len / 0.55)); i <= n; i++)
              put(k.wood, P.box(0.06, 0.82, 0.026), wood, -len / 2 + (i * len) / n, 0.53, 0, null, { along: true });
        }
        if (len < 0.5) return;
        // a painted band under the ceiling, lozenge after lozenge
        put(k.wood, P.box(len, 0.04, 0.03), C.frame, 0, 2.46, 0, null, { along: true });
        if (!I.lite)
          for (let i = 0, n = Math.max(1, Math.round(len / 0.36)); i < n; i++)
            put(k.cloth, plate([[0, -0.1], [0.08, 0], [0, 0.1], [-0.08, 0]]), i % 2 ? C.cloth[0] : C.door, ((i + 0.5) / n - 0.5) * len, 2.6, 0.006, null, flat); // prettier-ignore
      },
      windowOn(put, k, q) {
        sill(put, k, q, wood);
        // panes set in lead, corner to corner
        const n = I.lite ? 2 : 4,
          a = Math.atan2(q.h / 4, q.w / 3);
        for (const s of [-1, 1])
          for (let i = 0; i < n; i++) {
            const o = ((i + 0.5) / n - 0.5) * q.h * 1.15,
              l = Math.min(q.w, (q.h / 2 - Math.abs(o)) * 2.6 + 0.3) * 0.98;
            put(k.wood, P.box(l, 0.014, 0.014), '#3a3a44', 0, q.y + o, 0.012, { rz: s * a }, flat);
          }
        // the shutters, folded back against the wall
        if (I.lite) return;
        for (const s of [-1, 1]) {
          put(k.wood, P.box(0.26, q.h, 0.03), C.shutter, s * (q.w / 2 + 0.23), q.y, 0.01, null, { along: true });
          put(k.cloth, plate([[0, -0.09], [0.07, 0], [0, 0.09], [-0.07, 0]]), '#f2ead4', s * (q.w / 2 + 0.23), q.y, 0.03, null, flat); // prettier-ignore
        }
      },
    };
  },
  // smooth and white, three stripes running round, light in a line under the ceiling
  afronauts(I) {
    const { C } = I,
      white = mix('#ffffff', C.wall, C.id === 'neon' ? 0.5 : 0.16),
      lines = [C.cloth[0], C.cloth[1], C.cloth[2 % C.cloth.length]];
    return {
      wall: 'metal',
      wcol: white,
      floor: 'metal',
      fcol: C.id === 'chalk' ? '#5a5a64' : mix(C.frame, '#8a7e96', 0.45),
      ceil: 'metal',
      ccol: tone(white, 0.94),
      beam: null,
      frame: tone(white, 0.86),
      trim: tone(white, 0.7),
      curtain: null,
      wallOn(put, k, len, low) {
        if (low)
          lines.forEach((c, i) => put(k.cloth, new THREE.PlaneGeometry(len, 0.11), c, 0, 0.94 - i * 0.12, 0.006, null, flat));
        put(k.glow, P.box(len, 0.05, 0.05), C.light, 0, CEIL - 0.24, 0.01, null, flat);
        put(k.wood, P.box(len, 0.08, 0.12), tone(white, 0.86), 0, CEIL - 0.3, 0.02, null, { edge: 0 });
      },
      windowOn(put, k, q) {
        put(k.pane, raw(new THREE.CircleGeometry(0.47, 22)), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
        put(k.wood, hoop(0.5, 0.07), tone(white, 0.8), 0, q.y, 0.02, null, { edge: 0 });
        if (!I.lite)
          for (let i = 0; i < 8; i++)
            put(k.wood, P.box(0.05, 0.05, 0.03), tone(white, 0.55), Math.sin((i * Math.PI) / 4) * 0.5, q.y + Math.cos((i * Math.PI) / 4) * 0.5, 0.075, null, flat); // prettier-ignore
      },
      over(put, k) {
        put(k.cloth, plate(starPts(0.2, 5, 0.42)), lines[1], 0, 2.42, 0.03, null, flat);
      },
      ceiling(k, w, d, cx, cz) {
        // lamps let into the ceiling, one over each part of the room
        const a = Math.max(1, Math.round(w / 2.6)),
          b = Math.max(1, Math.round(d / 2.6));
        for (let i = 0; i < a; i++)
          for (let j = 0; j < b; j++) {
            const x = cx + ((i + 0.5) / a - 0.5) * w,
              z = cz + ((j + 0.5) / b - 0.5) * d;
            k.wood.add(P.cyl(0.42, 0.42, 0.05, I.lite ? 10 : 20), tone(white, 0.8), { x, y: CEIL - 0.02, z }, { edge: 0 });
            k.glow.add(P.cyl(0.32, 0.32, 0.05, I.lite ? 10 : 20), mix(C.light, '#ffffff', 0.4), { x, y: CEIL - 0.035, z }, flat);
          }
      },
      below(k, w, d, cx, cz) {
        const r = Math.min(w, d) * 0.42;
        lines.forEach((c, i) => k.cloth.add(raw(new THREE.RingGeometry(r - 0.14 - i * 0.16, r - i * 0.16, 36)).rotateX(-Math.PI / 2), c, { x: cx, y: 0.094, z: cz }, flat)); // prettier-ignore
      },
    };
  },
  // the foot of the wall in the colour of the house, a line of discs over it, stepped frets under the ceiling
  daykeepers(I) {
    const { C, L } = I,
      pale = C.id === 'neon' ? '#8a86b8' : mix('#fbf4e4', C.wall, 0.15),
      a = C.cloth[0],
      b = C.cloth[1];
    return {
      wall: 'plaster',
      wcol: mix(pale, C.wall, 0.25),
      floor: 'stone',
      fcol: mix(L.stone, pale, 0.5),
      ceil: 'grain',
      ccol: mix(L.wood, '#d8b878', 0.45),
      beam: L.wood,
      round: true, // whole poles, not sawn beams
      frame: mix(L.stone, pale, 0.4),
      trim: tone(a, 0.75),
      curtain: a,
      wallOn(put, k, len, low) {
        if (low) {
          put(k.cloth, new THREE.PlaneGeometry(len, 0.76), a, 0, 0.5, 0.004, null, flat);
          put(k.cloth, new THREE.PlaneGeometry(len, 0.05), pale, 0, 0.8, 0.007, null, flat);
          put(k.cloth, new THREE.PlaneGeometry(len, 0.14), b, 0, 0.95, 0.005, null, flat);
        }
        if (len < 0.4) return;
        put(k.cloth, new THREE.PlaneGeometry(len, 0.34), b, 0, 2.6, 0.004, null, flat);
        if (I.lite) return;
        if (low)
          for (let i = 0, n = Math.max(1, Math.round(len / 0.3)); i < n; i++)
            put(k.cloth, new THREE.CircleGeometry(0.045, 8), pale, ((i + 0.5) / n - 0.5) * len, 0.95, 0.009, null, flat);
        for (let i = 0, n = Math.max(1, Math.round(len / 0.5)); i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * len,
            u = 0.055;
          for (const [c, r, w] of [[0, 0, 5], [0.5, 1, 4], [1, 2, 3], [1.5, 3, 2]]) put(k.cloth, new THREE.PlaneGeometry(w * u, u), pale, x + (c - 1) * u, 2.5 + r * u, 0.008, null, flat); // prettier-ignore
        }
      },
      windowOn(put, k, q) {
        // set deep, in a stone frame that goes in by steps
        const w = q.w * 0.82,
          stone = mix(L.stone, pale, 0.55);
        for (const [e, t] of [
          [0.24, 0.05],
          [0.12, 0.1],
        ])
          for (const s of [-1, 1]) {
            put(k.wood, P.box(0.12, q.h + e * 2, t), stone, s * (w / 2 + e), q.y, t / 2, null, { edge: 0 });
            put(k.wood, P.box(w + e * 2 + 0.12, 0.12, t), stone, 0, q.y + s * (q.h / 2 + e - 0.06), t / 2, null, { edge: 0 });
          }
        for (const s of [-1, 0, 1]) put(k.wood, P.cyl(0.02, 0.02, q.h, 5), L.wood, s * w * 0.27, q.y, 0.03);
        put(k.pane, new THREE.PlaneGeometry(w, q.h), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
      },
      over(put, k) {
        // the cloth of the door, drawn to one side
        put(k.wood, raw(P.cyl(0.03, 0.03, 1.5, 6)).rotateZ(Math.PI / 2), L.wood, 0, 2.26, 0.1);
        if (Q.lite) return;
        put(
          k.cloth,
          grid(6, 8, false, (r, c) => {
            const u = c / 8,
              pinch = [1, 0.8, 0.42, 0.5, 0.62, 0.7][r];
            return [-0.68 + u * 0.62 * pinch, 2.24 - r * 0.42, 0.1 + Math.sin(u * Math.PI * 5) * 0.03];
          }),
          a,
          0,
          0,
          0,
          null,
          { edge: 0 },
        );
        put(k.cloth, P.box(0.32, 0.06, 0.1), b, -0.55, 1.4, 0.1, null, flat);
      },
    };
  },
};
Object.assign(INSIDE, MORE);
// the wooden frame of a window with a sill, a rail over it and a bar across
function sill(put, k, q, c) {
  for (const e of [-1, 1]) put(k.wood, P.box(0.09, q.h + 0.1, 0.1), c, (e * (q.w + 0.08)) / 2, q.y, 0.02, null, { along: true });
  put(k.wood, P.box(q.w + 0.3, 0.11, 0.12), c, 0, q.y + q.h / 2 + 0.05, 0.03, null, { along: true });
  put(k.wood, P.box(q.w + 0.34, 0.06, 0.26), c, 0, q.y - q.h / 2 - 0.03, 0.1, null, { along: true });
  put(k.pane, new THREE.PlaneGeometry(q.w, q.h), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
}
/* Whose house it is: { folk, C, L } or null. id: the house, whose town its record or the start of its name gives. */
function folkOfHouse(S, id) {
  const rec = S.areas[id],
    t = R.townById(S, (rec && rec.town) || (/^h:(.*):\d+_\d+$/.exec(id) || [])[1]);
  if (!t) return null;
  let folk = R.folkAt(S, t);
  if (folk.two && folk.how !== 'marriage') {
    const b = R.interiorsOn(S, t.id || 'town') && R.buildingsOf(S, t.id || 'town').find((q) => q.id === id);
    if (twos(folk, id, b ? b.kind : null)) folk = second({ folk }).folk;
  }
  if (!FOLK[folk.parts.skin] || !INSIDE[folk.parts.skin]) return null;
  // the same dice as nothing outside: a house is not the colour of its rooms
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296;
  return { folk, C: coloursOf({ folk }, r, { cx: 0 }), L: stuffOf(folk) };
}
function insideOf(S, id, L) {
  const f = folkOfHouse(S, id);
  if (!f) return null;
  const I = Object.assign(f, { lite: Q.lite || Q.plainFolk, great: L.kind === 'elder' || L.kind === 'inn' || L.grade >= 2 }),
    own = INSIDE[f.folk.parts.skin](I);
  if (L.empty) Object.assign(own, { wcol: tone(own.wcol, 0.74), fcol: tone(own.fcol, 0.74), curtain: null }); // years of dust
  return own;
}
// The cloth of what stands in a room of theirs: t a thing as the rules have it; undefined where it keeps its own colour.
// (a house is seen through its windows, and by its door, before anybody has been in it)
const isHouse = (S, id) => (S.areas[id] ? S.areas[id].kind === 'house' : /^h:/.test(id));
const CLOTHS = /^(rug|tapestry|curtain|bed|cot|cradle|robes|cushion|armchair|settle|cloth|screen|banner)/;
function dyeOf(S, id) {
  const f = isHouse(S, id) && folkOfHouse(S, id);
  if (!f) return null;
  const dyes = f.C.cloth.map((c) => parseInt(c.slice(1), 16));
  return (t) =>
    CLOTHS.test(t.k) && t.g !== 0 ? dyes[Math.abs((t.x || 0) * 7 + (t.y || 0) * 3) % Math.min(3, dyes.length)] : undefined;
}
/* What furniture is made in this house (furniture.js here): { skin, key, F }, F as its models want it but for what belongs to one
   thing (g, n); null where nobody of a culture lives. */
const num = (c) => parseInt(c.slice(1), 16);
function madeBy(skin, C, L) {
  const cloth = C.cloth.map(num),
    // (a palette without a painted door still paints its furniture)
    F = {
      door: num(mix(C.door, L.wood, 0.12)),
      wall: num(C.wall),
      frame: num(C.frame),
      wood: num(mix(L.wood, '#c49a68', 0.42)),
      stone: num(L.stone),
      pale: num(mix('#fbf4e4', C.wall, 0.16)),
      white: num(mix('#ffffff', C.wall, C.id === 'neon' ? 0.5 : 0.08)),
      light: num(C.light),
      metal: num(C.metal),
      c: (i) => cloth[i % cloth.length],
    };
  return { skin, F, key: [skin, F.door, F.wall, F.frame, F.wood, F.stone, F.light, cloth.join('.')].join() };
}
function ownOf(S, id) {
  if (Q.plainFolk || !lookOn('furnish')) return null;
  const f = isHouse(S, id) && folkOfHouse(S, id);
  return f ? madeBy(f.folk.parts.skin, f.C, f.L) : null;
}
export { INSIDE, dyeOf, insideOf, madeBy, ownOf };
