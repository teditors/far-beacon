/* Life after the ending (commission 13): when the great trouble is over you may go on living in that world. Content:
   content/after.js (after). Switch: `stay`.

   The world shows what was done: a stone by the gate of the town that asked, and what its people say. The goal line, which has
   nothing left to ask, offers quieter things made from the world itself (the aims); they are counted, never stored.
   Kept, optional: s.after = { t, day, who, plot, ending, town, read: 1 once the stone was read, done: [aims finished] }
                   s.aim   = the aim on the goal line, if one was chosen */
import { C, H, W, byId, clock, emit, on, say } from './core.js';
import {
  allTowns,
  areaRec,
  inOverworld,
  localPos,
  outdoorRec,
  townArea,
  townById,
  townDoor,
  townId,
  wrapDelta,
} from './areas.js';
import { PAGE_LINES, landsOf, landsSeen, signsSeen, stayOff } from './book.js';
import { charTitle } from './character.js';
import { folkOf } from './companions.js';
import { companyOff } from './company.js';
import { deepsOf } from './deeps.js';
import { doorsOf } from './realms.js';
import { homeHas, homeOf, homeSteps, openTo } from './home.js';
import { NOTES } from './hooks.js';
import { dirFrom } from './map.js';
import { mainPlot, plotObjective, plotsOf, tracked } from './plots.js';
import { PLOT_HOOKS } from './quest.js';
import { bumpName } from './residents.js';
import { hiddenIn, marksIn, newSigns, peek as notebook } from './script.js';
import { seaPlacesOf } from './sea.js';
import { skiesOf } from './sky.js';
import { nearestUnknown } from './wayfarers.js';

const X = () => C.after;
const over = (s) => (s.after && !stayOff(s) ? s.after : null);

/* ---------- staying ---------- */
const canStay = (s) => !!(s.over && s.over.won && !stayOff(s));
function stayOn(s) {
  if (!canStay(s)) return false;
  const p = mainPlot(s),
    relic = !p || p.kind === 'relic';
  s.after = {
    t: s.time,
    day: clock(s).day,
    who: charTitle(s.char),
    plot: relic ? 'relic' : p.kind,
    ending: s.over.ending,
    town: relic ? 'town' : p.giver,
    done: [],
  };
  s.over = null;
  s.combat = null;
  s.moment = null;
  if (relic) {
    // it is where it belongs, and the story with it
    s.player.items = s.player.items.filter((i) => i.base !== 'relic' && i.base !== 'key');
    if (p) p.done = p.known = true;
  }
  s.mended = 1; // (what the towns say: residents.js)
  bumpName(s, s.after.town, 3);
  for (const id of open(s, true)) s.after.done.push(id); // what was done already is not news
  say(s, X().begin, 'good');
  emit(s, 'did', { id: 'stayOn' });
  return true;
}

