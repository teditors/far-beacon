/* What the road teaches: water and cold, from hard questions to ones you have an answer to (commission 12).
   Content: content/roadlore.js. Switch: `roadlore`.

   Kept in s.lore (it belongs to the world: it is all in your notebook, so the next traveller has it):
     k     what you know, by id: the day you learned it          n     deeds that count toward it, by name
     been  waters you have drunk from, 'area:tile'               day   the last day counted      out   the last night out
     dew   the day you last gathered it      low   places dug, 'area:tile'      grass  until when your clothes are stuffed
     roots places where you have been at the roots     hole  { a, i, until } the hole you have dug yourself */
import { C, H, TERR, W, biomeOf, clock, idx, on, say } from './core.js';
import { inOverworld, mapOf } from './areas.js';
import { ACTIONS, NOTES, SHELTERS, SWITCHES } from './hooks.js';
import { DIRS, dirTo, groundHere, here, inShelter, siteHere } from './map.js';
import { topUp } from './actions.js';
import { TALK_MORE } from './residents.js';
import { expose } from './ills.js';
import { climate } from './perils.js';
import { gainXp } from './progress.js';
import { SOURCES, waterCap } from './stats.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['roadlore', 'What the road teaches: water and cold can be learned']);
const X = () => C.roadlore;
const byLore = (id) => X().lore.find((q) => q.id === id);
const lore = (s) => (s.lore = s.lore || { k: {}, n: {}, been: [] });
const knows = (s, id) => !s.off.roadlore && !!(s.lore && s.lore.k[id]);
const placeKey = (s) => s.area + ':' + here(s);
const gotOf = (s, q) => (q.got[climate(s)] === undefined ? q.got[''] : q.got[climate(s)]);
const dayNow = (s) => clock(s).day;

/* ---------- learning ---------- */
function count(s, deed) {
  if (s.off.roadlore) return;
  const L = lore(s);
  L.n[deed] = (L.n[deed] || 0) + 1;
  for (const q of X().lore) {
    if (L.k[q.id] || !q.from[deed]) continue;
    let sum = 0;
    for (const d in q.from) sum += (L.n[d] || 0) / q.from[d];
    if (sum < 0.999) continue;
    L.k[q.id] = dayNow(s);
    say(s, q.learned, 'good');
    gainXp(s, 10);
  }
}
// Somebody who knows teaches you the next thing you do not: its name in words, or null if you know it all.
function teach(s) {
  if (s.off.roadlore) return null;
  const L = lore(s),
    q = X().lore.find((k) => !L.k[k.id]);
  if (!q) return null;
  L.k[q.id] = dayNow(s);
  return q.name.toLowerCase() + '. ' + q.text;
}
const DUG = ['dig', 'melt', 'digLow'];
on('did', (s, d) => {
  if (s.off.roadlore || s.over || !s.player) return;
  if (d.id === 'fill' || d.id === 'boil' || d.id === 'strain') {
    const st = siteHere(s),
      L = lore(s),
      k = placeKey(s);
    if (st && (st.foul || st.foulWater) && st.known !== false) count(s, 'foul');
    if (!L.been.includes(k)) {
      L.been.push(k);
      if (L.been.length > 60) L.been.shift();
      count(s, 'springs');
    }
  }
  if (DUG.includes(d.id)) count(s, 'dug');
});
/* ---------- as time passes ---------- */
SYSTEMS.push({
  id: 'roadlore',
  fn(s) {
    const L = lore(s),
      d = dayNow(s),
      h = clock(s).hour;
    if (L.day === undefined) L.day = d;
    if (d > L.day) {
      L.day = d;
      count(s, 'days');
    }
    if (h >= 1 && h < 4 && L.out !== d && inOverworld(s) && !(siteHere(s) && siteHere(s).kind === 'well')) {
      L.out = d;
      count(s, 'nights');
    }
    if (s.player.warmth < 30 && !(L.cold > s.time)) {
      L.cold = s.time + 12 * 60;
      count(s, 'chilled');
    }
    if (s.player.water <= 0) {
      if (!L.dry) (L.dry = 1), count(s, 'dry');
    } else if (s.player.water > 2) delete L.dry;
    if (L.grass && L.grass <= s.time) {
      delete L.grass;
      say(s, byLore('stuffed').spent);
    }
    if (L.hole && L.hole.until <= s.time) delete L.hole;
  },
});
SOURCES.push({
  id: 'roadlore',
  fn(s, out) {
    const L = s.lore;
    if (!L) return;
    for (const q of X().lore) if (q.mods && L.k[q.id]) for (const m of q.mods) out.push(m);
    if (L.grass > s.time) for (const m of byLore('stuffed').while) out.push(m);
  },
});
SHELTERS.push((s) => {
  const h = !s.off.roadlore && s.lore && s.lore.hole;
  return !!h && h.a === s.area && h.i === here(s) && h.until > s.time;
});
// The next traveller sets out in their own coat.
on('did', (s, d) => {
  if (d.id === 'nextTraveller' && s.lore) delete s.lore.grass;
});

