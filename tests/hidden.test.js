// What towns hide (commission 16), without giving any of it away: how often, that it is fair (every clue true to its place, enough of them, none in a town that hides nothing), that
// it can be found out and settled by both ways, which are worth the same, and that nobody comes to harm unwarned.
const fs = require('fs');
const { Rules: R } = require('./lib');
const X = R.C.hidden,
  F = R.C.folk,
  bad = [];
const need = (ok, text) => ok || bad.length > 30 || bad.push(text);
const WORDS = new Set(X.list.flatMap((c) => c.clues.map((q) => q.text.replace(/\{\w+\}/g, '').slice(0, 24))));
const tells = (text) => [...WORDS].some((w) => text.includes(w));
const N = (i) => 'secret ' + (i + 1);

/* ---------- the content ---------- */
X.list.forEach((c, i) => {
  const at = (k) => c.clues.filter((q) => q.at === k).length;
  need(c.clues.length >= 7 && at('square') === 1 && at('talk') >= 3 && at('street') && at('inn') && at('elder'), N(i) + ': too few clues, or all of a kind'); // prettier-ignore
  need(c.clues.length - at('talk') - at('night') >= X.need, N(i) + ' cannot be guessed by looking alone');
  need(c.ways.length === 2 && c.ways.every((w) => w.says.length === 2 && w.gossip && w.seen && w.hours === c.ways[0].hours), N(i) + ' wants two ways, alike in cost'); // prettier-ignore
  for (const k of c.clues) need(!/child|baby|kid\b/i.test(k.text) || !c.dinner, N(i) + ': no children');
});
const grim = X.list.filter((c) => c.dinner);
need(
  grim.length === 1 && ['daykeepers', 'afronauts'].every((id) => grim[0].never.includes(id)) && grim[0].notHome,
  'the grim one is for anybody',
);
need(!/child|baby|daughter|\bson\b/i.test(JSON.stringify(grim)), 'children in the grim one');

/* ---------- how often, and to whom ---------- */
let towns = 0,
  hid = 0;
const n = {};
for (let i = 1; i <= 170; i++) {
  const s = R.newGame(i * 3);
  for (const t of R.allTowns(s)) {
    towns++;
    const q = R.hidesOf(s, t),
      f = R.folkAt(s, t);
    need(!!q === !!f.hides, 'the town and its people do not agree about it');
    if (!q) continue;
    hid++;
    n[q.c.id] = (n[q.c.id] || 0) + 1;
    need(f.condition === 'default' && !t.odd, 'seed ' + i * 3 + ': two stories in one town');
    const all = Object.values(f.parts).concat(f.two ? f.two.id : []);
    need(!(q.c.never || []).some((id) => all.includes(id)), 'seed ' + i * 3 + ': told of a people it must not be told of');
    need(!(q.c.notHome && t === s.town), 'seed ' + i * 3 + ': the grim one at home');
  }
}
need(hid / towns > 0.03 && hid / towns < 0.075, 'towns that hide something: ' + ((100 * hid) / towns).toFixed(1) + '%');
need(Object.keys(n).length === X.list.length, 'only ' + Object.keys(n).length + ' of them are ever found');
for (const file of ['six-peoples-married', 'six-peoples-trade'].map((q) => 'save-v9-' + q + '.json')) {
  const s = R.deserialize(fs.readFileSync(__dirname + '/fixtures/' + file, 'utf8')).state;
  need(!R.allTowns(s).some((t) => t.secret || R.hidesOf(s, t)), file + ': an old town has something to hide');
}
need(!R.allTowns(R.newGame(5, { hidden: true }, { hid: X.list[0].id, folk: 'domes', towns: 5 })).some((t) => t.secret), 'the switch does nothing'); // prettier-ignore

