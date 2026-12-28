/* Meetings with creatures (commission 12): a meeting begins at a distance, the creature shows its mood and what it is about
   to do, and you choose an answer to that. Content: content/encounters.js, and
   content/kinds/ for what each kind of creature does and minds. Switch: `encounters` (off, the old fight).

   The one rule: if your answer works, what the creature was about to do does not happen. A blow (an attack, a spell, a
   class's fight move) lands or not, and then it does what it had in mind all the same.

   A meeting is s.combat with `enc` set, so everything that asks "is there a fight on?" still gets its answer:
     cid, lines, round   as in a fight        m     its mood                will  how set on it it is; at 0 it goes
     gap   4 to 1, how far off it is          act   what it is about to do  used  answers tried, and how often
     fire  turns it is held off by flame      flank it is behind you        high  you are up on the rocks
     held, dazed   it has hold of you, or of your eyes          hold  turns it has something else to think of
     open  it has gone past you (2: and has bared the place where it can be got at)
     hp    its hit points when the turn began  lasts  rounds before it tires of it (great.js)
   (band, behind, covered, cut: packs.js)
   What a bite leaves is s.player.wounds: [{ id, until }]. */
import { C, W, H, biomeOf, byId, clamp, clock, emit, idx, on, say, srand, theName } from './core.js';
import { inOverworld, isDark, townInRegion, TOWN_R } from './areas.js';
import {
  TAMELY,
  away,
  carries,
  engage,
  living,
  cheb,
  formFor,
  kindFor,
  kindOf,
  letGo,
  moodFor,
  moodText,
  seenKind,
  whyOf,
} from './beasts.js';
import { clog, foe, formOf, spOf, strike, strikeBack } from './combat.js';
import { depotHere } from './actions.js';
import { ANSWERS, MEETINGS, NOTES, SHOWS } from './hooks.js';
import { scores } from './character.js';
import { groundHere, isShelter, passable, reveal } from './map.js';
import { itemName } from './items.js';
import { amod, gainXp, prof, weaponOf } from './progress.js';
import { specialOf } from './specials.js';
import { SOURCES, stat, waterCap } from './stats.js';
import { SYSTEMS, advance } from './systems.js';
import { confirmWeak, weakOf } from './carvings.js';

const X = () => C.encounters;
const wild = (s, c) => inOverworld(s) && !!kindOf(s, c), // it has a den and days of its own (beasts.js)
  plays = (s, c) => (wild(s, c) || SHOWS.some((w) => w.takes && w.takes(s, c))) && !!kindFor(s, c).meets;

/* ---------- what goes for one kind only ---------- */
function actOf(s, id) {
  for (const w of SHOWS) {
    const a = w.act && w.act(s, formFor(s, foe(s)), id);
    if (a) return a;
  }
  return kindFor(s, foe(s)).acts[id] || X().acts[id];
}
const each = (part, ...args) => SHOWS.forEach((w) => w[part] && w[part](...args)); // what the pieces do at this point
const LISTS = {};
// The list for this meeting: a creature you go up to, meaning no harm, has answers of another sort.
function listOf(s) {
  const calm = !!s.combat.calm,
    form = formFor(s, foe(s)),
    more = ANSWERS.flatMap((f) => f(s, form, calm)),
    gone = more.map((a) => a.instead).filter(Boolean); // common answers that a calling has its own form of
  return (calm ? X().calm : answersTo(form)).filter((a) => !gone.includes(a.id)).concat(more);
}
// An answer as it differs for one kind of creature (d), or null if it is not to be tried on it.
function differ(a, d) {
  if (d === false) return null;
  const b = Object.assign({}, a, d);
  for (const f of ['gap', 'mood', 'why', 'flags', 'act', 'stat', 'yes', 'no'])
    if (d && d[f]) b[f] = Object.assign({}, a[f], d[f]);
  if (d && d.add) b.base += d.add;
  return b;
}
// The answers there are to a kind: the common ones, as they differ for it, and its own.
function answersTo(form) {
  if (form === 'calm') return X().calm;
  if (LISTS[form]) return LISTS[form];
  const K = C.kinds[form] || C.foes[form];
  return (LISTS[form] = X()
    .answers.flatMap((a) => differ(a, (K.answers || {})[a.id]) || [])
    .concat(K.own || []));
}

