/* People with plans (commission 12): somebody who needs you at once, and somebody who follows you until you sleep. Content:
   content/plans.js. Switch: `plans`. Which day brings which follows from the seed; whether they find you at a good moment
   is up to perils.js, so that troubles take turns.

   s.plan = { id: 'need' | 'thief', t: when it began, day,
     need:  case, who   at: [area, x, y], by: the time it is too late, on: 1 once you have said you will come
     thief: n  signs seen   safe: until when the pack is tied to you   loot: { coin, item }, at, by  once you are robbed } */
import { C, H, W, biomeOf, byId, clock, idx, on, say, srand, stream } from './core.js';
import { inOverworld, inTownBlock } from './areas.js';
import { blindBy } from './astray.js';
import { hazardAt } from './hazards.js';
import { ACTIONS, NOTES, SWITCHES } from './hooks.js';
import { itemName } from './items.js';
import { DIRS, passable, siteHere } from './map.js';
import { ENDS, FILL, startMoment } from './moments.js';
import { BUSY, ended, quiet } from './perils.js';
import { gainXp } from './progress.js';
import { teach } from './roadlore.js';
import { sleep } from './actions.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['plans', 'People with plans: a thief who follows, somebody who needs you']);
const X = () => C.plans;
const planOf = (s, id) => (!s.off.plans && s.plan && (!id || s.plan.id === id) ? s.plan : null);
const dayAt = (t) => Math.floor((t + 360) / 1440);
BUSY.push((s) => !!planOf(s));

/* ---------- words ---------- */
const hoursLeft = (m) =>
  m < 75 ? 'an hour' : m < 150 ? 'two hours' : m < 330 ? 'a few hours' : m < 600 ? 'half a day' : 'most of a day';
const farWord = (d) => (d <= 1 ? 'right here' : d <= 2 ? 'a short walk' : d <= 4 ? 'an hour or two' : 'a few hours');
// The way to a spot of this plan: { dir, d } while you are in its country.
function wayTo(s, at) {
  if (!at || at[0] !== s.area) return null;
  const dx = at[1] - s.player.x,
    dy = at[2] - s.player.y;
  return {
    dir: dx || dy ? DIRS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8] : 'here',
    d: Math.max(Math.abs(dx), Math.abs(dy)),
  };
}
function tell(s, text) {
  const q = s.plan,
    w = q && wayTo(s, q.at);
  return text
    .replace('{far}', w ? farWord(w.d) : 'a long way')
    .replace('{dir}', w ? w.dir : 'other country')
    .replace('{hours}', q && q.by ? hoursLeft(q.by - s.time) : 'time');
}
FILL.push((text, s) => {
  const q = planOf(s);
  if (!q) return text;
  const c = q.case && X().need.cases.find((k) => k.id === q.case);
  return tell(s, c ? text.replace('{ask}', c.ask).replace('{who}', c.who) : text);
});

/* ---------- places ---------- */
// A dry, open tile you can walk to from here, so many steps off; or null.
function spotNear(s, [lo, hi], r) {
  const from = idx(s.player.x, s.player.y),
    d = new Map([[from, 0]]),
    q = [from],
    good = [];
  while (q.length) {
    const i = q.shift(),
      n = d.get(i);
    if (n >= hi) continue;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const x = (i % W) + dx,
        y = Math.floor(i / W) + dy,
        j = idx(x, y);
      if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2 || d.has(j) || !passable(s, x, y) || inTownBlock(s, x, y)) continue;
      d.set(j, n + 1);
      q.push(j);
      if (n + 1 >= lo && !s.sites[j] && [0, 1, 3].includes(s.terrain[j]) && !hazardAt(s, s.area, j, s.time)) good.push(j);
    }
  }
  if (!good.length) return null;
  const j = good[Math.floor(r() * good.length)];
  return { at: [s.area, j % W, Math.floor(j / W)], steps: d.get(j) };
}

/* ---------- a day brings one, or none ---------- */
function begin(s, id, day, r) {
  if (id === 'need') {
    const N = X().need,
      where = spotNear(s, N.far, r);
    if (!where) return;
    s.plan = {
      id,
      t: s.time,
      day,
      case: N.cases[Math.floor(r() * N.cases.length)].id,
      at: where.at,
      by: s.time + 120 + where.steps * N.perStep,
    };
    startMoment(s, 'asked', {});
    return;
  }
  s.plan = { id, t: s.time, day, n: 1 };
  say(s, X().thief.signs[0].text, 'bad');
}
function wanted(s) {
  const D = X().day,
    day = dayAt(s.time);
  if (day < D.from || (s.perils && s.perils.day === day) || !quiet(s) || s.godMode) return;
  const r = stream(s.seed, 'plan:' + day),
    roll = r(),
    hour = D.hours[0] + r() * (D.hours[1] - D.hours[0]) * 0.7,
    h = clock(s).hour;
  if (h < hour || h >= D.hours[1] || blindBy(s) || siteHere(s)) return;
  const id = roll < X().need.chance ? 'need' : roll < X().need.chance + X().thief.chance ? 'thief' : null;
  // somebody needs you where there are people; a thief wants something to take
  if (id === 'need' && s.realm) return;
  if (id === 'thief' && s.player.coin < X().thief.worth) return;
  if (!id) return;
  s.perils.day = day;
  begin(s, id, day, r);
}
function drop(s) {
  s.plan = null;
  ended(s);
}

