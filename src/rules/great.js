/* The great ones, and people who mean you harm (commission 12): meetings with great beasts, with those who guard something,
   with a trouble's foes, and with whatever lives below ground. Content: content/great.js and content/foes.js. Switch:
   `great` (off, all of them have the old fight).

   Each great one has a nature, worked out from the seed and its name: what it wants, where its flaw is, and what it fears
   (carvings.js). None of it need be known to meet it, and all of it can be found out: from the signs round the place where it
   lies, by watching it, in the towns, by studying it when you meet, and from the old script.
   **There is always an end that is not a killing**: it can be given what it wants, or driven to give the place up. Then
   it has `quit`, and that is as good as dead to whoever asked you (plots.js, deeps.js, the key, the warden).

   Kept on the creature: grit, gritAt (how set on staying it was, and when)   granted (how much of what it wants it has had)
   In the meeting: warned (turns it has warned you)
   In s.wild.know[name]: great (it has a nature), want, flaw (known)   guess (what you read that it fears)
   In s: truce { plot, until }: those people take you for one of them. */
import { C, byId, clamp, emit, idx, on, say, srand, stream, theName } from './core.js';
import { areaRec, inOverworld, indoors, isDark } from './areas.js';
import { cheb, canSee, formFor, kindOf, seenKind, peekWild, told } from './beasts.js';
import { known, weakOf } from './carvings.js';
import { clog, foe, gone, spOf, spoils } from './combat.js';
import { inTheDark } from './encounters.js';
import { ACTIONS, ANSWERS, NOTES, SHOWS, STEPPERS, SWITCHES, TALK_MORE } from './hooks.js';
import { oneOf } from './plots.js';
import { dirTo, lineOfSight, siteHere } from './map.js';
import { SYSTEMS, advance } from './systems.js';

SWITCHES.push(['great', 'Great beasts and human foes: meetings, and ends that are not killings']);
const G = () => C.great;

/* ---------- who they are ---------- */
const plotOf = (s, c) => (c.plot && (s.plots || []).find((p) => p.id === c.plot)) || null;
const kindOfPlot = (p) => byId(C.plots.kinds, p.kind);
const roleOf = (s, c) => {
  const p = plotOf(s, c);
  return p ? kindOfPlot(p).roles[c.role] : null;
};
/* great: a beast there is one of   leader, post: people, one who leads and those who follow   plain: an ordinary creature
   below ground   null: it lives wild (or is docile), and has its meetings already */
function sortOf(s, c) {
  if (s.off.great || !c || c.game) return null;
  const sp = s.species[c.sp],
    r = roleOf(s, c);
  if (!sp || sp.rare === 'docile') return null;
  if (r && r.people) return r.kind === 'guards' ? 'post' : 'leader';
  if (r || sp.named || sp.unique || c.key || c.lair || c.warden) return 'great';
  return inOverworld(s) ? null : 'plain';
}
const isGreat = (s, c) => ['great', 'leader'].includes(sortOf(s, c));
// What one of them wants, and where it can be got at: from its name, so it can be told of before it has been made.
function natureOf(s, name, person) {
  const r = stream(s.seed, 'nature:' + name),
    k = person ? 'person' : 'beast',
    W = G().wants[k],
    F = G().flaws[k];
  return { want: W[Math.floor(r() * W.length)], flaw: F[Math.floor(r() * F.length)] };
}
const nature = (s, c) => natureOf(s, spOf(s, c).name, sortOf(s, c) === 'leader');
const nameOf = (s, c, cap) => theName(spOf(s, c).name, cap);
const knows = (s, c) => {
  const k = seenKind(s, c);
  k.great = 1;
  return k;
};
const peekKnow = (s, name) => peekWild(s).know[name] || {};