/* ---------- what you can do, once you know how ---------- */
const spring = (s, k) => s.sites[k] && s.sites[k].kind === 'spring';
// The nearest spring you have not found, within so many tiles.
function hiddenSpring(s, far) {
  let best = null,
    bd = far + 0.5;
  for (const k in s.sites) {
    if (!spring(s, k) || s.sites[k].seen) continue;
    const d = Math.hypot((k % W) - s.player.x, Math.floor(k / W) - s.player.y);
    if (d < bd) (bd = d), (best = +k);
  }
  return best;
}
const show = (s, k) => {
  s.sites[k].seen = true;
  s.seen[k] = 1;
};
on('did', (s, d) => {
  if (d.id !== 'move' || !knows(s, 'green') || !inOverworld(s) || s.combat || s.over) return;
  if (!clock(s).isDay || s.weather.storm || groundHere(s).blind) return;
  const k = hiddenSpring(s, X().near);
  if (k === null) return;
  show(s, k);
  say(s, 'The green is darker to the ' + dirTo(s, k % W, Math.floor(k / W)) + '. There is water there. You mark it.', 'good');
});
// Low ground: flat, dry, and beside a river bed or the foot of a hill.
function lowAt(s, px, py) {
  const i = idx(px, py);
  if (s.terrain[i] !== 0 || s.sites[i] || (s.lore && (s.lore.low || []).includes(s.area + ':' + i))) return false;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const x = px + dx,
      y = py + dy;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const t = TERR[s.terrain[idx(x, y)]];
    if (t === 'river' || t === 'hill') return true;
  }
  return false;
}
const outside = (s) => !s.over && !s.combat && !s.off.roadlore && inOverworld(s) && !s.player.aloft;
const room = (s) => waterCap(s) - s.player.water > 0.3;
const CAN = {
  dew: (s) =>
    knows(s, 'dew') &&
    outside(s) &&
    room(s) &&
    !s.weather.storm &&
    clock(s).hour >= 4 &&
    clock(s).hour < 9 &&
    s.lore.dew !== dayNow(s),
  low: (s) => knows(s, 'low') && outside(s) && room(s) && lowAt(s, s.player.x, s.player.y),
  dry: (s) =>
    knows(s, 'dry') &&
    outside(s) &&
    s.player.water < 1 &&
    [0, 1, 3, 4].includes(s.terrain[here(s)]) &&
    !(s.lore.roots || []).includes(placeKey(s)),
  strain: (s) => {
    const st = siteHere(s);
    return (
      knows(s, 'strain') &&
      !s.over &&
      !s.combat &&
      !!st &&
      ((st.kind === 'spring' && st.known && st.foul) || (st.kind === 'ruin' && st.foulWater && st.water > 0.05))
    );
  },
  stuffed: (s) =>
    knows(s, 'stuffed') &&
    outside(s) &&
    s.player.warmth < 80 &&
    !(s.lore.grass > s.time) &&
    [0, 3].includes(s.terrain[here(s)]) &&
    !biomeOf(s).melt,
  burrow: (s) =>
    knows(s, 'burrow') &&
    outside(s) &&
    !inShelter(s) &&
    !siteHere(s) &&
    [0, 1, 3].includes(s.terrain[here(s)]) &&
    (s.weather.storm || s.player.warmth < 50 || !clock(s).isDay),
};
const brings = (s, q) => q.said.replace('{got}', gotOf(s, q).toFixed(1));
function gatherDew(s) {
  if (!CAN.dew(s)) return false;
  const q = byLore('dew');
  s.lore.dew = dayNow(s);
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  topUp(s, gotOf(s, q));
  say(s, brings(s, q), 'good');
  return true;
}
function digLow(s) {
  const q = byLore('low');
  if (!CAN.low(s)) return false;
  if (s.player.stamina < q.act.stamina) {
    say(s, 'You have not the strength to dig. Rest first.');
    return false;
  }
  s.player.stamina -= q.act.stamina;
  (s.lore.low = (s.lore.low || []).slice(-40)).push(placeKey(s));
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  topUp(s, gotOf(s, q));
  say(s, brings(s, q), 'good');
  return true;
}
function suckRoots(s) {
  if (!CAN.dry(s)) return false;
  const q = byLore('dry');
  s.lore.roots = (s.lore.roots || []).slice(-30).concat(placeKey(s));
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  topUp(s, gotOf(s, q));
  say(s, brings(s, q));
  expose(s, 'foul', 55);
  return true;
}
function strain(s) {
  if (!CAN.strain(s)) return false;
  const q = byLore('strain'),
    st = siteHere(s);
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  if (st.kind === 'ruin') st.water -= topUp(s, st.water);
  else topUp(s);
  say(s, q.act.said, 'good');
  return true;
}
function stuffClothes(s) {
  if (!CAN.stuffed(s)) return false;
  const q = byLore('stuffed');
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  s.lore.grass = s.time + q.act.hours * 60;
  s.player.warmth = Math.min(100, s.player.warmth + 8);
  say(s, q.said, 'good');
  return true;
}
function burrow(s) {
  const q = byLore('burrow');
  if (!CAN.burrow(s)) return false;
  if (s.player.stamina < q.act.stamina) {
    say(s, 'You have not the strength to dig. Rest first.');
    return false;
  }
  s.player.stamina -= q.act.stamina;
  advance(s, q.act.mins, 'rest');
  if (s.over) return true;
  s.lore.hole = { a: s.area, i: here(s), until: s.time + q.lasts * 60 };
  say(s, q.said, 'good');
  return true;
}
const DOES = { dew: 'gatherDew', low: 'digLow', dry: 'suckRoots', strain: 'strain', stuffed: 'stuffClothes', burrow: 'burrow' };
ACTIONS.push((s, st, a) => {
  if (s.combat || !s.lore) return;
  for (const id in DOES)
    if (CAN[id](s)) {
      const q = byLore(id);
      a.push({ id: DOES[id], label: q.act.label, hint: q.act.hint.replace('{got}', q.got ? gotOf(s, q).toFixed(1) : '') });
    }
});

