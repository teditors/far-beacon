// What the playtest's bot does about the troubles of the journey (C12, part three): it believes the signs it is given and
// nothing it was not told. HEEDLESS=1: a bot that reads no signs, to see what paying attention is worth.
const { Rules: R } = require('./lib');
const W = 36;
const HEEDLESS = !!process.env.HEEDLESS;
const SEEN = {}; // how often each trouble came, and how each ended
const tally = (k) => (SEEN[k] = (SEEN[k] || 0) + 1);
R.on('momentBegun', (s, d) => tally(d.id));
R.on('momentEnd', (s, d) => tally(d.id + ':' + d.over));
const can = (s, id) => R.actions(s).find((a) => a.id === id);

// A moment: the best button, by its chance; the heedless one presses any.
function moment(s) {
  let g = 0;
  while (s.moment && !s.over && g++ < 40) {
    const a = R.actions(s);
    if (s.moment.id === 'asked') {
      const sure = s.player.water > R.waterCap(s) * 0.5 && s.player.warmth > 50 && s.player.stamina > 35;
      R.answerMoment(s, sure && !HEEDLESS ? 'go' : 'no');
    } else R.answerMoment(s, a[HEEDLESS ? Math.floor(Math.random() * a.length) : 0].arg);
  }
}
// What a tile costs it more, for what it has been told of it.
function dread(s, x, y) {
  if (HEEDLESS || x < 0 || y < 0 || x >= W || y >= W) return 0;
  const i = y * W + x,
    z = s.haz,
    h = R.hazardAt(s, s.area, i, s.time);
  if (!z || !h) return 0;
  if (h.kind === 'fire') return 300; // one can see that it is on fire
  if (h.kind === 'flood') return (z.told.flood || '').endsWith('up') ? 250 : 0;
  return z.seen[s.area + ':' + i] ? 90 : 0;
}
// Where it thinks a place is: while it is astray, all its reckoning is out.
function reckon(s, t) {
  const b = R.believed(s);
  return b ? Object.assign({}, t, { x: t.x - b.dx, y: t.y - b.dy }) : t;
}
// Seeing to itself; returns true if that took its turn.
function care(s, stats) {
  const p = s.player;
  if (HEEDLESS || s.over || s.combat || s.moment || !R.inOverworld(s)) return false;
  if (can(s, 'suckRoots')) return R.suckRoots(s);
  if (R.illsOf(s).some((w) => w.id === 'fever') && p.hp < p.hpMax * 0.5 && p.water > 3 && p.warmth > 40) {
    if (can(s, 'burrow')) R.burrow(s);
    return R.sleep(s);
  }
  if (can(s, 'brewHerbs') && p.water > 1) return R.brewHerbs(s);
  if (R.illsOf(s).some((w) => w.id === 'sun') && p.water > 4 && can(s, 'soakHead')) return R.soakHead(s);
  if (R.illsOf(s).some((w) => w.id === 'feet') && p.fuel >= 1 && can(s, 'fire') && !s.weather.storm) return R.fire(s);
  const bind = R.illsOf(s).some((w) => ['ankle', 'glare', 'burns'].includes(w.id)) && p.items.find((i) => i.base === 'bandage');
  if (bind) return R.useItem(s, bind.id);
  if (R.lostNow(s)) {
    tally('steps lost');
    const a = can(s, 'getBearings');
    if (a && a.p >= 0.3) return R.getBearings(s);
    const q = can(s, 'traceBack');
    if (q && q.p >= 0.35 && p.stamina > 25) return R.traceBack(s);
    if (can(s, 'waitOut') && p.water > 3 && p.warmth > 55) return R.waitOut(s);
  } else if (s.way && s.way.warned && p.water > 4 && p.warmth > 60 && can(s, 'waitOut')) return R.waitOut(s);
  if (can(s, 'waitFor') && p.stamina > 25) return R.waitFor(s);
  return false;
}
// Somewhere it has promised to be, or where its own things are.
function detour(s) {
  const p = s.player,
    m = HEEDLESS ? null : R.planMark(s);
  if (!m || m.area !== s.area || p.water < R.waterCap(s) * 0.35 || p.warmth < 35 || s.weather.storm) return null;
  return { x: m.x, y: m.y };
}
const badWay = (s) =>
  [R.lostNow(s) && 'lost', R.illsOf(s).length && 'ill', s.plan && s.plan.loot && 'robbed', R.fogNow(s) && 'in fog'].filter(
    Boolean,
  );
module.exports = { SEEN, badWay, care, detour, dread, moment, reckon };
