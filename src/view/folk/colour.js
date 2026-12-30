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
  const base = R.byId(R.C.folk.palettes, st.folk.palette),
    p =
      base.lands && !R.byId(R.C.folk.cultures, st.folk.parts.skin).apart
        ? Object.assign({}, base, base.lands[st.folk.land])
        : base,
    west = st.span ? b.cx / st.span + 0.5 : r(),
    great = b.kind === 'elder';
  return worn(st.folk, {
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
// What a hundred years of weather make of a house nobody paints (a town in a ruin: meeting.js)
function worn(folk, C) {
  if (!folk.faded) return C;
  const old = (c, t) => mix(c, stuffOf(folk).stone, t);
  for (const k of ['wall', 'roof', 'frame', 'trim', 'door', 'shutter', 'metal']) C[k] = old(C[k], 0.6);
  C.cloth = C.cloth.map((c) => old(c, 0.6));
  C.glow = null;
  return C;
}
export { STUFF, coloursOf, mix, pick, stuffOf, tone };
