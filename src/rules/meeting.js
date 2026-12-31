/* Towns of two peoples (commission 15), from content/mixing.js. Where a hybrid race lives, the peoples of both parents
   have married: in a world made since, any two may (folk.js mixes them). The other ways of meeting are something that happened to a town, whatever its race, and
   are written in its record as it is founded: t.how ('conquest', 'trade', 'ruins') and t.other, the second people's id. Both peoples
   live in this world, so that a traveller may know them apart before meeting them together.
     folkAt(s, t).how and .two { id, name, palette }   what the view builds from (view/folk/meeting.js)
   People speak of it when asked about their ways, by turns with their own few things; the elder tells how it came about. */
import { C, byId, on, stream } from './core.js';
import { FOLK_MORE, SETTLERS, SKETCHERS, TALK_MORE, TOWN_MAKERS } from './hooks.js';
import { townById } from './areas.js';
import { cultureFits, folkAt, landOf, townLand, worldFolk } from './folk.js';
import { bare, forPeople, forTown, palettesOf } from './palettes.js';
import { stopOf } from './tour.js';
import { makeItem } from './items.js';

const M = () => C.mixing;
const WAYS = ['marriage', 'conquest', 'trade', 'ruins'];
const pickOf = (r, a) => a[Math.floor(r() * a.length) % a.length];

SKETCHERS.push((seed, world) => (world.mixed = 1)); // (a world made before has none written)

/* ---------- which towns ---------- */
SETTLERS.push((s, t) => {
  const gen = s.gen || {};
  if (gen.how) (t.how = gen.how), (t.other = gen.folk.split('*')[1]); // (as the new world screen asked)
  const stop = stopOf(s, t);
  if (stop) return void (stop.how && stop.how !== 'marriage' && ((t.how = stop.how), (t.other = stop.other))); // (tour.js)
  if (!s.world.mixed || t.odd || gen.folk) return;
  const f = folkAt(s, t);
  if (f.mixed) return; // (a marriage already)
  const r = stream(s.seed, 'folk:met:' + (t.id || 'town'));
  if (r() >= M().chance) return;
  const S = Object.entries(M().shares);
  let x = r() * S.reduce((a, [, n]) => a + n, 0);
  const how = S.find(([, n]) => (x -= n) < 0)[0],
    land = f.land,
    others = worldFolk(s).list.filter((id) => id !== f.parts.bones && cultureFits(id, land));
  if (!others.length) return;
  t.how = how;
  t.other = pickOf(r, others);
});
// whatever is known of a town's people, and how they met
FOLK_MORE.push((s, t, f, W) => {
  const gen = s.gen || {},
    how = f.mixed ? (s.world && s.world.mixed ? 'marriage' : null) : t.how,
    id = f.mixed ? f.parts.skin : t.other;
  if (!how || !id || !W.of[id]) return;
  f.how = how;
  f.two = { id, name: 'the ' + W.of[id].name, palette: forTown(s, forPeople(s, gen.palette || W.of[id].palette, id), t) };
  if (!f.mixed && bare(f.two.palette) === bare(f.palette) && how !== 'marriage') {
    // two peoples of one palette would be hard to tell apart: the second wears its next one
    const P = palettesOf(s).map((p) => p.id);
    f.two.palette = forTown(s, forPeople(s, P[(P.indexOf(bare(f.palette)) + 1) % P.length], id), t);
  }
  f.one = 'the ' + W.of[f.parts.bones].name;
  f.seen = filled(f, M().ways[how].seen);
  f.says = (p, day) => says(f, p, day);
});

/* ---------- a market of two peoples has more to sell ---------- */
function market(s, t) {
  if (t.how !== 'trade' || !t.stock) return;
  const r = stream(s.seed, 'folk:market:' + (t.id || 'town'));
  for (let i = 0; i < M().stock; i++)
    t.stock.push(
      makeItem(s, pickOf(r, ['cloak', 'boots', 'framepack', 'spyglass', 'tonic', 'draught', 'salve', 'rope']), null, null, true),
    );
}
on('worldBorn', (s) => market(s, s.town));
TOWN_MAKERS.push((s, t) => market(s, t));

/* ---------- what is said of it ---------- */
const pairOf = (f) => [f.parts.bones, f.two.id].sort().join('+');
const filled = (f, text) =>
  text
    .replace(/\{one\}/g, f.one)
    .replace(/\{two\}/g, f.two.name)
    .replace(/\{thing\}/g, M().things[pairOf(f)] || '')
    .replace(/(^|[.:] |")the /g, '$1The ');
const meetingOf = (s, t) => {
  const f = t && folkAt(s, t);
  return f && f.how ? { f, way: M().ways[f.how] } : null;
};
// What one of them says of it, asked about their ways (folk.js): every other day; in a conquest it depends on whom one asks.
const holds = (f, p) => f.how === 'conquest' && (p.keeper === 'elder' || (p.job && p.job.id === 'watch') || p.seed % 3 === 0);
function says(f, p, day) {
  if ((p.seed + day) % 2) return null;
  const w = M().ways[f.how],
    l = holds(f, p) ? w.other : w.says;
  return filled(f, l[((p.seed >> 1) + (day >> 1)) % l.length]);
}
TALK_MORE.push({
  options: (s, p) =>
    p.keeper === 'elder' && meetingOf(s, townById(s, p.town)) ? [Object.assign({ id: 'askMet' }, M().ask)] : [],
  use(s, p, id) {
    const m = id === 'askMet' && meetingOf(s, townById(s, p.town));
    return m ? filled(m.f, m.way.elder) : null;
  },
});
export { WAYS as MEETINGS, holds as holdsWithTwo, pairOf };
