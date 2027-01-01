/* The world as a map needs it (commission 18). A chart is a country or a town made light: its ground, heights, roads and what stands in it, in small
   lists, with nothing of who lives there or what has happened. The view draws every map from charts and never asks the land itself.

     chartRegion(s, id), chartTown(s, id)   of something already made
     chartWorld(s)                          of every country and town of the world you are in, made or not
     onSheet(s, fx, fy)                     a point of whatever you stand in (a street, a room, a cellar), on the map of the country
     townSpot(s, t, x, y)                   the same for a tile of a town
     mapWhole(s), wholeMap(s)               the whole map is known: a note in the save for each world, and nothing else is changed

   chartWorld is a generator: it makes one country for each step, so that whoever asks can draw between two, and go on. What nobody has been to is made in
   a copy of the world that is thrown away afterwards. So the world itself is not touched, nothing is kept that would weigh on a save or on memory, and
   the map cannot be wrong: a country is made by the same rules on the map as on the day you walk into it. */
import { W, H } from './core.js';
import {
  TOWN_R,
  TOWN_SPAN,
  areaRec,
  ensureRegion,
  mapOf,
  regionId,
  regionOffset,
  townArea,
  townById,
  townId,
  townInRegion,
} from './areas.js';
import { buildingsOf, HOUSE_SCALE as HS, layoutOf } from './houses.js';
import { baseOf } from './storeys.js';
import { folkAt } from './folk.js';
import { folkOfRegion, marksOf } from './marks.js';
import { deserialize, serialize } from './save.js';

const sitesOf = (m) => {
  const out = {};
  for (const k in m.sites) {
    const q = m.sites[k];
    out[k] = { kind: q.kind };
    for (const f of [
      'name',
      'foul',
      'known',
      'walk',
      'open',
      'sprung',
      'seen',
      'entered',
      'visited',
      'searched',
      'sure',
      'slab',
      'town',
    ])
      if (q[f] !== undefined) out[k][f] = q[f];
  }
  return out;
};
function chartRegion(s, id) {
  const rec = s.areas[id],
    m = mapOf(s, id),
    road = new Uint8Array(W * H),
    marks = {},
    all = marksOf(s, id),
    t = townInRegion(s, id);
  for (const k in m.road || {}) road[k] = 1;
  for (const k in all) marks[k] = { kind: all[k].kind, id: all[k].id, name: all[k].name };
  return {
    id,
    cx: rec.cx,
    cy: rec.cy,
    biome: rec.biome,
    terrain: Uint8Array.from(m.terrain),
    elev: Float32Array.from(m.elev),
    road,
    sites: sitesOf(m),
    marks,
    folk: folkOfRegion(s, id),
    town: t ? townId(t) : null,
  };
}
function chartTown(s, id) {
  const t = townById(s, id),
    rec = s.areas[id],
    m = mapOf(s, id),
    f = folkAt(s, t);
  return {
    id,
    name: t.name,
    at: townSpot(s, t, W / 2, H / 2), // its middle, on the map
    area: townArea(s, t),
    x: t.x,
    y: t.y,
    size: t.size,
    folk: { parts: f.parts, palette: f.palette, land: f.land, odd: f.odd },
    walled: !!rec.walled,
    ground: rec.ground || 0,
    terrain: Uint8Array.from(m.terrain),
    sites: sitesOf(m),
    buildings: buildingsOf(s, id).map((b) => ({
      id: b.id,
      x0: b.x0,
      y0: b.y0,
      x1: b.x1,
      y1: b.y1,
      kind: b.kind,
      great: b.great,
      door: b.door,
    })),
  };
}
const sheetName = (s) => s.realm || 'home';
// Each step gives how far it has got (0 to 1); at the end { regions: { id: chart }, towns: { id: chart }, settled }: the towns in the order they were founded.
function* chartWorld(s) {
  const c = deserialize(serialize(s)).state,
    w = c.world,
    regions = {},
    towns = {};
  for (let cy = 0; cy < w.rows; cy++)
    for (let cx = 0; cx < w.cols; cx++) {
      const id = regionId(c, cx, cy);
      ensureRegion(c, cx, cy);
      regions[id] = chartRegion(c, id);
      const t = regions[id].town;
      if (t && c.areas[t] && (c.areas[t].map || t === c.area)) towns[t] = chartTown(c, t);
      yield (cy * w.cols + cx + 1) / (w.cols * w.rows);
    }
  const settled = (c.towns || []).map(({ id, area, name, race, odd, cond }) => ({ id, area, name, race, odd, cond }));
  return { regions, towns, settled };
}

/* ---------- what is known ---------- */
const wholeMap = (s) => !!(s.mapped && s.mapped[sheetName(s)]);
/* known: what chartWorld gave. A town is founded with an eye to those that stand already (moretowns.js), so what the unvisited ones turn out to be depends on the way
   one goes. What the map says is kept with the world, a line for each town, and from then on it is so. */
function mapWhole(s, known) {
  (s.mapped = s.mapped || {})[sheetName(s)] = known.settled;
}

/* ---------- where things are on it ---------- */
// (in tiles of the country, from the home country's corner, as every place on the map is)
function regionSpot(s, id, fx, fy) {
  const o = regionOffset(s, s.areas[id]);
  return { x: fx + o.dx, y: fy + o.dy };
}
function townSpot(s, t, fx, fy) {
  return regionSpot(s, townArea(s, t), t.x - TOWN_R + fx / TOWN_SPAN, t.y - TOWN_R + fy / TOWN_SPAN);
}
/* How an area lies on the map: { x, y, k }, so that its point (fx, fy) is at (x + fx * k, y + fy * k). A house stands in its town, a level below ground under
   the door that leads down to it, whatever its own corner may be. */
function sheetOf(s, id, deep) {
  const rec = s.areas[id];
  if (!rec || deep > 40) return null;
  if (rec.kind === 'region') return Object.assign(regionSpot(s, id, 0, 0), { k: 1 });
  if (rec.kind === 'town') return Object.assign(townSpot(s, townById(s, id) || s.town, 0, 0), { k: 1 / TOWN_SPAN });
  if (rec.kind === 'house') {
    const base = s.areas[baseOf(id)] || rec,
      L = layoutOf(s, base),
      T = sheetOf(s, rec.town, (deep || 0) + 1);
    return T && { x: T.x + L.ox * T.k, y: T.y + L.oy * T.k, k: T.k / HS };
  }
  if (!rec.from) return null;
  const up = sheetOf(s, rec.from.area, (deep || 0) + 1),
    at = rec.entry || { x: W / 2, y: H / 2 },
    k = 1 / TOWN_SPAN;
  return (
    up && { x: up.x + (rec.from.x + 0.5) * up.k - (at.x + 0.5) * k, y: up.y + (rec.from.y + 0.5) * up.k - (at.y + 0.5) * k, k }
  );
}
// Where the traveller is, or the point (fx, fy) of the area they are in.
function onSheet(s, fx, fy) {
  const f = sheetOf(s, s.area),
    x = fx === undefined ? s.player.x + 0.5 : fx,
    y = fy === undefined ? s.player.y + 0.5 : fy;
  return f ? { x: f.x + x * f.k, y: f.y + y * f.k } : { x: 0.5, y: 0.5 };
}
// The town the traveller is in, on the street or in a house, or null.
const townAbout = (s) => {
  const rec = areaRec(s);
  return rec.kind === 'town' ? rec.id : rec.kind === 'house' ? rec.town : null;
};
export { chartRegion, chartTown, chartWorld, mapWhole, onSheet, sheetOf, townAbout, townSpot, wholeMap };