/* ---------- finding out ---------- */
const enter = (s, area) => {
  R.setGodMode(s, true);
  R.jumpTo(s, area);
  R.setGodMode(s, false);
};
const use = (s, p, id, arg) => {
  const o = R.TALK_MORE.flatMap((x) => x.options(s, p, 3)).find((q) => q.id === id && (arg === undefined || q.arg === arg));
  if (!o) return null;
  for (const text of [o.label, o.note, o.go]) need(!/[{}]|undefined/.test(text), 'badly put: ' + text);
  for (const x of R.TALK_MORE) {
    const w = x.use(s, p, id, o.arg, 3);
    if (w) return need(!/[{}]|undefined/.test(w), 'badly said: ' + w), w;
  }
  return null;
};
const kinds = F.cultures.map((c) => c.id).concat(['curves*domes']);
let found = 0;
X.list.forEach((c, i) => {
  const gains = new Set();
  kinds.forEach((folk, k) => {
    const s = R.newGame(700 + k + i * 10, {}, { folk, hid: c.id, cond: 'none', odd: 0, towns: 2 }),
      t = R.allTowns(s).find((q, j) => j && (q.culture || {}).rare !== 'unfallen'),
      name = N(i) + ', ' + folk,
      barred = (c.never || []).some((id) => folk.includes(id));
    need(barred === !t.secret, name + (barred ? ': told of them after all' : ': nothing hidden'));
    if (barred || !t.secret) return;
    const id = t.id;
    enter(s, 'town:' + id);
    const at = R.hiddenAt(s, t),
      people = R.peopleOf(s, id).filter((p) => p.age !== 'child');
    need(at && at.every((q) => !R.passable(s, q.x, q.y)), name + ': nothing stands in the square');
    need(!tells(R.tellOf(s, t)), name + ': it is told on coming in');
    need(!R.TALK_MORE.flatMap((x) => x.options(s, people[0], 3)).some((o) => o.id === 'hidSay' || o.id === 'hidAsk'), name + ': one may guess at once'); // prettier-ignore
    // walk about for some days: every clue that comes is one of its own, and there are enough
    const free = [];
    for (let y = 14; y < 24; y++) for (let x = 12; x < 25; x++) if (R.passable(s, x, y)) free.push([x, y]);
    const seen = () => ((t.hid || {}).saw || []).length;
    for (let d = 0; d < 4 && seen() < X.need; d++) {
      const day = Math.floor(s.time / 1440) + 1;
      for (let h = 0; h < 10; h++) {
        s.time = day * 1440 + 120 + h * 60;
        const [x, y] = free[(h * 17 + d * 5) % free.length];
        s.player.x = x;
        s.player.y = y;
        R.emit(s, 'did', {});
      }
      need(seen() <= 2 * (d + 1), name + ': too much is noticed in one day');
    }
    need(seen() >= 2, name + ': nothing to notice in the street');
    for (const p of people) if (seen() < X.need) use(s, p, 'hidAsk');
    need(seen() >= X.need && new Set(t.hid.saw).size === seen(), name + ': cannot be worked out');
    need(
      R.worldNotes(s).some((q) => q.text.includes(c.clues[t.hid.saw[0]].text.slice(0, 20))),
      name + ': not in the journal',
    );
    // the one invitation there is: the first does no harm, the second takes a little and no more; and one may always decline
    const p = people[0];
    if (c.dinner) {
      const host = people.find((q) => q.keeper === 'elder'),
        hp = (s.player.hp = s.player.hpMax);
      need(use(s, host, 'hidDine') && s.player.hp === hp, name + ': harmed without a warning');
      s.time += 1440;
      need(use(s, host, 'hidDine') && s.player.hp > hp * 0.6 && !s.over, name + ': more than a fright');
      s.player.hp = 1;
      s.time += 1440;
      use(s, host, 'hidDine');
      need(s.player.hp >= 1 && !s.over, name + ': somebody is dead');
    }
    // guess: wrong first, and then not again that day
    const guesses = R.TALK_MORE.flatMap((x) => x.options(s, p, 3)).filter((o) => o.id === 'hidSay');
    need(guesses.length === 3 && guesses.filter((g) => g.arg === c.id).length === 1, name + ': not three guesses with one true');
    use(s, p, 'hidSay', guesses.find((g) => g.arg !== c.id).arg);
    need(t.hid.day === undefined && !use(s, p, 'hidSay', c.id), name + ': one may guess until it is right');
    s.time += 1440;
    need(use(s, p, 'hidSay', c.id) && t.hid.day !== undefined, name + ': right, and nothing comes of it');
    const w = c.ways[k % 2],
      again = R.deserialize(R.serialize(s)).state,
      u = R.townById(again, id),
      q = R.peopleOf(again, id).find((z) => z.id === p.id),
      xp = again.player.xp,
      items = again.player.items.length;
    need(R.hidesOf(again, u).know, name + ': forgotten in the save');
    need(use(again, q, 'hidDo', w.id), name + ': cannot be settled');
    gains.add([again.player.xp - xp, again.player.items.length - items].join());
    need(!R.folkAt(again, u).after, name + ': seen before it can be');
    again.time += 1440;
    need(R.folkAt(again, u).after === w.id && !/[{}]|undefined/.test(R.tellOf(again, u)), name + ': nothing to see of it');
    need(
      !R.TALK_MORE.flatMap((x) => x.options(again, q, 3)).some((o) => /^hid/.test(o.id)),
      name + ': more on offer when it is done',
    );
    need(
      R.worldNotes(again).some((z) => /What they hid/.test(z.label)),
      name + ': not in the journal afterwards',
    );
    found++;
  });
  need(gains.size === 1, N(i) + ': the ways are not worth the same: ' + [...gains].join(' / '));
});
// a town that hides nothing shows nothing, however long one walks about in it and whoever one asks
for (let i = 1; i < 14; i++) {
  const s = R.newGame(i * 11, {}, { hid: 'none' });
  for (const t of R.allTowns(s).slice(0, 2)) {
    enter(s, 'town:' + (t.id || 'town'));
    const from = s.log.length;
    for (let h = 0; h < 40; h++) (s.time += 90), R.emit(s, 'did', {});
    need(!t.hid && !tells(s.log.slice(from).map((l) => l.msg).join(' ')), 'seed ' + i * 11 + ': a clue to nothing in ' + t.name); // prettier-ignore
    for (const p of R.peopleOf(s, t.id || 'town').slice(0, 6))
      need(!R.TALK_MORE.flatMap((x) => x.options(s, p, 3)).some((o) => /^hid/.test(o.id)), 'seed ' + i * 11 + ': something to ask about nothing'); // prettier-ignore
  }
}
if (bad.length) {
  console.log('problems with what they hide:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('hidden ok: ' + hid + ' of ' + towns + ' towns; ' + found + ' found out and settled');
