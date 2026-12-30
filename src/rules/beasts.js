/* Living creatures (commission 12): where they are at any hour, what they notice, how they feel about it, and the signs
   they leave. Content: content/beasts.js, and
   content/kinds/ for each kind of its own. Switch: `beasts` (off, creatures wait where they were put, as before).

   Nothing runs while you are away. A beast is an ordinary creature of a region (s.creatures); where it is at any time is
   worked out from the seed, the clock and what you have done to it (whereBeast), so its prints are simply the places it
   has been, and cannot be false. What is kept on the creature, all optional:
     den   [x, y], where it was put: its den        n    how many run together
     ep    [{ tr: [[time, x, y] ...], low }] each time it left its day because of you: where it went; after the last of
           those it goes home, and stays there until `low`
     on    { m: mood, t: since } while it has noticed you
   and in s.wild (it belongs to the world, so the next traveller has it):
     know  by species name: { seen, water, den, day, fear, n }     marks  prints you have read, for the map
     told  what was last said about whom, and when                 rain   when a storm last washed the ground clean */
import { biomeOf, C, cheb, clock, H, idx, on, say, srand, stream, W, WALL, wandering } from './core.js';
import { aOrAn } from './core.js';
import { areaRec, inOverworld, mapOf, nearIds, townInRegion, TOWN_R } from './areas.js';
import { formOf, spOf, startCombat } from './combat.js';
import { ACTIONS, NOTES, SHOWS, SIGHTS, STEPPERS } from './hooks.js';
import { DIRS, dirTo, groundHere, inShelter, siteHere, terrainInfo } from './map.js';
import { specialOf } from './specials.js';
import { carryCap, stat } from './stats.js';
import { weight } from './items.js';
import { SYSTEMS, advance } from './systems.js';
import { letBe } from './wander.js';

const X = () => C.beasts;
const HM = 60;
const hourOf = (t) => ((((t + 6 * HM) % 1440) + 1440) % 1440) / HM; // the clock starts at six in the morning
const dayOf = (t) => Math.floor((t + 6 * HM) / 1440);
const wild = (s) => (s.wild = s.wild || { know: {}, marks: [], told: {} });
const peekWild = (s) => s.wild || { know: {}, marks: [], told: {} };

/* ---------- who lives this way ---------- */
// The great beasts, guardians and a trouble's foes keep to their posts (they get their own piece).
function kindOf(s, c) {
  if (c.game) return C.kinds[c.sp.split('|')[1]] || null;
  const sp = s.species[c.sp];
  if (!sp || sp.named || sp.unique || sp.rare === 'docile' || c.key || c.lair || c.plot || c.warden || c.bound) return null;
  return C.kinds[sp.form] || null;
}
const ask = (part, s, c) => {
  for (const w of SHOWS) {
    const v = w[part] && w[part](s, c);
    if (v) return v;
  }
  return null;
};
const formFor = (s, c) => ask('form', s, c) || spOf(s, c).form;
const kindFor = (s, c) => C.kinds[formFor(s, c)] || C.foes[formFor(s, c)]; // of one that is known to live this way, or to be met
const livesWild = (s, c) => !!kindOf(s, c);
// Everything that lives in a region: the creatures it has always had, and its game (wildlife.js).
const livingIn = (s, id) => {
  const m = id === s.area ? s : s.areas[id].map,
    g = s.areas[id].game;
  return g ? m.creatures.concat(g) : m.creatures;
};
const living = (s) => livingIn(s, s.area);
// Filled in by wildlife.js: populate(s, area, m), and what the harmless ones do about you.
const TAMELY = {};
const pickBy = (o, u) => {
  const keys = Object.keys(o);
  let t = u * keys.reduce((a, k) => a + o[k], 0);
  for (const k of keys) if ((t -= o[k]) < 0) return k;
  return keys[keys.length - 1];
};
const habitOf = (s, sp) => {
  if (specialOf(s, sp).nightOnly) return 'night';
  const h = C.kinds[sp.form].habits;
  return h[Math.floor(stream(s.seed, 'habit:' + sp.name)() * h.length)];
};
const packOf = (s, area, c) => {
  const k = kindOf(s, c).pack;
  return k[0] + Math.floor(stream(s.seed, 'pack:' + area + ':' + c.id)() * (k[1] - k[0] + 1));
};
// Why it does what it does today: from its temper, the day and the seed.
function whyOf(s, c, area) {
  const other = ask('why', s, c);
  if (other) return other;
  if (c.fed > 1) return 'play'; // it has eaten from your hand, and thinks well of you
  const t = spOf(s, c).temper,
    w = (kindFor(s, c).whys || {})[t] || X().whys[t] || X().whys.skittish;
  return pickBy(w, stream(s.seed, 'why:' + (area || s.area) + ':' + c.id + ':' + dayOf(s.time))());
}

/* ---------- where it is ---------- */
const open = (m, town, x, y) =>
  x > 0 &&
  y > 0 &&
  x < W - 1 &&
  y < H - 1 &&
  m.terrain[idx(x, y)] !== 2 &&
  m.terrain[idx(x, y)] < WALL &&
  !(town && Math.abs(x - town.x) <= TOWN_R && Math.abs(y - town.y) <= TOWN_R);