/* ---------- where you both stand, and what you have ---------- */
const FOODS = ['bone', 'hide']; // what a hunter will take, before your own supper
function foodOf(s) {
  const m = s.player.mats || {};
  for (const k of FOODS) if (m[k] > 0) return { mat: k, name: k === 'bone' ? 'a bone' : 'a piece of hide' };
  const it = s.player.items.find((i) => {
    const b = byId(C.bases, i.base);
    return b.thing && b.use && b.use.stamina;
  });
  return it ? { item: it, name: 'the ' + itemName(it).toLowerCase() } : null;
}
const METAL = ['sword', 'axe', 'mail', 'lantern', 'th_pot', 'th_kettle', 'th_pan', 'th_bell'];
const metalOf = (s) => {
  const it = s.player.items.find((i) => METAL.includes(i.base));
  return it ? 'your ' + byId(C.bases, it.base).name.toLowerCase() : null;
};
const spareOf = (s) =>
  s.player.items
    .filter((i) => !i.eq && !byId(C.bases, i.base).quest && !['waterskin', 'campkit'].includes(i.base))
    .sort((a, b) => (C.value[a.base] || 0) - (C.value[b.base] || 0))[0] || null;
// The nearest door, cave or ruin right beside you: { name } or null.
function doorOf(s) {
  const p = s.player,
    t = townInRegion(s, s.area);
  if (t && Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y)) <= TOWN_R + 1) return { name: 'the houses' };
  for (let y = Math.max(0, p.y - 1); y <= Math.min(H - 1, p.y + 1); y++)
    for (let x = Math.max(0, p.x - 1); x <= Math.min(W - 1, p.x + 1); x++) {
      const st = s.sites[idx(x, y)];
      if (st && ['cave', 'ruin', 'shelter', 'hamlet', 'vault'].includes(st.kind) && isShelter(st))
        return { name: { cave: 'the cave', ruin: 'the ruin', vault: 'the great door' }[st.kind] || 'the shelter' };
    }
  return null;
}
// What this one will take from your hand: { mat | item | fuel, name }.
function treatOf(s, c) {
  const T = C.wildlife.treats[spOf(s, c).form] || {},
    p = s.player;
  for (const k of T.mats || [])
    if ((p.mats || {})[k] > 0)
      return { mat: k, name: { bone: 'a bone', hide: 'a piece of hide', herbs: 'a handful of herbs' }[k] };
  if (T.fuel && p.fuel >= 1) return { fuel: 1, name: 'a drop of oil' };
  if (!T.supper) return null;
  const it = p.items.find((i) => {
    const b = byId(C.bases, i.base);
    return b.thing && b.use && b.use.stamina;
  });
  return it ? { item: it, name: 'the ' + itemName(it).toLowerCase() } : null;
}
const wetTile = (s, x, y) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  const t = s.terrain[idx(x, y)];
  return t === 9 || (t === 4 && !!biomeOf(s).river.wet);
};
// You cannot see what is coming: at night, or below ground, without a light.
const inTheDark = (s) =>
  (inOverworld(s) ? !clock(s).isDay : isDark(s)) && !(s.lightUntil > s.time) && stat(s, 'nightSight', 0) <= 0;
function around(s) {
  const p = s.player,
    b = biomeOf(s),
    g = groundHere(s),
    t = s.terrain[idx(p.x, p.y)],
    lit = s.lightUntil > s.time,
    has = (id) => p.items.some((i) => i.base === id && i.eq),
    c = foe(s),
    sp = spOf(s, c),
    dark = inTheDark(s),
    w = weaponOf(s),
    tree = b.forest && b.forest.tree;
  const f = {
    trees: t === 3 && !!tree && tree.h[1] >= 4.5,
    rocks: (t === 1 || t === 2) && !s.combat.high,
    stream:
      wetTile(s, p.x, p.y) ||
      wetTile(s, p.x + 1, p.y) ||
      wetTile(s, p.x - 1, p.y) ||
      wetTile(s, p.x, p.y + 1) ||
      wetTile(s, p.x, p.y - 1),
    door: doorOf(s),
    food: foodOf(s),
    metal: metalOf(s),
    spare: spareOf(s),
    fire: (lit || p.fuel >= 1 || p.items.some((i) => i.base === 'torch')) && (!s.weather.storm || !!g.blind),
    lit,
    dark,
    day: clock(s).isDay,
    cold: !clock(s).isDay,
    hill: t === 1 || t === 2,
    held: !!s.combat.held,
    dazed: !!s.combat.dazed,
    oldwords: !!(s.script && s.script.k && Object.keys(s.script.k).length >= 4), // you know something of their tongue
    coin2: p.coin >= 2,
    coin4: p.coin >= 4,
    herd: living(s).some((q) => q !== c && q.game && spOf(s, q).form === 'grazer' && cheb(q, p) <= 1) ? 1 : 0,
    young: whyOf(s, c) === 'young',
    treat: s.combat.calm ? treatOf(s, c) : null,
    upwind: s.combat.wind > 0.5, // it has your scent
    downwind: s.combat.wind < -0.5,
    sings: s.char.cls === 'bard',
    sick: whyOf(s, c) === 'sick',
    plain: t === 0,
    cord: p.items.some((i) => i.base === 'rope'),
    sworn: !!s.pact && !s.pactBroken,
    fearknown: !!seenKind(s, c).fear, // you know what its kind fears
    unread: !seenKind(s, c).fear,
    storm: !!s.weather.storm,
    slow: !!g.wet || g.moveMin >= 28,
    woods: t === 3,
    hidden: !!g.blind,
    high: !!s.combat.high,
    cloak: p.items.some((i) => i.eq === 'cloak'),
    rope: has('rope'),
    boots: has('boots'),
    mail: has('mail'),
    spear: w.it && ['spear', 'staff'].includes(w.it.base) ? w.it.base : null,
    big: amod(scores(s.char).str) >= 2,
    many: c.n > 1,
    flank: !!s.combat.flank,
    swift: !!specialOf(s, sp).fleePenalty,
    water1: p.water >= 1,
    stamina5: p.stamina >= 5,
  };
  for (const q of SHOWS) if (q.flags) Object.assign(f, q.flags(s, f));
  return f;
}

