/* What the weather does to the land (commission 15): numbers shared by the ground, the grass, the trees, the stones and the
   water, set once a frame. Rain wets the land in some twenty seconds and it dries in a few minutes; the lowest places hold
   puddles, and rings open on them while it falls. Nothing here is kept: a storm that is already blowing when a world is
   opened has already wetted it. */
import { R, V, clamp } from '../ctx.js';
import { kindOf } from '../sky.js';
import { lookOn } from '../quality.js';
import { LAND } from './now.js';

const landOn = () => lookOn('land');
const DAMP = { wet: 0.3 }; // lands that never quite dry
const climateNow = () => {
  const b = R.biomeOf(V.S);
  return (b.parts && b.parts.climate) || { salt: 'hot', moor: 'wet', taiga: 'cold' }[b.id] || 'temperate';
};
let world = null;
function landWeather(dt) {
  const S = V.S;
  if (!S || !landOn()) return (LAND.wet.value = LAND.rain.value = LAND.snow.value = 0);
  const storm = S.weather.storm ? kindOf((R.stormOfNow(S) || {}).name) : null,
    rain = storm === 'rain' || storm === 'hail' ? 1 : 0,
    snow = storm === 'snow' ? 1 : 0,
    base = DAMP[climateNow()] || 0,
    fresh = world !== S, // just opened: as it would have been by now
    to = (u, target, up, down) => {
      const v = u.value,
        k = fresh ? 1 : clamp(dt / (target > v ? up : down), 0, 1);
      u.value = Math.abs(target - v) < 0.002 ? target : v + (target - v) * k;
    };
  world = S;
  to(LAND.wet, Math.max(rain, base), 9, 70);
  to(LAND.rain, rain, 2, 3);
  to(LAND.snow, snow, 30, 120);
  to(LAND.gale, storm ? 1 : 0, 4, 6);
}
export { landOn, landWeather, climateNow };