/* What a den's surroundings offer, kept while the page is open: the steps from the den to every tile it can walk to, and
   the paths and days already worked out. */
const DENS = new WeakMap();
// Where it was put is its den (creatures come into being all over the rules: this is done the first time one is asked after).
function settle(s, area, c) {
  c.den = [c.x, c.y];
  c.n = packOf(s, area, c);
}
function denOf(s, area, c) {
  if (!c.den) settle(s, area, c);
  const m = mapOf(s, area),
    have = DENS.get(c);
  if (have && have.T === m.terrain) return have;
  const d = {
      T: m.terrain,
      m,
      town: townInRegion(s, area),
      paths: new Map(),
      days: new Map(),
      water: null,
      near: [],
      sun: [],
      haunt: [],
      reach: null,
    },
    k = kindFor(s, c),
    from = flood(d, idx(c.den[0], c.den[1]));
  d.reach = from;
  let best = 1e9;
  for (let i = 0; i < W * H; i++) {
    const n = from[i];
    if (n < 0) continue;
    const st = m.sites[i];
    if (n >= 2 && n <= k.range && !st) {
      d.near.push(i);
      if (m.terrain[i] === 1 || m.road[i]) d.sun.push(i); // bare and warm
    }
    if (n >= 1 && n <= k.range + 3 && st && k.haunts && k.haunts.includes(st.kind)) d.haunt.push(i);
    const wet = (st && st.kind === 'spring') || (!st && m.terrain[i] === 4 && drinks(s, area));
    if (wet && n <= k.drinksWithin && n < best) (best = n), (d.water = i);
  }
  DENS.set(c, d);
  return d;
}
const drinks = (s, area) => {
  const b = C.biomes.find((q) => q.id === s.areas[area].biome);
  return !!(b && b.river && b.river.drink);
};
function flood(d, start, goal) {
  const out = new Int16Array(W * H).fill(-1),
    q = [start];
  out[start] = 0;
  for (let h = 0; h < q.length; h++) {
    const i = q[h];
    if (i === goal) break;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = (i % W) + dx,
        y = Math.floor(i / W) + dy,
        j = y * W + x;
      if (out[j] >= 0 || !open(d.m, d.town, x, y)) continue;
      out[j] = out[i] + 1;
      q.push(j);
    }
  }
  return out;
}
// The tiles from a to b, both included; just [b] if there is no way.
function pathBetween(d, a, b) {
  const key = a * 1296 + b;
  if (d.paths.has(key)) return d.paths.get(key);
  const f = flood(d, b, a),
    out = [a];
  let i = a;
  if (f[a] < 0) out[0] = b;
  else
    while (i !== b) {
      i = [i + 1, i - 1, i + W, i - W].find((j) => j >= 0 && j < W * H && f[j] === f[i] - 1);
      out.push(i);
    }
  d.paths.set(key, out);
  return out;
}
// The stops it means to make in a day, as [time, tile, doing], in order.
function plansFor(s, area, c, d, day) {
  const r = stream(s.seed, 'day:' + area + ':' + c.id + ':' + day),
    late = (r() - 0.5) * 1.2, // no two days start on the hour
    den = idx(c.den[0], c.den[1]),
    out = [];
  for (const [h, place, doing] of X().habits[habitOf(s, spOf(s, c))].stops) {
    const t = Math.round((day * 24 + h + late - 6) * HM);
    if (place === 'den') out.push([t, den, doing]);
    else if (place === 'water') {
      if (d.water !== null) out.push([t, d.water, doing]);
    } else {
      const list = d[place] && d[place].length ? d[place] : d.near,
        n = place === 'sun' ? 1 : 3,
        seek = place === 'after' ? huntOf(s, area, d, day, r) : place === 'hunt' && !c.game ? herdOf(s, area, d, day, r) : null;
      if (place === 'after' && seek) {
        out.push([Math.max(t, seek[0] + 150), seek[1], doing]);
        continue;
      }
      for (let k = 0; k < n && list.length; k++)
        out.push([t + k * 80, k && seek ? seek[1] : list[Math.floor(r() * list.length)], doing]);
    }
  }
  return out.sort((a, b) => a[0] - b[0]);
}
// Hunters go where the herds are, and the birds go where the hunters have been: a stop of another's day, [time, tile], if
// it can be walked to from here and is not too far.
function stopOfAnother(s, area, d, day, r, who, doing, far) {
  // (one that has been killed is still counted for the days it lived, so that nobody else's past changes with it)
  const past = (s.areas[area].past || []).filter((o) => o.gone >= day),
    lot = (o) => stream(s.seed, 'whose:' + area + ':' + day + ':' + o.id)(),
    o = livingIn(s, area)
      .concat(past)
      .filter(who)
      .sort((a, b) => lot(a) - lot(b))[0];
  if (!o) return null;
  const q = plansFor(s, area, o, denOf(s, area, o), day).filter(
    (e) => e[2] === doing && d.reach[e[1]] >= 0 && d.reach[e[1]] <= far,
  );
  return q.length ? q[Math.floor(r() * q.length)] : null;
}
const herdOf = (s, area, d, day, r) =>
  stopOfAnother(s, area, d, day, r, (o) => o.game && !!kindOf(s, o) && spOf(s, o).form === 'grazer', 'graze', 18);