/* ---------- the answers, and how likely each is ---------- */
const word = (p) => X().odds.find(([at]) => p >= at)[1];
const hitChance = (s, c, ranged) => {
  const wp = weaponOf(s),
    sc = scores(s.char),
    ab = wp.w.finesse || ranged ? Math.max(amod(sc.dex), amod(sc.str)) : amod(sc.str),
    need = c.ac - prof(s) - ab - stat(s, 'hit', 0) - openBonus(s);
  return clamp((21 - need) / 20, 0.05, 0.95);
};
const openBonus = (s) => (s.combat.open ? Math.round(X().opening * 20) : 0);
// Is what it is about to do of this sort? (bite: a blow at arm's length that is not a charge)
const isSort = (D, sort) => (sort === 'bite' ? D.blow !== undefined && !D.charge && !D.far : D[sort] !== undefined);
function canTry(s, a, f) {
  const e = s.combat;
  if ((a.gaps && !a.gaps.includes(e.gap)) || (f.only && !f.only.includes(a.id))) return false;
  if (a.cls && s.char.cls !== a.cls) return false;
  if ((a.needs && !f[a.needs]) || (a.when && !f[a.when])) return false;
  for (const k in a.cost || {}) if ((s.player[k] || 0) < a.cost[k]) return false;
  return !a.onAct || isSort(actOf(s, e.act).does, a.onAct);
}
// Its chance of working, and whether you know enough about this creature to say.
function chanceOf(s, a, f) {
  const e = s.combat,
    c = foe(s),
    sp = spOf(s, c),
    why = whyOf(s, c),
    mood = e.m === 'angry' ? 'hunting' : e.m,
    know = (s.wild && s.wild.know[sp.name]) || {};
  let p =
    a.base + ((a.gap || {})[e.gap] || 0) + ((a.mood || {})[mood] || 0) + ((a.why || {})[why] || 0) + ((a.act || {})[e.act] || 0);
  for (const k in a.flags || {}) if (f[k]) p += a.flags[k];
  for (const w of SHOWS) if (w.fare) p += w.fare(s, a.id);
  for (const k in a.stat || {}) p += a.stat[k] * amod(scores(s.char)[k]);
  const ease = kindFor(s, c).ease || {};
  for (const k in ease) if (f[k]) p += ease[k];
  if (e.dazed) p -= X().dazed;
  if (e.m === 'hunting' || e.m === 'angry') p -= X().keen;
  p += 0.02 * (s.player.level - 1) - 0.05 * (c.tier - 1);
  let sure = true;
  if (a.fear) {
    const feared = weakOf(s, c.sp).id === a.fear;
    if (feared) p = Math.max(p, 0.95);
    sure = know.fear ? true : !feared && !!know.not && know.not.includes(a.fear);
  }
  p -= Math.min(0.3, (a.wears || 0) * (e.used[a.id] || 0)); // it gets used to you, but never quite
  return { p: clamp(p, a.least || 0.03, 0.96), sure, guess: a.fear ? a.base : p };
}
const fill = (t, s, f) =>
  t
    .replace('{treat}', f.treat ? f.treat.name : '')
    .replace('{food}', f.food ? f.food.name : '')
    .replace('{metal}', f.metal || '')
    .replace('{backing}', f.backing || '')
    .replace('{door}', f.door ? f.door.name : '')
    .replace('{spear}', f.spear || '')
    .replace('{spare}', f.spare ? 'the ' + itemName(f.spare).replace(' (unstudied)', '').toLowerCase() : '')
    .replace('{fire}', f.lit ? 'it is lit' : s.player.fuel >= 1 ? '1 fuel' : 'lights your torch');