/* ---------- a friend in a town shows you where they drink ---------- */
// The nearest spring of the town's country you have not found: { k, dir } or null.
function townSpring(s, town) {
  const id = (town && town.area) || s.town.area || 'overworld',
    m = s.areas[id] && (id === s.area || s.areas[id].map) ? mapOf(s, id) : null;
  if (!m || !m.sites) return null;
  const cx = town ? town.x : s.town.x,
    cy = town ? town.y : s.town.y;
  let best = null,
    bd = 1e9;
  for (const k in m.sites) {
    if (m.sites[k].kind !== 'spring' || m.sites[k].seen) continue;
    const dx = (k % W) - cx,
      dy = Math.floor(k / W) - cy,
      d = Math.hypot(dx, dy);
    if (d < bd) (bd = d), (best = { m, k: +k, dir: DIRS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8] });
  }
  return best;
}
TALK_MORE.push({
  options: (s, p, lv) =>
    s.off.roadlore || p.age === 'child' || lv < X().ask.level || lore(s).asked === p.town + dayNow(s)
      ? []
      : [{ id: 'water', label: X().ask.label, go: 'Ask' }],
  use(s, p, id) {
    if (id !== 'water') return null;
    const t = [s.town].concat(s.towns || []).find((q) => (q.id || 'town') === p.town),
      f = townSpring(s, t);
    lore(s).asked = p.town + dayNow(s);
    if (!f) return X().ask.none;
    f.m.sites[f.k].seen = true;
    f.m.seen[f.k] = 1;
    if (!f.m.sites[f.k].foul) f.m.sites[f.k].known = true;
    count(s, 'asked');
    return X().ask.told.replace('{dir}', f.dir);
  },
});
NOTES.push((s) =>
  s.off.roadlore || !s.lore
    ? []
    : X()
        .lore.filter((q) => s.lore.k[q.id])
        .map((q) => ({ label: 'What the road has taught you: ' + q.name.toLowerCase(), text: q.text })),
);

export { suckRoots, teach, knows, lowAt, gatherDew, digLow, strain, stuffClothes, burrow };
