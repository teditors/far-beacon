/* Moments (commission 12): a trouble that is not a creature, with buttons. The ice gives, the sand has your boot, somebody
   runs up to you. Like a meeting (encounters.js) it says what comes next, and offers the best few answers with their
   chances in words. What there is to answer is content (C.hazards.moments, C.plans.moments); the piece that starts one
   says what happens after.

   s.moment = { id, n: the stage it is at, used: { answer: times }, lines: [...], d: what the piece wants to remember } */
import { C, clamp, clock, emit, on, say, srand, wandering } from './core.js';
import { inOverworld } from './areas.js';
import { scores } from './character.js';
import { inTheDark, spareOf } from './encounters.js';
import { fallIll } from './ills.js';
import { itemName, weight } from './items.js';
import { MOMENTS } from './hooks.js';
import { groundHere } from './map.js';
import { ended } from './perils.js';
import { amod, gainXp, roll, weaponOf } from './progress.js';
import { carryCap } from './stats.js';
import { advance } from './systems.js';

const momentOf = (id) => C.hazards.moments[id] || C.plans.moments[id];
// ENDS[id](s, over, d): what the piece does when a moment is over. FLAGS: functions (s, d) => more flags. FILL: more words.
const ENDS = {},
  FLAGS = [],
  FILL = [];
const DROPS = (s) => spareOf(s);
function flagsOf(s) {
  const p = s.player,
    has = (b) => p.items.some((i) => i.base === b),
    w = weaponOf(s),
    load = weight(s) / carryCap(s),
    sc = scores(s.char),
    pole = w.it && ['staff', 'spear'].includes(w.it.base) ? w.it.base : has('staff') ? 'staff' : has('spear') ? 'spear' : null,
    f = {
      pole,
      rope: has('rope'),
      cloak: p.items.some((i) => i.eq === 'cloak'),
      boots: p.items.some((i) => i.eq === 'boots'),
      spare: DROPS(s),
      fuel: p.fuel >= 1,
      water1: p.water >= 1,
      herbs: (p.mats || {}).herbs > 0,
      bandage: has('bandage') || has('salve'),
      heavy: load > 0.62,
      light: load < 0.35,
      tired: p.stamina < 30,
      strong: amod(sc.str) >= 2,
      dark: inTheDark(s),
      day: clock(s).isDay,
      storm: !!s.weather.storm,
      limp: (p.wounds || []).some((q) => ['leg', 'ankle', 'feet'].includes(q.id)),
      hurt: p.hp < p.hpMax / 2,
      flat: inOverworld(s) && s.lastGround === 0,
      woods: !!groundHere(s).blind,
      coin5: p.coin >= 5,
      coin15: p.coin >= 15,
    };
  f.wetcloak = f.cloak && f.water1;
  for (const q of FLAGS) Object.assign(f, q(s, s.moment.d));
  return f;
}
const word = (p) => C.encounters.odds.find(([at]) => p >= at)[1];
const fill = (t, s, f) =>
  FILL.reduce(
    (q, w) => w(q, s, s.moment ? s.moment.d : {}),
    t
      .replace('{pole}', f.pole || 'staff')
      .replace('{spare}', f.spare ? 'the ' + itemName(f.spare).toLowerCase() : 'what you carry'),
  );