/* ---------- what is left ---------- */
// Each: null if this world has no such thing, or { n, of, at: { area, x, y } or null, text }
const homeAt = (s) => {
  const h = homeOf(s);
  return h ? { area: h.area, x: h.i % W, y: Math.floor(h.i / W) } : null;
};
const townAt = (s, id) => {
  const t = townById(s, id);
  return t ? { area: townArea(s, t), x: t.x, y: t.y + 3 } : null;
};
const COUNT = {
  tell(s) {
    const l = companyOff(s) ? [] : s.lost || [],
      q = l.find((k) => !k.told);
    return l.length ? { n: l.length - l.filter((k) => !k.told).length, of: l.length, at: q && townAt(s, q.town) } : null;
  },
  home(s) {
    if (s.off && s.off.home) return null;
    const h = homeOf(s),
      n = h ? homeSteps().concat(C.home.more).filter((q) => homeHas(h, q.id)).length : 0; // prettier-ignore
    // (what is only open to somebody with a beast is not missing until there is one)
    const left = h
      ? openTo(s, h).length +
        homeSteps()
          .filter((q) => !homeHas(h, q.id))
          .slice(1).length
      : homeSteps().length;
    return { n, of: n + left, at: homeAt(s), text: h ? null : X().aims.find((a) => a.id === 'home').none };
  },
  folk(s) {
    if (companyOff(s) || (s.off && s.off.home)) return null;
    const h = homeOf(s);
    return { n: h && folkOf(h).length ? 1 : 0, of: 1, at: h && !folkOf(h).length ? null : homeAt(s) };
  },
  lands(s) {
    const n = landsSeen(s),
      of = landsOf(s);
    return { n, of, at: n < of && !s.realm ? newLand(s) : null };
  },
  troubles(s) {
    const l = plotsOf(s).filter((p) => p !== mainPlot(s) && !p.failed && !(p.kind === 'relic' && !s.quest.told)),
      q = l.find((p) => !p.done);
    if (!l.length) return null;
    return {
      n: l.filter((p) => p.done).length,
      of: l.length,
      at: q && townAt(s, q.kind === 'relic' ? 'town' : q.giver),
      plot: q,
    };
  },
  signs(s) {
    const [n, of] = signsSeen(s);
    return { n, of, at: n < of ? newMark(s) : null };
  },
  unknown(s) {
    const l = [
        ...deepsOf(s)
          .filter((d) => d.at !== 'town')
          .map((d) => d.entered),
        ...skiesOf(s).map((k) => k.reached),
        ...seaPlacesOf(s).map((p) => p.reached),
        ...doorsOf(s).map((d) => d.crossed),
      ],
      u = s.realm ? null : nearestUnknown(s);
    return l.length ? { n: l.filter(Boolean).length, of: l.length, at: u && { area: u.area, x: u.x, y: u.y } } : null;
  },
};
// The nearest country you have never been in: { cx, cy }, and its middle if it is there to be pointed at.
function newLand(s) {
  const here = outdoorRec(s);
  let best = null;
  const been = new Set(
    Object.values(s.areas)
      .filter((a) => a.kind === 'region' && a.visited)
      .map((a) => a.cx + ',' + a.cy),
  );
  for (let cy = 0; cy < s.world.rows; cy++)
    for (let cx = 0; cx < s.world.cols; cx++) {
      if (been.has(cx + ',' + cy)) continue;
      const dx = wrapDelta(cx, here.cx, s.world.cols),
        dy = wrapDelta(cy, here.cy, s.world.rows),
        d = Math.max(Math.abs(dx), Math.abs(dy)) + 0.1 * (Math.abs(dx) + Math.abs(dy));
      if (!best || d < best.d) best = { d, far: { x: 18 + dx * W, y: 18 + dy * H } };
    }
  return best;
}
// The nearest writing here that has a sign in it you do not know and that you have not looked at; else the nearest unlooked at.
function newMark(s) {
  if (!inOverworld(s) || s.realm) return null;
  const seen = notebook(s).n,
    fresh = new Set(newSigns(s, s.area)),
    hid = new Set(hiddenIn(s, s.area).map((q) => q.k)),
    d = (m) => Math.hypot((m.k % W) - s.player.x, Math.floor(m.k / W) - s.player.y),
    l = marksIn(s, s.area).filter((m) => !seen[m.id] && !hid.has(m.k) && (m.lines || []).some((q) => (q.t || []).some((t) => fresh.has(t)))), // prettier-ignore
    m = l.sort((a, b) => d(a) - d(b))[0];
  return m ? { area: s.area, x: m.k % W, y: Math.floor(m.k / W) } : null;
}
const countOf = (s, id) => {
  const c = COUNT[id](s);
  return c && Object.assign(c, { ok: c.n >= c.of });
};
// Ids of the aims this world has, open or (done) finished.
const open = (s, done) => X().aims.map((a) => a.id).filter((id) => ((c) => c && c.ok === !!done)(countOf(s, id))); // prettier-ignore
// The aims to show now: [{ id, name, text, n, of, at, on }].
function aims(s) {
  if (!over(s)) return [];
  const l = open(s),
    first = l.includes(s.aim) ? s.aim : l[0],
    few = l.slice(0, X().offers);
  if (first && !few.includes(first)) few[few.length - 1] = first;
  return few.map((id) => {
    const a = byId(X().aims, id),
      c = countOf(s, id);
    return Object.assign({ id, name: a.name, on: id === first && !busy(s) }, c, { text: c.text || a.text });
  });
}
// Is a trouble that is not over on the goal line?
const busy = (s) => ((p) => !!p && !p.done && !p.failed && (p.kind !== 'relic' || s.quest.told))(tracked(s));
function followAim(s, id) {
  if (!over(s) || !open(s).includes(id)) return false;
  s.aim = id;
  s.track = (mainPlot(s) || {}).id; // (which is over: so the goal line is free)
  return true;
}
const dirOf = (s, at) => {
  if (!at) return null;
  const p = at.far || localPos(s, at.area, at.x, at.y),
    me = areaRec(s).kind === 'region' ? s.player : { x: 18, y: 18 };
  return Math.round(p.x) === me.x && Math.round(p.y) === me.y ? 'here' : dirFrom(me, p.x, p.y);
};
{
  const was = PLOT_HOOKS.objective;
  PLOT_HOOKS.objective = (s) => {
    if (!over(s) || busy(s)) return was(s);
    const a = aims(s).find((q) => q.on);
    if (!a) return { text: X().none, dir: null };
    // a trouble you have heard of says itself where it wants you
    const p = a.plot && a.plot.known && a.plot.kind !== 'relic' ? plotObjective(s, a.plot) : null;
    return {
      text: X().goal + a.name.replace(/^./, (c) => c.toLowerCase()) + (a.of > 1 ? ' (' + a.n + ' of ' + a.of + ')' : ''),
      dir: s.realm || (areaRec(s).kind !== 'region' && !inTownNow(s)) ? null : p ? p.dir : dirOf(s, a.at),
    };
  };
  // where the ring on the map goes: undefined leaves it to the plots
  PLOT_HOOKS.goal = (s) => {
    if (!over(s) || busy(s)) return undefined;
    const a = aims(s).find((q) => q.on);
    return a && a.at && a.at.area && s.areas[a.at.area] ? a.at : null;
  };
}
const inTownNow = (s) => areaRec(s).kind === 'town';

