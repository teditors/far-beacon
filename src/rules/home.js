/* A home (commission 13): a place on the land made your own, step by step. Content: content/home.js. Switch: `home`.

   A home lies over a tile and changes nothing on it: a spring is still a spring, a cave can still be searched, and
   nobody is ever stopped by it. It earns nothing while you stand in it. What it gives, it gives on the way: a night in it
   makes the next day out easier, and its window shows in the dark when you come back.
   Nothing here runs while you are away: what has gone on is worked out when you come in at the door.

   Here: where it may stand, the first three steps, the shelf, the light, going out and coming in. What is added after that,
   moving to another place, and graves are in homeparts.js, which hangs itself on the lists below (PAGES, MORE, USES, BUILT, COMING).

   Kept in s.homes (it belongs to the world, so the next traveller finds it as it was left), the first being home. The others
   are places you have lived in: they keep all that is in them, and shelter you, but no lamp burns there.
     id, area, i       where it stands                name    what it is called            by, since  who made it, and when
     parts             the steps done, by id: { t, mat } when, and what was brought (by need) that the look goes by
     laid              what has been brought toward the next step, by step and need
     shelf             [{ item, day, from }]: things put up, with the region each came from       been  regions they came from
     left              when you last went out of the door (none while you are in it)       trips   how often you have come back
     lit               the trip on which the window was last seen from afar      last    what you found when you came in
     site              the kind of place it stands by (a cave, a spring), or ''
     high              1 on a hill: its light shows further
     told              away lines that are said once                              owner, who   which traveller lives there, by number and name
     store, ripe, looked, mended, graves, went, fell   (homeparts.js)
   And s.fresh = { until, bed }: a night at home behind you.   s.stopped = 'area:tile': where you last stopped to look about.
   Things you find carry where they came from: item.got = [region, day]. */
import { C, H, TERR, W, biomeOf, byId, clock, on, say, stream } from './core.js';
import { homePos, inOverworld, localPos, outdoorRec, townInRegion, inTownBlock, worldPos } from './areas.js';
import { itemName } from './items.js';
import { ACTIONS, GUIDES, HEARTHS, LAST_ACTIONS, NOTES, SHELTERS, SWITCHES } from './hooks.js';
import { dirFrom, here, terrainInfo } from './map.js';
import { blindBy } from './astray.js';
import { climate } from './perils.js';
import { gainXp } from './progress.js';
import { regionName } from './regionrares.js';
import { SOURCES } from './stats.js';
import { advance } from './systems.js';
import { rumour } from './townlife.js';

SWITCHES.push(['home', 'A home']);
const X = () => C.home;
const off = (s) => !!(s.off && s.off.home);
const homeOf = (s) => (!off(s) && s.homes && s.homes[0]) || null;
const placesOf = (s) => (off(s) ? [] : s.homes || []);
// The place of yours you stand in, whether you live there now or not.
const homeHere = (s) => placesOf(s).find((h) => h.area === s.area && h.i === here(s)) || null;
const livesIn = (s, h) => !!h && h === homeOf(s);
const PAGES = {}, // (s, h) => a window of its own, by its page's name
  MORE = [], // (s, h, options, text): more on the first page
  USES = {}, // (s, arg, h) => true if something was done, by the option's id
  BUILT = [], // (s, h, step): something has just been built
  ASKS = {}, // { what a step asks for: (s) => have you it? } (content: more[].asks)
  FAR = [], // (s, h) => tiles: how much further off its light is seen
  COMING = []; // (s, h, days, lines): you have come in after so many days
const has = (h, id) => !!(h && h.parts[id]);
const walled = (s, i) => {
  const st = s.sites[i];
  return !!st && X().walled.includes(st.kind);
};