function canTry(s, a, f) {
  if (a.needs && !f[a.needs]) return false;
  if (a.not && f[a.not]) return false;
  // being tired makes a thing less likely (chanceOf), and never forbids it: nobody may be left without an answer
  for (const k in a.cost || {}) if (k !== 'stamina' && (s.player[k] || 0) < a.cost[k]) return false;
  return chanceOf(s, a, f) > 0;
}
function chanceOf(s, a, f) {
  const m = s.moment;
  let p = a.base + ((a.at || {})[m.n] || 0);
  if (a.sure) return 1;
  if (p <= 0) return 0; // no use at this stage
  for (const k in a.flags || {}) if (f[k]) p += a.flags[k];
  for (const k in a.stat || {}) p += a.stat[k] * amod(scores(s.char)[k]);
  if (a.cost && a.cost.stamina > s.player.stamina) p -= 0.22;
  p += 0.015 * (s.player.level - 1) - 0.08 * (m.used[a.id] || 0);
  return clamp(p, 0.06, 0.96);
}
function startMoment(s, id, d) {
  if (s.moment || s.combat || s.over || wandering(s)) return false;
  s.moment = { id, n: 0, used: {}, lines: [], d: d || {} };
  const M = momentOf(id);
  if (M.opens) say(s, fill(M.opens, s, flagsOf(s)), 'bad');
  emit(s, 'momentBegun', { id });
  return true;
}
// The buttons, best first; the first four are shown and the rest are one tap away.
function momentActions(s) {
  const f = flagsOf(s),
    out = [];
  for (const a of momentOf(s.moment.id).answers) {
    if (!canTry(s, a, f)) continue;
    const p = chanceOf(s, a, f);
    out.push({
      id: 'answerMoment',
      arg: a.id,
      label: fill(a.label, s, f),
      hint: [a.sure ? '' : word(p), a.hint ? fill(a.hint, s, f) : ''].filter(Boolean).join(', '),
      p,
      rank: p * a.worth,
    });
  }
  out.sort((a, b) => b.rank - a.rank);
  out.forEach((b, i) => i >= 4 && (b.more = true));
  return out;
}
// What an answer, or the last stage of it, does to you.
function apply(s, R, name) {
  const p = s.player;
  // it takes the time it takes, but nobody stays at it until they fall down dry
  for (let left = R.mins || 0; left > 0 && !s.over && p.water > 0.1; left -= 30) advance(s, Math.min(30, left), 'rest');
  if (s.over) return;
  for (const [k, max] of [
    ['stamina', 100],
    ['warmth', 100],
    ['water', 99],
    ['fuel', 99],
    ['coin', 1e9],
  ])
    if (R[k]) p[k] = clamp(p[k] + R[k], k === 'stamina' ? Math.min(1, p[k]) : 0, max);
  if (R.herbs) p.mats = Object.assign({}, p.mats, { herbs: Math.max(0, ((p.mats || {}).herbs || 0) + R.herbs) });
  if (R.drop || R.lose) {
    const it = DROPS(s);
    if (it) p.items = p.items.filter((i) => i !== it);
    if (it && R.lose) say(s, 'The ' + itemName(it).toLowerCase() + ' is gone.', 'bad');
  }
  if (R.hp) {
    // who comes to it whole is never killed by it: only somebody who was already in a bad way
    const low = p.hp >= p.hpMax * 0.5 ? 1 : 0,
      n = Math.min(roll(s, R.hp[0], R.hp[1]), Math.max(0, Math.ceil(p.hp) - low));
    p.hp -= n;
    if (n) say(s, n + ' damage.', 'bad');
    if (p.hp <= 0) {
      p.hp = 0;
      s.over = { won: false, cause: 'land', by: name };
      say(s, 'It was one thing too many. The land keeps you.', 'bad');
      return;
    }
  }
  if (R.ill) fallIll(s, R.ill);
}
function answerMoment(s, id) {
  const m = s.moment;
  if (!m || s.over) return false;
  const M = momentOf(m.id),
    a = M.answers.find((q) => q.id === id),
    f = flagsOf(s);
  if (!a || !canTry(s, a, f)) return false;
  const chance = chanceOf(s, a, f),
    ok = srand(s) < chance,
    R = ok ? a.yes : a.no,
    text = fill(R.text, s, f);
  for (const k in a.cost || {}) s.player[k] = Math.max(0, s.player[k] - a.cost[k]);
  m.used[id] = (m.used[id] || 0) + 1;
  emit(s, 'momentAnswered', { id: m.id, answer: id, ok, chance, n: m.n });
  m.lines = m.lines.concat(text).slice(-3);
  apply(s, R, M.name);
  if (s.over) return finish(s, 'dead');
  if (R.over) {
    finish(s, R.over, ok, R);
    say(s, text, ok ? 'good' : '');
    return true;
  }
  m.n = Math.max(0, m.n + (R.stage || 0));
  if (m.n >= M.stages.length) {
    const L = M.last;
    say(s, fill(L.text, s, f), 'bad');
    apply(s, L, M.name);
    finish(s, s.over ? 'dead' : L.over, false, L);
  }
  return true;
}
function finish(s, over, ok, R) {
  const m = s.moment;
  s.moment = null;
  ended(s);
  if (ENDS[m.id]) ENDS[m.id](s, over, m.d, R || {}, ok);
  if (ok && !s.over) gainXp(s, 8);
  emit(s, 'momentEnd', { id: m.id, over, ok, stage: m.n });
  return true;
}
// What the panel shows: { name, mood, tell, n, of }.
function momentView(s) {
  const m = s.moment;
  if (!m) return null;
  const M = momentOf(m.id),
    f = flagsOf(s);
  return {
    id: m.id,
    name: fill(M.name, s, f),
    mood: M.mood,
    tell: fill(M.stages[m.n], s, f),
    n: m.n,
    of: M.stages.length,
    lines: m.lines,
  };
}
on('did', (s, d) => {
  if (d.id === 'nextTraveller') s.moment = null;
});

MOMENTS.actions = momentActions;

export { ENDS, FILL, FLAGS, answerMoment, flagsOf, momentActions, momentOf, momentView, startMoment };
