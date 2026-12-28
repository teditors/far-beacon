/* Light (commission 10): one key light and one colour of shade, outdoors and in.

   The picture's exposure is decided here, not left to add up: what stands in full light gets FULL times its own
   colour, what stands in shade gets SHADE times it, in the shade's own hue; the sun's light is simply the difference
   between the two. So snow at noon never burns out, and a wood at night is never black. Between the two the cel shader
   (cel.js) draws its bands. */
import * as THREE from 'three';
import { lerp } from './ctx.js';
import { hemi, sun } from './scene.js';

const EXPO = {
  day: { full: 1.36, shade: 0.76 },
  night: { full: 0.74, shade: 0.44 }, // moonlight
  storm: { full: 0.98, shade: 0.72 },
};
const PLAIN = { sun: new THREE.Color(0xfff0d4), shade: new THREE.Color(0x94aac8), bounce: new THREE.Color(0x7a6248) };
// a colour at full brightness, pulled a little (k) toward white: its hue as light
const tmp = new THREE.Color();
const hue = (c, k) => {
  const m = Math.max(c.r, c.g, c.b, 0.01);
  return tmp.setRGB(lerp(c.r / m, 1, k), lerp(c.g / m, 1, k), lerp(c.b / m, 1, k));
};
// set the two lights: full light of colour a at strength ka, shade of colour b at kb, the deepest shade toward c
function setLight(a, ka, b, kb, c) {
  hemi.intensity = sun.intensity = 1;
  hemi.color.copy(hue(b, 0.12)).multiplyScalar(kb);
  hemi.groundColor
    .copy(hemi.color)
    .multiplyScalar(0.8)
    .lerp(hue(c, 0.2).multiplyScalar(kb * 0.8), 0.45);
  const full = hue(a, 0.1).multiplyScalar(ka);
  sun.color.setRGB(
    Math.max(ka * 0.12, full.r - hemi.color.r),
    Math.max(ka * 0.12, full.g - hemi.color.g),
    Math.max(ka * 0.12, full.b - hemi.color.b),
  );
}
/* Outdoors. h: hour of the day (0-24); day: 0 at night to 1 by day; dusk: how near dawn or dusk; storm: whether a storm
   blows; sight: whether the traveller sees in the dark; lk: the look in force (mood.js). */
function lightOutdoors(h, day, dusk, storm, sight, lk) {
  const sa = ((h - 6) / 14) * Math.PI,
    sy = Math.sin(sa),
    c = lk ? lk.c : PLAIN;
  let full = lerp(EXPO.night.full, storm ? EXPO.storm.full : EXPO.day.full, day),
    shade = lerp(EXPO.night.shade * (sight ? 1.3 : 1), storm ? EXPO.storm.shade : EXPO.day.shade, day);
  if (lk) {
    // a look may lean to flat, pale light (other worlds) or a dim sun
    full *= lerp(1, lk.sunK, 0.35);
    shade *= lerp(1, lk.fillK, 0.45);
  }
  setLight(c.sun, full, c.shade, shade, c.bounce);
  if (day > 0.02) sun.position.set(-Math.cos(sa) * 300, Math.max(60, sy * 300), 120);
  // the moon, opposite the sun, as the sky shows it (sky.js)
  else sun.position.set(Math.cos(sa) * 300, Math.max(90, Math.abs(sy) * 300), -120);
}
/* In a room: the window's light is the shade, warmed by the hearth; a soft key from one side gives things their form,
   and the lamp (run.js) its pool. day: as outdoors. */
const ROOM = {
  key: new THREE.Color(0xffedd2),
  day: new THREE.Color(0xb0b4d0),
  night: new THREE.Color(0x8078a8),
  low: new THREE.Color(0x8a5a3c),
};
const mixed = new THREE.Color();
function lightRoom(day) {
  mixed.copy(ROOM.night).lerp(ROOM.day, day);
  setLight(ROOM.key, lerp(0.8, 1.0, day), mixed, lerp(0.46, 0.62, day), ROOM.low);
  sun.position.set(-160, 230, 190);
}
/* Underground and in levels: no sun; the level's own glow is the shade and a faint key from above gives form.
   glow: its colour; k: how strong. */
const GLOW = new THREE.Color(),
  WARM = new THREE.Color(0x4a3a30);
const STONE = { key: new THREE.Color(0xc8c4d8), shade: new THREE.Color(0x7f86b4), low: new THREE.Color(0x4a4058) },
  STARK = { sun: new THREE.Color(0xfffcf4), shade: new THREE.Color(0x6a74b8), low: new THREE.Color(0x3a3a5a) };
// where: 'sky' (full day), 'moon' (a hard sun in a black sky), 'dark' (a dungeon), 'black' (one with no light), 'glow'
function lightIndoors(where, glow, k) {
  sun.position.set(120, 260, 90);
  if (where === 'sky') setLight(PLAIN.sun, 1.3, PLAIN.shade, 0.76, PLAIN.bounce), sun.position.set(-135, 186, 105);
  else if (where === 'moon') setLight(STARK.sun, 1.12, STARK.shade, 0.42, STARK.low), sun.position.set(-190, 120, 140);
  else if (where === 'dark') setLight(STONE.key, 0.46, STONE.shade, 0.3, STONE.low);
  else if (where === 'black') setLight(STONE.key, 0.12, STONE.shade, 0.08, STONE.low);
  else GLOW.setHex(glow), setLight(GLOW, k * 1.5, GLOW, k, WARM);
}
export { lightOutdoors, lightRoom, lightIndoors };