/* ---------- where ---------- */
// May a home stand here? Never on a road, in a town's block, in the water, or on a place the story needs.
function canSettle(s) {
  if (off(s) || placesOf(s).length >= X().move.most || !inOverworld(s) || s.realm || s.player.aloft || s.combat || s.moment)
    return false;
  const p = s.player,
    i = here(s),
    st = s.sites[i];
  if (p.x < 1 || p.y < 1 || p.x > W - 2 || p.y > H - 2 || inTownBlock(s, p.x, p.y)) return false;
  // not on the doorstep of another of yours
  for (const h of placesOf(s)) {
    if (!s.areas[h.area]) continue;
    const q = localPos(s, h.area, h.i % W, Math.floor(h.i / W));
    if (Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) < X().move.apart) return false;
  }
  if (s.quest && s.quest.keyArea === s.area && s.quest.keyTile === i && !st) return false;
  if (st) return X().where.sites.includes(st.kind) && !st.plot;
  return !s.road[i] && X().where.grounds.includes(TERR[s.terrain[i]]) && !terrainInfo(s, s.terrain[i]).deep;
}
// What is really here, for and against.
function senses(s) {
  const p = s.player,
    st = s.sites[here(s)],
    t = TERR[s.terrain[here(s)]],
    within = (r, f) => {
      for (let y = Math.max(0, p.y - r); y <= Math.min(H - 1, p.y + r); y++)
        for (let x = Math.max(0, p.x - r); x <= Math.min(W - 1, p.x + r); x++) if (f(y * W + x, x, y)) return true;
      return false;
    },
    wet = within(2, (i) => {
      const q = s.sites[i];
      return (q && (q.kind === 'spring' || q.kind === 'well') && q.seen) || (terrainInfo(s, s.terrain[i]).drink && s.seen[i]);
    }),
    wood = within(1, (i) => terrainInfo(s, s.terrain[i]).gather),
    den = s.creatures.some((c) => c.lair && Math.hypot(c.x - p.x, c.y - p.y) <= 6),
    town = townInRegion(s, s.area),
    high = t === 'hill' || t === 'mountain';
  return {
    old: !(homeHere(s) || {}).found && !!underAt(s, s.area, here(s)),
    water: wet,
    wood,
    walls: walled(s, here(s)),
    road: within(2, (i) => s.road[i]),
    view: high,
    quiet: !den,
    start: !!st && st.kind === 'well',
    dry: !wet && !biomeOf(s).melt, // (snow is water, for whoever has a fire)
    bare: !wood,
    wild: den,
    far: !town || Math.hypot(town.x - p.x, town.y - p.y) > 14,
    wind: high && !walled(s, here(s)),
  };
}
// What the old people left in the ground of a tile, if anything (content: under). Asked for, never stored.
function underAt(s, area, i) {
  const U = X().under,
    r = stream(s.seed, 'under:' + area + ':' + i),
    roll = r(),
    pick = r();
  let near = false;
  if (roll >= U.near) return null;
  if (roll >= U.chance)
    for (const k in s.sites)
      if (s.sites[k].kind === 'ruin')
        near = near || Math.hypot((k % W) - (i % W), Math.floor(k / W) - Math.floor(i / W)) <= U.tiles;
  return roll < U.chance || near ? U.finds[Math.floor(pick * U.finds.length)] : null;
}
function senseLines(s) {
  const f = senses(s),
    [g, b] = X().sense.most,
    of = (o, n) =>
      Object.keys(o)
        .filter((k) => f[k])
        .slice(0, n)
        .map((k) => o[k]);
  return { good: of(X().sense.good, g), bad: of(X().sense.bad, b) };
}
function nameFor(s) {
  const st = s.sites[here(s)],
    N = X().names,
    t = TERR[s.terrain[here(s)]],
    f = senses(s);
  return (st && N[st.kind]) || (f.water && N.water) || N[t] || (f.road && N.road) || N[''];
}

/* ---------- the steps ---------- */
const steps = () => X().steps;
const nextStep = (h) => steps().find((q) => !has(h, q.id)) || null;
// What could be added now: the next step, or after the last of them whatever this place has room for and wants.
const fits = (s, h, q) =>
  !has(h, q.id) &&
  (!q.asks || ASKS[q.asks](s)) &&
  !(q.not || []).some((k) => k === h.site || k === TERR[s.terrain[h.i]]) &&
  livesIn(s, h);
