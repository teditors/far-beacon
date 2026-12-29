/* The one (commission 14): in a town of the Afronauts lamps, hammers, footsteps and music share a beat. It is counted from
   the page's own clock, so whoever wants to be on it only has to ask; the music starts its bars on it (sound.js).
   Lights swell once a bar, by a third, and a little on each beat: never a flash, and not at all where the device asks for
   less motion. */
const TEMPO = 92, // the same as the dance `strut` in content/music.js
  SPB = 60 / TEMPO,
  BAR = 4;
const calm =
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let on = false;
const setBeat = (yes) => (on = !!yes);
const beatOn = () => on;
// beats since the page opened, with their fraction
const beats = () => performance.now() / 1000 / SPB;
// how bright what glows is now: 1 where there is no beat
function pulse() {
  if (!on || calm) return 1;
  const b = beats(),
    bar = (b % BAR) / BAR,
    one = Math.exp(-bar * 3.2) * Math.min(1, bar * 18);
  return 0.74 + 0.3 * one + 0.05 * Math.cos((b % 1) * Math.PI * 2);
}
// seconds until the next beat (or bar) begins
const until = (n) => (n - (beats() % n)) * SPB;
export { BAR, SPB, beatOn, beats, calm, pulse, setBeat, until };