const huntOf = (s, area, d, day, r) => stopOfAnother(s, area, d, day, r, (o) => !o.game && !!kindOf(s, o), 'hunt', 99);
// The same as it turns out: it sets off for the next stop when the hour comes, but not before it has reached the last.
// Each: [time it sets off, tile, doing, the tile it sets off from].
// It may still be on its way from the day before; two days back is far enough to look (nobody is late for longer).
function stopsOf(s, area, c, d, day) {
  const have = d.days.get(day);
  if (have) return have;
  let from = null,
    free = -1e9,
    out = null;
  for (let q = day - 2; q <= day; q++) [out, from, free] = chain(s, area, c, d, plansFor(s, area, c, d, q), from, free);
  if (d.days.size > 40) d.days.clear();
  d.days.set(day, out);
  return out;
}
function chain(s, area, c, d, plans, from, free) {
  const pace = kindFor(s, c).pace;
  if (from === null) from = idx(c.den[0], c.den[1]);
  const out = plans.map(([t, i, doing]) => {
    const q = [Math.max(t, free), i, doing, from];
    free = q[0] + Math.ceil(((pathBetween(d, from, i).length - 1) / pace) * HM) + 10;
    from = i;
    return q;
  });
  return [out, from, free];
}
/* Where a beast is at time t: { x, y, doing, dx, dy }. doing: sleep, drink, hunt, or walk with the way it is going. */
function whereBeast(s, area, c, t) {
  const at = (i, doing, j) => ({
    x: i % W,
    y: Math.floor(i / W),
    doing,
    dx: j === undefined ? 0 : (j % W) - (i % W),
    dy: j === undefined ? 0 : Math.floor(j / W) - Math.floor(i / W),
  });
  const d = denOf(s, area, c),
    pace = kindFor(s, c).pace,
    den = idx(c.den[0], c.den[1]),
    ep = (c.ep || []).filter((e) => e.tr[0][0] <= t).pop();
  if (!ep) return onDay(s, area, c, d, t, pace, at, -1e9, den);
  // led out of its day by you: where it was seen to be, then home
  const tr = ep.tr,
    last = tr[tr.length - 1];
  if (t <= last[0]) {
    let k = 0;
    while (k + 1 < tr.length && tr[k + 1][0] <= t) k++;
    return at(idx(tr[k][1], tr[k][2]), 'walk', tr[k + 1] ? idx(tr[k + 1][1], tr[k + 1][2]) : undefined);
  }
  if (c.on && ep === c.ep[c.ep.length - 1]) return at(idx(last[1], last[2]), 'walk');
  const home = idx(last[1], last[2]),
    back = last[0] + ((pathBetween(d, home, den).length - 1) / pace) * HM,
    next = nextStop(s, area, c, d, Math.max(back, ep.low || 0), den);
  if (!next || t < next[0]) return along(d, home, den, t - last[0], pace, 'sleep', at);
  return onDay(s, area, c, d, t, pace, at, next[0], den); // from here on its day goes as usual, from the den
}
// The next time after t that its day has it leave its den.
function nextStop(s, area, c, d, t, den) {
  for (let day = dayOf(t) - 1; day < dayOf(t) + 3; day++)
    for (const q of stopsOf(s, area, c, d, day)) if (q[0] > t && q[3] === den && q[1] !== den) return q;
  return null;
}
function along(d, a, b, mins, pace, doing, at) {
  const p = pathBetween(d, a, b),
    k = Math.floor((mins / HM) * pace);
  return k >= p.length - 1 ? at(b, doing) : at(p[k], 'walk', p[k + 1]);
}
function onDay(s, area, c, d, t, pace, at, since, den) {
  let now = null;
  for (let day = dayOf(t) - 1; day <= dayOf(t) + 1; day++)
    for (const q of stopsOf(s, area, c, d, day)) {
      if (q[0] > t) break;
      if (q[0] < since) continue;
      now = q;
    }
  if (!now) return at(den, 'sleep');
  return along(d, now[3], now[1], t - now[0], pace, now[2], at);
}
// Put every beast of the region you are in, and of those in view, where it now is.
function placeBeasts(s, ids) {
  if (!s.areas) return;
  for (const id of ids || nearIds(s)) {
    if (!s.areas[id] || s.areas[id].kind !== 'region') continue;
    const here = id === s.area,
      m = here ? s : s.areas[id].map;
    if (!m || !m.creatures || (!here && !Array.isArray(m.terrain))) continue;
    if ((s.areas[id].realm || null) !== (s.realm || null)) continue;
    if (TAMELY.populate && !s.areas[id].game) TAMELY.populate(s, id, m);
    for (const c of livingIn(s, id)) {
      if (!kindOf(s, c)) continue;
      if (!c.den) settle(s, id, c);
      if (s.combat && s.combat.cid === c.id && here) continue;
      const w = whereBeast(s, id, c, s.time);
      c.x = w.x;
      c.y = w.y;
    }
  }
}

