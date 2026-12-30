/* The weather's mark on the land just now: numbers that the shaders of the ground, the grass, the stones, the roads and the water
   share. weather.js sets them; this file needs nothing, so that anything may read them. */
const LAND = {
  wet: { value: 0 }, // 0 dry to 1 soaked
  rain: { value: 0 }, // is it falling now (rings on puddles and water)
  snow: { value: 0 }, // fresh snow lying where none lies as a rule
  gale: { value: 0 }, // 0 a breeze to 1 a storm
  me: { value: null }, // the traveller, in the land's own coordinates (turf.js sets it)
};
export { LAND };