const openTo = (s, h) => {
  const q = nextStep(h);
  return q ? (livesIn(s, h) ? [q] : []) : X().more.filter((k) => fits(s, h, k));
};
const needsOf = (s, q, i) => q.needs.filter((n) => !(n.open && walled(s, i)));
// What you have of something: with you, and in the store if you stand in a place that has one.
const kindOf = (a) => (a.mat ? 'mats' : 'goods');
const oldThing = (s) => s.player.items.find((it) => it.thing && it.thing.old && !it.eq && !it.plot && !it.role) || null;
const stored = (s, a) => (((homeHere(s) || {}).store || {})[kindOf(a)] || {})[a.mat || a.goods] || 0;
const got = (s, a) =>
  a.old ? (oldThing(s) ? 1 : 0) : a.fuel ? s.player.fuel : ((s.player[kindOf(a)] || {})[a.mat || a.goods] || 0) + stored(s, a);
// The first of the ways to meet a need that you have with you.
const keyOf = (a) => a.mat || a.goods || (a.old ? 'old' : 'fuel');
const wayOf = (s, n, used) => n.any.find((a) => got(s, a) - ((used && used[keyOf(a)]) || 0) >= (a.fuel || a.n || 1)) || null;
const listed = (l, or) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + or + l[l.length - 1]);
const asked = (n) => n.what + ' (' + listed(n.any.map((a) => a.say), ' or ') + ')'; // prettier-ignore
const laidFor = (h, q) => (h && h.laid && h.laid[q.id]) || {};
function pay(s, a) {
  const p = s.player;
  if (a.fuel) return void (p.fuel -= a.fuel);
  if (a.old) {
    const it = oldThing(s);
    p.items.splice(p.items.indexOf(it), 1);
    return it;
  }
  const k = a.mat || a.goods,
    of = p[kindOf(a)] || {},
    hand = Math.min(of[k] || 0, a.n);
  if (hand) of[k] -= hand;
  if (a.n > hand) homeHere(s).store[kindOf(a)][k] -= a.n - hand; // the rest from the store
}
// What a step still wants, and whether you have any or all of it with you.
function wants(s, h, q) {
  const left = needsOf(s, q, h ? h.i : here(s)).filter((n) => !laidFor(h, q)[n.id]),
    used = {}, // the same wood is not counted twice
    ways = [],
    have = left.filter((n) => {
      const a = wayOf(s, n, used);
      if (a) used[keyOf(a)] = (used[keyOf(a)] || 0) + (a.fuel || a.n || 1);
      if (a) ways.push(a);
      return a;
    });
  return { left, have, ways, all: have.length === left.length };
}
function build(s, id) {
  let h = homeHere(s);
  const q = steps()
      .concat(X().more)
      .find((k) => k.id === id),
    was = homeOf(s);
  if (!q || (h ? !openTo(s, h).includes(q) : q !== steps()[0] || !canSettle(s))) return false;
  const w = wants(s, h, q);
  if (!w.have.length && w.left.length) return false;
  if (!h) {
    // the first stone
    if (!w.all) return false;
    h = {
      id: 'h' + s.time,
      area: s.area,
      i: here(s),
      name: nameFor(s),
      high: senses(s).view ? 1 : 0,
      site: (s.sites[here(s)] || { kind: '' }).kind,
      since: clock(s).day,
      by: s.char.name,
      who: s.char.name,
      owner: s.travellers || 1,
    };
    Object.assign(h, { parts: {}, shelf: [], been: {}, trips: 0 });
    (s.homes = s.homes || []).unshift(h);
  }
  const laid = ((h.laid = h.laid || {})[q.id] = h.laid[q.id] || {}),
    brought = [];
  for (const n of w.have) {
    const a = wayOf(s, n);
    if (!a) continue; // the same thing was wanted twice, and there was only enough for one
    const it = pay(s, a);
    laid[n.id] = a.goods || a.mat || (a.old ? 'old' : 'wood');
    if (it) (h.kept = h.kept || {})[q.id] = it; // a thing that is seen in the house from now on
    brought.push(a.say);
  }
  const left = wants(s, h, q).left;
  if (left.length) {
    say(
      s,
      X()
        .laid.replace('{what}', listed(brought, ' and '))
        .replace('{left}', listed(left.map(asked), ' and ')),
    );
    return true;
  }
  advance(s, q.mins, 'rest');
  h.parts[q.id] = { t: s.time, mat: h.laid[q.id] };
  delete h.laid[q.id];
  if (s.over) return true;
  say(s, q.done, 'good');
  if (was && was !== h && q === steps()[0]) say(s, X().move.moved.replace('{name}', was.name));
  for (const f of BUILT) f(s, h, q);
  return true;
}

