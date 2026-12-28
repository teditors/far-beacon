// Commission 12: packs that split up, and warnings that come after you. What the panel tells about who is behind you is so,
// a blow from behind only comes when somebody is there, every answer of the piece does what it says, and with the switch
// off a pack is one body again.
const { Rules: R } = require('./lib');
const errs = [],
  done = [];
const need = (c, m) => c || (errs.length < 25 && errs.push(m));
const X = R.C.packs;
let a0 = 4242;
const rnd = () => ((a0 = (a0 * 16807) % 2147483647) - 1) / 2147483646;
const COMMON = R.C.encounters.answers.map((a) => a.id);
for (const id in X.fare) need(COMMON.includes(id), 'fare for ' + id + ', which is no answer');
for (const id in X.fare) for (const a in X.fare[id]) need(X.acts[a], id + ' fares against ' + a + ', which is no act');
for (const f in X.shows)
  for (const m in X.shows[f])
    for (const at in X.shows[f][m])
      for (const q in X.shows[f][m][at])
        for (const a of X.shows[f][m][at][q])
          need(X.acts[a] || R.C.kinds[f].acts[a], f + ' would do ' + a + ', which there is not');

// a land with each: a pack of three hounds, a pair, one alone, a brute, a tusker
const want = {
    three: (s, c) => R.spOf(s, c).form === 'hound' && c.n === 3,
    two: (s, c) => R.spOf(s, c).form === 'hound' && c.n === 2,
    one: (s, c) => R.spOf(s, c).form === 'hound' && c.n === 1,
    brute: (s, c) => R.spOf(s, c).form === 'brute',
    boar: (s, c) => R.spOf(s, c).form === 'boar',
  },
  lands = {};
for (let seed = 1; Object.keys(lands).length < 5 && seed < 120; seed++) {
  const s = R.newGame(seed);
  for (const c of R.living(s))
    if (R.livesWild(s, c)) for (const k in want) if (!lands[k] && want[k](s, c)) lands[k] = { text: R.serialize(s), id: c.id };
}
need(Object.keys(lands).length === 5, 'not every sort was found: ' + Object.keys(lands));
function meet(k, i, off) {
  const L = lands[k],
    alive = () => L.s && R.living(L.s).find((q) => q.id === L.id);
  if (!alive()) L.s = R.deserialize(L.text).state; // (killed last time)
  const s = L.s,
    c = alive(),
    p = s.player;
  Object.assign(s, { over: null, combat: null, off: off || {}, wild: undefined, time: 3000 + 131 * i });
  s.weather.storm = false;
  if (i % 3 === 0) R.setCharacter(s, R.makeChar(rnd, s));
  Object.assign(p, { stamina: 90, water: 3, fuel: 2, warmth: 100, wounds: [], xp: -1e6 });
  p.hpMax = p.hp = 60;
  if (i % 2) {
    // on a hill, where there is a rock to stand against
    const h = s.terrain.findIndex((q, j) => q === 1 && !s.sites[j] && j > 36 * (i % 30));
    if (h >= 0) (p.x = h % R.W), (p.y = Math.floor(h / R.W));
  }
  Object.assign(c, { hp: c.hpMax, ep: [], on: null, fed: 0, paid: 0, x: p.x, y: p.y });
  R.startMeeting(s, c);
  if (s.combat) s.combat.m = i % 2 ? 'hunting' : 'warning';
  return { s, c, p };
}
const seen = {},
  worked = {},
  failed = {};
let turns = 0,
  rear = 0,
  heard = null;
R.on('answered', (s, d) => (heard = d));
for (const k in lands)
  for (let i = 0; i < 90; i++) {
    const { s, c, p } = meet(k, i);
    if (!s.combat) continue;
    for (let t = 0; t < 25 && s.combat && s.combat.cid === c.id && !s.over; t++) {
      const e = s.combat,
        v = R.meetView(s),
        A = R.actOf(s, e.act),
        btn = R.actions(s),
        band = R.bandOf(s),
        behind = R.behindOf(s);
      seen[e.act] = 1;
      need(band <= (c.n || 1) - 1 && behind >= 0 && behind <= band, k + ': ' + behind + ' behind of ' + band);
      need(!!v.round === behind > 0, 'the panel says "' + v.round + '" with ' + behind + ' behind');
      need(!A.does.rear || behind > 0, 'a blow from behind with nobody there');
      need(e.act !== 'part' || behind < band, 'one goes round, and there is none to go');
      need(btn.some((b) => b.arg === 'turnon') === behind > 0, 'turning round, and who is behind');
      need(!btn.some((b) => b.arg === 'leader') || band > 0, 'a leader of nobody');
      need(btn.some((b) => b.arg === 'onward') === (!!e.cut && e.gap >= 2), 'the way ahead, and whether it is open');
      const mine = btn.filter((b) => X.answers.some((a) => a.id === b.arg)),
        b = mine.length && rnd() < 0.7 ? mine[Math.floor(rnd() * mine.length)] : btn[Math.floor(rnd() * btn.length)],
        hp = p.hp,
        act = e.act;
      heard = null;
      R[b.id](s, b.arg);
      turns++;
      if (heard && X.answers.some((a) => a.id === heard.id)) (heard.ok ? worked : failed)[heard.id] = 1;
      if (heard && heard.ok && s.combat === e) {
        if (heard.id === 'turnon') need(s.combat.band === band - 1, 'one ran, and there are as many as before');
        if (heard.id === 'backto') need(R.behindOf(s) === 0 && s.combat.covered > 0, 'a tree at your back, and somebody behind');
      }
      if (e.did && e.did.act === 'part' && e.did.done && s.combat && act === 'part' && heard)
        need(R.behindOf(s) > 0 || heard.ok, 'it went round, and is not there');
      if (A.does.rear && p.hp < hp) rear++;
      p.hp = 60;
    }
    s.combat = null;
  }
for (const a in X.acts) need(seen[a], a + ' was never seen');
for (const a of X.answers) need(worked[a.id] && failed[a.id], a.id + ' never worked, or never failed');
need(rear > 10, 'hardly a bite from behind: ' + rear);
done.push(turns + ' turns, ' + rear + ' bites from behind');

// off: one body, and nothing of this
for (let i = 0; i < 40; i++) {
  const { s } = meet('three', i, { packs: true });
  for (let t = 0; t < 8 && s.combat && !s.over; t++) {
    const btn = R.actions(s);
    need(!X.acts[s.combat.act], 'with the switch off it shows ' + s.combat.act);
    need(!btn.some((b) => X.answers.some((a) => a.id === b.arg)), 'with the switch off there is an answer of this piece');
    const b = btn[Math.floor(rnd() * btn.length)];
    R[b.id](s, b.arg);
    s.player.hp = 60;
  }
  s.combat = null;
}
done.push('the switch');
if (errs.length) {
  console.log('packs problems:\n  ' + errs.join('\n  '));
  process.exit(1);
}
console.log('packs ok: ' + done.join(', '));
