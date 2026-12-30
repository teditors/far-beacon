/* Graphics quality and the performance meter's switch: settings of this device, not of the run, so they live in their
   own browser storage key and survive a new world. Every visual piece reads Q (the preset in use) rather than
   hard-coding detail, so "low" stays cheap on a phone. */
const KEY = 'farbeacon.settings';
// margin: tiles of the neighbouring regions drawn around the player's region. fine: ground cells across a region.
// coarse: how many fine cells one cell of the far ground spans. trees, rocks: share drawn near (n) and far (f).
// sky: a shaded sky with a sun and moon. grain: a fine pattern on the ground. weather: how many drops or flakes fall.
// ratio: the most screen pixels per CSS pixel. fog: how far the eye sees by day, as a share of the drawn margin.
/* Commission 6: what was High is now the least the game offers (Low), and new Medium and High sit above it for the
   painted look (toon bands, outlines, far hills, grain). The old Low lives on hidden, as Fallback, for weak devices:
   the game drops to it by itself if the frame rate stays poor (perf.js), and says so.
   The look's own fields: toon (banded light on things), outline (0 none, 1 people and creatures, 2 and buildings,
   ruins and landmarks, 3 and near trees), skyline (bands of far hills),
   fogBands (distance fades in steps). */
const OLD_HIGH = {
  ratio: 2,
  aa: true,
  margin: 24,
  fine: 288,
  coarse: 2,
  treesN: 1,
  treesF: 0.5,
  rocksN: 1,
  rocksF: 1,
  sky: true,
  grain: true,
  weather: 1600,
  treeNear: 170,
  grass: 45,
  grassMax: 14000,
  turf: { rings: [9, 21, 44], thick: 0.32, flowers: 17 },
  woods: 0.62, // how thick the woods stand (land/woods.js)
  texPx: 256,
  aniso: 8,
  post: true, // bloom, colour grading and a vignette (C5.19)
  shadows: true, // real-time shadows from the sun, near the player (C5.10)
  shadowPx: 2048,
};
const QUALITY = {
  fallback: {
    label: 'Fallback',
    hidden: true, // offered only while in use
    ratio: 1,
    aa: false,
    margin: 12,
    fine: 144,
    coarse: 3,
    treesN: 0.6,
    treesF: 0.3,
    rocksN: 0.6,
    rocksF: 0,
    sky: true, // in a plainer shader (sky.js)
    grain: false,
    weather: 160,
    grass: 0, // metres round the player where grass grows (C5.18), and the most tufts
    grassMax: 0,
    texPx: 64, // painted textures' size (C5.17)
    aniso: 1,
    lite: true, // towns without their small things (shutters, flowers, street props)
    treeNear: 70, // metres round the player within which trees have their masses and boughs (plants.js)
    treeClose: 0, // and within which they have single leaves, roots and all; 0: nowhere
    fogBands: true,
  },
  low: Object.assign({}, OLD_HIGH, {
    label: 'Low',
    turf: { rings: [7, 16, 32], thick: 0.24, flowers: 12 },
    woods: 0.45,
    plainFolk: true,
    treeClose: 30,
    toon: true,
    outline: 1,
    skyline: 2,
    fogBands: true,
  }),
  medium: Object.assign({}, OLD_HIGH, {
    label: 'Medium',
    toon: true,
    outline: 2,
    treeClose: 44,
    skyline: 3,
    cloudShade: true, // clouds' shadows pass over the land (clouds.js)
    fogBands: true,
  }),
  high: Object.assign({}, OLD_HIGH, {
    label: 'High',
    ratio: 2.5,
    // commission 8: High pushed further, where it shows: more land, trees whole further off, a deeper and denser ring
    // of grass and flowers, and stones and fallen leaves underfoot (`pebbles`, grass.js)
    margin: 30,
    treeNear: 300,
    grass: 74,
    // (commission 15) grass in three rings, to so many metres; how thick it stands; how far off flowers are drawn
    turf: { rings: [16, 41, 106], thick: 1, flowers: 34 },
    woods: 1,
    grassMax: 42000,
    pebbles: 9000,
    cloudShade: true,
    lampShade: 512, // lamps and fires light what is near them, the nearest with shadows this fine (lamps.js)
    air: true, // contact shade, beams, mist and the eye's adjusting (air.js)
    // the sun's shadows in three boxes, near to far (commission 14, shadows.js); bias and normal keep a surface from
    // shading itself: how far a shadow starts behind it (a share of the box's depth), and beside it (metres)
    cascades: [
      { half: 20, px: 2048, every: 1, ahead: 0.7, bias: -0.0001, normal: 0.075, deep: 300, far: 600 },
      { half: 85, px: 2048, every: 2, ahead: 0.5, bias: -0.0002, normal: 0.3, deep: 350, far: 800 },
      { half: 420, px: 2048, every: 6, ahead: 0, bias: -0.0004, normal: 1.4, deep: 900, far: 2000 },
    ],
    toon: true,
    outline: 3,
    treeClose: 50,
    skyline: 0, // the real land instead (farland.js)
    farland: true,
    fogBands: true,
  }),
};
const ORDER = ['fallback', 'low', 'medium', 'high'];
const SET = { quality: 'medium', meter: false, off: {}, qv: 2 };
try {
  const old = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  // settings from before commission 6 named the old levels: old Low is Fallback now, old Medium is the new Low
  if (old.quality && old.qv !== 2) old.quality = { low: 'fallback', medium: 'low', high: 'high' }[old.quality];
  old.qv = 2;
  // sound had a switch of its own until v0.20: whoever had it off is muted instead
  if (old.off && old.off.sound) (old.mute = true), delete old.off.sound;
  Object.assign(SET, old);
} catch (e) {
  /* storage is optional */
}
if (!QUALITY[SET.quality]) SET.quality = 'medium';
if (!SET.off || typeof SET.off !== 'object') SET.off = {};
const Q = Object.assign({}, QUALITY[SET.quality]);
function saveSettings() {
  try {
    localStorage.setItem(KEY, JSON.stringify(SET));
  } catch (e) {}
}
// Switch preset. The caller rebuilds the scene; antialiasing only changes when the page is next loaded.
function setQuality(name) {
  if (!QUALITY[name]) return;
  SET.quality = name;
  for (const k of Object.keys(Q)) delete Q[k]; // nothing of the last level may linger (shadows, outlines...)
  Object.assign(Q, QUALITY[name]);
  saveSettings();
}
/* Switches for pieces of the look being tried out: a piece registers [id, label] here and asks lookOn(id), and Settings
   lists it. They are settings of this device, not of the run. When a piece is merged for good its switch goes, so
   there are none on the main game. */
const LOOK_SWITCHES = [
  ['land', 'The new land (commission 15): ground, grass, woods, rock, water, weather'],
  ['commons', "Each people's own well and gates, and what the land lays against a town's wall (commission 15)"],
];
const lookOn = (id) => !SET.off[id];
// functions (id) told when a look switch is changed, for pieces that keep running state (the sound)
const LOOK_CHANGED = [];
const lookChanged = (id) => LOOK_CHANGED.forEach((fn) => fn(id));
export { ORDER, QUALITY, Q, SET, setQuality, saveSettings, LOOK_SWITCHES, lookOn, LOOK_CHANGED, lookChanged };
