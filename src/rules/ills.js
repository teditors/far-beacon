/* Illness and injury (commission 12): the sun in your head, frozen feet, a fever, a turned ankle. They change how you
   travel, are told in words, and never come without a sign. Content: content/ills.js. Switch: `ills`.

   They are kept with the wounds a bite leaves: s.player.wounds [{ id, until }]. What you have been exposed to so far is
   s.player.ex, by kind, in minutes; and `ex.told` which signs you have had. */
import { C, biomeOf, clock, on, say } from './core.js';
import { inOverworld } from './areas.js';
import { ACTIONS, SIGHTS, SWITCHES } from './hooks.js';
import { inShelter, siteHere } from './map.js';
import { climate } from './perils.js';
import { stat } from './stats.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['ills', 'Illness: sun, frost, fever and turned ankles']);
const X = () => C.ills;
const illsOf = (s) => ((s.player && s.player.wounds) || []).filter((w) => X().list[w.id]);
const has = (s, id) => illsOf(s).some((w) => w.id === id);
function fallIll(s, id) {
  if (s.off.ills || s.over) return;
  const p = s.player,
    q = X().list[id];
  p.wounds = (p.wounds || []).filter((w) => w.id !== id);
  p.wounds.push({ id, until: s.time + q.hours * 60 });
  say(s, q.text, 'bad');
}
function getWell(s, id) {
  const p = s.player;
  if (!has(s, id)) return;
  p.wounds = p.wounds.filter((w) => w.id !== id);
  say(s, X().list[id].well, 'good');
}
const ex = (s) => (s.player.ex = s.player.ex || { told: {} });
// So many minutes more of something that is bad for you: a sign at half of what is enough, the illness at all of it.
function expose(s, kind, mins) {
  const e = ex(s),
    K = X().exposure[kind];
  if (s.off.ills || has(s, K.ill)) return;
  e[kind] = Math.max(0, (e[kind] || 0) + mins);
  if (e[kind] < K.at * 0.25) delete e.told[kind];
  if (mins <= 0) return;
  if (e[kind] >= K.at * 0.5 && !(kind in e.told)) {
    e.told[kind] = s.time;
    say(s, K.sign, 'bad');
    e[kind] = Math.min(e[kind], K.at * 0.7); // there is always time left to do something about it
  } else if (e[kind] >= K.at) {
    // one thing at a time: somebody who is ill already is let off
    if (illsOf(s).length) return void (e[kind] = K.at);
    e[kind] = 0;
    delete e.told[kind];
    fallIll(s, K.ill);
  }
}
const shaded = (s) => inShelter(s) || s.terrain[s.player.y * 36 + s.player.x] === 3;
const BITES = ['leg', 'arm', 'ribs'];
SYSTEMS.push({
  id: 'ills',
  fn(s, dt, ctx) {
    const p = s.player,
      m = dt * 60,
      h = clock(s).hour,
      out = inOverworld(s) && !p.aloft,
      fair = !s.weather.storm,
      walking = ctx.activity === 'move',
      hooded = p.items.some((i) => i.eq === 'cloak'),
      cl = climate(s);
    if (out && fair && walking && h >= 11 && h < 16 && !shaded(s) && (cl === 'hot' || cl === 'ashen'))
      expose(s, 'sun', m * (hooded ? 0.6 : 1) * (p.water <= 0 ? 1.6 : 1));
    else expose(s, 'sun', -m * 1.5);
    if (out && fair && biomeOf(s).melt && h >= 9 && h < 16 && !shaded(s)) expose(s, 'glare', m * (hooded ? 0.55 : 1));
    else expose(s, 'glare', -m);
    if (out && p.warmth < 30 && !inShelter(s)) expose(s, 'feet', m);
    else if (p.warmth > 45) expose(s, 'feet', -m * 2);
    if (out && p.warmth < 28 && !inShelter(s)) expose(s, 'chill', m);
    else if (p.warmth > 45) expose(s, 'chill', -m);
    expose(s, 'foul', -m / 24);
    if ((p.wounds || []).some((w) => BITES.includes(w.id))) expose(s, 'wound', m);
    else expose(s, 'wound', -m * 3);
    // some of them wear you down, if you will not lie down with them
    for (const w of walking && !s.over ? illsOf(s) : []) {
      const q = X().list[w.id];
      if (!q.wears) continue;
      const was = p.hp;
      p.hp -= q.wears * dt;
      if (was >= p.hpMax * 0.4 && p.hp < p.hpMax * 0.4) say(s, q.worse, 'bad');
      if (p.hp > 0) continue;
      p.hp = 0;
      s.over = { won: false, cause: 'fever' };
      say(s, q.end, 'bad');
      return;
    }
    // under a roof an illness passes sooner: `rest` hours of it are enough
    if (!walking && (inShelter(s) || shaded(s)))
      for (const w of illsOf(s)) {
        const q = X().list[w.id];
        if (q.rest && (inShelter(s) || q.shade)) w.until -= m * (q.hours / q.rest - 1);
      }
  },
});
const foulNow = (st) => !!st && ((st.kind === 'spring' && st.foul) || (st.kind === 'ruin' && st.foulWater));
on('did', (s, d) => {
  if (s.off.ills || s.over || !s.player) return;
  if (d.id === 'fill' && foulNow(siteHere(s)) && stat(s, 'foulSafe', 0) <= 0)
    expose(s, 'foul', siteHere(s).known === true ? 55 : 0);
  if (d.id === 'fire') for (const w of illsOf(s)) if (X().list[w.id].fire) getWell(s, w.id);
  if (d.id === 'fire') delete ex(s).feet;
});
on('usedItem', (s, base) => {
  const w = illsOf(s).find((q) => (X().list[q.id].cures || []).includes(base));
  if (w) getWell(s, w.id);
});
SIGHTS.push((s, r, beast) => (!beast && illsOf(s).some((w) => X().list[w.id].dim) && clock(s).isDay ? Math.min(r, 0.5) : r));

