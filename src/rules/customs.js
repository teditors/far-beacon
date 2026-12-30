/* How they live (commission 16; the words are in content/customs.js, what it looks like in view/folk/customs.js): each people's food, music, feasts, and way of burying its dead.
   Which is whose follows from the parts of a town's people (folk.js): feasts, music and mourning from the habits, the kitchen and the instrument from the skin, so a mixed people plays
   one parent's tune on the other's instrument. The days follow from the seed. Stored: t.feast and t.table, what you have done and on which day.

     customsOf(s, t)      { of (habits), food (the entry whose kitchen it is), plays (whose instrument) }
     feastOf(s, t, day)   the feast of that day, or null       feastNow(s, t)  { c, part } while it goes on; part: 'morning' | 'contest' | 'table' | 'walk' | 'dusk' | 'dance'
     nextFeast(s, t)      { c, days }                          burialNow(s, town)  { x, y, st } the grave and the corner by it, while somebody is buried
     customInfo, customUse   the page of a feast, a burial or a grave: what there is to do here (ui.js, section 'custom')
   Where the people stand is crowds.js's: this piece adds a feast and a burial to its CROWDS. */
import { C, FLOOR, W, idx, on, say, srand } from './core.js';
import { ACTIONS, HABITS, NOTES, RUMOURS, STRANGERS, TALK_MORE } from './hooks.js';
import { allTowns, areaRec, curTown, inTown, mapOf, townById } from './areas.js';
import { siteHere } from './map.js';
import { gainXp } from './progress.js';
import { among, lonely } from './conditions.js';
import { folkAt } from './folk.js';
import { CROWDS, corners, knot, nearCorner, withAges } from './crowds.js';
import { clockDay, clockHour, feel, hashOf, nowAt, peopleOf } from './residents.js';

const X = () => C.customs;
const keyOf = (t) => t.id || 'town';
const off = (s) => !!(s.off && s.off.customs);
const DAY = (s) => clockDay(s.time);
const within = (h, [a, b]) => h >= a && h < b;
const fill = (t, text, more) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (more && more[k] !== undefined ? more[k] : k === 'town' ? t.name : m));

function customsOf(s, t) {
  const f = folkAt(s, t),
    of = X().of;
  return { of: of[f.parts.habits], food: of[f.parts.skin], plays: f.parts.skin, id: f.parts.habits };
}
/* ---------- the days ---------- */
function feastOf(s, t, day) {
  if (off(s) || lonely(s, t)) return null;
  const every = X().every,
    at = day + Math.floor(hashOf(s.seed, keyOf(t), 'feast') * every * 2);
  return at % every ? null : customsOf(s, t).of.feasts[(at / every) % 2];
}
const partAt = (h) => {
  const H = X().hours;
  if (!within(h, H.all)) return null;
  for (const k of ['contest', 'table', 'walk', 'dance']) if (within(h, H[k])) return k;
  return h < 12 ? 'morning' : 'dusk';
};
function feastNow(s, t) {
  if (s.weather && s.weather.storm) return null;
  const part = partAt(clockHour(s.time)),
    c = part && feastOf(s, t, DAY(s));
  return c ? { c, part } : null;
}
function nextFeast(s, t) {
  const today = DAY(s),
    late = clockHour(s.time) >= X().hours.dance[0];
  for (let d = late ? 1 : 0; d < X().every; d++) {
    const c = feastOf(s, t, today + d);
    if (c) return { c, days: d };
  }
  return null;
}
// what has been done at this feast
const doneAt = (s, t) => {
  if (!t.feast || t.feast.day !== DAY(s)) return {};
  return t.feast;
};
const mark = (s, t, what, v) => (
  (t.feast = Object.assign({ day: DAY(s) }, doneAt(s, t))), (t.feast[what] = v === undefined ? 1 : v)
);

/* ---------- who stands where ----------
   The procession goes round the well, on a ring that touches the middle of no tile, so it meets nobody who stands about: `h` is how far out they walk, and
   the drawing takes them round (view/crowd.js). Everything else stands where four tiles meet, clear of the ring. */
const RING = 6.6,
  TS = 35 / 9;