const MOVES_AT = (s) => byId(C.classes, s.char.cls).moves || [];
/* The buttons, best first: { id, arg, label, hint, p, more }. The first four are the best for this moment; the rest have
   `more` set, and are one tap away. */
function meetActions(s) {
  const e = s.combat,
    c = foe(s),
    f = around(s),
    out = [];
  const add = (b, p, worth, tag) => out.push(Object.assign(b, { p, rank: p * worth, tag }));
  for (const a of listOf(s)) {
    if (!canTry(s, a, f)) continue;
    const { p, sure, guess } = chanceOf(s, a, f),
      cost = a.hint ? ', ' + fill(a.hint, s, f) : '';
    add(
      {
        id: 'answer',
        arg: a.id,
        label: fill(a.label, s, f),
        hint: (sure ? word(p) : a.fear && seenKind(s, c).guess === a.fear ? X().guess : X().untried) + cost,
        own: !!a.cls,
      },
      sure ? p : a.fear && seenKind(s, c).guess === a.fear ? 0.9 : guess,
      a.worth,
      a.fear,
    );
  }
  const near = e.gap === 1,
    after = e.m === 'hunting' || e.m === 'angry', // it is after you; if not, blows are not the first thing to think of
    D = actOf(s, e.act).does,
    harm = D.blow !== undefined || !!D.in || !!D.flank || !!D.chill || !!D.daze || !!D.to,
    blows = e.calm ? 0.05 : after ? 1 : 0.6, // nobody goes up to a deer to be bitten
    weak = after && c.hp <= 4 ? 0.3 : 0,
    bare = e.open === 2 ? 0.6 : 0, // now is the time
    calm = !!e.calm;
  if (near)
    add(
      { id: 'attack', label: X().strike.label, hint: word(hitChance(s, c)) + ' to hit' },
      hitChance(s, c),
      X().strike.worth * blows + weak + bare,
    );
  else if (s.char.cls === 'ranger')
    add(
      { id: 'attack', label: X().shoot.label, hint: word(hitChance(s, c, true)) + ' to hit' },
      hitChance(s, c, true),
      X().shoot.worth * blows,
    );
  const p = s.player,
    cl = s.char.cls;
  if (calm) return sorted(out);
  if (cl === 'fighter' && near && p.stamina >= 6)
    add(
      { id: 'power', label: 'Power strike', hint: word(hitChance(s, c)) + ', 6 stamina' },
      hitChance(s, c),
      0.65 * blows + weak,
    );
  if (cl === 'wizard' && p.mana >= 2) add({ id: 'firebolt', label: 'Firebolt', hint: '2d6, 2 mana' }, 0.7, 0.85 * blows);
  if (cl === 'cleric' && near && p.mana >= 2)
    add({ id: 'smite', label: 'Smite', hint: word(hitChance(s, c)) + ', 2 mana' }, hitChance(s, c), 0.7 * blows + weak);
  if (cl === 'cleric' && p.mana >= 3 && p.hp < p.hpMax)
    add({ id: 'mend', label: 'Mend', hint: 'heal, 3 mana' }, 1, p.hp < p.hpMax / 2 ? 0.7 : 0.1);
  const taken = listOf(s).map((a) => a.takes); // fight moves that an answer of the calling stands in place of
  for (const m of MOVES_AT(s)) {
    if (taken.includes(m.id)) continue;
    const cost = m.cost || {},
      short = Object.keys(cost).some((k) => (k === 'hp' ? p.hp <= cost.hp : (p[k] || 0) < cost[k])),
      far = m.strike && m.strike.ranged;
    if (short || (m.strike && !far && !near) || (m.ward && !m.strike && D.blow === undefined)) continue;
    const worth = m.flee
      ? 0.95
      : m.stun
        ? harm
          ? 0.85
          : 0.5
        : m.heal
          ? p.hp < p.hpMax / 2
            ? 0.7
            : 0.1
          : m.ward
            ? 0.6
            : 0.7 * blows + weak;
    add({ id: 'classMove', arg: m.id, label: m.label, hint: m.hint }, m.strike ? hitChance(s, c, far) : 0.9, worth);
  }
  return sorted(out);
}
function sorted(out) {
  out.sort((a, b) => b.rank - a.rank);
  // of the things a creature may fear and you have not tried, only one stands among the first four
  let n = 0,
    fear = 0;
  for (const b of out) {
    const hold = n >= 4 || (b.tag && fear++ > 0);
    if (hold) b.more = true;
    else n++;
  }
  // and what only your calling can do is one of them, if it is a fair bet
  const own = out.find((b) => b.own && b.p >= 0.42);
  if (own && own.more && !out.some((b) => b.own && !b.more)) {
    out.filter((b) => !b.more)[3].more = true;
    delete own.more;
  }
  return out.filter((b) => !b.more).concat(out.filter((b) => b.more));
}

