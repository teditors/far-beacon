/* Losing your way (commission 12). In fog, in a storm, in a thick wood, at night under cloud or among hills with iron in
   them you grow less sure of your way with every step that has nothing to hold on to; and after a while you do not know
   where you are. The map then shows where you think you are. Content: content/astray.js. Switch: `astray`.

   Fog follows from the seed and the day (fogOf): nothing is kept of it but what has been said.
   Kept in s.way: doubt  how unsure you are   sure [area, x, y] where you last knew it   warned   told  what fog you were told of
     lost  while you are astray: { dx, dy  how far out you are; t, why, steps; map { area: what you had seen when it began };
           tried  where you have looked about you already } */
import { C, H, TERR, W, biomeOf, clock, emit, idx, on, say, srand, stream } from './core.js';
import { inOverworld, mapOf, nearIds, townInRegion } from './areas.js';
import { gainXp } from './progress.js';
import { packGrid, unpackGrid } from './grids.js';
import { ACTIONS, NOTES, SIGHTS, SKY_WORDS, SWITCHES } from './hooks.js';
import { groundHere, inShelter, siteHere } from './map.js';
import { BUSY, climate, ended } from './perils.js';
import { restHour } from './actions.js';
import { markHere } from './script.js';
import { SOURCES, stat } from './stats.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['astray', 'Fog, and losing your way']);
const X = () => C.astray;
const way = (s) => (s.way = s.way || { doubt: 0 });
const lostNow = (s) => (!s.off.astray && s.way && s.way.lost) || null;
const dayAt = (t) => Math.floor((t + 360) / 1440);
const at = (day, hour) => day * 1440 - 360 + hour * 60;

/* ---------- fog ---------- */
// The fog of that day in the country you are in: { from, to } in minutes, or null.
function fogOf(s, day) {
  const F = X().fog,
    r = stream(s.seed, 'fog:' + s.area + ':' + day);
  if (day < 2 || r() >= (F.chance[climate(s)] || 0)) return null;
  const from = F.from[0] + r() * (F.from[1] - F.from[0]),
    to = r() < F.long ? 17 + r() * 3 : F.to[0] + r() * (F.to[1] - F.to[0]);
  return { from: at(day, from), to: at(day, to) };
}
function fogNow(s, t = s.time) {
  if (s.off.astray || s.weather.storm || !inOverworld(s)) return false;
  const f = fogOf(s, dayAt(t));
  return !!f && t >= f.from && t < f.to;
}
const fogTomorrow = (s) =>
  !s.off.astray && !s.weather.storm && inOverworld(s) && clock(s).hour >= 17 && !!fogOf(s, dayAt(s.time) + 1);
const skyWord = (s) => (fogNow(s) ? 'Fog' : fogTomorrow(s) ? 'Still and damp' : null);
SKY_WORDS.push(skyWord);
SIGHTS.push((s, r) => (fogNow(s) ? Math.min(r, X().fog.sight) : r));
SOURCES.push({
  id: 'fog',
  fn(s, out) {
    if (!s.off.astray && s.way && s.way.foggy && inOverworld(s)) out.push({ stat: 'cold', op: 'add', value: X().fog.cold });
  },
});
SYSTEMS.push({
  id: 'fog',
  fn(s) {
    if (s.off.astray || !inOverworld(s)) return;
    const G = way(s),
      now = fogNow(s),
      d = dayAt(s.time);
    if (now && !G.foggy) say(s, X().fog.comes, 'bad');
    if (!now && G.foggy && !s.weather.storm) say(s, X().fog.goes, 'good');
    if (now) G.foggy = 1;
    else delete G.foggy;
    if (fogTomorrow(s) && G.eve !== d) {
      G.eve = d;
      say(s, X().fog.eve);
    }
  },
});

