// Commission 12: the great ones and human foes. Each has a nature that never changes and can be found out in four ways;
// there is always an end that is not a killing, and it counts for whoever asked you, for the key and for the heart of a
// dungeon; those you have joined leave you alone for a day; and with the switch off the old fight is as it was.
const { Rules: R } = require('./lib');
const errs = [],
  tally = {};
const need = (c, m) => c || (errs.length < 25 && errs.push(m));
const G = R.C.great,
  P = R.C.foes.person;
// the content holds together
for (const m in P.meets)
  for (const at in P.meets[m]) for (const a of P.meets[m][at]) need(P.acts[a], 'people do ' + a + ', which is no act');
for (const who in G.shows)
  for (const m in G.shows[who])
    for (const at in G.shows[who][m]) for (const a of G.shows[who][m][at]) need(P.acts[a], who + ' does ' + a);
for (const how of [...G.seals])
  need(G.ends[how] || how === 'rest' || how === 'tended', 'no words for a great one that has ' + how);
for (const how of P.seals) need(P.ends[how], 'no words for people who have ' + how);
for (const w of ['beast', 'person'])
  for (const q of G.wants[w]) need(q.tale && q.see && q.last && q.no && (q.times < 2 || q.yes), 'words missing: ' + q.id);

const OFF = { felineroll: true };
const strong = (s) => {
  const p = s.player;
  p.hp = p.hpMax = 500;
  Object.assign(p, { stamina: 100, water: 6, warmth: 100, fuel: 5, coin: 60, xp: -1e6 });
};
// Meet it, and give it what it wants until it goes. Returns how it ended.
function grant(s, c) {
  let how = null;
  R.on('metEnd', (q, d) => q === s && (how = d.how));
  const n = R.spOf(s, c).name;
  for (let meeting = 0; meeting < 20 && s.creatures.includes(c); meeting++) {
    s.combat = null;
    c.cool = 0;
    c.x = s.player.x;
    c.y = s.player.y;
    R.startMeeting(s, c);
    s.wild.know[n].want = 1;
    for (let g = 0; g < 40 && s.combat; g++) {
      strong(s);
      s.combat.gap = 2; // where all of them can be tried
      s.player.mats = Object.assign({}, s.player.mats, { bone: 3 }); // something for it to eat
      const a = R.actions(s).find((q) => q.id === 'answer' && q.arg === 'grant');
      if (!a) {
        need(false, 'cannot give ' + n + ' what it wants (' + R.natureOf(s, n, R.sortOf(s, c) === 'leader').want.id + ')');
        return 'none';
      }
      need(a.p > 0 && a.p <= 1, 'odd odds');
      R.answer(s, 'grant');
    }
  }
  return how;
}
const kinds = {};
for (let seed = 1; seed <= 60; seed++) {
  const s = R.newGame(seed, OFF);
  s.godMode = true;
  // every trouble's great one, where it is: give it what it wants, and the trouble moves on
  for (const p of R.plotsOf(s)) {
    const st0 = (R.C.plots.kinds.find((k) => k.id === p.kind).steps || []).findIndex((q) => q.do === 'kill');
    if (st0 < 0 || kinds[p.kind] >= 4) continue;
    p.known = true;
    p.step = st0;
    const at = R.plotGoal(s, p);
    if (!at || !at.area) continue;
    if (s.area !== at.area && !R.jumpTo(s, 'region:' + at.area)) continue;
    const c = s.creatures.find((q) => q.plot === p.id && R.isGreat(s, q));
    if (!c) continue;
    const name = R.spOf(s, c).name,
      person = R.sortOf(s, c) === 'leader';
    need(
      JSON.stringify(R.natureOf(s, name, person)) === JSON.stringify(R.natureOf({ seed }, name, person)),
      'its nature changes',
    );
    // watching it, and looking for its signs
    const p0 = s.player;
    strong(s);
    p0.x = c.x > 5 ? c.x - 2 : c.x + 2;
    p0.y = c.y;
    s.combat = null;
    s.weather.storm = false;
    s.time = Math.floor(s.time / 1440) * 1440 + 1440 + 360;
    if (R.traceGreat(s)) {
      tally.traced = (tally.traced || 0) + 1;
      need(s.wild.know[name] && s.wild.know[name].flaw, 'its signs told nothing');
    }
    s.weather.storm = false;
    if (!s.combat && R.watchGreat(s)) {
      tally.watched = (tally.watched || 0) + 1;
      need(s.wild.know[name].want, 'watching told nothing');
    }
    // a save keeps what you know and how far you got with it
    const t = R.deserialize(R.serialize(s)).state;
    need(JSON.stringify(t.wild) === JSON.stringify(s.wild), 'a save forgets what you know');
    const was = p.step,
      how = grant(s, c);
    need(how === 'peace', p.kind + ' in world ' + seed + ': given what it wants, it ended with ' + how);
    need(!s.creatures.includes(c), 'it is still there');
    need(p.done || p.step > was, p.kind + ' in world ' + seed + ' did not move on when its great one had gone');
    kinds[p.kind] = (kinds[p.kind] || 0) + 1;
  }
}
need(Object.keys(kinds).length >= 3, 'too few sorts of trouble tried: ' + JSON.stringify(kinds));
need(tally.traced > 3 && tally.watched > 3, 'watching and tracing hardly ever offered: ' + JSON.stringify(tally));