/* ---------- the shelf ---------- */
const from = (s, area) => (s.areas[area] && s.areas[area].kind === 'region' ? regionName(s, s.areas[area]) : null);
const whence = (s, e) => (from(s, e.from) ? 'from the ' + from(s, e.from) + ', day ' + e.day : 'day ' + e.day);
const mayShelve = (s, it) => {
  const b = byId(C.bases, it.base);
  return !it.eq && !it.plot && !it.role && !b.consumable && !b.quest && !X().shelf.never.includes(it.base);
};
function shelve(s, id) {
  const h = homeHere(s),
    k = s.player.items.findIndex((it) => it.id === id && mayShelve(s, it));
  if (!has(h, 'roof') || k < 0 || h.shelf.length >= X().shelf.holds) return false;
  const it = s.player.items.splice(k, 1)[0],
    [area, day] = it.got || [h.area, clock(s).day],
    e = { item: it, day, from: area };
  delete it.got;
  h.shelf.push(e);
  const a = s.areas[area],
    b = s.areas[h.area];
  let new1 = 0;
  if (a && a.kind === 'region' && a.id !== h.area && !area.includes(':') && !placesOf(s).some((k) => k.been[area])) {
    // the first thing from a country teaches something, more the further off it is; a thing from the doorstep, nothing
    const round = (d, n) => Math.min(Math.abs(d), n - Math.abs(d)),
      far = Math.max(round(a.cx - b.cx, s.world.cols), round(a.cy - b.cy, s.world.rows));
    h.been[area] = 1;
    new1 = Math.min(X().shelf.most, X().shelf.xp + X().shelf.further * far);
  }
  say(
    s,
    'You put the ' +
      itemName(it) +
      ' up on the shelf, ' +
      whence(s, e) +
      '.' +
      (new1 ? ' Nothing from there stood here before.' : ''),
    'good',
  );
  gainXp(s, new1);
  return true;
}
function unshelve(s, id) {
  const h = homeHere(s),
    k = h ? h.shelf.findIndex((e) => e.item.id === id) : -1;
  if (k < 0) return false;
  const e = h.shelf.splice(k, 1)[0];
  e.item.got = [e.from, e.day];
  s.player.items.push(e.item);
  say(s, 'You take the ' + itemName(e.item) + ' down again.');
  return true;
}