const mid = (c) => Math.hypot(c.x + 0.5 - 18, c.y + 0.5 - 18);
CROWDS.unshift((s, area, out) => {
  const rec = s.areas[area],
    t = rec && rec.kind === 'town' && townById(s, area),
    now = t && feastNow(s, t);
  if (!now) return false;
  const day = DAY(s),
    many = X().sizes[t.size] || X().sizes.village,
    took = [],
    folk = [],
    near = corners(s, area)
      .filter((c) => mid(c) > 2.4)
      .map((c) => [mid(c) + hashOf(s.seed, area, day, c.x, c.y) * 0.8, c])
      .sort((a, b) => a[0] - b[0])
      .map((e) => e[1]),
    take = (d) => {
      const c = near.find((q) => took.every((e) => Math.max(Math.abs(e.x - q.x), Math.abs(e.y - q.y)) >= d));
      if (c) took.push(c);
      return c;
    },
    big = many > 20 ? 2 : 1,
    // the same things in the same places all day long
    contest = take(2),
    band = take(2),
    tables = [take(2), many > 14 && take(2), many > 30 && take(2)].filter(Boolean),
    food = [take(2), big > 1 && take(2)].filter(Boolean),
    turned = (c, ry, a, f, more) =>
      folk.push(nearCorner(c, a * Math.cos(ry) + f * Math.sin(ry), -a * Math.sin(ry) + f * Math.cos(ry), more)),
    // set lengthways or across, whichever way they face the middle
    faces = (c) => {
      const dx = 17.5 - c.x,
        dy = 17.5 - c.y;
      return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : dy > 0 ? 0 : Math.PI;
    },
    part = now.part;
  const stand = (c, kind, n) => c && out.stalls.push(nearCorner(c, 0, 0, { ry: faces(c), n: n || 0, kind }));
  stand(contest, 'contest');
  stand(band, 'band');
  tables.forEach((c, i) => stand(c, 'table', i));
  food.forEach((c, i) => stand(c, 'food', i));
  if (band && part !== 'morning' && part !== 'contest')
    for (const a of [-0.55, 0.55]) turned(band, faces(band), a, -0.55, { ry: faces(band), act: 'play' });
  for (const c of food) {
    turned(c, faces(c), 0.1, -0.85, { ry: faces(c), act: 'sell' });
    if (part !== 'walk') for (const a of [-0.5, 0.4]) turned(c, faces(c), a, 1.0, { ry: faces(c) + Math.PI, act: 'browse' });
  }
  if (part === 'contest' && contest)
    // round it, but open toward the middle of the square, so that one can see in
    for (let i = 0, n = Math.min(11, Math.round(many * 0.4)); i < n; i++) {
      const a = faces(contest) + 0.62 + ((i + 0.5) / n) * (Math.PI * 2 - 1.24);
      folk.push(nearCorner(contest, Math.sin(a) * 2.05, Math.cos(a) * 2.05, { ry: a + Math.PI, act: 'cheer' }));
    }
  if (part === 'table' || part === 'dusk')
    for (const c of tables)
      for (const side of [-1, 1])
        for (const a of [-1.05, -0.35, 0.35, 1.05])
          if (hashOf(day, c.x, c.y, side, a) < (part === 'table' ? 0.95 : 0.6))
            turned(c, faces(c), a, side * 0.74, { ry: faces(c) + (side > 0 ? Math.PI : 0), act: 'sit', h: 0.46, cup: 1 });
  if (part === 'walk') {
    const pairs = Math.min(9, Math.round(many * 0.26));
    for (let i = 0; i < pairs; i++)
      for (const w of [-0.36, 0.36]) {
        // four under the poles of what is carried, which is at 0, and the rest behind it
        const under = i < 2,
          a = under ? (i ? -0.1 : 0.1) : -(i + 0.4) * (1.25 / RING),
          r = RING + (under ? w * 1.7 : w);
        folk.push(Object.assign({ x: 18, y: 18, px: (Math.sin(a) * r) / TS, pz: (Math.cos(a) * r) / TS, ry: a + Math.PI / 2, act: under ? 'bear' : 'walk', h: r }, under ? { age: 'grown' } : {})); // prettier-ignore
      }
  }
  if (part === 'dance')
    for (let i = 0; i < 6 && folk.length < many * 0.8; i++) {
      const c = take(1.5);
      if (c) knot(c, 3 + (i % 3), hashOf(day, c.x, c.y), 1.05, 'dance', folk);
    }
  // and the rest stand about in twos and threes, looking on
  for (let c; folk.length < many && (c = take(1)); ) {
    const h = hashOf(area, day, c.x, c.y, 'knot'),
      n = h < 0.5 ? 2 : 3;
    knot(c, n, h, n > 2 ? 0.62 : 0.42, part === 'walk' && h < 0.4 ? 'cheer' : null, folk);
  }
  out.kind = 'feast';
  out.part = part;
  out.feast = now.c.id;
  out.steps = customsOf(s, t).of.dance;
  out.folk = withAges(s, area, day, folk);
  const h = clockHour(s.time);
  out.folk = out.folk.filter((q) => {
    const k = hashOf(q.seed, 'when');
    return (
      ['sell', 'play', 'walk', 'bear', 'sit'].includes(q.act) || (h >= X().hours.all[0] + k && h < X().hours.all[1] - (1 - k))
    );
  });
  return true;
});
// Those who live there come out for the best of it, all but who must mind a door.
HABITS.push({
  plan(s, town, p, d) {
    const t = townById(s, town);
    if (p.keeper || (p.job && p.job.id === 'watch') || !t || !feastOf(s, t, d)) return null;
    const H = X().hours,
      k = hashOf(p.seed, d, 'feast'),
      early = p.age === 'child' || p.age === 'old';
    return [
      [H.contest[0] + k * 0.3, H.contest[1], 'fair'],
      [H.walk[0] - 0.2 * k, H.walk[1] + 0.1, 'fair'],
    ].concat(early ? [] : [[H.dance[0] + 0.2 + k * 0.4, 22, 'fair']]);
  },
  word: (what) => (what === 'fair' ? 'at the feast' : null),
  where: (s, town, p, what) => (what === 'fair' ? { at: 'square', pose: 'stand' } : null),
});