/* ---------- a meeting ---------- */
const OWN = ['grant', 'flaw', 'study', 'spare']; // answers whose chances are not dulled by its size
function willOf(s, c) {
  const S = sortOf(s, c),
    full = G().will[S === 'leader' ? 'leader' : S === 'post' ? 'post' : 'beast'] + (S === 'great' ? (c.tier - 1) * 0.5 : 0);
  return c.grit === undefined ? full : clamp(c.grit + (G().mends * (s.time - c.gritAt)) / 1440, 1, full);
}
const keep = (s) => {
  const c = foe(s);
  if (c && isGreat(s, c)) (c.grit = Math.round(s.combat.will * 10) / 10), (c.gritAt = Math.round(s.time));
};
SHOWS.push({
  takes: (s, c) => !!sortOf(s, c),
  form: (s, c) => (c.plot && ['leader', 'post'].includes(sortOf(s, c)) ? 'person' : null),
  why(s, c) {
    const S = sortOf(s, c);
    if (S === 'great') return nature(s, c).want.id === 'hunger' ? 'hungry' : 'ground';
    if (S === 'leader') return 'ground';
    // the others: some stand their ground, some are after your purse, some would talk
    if (S === 'post') return G().posts[Math.floor(stream(s.seed, 'post:' + c.plot + ':' + c.id)() * G().posts.length)];
    return null;
  },
  begin(s, c) {
    const S = sortOf(s, c),
      e = s.combat;
    if (!S || S === 'plain') return;
    e.will = willOf(s, c);
    e.lasts = G().lasts;
    if (S === 'post') return;
    const k = knows(s, c);
    for (const [id, sure] of known(s)) if (!k.fear) sure && weakOf(s, c.sp).id === id ? (k.fear = id) : (k.guess = id); // what the walls say of it
  },
  begun(s, c) {
    const S = sortOf(s, c);
    if (!isGreat(s, c)) return;
    const k = knows(s, c),
      T = G().says,
      out = [];
    if (c.grit !== undefined) out.push(S === 'leader' ? T.grudgePerson : T.grudge);
    if (k.flaw) out.push(T.flaw);
    if (k.want) out.push(nature(s, c).want.see);
    if (out.length) clog(s, out.join(' '));
  },
  list(s, c, mood, at, list) {
    const S = sortOf(s, c);
    const l = ((G().shows[S] || {})[mood] || {})[at] || list;
    return inOverworld(s) ? l : l.map((a) => G().notBelow[a] || a);
  },
  answered(s, R) {
    const c = foe(s);
    if (R.study && c) learnNext(s, c);
    keep(s);
  },
  turned(s) {
    const e = s.combat,
      c = foe(s),
      K = C.foes.person;
    keep(s);
    const S = sortOf(s, c);
    if (e.m === 'warning' && G().patience[S] && (e.warned = (e.warned || 0) + 1) > G().patience[S]) {
      e.m = 'angry';
      clog(s, G().says.enough[S === 'great' ? 'beast' : 'person'], 'bad');
    }
    if (formFor(s, c) === 'person' && c.hp <= c.hpMax * K.yield && e.m !== 'beaten') {
      e.m = 'beaten';
      clog(s, K.moods.beaten, 'good');
    }
  },
  flags(s, f) {
    const e = s.combat,
      S = sortOf(s, foe(s)),
      p = s.player,
      out = {
        post: S === 'post',
        leader: S === 'leader',
        angry: e.m === 'angry',
        beaten: e.m === 'beaten',
        only: e.m === 'beaten' ? C.foes.person.beaten : null,
        coin8: p.coin >= 8,
        coin15: p.coin >= 15,
      };
    if (S === 'great' && siteHere(s) && siteHere(s).kind === 'cave') out.door = null; // that is where it lives
    if (inOverworld(s)) return out;
    const st = nearStair(s);
    return Object.assign(out, {
      below: 1,
      dark: inTheDark(s),
      day: !isDark(s),
      cold: isDark(s),
      door: st ? { name: st } : null,
      fire: f.lit || p.fuel >= 1 || p.items.some((i) => i.base === 'torch'),
      trees: false,
      rocks: false,
      stream: false,
      storm: false,
      slow: false,
      woods: false,
      hidden: false,
      hill: false,
      plain: false,
      herd: 0,
      upwind: false,
      downwind: false,
    });
  },
  fare(s, id) {
    if (!isGreat(s, foe(s)) || OWN.includes(id)) return 0;
    return (G().leave[id] || 0) - (FEARS().includes(id) ? 0 : G().hard);
  },
  soft: (s, a) => (isGreat(s, foe(s)) && !OWN.includes(a.id) && !a.fear ? G().soft : 1),
  comes(s, a, ok, R) {
    const c = foe(s),
      person = formFor(s, c) === 'person';
    if (!ok) return a.id === 'study' && person ? { text: a.noPerson } : null;
    if (a.id === 'study') return person ? Object.assign({}, R, { text: a.yesPerson }) : null;
    if (a.id === 'grant') {
      c.granted = (c.granted || 0) + 1;
      return c.granted >= a.times ? { end: 'peace', text: a.last } : R;
    }
    if (isGreat(s, c) && G().stirs[R.end]) return Object.assign({}, R, { end: null, will: G().stirs[R.end] });
    return null;
  },
  end(s, c, how) {
    const S = sortOf(s, c);
    if (!S) return null;
    const words =
        S === 'plain' ? G().below[how] : formFor(s, c) === 'person' ? C.foes.person.ends[how] || G().ends[how] : G().ends[how],
      out = { low: 0 };
    if (words) out.text = words;
    if (S !== 'plain' && G().xp[how] !== undefined) out.xp = G().xp[how];
    if (how === 'robbed') out.tone = 'bad';
    return out;
  },
});
const FEARS = () => C.encounters.answers.filter((a) => a.fear).map((a) => a.id);
// The way out of this level, if it is right beside you.
function nearStair(s) {
  const p = s.player,
    N = { stairsUp: 'the stair', stairsDown: 'the stair down', exit: 'the way out' };
  for (let y = p.y - 1; y <= p.y + 1; y++)
    for (let x = p.x - 1; x <= p.x + 1; x++) {
      const st = s.sites[idx(x, y)];
      if (st && N[st.kind]) return N[st.kind];
    }
  return null;
}
// Its own answers, put together from the content: what it wants and where its flaw is, as far as you know them.
const MADE = new Map();
function made(id, q, person) {
  const key = id + (person ? ':p:' : ':b:') + (q ? q.id : '');
  if (MADE.has(key)) return MADE.get(key);
  let a;
  if (id === 'grant') {
    const D = G().grant,
      yes = {
        will: D.will,
        text: q.yes || q.last,
        mood: { angry: 'warning', hunting: 'warning', warning: 'wary', wary: 'curious' },
      };
    a = Object.assign({}, D, q, { id, yes, no: { text: q.no } });
  } else if (id === 'flaw') {
    const D = G().flaw;
    a = Object.assign({}, D, q, { id, yes: { will: D.will, opening: 2, text: q.yes, blow: q.hurt }, no: { text: q.no } });
  } else a = Object.assign({}, G().study, person ? { label: G().study.person } : {});
  MADE.set(key, a);
  return a;
}
ANSWERS.push((s, form, calm) => {
  const c = foe(s);
  if (calm || !isGreat(s, c)) return [];
  const k = seenKind(s, c),
    n = nature(s, c),
    person = form === 'person',
    out = [];
  if (k.want) out.push(made('grant', n.want, person));
  if (k.flaw) out.push(made('flaw', n.flaw, person));
  if (!k.want || !k.flaw) out.push(made('study', null, person));
  return out;
});