// the beast that has the key leaves it behind
let keys = 0;
for (let seed = 1; seed <= 60 && keys < 6; seed++) {
  const s = R.newGame(seed, OFF);
  if (s.quest.key !== 'beast') continue;
  const b = R.beastOf(s);
  s.godMode = true;
  if (!b || (b.area !== s.area && !R.jumpTo(s, 'region:' + b.area))) continue;
  s.player.x = b.c.x;
  s.player.y = b.c.y;
  need(grant(s, b.c) === 'peace', 'the beast of world ' + seed + ' would not go');
  const d = R.depotHere(s);
  need(d && d.items.some((i) => i.base === 'key'), 'it went, and left no key in world ' + seed);
  keys++;
}
need(keys > 2, 'no beast with a key tried');

// getting at its flaw: the next blow counts double. Those who follow: joined, they leave you alone for a day
{
  let joined = 0,
    opened = 0;
  for (let seed = 1; seed <= 200 && (!joined || !opened); seed++) {
    const s = R.newGame(seed, OFF);
    s.godMode = true;
    const p = R.plotsOf(s).find((q) => q.kind === 'captive');
    if (!p) continue;
    p.known = true;
    p.step = 0;
    const at = R.plotGoal(s, p);
    if (!at || (s.area !== at.area && !R.jumpTo(s, 'region:' + at.area))) continue;
    const c = s.creatures.find((q) => q.plot === p.id);
    if (!c) continue;
    need(R.sortOf(s, c) === 'post' && R.formFor(s, c) === 'person', 'the raiders are no people');
    s.player.x = at.x;
    s.player.y = at.y;
    strong(s);
    s.combat = null;
    need(!R.plotAct(s, p.id), 'the captive could be freed under their noses');
    for (let g = 0; g < 200 && !R.oneOf(s, p.id); g++) {
      strong(s);
      if (!s.combat) (c.cool = 0), R.startMeeting(s, c);
      s.combat.m = 'curious';
      s.combat.wear = {};
      if (!R.actions(s).some((a) => a.id === 'answer' && a.arg === 'join')) break;
      R.answer(s, 'join');
      if (!s.creatures.includes(c)) break;
    }
    if (!R.oneOf(s, p.id)) continue;
    joined++;
    s.combat = null;
    s.player.x = at.x;
    s.player.y = at.y;
    need(R.plotAct(s, p.id), 'one of them could not lead the captive out');
    s.time += 1500;
    R.rest(s);
    need(!R.oneOf(s, p.id), 'they never noticed');
    opened = 1;
  }
  need(joined, 'nobody could join them');
}

// off, everything that had the old fight has it still; and an old fight in a save goes on as one
for (let seed = 1; seed <= 12; seed++) {
  const s = R.newGame(seed, Object.assign({ great: true }, OFF));
  for (const c of s.creatures) {
    need(R.sortOf(s, c) === null, 'the switch leaves something of it on');
    if (R.livesWild(s, c) || c.bound || R.spOf(s, c).rare === 'docile') continue;
    s.combat = null;
    strong(s);
    R.startCombat(s, c, true);
    need(s.combat && !s.combat.enc, 'with the switch off it is still a meeting');
    s.off = OFF;
    const t = R.deserialize(R.serialize(s)).state;
    strong(t);
    R.attack(t);
    need(!t.combat || !t.combat.enc, 'an old fight turned into a meeting half way');
    s.off = { great: true };
    break;
  }
}
if (errs.length) {
  console.log('great problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log(
  'great ok: given what they want they go, in ' +
    Object.entries(kinds)
      .map(([k, n]) => k + ' ' + n)
      .join(', ') +
    '; ' +
    keys +
    ' keys left behind, ' +
    tally.watched +
    ' watched, ' +
    tally.traced +
    ' traced; one can join those who follow',
);