/* ---------- wind, light and what each can notice ---------- */
// The way the wind blows from, one of the eight (it turns every few hours).
const windAt = (s, t) => Math.floor(stream(s.seed, 'wind:' + Math.floor((t + 200) / 420))() * 8),
  windFrom = (s) => windAt(s, s.time);
const VEC = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];
const windWord = (s) => DIRS[windFrom(s)] + ' wind';
// 1 if the wind carries from a to b, -1 if from b to a, near 0 across it.
function carries(s, a, b) {
  const [wx, wy] = VEC[windFrom(s)],
    dx = b.x - a.x,
    dy = b.y - a.y,
    l = Math.hypot(dx, dy) * Math.hypot(wx, wy);
  return l ? -(dx * wx + dy * wy) / l : 0;
}
/* How far off a beast would notice you, by each sense, in tiles. */
function senses(s, c, w) {
  const k = kindFor(s, c),
    p = s.player,
    g = groundHere(s),
    asleep = w.doing === 'sleep',
    lit = s.lightUntil > s.time || (!clock(s).isDay && stat(s, 'nightSight', 0) > 0 && p.fuel > 0),
    quiet = stat(s, 'quiet', 0) > 0,
    loud = (weight(s) / carryCap(s) > 0.8 ? 0.5 : 0) + (p.items.some((i) => i.base === 'mail' && i.eq) ? 0.5 : 0),
    c0 = carries(s, p, c);
  let sight = k.sight * (clock(s).isDay || lit ? 1 : 0.6) - (g.blind ? 1.5 : 0),
    hear = k.hear + loud - (quiet ? 1.5 : 0),
    scent = !k.scent ? 0 : k.scent * (c0 > 0.5 ? 1.25 : c0 < -0.5 ? 0.15 : 0.55) + (p.hp < p.hpMax / 2 ? 1 : 0);
  if (lit && k.light && !clock(s).isDay) sight += k.light; // it comes to a light
  if (g.wet) scent -= 1.5;
  sight = SIGHTS.reduce((r, f) => f(s, r, true), sight); // in fog it sees no further than you do
  if (s.weather.storm) (sight *= 0.3), (hear *= 0.4), (scent *= 0.4);
  if (peekWild(s).alarm > s.time - 20 && !c.game) hear += 1.5; // the birds have told everybody
  if (k.deaf) return { sight: -9, hear: -9, scent: -9 };
  if (asleep) (sight = 0), (hear *= 0.5), (scent *= 0.4);
  return { sight, hear, scent };
}
// Can you see it from where you stand?
function canSee(s, c) {
  const d = cheb(c, s.player);
  if (s.weather.storm || s.player.aloft) return d <= 0;
  if (groundHere(s).blind) return d <= 1;
  const g = terrainInfo(s, s.terrain[idx(c.x, c.y)]),
    far = clock(s).isDay ? 5 : stat(s, 'nightSight', 0) > 0 ? 2 : 1;
  return d <= (g.blind ? 1 : far);
}
const moodOf = (s, c) => (c.on ? c.on.m : whereBeast(s, s.area, c, s.time).doing === 'sleep' ? 'asleep' : 'unaware');
const howMany = (s, c) => {
  const k = kindFor(s, c),
    n = c.n || 1;
  return n === 1 ? 'one ' + k.one : ['', 'one', 'two', 'three', 'four', 'five', 'six'][n] + ' ' + k.many;
};
// How it looks in a mood, and what its reason today looks like, in the words for its kind.
const moodText = (s, c, m) => (kindFor(s, c).moods || {})[m] || X().moods[m].text;
const reasonText = (s, c) => (kindFor(s, c).reasons || {})[whyOf(s, c)] || X().reasons[whyOf(s, c)].text;
const theBeast = (s, c) => 'the ' + spOf(s, c).name;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* ---------- each step: who has noticed you, and what they do about it ---------- */
// It notices you: from here on where it goes is written down (its prints are read from this).
function engage(s, c, m) {
  c.on = { m, t: s.time };
  c.ep = (c.ep || []).filter((e) => e.tr[e.tr.length - 1][0] > s.time - 48 * HM); // older prints are gone anyway
  c.ep.push({ tr: [[s.time, c.x, c.y]] });
}
const mark = (s, c) => {
  const e = c.ep[c.ep.length - 1];
  e.tr.push([s.time, c.x, c.y]);
  if (e.tr.length > 80) e.cut = e.tr.splice(0, 20) && e.tr[0][0]; // what came before is forgotten, and leaves no print
};
// It loses interest, or has been seen off: home, and there for `mins`.
function letGo(s, c, mins) {
  if (!c.on) engage(s, c, 'wary');
  mark(s, c);
  c.on = null;
  c.ep[c.ep.length - 1].low = s.time + (mins || 0);
}
const lying = (s, c) => !!c.ep && !!c.ep.length && !c.on && c.ep[c.ep.length - 1].low > s.time;
// The mood it takes when it notices you.
function moodFor(s, c) {
  const y = whyOf(s, c),
    m = (kindFor(s, c).feels || {})[y] || X().reasons[y].mood;
  return m === 'hunting' && stat(s, 'quiet', 0) > 0 ? 'wary' : m; // those the wild does not hunt
}
const told = (s, key, mins) => {
  const w = wild(s);
  if (w.told[key] !== undefined && s.time - w.told[key] < mins) return true;
  w.told[key] = s.time;
  return false;
};
const seenKind = (s, c) => {
  const kn = wild(s).know,
    n = spOf(s, c).name;
  return (kn[n] = kn[n] || {});
};
function noticeAll(s) {
  if (s.over || s.combat || !inOverworld(s)) return;
  placeBeasts(s);
  if (s.godMode || s.player.aloft) return;
  const p = s.player,
    st = siteHere(s),
    safe = inShelter(s) || (st && st.kind === 'hamlet');
  for (const c of living(s)) {
    if (!livesWild(s, c) || lying(s, c)) continue;
    const w = whereBeast(s, s.area, c, s.time);
    let d = cheb(c, p);
    if (c.friend) {
      TAMELY.friend(s, c, d);
      continue;
    }
    if (wandering(s)) {
      letBe(s, c, { canSee, told, letGo, seenKind, where: (s, c) => cap(howMany(s, c)) + ' to the ' + dirTo(s, c.x, c.y) + '.' });
      continue;
    }
    if (c.on) {
      follow(s, c, d, safe);
      if (s.combat || s.over) return;
      continue;
    }
    if (d > 7) continue;
    const q = senses(s, c, w),
      best = Math.max(q.sight, q.hear, q.scent),
      noticed = !safe && srand(s) < (best - d + 1) * 0.6;
    if (!noticed) {
      if (canSee(s, c) && !told(s, 'see:' + c.id, 180)) {
        c.seen = true;
        seenKind(s, c).seen = 1;
        say(
          s,
          cap(howMany(s, c)) +
            (d ? ' to the ' + dirTo(s, c.x, c.y) : ', a stone’s throw off') +
            ': ' +
            (w.doing === 'sleep' ? 'asleep. ' : 'not aware of you. ') +
            (kindFor(s, c).deaf || kindFor(s, c).flies
              ? c.n > 1
                ? 'They mean you no harm.'
                : 'It means you no harm.'
              : carries(s, p, c) > 0.5
                ? 'The wind is behind you.'
                : kindFor(s, c).tame
                  ? 'It would run from you, unless you went quietly.'
                  : 'You could go round.'),
        );
      }
      continue;
    }
    const m = moodFor(s, c),
      by = q.scent >= q.sight && q.scent >= q.hear ? 'scent' : q.hear > q.sight ? 'hear' : 'sight';
    if (kindFor(s, c).tame || kindFor(s, c).flies) {
      TAMELY.notices(s, c, d, m);
      if (s.combat || s.over) return;
      continue;
    }
    engage(s, c, m);
    if (m === 'hunting') {
      if (d > 1)
        say(
          s,
          (by === 'scent' ? 'Something has your scent. ' : by === 'hear' ? 'Something has heard you. ' : 'You have been seen. ') +
            cap(howMany(s, c)) +
            ' to the ' +
            dirTo(s, c.x, c.y) +
            ', ' +
            (kindFor(s, c).coming || 'coming on without a sound') +
            '.',
          'bad',
        );
      c.seen = true;
    } else if (m === 'afraid' || m === 'wary') {
      if (d > 1 || m === 'afraid') {
        if (canSee(s, c) && !told(s, 'off:' + c.id, 240)) {
          c.seen = true;
          say(s, cap(theBeast(s, c)) + ' to the ' + dirTo(s, c.x, c.y) + ' looks at you, and makes off.');
        }
        away(s, c);
        letGo(s, c, 45);
        continue;
      }
    } else if (d > 1 && canSee(s, c) && !told(s, 'off:' + c.id, 180)) {
      c.seen = true;
      say(
        s,
        cap(theBeast(s, c)) +
          ' to the ' +
          dirTo(s, c.x, c.y) +
          (m === 'warning' ? ' has seen you, and growls. This is its ground.' : ' has seen you, and comes to look.'),
        m === 'warning' ? 'bad' : '',
      );
    }
    if (cheb(c, p) <= reachOf(s, c) && !safe) {
      meet(s, c);
      return;
    }
  }
}
// How near it lets you come before it is a meeting.
const reachOf = (s, c) => (kindFor(s, c).reach === undefined ? 1 : kindFor(s, c).reach);
function stepTo(s, c, tx, ty, sign) {
  const town = townInRegion(s, s.area),
    d0 = Math.abs(c.x - tx) + Math.abs(c.y - ty);
  let best = null,
    bd = sign > 0 ? d0 : -d0;
  for (const [dx, dy] of VEC) {
    const x = c.x + dx,
      y = c.y + dy;
    if (!open(s, town, x, y)) continue;
    const d = sign * (Math.abs(x - tx) + Math.abs(y - ty));
    if (d < bd) (bd = d), (best = [x, y]);
  }
  if (best) (c.x = best[0]), (c.y = best[1]);
  return !!best;
}
const away = (s, c) => {
  stepTo(s, c, s.player.x, s.player.y, -1);
  stepTo(s, c, s.player.x, s.player.y, -1);
};
// It has noticed you: a hunter comes on, one that is curious comes to look, one on its own ground holds it.
function follow(s, c, d, safe) {
  const p = s.player,
    m = c.on.m,
    g = groundHere(s);
  if (safe || d > (kindFor(s, c).follows || 6) || s.time - c.on.t > X().chase) {
    if (m === 'hunting' && d <= 6 && (safe || !kindFor(s, c).follows))
      say(s, cap(theBeast(s, c)) + (safe ? ' will not come in after you.' : ' has given you up.'), 'good');
    return letGo(s, c, safe ? 120 : 30);
  }
  if (m === 'hunting' && g.wet && s.lastGround === 4 && srand(s) < 0.7) {
    say(s, 'The water has taken your scent. ' + cap(theBeast(s, c)) + ' casts about on the bank, and loses you.', 'good');
    return letGo(s, c, 120);
  }
  if ((m === 'hunting' || m === 'curious') && d > 1) {
    if (d > reachOf(s, c)) stepTo(s, c, p.x, p.y, 1);
    if (d > 3) stepTo(s, c, p.x, p.y, 1);
    mark(s, c);
    const n = cheb(c, p);
    if (n > 1) {
      if (m === 'hunting')
        say(
          s,
          cap(theBeast(s, c)) +
            ' is still coming, from the ' +
            dirTo(s, c.x, c.y) +
            '. ' +
            (kindFor(s, c).stop || 'Trees, water or a door would stop it.'),
          'bad',
        );
      return;
    }
  }
  if (kindFor(s, c).tame) return TAMELY.sits(s, c);
  if (cheb(c, p) <= 1) meet(s, c);
  else if (m === 'warning') {
    // outside its ground again
    mark(s, c);
    if (d > 2) letGo(s, c, 0);
  }
}
function meet(s, c) {
  c.seen = true;
  seenKind(s, c).seen = 1;
  if (!c.on) engage(s, c, moodFor(s, c));
  startCombat(s, c, true);
}
// Out of doors the old way of moving leaves them to this. Below ground there are no days: there they move as they always did.
STEPPERS.push((s, c) => inOverworld(s) && livesWild(s, c));