/* ---------- how it begins ---------- */
function start(s, c, first) {
  if (!plays(s, c)) return false;
  if (first === 'calm') return startCalm(s, c);
  const sp = spOf(s, c),
    m = c.on ? c.on.m : moodFor(s, c),
    why = C.beasts.reasons[whyOf(s, c)],
    g = groundHere(s),
    unseen = (inOverworld(s) && (s.weather.storm || g.blind)) || inTheDark(s),
    know = seenKind(s, c),
    warned = TAMELY.withYou && TAMELY.withYou(s); // your own animal has heard it already
  let will = why.will + ((c.n || 1) - 1) * 0.5 + (c.tier - 1) * 0.5 + (sp.rare === 'elder' ? 1 : 0);
  if (c.hp < c.hpMax / 2) will -= 1.5;
  if (know.beat) will -= 0.5; // it has met you before, and not enjoyed it
  if (c.fed) will = Math.min(will, 2);
  s.combat = { cid: c.id, lines: [], round: 0, enc: 1, m: c.fed && m === 'hunting' ? 'curious' : m, will: Math.max(1, will) };
  Object.assign(s.combat, { gap: warned ? 4 : unseen ? 2 : 3, act: 'watch', used: {}, fire: 0, hp: c.hp });
  c.seen = true;
  sp.met = true;
  each('begin', s, c);
  nextAct(s);
  const n = c.n || 1;
  clog(
    s,
    (n > 1 ? ['', '', 'Two of them', 'Three of them', 'Four of them'][n] + ', one in front. ' : '') +
      moodText(s, c, s.combat.m) +
      (warned ? ' You had been told.' : unseen ? ' ' + (kindFor(s, c).unseen || X().unseen) : ''),
    s.combat.m === 'curious' || s.combat.m === 'afraid' ? '' : 'bad',
  );
  each('begun', s, c);
  return true;
}
// You go up to it, meaning no harm. c.on is left alone: it goes on with its day unless it takes fright.
function startCalm(s, c) {
  const p = s.player,
    y = whyOf(s, c),
    mood = c.fed || y === 'play' || moodFor(s, c) === 'curious' ? 'curious' : 'wary';
  s.combat = { cid: c.id, lines: [], round: 0, enc: 1, calm: 1, m: mood, will: 99, wind: carries(s, p, c) };
  Object.assign(s.combat, { gap: 3, act: 'watch', used: {}, fire: 0, hp: c.hp });
  c.seen = true;
  seenKind(s, c).seen = 1;
  nextAct(s);
  clog(s, moodText(s, c, mood) + (s.combat.wind > 0.5 ? ' The wind is behind you.' : ''));
  return true;
}
// What it means to do next: from its mood, the distance and what is going on.
function nextAct(s) {
  const e = s.combat,
    c = foe(s),
    K = kindFor(s, c).meets,
    at = e.gap >= 3 ? 'far' : e.gap === 2 ? 'close' : 'near';
  let list = K[e.m][at];
  for (const w of SHOWS) if (w.list) list = w.list(s, c, e.m, at, list);
  if (e.m === 'warning' && at === 'close' && (e.bluffs || 0) >= 2) list = K.angry.close; // it has warned you twice
  if (e.fire > 0 && at !== 'near' && (e.m === 'hunting' || e.m === 'angry')) list = ['watch'];
  if (e.hold > 0) list = ['watch']; // it has something else to think of
  e.act = list[Math.floor(srand(s) * list.length)];
}

