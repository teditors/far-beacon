/* Which country a land is drawn as (commission 15). A generated biome is drawn by its climate. The three written by hand in
   content/biomes.js (the salt flats, the high moor, the snowbound taiga) are countries of their own: each table of the look may
   have a row for one of them, and where it has none, the climate nearest to it stands in. */
import * as THREE from 'three';
import { lookOn, Q } from '../quality.js';

const NEAREST = { salt: 'hot', moor: 'wet', taiga: 'cold' };
const climateOf = (b) => (b.parts && b.parts.climate) || NEAREST[b.id] || 'temperate';
const countryOf = (b) => (NEAREST[b.id] ? b.id : climateOf(b));
// a table's row for a country
const rowOf = (table, country) => table[country] || table[NEAREST[country]] || table.temperate;
/* Their ground: low, high and bare; what a wood, a water and the special ground add stays as the biome has it. */
const GROUND = {
  salt: [0xe6e4e2, 0xd6d0c6, undefined, 0xcfc6b8],
  moor: [0x7d7c4a, 0x686840, undefined, 0x625c3a],
};
const HEATHER = new THREE.Color(0x75507c);
function groundColours(b) {
  const own = lookOn('land') && !Q.lite && GROUND[b.id];
  return b.colors.map((c, i) => new THREE.Color((own && own[i]) || c));
}
const barren = (b) => b.id === 'salt' || b.id === 'moor'; // nothing lush under its trees
const STRAW = new THREE.Color(0x97863f); // and under the trees of a steppe
export { STRAW, barren, climateOf, countryOf, rowOf, groundColours, HEATHER };
