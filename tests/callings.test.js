// Commission 12: every calling's own way in a meeting. Each class has at least one answer that is not a blow, none of them
// is good against everything, each does what its words promise (what it costs, what it teaches, what it gives), and with
// the switch off a class has its fight moves back and nothing else.
const { Rules: R } = require('./lib');
const errs = [],
  done = [];
const need = (c, m) => c || (errs.length < 25 && errs.push(m));
const X = R.C.callings,
  MEETERS = Object.keys(R.C.kinds).filter((k) => R.C.kinds[k].meets && !R.C.kinds[k].tame),
  ENDS = R.C.encounters.ends,
  FEARS = ['fire', 'water', 'stone', 'dead'];

// the content: every class has its own, and each differs by the kind of creature
for (const { id } of R.C.classes) {
  const own = X.answers.filter((a) => a.cls === id);
  need(own.length, id + ' has no answer of its own');
  need(X.says[id], id + ' has no line for the screens');
  for (const f of MEETERS) need(R.callingAnswers(id, f).length, id + ' has nothing of its own to try on a ' + f);
}
const common = R.C.encounters.answers.map((a) => a.id);
for (const a of X.answers) {
  need(R.byId(R.C.classes, a.cls), a.id + ' belongs to no class');
  need(a.instead === a.id || !common.includes(a.id), a.id + ' is the name of a common answer too');
  need(X.answers.filter((b) => b.id === a.id).length === 1, 'two answers called ' + a.id);
  if (a.takes)
    need(
      (R.byId(R.C.classes, a.cls).moves || []).some((m) => m.id === a.takes),
      a.id + ' takes the place of no move',
    );
  if (a.instead) need(common.includes(a.instead), a.id + ' takes the place of no answer');
  for (const k of Object.keys(a.kinds || {})) need(R.C.kinds[k], a.id + ' differs for a ' + k + ', which there is not');
  const by = MEETERS.map((f) => R.callingAnswers(a.cls, f).find((b) => b.id === a.id));
  for (const b of by.filter(Boolean)) {
    need(b.yes.text && b.no.text, a.id + ' has not its words');
    need(b.base >= 0.1 && b.base <= 0.92, a.id + ': a base chance of ' + b.base);
    for (const e of [b.yes.end, b.no.end]) need(!e || ENDS[e], a.id + ' ends in ' + e + ', which there is not');
  }
}
// no class can lean on one answer against every kind: for each there is a kind it does clearly worse on
for (const a of X.answers) {
  if (a.needs === 'sick' || a.needs === 'hill' || a.id === 'read' || a.id === 'ahead') continue; // seldom there, or used up
  const by = MEETERS.map((f) => R.callingAnswers(a.cls, f).find((b) => b.id === a.id)).map((b) => (b ? b.base : 0));
  need(Math.max(...by) - Math.min(...by) >= 0.05, a.id + ' is as good against one kind as another');
}
done.push(R.C.classes.length + ' callings, ' + X.answers.length + ' answers');

// played: every answer on every kind, until it has worked and has failed
const FIELDS = ['mana', 'stamina', 'fuel', 'coin', 'water'];
const lands = {}; // a land with a creature of each kind
for (let seed = 1; Object.keys(lands).length < MEETERS.length && seed < 80; seed++) {
  const s = R.newGame(seed);
  for (const c of R.living(s))
    if (R.livesWild(s, c) && !lands[R.spOf(s, c).form] && MEETERS.includes(R.spOf(s, c).form))
      lands[R.spOf(s, c).form] = { text: R.serialize(s), id: c.id };
}
need(Object.keys(lands).length === MEETERS.length, 'no land for every kind: ' + Object.keys(lands));
let a0 = 99;
const rnd = () => ((a0 = (a0 * 16807) % 2147483647) - 1) / 2147483646;
function meet(form, cls, k, off) {
  const s = (lands[form].s = lands[form].s || R.deserialize(lands[form].text).state),
    c = R.living(s).find((q) => q.id === lands[form].id);
  s.over = null;
  s.combat = null;
  s.off = off || {};
  s.wild = undefined;
  const ch = R.makeChar(rnd, s);
  ch.cls = cls;
  R.setCharacter(s, ch);
  const p = s.player;
  Object.assign(c, { hp: c.hpMax, ep: [], on: null, fed: 0, paid: 0, x: p.x, y: p.y });
  if (cls === 'sapper' && k % 2) {
    // up on a hill, where there are stones to bring down
    const i = s.terrain.findIndex((t, j) => t === 1 && !s.sites[j]);
    if (i >= 0) [p.x, p.y] = [c.x, c.y] = [i % R.W, Math.floor(i / R.W)];
  }
  s.time = 3000 + 97 * k;
  Object.assign(p, {
    stamina: 90,
    water: 3,
    fuel: 3,
    coin: 20,
    mana: 9,
    manaMax: Math.max(9, p.manaMax),
    wounds: [],
    xp: -1e6 /* a new level fills the mana */,
  });
  p.hpMax = p.hp = 40;
  s.weather.storm = false;
  R.startMeeting(s, c);
  return { s, c, p };
}
let heard = null, // what is listened for while a button is pressed
  ended = null;
