/* The sketchbook (commission 17): a page for each building, wonder and people one has stood before. It fills by looking, with nothing to press: whoever
   comes near enough has drawn it. It is no list to complete, and nowhere says how much is left. It belongs to the world, and whoever is sent after you
   goes on with it.
   In the save, only what was seen: s.sketches = [[what, place, time, who]...], drawn afresh by view/sketchbook.js each time a page is turned to. what:
     b:<building>:<people>   a great building or one of the other kinds (content/halls.js, content/works), in the town `place`
     h:<people>              one of their houses (the inn), in the town `place`
     p:<people>              one of them
     m:<mark>                what they leave on their land (content/marks.js), in the region `place`
     d:<theme>               what they have under their town (content/folkdeeps.js), in the dungeon `place` */
import { C, W, byId, on, say } from './core.js';
import { areaRec, curTown, townById, townId } from './areas.js';
import { cultureOf, folkAt, worldFolk } from './folk.js';
import { buildingsOf } from './houses.js';
import { marksOf } from './marks.js';
import { hallOf } from './storeys.js';
import { peopleIn } from './residents.js';
import { themeById } from './deeps.js';

const X = () => C.sketchbook;
const has = (s, k) => (s.sketches || []).some((e) => e[0] === k);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// what there is to draw from here, that is not in the book yet: [what, place], or null
function sight(s) {
  const rec = areaRec(s),
    { x, y } = s.player;
  if (rec.kind === 'town') {
    const t = curTown(s),
      f = folkAt(s, t),
      id = townId(t);
    if ((s.townCulture || {}).rare === 'unfallen') return null; // (theirs is another story)
    for (const b of buildingsOf(s, id)) {
      const what = b.great ? 'b:' + b.great + ':' + f.id : b.kind === 'inn' ? 'h:' + f.id : null;
      if (!what || has(s, what)) continue;
      const far = Math.max(b.x0 - x, x - b.x1, b.y0 - y, y - b.y1);
      if (far <= (b.great ? 3 : 2)) return [what, id];
    }
    const who = 'p:' + f.id;
    if (!has(s, who) && peopleIn(s, id).some((q) => q.w.awake && q.p.age !== 'child' && Math.max(Math.abs(q.w.x - x), Math.abs(q.w.y - y)) <= 2)) return [who, id]; // prettier-ignore
    return null;
  }
  if (rec.kind === 'deep') {
    const d = (s.deeps || []).find((q) => q.id === rec.deep);
    return d && d.quiet && !has(s, 'd:' + d.theme) ? ['d:' + d.theme, d.id] : null;
  }
  const out = rec.kind === 'region' ? rec : null;
  if (!out) return null;
  const all = marksOf(s, out.id);
  for (const k in all) {
    const q = all[k],
      far = Math.max(Math.abs((k % W) - x), Math.abs(Math.floor(k / W) - y));
    if (far <= (q.kind === 'wonder' ? 4 : 1) && !has(s, 'm:' + q.id)) return ['m:' + q.id, out.id];
  }
  return null;
}
on('did', (s, d) => {
  if (d.id !== 'move' || s.over || s.combat || s.moment || !s.player) return;
  const q = sight(s);
  if (!q) return;
  s.sketches = s.sketches || [];
  s.sketches.push([q[0], q[1], Math.floor(s.time), s.char ? s.char.name : '']);
  const page = pageOf(s, s.sketches[s.sketches.length - 1]);
  if (!page) return;
  const l = X().drawn;
  say(s, l[(s.sketches.length - 1) % l.length].replace('{name}', page.name).replace('{Name}', cap(page.name)));
});

// the people of a page by the id folkAt gives them: 'burghers', or 'burghers*domes' for a mixed one
function peopleName(s, id) {
  const [a, b] = id.split('*'),
    of = worldFolk(s).of;
  return !of[a] ? 'somebody' : b && of[b] ? 'the ' + of[a].first + of[b].last : 'the ' + of[a].name;
}
function markById(id) {
  for (const of in C.marks.peoples) {
    const P = C.marks.peoples[of],
      q = [...P.marks, P.ruin, P.wonder].find((m) => m.id === id);
    if (q) return Object.assign({ of }, q);
  }
  return null;
}
/* A page: { kind, id, folk, place, name, line, where }, or null if it can no longer be told what it was. */
function pageOf(s, e) {
  const [what, place, time, who] = e,
    [k, id, folk] = what.split(':'),
    B = X(),
    p = { what, kind: k, id, folk: folk || id, place, time },
    named = (t) => t.replace('{people}', peopleName(s, p.folk));
  let at = '';
  if (k === 'b') {
    const h = hallOf(id);
    if (!h) return null;
    (p.name = B.outside[id] || h.name), (p.line = h.says);
  } else if (k === 'h' || k === 'p') {
    const [a, b] = p.folk.split('*'),
      c = cultureOf(a),
      q = b ? cultureOf(b) : c;
    if (!c || !q) return null;
    p.name = named(k === 'h' ? B.inn : B.people);
    p.line = k === 'h' ? cap(q.seen) + '.' : cap(peopleName(s, p.folk)) + ': known by ' + q.known + '. ' + c.manner;
  } else if (k === 'm') {
    const m = markById(id);
    if (!m) return null;
    Object.assign(p, { name: m.name, line: m.says, folk: m.of });
  } else if (k === 'd') {
    const d = (s.deeps || []).find((q) => q.id === place),
      th = themeById(id);
    if (!d || !th) return null;
    Object.assign(p, { name: d.name, line: th.text, folk: th.of });
    const t = townById(s, d.area);
    at = B.below.replace('{place}', t ? t.name : '');
  } else return null;
  if (!at) {
    const t = townById(s, place),
      rec = s.areas[place],
      b = rec && byId(C.biomes, rec.biome);
    at = t ? t.name : b ? b.name : '';
  }
  const m = (((time + 360) % 1440) + 1440) % 1440,
    hour = B.hours.find(([to]) => m / 60 < to) || B.hours[0];
  p.where =
    B.at.replace('{place}', at).replace('{day}', Math.floor((time + 360) / 1440) + 1).replace('{hour}', hour[1]) +
    (who && s.char && who !== s.char.name ? B.by.replace('{who}', who) : ''); // prettier-ignore
  return p;
}
const bookOf = (s) => (s.sketches || []).map((e) => pageOf(s, e)).filter(Boolean);

export { bookOf, markById, pageOf, sight };
