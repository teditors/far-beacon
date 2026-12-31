/* What a people leaves on its land (commission 17; content/marks.js): stones, posts and benches of its own making along its roads and out in its fields, an old
   house from long ago, and, far from any town, its one wonder. So one knows whose country this is before one has met anybody, and sees when it changes.

   Nothing of it is in the save: where they stand follows from the seed, from whose land it is, and from what else stands there (marksOf), as a house's furniture does. They stand only in worlds made since (world.marks).
   The view draws them as it does any other place on the land (terrain.js), and keeps one out of what is solid (run.js). */
import { C, W, H, byId, idx, on, say, stream } from './core.js';
import { areaRec, mapOf, outdoorRec, regionId, sketchOf, townInRegion, wrap } from './areas.js';
import { NOTES, RUMOURS, SWITCHES } from './hooks.js';
import { tourPlan } from './tour.js';
import { folkAt, folkOfLand, worldFolk } from './folk.js';

const X = () => C.marks;
SWITCHES.push(['marks', 'What a people leaves on its land (new worlds)']);
on('worldBorn', (s) => {
  if (!(s.off && s.off.marks)) s.world.marks = 1;
});
const marksOn = (s) => !!(s.world && s.world.marks) && !(s.off && s.off.marks) && !s.realm;

/* Whose land a region is: of the people of its town, or of those who like such a land best. */
function folkOfRegion(s, id) {
  const rec = s.areas[id],
    t = townInRegion(s, id),
    f = t ? folkAt(s, t, true) : folkOfLand(s, byId(C.biomes, rec.biome));
  return { id: f.parts.bones, palette: f.palette, other: f.parts.skin };
}

/* ---------- the wonders ---------- */
let kept = {};
/* Which region has which people's wonder: { region id: people }. Far from the first country and from towns, one to a region. */
function wondersOf(s) {
  const key = [s.seed, s.world.tour ? 1 : 0, (s.gen && s.gen.folk) || '', s.world.cols, s.world.rows].join();
  if (kept.key === key) return kept.all;
  if (s.world.tour) {
    // on the Grand Tour each has its own, in the wild country beside their town (tour.js)
    const out = {};
    for (const [id, c] of Object.entries(tourPlan(s.seed, s.world).cells))
      if (c.wonder && X().peoples[c.wonder]) out[id] = c.wonder;
    kept = { key, all: out };
    return out;
  }
  const all = {},
    w = s.world,
    r = stream(s.seed, 'wonders'),
    spots = [];
  for (let cy = 0; cy < w.rows; cy++)
    for (let cx = 0; cx < w.cols; cx++) {
      const id = regionId(s, cx, cy),
        q = sketchOf(s, cx, cy),
        biome = q && byId(C.biomes, q.biome),
        roll = r();
      if (!biome || biome.sea || (cx === w.home.cx && cy === w.home.cy)) continue;
      const near = (n, a, b) => Math.min(wrap(a - b, n), wrap(b - a, n)),
        d = Math.max(near(w.cols, cx, w.home.cx), near(w.rows, cy, w.home.cy));
      spots.push({ id, of: folkOfLand(s, biome).id, d: d + roll });
    }
  spots.sort((a, b) => b.d - a.d);
  const list = worldFolk(s)
    .list.slice()
    .filter((id) => X().peoples[id]);
  let sure = !spots.length;
  for (const of of list) {
    const yes = r() < X().wonder || !sure;
    if (!yes) continue;
    // in their own land if there is any left, else wherever there is room
    const at = spots.findIndex((q) => q.of === of && !all[q.id]),
      any = spots.findIndex((q) => !all[q.id]),
      q = spots[at >= 0 ? at : any];
    if (q) (all[q.id] = of), (sure = true);
  }
  kept = { key, all };
  return all;
}