/* ---------- a turn ---------- */
const it = (s, c) => spOf(s, c).name;
function finish(s, how) {
  const c = foe(s),
    E = Object.assign({ xp: 0.5, low: 0, tone: 'good' }, X().ends[how], ...SHOWS.map((w) => w.end && w.end(s, c, how))),
    p = s.player,
    know = seenKind(s, c),
    day = clock(s).day,
    spoke = s.combat.spoke;
  let time = '';
  const calm = s.combat.calm || how === 'bolted';
  if (how === 'treed') {
    const mins = s.combat.m === 'hunting' || s.combat.m === 'angry' ? 40 + Math.round(srand(s) * 50) : 15;
    time = mins < 25 ? 'a while' : mins < 60 ? 'most of an hour' : 'more than an hour';
    s.combat = null;
    advance(s, mins, 'rest');
  } else if (how === 'ford') {
    s.combat = null;
    if (stat(s, 'wetSafe', 0) <= 0) p.warmth = Math.max(0, p.warmth - 8 * s.tun.coldScale);
    advance(s, 20, 'rest');
  } else if (how === 'back') {
    // you give it its ground: back to where you came from
    const [, x, y] = s.wild.from;
    s.combat = null;
    p.x = x;
    p.y = y;
    s.lastGround = s.terrain[idx(x, y)];
    advance(s, 15, 'walk');
  } else {
    s.combat = null;
    advance(s, 5, 'rest');
  }
  if (how === 'left') know.beat = 1;
  if (how === 'fed') c.fed = (c.fed || 0) + 1;
  c.cool = 8; // for the old way of moving
  if (how === 'bolted') {
    engage(s, c, 'afraid');
    away(s, c);
  }
  if (wild(s, c) && (!calm || how === 'bolted')) letGo(s, c, E.low);
  if (s.over) return;
  const words = (wild(s, c) && kindFor(s, c).ends && kindFor(s, c).ends[how]) || E.text;
  say(s, words.replace(/([Tt])he \{it\}/g, (m, t) => theName(it(s, c), t === 'T')).replace('{time}', time), E.tone);
  if (spoke && how === 'left') parting(s, c);
  if (how === 'tamed') TAMELY.tamed(s, c);
  emit(s, 'metEnd', { how, c });
  if (c.paid !== day) {
    c.paid = day; // the same creature teaches you something once a day
    gainXp(s, Math.round(formOf(s, c).xp * c.tier * E.xp));
  }
}
// The nearest place you have not found, if there is one. (One of the old dead that was spoken to points at it as it goes.)
function pointOut(s) {
  const p = s.player,
    far = (i) => cheb({ x: i % W, y: Math.floor(i / W) }, p),
    k = Object.keys(s.sites)
      .map(Number)
      .filter((i) => !s.sites[i].seen && s.sites[i].kind !== 'trap')
      .sort((a, b) => far(a) - far(b))[0];
  if (k === undefined) return false;
  reveal(s, k % W, Math.floor(k / W), 0);
  return true;
}
function parting(s) {
  say(s, 'Before it goes it lifts one arm, and points.', 'good');
  pointOut(s);
}
// It does what it showed it would.
function doAct(s, open) {
  const e = s.combat,
    c = foe(s),
    A = actOf(s, e.act),
    D = A.does,
    p = s.player,
    hp0 = p.hp;
  if (D.blow !== undefined) {
    clog(s, A.said, 'bad');
    e.extra = D.blow;
    e.sure = open ? X().caught : 0; // you were busy with something that did not work
    e.spare = p.hp >= p.hpMax * 0.7; // no single meeting of teeth kills somebody who came to it whole
    if (D.in) e.gap = 1;
    strikeBack(s);
    if (s.over || !s.combat) return;
    delete e.extra;
    delete e.sure;
    delete e.spare;
    if (p.hp < hp0 && D.wound && srand(s) < X().wounds.chance) wound(s, D.wound);
    if (p.hp < hp0 && D.held) e.held = 1;
    return;
  }
  if (D.in) e.gap = Math.max(1, e.gap - D.in);
  if (D.out) e.gap = Math.min(4, e.gap + D.out);
  if (D.to) e.gap = D.to;
  if (D.chill) p.warmth = Math.max(0, p.warmth - D.chill * s.tun.coldScale);
  if (D.daze) e.dazed = 2;
  if (D.flank) e.flank = 1;
  if (D.bluff) e.bluffs = (e.bluffs || 0) + 1;
  if (D.will) e.will += D.will;
  if (D.mood) e.m = D.mood;
  if (D.steal) TAMELY.pilfer(s, c);
  each('did', s, D);
  if (A.said) clog(s, A.said);
  if (D.end) finish(s, D.end);
}
// The end of a turn: stopped, its act does not happen; then it takes stock and makes up its mind.
function turn(s, stopped, failed) {
  const e = s.combat,
    c = foe(s);
  if (!c || s.over) return;
  const lost = Math.max(0, e.hp - c.hp) / c.hpMax;
  if (lost) {
    // hurt, it thinks again; and it was not angry before, it is now
    e.will -= lost * 6;
    if (e.m !== 'hunting') e.m = 'angry';
    if (e.calm) delete e.calm, (e.will = 3);
  }
  if (e.will <= 0) return finish(s, 'left');
  delete e.open;
  // what it did of what it had shown, for the view and the tests
  e.did = { act: e.act, done: !stopped && !e.stunned, blow: actOf(s, e.act).does.blow !== undefined };
  if (e.did.done) doAct(s, failed);
  delete e.stunned;
  if (!s.combat || s.over) return;
  if (e.fire > 0) e.fire--;
  if (e.hold > 0) e.hold--;
  if (e.dazed > 0) e.dazed--;
  each('turned', s);
  e.round++;
  if (e.lasts && e.round > e.lasts) return finish(s, 'weary');
  if (e.round > 8 && !e.calm && !e.lasts) e.will -= 1; // nothing goes on for ever
  if (e.will <= 0) return finish(s, 'left');
  if (e.will <= 1 && e.m !== 'curious' && e.m !== 'beaten' && e.gap > 1) e.m = 'afraid';
  e.hp = c.hp;
  nextAct(s);
}
// Is the tile you came from known, and still a place to stand?
function wayBack(s) {
  const f = s.wild && s.wild.from,
    p = s.player;
  return (
    !!f && f[0] === s.area && (f[1] !== p.x || f[2] !== p.y) && cheb({ x: f[1], y: f[2] }, p) === 1 && passable(s, f[1], f[2])
  );
}
function answer(s, id) {
  const e = s.combat;
  if (!e || !e.enc || s.over) return false;
  const a = listOf(s).find((q) => q.id === id),
    f = around(s);
  if (!a || !canTry(s, a, f)) return false;
  const c = foe(s),
    p = s.player,
    { p: chance } = chanceOf(s, a, f),
    ok = srand(s) < chance;
  let R = ok ? a.yes : a.no;
  for (const w of SHOWS) if (w.comes) R = w.comes(s, a, ok, R) || R;
  const text = fill(R.text, s, f);
  emit(s, 'answered', { id, ok, chance, c, m: e.m, why: whyOf(s, c) });
  e.used[id] = (e.used[id] || 0) + 1;
  pay(s, a, f);
  clog(s, text, ok ? 'good' : '');
  if (a.fear) {
    const k = seenKind(s, c),
      feared = weakOf(s, c.sp).id === a.fear;
    if (feared && ok) learnFear(s, c);
    else if (!feared) k.not = [...new Set((k.not || []).concat(a.fear))];
  }
  if (R.gain) gainOf(s, R.gain);
  if (R.half) p.coin = Math.floor(p.coin / 2);
  if (R.end) {
    finish(s, R.end);
    return true;
  }
  if (R.mood && R.mood[e.m]) e.m = R.mood[e.m];
  if (R.flags) e[R.flags] = 1;
  if (R.fire) e.fire = R.fire;
  if (R.opening) e.open = R.opening;
  if (R.hold) e.hold = R.hold + 1;
  if (R.spoke) e.spoke = 1;
  if (R.ward) e.ward = R.ward;
  if (R.clear) delete e.dazed;
  if (R.learn) learnFear(s, c);
  if (R.fed) c.fed = (c.fed || 0) + R.fed;
  if (R.scatter) TAMELY.scatter(s);
  if (R.douse) s.lightUntil = s.time;
  if (R.will) e.will += R.will * (R.will < 0 ? SHOWS.reduce((q, w) => q * (w.soft ? w.soft(s, a) : 1), 1) : 1);
  if (ok) delete e.flank, delete e.held;
  each('answered', s, R);
  if (R.tear && srand(s) < R.tear) {
    const cl = p.items.find((i) => i.eq === 'cloak');
    p.items = p.items.filter((i) => i !== cl);
    say(s, 'The ' + itemName(cl).toLowerCase() + ' is in rags. You let it go.', 'bad');
  }
  if (R.gap) e.gap += R.gap;
  if (R.blow) {
    const was = e.open;
    strike(s, { hit: 30, dmg: R.blow });
    if (!s.combat) return true;
    e.open = was;
  }
  if (e.gap > 4) {
    finish(s, id === 'back' && wayBack(s) ? 'back' : 'away');
    return true;
  }
  e.gap = clamp(e.gap, 1, 4);
  const keep = e.open;
  turn(s, ok, !ok);
  if (s.combat && keep) e.open = keep;
  return true;
}
function learnFear(s, c) {
  const k = seenKind(s, c);
  if (k.fear) return;
  k.fear = weakOf(s, c.sp).id;
  confirmWeak(s, c.sp); // and if you had it from a wall, you read that right
  say(s, theName(it(s, c), true) + ' ' + weakOf(s, c.sp).says + '. You will remember that.', 'good');
}
function gainOf(s, g) {
  const p = s.player;
  if (g.coin) p.coin += g.coin;
  if (g.water) p.water = Math.min(waterCap(s), p.water + g.water);
}
function pay(s, a, f) {
  const p = s.player;
  for (const k in a.cost || {}) p[k] -= a.cost[k];
  if (a.needs === 'treat') {
    if (f.treat.mat) p.mats[f.treat.mat]--;
    else if (f.treat.fuel) p.fuel -= 1;
    else p.items = p.items.filter((i) => i !== f.treat.item);
  } else if (a.needs === 'food') {
    if (f.food.mat) p.mats[f.food.mat]--;
    else p.items = p.items.filter((i) => i !== f.food.item);
  } else if (a.needs === 'spare') {
    p.items = p.items.filter((i) => i !== f.spare);
    depotHere(s, true).items.push(f.spare);
  } else if (a.needs === 'water1') p.water = Math.max(0, p.water - 1);
  else if (/^coin\d+$/.test(a.needs)) p.coin -= +a.needs.slice(4);
  else if (a.needs === 'stamina5') p.stamina = Math.max(0, p.stamina - 5);
  else if (a.needs === 'fire' && !f.lit) {
    if (p.fuel >= 1) p.fuel -= 1;
    else {
      p.items.splice(
        p.items.findIndex((i) => i.base === 'torch'),
        1,
      );
      s.lightUntil = s.time + 8 * 60;
    }
  }
}
// A plain blow: at arm's length, or a ranger's shot from further off. From further off anybody else must close first.
function attack(s) {
  const e = s.combat;
  if (!e || s.over) return false;
  const c = foe(s);
  const ranged = e.gap > 1 && s.char.cls === 'ranger';
  if (e.gap > 1 && !ranged) {
    if (kindFor(s, c).tame && srand(s) < 0.6) {
      clog(s, 'You go in at it.');
      finish(s, 'bolted');
      return true;
    }
    e.gap = 1;
    if (e.m === 'warning' || e.m === 'curious' || e.m === 'wary') e.m = 'angry';
    clog(s, 'You go in at it.');
  }
  strike(s, { ranged, hit: openBonus(s), double: s.char.cls === 'rogue' && (e.round === 0 || !!e.open) });
  if (s.combat) turn(s);
  return true;
}
function flee(s) {
  const f = around(s),
    a = ['slip', 'vanish', 'run'].find((id) => listOf(s).some((q) => q.id === id && canTry(s, q, f)));
  return answer(s, a || 'back');
}
// What the panel shows: { name, mood, where, tell, will }.
function meetView(s) {
  const e = s.combat;
  if (!e || !e.enc) return null;
  const c = foe(s),
    m = e.m === 'angry' ? 'warning' : e.m;
  return {
    name: it(s, c),
    m: e.m,
    gap: e.gap,
    act: e.act,
    mood: e.m === 'angry' ? 'angry' : (C.beasts.moods[m] || {}).word || m,
    where: X().gaps[e.gap],
    round: SHOWS.map((w) => (w.where ? w.where(s) : ''))
      .filter(Boolean)
      .join(' '), // who is not in front of you
    tell: actOf(s, e.act).text,
    will: e.calm || e.m === 'beaten' ? '' : (kindFor(s, c).wills || X().wills)[clamp(Math.ceil(e.will), 1, 4)],
    calm: !!e.calm,
  };
}
MEETINGS.push({ start, attack, flee, turn: (s) => turn(s), actions: meetActions });