/* ---------- its window ---------- */
let PAGE = 'main'; // what the open window shows: the place, or its shelf (never part of the state)
const homePage = (id) => (PAGE = id || 'main');
function homeInfo(s) {
  const h = homeHere(s);
  if (!h && !canSettle(s)) return null;
  const opt = [],
    text = [];
  if (h && PAGE === 'shelf') {
    if (h.shelf.length < X().shelf.holds)
      for (const it of s.player.items.filter((q) => mayShelve(s, q)).slice(-6))
        opt.push({
          id: 'shelve',
          arg: it.id,
          label: itemName(it),
          go: 'Put up',
          note: it.got ? whence(s, { from: it.got[0], day: it.got[1] }) : null,
        });
    for (const e of h.shelf)
      opt.push({
        id: 'unshelve',
        arg: e.item.id,
        label: itemName(e.item),
        go: 'Take down',
        note: 'on the shelf, ' + whence(s, e),
      });
    opt.push({ id: 'page', arg: 'main', label: 'That will do', go: 'Back' });
    return {
      title: 'The shelf',
      note: h.shelf.length + ' of ' + X().shelf.holds + ' places taken',
      text: [h.shelf.length ? 'What you have brought back.' : 'An empty shelf, waiting for something from a long way off.'],
      options: opt,
    };
  }
  if (h && PAGES[PAGE]) {
    const w = PAGES[PAGE](s, h);
    if (w) return w;
  }
  const f = senseLines(s);
  if (!h) text.push('Good: ' + f.good.join(' '), 'Bad: ' + (f.bad.join(' ') || 'nothing that you can see.'));
  else {
    if (h.last && h.last.length) text.push(...h.last);
    else text.push(f.good[0] || '');
    if (h.shelf.length) text.push('On the shelf: ' + listed(h.shelf.map((e) => 'the ' + itemName(e.item)), ' and ') + '.'); // prettier-ignore
  }
  const q = h ? nextStep(h) : steps()[0];
  if (q && (!h || livesIn(s, h))) opt.push(stepOption(s, h, q));
  if (has(h, 'roof')) {
    const n = s.player.items.filter((it) => mayShelve(s, it)).length;
    opt.push({
      id: 'page',
      arg: 'shelf',
      label: 'The shelf',
      go: 'Look',
      note: n ? 'You have something that might stand on it.' : null,
    });
  }
  if (h) for (const f of MORE) f(s, h, opt, text);
  return {
    title: h ? cap(h.name) : 'A home here?',
    note: h ? 'made on day ' + h.since + (h.by !== s.char.name ? ' by ' + h.by : '') : 'You would call it ' + nameFor(s) + '.',
    text: text.filter(Boolean),
    options: opt,
  };
}
// One thing that could be built, as an option of the window.
function stepOption(s, h, q) {
  const w = wants(s, h, q),
    laid = Object.values(laidFor(h, q)),
    hrs = q.mins / 60 + ' h.';
  return {
    id: 'build',
    arg: q.id,
    label: q.name,
    go: w.all ? q.go : 'Bring',
    off: (!w.have.length && w.left.length) || (!h && !w.all) ? 1 : undefined, // (nothing to press yet)
    note:
      q.gives +
      ' ' +
      (w.all
        ? 'You have what it wants: ' + listed(w.ways.map((a) => a.say), ' and ') + ', and ' + hrs // prettier-ignore
        : 'It wants ' + listed(w.left.map(asked), ' and ') + (laid.length ? '; the rest is laid by.' : '.')),
  };
}
const cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
function homeUse(s, id, arg) {
  if (s.over) return false;
  if (id === 'page') return homePage(arg), false; // only a look: nothing has been done
  if (id === 'build') return build(s, arg);
  if (id === 'shelve') return shelve(s, arg);
  if (id === 'unshelve') return unshelve(s, arg);
  const h = homeHere(s);
  return h && USES[id] ? USES[id](s, arg, h) : false;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || off(s) || !s.char) return;
  const h = homeHere(s);
  if (h) {
    const l = openTo(s, h),
      can = l.find((k) => wants(s, h, k).have.length && (k === nextStep(h) || wants(s, h, k).all)),
      q = can || nextStep(h);
    a.push({
      id: 'townAsk',
      section: 'home',
      label: livesIn(s, h) ? X().button.label : cap(h.name),
      hint:
        q && livesIn(s, h) ? q.name.toLowerCase() + (can ? ': you can' : ' next') : l.length ? X().button.more : X().button.done,
    });
  } else if (s.stopped === s.area + ':' + here(s) && canSettle(s))
    a.push(Object.assign({ id: 'townAsk', section: 'home' }, homeOf(s) ? X().move.offer : X().offer));
});
LAST_ACTIONS.push((s, a) => {
  if (livesIn(s, homeHere(s))) for (const x of a) if (x.id === 'sleep') x.label = 'Sleep at home';
  return a;
});

