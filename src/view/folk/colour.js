/* Colours and materials (commission 14). A palette (content/folk.js) is a rule: this turns it into the colours of one
   building, B.C: wall, roof, frame (beams, seams), trim, door (of the great building:
   the one thing, where there is one), cloth [list], light, metal, glow
   (a line of light along the edges, or null). The land gives the materials, B.L: which drawn surfaces (paint.js) stand for
   its earth, stone, wood and roofing, and the colour of its stone, which no palette changes: so a town belongs to its land
   whatever its people like. */
import * as THREE from 'three';
import { R } from '../ctx.js';
import { oddHas } from './oddlook.js';

const _a = new THREE.Color(),
  _b = new THREE.Color();
const mix = (p, q, t) => '#' + _a.set(p).lerp(_b.set(q), t).getHexString();
const tone = (c, k) => '#' + _a.set(c).multiplyScalar(k).getHexString();
const pick = (r, l) => l[Math.floor(r() * l.length) % l.length];

/* solid: walls of the land's own stuff; fine: finished walls; base: footings and steps; roof: what covers a pitched roof */
const STUFF = {
  hot: { solid: 'adobe', fine: 'plaster', base: 'brick', roof: 'tiles', stone: '#c4996a', earth: '#c8a878', wood: '#7a5634' },
  temperate: {
    solid: 'brick',
    fine: 'plaster',
    base: 'stone',
    roof: 'tiles',
    stone: '#a29a88',
    earth: '#8e8470',
    wood: '#6a4a30',
  },
  wet: { solid: 'stone', fine: 'plaster', base: 'rubble', roof: 'shingle', stone: '#7e8478', earth: '#6e7064', wood: '#5a4a38' },
  cold: {
    solid: 'logs',
    fine: 'wood',
    base: 'stone',
    roof: 'shingle',
    stone: '#8c949c',
    earth: '#c8d2dc',
    wood: '#6e4e34',
    snow: true,
  },
  ashen: { solid: 'rubble', fine: 'stone', base: 'stone', roof: 'tiles', stone: '#56525a', earth: '#4a464a', wood: '#4a3c36' },
  steppe: {
    solid: 'adobe',
    fine: 'plaster',
    base: 'rubble',
    roof: 'thatch',
    stone: '#ac9a72',
    earth: '#a89a70',
    wood: '#8a6a42',
  },
};
const stuffOf = (folk) =>
  oddHas(folk, 'packed')
    ? Object.assign({}, STUFF.cold, { solid: 'plaster', stone: '#dfeaf2', packed: true })
    : STUFF[folk.land] || STUFF.temperate;

function across(list, t) {
  t = Math.max(0, Math.min(0.9999, t)) * (list.length - 1);
  return mix(list[Math.floor(t)], list[Math.floor(t) + 1], t % 1);
}
function coloursOf(st, r, b) {
  // the colours of the ground are those of this ground, except for a people that takes no notice of where it is
  const base = R.paletteOf(st.folk.palette),
    p =
      base.lands && !R.byId(R.C.folk.cultures, st.folk.parts.skin).apart
        ? Object.assign({}, base, base.lands[st.folk.land])
        : base,
    west = st.span ? b.cx / st.span + 0.5 : r(),
    great = b.kind === 'elder';
  if (p.apart) return bent(st.folk, apart(p, r));
  if (p.deep)
    return bent(
      st.folk,
      deeper(p, r, st.span && b.cz !== undefined ? (Math.hypot(b.cx, b.cz) - 20) / Math.max(18, st.span / 2 - 32) : west),
    );
  if (p.fresh) return bent(st.folk, fresh(p, r));
  return bent(st.folk, {
    id: p.id,
    wall: p.across ? across(p.across, west) : pick(r, p.wall),
    roof: pick(r, p.roof),
    frame: p.frame,
    trim: p.trim,
    door: great && p.one ? p.one : pick(r, p.door),
    shutter: pick(r, p.door),
    another: () => (p.across ? across(p.across, Math.max(0, Math.min(1, west + (r() - 0.5) * 0.4))) : pick(r, p.wall)), // for the house next door
    cloth: p.cloth,
    light: p.light,
    metal: p.metal || '#d0a040', // gilding: weathercocks, bells, the rims of clocks
    glow: p.glows ? pick(r, p.glows) : null,
    flowers: oddHas(st.folk, 'packed')
      ? ['#d8eaf4', '#f0dce6', '#c4dcec']
      : p.one
        ? ['#f6f4ee', '#d8d8dc']
        : [p.cloth[0], p.cloth[1], p.cloth[2]],
  });
}
/* Three rules that a list of colours does not say (content/palettes.js) */
// two colours, and something white between them wherever they would meet: beams, sills and the edge of the roof
function apart(p, r) {
  const [a, b] = r() < 0.5 ? p.apart : [p.apart[1], p.apart[0]],
    white = p.between;
  return {
    id: p.id,
    wall: a,
    roof: tone(a, 0.62),
    frame: white,
    trim: white,
    door: b,
    shutter: b,
    another: () => a,
    cloth: p.cloth,
    light: p.light,
    metal: p.metal,
    glow: null,
    flowers: [white, b, white],
  };
}
// deeper and deeper toward the square; d: 0 at the square, 1 at the edge of town
function deeper(p, r, d) {
  const wall = across(p.deep, d);
  return {
    id: p.id,
    wall,
    roof: mix(wall, p.frame, 0.72),
    frame: mix(p.frame, wall, 0.2),
    trim: p.trim,
    door: pick(r, p.door),
    shutter: pick(r, p.door),
    another: () => across(p.deep, Math.max(0, d + (r() - 0.5) * 0.16)),
    cloth: p.cloth,
    light: p.light,
    metal: p.metal || '#d0a040',
    glow: null,
    flowers: [p.trim, p.door[0], p.cloth[1]],
  };
}
// nobody has painted for years, but for one house in five this year, and one more that has got as far as the door
function fresh(p, r) {
  const n = r(),
    new_ = pick(r, p.fresh),
    whole = n < 0.22,
    white = '#fffaee';
  return {
    id: p.id,
    wall: whole ? new_ : pick(r, p.wall),
    roof: whole ? tone(new_, 0.5) : pick(r, p.roof),
    frame: whole ? tone(new_, 0.42) : p.frame,
    trim: whole ? white : p.trim,
    door: whole ? white : n < 0.45 ? new_ : pick(r, p.door),
    shutter: whole ? white : pick(r, p.door),
    another: () => (whole ? new_ : pick(r, p.wall)),
    cloth: p.cloth,
    light: p.light,
    metal: p.metal,
    glow: null,
    flowers: whole ? [white, new_, white] : ['#b8b49a', '#c8c0a4', '#a8a890'],
  };
}
// What a hundred years of weather make of a house nobody paints (a town in a ruin: meeting.js)
// ...and what has befallen them does to their colours (conditions.js puts a `bend` of its own here)
const BEND = {};
function bent(folk, C) {
  C = worn(folk, C);
  const f = BEND[folk.condition];
  if (f) f(C, folk);
  return C;
}
function worn(folk, C) {
  if (!folk.faded) return C;
  const old = (c, t) => mix(c, stuffOf(folk).stone, t);
  for (const k of ['wall', 'roof', 'frame', 'trim', 'door', 'shutter', 'metal']) C[k] = old(C[k], 0.6);
  C.cloth = C.cloth.map((c) => old(c, 0.6));
  C.glow = null;
  return C;
}
export { BEND, STUFF, coloursOf, mix, pick, stuffOf, tone };