R.on('answered', (s, d) => heard && heard(s, d));
R.on('metEnd', (s, d) => ended && ended(s, d));
const worked = {},
  failed = {};
let laid = 0,
  learned = 0,
  tries = 0;
for (const { id: cls } of R.C.classes)
  for (const form of MEETERS)
    for (let k = 0; k < 26; k++) {
      const { s, c, p } = meet(form, cls, k);
      if (!s.combat) continue;
      s.combat.gap = 1 + (k % 4);
      const mine = R.callingAnswers(cls, form),
        open = R.actions(s).filter((b) => b.id === 'answer' && mine.some((a) => a.id === b.arg)),
        first = R.actions(s).filter((b) => !b.more);
      need(first.length <= 4, cls + ': ' + first.length + ' buttons');
      const fair = open.filter((b) => b.p >= 0.42);
      need(!fair.length || first.some((b) => b.own), cls + ' has a fair answer of its own, and it is not among the first');
      for (const a of mine)
        if (a.takes) need(!R.actions(s).some((b) => b.id === 'classMove' && b.arg === a.takes), a.takes + ' is there twice');
      if (!open.length) continue;
      const b = open[k % open.length],
        a = mine.find((q) => q.id === b.arg),
        had = Object.fromEntries(FIELDS.map((f) => [f, p[f]])),
        twin = k % 9 === 0 ? R.deserialize(R.serialize(s)).state : null,
        rope = p.items.length;
      let ok = null,
        how = null;
      const hear = (_, d) => (ok = d.ok),
        end = (_, d) => (how = d.how);
      heard = hear;
      ended = end;
      const know0 = (s.wild.know[R.spOf(s, c).name] || {}).fear;
      need(R.answer(s, b.arg), cls + ': a button that does nothing: ' + b.label);
      heard = ended = null;
      tries++;
      (ok ? worked : failed)[a.id] = 1;
      if (twin) {
        R.answer(twin, b.arg);
        need(
          JSON.stringify(twin.combat) === JSON.stringify(s.combat) && twin.player.hp === p.hp,
          a.id + ' goes on differently after loading',
        );
      }
      for (const f in a.cost || {}) {
        const spent = had[f] - p[f];
        need(spent >= a.cost[f] - 0.01, a.id + ' costs ' + a.cost[f] + ' ' + f + ', and took ' + spent.toFixed(2));
      }
      need(p.items.length === rope, a.id + ' cost an item it does not speak of');
      if (ok && a.yes.gain && a.yes.gain.coin) need(p.coin === had.coin + a.yes.gain.coin, a.id + ' did not pay');
      if (ok && a.yes.learn) {
        const w = s.wild.know[R.spOf(s, c).name].fear;
        need(w === R.weakOf(s, c.sp).id && FEARS.includes(w), 'the hunter read a fear that is not so: ' + w);
        need(!know0, 'the hunter read what was known');
        learned++;
      }
      if (ok && a.yes.end) need(how === a.yes.end, a.id + ' ended ' + how + ', not ' + a.yes.end);
      if (how === 'rest') {
        laid++;
        need(c.ep[c.ep.length - 1].low >= s.time + 9 * 1440, 'one laid to rest is up again too soon');
      }
      s.combat = null;
    }
need(laid && learned, 'nobody was laid to rest, or nothing was read: ' + laid + ', ' + learned);
for (const a of X.answers) {
  need(worked[a.id] || a.id === 'ahead', a.id + ' never worked');
  need(failed[a.id] || a.id === 'ahead', a.id + ' never failed');
}
done.push(tries + ' tried');

// a hunter who knows its fear has another answer in place of reading it
{
  const { s, c } = meet('hound', 'hunter', 1);
  s.combat.gap = 3;
  const has = (id) => R.actions(s).some((b) => b.arg === id);
  need(has('read') && !has('ahead'), 'a hunter does not begin by reading');
  s.wild.know[R.spOf(s, c).name] = { fear: R.weakOf(s, c.sp).id };
  need(!has('read') && has('ahead'), 'a hunter who knows its fear still has to read it');
}
// with the switch off: no answers of a calling's own, and the moves are back
for (const [cls, move] of [
  ['bard', 'lullaby'],
  ['scout', 'vanish'],
  ['witch', 'hex'],
]) {
  const { s } = meet('hound', cls, 2, { callings: true }),
    all = R.actions(s);
  need(
    all.some((b) => b.id === 'classMove' && b.arg === move),
    move + ' is gone with the switch off',
  );
  need(!all.some((b) => b.own && b.arg !== 'slip'), cls + ' has an answer of its own with the switch off');
  need(R.callingSays(s, cls) === '', 'the screens speak of callings with the switch off');
}
done.push('the switch');

if (errs.length) {
  console.log('callings problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log('callings ok: ' + done.join(', '));