/* ---------- seeing to yourself ---------- */
const brewable = (s) => illsOf(s).find((w) => X().list[w.id].brew);
const canBrew = (s) => !!brewable(s) && ((s.player.mats || {}).herbs || 0) >= 1 && s.player.fuel >= 1;
function brewHerbs(s) {
  if (s.over || !canBrew(s)) return false;
  s.player.mats.herbs--;
  s.player.fuel--;
  advance(s, 30, 'rest');
  if (s.over) return true;
  say(s, X().treat.brew.said);
  s.player.warmth = Math.min(100, s.player.warmth + 15);
  getWell(s, brewable(s) ? brewable(s).id : 'fever');
  return true;
}
const hot = (s) => has(s, 'sun') || ('sun' in ex(s).told && ex(s).sun > 0);
function soakHead(s) {
  if (s.over || !hot(s) || s.player.water < 1.2) return false;
  s.player.water -= 1;
  advance(s, 10, 'rest');
  ex(s).sun = 0;
  delete ex(s).told.sun;
  say(s, X().treat.soak.said, 'good');
  getWell(s, 'sun');
  return true;
}
function lieUp(s) {
  if (s.over || !hot(s) || !shaded(s)) return false;
  for (let i = 0; i < 6 && !s.over && hot(s) && s.player.water > 0.6; i++) advance(s, 60, 'rest');
  if (!s.over) {
    s.player.stamina = Math.min(100, s.player.stamina + 20);
    say(s, 'You lie on your back under what shade there is until the light goes yellow.');
  }
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.off.ills || !s.player) return;
  const T = X().treat;
  if (canBrew(s)) a.push({ id: 'brewHerbs', label: T.brew.label, hint: T.brew.hint });
  if (hot(s) && s.player.water >= 1.2) a.push({ id: 'soakHead', label: T.soak.label, hint: T.soak.hint });
  if (hot(s) && shaded(s)) a.push({ id: 'lieUp', label: T.shade.label, hint: T.shade.hint });
});

export { brewHerbs, expose, fallIll, getWell, illsOf, lieUp, soakHead };