/* ---------- finding out ---------- */
function learnFlaw(s, c) {
  knows(s, c).flaw = 1;
  say(s, nature(s, c).flaw.sign, 'good');
}
function learnWant(s, c) {
  knows(s, c).want = 1;
  say(s, nature(s, c).want.see, 'good');
}
function learnNext(s, c) {
  const k = knows(s, c);
  if (!k.flaw) return learnFlaw(s, c);
  if (!k.want) learnWant(s, c);
}
const near = (s, d) =>
  s.creatures.filter((c) => isGreat(s, c) && cheb(c, s.player) <= d).sort((a, b) => cheb(a, s.player) - cheb(b, s.player))[0] ||
  null;
const inSight = (s, c) =>
  inOverworld(s) ? canSee(s, c) : lineOfSight(s, s.player.x, s.player.y, c.x, c.y) && (!inTheDark(s) || cheb(c, s.player) <= 1);
function toWatch(s) {
  const c = near(s, G().watch.to);
  return c && cheb(c, s.player) >= G().watch.from && inSight(s, c) && !peekKnow(s, spOf(s, c).name).want ? c : null;
}
// The signs it leaves: looked for within a few tiles of where it lies.
function toTrace(s) {
  const c = near(s, G().signs);
  return c && !peekKnow(s, spOf(s, c).name).flaw ? c : null;
}
function watchGreat(s) {
  const c = toWatch(s);
  if (!c || s.over || s.combat) return false;
  advance(s, G().watch.mins, 'rest');
  if (s.over) return true;
  c.seen = true;
  learnWant(s, c);
  return true;
}
function traceGreat(s) {
  const c = toTrace(s);
  if (!c || s.over || s.combat) return false;
  advance(s, G().trace, 'rest');
  if (!s.over) learnFlaw(s, c);
  return true;
}
ACTIONS.push((s, st, a) => {
  if (s.combat || s.off.great || s.player.aloft || (!inOverworld(s) && !s.creatures.length)) return;
  const w = toWatch(s),
    t = toTrace(s);
  if (w) a.push({ id: 'watchGreat', label: G().says.watch.replace('{name}', nameOf(s, w)), hint: G().watch.mins + ' min' });
  if (t) a.push({ id: 'traceGreat', label: G().says.trace, hint: G().trace + ' min' });
});
// Told once, as you come near.
on('did', (s, d) => {
  if (d.id !== 'move' || s.over || s.combat || s.off.great || s.player.aloft) return;
  const c = toTrace(s);
  if (c && !told(s, 'great:' + spOf(s, c).name, 1e6))
    say(s, G().says.near[formFor(s, c) === 'person' ? 'person' : 'beast'].replace('{way}', dirTo(s, c.x, c.y)), 'bad');
});
/* In the towns they know what it wants. Who can be asked about: those of the troubles you have heard of, and the one that has
   the key: [name, is it a person]. */