/* ---------- wounds ---------- */
// Illness and injury (ills.js) stand among them, and heal in the same way.
const woundOf = (id) => X().wounds[id] || C.ills.list[id];
const woundsOf = (s) => (s.player && s.player.wounds) || [];
// Every wound there may be, by its id, is an entry of content/encounters.js `wounds` that has modifiers.
function wound(s, id) {
  const p = s.player,
    w = X().wounds[id];
  p.wounds = woundsOf(s).filter((q) => q.id !== id);
  p.wounds.push({ id, until: s.time + w.hours * 60 });
  clog(s, w.text, 'bad');
}
SOURCES.push({
  id: 'wounds',
  fn(s, out) {
    for (const w of woundsOf(s)) for (const m of woundOf(w.id).mods) out.push(m);
  },
});
SYSTEMS.push({
  id: 'wounds',
  fn(s) {
    if (!woundsOf(s).length) return;
    for (const w of woundsOf(s)) if (w.until <= s.time) say(s, woundOf(w.id).well, 'good');
    s.player.wounds = woundsOf(s).filter((w) => w.until > s.time);
  },
});
on('usedItem', (s, base) => {
  if (!X().wounds.cures.includes(base)) return;
  const w = woundsOf(s).find((q) => X().wounds[q.id]);
  if (!w) return;
  s.player.wounds = woundsOf(s).filter((q) => q !== w);
  say(s, X().wounds[w.id].well, 'good');
});
NOTES.push((s) =>
  woundsOf(s).map((w) => ({
    label: ((n) => (/ your /.test(n) ? n[0].toUpperCase() + n.slice(1) : 'Your ' + n))(woundOf(w.id).name),
    text: woundOf(w.id).text,
  })),
);
const woundWords = (s) => woundsOf(s).map((w) => woundOf(w.id).name);

export {
  spareOf,
  woundOf,
  differ,
  around,
  inTheDark,
  chanceOf,
  pointOut,
  treatOf,
  actOf,
  answer,
  answersTo,
  meetActions,
  meetView,
  woundWords,
  cheb,
};