/* ---------- signs ---------- */
function holdsPrint(s, i) {
  const t = s.terrain[i],
    Ho = X().holds;
  if (s.road[i]) return Ho.road;
  if (t === 4) return biomeOf(s).river.wet ? Ho.water : Ho.soft;
  if (biomeOf(s).melt) return Ho.snow;
  const st = s.sites[i];
  if (st && st.kind === 'spring') return Ho.wet;
  if (t === 5) return Ho.wet;
  if (t === 3) return Ho.wood;
  return t ? Ho.stony : biomeOf(s).river.dig ? Ho.soft : Ho.grass;
}
/* Everywhere a beast has been in the last day and a half, the last time it was there: tile -> { t, dir, doing }, dir 0 to 7
   the way it went on, -1 where it still is. Worked out once for each moment. */
const TRACKS = new WeakMap();
function tracksOf(s, c) {
  const rain = peekWild(s).rain || -1e9,
    key = [s.seed, s.area, s.time, c.ep ? c.ep.length : 0, c.x, c.y, rain].join(),
    have = TRACKS.get(c);
  if (have && have.key === key) return have.map;
  const map = new Map();
  let after = null;
  // it crosses a tile in ten minutes at its fastest, so none is missed
  const cut = Math.max(rain, ...(c.ep || []).map((e) => e.cut || -1e9));
  for (let t = s.time; t > s.time - 36 * HM && t > cut; t -= 10) {
    const w = whereBeast(s, s.area, c, t),
      i = idx(w.x, w.y);
    if (!after || after.i !== i) {
      const dir = after ? wayOf(after.x - w.x, after.y - w.y) : -1;
      after = { i, x: w.x, y: w.y };
      if (!map.has(i)) map.set(i, { t, dir, doing: w.doing });
    } else if (w.doing === 'drink' && map.get(i).t >= t && map.get(i).doing === 'walk') map.get(i).doing = 'drink';
  }
  TRACKS.set(c, { key, map });
  return map;
}
const wayOf = (dx, dy) => ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
/* The prints on a tile of this region, newest first: { c, t (when), age (hours), dir, doing }. */
function signsAt(s, x, y) {
  if (!inOverworld(s)) return [];
  const i = idx(x, y),
    keep = holdsPrint(s, i),
    out = [];
  if (!keep) return out;
  for (const c of living(s)) {
    if (!livesWild(s, c) || !c.den) continue;
    const g = tracksOf(s, c).get(i),
      age = g ? (s.time - g.t) / HM : 1e9;
    if (g && g.doing === 'walk' && kindFor(s, c).flies) continue; // it went by air
    if (age <= keep && (c.x !== x || c.y !== y)) out.push({ c, t: g.t, age, dir: g.dir, doing: g.doing });
  }
  return out.sort((a, b) => a.age - b.age);
}
const ageWord = (h) => X().ages.find((a) => h <= a[0])[1];
const signText = (s, g) =>
  kindFor(s, g.c).track +
  ': ' +
  howMany(s, g.c) +
  ', ' +
  ageWord(g.age) +
  (g.dir >= 0 ? ', going ' + DIRS[g.dir] : '') +
  (g.doing === 'drink' ? ((g.c.n || 1) > 1 ? '. They' : '. It') + ' came to drink' : '') +
  '.';
