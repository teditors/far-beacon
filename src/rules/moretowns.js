/* More towns: a world has other towns besides the story's, in regions away from home, one per region at most. Each is
   made the way the first town is: its record (makeTownRec), then every TOWN_MAKERS hook (size and services from town
   life, a culture from town cultures) with s.town standing for it, then its streets when its area is built. Its id is
   't_<region id>'. */
import { C, H, W, clamp, idx, on, stream } from './core.js';
import { HOME, allTowns, ensureRegion, ensureTown, townInRegion, withTown } from './areas.js';
import { makeTownRec } from './quest.js';
import { layTour, tourLand, tourPlan } from './tour.js';
import { flatten, madeRoom, spot } from './plot.js';
import { NOTES, SETTLERS, SKETCHERS, TOWN_MAKERS } from './hooks.js';

SKETCHERS.push(tourLand);

const M = () => C.moreTowns;
// Make a town in region (cx, cy) if there is room, and return its record (or null). Any piece may call this.
function addTown(s, cx, cy, r, near, sure) {
  const rec = ensureRegion(s, cx, cy);
  if (rec.id === HOME || rec.id === s.area || townInRegion(s, rec.id)) return null;
  const m = rec.map,
    // never on top of a creature that matters (the beast with the key, a lair's keeper), and no name twice
    keeps = (p) => !m.creatures.some((c) => (c.key || c.lair) && Math.max(Math.abs(c.x - p.x), Math.abs(c.y - p.y)) <= 7);
  let p = null;
  for (let tries = 0; tries < 4 && !p; tries++) {
    p = spot(m, r, 2, 3, near || null);
    if (p && !keeps(p)) p = null;
  }
  if (!p && sure) p = madeRoom(s, m, r);
  if (!p) return null;
  return townAt(s, rec, p.x, p.y, r);
}
/* A new town looks at those there are: no name twice, not too many of one people, one that is strange in all the world. So it matters which were made
   before it. Once the whole map is known that has been settled (s.mapped: chart.js), and the town is founded among those that stood before it on the
   map, whichever way the traveller came. */
function amongOthers(s, id, fn) {
  const list = s.mapped && s.mapped[s.realm || 'home'],
    at = list ? list.findIndex((q) => q.id === id) : -1,
    was = s.towns;
  if (at < 0) return fn();
  s.towns = list.slice(0, at);
  try {
    fn();
  } finally {
    s.towns = was;
  }
}
/* Make a town at outdoor tile (x, y) of region record rec, whose map is built (parked or live): the block is levelled,
   the site set, its record made and every TOWN_MAKERS hook run with s.town standing for it, then its streets built.
   opts: { name, size (a townLife size id the town is made at), extra fields for the record }. */
function townAt(s, rec, x, y, r, opts) {
  opts = opts || {};
  const m = rec.id === s.area ? s : rec.map;
  flatten(m, x, y, 2, 3);
  const id = 't_' + rec.id,
    t = makeTownRec(s, r, x, y);
  if (opts.name) t.name = opts.name;
  t.id = id;
  t.area = rec.id;
  amongOthers(s, id, () => {
    for (let k = 0; k < 6 && allTowns(s).some((o) => o.name === t.name); k++)
      t.name = C.town.a[Math.floor(r() * C.town.a.length)] + C.town.b[Math.floor(r() * C.town.b.length)];
    for (const f of SETTLERS) f(s, t);
  });
  if (opts.size) t.want = opts.size;
  Object.assign(t, opts.extra || {});
  m.sites[idx(x, y)] = { kind: 'town', town: id };
  (s.towns = s.towns || []).push(t);
  const rt = stream(s.seed, 'town:' + id);
  withTown(s, t, () => {
    for (const f of TOWN_MAKERS) f(s, t, rt);
  });
  delete t.want;
  ensureTown(s);
  return t;
}
on('worldBorn', (s, d) => {
  if (s.world.tour) {
    // the Grand Tour: a town at every stop, and the great road by them all (tour.js)
    const { cells, stops } = tourPlan(s.seed, s.world),
      dice = stream(s.seed, 'moretowns');
    return layTour(
      s,
      [s.town].concat(stops.slice(1).map((id) => addTown(s, cells[id].cx, cells[id].cy, dice, null, true))).filter(Boolean),
    );
  }
  const r = stream(s.seed, 'moretowns'),
    w = s.world,
    rolled = clamp(Math.round((w.cols * w.rows) / M().perRegions), M().least, M().most),
    want = d.set && d.set.towns >= 0 ? d.set.towns : rolled,
    spots = [];
  for (let cy = 0; cy < w.rows; cy++) for (let cx = 0; cx < w.cols; cx++) spots.push({ cx, cy, k: r() });
  spots.sort((a, b) => a.k - b.k);
  let n = 0;
  for (const p of spots) if (n < want && addTown(s, p.cx, p.cy, r)) n++;
});
NOTES.push((s) =>
  (s.towns || []).length
    ? [
        {
          label: 'Towns',
          text:
            allTowns(s)
              .map((t) => t.name)
              .join(', ') + '. Each has its own elder, inn and shop, and its own troubles.',
        },
      ]
    : [],
);
export { addTown, townAt };
