/* Where the script and the townspeople meet (commission 11): what people say of the old writing is true, every tie can be
   followed to its end by somebody playing, and with the switch off nothing is there. Usage: node tests/ties.test.js [worlds] */
const { Rules: R } = require('./lib');
const C = R.C,
  N = +process.argv[2] || 60;
let bad = 0;
const ok = (cond, msg) => {
  if (cond) return;
  if (++bad < 25) console.log('  not so: ' + msg);
};
const at = (k) => ({ x: k % 36, y: Math.floor(k / 36) });
const ids = C.script.words.map((w) => w.id);
const n = { worlds: 0, none: 0 };
const kinds = {};
const said = new Set();

// a world with a traveller who cannot be hurt, standing in a town
function play(seed, off) {
  const s = R.newGame(seed, off);
  R.setCharacter(s, Object.assign(R.makeChar(Math.random, s), { cls: 'fighter' }));
  s.godMode = true;
  return s;
}
const toTown = (s, id) => R.jumpTo(s, 'town:' + id);
// stand beside somebody, wherever they are at this hour (waiting till they are up), and talk
function meet(s, town, who, hour) {
  const p = R.personById(s, town, who);
  for (let i = 0; i < 96; i++) {
    const w = R.whereIs(s, p),
      h = R.clockHour(s.time);
    if (w.area && w.awake && (hour === undefined || (h >= hour[0] && h <= hour[1]))) break;
    s.time += 15;
  }
  const w = R.whereIs(s, p);
  if (!w.area) return null;
  toTown(s, town);
  if (w.area !== town) {
    const b = R.buildingsOf(s, town).find((q) => q.id === w.area);
    R.enterArea(s, b.id, { kind: 'house', indoor: true, town, b, name: 'a house' });
  }
  s.player.x = w.x;
  s.player.y = w.y;
  return R.meet(s, who) ? p : null;
}
const options = (s) => (R.talkInfo(s) || { options: [] }).options.filter((o) => o.id === 'tie');
const has = (s, arg) => options(s).some((o) => o.arg === arg);
const reply = (s) => [].concat(R.talkInfo(s).text).join(' ');
const befriend = (s, town, who, v) => (
  (s.folk = s.folk || {}), (s.folk[town] = s.folk[town] || {}), (s.folk[town][who] = [v, -1, 1, -1, 0, 0, -1])
);