// What the land tells you as you come to a tile: at most one thing, the one that matters most.
function tellSigns(s) {
  if (s.over || s.combat || !inOverworld(s) || s.player.aloft) return;
  const p = s.player;
  for (const c of living(s))
    if (livesWild(s, c) && c.den && c.den[0] === p.x && c.den[1] === p.y && !told(s, 'den:' + s.area + c.id, 1e6)) {
      seenKind(s, c).den = [s.area, p.x, p.y];
      return say(s, kindFor(s, c).den, 'bad');
    }
  // on the wind: something near, upwind, that you cannot see
  if (TAMELY.birds && TAMELY.birds(s)) return;
  for (const c of living(s))
    if (livesWild(s, c) && !c.on && cheb(c, p) <= 3 && cheb(c, p) > 0 && !canSee(s, c) && carries(s, c, p) > 0.5) {
      if (told(s, 'smell:' + c.id, 240)) continue;
      return say(s, 'On the wind, from the ' + dirTo(s, c.x, c.y) + ', ' + kindFor(s, c).smell + '. It is close.', 'bad');
    }
  const g = signsAt(s, p.x, p.y)[0];
  if (g && !told(s, 'sign:' + g.c.id, 100))
    return say(s, signText(s, g) + (g.age < 3 && !kindFor(s, g.c).tame && !kindFor(s, g.c).flies ? ' Look out.' : ''));
}
// Calls: a pack going out to hunt is heard a long way off, and it is where the sound comes from.
function calls(s, from) {
  for (const c of living(s)) {
    if (!livesWild(s, c) || c.game || !c.den || c.on || cheb(c, s.player) > 14 || cheb(c, s.player) < 2) continue;
    const d = denOf(s, s.area, c);
    if (lying(s, c)) continue;
    for (const day of [dayOf(s.time) - 1, dayOf(s.time)]) {
      const q = stopsOf(s, s.area, c, d, day).find((e) => e[2] === 'hunt');
      if (q && q[0] > from && q[0] <= s.time && !told(s, 'call:' + c.id, 600)) {
        const w = whereBeast(s, s.area, c, q[0]);
        return say(
          s,
          cap(kindFor(s, c).call) +
            ' to the ' +
            dirTo(s, w.x, w.y) +
            ': ' +
            howMany(s, c) +
            ', ' +
            (kindFor(s, c).out || 'going out to hunt') +
            '.',
          'bad',
        );
      }
    }
  }
}
// You have left this land: whatever was after you there, or with you, goes back to its own day.
function leaveBehind(s, id) {
  const m = s.areas[id].map;
  if (s.areas[id].kind !== 'region' || !inOverworld(s)) return; // only gone indoors
  for (const c of ((m && m.creatures) || []).concat(s.areas[id].game || []))
    if (c.on) (c.on = null), (c.ep[c.ep.length - 1].low = s.time);
}
let began = null; // the clock when the action now being taken began (only while it runs)
SYSTEMS.push({
  id: 'beasts',
  fn(s, dt) {
    if (began === null) began = s.time - dt * HM;
    if (s.weather.storm && inOverworld(s)) wild(s).rain = s.time; // rain, snow and dust cover every print
  },
});
/* After anything you do out of doors, the beasts have had the same time as you. (The steppers above keep the old rules'
   hands off them, so all of it happens here, once.) */
