/* Packs that split up and come from two sides, and creatures that warn you and are not so easily walked away from
   (commission 12). Content: content/packs.js. Switch: `packs` (off, a pack meets you as one body).

   Kept in the meeting (s.combat): band  how many are with the one in front   behind  how many of those have gone round you
   covered  turns you have something at your back    cut  it stands on the way you came by */
import { C, on, say } from './core.js';
import { kindOf } from './beasts.js';
import { clog, foe, spOf } from './combat.js';
import { ANSWERS, SHOWS, SWITCHES } from './hooks.js';
import { inOverworld } from './areas.js';

SWITCHES.push(['packs', 'Packs: hounds split up, and a warning can follow you']);
const X = () => C.packs;
const onHere = (s) => !s.off.packs && inOverworld(s);
// Those with the one in front, still in it.
const bandOf = (s) => (s.combat && s.combat.band) || 0;
const behindOf = (s) => (s.combat && s.combat.behind) || 0;

SHOWS.push({
  // the acts of this piece, as this kind does them
  act(s, form, id) {
    const a = X().acts[id],
      own = (X().kinds[form] || {})[id];
    return a && (own ? Object.assign({}, a, own) : a);
  },
  // what it may do next, in place of the list its kind has for this mood and distance
  list(s, c, mood, at, list) {
    if (!onHere(s) || !kindOf(s, c)) return list;
    const e = s.combat,
      form = spOf(s, c).form;
    if (e.band > 0) {
      const q = ((X().shows[form] || {})[mood] || {})[at],
        l = q && q[e.behind ? 'split' : 'lone'];
      if (l) list = l.filter((a) => a !== 'part' || (e.behind < e.band && !(e.covered > 0)));
    }
    if (mood === 'warning') {
      const more = ((X().dares[form] || {})[at] || []).filter((a) => a !== 'cutoff' || !e.cut);
      return list.concat(more);
    }
    return list;
  },
  begin(s, c) {
    const e = s.combat;
    if (!onHere(s) || !kindOf(s, c) || e.calm || !X().shows[spOf(s, c).form]) return;
    e.band = (c.n || 1) - 1;
    e.behind = 0;
  },
  did(s, D) {
    const e = s.combat;
    if (D.part && e.band) e.behind = Math.min(e.band, (e.behind || 0) + 1);
    if (D.cut) e.cut = 1;
  },
  // what came of an answer that worked, or did not
  answered(s, R) {
    const e = s.combat;
    if (R.fewer && e.band) {
      e.band--;
      e.behind = Math.max(0, e.behind - 1);
      if (!e.band) clog(s, 'There is only the one now.', 'good');
    }
    if (R.gather) (e.behind = 0), (e.covered = R.gather + 1);
  },
  turned(s) {
    const e = s.combat;
    if (e.covered > 0) e.covered--;
    if (e.behind > e.band) e.behind = e.band;
  },
  flags(s, f) {
    const e = s.combat;
    if (s.off.packs) return {};
    const back = f.trees ? 'a tree' : f.rocks || f.hill ? 'a rock' : f.door ? f.door.name : f.woods ? 'a trunk' : null;
    return {
      band: bandOf(s) > 0,
      behind: behindOf(s) > 0,
      cutoff: !!e.cut,
      backing: bandOf(s) > 0 && !e.covered && back ? back : null,
      flank: f.flank || behindOf(s) > 0,
      many: e.band === undefined ? f.many : e.band > 0,
    };
  },
  // how a common answer fares against what these creatures are about to do
  fare(s, id) {
    const e = s.combat;
    if (s.off.packs) return 0;
    return ((X().fare[id] || {})[e.act] || 0) + (id === 'back' && e.cut ? X().cutoff : 0);
  },
  where: (s) => X().where[Math.min(3, behindOf(s) >= 2 && behindOf(s) === bandOf(s) ? 3 : behindOf(s))],
});
ANSWERS.push((s, form, calm) => (calm || s.off.packs || !(X().shows[form] || X().dares[form]) ? [] : X().answers));
// When the one that leads is dead, that is the end of it.
on('killed', (s, d) => {
  if (!s.off.packs && d.c && !d.c.game && d.c.n > 1 && kindOf(s, d.c)) say(s, X().fell, 'good');
});

export { bandOf, behindOf };