/* ---------- what you have to go by ---------- */
const ironHills = (s, area) => stream(s.seed, 'iron:' + area)() < X().stone.chance;
const compass = (s) => s.player.items.some((i) => i.base === 'compass' && i.eq);
const cloudy = (s) => s.weather.changeAt - s.time < 150;
// What keeps you from seeing your way here, or null.
function blindBy(s) {
  const t = TERR[s.terrain[s.player.y * W + s.player.x]];
  if (!inOverworld(s) || s.player.aloft) return null;
  if (fogNow(s)) return 'fog';
  if (s.weather.storm) return 'storm';
  if ((t === 'hill' || t === 'mountain') && ironHills(s, s.area) && compass(s)) return 'stone';
  if (groundHere(s).blind) return 'wood';
  if (!clock(s).isDay && cloudy(s) && stat(s, 'nightSight', 0) <= 0) return 'dark';
  return null;
}
// Something to hold on to: a road, a river, a known place, the smoke of a town.
function guide(s) {
  const p = s.player,
    i = idx(p.x, p.y),
    st = siteHere(s),
    town = townInRegion(s, s.area);
  if (s.road && s.road[i]) return 'road';
  if (TERR[s.terrain[i]] === 'river') return 'water';
  if (st && st.visited) return 'place';
  if (town && Math.max(Math.abs(p.x - town.x), Math.abs(p.y - town.y)) <= 5) return 'town';
  return null;
}
const keen = (s) => X().keen.includes(s.char.cls);
function seenThen(s, area) {
  const L = lostNow(s);
  if (!L || !L.map[area]) return null;
  return typeof L.map[area] === 'string' ? unpackGrid(L.map[area]) : L.map[area];
}
function lose(s, why) {
  const G = way(s),
    map = {},
    side = () => (srand(s) < 0.5 ? -1 : 1) * (1 + Math.floor(srand(s) * 2));
  for (const id of [...nearIds(s), s.area]) {
    const m = s.areas[id] && (id === s.area || s.areas[id].map) ? mapOf(s, id) : null;
    if (m && m.seen) map[id] = packGrid(m.seen);
  }
  G.lost = { dx: side(), dy: side(), t: s.time, why, steps: 0, map, tried: [] };
  say(s, X().lost, 'bad');
  emit(s, 'strayed', { why });
}
function putRight(s, how) {
  const G = way(s);
  G.doubt = 0;
  delete G.warned;
  if (!G.lost) return;
  delete G.lost;
  ended(s);
  if (X().right[how]) say(s, X().right[how], 'good');
  emit(s, 'righted', { how });
  gainXp(s, 6);
}
// The land you see from here, is it land that you knew?
function recognise(s) {
  const p = s.player,
    then = seenThen(s, s.area),
    L = lostNow(s);
  if (!L) return;
  const g = guide(s);
  // a place you had never seen tells you nothing of where you are
  if (g === 'town' || (g === 'place' && then && then[idx(p.x, p.y)])) return putRight(s, 'place');
  if (g === 'water') return putRight(s, 'water');
  if (g === 'road' && then && then[idx(p.x, p.y)]) return putRight(s, 'road');
  if (blindBy(s)) return;
  let n = 0;
  const r = clock(s).isDay ? 2 : 1;
  for (let y = Math.max(0, p.y - r); y <= Math.min(H - 1, p.y + r); y++)
    for (let x = Math.max(0, p.x - r); x <= Math.min(W - 1, p.x + r); x++) if (then && then[idx(x, y)]) n++;
  if (n >= (r > 1 ? 7 : 4)) return putRight(s, 'land');
  for (const k in s.sites)
    if (s.sites[k].kind === 'beacon' && Math.hypot((k % W) - p.x, Math.floor(k / W) - p.y) <= 12) return putRight(s, 'beacon');
}
on('did', (s, d) => {
  if (s.off.astray || s.over || !s.player || !s.char) return;
  if (d.id === 'nextTraveller') return void (s.way = { doubt: 0 });
  const G = way(s),
    p = s.player;
  if (!inOverworld(s) || p.aloft) {
    // in a town they show you on your own map; anywhere else indoors, you know which door you came in at
    if (G.lost && s.areas[s.area] && s.areas[s.area].kind === 'town') putRight(s, 'told');
    return;
  }
  if (d.id === 'readMarks' && G.lost) return putRight(s, 'place');
  if (d.id !== 'move') return void (G.lost && recognise(s));
  const why = blindBy(s),
    g = guide(s);
  if (!why || g) {
    G.doubt = g ? 0 : Math.max(0, G.doubt - 2);
    if (!G.doubt) delete G.warned;
    if (G.lost) recognise(s);
    if (!G.lost) G.sure = [s.area, p.x, p.y];
    return;
  }
  const D = X().doubt;
  let more = D[why];
  if (compass(s) && why !== 'stone') more *= D.helps.compass;
  if (keen(s)) more *= D.helps.keen;
  G.doubt += more;
  if (G.lost) {
    const L = G.lost;
    L.steps++;
    if (srand(s) < X().drift) {
      const k = srand(s) < 0.5 ? 'dx' : 'dy';
      L[k] = Math.max(-X().most, Math.min(X().most, L[k] + (L[k] < 0 ? -1 : 1)));
    }
    return recognise(s);
  }
  if (G.doubt >= D.warn && !G.warned) {
    G.warned = 1;
    say(s, X().warn[why], 'bad');
  } else if (G.warned && G.doubt >= D.lost && srand(s) < D.chance) lose(s, why);
});
BUSY.push((s) => !!lostNow(s));

/* ---------- for the map and the panel ---------- */
// Where you think you are, against where you are: { dx, dy, r } or null.
const believed = (s) => {
  const L = lostNow(s);
  return L && inOverworld(s) ? { dx: L.dx, dy: L.dy, r: Math.min(7, 3 + L.steps / 4) } : null;
};
// How fast you turn without knowing it, in radians a second, walking with nothing to see (0 when you can see your way).
function veer(s) {
  if (s.off.astray || !s.char || !inOverworld(s) || !blindBy(s) || guide(s) || compass(s)) return 0;
  return X().veer * (stream(s.seed, 'veer:' + Math.floor(s.time / 200))() < 0.5 ? -1 : 1) * (keen(s) ? 0.4 : 1);
}

