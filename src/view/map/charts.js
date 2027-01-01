/* Where the map gets what it draws (commission 18; rules/chart.js makes the charts). One store for the whole map:
     regionOf(id), townOf(id)   a chart, or null where there is none to be had yet
     isKnown(chart, i)          has this tile been seen (or sold, or told), or is the whole map known
     open()                     called as the map is opened: what has been made or changed since is charted anew
     wholeWorld(each, done)     make the charts of the rest, a little in each frame; each(part) as it goes
   A chart of a country somebody has been to is taken from the country itself, so a well dug yesterday is on it. */
import { R, V } from '../ctx.js';

let key = '',
  whole = null, // { regions, towns } of the world, when its whole map is known
  live = { regions: {}, towns: {} };
const keyOf = (S) => S.seed + '|' + (S.realm || '') + '|' + S.world.cols + 'x' + S.world.rows + '|' + JSON.stringify(S.gen || {});
function open() {
  const k = keyOf(V.S);
  if (k !== key) (key = k), (whole = null);
  live = { regions: {}, towns: {} };
}
const made = (id) => !!V.S.areas[id] && (!!V.S.areas[id].map || id === V.S.area);
function regionOf(id) {
  if (live.regions[id]) return live.regions[id];
  if (made(id)) return (live.regions[id] = Object.assign(R.chartRegion(V.S, id), { live: 1, seen: R.mapOf(V.S, id).seen }));
  return (whole && whole.regions[id]) || null;
}
function townOf(id) {
  if (live.towns[id]) return live.towns[id];
  if (made(id)) return (live.towns[id] = Object.assign(R.chartTown(V.S, id), { live: 1, seen: R.mapOf(V.S, id).seen }));
  return (whole && whole.towns[id]) || null;
}
/* The towns that are on the map: { id, name, at, walked (you have been in its streets, so they are on it), t }. */
function townsKnown() {
  const S = V.S,
    all = R.wholeMap(S),
    here = R.townAbout(S),
    out = [],
    had = new Set();
  for (const t of R.allTowns(S)) {
    const id = t.id || 'town',
      area = R.townArea(S, t);
    if (!S.areas[area] || (S.areas[area].realm || null) !== (S.realm || null)) continue;
    had.add(id);
    const c = regionOf(area),
      i = t.y * R.W + t.x,
      st = c && c.sites[i],
      walked = all || id === here || !!(st && st.entered);
    if (walked || (c && c.seen && c.seen[i])) out.push({ id, name: t.name, at: R.townSpot(S, t, R.W / 2, R.H / 2), walked, t });
  }
  if (all && whole)
    for (const id in whole.towns)
      if (!had.has(id)) out.push({ id, name: whole.towns[id].name, at: whole.towns[id].at, walked: true });
  return out;
}
const isKnown = (c, i) => R.wholeMap(V.S) || !!(c.seen && c.seen[i]);
let job = 0;
function wholeWorld(each, done) {
  if (whole) return void done();
  const mine = ++job,
    S = V.S,
    it = R.chartWorld(S);
  const go = () => {
    if (mine !== job || V.S !== S) return;
    const until = performance.now() + 24;
    let q;
    do q = it.next();
    while (!q.done && performance.now() < until);
    if (!q.done) return each(q.value), void setTimeout(go, 0);
    whole = q.value;
    done(whole);
  };
  go();
}
const stopCharts = () => void job++;
const haveWhole = () => !!whole;
export { haveWhole, isKnown, townsKnown, open, regionOf, stopCharts, townOf, wholeWorld };