/* ---------- what it does ---------- */
HEARTHS.push((s) => livesIn(s, homeHere(s)) && has(homeHere(s), 'hearth'));
SHELTERS.push((s) => has(homeHere(s), 'roof'));
SOURCES.push({
  id: 'homefresh',
  fn(s, out) {
    const h = homeOf(s);
    if (s.fresh && s.fresh.until > s.time && !off(s)) {
      for (const m of X().fresh.hearth) out.push(m);
      if (s.fresh.bed) for (const m of X().fresh.bed) out.push(m);
    }
    if (h && h.lit !== undefined && h.lit === h.trips && h.left !== undefined && !clock(s).isDay && inOverworld(s))
      for (const m of X().light.legs) out.push(m); // the last of the way, with the window in sight
  },
});
// Where it is in the world, in tiles from the home region's corner (as worldPos).
const homeSpot = (s, of) => {
  const h = of || homeOf(s);
  return homePos(s, h.area, h.i % W, Math.floor(h.i / W));
};
// How far off your light is, if it shows from here: { d (tiles), dir, h } or null.
function lightSeen(s) {
  const h = homeOf(s);
  if (!h || !has(h, 'hearth') || clock(s).isDay || !inOverworld(s) || s.realm || !s.areas[h.area]) return null;
  const why = blindBy(s);
  if (why && why !== 'dark') return null; // not through fog, or a storm, or trees
  const w = worldPos(s),
    at = homeSpot(s),
    d = Math.hypot(at.x - w.x, at.y - w.y),
    t = TERR[s.terrain[here(s)]];
  return d > 0 &&
    d <=
      X().light.tiles +
        (h.high || t === 'hill' || t === 'mountain' ? X().light.high : 0) +
        (has(h, 'tower') ? X().light.tower : 0) +
        FAR.reduce((a, f) => a + f(s, h), 0)
    ? { d, dir: dirFrom(w, at.x, at.y), h }
    : null;
}
GUIDES.push((s) => (s.homes && lightSeen(s) ? 'light' : null));