/* ---------- somebody who needs you ---------- */
ENDS.asked = (s, over) => {
  const q = s.plan;
  if (!q) return;
  if (over === 'go') q.on = 1;
  else {
    if (over === 'gave') gainXp(s, 10);
    drop(s);
  }
};
const RESCUE = (s, over) => {
  const N = X().need;
  s.plan = null;
  if (over !== 'saved' || s.over) return;
  gainXp(s, 25);
  const lore = teach(s);
  if (lore) return say(s, N.taught.replace('{lore}', lore), 'good');
  const coin = 8 + Math.floor(srand(s) * 10);
  s.player.coin += coin;
  say(s, N.paid.replace('{coin}', coin), 'good');
};
for (const id of ['shaft', 'child', 'mired']) ENDS[id] = RESCUE;

/* ---------- somebody who follows you ---------- */
const lootWord = (L) =>
  [L.coin ? L.coin + ' coin' : '', L.item ? 'the ' + itemName(L.item).toLowerCase() : ''].filter(Boolean).join(' and ');
function rob(s) {
  const T = X().thief,
    p = s.player,
    q = s.plan;
  if (q.safe > s.time - 12 * 60) {
    delete q.safe;
    say(s, T.caught, 'bad');
    startMoment(s, 'follower', { woke: 1 });
    return;
  }
  const things = p.items.filter((i) => !i.eq && !byId(C.bases, i.base).quest && !['waterskin', 'campkit'].includes(i.base)),
    item = things.sort((a, b) => (C.value[b.base] || 0) - (C.value[a.base] || 0))[0] || null,
    coin = Math.floor(p.coin * T.takes),
    where = spotNear(s, T.far, stream(s.seed, 'thief:' + q.day));
  p.coin -= coin;
  if (item) p.items = p.items.filter((i) => i !== item);
  if (!coin && !item) return drop(s);
  q.loot = { coin, item };
  if (!where) return drop(s);
  q.at = where.at;
  q.by = s.time + T.hours * 60;
  const w = lootWord(q.loot);
  say(
    s,
    tell(s, T.stole.replace('{loot}', w.charAt(0).toUpperCase() + w.slice(1) + (coin && item ? ' are' : coin ? ' are' : ' is'))),
    'bad',
  );
}
ENDS.follower = (s, over) => {
  s.plan = null;
  if (over === 'friend' && !s.over) {
    const lore = teach(s);
    if (lore)
      say(
        s,
        X()
          .need.taught.replace('They have nothing to give, so they tell you something', 'They tell you something')
          .replace('{lore}', lore),
        'good',
      );
  }
};
ENDS.camp = (s, over) => {
  const L = (s.plan && s.plan.loot) || {};
  s.plan = null;
  if (over !== 'back2' || s.over) return;
  s.player.coin += L.coin || 0;
  if (L.item) s.player.items.push(L.item);
  say(s, 'You have it back: ' + lootWord(L) + '.', 'good');
};
const alone = (s) => inOverworld(s) && !siteHere(s) && !s.player.aloft;
function waitFor(s) {
  const q = planOf(s, 'thief'),
    T = X().thief;
  if (!q || q.loot || s.over || s.combat || s.moment || !alone(s)) return false;
  advance(s, T.wait.mins, 'rest');
  if (s.over || s.combat) return true;
  startMoment(s, 'follower', {});
  return true;
}
const shakeFlags = (s) => {
  const t = s.terrain[idx(s.player.x, s.player.y)];
  return {
    hill: t === 1 || t === 2,
    water: t === 4,
    storm: !!s.weather.storm,
    snow: !!biomeOf(s).melt,
    keen: C.astray.keen.includes(s.char.cls),
  };
};
function shakeChance(s) {
  const K = X().thief.shake,
    f = shakeFlags(s);
  let p = K.base - 0.12 * ((s.plan && s.plan.tried) || 0);
  for (const k in K.flags) if (f[k]) p += K.flags[k];
  return Math.max(0.05, Math.min(0.96, p));
}
function shakeOff(s) {
  const q = planOf(s, 'thief'),
    K = X().thief.shake;
  if (!q || q.loot || s.over || s.combat || s.moment || !alone(s) || s.player.stamina < K.stamina) return false;
  const ok = srand(s) < shakeChance(s);
  s.player.stamina -= K.stamina;
  advance(s, K.mins, 'move');
  if (s.over) return true;
  say(s, ok ? K.yes : K.no, ok ? 'good' : '');
  if (ok) {
    gainXp(s, 8);
    drop(s);
  } else q.tried = (q.tried || 0) + 1;
  return true;
}
function tiePack(s) {
  const q = planOf(s, 'thief');
  if (!q || q.loot || s.over || s.combat || s.moment || !alone(s)) return false;
  q.safe = s.time;
  say(s, X().thief.tie.said);
  return sleep(s);
}