on('did', (s, d) => {
  const from = began;
  began = null;
  if (!s.over) {
    // where you were before this step, for going back from a meeting
    const w = wild(s),
      p = s.player;
    if (w.at && w.at[0] !== s.area && s.areas[w.at[0]]) leaveBehind(s, w.at[0]);
    if (!w.at || w.at[0] !== s.area || w.at[1] !== p.x || w.at[2] !== p.y) (w.from = w.at), (w.at = [s.area, p.x, p.y]);
  }
  if (s.over || s.combat || (from === null && d.id !== 'move')) return;
  if (!inOverworld(s)) return placeBeasts(s);
  noticeAll(s);
  if (s.combat || s.over) return;
  if (d.id === 'move') tellSigns(s);
  if (from !== null && from <= s.time) calls(s, from);
});
// A new traveller sets out with none close by: one whose day would bring it there stays in its den for the morning.
on('worldBorn', (s) => {
  placeBeasts(s, [s.area]);
  for (const c of living(s))
    if (livesWild(s, c) && !kindFor(s, c).tame && !kindFor(s, c).flies && cheb(c, s.player) < 8) {
      c.ep = [{ tr: [[s.time, c.den[0], c.den[1]]], low: s.time + 180 }];
      [c.x, c.y] = c.den;
    }
});