/* ---------- burials ---------- */
// a grave of the town with a free corner beside it, the same all the time
const BY = { map: null, at: null };
function graveSide(s, town) {
  const m = mapOf(s, town);
  if (BY.map === m) return BY.at;
  const free = (x, y) => m.terrain[idx(x, y)] === FLOOR && !m.sites[idx(x, y)];
  let best = null;
  for (const k in m.sites) {
    if (m.sites[k].kind !== 'grave') continue;
    const x = k % W,
      y = Math.floor(k / W);
    // the corners of its own tile: the stone stands in the middle of that, two good steps off
    for (const [cx, cy] of [
      [x - 1, y],
      [x, y],
      [x - 1, y - 1],
      [x, y - 1],
    ]) {
      // prettier-ignore
      const n = [0, 1].reduce((a, i) => a + free(cx + i, cy) + free(cx + i, cy + 1), 0);
      if (n >= 3 && (!best || n > best.n)) best = { n, x: cx, y: cy, k: +k, gx: x, gy: y, st: m.sites[k] };
    }
  }
  BY.map = m;
  return (BY.at = best);
}
function burialNow(s, town) {
  const t = townById(s, town),
    F = X().funeral;
  if (off(s) || !t || lonely(s, t) || (s.weather && s.weather.storm) || !within(clockHour(s.time), F.hours)) return null;
  const day = DAY(s);
  if (day % F.every !== Math.floor(hashOf(s.seed, town, 'burial') * F.every) || feastOf(s, t, day)) return null;
  return graveSide(s, town);
}
CROWDS.unshift((s, area, out) => {
  const rec = s.areas[area],
    g = rec && rec.kind === 'town' && burialNow(s, area);
  if (!g) return false;
  const folk = [],
    n = 7;
  for (let i = 0; i < n; i++) {
    // two short rows, all looking at the stone
    const row = i > 3 ? 1 : 0,
      a = Math.atan2(g.gx - g.x - 0.5, g.gy - g.y - 0.5),
      side = (i - (row ? 5 : 1.5)) * 0.62,
      back = -0.35 - row * 0.75;
    folk.push(
      nearCorner(g, side * Math.cos(a) + back * Math.sin(a), -side * Math.sin(a) + back * Math.cos(a), { ry: a, act: 'mourn' }),
    );
  }
  out.kind = 'burial';
  out.folk = withAges(s, area, DAY(s), folk);
  return true;
});