/* ---------- ways to be put right ---------- */
function chances(s) {
  const p = s.player,
    t = TERR[s.terrain[idx(p.x, p.y)]],
    why = blindBy(s);
  return {
    hill: (t === 'hill' || t === 'mountain') && why !== 'fog',
    clear: !why && clock(s).isDay,
    stars: !why && !clock(s).isDay,
    fog: why === 'fog',
    storm: why === 'storm',
    wood: why === 'wood',
    dark: !clock(s).isDay,
    snow: !!biomeOf(s).melt,
    keen: keen(s),
    compass: compass(s) && why !== 'stone',
    marks: !!markHere(s),
  };
}
function chanceBy(s, id) {
  const q = X().ways[id],
    f = chances(s);
  let p = q.base;
  for (const k in q.flags) if (f[k]) p += q.flags[k];
  return Math.max(0.05, Math.min(0.96, p));
}
const spot = (s) => s.area + ':' + idx(s.player.x, s.player.y) + (blindBy(s) || '');
function getBearings(s) {
  const L = lostNow(s);
  if (!L || s.over || L.tried.includes(spot(s))) return false;
  const q = X().ways.bearings,
    p = chanceBy(s, 'bearings');
  advance(s, q.mins, 'rest');
  if (s.over) return true;
  L.tried = L.tried.concat(spot(s)).slice(-8);
  const ok = srand(s) < p;
  if (ok) putRight(s, 'bearings');
  say(s, ok ? q.yes : q.no, ok ? 'good' : '');
  return true;
}
const canTrace = (s) => {
  const L = lostNow(s),
    q = s.way && s.way.sure;
  return !!L && !!q && q[0] === s.area && !L.traced;
};
function traceBack(s) {
  if (!canTrace(s) || s.over) return false;
  const L = lostNow(s),
    q = X().ways.prints,
    ok = srand(s) < chanceBy(s, 'prints'),
    [, x, y] = s.way.sure,
    far = Math.abs(x - s.player.x) + Math.abs(y - s.player.y);
  s.player.stamina = Math.max(1, s.player.stamina - 2 * (ok ? far : 3));
  advance(s, ok ? 15 + 18 * far : 50, 'move');
  if (s.over) return true;
  if (ok) {
    s.player.x = x;
    s.player.y = y;
    s.lastGround = s.terrain[idx(x, y)];
    putRight(s, 'prints');
  } else L.traced = 1;
  say(s, ok ? q.yes : q.no, ok ? 'good' : '');
  return true;
}
// Wait for the fog or the storm to pass, for as long as you dare.
function waitOut(s) {
  const why = blindBy(s);
  if (s.over || s.combat || s.moment || (why !== 'fog' && why !== 'storm')) return false;
  for (let i = 0; i < 10 && !s.over && blindBy(s) === why && s.player.water > 1 && s.player.warmth > 20; i++) restHour(s);
  if (s.over) return true;
  const gone = blindBy(s) !== why;
  say(s, gone ? X().ways.wait.yes : X().ways.wait.still, gone ? 'good' : '');
  if (gone) s.way && (s.way.doubt = 0);
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.moment || s.off.astray || !inOverworld(s) || s.player.aloft) return;
  const W1 = X().ways,
    word = (p) => C.encounters.odds.find(([q]) => p >= q)[1],
    why = blindBy(s);
  if (lostNow(s)) {
    if (!lostNow(s).tried.includes(spot(s)))
      a.push({
        id: 'getBearings',
        label: W1.bearings.label,
        hint: word(chanceBy(s, 'bearings')) + ', 30 min',
        p: chanceBy(s, 'bearings'),
      });
    if (canTrace(s))
      a.push({
        id: 'traceBack',
        label: W1.prints.label,
        hint: word(chanceBy(s, 'prints')) + ', ' + W1.prints.hint,
        p: chanceBy(s, 'prints'),
      });
  }
  if ((lostNow(s) || (s.way && s.way.warned) || inShelter(s)) && (why === 'fog' || why === 'storm'))
    a.push({ id: 'waitOut', label: W1.wait.label, hint: W1.wait.hint });
});
NOTES.push((s) => (lostNow(s) ? [{ label: X().unsure, text: X().note }] : []));
// Told the first time you stand among hills with iron in them, with a compass in your hand.
on('did', (s, d) => {
  if (d.id !== 'move' || s.off.astray || s.over || !s.char || !inOverworld(s) || blindBy(s) !== 'stone') return;
  const G = way(s);
  if ((G.iron = G.iron || []).includes(s.area)) return;
  G.iron.push(s.area);
  say(s, X().stone.text, 'bad');
});

export { believed, blindBy, fogNow, fogOf, getBearings, lostNow, seenThen, skyWord, traceBack, veer, waitOut };