function talkedOf(s) {
  const out = [];
  if (s.off.great) return out;
  for (const p of s.plots || []) {
    if (!p.roles || !p.known || p.done || p.failed) continue;
    const R = kindOfPlot(p).roles;
    for (const key in R)
      if (R[key].creature && R[key].kind === 'beast' && p.roles[key] && p.roles[key].left > 0)
        out.push([p.roles[key].name, !!R[key].people]);
  }
  if (s.quest.told && s.quest.key === 'beast') {
    const id = s.quest.beast,
      m = s.area === 'overworld' ? s : (s.areas.overworld || {}).map,
      c = m && m.creatures && m.creatures.find((q) => q.id === id && q.key);
    if (c) out.push([s.species[c.sp].name, false]);
  }
  return out.filter(([n]) => !peekKnow(s, n).want).slice(0, 2);
}
TALK_MORE.push({
  options: (s, p, lv) =>
    lv < 2 || p.age === 'child'
      ? []
      : talkedOf(s).map(([name]) => ({
          id: 'askGreat',
          arg: name,
          label: G().says.ask.replace('{name}', theName(name)),
          go: 'Ask',
          note: G().says.asked,
        })),
  use(s, p, id, arg) {
    const q = id === 'askGreat' && talkedOf(s).find(([n]) => n === arg);
    if (!q) return null;
    const w = (s.wild = s.wild || { know: {}, marks: [], told: {} }),
      k = (w.know[arg] = w.know[arg] || {});
    k.great = k.want = 1;
    return natureOf(s, arg, q[1]).want.tale;
  },
});
NOTES.push((s) => {
  const kn = peekWild(s).know,
    T = G().says;
  return Object.keys(kn)
    .filter((n) => kn[n].great && (kn[n].want || kn[n].flaw || kn[n].fear))
    .map((n) => {
      const q = natureOf(s, n, peopleNames().includes(n));
      return {
        label: theName(n, true),
        text: [
          kn[n].want ? q.want.see : '',
          kn[n].flaw ? q.flaw.sign : '',
          kn[n].fear ? T.fear.replace('{fear}', byId(C.carvings.weak, kn[n].fear).says) : '',
        ]
          .filter(Boolean)
          .join(' '),
      };
    });
});
const peopleNames = () =>
  C.plots.kinds.flatMap((k) => Object.values(k.roles || {})).flatMap((r) => (r.people && r.kind === 'beast' ? r.names : []));

/* ---------- how it ends ---------- */
// It has gone for good, and what it kept is left to you.
function depart(s, c, how) {
  gone(s, c);
  emit(s, 'quit', { sp: c.sp, tier: c.tier, c, how });
  spoils(s, c, 'is gone');
}
on('metEnd', (s, { how, c }) => {
  const S = sortOf(s, c);
  if (!S || s.over) return;
  c.cool = G().cool[isGreat(s, c) ? 'great' : how === 'rest' || how === 'tended' ? 'laid' : 'other'];
  if (S === 'plain') return;
  if (how === 'joined') s.truce = { plot: c.plot, until: s.time + G().truce };
  const seals = S === 'great' ? G().seals : C.foes.person.seals;
  if (seals.includes(how)) depart(s, c, how);
});
STEPPERS.push((s, c) => !!c.plot && oneOf(s, c.plot) && sortOf(s, c) === 'post');
SYSTEMS.push({
  id: 'truce',
  fn(s) {
    if (s.truce && s.truce.until <= s.time) {
      delete s.truce;
      say(s, G().says.truce, 'bad');
    }
  },
});

export { depart, isGreat, natureOf, sortOf, talkedOf, traceGreat, watchGreat };