/* ---------- what you may do ---------- */
const closeTo = (s, g) => Math.max(Math.abs(g.gx - s.player.x), Math.abs(g.gy - s.player.y)) <= 3;
// what there is here: { kind: 'grave' | 'burial' | 'feast', t, ... }
function customHere(s) {
  if (off(s) || s.over || s.combat || !inTown(s) || areaRec(s).kind !== 'town') return null;
  const t = curTown(s),
    st = siteHere(s),
    g = burialNow(s, keyOf(t));
  if (g && closeTo(s, g)) return { kind: 'burial', t, st: g.st };
  if (st && st.kind === 'grave') return { kind: 'grave', t, st };
  const now = feastNow(s, t);
  return now && { kind: 'feast', t, c: now.c, part: now.part };
}
// how it is put when there is somebody to name: one of those who live here
const someone = (s, t) => {
  const l = peopleOf(s, keyOf(t)).filter((p) => p.age === 'grown' && !p.keeper);
  return (l.length ? l[DAY(s) % l.length] : peopleOf(s, keyOf(t))[0] || { name: 'somebody' }).name;
};
const dishOf = (s, t, salt) => {
  const l = customsOf(s, t).food.food;
  return l[Math.floor(hashOf(s.seed, keyOf(t), DAY(s), salt || '') * l.length)];
};
const cap = (q) => q[0].toUpperCase() + q.slice(1);
const joins = (l) => l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1];
function customInfo(s) {
  const H = customHere(s);
  if (!H) return null;
  const { t, c } = H,
    me = customsOf(s, t),
    done = doneAt(s, t),
    opt = [];
  if (H.kind !== 'feast') {
    const q = H.kind === 'grave' ? X().grave : X().mourn;
    if (H.kind === 'grave' ? H.st.stood !== DAY(s) : !done.mourned) opt.push(Object.assign({ id: 'stand' }, q));
    return {
      title: H.kind === 'grave' ? H.st.name : 'A burial',
      note: null,
      text: H.kind === 'grave' ? [H.st.text, me.of.dead.line] : [me.of.dead.seen],
      options: opt,
    };
  }
  const h = X().hours,
    w = (k) => {
      const f = (n) => ((Math.floor(n) + 11) % 12) + 1;
      return h[k][0] < 12 ? 'at ten in the morning' : 'at ' + f(h[k][0]) + (h[k][0] % 1 ? '.30' : '');
    };
  if (H.part === 'contest' && !done.tried) opt.push(Object.assign({ id: 'contest' }, pick3(c.contest)));
  if ((H.part === 'table' || H.part === 'dusk') && !done.ate) opt.push(Object.assign({ id: 'table' }, X().table.feast));
  if (H.part === 'walk' && !done.walked) opt.push(Object.assign({ id: 'walk' }, pick3(c.walk)));
  if (['table', 'dusk', 'dance'].includes(H.part) && !done.sang) opt.push(Object.assign({ id: 'song' }, pick3(me.of.song)));
  return {
    title: cap(c.name),
    note: 'There is a contest ' + w('contest') + ', the long table ' + w('table') + ', the procession ' + w('walk') + ', and dancing from ' + w('dance').slice(3) + '.', // prettier-ignore
    text: [fill(t, H.part === 'dance' ? c.eve : c.dawn), 'On the table there is ' + joins(me.food.food.map((d) => d.name)) + '.'],
    options: opt,
  };
}
const pick3 = ({ label, go, note }) => ({ label, go, note });
// a meal in company: warm, watered, and a little better for it; there is no hunger in this world
function supper(s, minutes) {
  const p = s.player;
  among(s, minutes);
  if (s.over) return;
  p.water = Math.max(p.water, 90);
  p.stamina = Math.min(100, p.stamina + 40);
  p.hp = Math.min(p.hpMax, p.hp + Math.ceil(p.hpMax * X().gain.table));
}
function customUse(s, id) {
  const H = customHere(s),
    I = customInfo(s);
  if (!H || !I.options.some((o) => o.id === id)) return false;
  const { t, c } = H,
    me = customsOf(s, t),
    G = X().gain,
    name = someone(s, t),
    tell = (text, tone) => say(s, fill(t, text, { name, who: H.st ? H.st.name : '' }), tone);
  if (id === 'stand') {
    const burial = H.kind === 'burial';
    if (burial) mark(s, t, 'mourned');
    else H.st.stood = DAY(s);
    among(s, burial ? 30 : 10);
    if (s.over) return true;
    tell(me.of.dead.stand);
    if (burial) for (const p of peopleOf(s, keyOf(t))) feel(s, p, 1);
    return true;
  }
  if (id === 'contest') {
    const won = srand(s) < G.chance;
    mark(s, t, 'tried', won ? 2 : 1);
    among(s, 60);
    if (s.over) return true;
    tell(won ? c.contest.win : c.contest.lose, won ? 'good' : '');
    const g = won ? G.won : G.tried;
    s.player.coin += g.gold;
    if (g.gold) say(s, 'You are given ' + g.gold + ' coin.', 'good');
    gainXp(s, g.xp);
  } else if (id === 'table') {
    mark(s, t, 'ate');
    supper(s, 30);
    if (!s.over) tell(dishOf(s, t, 'long').text, 'good');
  } else if (id === 'walk') {
    mark(s, t, 'walked');
    among(s, 30);
    if (!s.over) tell(c.walk.text), gainXp(s, 5);
  } else if (id === 'song') {
    mark(s, t, 'sang');
    among(s, 15);
    if (!s.over) tell(me.of.song.text);
  }
  if (!s.over && !t.feast.liked) {
    t.feast.liked = 1;
    for (const p of peopleOf(s, keyOf(t))) feel(s, p, 1);
  }
  return true;
}
ACTIONS.push((s, st, a) => {
  const H = customHere(s);
  if (!H) return; // (there may be nothing left to do: then it is only something to read)
  a.push({
    id: 'townAsk',
    section: 'custom',
    label: H.kind === 'feast' ? cap(H.c.name) : H.kind === 'burial' ? 'A burial' : 'The grave of ' + H.st.name,
    hint: H.kind === 'feast' ? 'see what goes on' : 'stand a while',
  });
});
/* Asked to table: whoever is at supper at home and likes you a little asks you to sit down; one supper a day in a town. */
TALK_MORE.push({
  options(s, p, lv) {
    if (off(s) || lv < 2) return [];
    const t = townById(s, p.town);
    if (!t || t.table === DAY(s) || nowAt(s, p).doing !== 'meal' || areaRec(s).kind !== 'house') return [];
    const { label, go, note } = X().table;
    return [{ id: 'supper', label, go, note: 'There is ' + dishOf(s, t, p.home).name + '. ' + note }];
  },
  use(s, p, id) {
    if (id !== 'supper') return null;
    const t = townById(s, p.town),
      d = dishOf(s, t, p.home);
    t.table = DAY(s);
    supper(s, 30);
    for (const q of p.kin) feel(s, q, q === p ? 2 : 1);
    return fill(t, d.text, { name: p.name });
  },
});