/* ---------- as you go ---------- */
on('did', (s, d) => {
  if (s.off.plans || s.over || !s.player || !s.char) return;
  if (d.id === 'nextTraveller') return void (s.plan = null);
  const q = planOf(s);
  if (!q) return void (d.id === 'move' && inOverworld(s) && !s.player.aloft && wanted(s));
  if (s.moment || s.combat) return;
  const T = X().thief;
  if (q.id === 'thief' && !q.loot) {
    if (['inn', 'takeOff', 'enterDeep', 'stepThrough', 'enterWater'].includes(d.id)) {
      say(s, T.gone, 'good');
      return drop(s);
    }
    if (q.n < 2 && s.time - q.t >= T.signs[0].hours * 60 && inOverworld(s)) {
      q.n = 2;
      say(s, T.signs[1].text, 'bad');
    } else if ((d.id === 'sleep' || d.id === 'tiePack') && q.n >= 2 && alone(s)) rob(s);
    else if (s.time - q.t > 3 * 1440) {
      say(s, T.gone, 'good');
      drop(s);
    }
    return;
  }
  if (!q.at) return;
  const w = inOverworld(s) ? wayTo(s, q.at) : null;
  if (s.time > q.by) {
    if (w && w.d <= 1) say(s, q.id === 'need' ? X().need.cases.find((k) => k.id === q.case).late : T.late, 'bad');
    if (!w || w.d <= 1 || s.time > q.by + 1440) drop(s);
    return;
  }
  if (w && w.d <= 1 && !s.player.aloft) startMoment(s, q.id === 'need' ? q.case : 'camp', {});
});
SYSTEMS.push({
  id: 'plans',
  fn(s) {
    // a bed under a roof with a door: whoever was waiting for you to sleep goes hungry
    const q = planOf(s, 'thief');
    if (q && !q.loot && q.safe && s.time - q.safe > 1440) delete q.safe;
  },
});
ACTIONS.push((s, st, a) => {
  const q = planOf(s, 'thief');
  if (!q || q.loot || s.combat || s.moment || !alone(s)) return;
  const T = X().thief,
    word = (p) => C.encounters.odds.find(([k]) => p >= k)[1];
  a.push({ id: 'waitFor', label: T.wait.label, hint: T.wait.hint });
  if (s.player.stamina >= T.shake.stamina)
    a.push({ id: 'shakeOff', label: T.shake.label, hint: word(shakeChance(s)) + ', ' + T.shake.hint });
  if (!clock(s).isDay || clock(s).hour >= 18) a.push({ id: 'tiePack', label: T.tie.label, hint: T.tie.hint });
});
// What you have promised, or who is behind you: for the Journal and for the line under the goal.
const planNote = (s) => {
  const q = planOf(s);
  if (!q || (q.id === 'need' && !q.on)) return null;
  if (q.id === 'thief') return q.loot ? tell(s, X().thief.on) : q.n ? X().thief.note : null;
  return tell(s, X().need.on);
};
// The spot it is about, for the map: { x, y, area, dir, short } or null.
function planMark(s) {
  const q = planOf(s);
  if (!q || !q.at || (q.id === 'need' && !q.on) || s.time > q.by) return null;
  const w = wayTo(s, q.at);
  return {
    kind: q.id === 'need' ? q.case : 'camp',
    area: q.at[0],
    x: q.at[1],
    y: q.at[2],
    dir: w ? w.dir : null,
    d: w ? w.d : null,
    short:
      (q.id === 'need' ? 'Somebody needs you' : 'The thief’s camp') + (w ? ', ' + w.dir : '') + ', ' + hoursLeft(q.by - s.time),
  };
}
NOTES.push((s) => {
  const t = planNote(s);
  return t ? [{ label: s.plan.id === 'need' ? 'A promise' : 'Somebody behind you', text: t }] : [];
});

export { planMark, planNote, planOf, shakeOff, tiePack, waitFor };