/* ---------- watching, and reading what they leave ---------- */
// The nearest one you can see that is not on to you.
const inView = (s) =>
  living(s)
    .filter((c) => livesWild(s, c) && !c.friend && cheb(c, s.player) <= 5 && canSee(s, c))
    .sort((a, b) => cheb(a, s.player) - cheb(b, s.player))[0] || null;
function watchBeast(s) {
  const c = inView(s);
  if (!c || s.over || s.combat) return false;
  const sp = spOf(s, c),
    k = seenKind(s, c),
    w = whereBeast(s, s.area, c, s.time),
    m = moodOf(s, c);
  advance(s, 10, 'rest');
  if (s.over) return true;
  k.day = habitOf(s, sp);
  k.n = c.n;
  say(
    s,
    cap(theBeast(s, c)) +
      ', ' +
      dirTo(s, w.x, w.y) +
      '. ' +
      moodText(s, c, m) +
      (m === 'asleep' ? '' : ' ' + reasonText(s, c)) +
      ' Its kind ' +
      X().habits[k.day].text +
      '.',
  );
  return true;
}
// Grazers go to water every day: from their prints you can tell where it is.
function waterWord(s, c, k) {
  if (spOf(s, c).form !== 'grazer') return '';
  for (const [i, q] of tracksOf(s, c))
    if (q.doing === 'drink') {
      const x = i % W,
        y = Math.floor(i / W);
      k.water = [s.area, x, y];
      if (x === s.player.x && y === s.player.y) return '';
      return 'There is mud between the toes: they have been to water, ' + dirTo(s, x, y) + ' of here. ';
    }
  return '';
}
function readPrints(s) {
  const p = s.player,
    g = signsAt(s, p.x, p.y)[0];
  if (!g || s.over || s.combat) return false;
  advance(s, 5, 'rest');
  const w = wild(s),
    sp = spOf(s, g.c),
    k = seenKind(s, g.c),
    drank = g.doing === 'drink';
  k.day = habitOf(s, sp);
  k.n = g.c.n;
  if (drank) k.water = [s.area, p.x, p.y];
  w.marks = w.marks.filter((q) => !(q.a === s.area && q.x === p.x && q.y === p.y)).slice(-39);
  w.marks.push({ a: s.area, x: p.x, y: p.y, dir: g.dir, t: Math.round(g.t), sp: g.c.sp });
  say(
    s,
    cap(aOrAn(sp.name)) +
      (g.c.n > 1 ? ', one of ' + ['', 'one', 'two', 'three', 'four', 'five'][g.c.n] : ', alone') +
      ', ' +
      ageWord(g.age) +
      (g.dir >= 0 ? ', gone ' + DIRS[g.dir] : '') +
      '. Its kind ' +
      X().habits[k.day].text +
      '. ' +
      waterWord(s, g.c, k) +
      'You mark it on your map.',
  );
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || !inOverworld(s) || s.player.aloft) return;
  const c = inView(s);
  if (c) a.push({ id: 'watchBeast', label: 'Watch ' + theBeast(s, c), hint: X().moods[moodOf(s, c)].word + ', 10 min' });
  const p = s.player,
    g = signsAt(s, p.x, p.y)[0];
  if (g && !peekWild(s).marks.some((q) => q.a === s.area && q.x === p.x && q.y === p.y && Math.abs(q.t - g.t) < 90))
    a.push({ id: 'readPrints', label: 'Read the prints', hint: '5 min' });
});
NOTES.push((s) => {
  const kn = peekWild(s).know;
  return Object.keys(kn)
    .filter((n) => !kn[n].great && (kn[n].day || kn[n].fear || kn[n].den))
    .map((n) => ({
      label: 'The ' + n,
      text: [
        kn[n].day ? cap(X().habits[kn[n].day].text) + '.' : '',
        kn[n].fear ? cap(C.carvings.weak.find((w) => w.id === kn[n].fear).says) + '.' : '',
        kn[n].water ? 'It drinks at a place you know.' : '',
        kn[n].den ? 'You have stood in its den.' : '',
      ]
        .filter(Boolean)
        .join(' '),
    }));
});

export {
  VEC,
  windAt,
  TAMELY,
  canSee,
  carries,
  away,
  living,
  livingIn,
  open,
  packOf,
  reasonText,
  told,
  lying,
  cheb,
  howMany,
  kindOf,
  letGo,
  livesWild,
  moodFor,
  moodOf,
  moodText,
  kindFor,
  formFor,
  peekWild,
  placeBeasts,
  readPrints,
  seenKind,
  signsAt,
  signText,
  tracksOf,
  holdsPrint,
  engage,
  mark,
  watchBeast,
  whereBeast,
  whyOf,
  windFrom,
  windWord,
};