for (let i = 0; i < N; i++) {
  const seed = 4000 + i * 17,
    s = play(seed);
  if (!R.interiorsOn(s, 'town')) continue; // tents have no lintels
  n.worlds++;
  toTown(s, 'town');
  const ties = R.tiesIn(s, 'town');
  ok(
    ties.length <= 2 && JSON.stringify(ties) === JSON.stringify(R.tiesIn(R.deserialize(R.serialize(s)).state, 'town')),
    seed + ': the ties of a town change with a save',
  );
  if (!ties.length) n.none++;
  for (const t of ties) {
    kinds[t.kind] = (kinds[t.kind] || 0) + 1;
    const tag = seed + ' ' + t.kind + ': ',
      q = play(seed);
    toTown(q, 'town');
    ok(
      t.who.every((w) => R.personById(q, 'town', w).age !== 'child'),
      tag + 'it is a child',
    );
    // a stranger first
    if (t.kind === 'rhyme') {
      befriend(q, 'town', t.who[0], 0);
      if (!meet(q, 'town', t.who[0], [9, 17])) continue;
      ok(has(q, 'rhyme.sing'), tag + 'the song cannot be asked for');
      R.talkUse(q, 'tie', 'rhyme.sing');
      ok(!(q.ties || {})[t.id], tag + 'it is sung in the middle of the day');
      if (!meet(q, 'town', t.who[0], [18.2, 23.2])) continue;
      R.talkUse(q, 'tie', 'rhyme.sing');
      ok((q.ties || {})[t.id], tag + 'it is not sung in the evening');
      const song = R.songOf(q, t.door);
      ok(song, tag + 'the door does not know its song');
      if (!song) continue;
      // work the door out from the song alone
      const K = C.ties.rhyme.words,
        where = (w) => song.text.indexOf(K[w]),
        no = song.text.split(' But ')[1] || '',
        press = Object.keys(K)
          .filter((w) => where(w) >= 0 && !no.includes(K[w]))
          .sort((a, b) => where(a) - where(b));
      if (q.area !== t.at) R.jumpTo(q, 'region:' + t.at);
      ok(q.sites[t.k].seen, tag + 'the song does not say where');
      q.player.x = at(t.k).x;
      q.player.y = at(t.k).y;
      ok(R.trySeal(q, press) && R.sealOpen(q, t.door), tag + 'the song does not open its door (' + press + ')');
    }
    if (t.kind === 'halves') {
      const [a, b] = t.who;
      befriend(q, 'town', a, 0);
      if (!meet(q, 'town', a)) continue;
      R.talkUse(q, 'tie', 'halves.ask');
      ok(!q.ties[t.id].a, tag + 'a stranger is told');
      befriend(q, 'town', a, 6);
      befriend(q, 'town', b, 6);
      const seen = () => {
        const m = R.mapOf(q, t.area);
        return m.sites[t.k] && m.sites[t.k].seen;
      };
      if (!meet(q, 'town', a)) continue;
      R.talkUse(q, 'tie', 'halves.ask');
      ok(q.ties[t.id].a && !seen(), tag + 'one half is enough');
      if (!meet(q, 'town', b)) continue;
      R.talkUse(q, 'tie', 'halves.ask');
      ok(q.ties[t.id].b && seen(), tag + 'two halves are not a whole');
      ok(
        R.hiddenIn(q, t.area).some((h) => h.k === t.k),
        tag + 'there is nothing where they say',
      );
      const was = R.levelOf(q, R.personById(q, 'town', a));
      if (!meet(q, 'town', a)) continue;
      ok(has(q, 'halves.word'), tag + 'nobody can carry word');
      R.talkUse(q, 'tie', 'halves.word');
      ok(q.ties[t.id].done && R.levelOf(q, R.personById(q, 'town', a)) >= was, tag + 'they do not make it up');
    }
    if (t.kind === 'lintel') {
      if (!meet(q, 'town', t.who[0])) continue;
      ok(has(q, 'lintel.ask') && !has(q, 'lintel.tell'), tag + 'they are told before it is read');
      R.talkUse(q, 'tie', 'lintel.ask');
      R.tellSigns(q, ids);
      ok(!has(q, 'lintel.tell'), tag + 'it is read without being looked at');
      toTown(q, 'town');
      q.player.x = at(t.k).x;
      q.player.y = at(t.k).y;
      ok(
        R.actions(q).some((x) => x.id === 'readMarks'),
        tag + 'the signs over the door cannot be looked at',
      );
      R.readMarks(q);
      if (!meet(q, 'town', t.who[0])) continue;
      const lv = R.levelOf(q, R.personById(q, 'town', t.who[0]));
      ok(has(q, 'lintel.tell'), tag + 'they cannot be told');
      R.talkUse(q, 'tie', 'lintel.tell');
      said.add(reply(q).slice(0, 60));
      ok(R.levelOf(q, R.personById(q, 'town', t.who[0])) > lv && q.name.town > 0, tag + 'nobody is grateful');
      ok(!options(q).some((o) => o.arg.startsWith('lintel')), tag + 'it is told twice');
    }
    if (t.kind === 'grave') {
      if (!meet(q, 'town', t.who[0])) continue;
      ok(has(q, 'grave.ask'), tag + 'the mark cannot be asked about');
      R.talkUse(q, 'tie', 'grave.ask');
      R.jumpTo(q, 'region:' + t.area);
      q.player.x = at(t.stone).x;
      q.player.y = at(t.stone).y;
      R.readMarks(q);
      R.tellSigns(q, ids);
      const note = R.notebook(q).n[t.area + ':' + t.stone],
        l = note && note.l.find((x) => x.grave === t.id);
      ok(l && t.name.every((w) => l.t.includes(w)), tag + 'the grave does not have their mark');
      if (!l) continue;
      // follow the way it gives, to a ruin that is there
      let { x, y } = at(t.stone),
        dir = null;
      const L = R.lexicon(q);
      for (const w of l.t.split(' ').slice(5)) {
        const v = { east: [1, 0], west: [-1, 0], south: [0, 1], north: [0, -1] }[w];
        if (v) dir = v;
        else (x += dir[0] * L.by[w].n), (y += dir[1] * L.by[w].n);
      }
      const st = R.mapOf(q, t.area).sites[y * 36 + x];
      ok(st && st.kind === 'ruin', tag + 'they came from nowhere');
      if (!meet(q, 'town', t.who[0])) continue;
      ok(has(q, 'grave.tell'), tag + 'they cannot be told');
      R.talkUse(q, 'tie', 'grave.tell');
      ok(q.name.town >= 4, tag + 'the town does not treat you differently');
      R.jumpTo(q, 'region:' + t.area);
      ok(q.depots[t.ruin] && q.depots[t.ruin].items.length, tag + 'nothing was left where they came from');
    }
    if (t.kind === 'stone') {
      const b = R.buildingsOf(q, 'town').find((x) => x.id === t.home);
      const goIn = () => {
        toTown(q, 'town');
        q.player.x = b.door.ox;
        q.player.y = b.door.oy;
        R.enterArea(q, b.id, { kind: 'house', indoor: true, town: 'town', b, name: 'a house' });
        const mk = R.marksIn(q, b.id).find((m) => m.kind === 'two');
        if (!mk) return false;
        q.player.x = at(mk.k).x;
        q.player.y = at(mk.k).y;
        return true;
      };
      ok(goIn(), tag + 'the stone is not in its room');
      // without leave: only while its owner sleeps in the house, and then not always
      let stopped = 0,
        copied = 0;
      const own = t.who.map((w) => R.personById(q, 'town', w));
      for (let h = 0; h < 240 && !copied; h++) {
        q.time += 30;
        const act = R.actions(q).find((x) => x.id === 'copyStone'),
          w = own.map((p) => R.whereIs(q, p));
        ok(act, tag + 'the stone cannot be copied');
        if (!act) break;
        const hint = act.hint;
        R.copyStone(q);
        if (!q.ties || !q.ties[t.id] || !q.ties[t.id].done) stopped++;
        else {
          copied++;
          ok(
            w.some((e) => e.area === t.home && !e.awake) && !w.some((e) => e.area === t.home && e.awake) && /asleep/.test(hint),
            tag + 'copied under their eyes',
          );
        }
      }
      ok(copied && t.signs.every((w) => R.notebook(q).k[w]), tag + 'it cannot be copied at any hour');
      n.stopped = (n.stopped || 0) + stopped;
      // or bought
      const p2 = play(seed);
      befriend(p2, 'town', t.who[0], 0);
      p2.player.coin = 30;
      if (!meet(p2, 'town', t.who[0])) continue;
      ok(!has(p2, 'stone.pay'), tag + 'it is for sale before it is asked for');
      R.talkUse(p2, 'tie', 'stone.ask');
      ok(!(p2.ties[t.id] || {}).leave, tag + 'a stranger is let in');
      R.talkUse(p2, 'tie', 'stone.pay');
      ok(p2.ties[t.id].leave && p2.player.coin === 5, tag + 'it cannot be bought');
    }
  }
}
// the other towns, and the switch
{
  let towns = 0,
    some = 0;
  for (let i = 0; i < 12; i++) {
    const s = play(6000 + i * 13);
    for (const p of R.places(s)
      .filter((q) => /^town:/.test(q.id))
      .slice(0, 8)) {
      p.go(s);
      const id = R.areaRec(s).id;
      if (R.areaRec(s).kind !== 'town' || !R.interiorsOn(s, id)) continue;
      towns++;
      if (R.tiesIn(s, id).length) some++;
    }
    for (const x of R.worldNotes(s)) ok(!/[{}]|undefined/.test(x.text), 'a note has a gap in it: ' + x.text);
  }
  ok(some > towns * 0.2 && some < towns * 0.9, 'some towns have a tie, not all (' + some + ' of ' + towns + ')');
  const o = play(4000, { ties: true });
  toTown(o, 'town');
  ok(!R.tiesIn(o, 'town').length && !R.marksIn(o, 'town').length, 'switched off, there is nothing');
  const a = R.newGame(4000, { ties: true }),
    b = R.newGame(4000);
  for (const x of [a, b]) delete x.off, delete x.script;
  ok(R.serialize(a) === R.serialize(b), 'the world is the same with it on or off');
  // what is said has no gaps in it
  for (const seed of [4000, 4017, 4034, 4051, 4068, 4085]) {
    const s = play(seed);
    toTown(s, 'town');
    for (let k = 0; k < 60; k++) {
      const t = R.rumour ? R.rumour(s) : '';
      ok(!/[{}]|undefined/.test(t), 'talk with a gap in it: ' + t);
    }
  }
}
ok(Object.keys(kinds).length === 5, 'every kind of tie turns up: ' + JSON.stringify(kinds));
ok(n.none < n.worlds * 0.1, 'most worlds have some: ' + JSON.stringify(n));
console.log(
  JSON.stringify(kinds) +
    ' in ' +
    n.worlds +
    ' worlds, ' +
    n.none +
    ' without, stopped at the stone ' +
    (n.stopped || 0) +
    ' times',
);
if (bad) {
  console.log(bad + ' things not so');
  process.exit(1);
}
console.log('ties ok');