/* ---------- going out, and coming back ---------- */
function comeIn(s, h) {
  const days = (s.time - h.left) / 1440,
    r = stream(s.seed, 'home:' + h.id + ':' + h.trips),
    told = (h.told = h.told || []),
    out = [];
  delete h.left;
  if (days >= 0.2) h.trips++; // (a turn round the house is not a journey)
  delete h.last;
  const lives = livesIn(s, h);
  if (h.owner !== (s.travellers || 1)) {
    if (lives) out.push(X().heir[has(h, 'bed') ? 'first' : 'bare'].replace('{name}', h.who || h.by));
    for (const f of COMING) f(s, h, days, out);
    h.owner = s.travellers || 1;
    h.who = s.char.name;
    h.last = out.length ? out : [X().move.shut];
    for (const l of h.last) say(s, l, 'good');
    return;
  }
  if (days < 0.4) return;
  const fit = X().away.filter(
    (q) =>
      !q.old === lives &&
      days >= q.min &&
      !(q.max < days) &&
      (!q.need || (q.need === 'shelf' ? h.shelf.length : has(h, q.need))) &&
      (!q.climate || q.climate.includes(climate(s))) &&
      (!q.after || told.includes(q.after)) &&
      !(q.once && told.includes(q.id)) &&
      h.lastly !== q.id,
  );
  // a thing that happens once goes before the things that always do
  const some = fit.some((q) => q.once) ? fit.filter((q) => q.once) : fit,
    q = some[Math.floor(r() * some.length)],
    e = h.shelf[Math.floor(r() * h.shelf.length)];
  if (q) {
    h.lastly = q.id;
    if (q.once) told.push(q.id);
    out.push(q.text.replace('{thing}', e ? itemName(e.item) : ''));
  }
  for (const f of COMING) f(s, h, days, out);
  if (lives && days >= X().note.min && r() < X().note.chance) out.push(X().note.text + ' ' + rumour(s));
  h.last = out;
  // (each thing on a line of its own, the first with the greeting)
  say(s, [lives ? X().home : X().move.shut, ...out.slice(0, 1)].join(' '), 'good');
  for (const l of out.slice(1)) say(s, l, 'good');
}
const STOPS = ['rest', 'sleep', 'survey', 'makeCamp'];
on('did', (s, d) => {
  if (off(s) || !s.char || !s.player) return;
  if (d.id === 'nextTraveller') {
    delete s.fresh;
    delete s.stopped;
    for (const it of s.player.items) it.got = null;
    const h = homeOf(s);
    if (!h) return;
    for (const q of placesOf(s)) {
      if (q.left === undefined) q.left = s.time;
      delete q.lit;
    }
    const w = worldPos(s),
      at = homeSpot(s),
      dir = dirFrom(w, at.x, at.y);
    if (dir !== 'here')
      say(
        s,
        X()
          .heir.told.replace('{name}', h.who || h.by)
          .replace('{dir}', dir),
      );
    return;
  }
  if (s.over) return;
  // where a thing was found, for the day it stands on a shelf
  for (const it of s.player.items) if (it.got === undefined) it.got = [outdoorRec(s).id, clock(s).day];
  if (STOPS.includes(d.id)) s.stopped = s.area + ':' + here(s);
  const h = homeOf(s),
    at = homeHere(s);
  if (!h) return;
  for (const q of placesOf(s)) if (q !== at && q.left === undefined) q.left = s.time;
  if (at) {
    if (at.left !== undefined) comeIn(s, at);
    if (d.id === 'sleep' && at === h && has(h, 'hearth')) {
      const bed = has(h, 'bed');
      s.fresh = { until: s.time + X().fresh.hours * 60 };
      if (bed) {
        s.fresh.bed = 1;
        s.player.hp = Math.max(s.player.hp, s.player.hpMax);
        say(s, X().fresh.woke, 'good');
      }
    }
    return;
  }
  const L = h.lit !== h.trips && s.time - h.left > 5 * 60 ? lightSeen(s) : null;
  if (L) {
    h.lit = h.trips;
    const T = X().light;
    say(s, (h.owner !== (s.travellers || 1) ? T.theirs : has(h, 'roof') ? T.window : T.hearth).replace('{dir}', L.dir), 'good');
  }
});
NOTES.push((s) => {
  const h = homeOf(s);
  if (!h) return [];
  const at = homeSpot(s),
    dir = s.realm ? null : dirFrom(worldPos(s), at.x, at.y),
    n = Object.keys(h.been).length;
  return [
    {
      label: 'Home',
      text:
        cap(h.name) +
        (dir === 'here' ? ', where you are.' : dir ? ', to the ' + dir + '.' : ', in another world than this.') +
        (h.shelf.length
          ? ' On its shelf: ' + h.shelf.map((e) => itemName(e.item) + ' (' + whence(s, e) + ')').join(', ') + '.'
          : '') +
        (n ? ' Things have come to it from ' + n + (n === 1 ? ' other country.' : ' other countries.') : '') +
        (s.fresh && s.fresh.until > s.time ? ' ' + X().fresh.note : ''),
    },
    ...placesOf(s)
      .slice(1)
      .map((q) => {
        const w = homeSpot(s, q),
          to = s.realm ? null : dirFrom(worldPos(s), w.x, w.y);
        return {
          label: 'A place you lived in',
          text:
            cap(q.name) +
            (to === 'here' ? ', where you are.' : to ? ', to the ' + to + '.' : ', in another world than this.') +
            (q.shelf.length ? ' On its shelf: ' + q.shelf.map((e) => itemName(e.item)).join(', ') + '.' : ''),
        };
      }),
  ];
});

export {
  ASKS,
  FAR,
  BUILT,
  COMING,
  MORE,
  PAGES,
  USES,
  cap,
  has as homeHas,
  kindOf as wayKind,
  listed,
  livesIn,
  openTo,
  placesOf,
  stepOption,
  underAt,
  wants as homeWants,
  canSettle,
  homeHere,
  homeInfo,
  homeOf,
  homePage,
  homeSpot,
  homeUse,
  lightSeen,
  senses as homeSenses,
  steps as homeSteps,
};