on('did', (s, d) => {
  const a = over(s);
  if (!a || s.over || !s.player) return;
  // the stone by the gate
  if (!a.read && d.id === 'move' && inOverworld(s)) {
    const at = stoneAt(s);
    if (at && at.area === s.area && Math.max(Math.abs(at.x - s.player.x), Math.abs(at.y - s.player.y)) <= 0) {
      a.read = 1;
      const t = townById(s, a.town);
      say(
        s,
        X()
          .gate.replace('{town}', t.name)
          .replace('{who}', a.who)
          .replace('{deed}', X().stone[a.plot] || X().stone['']),
        'good',
      );
    }
  }
  // something finished: looked at when it could have changed, never at every step
  if (d.id === 'move' && s.player.x % 35 && s.player.y % 35 && !inTownNow(s)) return;
  for (const id of open(s, true))
    if (!a.done.includes(id)) {
      a.done.push(id);
      say(s, byId(X().aims, id).done, 'good');
      return;
    }
});
// Where that stone stands: the tile before the gate of the town that asked for help, or null.
function stoneAt(s) {
  const a = over(s),
    t = a && allTowns(s).find((q) => townId(q) === a.town);
  if (!t || t.realm) return null;
  const d = townDoor(s, t);
  return { area: townArea(s, t), x: d.x, y: d.y };
}
NOTES.push((s) => {
  const l = aims(s);
  return over(s)
    ? [
        {
          label: X().title,
          text: l.length ? l.map((a) => a.name + (a.of > 1 ? ', ' + a.n + ' of ' + a.of : '')).join('. ') + '.' : X().none,
        },
      ]
    : [];
});
PAGE_LINES.push((s) => (over(s) ? s.after.done.map((id) => byId(X().aims, id).page) : []));

export { aims, canStay, followAim, stayOn, stoneAt };
