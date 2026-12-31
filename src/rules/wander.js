/* Wandering (commission 17): a way to play beside the ordinary one, and as good as it. Nothing presses and nothing harms: no thirst, cold, wounds
   or illness, no fights, no bad ground, nobody following, no losing your way; beasts look up and let you be; and any town you have been to is one tap
   away. Everything else is as it is: people, feasts, signs, secrets, dungeons, home and company, and the great trouble for whoever cares to mend it.

   It is chosen on the new world screen (the setting `wander`), or an ordinary world is turned to it for good in Settings. It is not god mode:
   one walks like anybody, doors and walls are doors and walls, and the world is not marked.

   State: s.wander (true, for good). `wandering(s)` and `spared(s)` (wandering, or in god mode) live in core.js, for everything that would do harm asks one
   of them. A system that only does harm says `harm: 'wander'` (systems.js) and is left out here. */
import { C, cheb, emit, idx, on, say, wandering } from './core.js';
import { allTowns, areaRec, mapOf, townArea, townId } from './areas.js';
import { SWITCHES } from './hooks.js';
import { places } from './godmode.js';
import { SOURCES } from './stats.js';
import { SYSTEMS } from './systems.js';

SWITCHES.push(['wander', 'Wandering, in worlds that were given to it']);
// a wanderer steps off the plate before it fires, is not hunted, and can hold their breath as long as they like: the sea has a floor worth seeing
const MODS = ['quiet', 'trapSafe', 'foulSafe', 'breathe'].map((stat) => ({ stat, op: 'add', value: 1 }));
SOURCES.push({
  id: 'wander',
  fn(s, out) {
    if (wandering(s)) for (const m of MODS) out.push(m);
  },
});
// Whatever a day or a mishap took is given back.
function whole(s) {
  const p = s.player;
  p.water = Math.max(p.water, 2);
  p.fuel = Math.max(p.fuel, 1);
  p.warmth = p.stamina = 100;
  if (p.hpMax) p.hp = p.hpMax;
  if (p.manaMax) p.mana = p.manaMax;
  if (p.wounds && p.wounds.length) p.wounds = [];
  delete p.ex;
  s.cause = null;
}
SYSTEMS.push({
  id: 'wander',
  fn(s) {
    if (wandering(s) && s.player) whole(s);
  },
});
on('worldBorn', (s, d) => {
  if (d.set && d.set.wander) s.wander = true;
});
// From Settings: this world is for wandering from now on. There is no way back, or a hard night would be one tap long.
function turnToWandering(s) {
  if (s.wander || s.over) return false;
  s.wander = true;
  s.combat = null;
  s.moment = null;
  s.plan = null;
  if (s.way) delete s.way.lost;
  if (s.player) whole(s);
  say(s, C.wander.turned, 'good');
  emit(s, 'wandering', {});
  return true;
}

/* ---------- to a town you know ---------- */
const beenTo = (s, t) => {
  const rec = s.areas[townArea(s, t)];
  if (!rec || !(rec.map || inOverworldAt(s, rec.id))) return false;
  const st = mapOf(s, rec.id).sites[idx(t.x, t.y)];
  return !!(st && st.entered);
};
const inOverworldAt = (s, id) => id === s.area || id === 'overworld';
const mayGo = (s) => wandering(s) && !s.over && !s.combat && !s.moment && !!s.player;
// The towns a wanderer may go straight to, the one they are in left out.
function roadsHome(s) {
  if (!mayGo(s)) return [];
  const here = areaRec(s).town || s.area;
  return allTowns(s)
    .filter((t) => townId(t) !== here && beenTo(s, t))
    .map((t) => ({ id: townId(t), name: t.name }));
}
function goToTown(s, id) {
  const to = roadsHome(s).find((t) => t.id === id);
  if (!to) return false;
  if (s.player.aloft) delete s.player.aloft;
  const p = places(s).find((q) => q.id === 'town:' + id);
  if (!p || p.go(s) === false) return false;
  say(s, C.wander.arrive.replace('{town}', to.name), 'good');
  return true;
}
/* ---------- the beasts ---------- */
// In place of being noticed (beasts.js): they look up, and go on with what they were doing.
function letBe(s, c, h) {
  if (c.on) h.letGo(s, c, 0);
  if (cheb(c, s.player) > 5 || !h.canSee(s, c) || h.told(s, 'be:' + c.id, 240)) return;
  c.seen = true;
  h.seenKind(s, c).seen = 1;
  const says = C.wander.beasts;
  say(s, h.where(s, c) + ' ' + says[(c.x * 7 + c.y * 3 + Math.floor(s.time / 60)) % says.length]);
}
export { goToTown, letBe, roadsHome, turnToWandering };