/* ---------- where they stand ---------- */
// how uneven the land is about a tile, as far as a wonder reaches and a good look at it: least on a plain
function lie(m, x, y) {
  let sum = 0;
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const a = Math.max(0, Math.min(W - 1, x + i)),
        b = Math.max(0, Math.min(H - 1, y + j));
      sum += Math.abs(m.elev[idx(a, b)] - m.elev[idx(x, y)]);
    }
  return sum / 49;
}
const MADE = new WeakMap(); // the region's own sites -> its marks
const STAY = ['town', 'hamlet', 'vault', 'beacon', 'spring', 'stone', 'den', 'well', 'ruin']; // what is there from the beginning, and the marks keep away from
const dry = (t) => t !== 2 && t < 4;
function marksOf(s, id) {
  if (!marksOn(s)) return {};
  const rec = s.areas[id],
    m = rec && rec.kind === 'region' && mapOf(s, id);
  if (!m || !m.sites) return {};
  const key = s.seed + '|' + Object.keys(m.sites).join(),
    had = MADE.get(m.sites);
  if (had && had.key === key) return had.out;
  const out = {},
    f = folkOfRegion(s, id),
    P = X().peoples[f.id],
    Q = X().peoples[f.other] || P,
    r = stream(s.seed, 'marks:' + id),
    taken = [];
  for (const k in m.sites) {
    const kind = m.sites[k].kind;
    if (STAY.includes(kind) && !m.sites[k].slab)
      taken.push([k % W, Math.floor(k / W), kind === 'town' || kind === 'hamlet' ? 5 : 2]);
  }
  const clear = (x, y, wide) =>
    taken.every(([a, b, d]) => Math.max(Math.abs(a - x), Math.abs(b - y)) >= d + wide) &&
    [-wide, 0, wide].every((i) => [-wide, 0, wide].every((j) => dry(m.terrain[idx(x + i, y + j)])));
  const road = (x, y) => !!(m.road && m.road[idx(x, y)]),
    byRoad = (x, y) => !road(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => road(x + i, y + j)); // prettier-ignore
  // the wonder first: the emptiest place in the country, on level ground if there is any
  const great = X().peoples[wondersOf(s)[id]];
  if (great) {
    let best = null;
    for (let y = 5; y < H - 5; y++)
      for (let x = 5; x < W - 5; x++) {
        if (!clear(x, y, 1) || [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => road(x + i, y + j)))) continue;
        const free = Math.min(8, ...taken.map(([a, b, d]) => Math.hypot(a - x, b - y) - d)),
          score = Math.min(5, free) - (m.terrain[idx(x, y)] ? 1.5 : 0) + r() * 0.5 - lie(m, x, y) * 60;
        if (!best || score > best.score) best = { score, x, y };
      }
    if (best) {
      out[idx(best.x, best.y)] = Object.assign(
        { kind: 'wonder', of: wondersOf(s)[id], ry: (Math.floor(r() * 8) * Math.PI) / 4 },
        great.wonder,
      );
      taken.push([best.x, best.y, 4]);
    }
  }
  // everything else, wherever there is room for it, the ones for the road beside the road
  const spots = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) spots.push([r(), x, y]);
  spots.sort((a, b) => a[0] - b[0]);
  const set = (mark, kind, of) => {
    for (const [, x, y] of spots) {
      const to = byRoad(x, y);
      if ((mark.by === 'road') !== !!to || road(x, y) || !clear(x, y, 0)) continue;
      out[idx(x, y)] = Object.assign({}, mark, { kind, of, ry: to ? Math.atan2(to[0], to[1]) : r() * 6.28 });
      taken.push([x, y, X().apart]);
      return true;
    }
    return false;
  };
  if (r() < X().ruins) set(P.ruin, 'oldhouse', f.id);
  const n = X().perRegion - Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const of = i % 3 === 2 ? f.other : f.id, // (of a mixed people, a third from the other side)
      list = (of === f.id ? P : Q).marks;
    set(list[(i + Math.floor(r() * 2)) % list.length], 'mark', of);
  }
  for (const k in out) out[k].palette = out[k].kind === 'wonder' ? worldFolk(s).of[out[k].of].palette : out[k].of === f.id ? f.palette : worldFolk(s).of[out[k].of].palette; // prettier-ignore
  for (const k in out) if (m.sites[k]) delete out[k]; // (what has come since stands where it was: a camp, a siege)
  MADE.set(m.sites, { key, out });
  return out;
}
// the one the traveller stands by, or null
const landmarkHere = (s) => {
  const rec = areaRec(s);
  return rec.kind === 'region' ? marksOf(s, rec.id)[idx(s.player.x, s.player.y)] || null : null;
};

// Told the first time you come to one of its kind (s.marked: the ids)
on('did', (s, d) => {
  if (d.id !== 'move' || s.over || !marksOn(s)) return;
  const q = landmarkHere(s);
  if (!q || (s.marked && s.marked.includes(q.id))) return;
  (s.marked = s.marked || []).push(q.id);
  say(s, q.says, q.kind === 'wonder' ? 'good' : undefined);
});
// People know of the wonders, and which way they lie
const dirs = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
function toward(s, id) {
  const w = s.world,
    here = outdoorRec(s),
    to = id.match(/r(-?\d+)_(-?\d+)$/);
  if (!here || here.cx === undefined || !to) return null;
  const near = (d, n) => (d > n / 2 ? d - n : d < -n / 2 ? d + n : d),
    dx = near(+to[1] - here.cx, w.cols),
    dy = near(+to[2] - here.cy, w.rows);
  return !dx && !dy ? 'here' : dirs[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
}
RUMOURS.push((s, out) => {
  if (!marksOn(s)) return;
  for (const [id, of] of Object.entries(wondersOf(s))) {
    const q = X().peoples[of].wonder;
    if ((s.marked || []).includes(q.id)) continue;
    out.push(() => {
      const way = toward(s, id);
      return way === 'here' || !way ? 'You are not far from ' + q.name + '. You will not miss it.' : 'If you like to look at things, there is ' + q.name + ', to the ' + way + ' of here. It is a day’s walk, and nobody has been sorry.'; // prettier-ignore
    });
  }
});
NOTES.push((s) =>
  marksOn(s) && s.marked
    ? Object.values(wondersOf(s))
        .map((of) => X().peoples[of].wonder)
        .filter((q) => s.marked.includes(q.id))
        .map((q) => ({ label: q.name[0].toUpperCase() + q.name.slice(1), text: q.says }))
    : [],
);
export { marksOf, landmarkHere, wondersOf, marksOn, folkOfRegion };