/* ---------- said of it ---------- */
on('did', (s) => {
  if (off(s) || s.over || !inTown(s) || areaRec(s).kind !== 'town') return;
  const t = curTown(s),
    now = feastNow(s, t);
  if (now) {
    const d = doneAt(s, t),
      eve = now.part === 'dance';
    if (eve ? d.eve : d.dawn) return;
    mark(s, t, eve ? 'eve' : 'dawn');
    return void say(s, fill(t, eve ? now.c.eve : now.c.dawn), 'good');
  }
  const g = burialNow(s, keyOf(t));
  if (g && closeTo(s, g) && !doneAt(s, t).seen) mark(s, t, 'seen'), say(s, customsOf(s, t).of.dead.seen);
});
// on the road and in the next town, some days before
const soon = (s) =>
  allTowns(s)
    .map((t) => ({ t, n: nextFeast(s, t) }))
    .filter((e) => e.n && e.n.days <= X().soon);
const heard = (s, { t, n }) => ((s.heardFeasts = s.heardFeasts || {})[keyOf(t)] = DAY(s) + n.days);
function tellOf({ t, n }, die) {
  const l = [n.c.road].concat(X().road),
    text = fill(t, l[Math.floor(die * l.length)], { when: X().when[n.days], feast: n.c.name });
  return '"' + text.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase()) + '"';
}
RUMOURS.push((s, out) => {
  if (off(s)) return;
  const here = inTown(s) ? keyOf(curTown(s)) : null;
  for (const e of soon(s)) if (keyOf(e.t) !== here) out.push(() => (heard(s, e), tellOf(e, srand(s))));
});
// whoever sits at a fire in the wilds has come from somewhere: they tell of the soonest, and it is in your notebook
const nearest = (s) => (off(s) ? null : soon(s).sort((a, b) => a.n.days - b.n.days)[0]);
STRANGERS.push((s) => {
  const e = nearest(s);
  return e ? tellOf(e, hashOf(s.seed, s.area, DAY(s), 'told')) : null;
});
on('did', (s, ev) => {
  const st = ev.id === 'move' && !s.over && siteHere(s);
  if (!st || st.kind !== 'wayfarer' || st.gone) return;
  const e = nearest(s);
  if (e) heard(s, e);
});
NOTES.push((s) => {
  if (off(s)) return [];
  const l = Object.entries(s.heardFeasts || {})
    .map(([id, day]) => ({ t: townById(s, id), day }))
    .filter((e) => e.t && e.day >= DAY(s) && feastOf(s, e.t, e.day));
  return l.length
    ? [{ label: 'Feasts to come', text: l.map((e) => cap(X().when[e.day - DAY(s)] || 'soon') + ': ' + feastOf(s, e.t, e.day).name + ', in ' + e.t.name + '.').join(' ') }] // prettier-ignore
    : [];
});
export { burialNow, customInfo, customUse, customsOf, dishOf, feastNow, feastOf, nextFeast };
