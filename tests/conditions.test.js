// What befalls a town's people (commission 16): how often, that it works on every people and says what it means to, that both ways out can be walked and are seen
// afterwards, that nobody walks through what stands in the square, and that a world made before has none of it.
const fs = require('fs');
const { Rules: R } = require('./lib');
const X = R.C.conditions,
  F = R.C.folk,
  bad = [];
const need = (ok, text) => ok || bad.length > 30 || bad.push(text);

/* ---------- worlds made before ---------- */
for (const set of ['three-peoples', 'six-peoples']) {
  const told = JSON.parse(fs.readFileSync(__dirname + '/fixtures/' + set + '.json', 'utf8'));
  for (const file in told) {
    const s = R.deserialize(fs.readFileSync(__dirname + '/fixtures/' + file, 'utf8')).state,
      now = R.allTowns(s).map((t) => {
        const f = R.folkAt(s, t);
        need(f.condition === 'default' && !t.cond && !R.placeOf(s, t), file + ': something has befallen ' + t.name);
        return [t.id || 'town', t.race, f.id, f.name, f.palette, t.odd || 0].concat(
          set === 'six-peoples' ? [f.how || '', f.two ? f.two.id + ' ' + f.two.palette : ''] : [],
        );
      });
    need(JSON.stringify(now) === JSON.stringify(told[file]), file + ': the towns have other people now');
  }
}

/* ---------- how often ---------- */
const n = {};
let all = 0;
for (let i = 1; i <= 110; i++) {
  const s = R.newGame(i * 7);
  for (const t of R.allTowns(s)) {
    const f = R.folkAt(s, t);
    all++;
    n[f.condition] = (n[f.condition] || 0) + 1;
    need(f.condition === 'default' || !(t.odd || t.how), 'seed ' + i * 7 + ': ' + t.name + ' has two stories');
    need(!(t === s.town && t.cond === 'last'), 'seed ' + i * 7 + ': a story that begins among the last three families');
  }
  if (i < 25) {
    const off = R.newGame(i * 7, {}, { cond: 'none' });
    need(!R.allTowns(off).some((t) => t.cond), 'seed ' + i * 7 + ': something has befallen a town where nothing was to');
    need(R.allTowns(off).map((t) => t.race + t.x + t.y).join() === R.allTowns(s).map((t) => t.race + t.x + t.y).join(), 'seed ' + i * 7 + ': conditions moved a town'); // prettier-ignore
  }
}
need(
  n.default / all > 0.74 && n.default / all < 0.88,
  'nothing has befallen ' + ((100 * n.default) / all).toFixed(0) + '% of towns',
);
for (const c of X.list) need(n[c.id] > all * 0.012, c.id + ' is found in only ' + (n[c.id] || 0) + ' of ' + all + ' towns');

/* ---------- palettes ---------- */
// every one is whole, whichever its kind; a people has one plant wherever it lives, and a town the light of its own hour
for (const p of F.palettes)
  for (const id of p.kinds ? p.kinds.map((k) => p.id + '~' + k.id) : [p.id]) {
    const q = R.paletteOf(id);
    need(q.id === p.id && q.cloth.length >= 4 && q.light && (q.wall || q.across || q.deep || q.apart), id + ': half a palette');
    need(!p.since || (q.seen && p.says.length >= 2), id + ': nobody has a word for it');
  }
{
  const rolled = new Set();
  let hours = 0;
  for (let i = 1; i <= 70; i++) {
    const s = R.newGame(i * 5),
      of = {},
      light = new Set();
    for (const t of R.allTowns(s)) {
      const f = R.folkAt(s, t),
        base = f.palette.split('~')[0];
      rolled.add(f.palette);
      need(base !== 'dye' || f.mixed || !of[f.id] || of[f.id] === f.palette, 'seed ' + i * 5 + ': one people with two plants');
      of[f.id] = f.palette;
      if (base === 'hour') light.add(f.palette);
      need(!R.paletteOf(f.palette).seen || R.tellOf(s, t).includes(R.paletteOf(f.palette).seen), 'seed ' + i * 5 + ': nothing said of the colours of ' + t.name); // prettier-ignore
    }
    if (light.size > 1) hours++;
  }
  const kinds = F.palettes.reduce((a, p) => a + (p.kinds ? p.kinds.length : 1), 0);
  need(rolled.size > kinds * 0.85, 'only ' + rolled.size + ' of ' + kinds + ' palettes are ever rolled');
  need(hours, 'no two towns of a world founded at different hours');
}

/* ---------- on every people, by both ways ---------- */
const enter = (s, t) => {
  R.setGodMode(s, true);
  R.jumpTo(s, 'town:' + (t.id || 'town'));
  R.setGodMode(s, false);
};
const elder = (s, t) => R.peopleOf(s, t.id || 'town').find((p) => p.keeper === 'elder');
// talk to the elder of a town: what is on offer, and to take it up; the time of day and where one stands are not asked about
const ask = (s, t, id, arg) => {
  const p = elder(s, t),
    opt = R.TALK_MORE.flatMap((x) => x.options(s, p, 3)).filter((o) => /^deed/.test(o.id));
  if (!id) return opt;
  const o = opt.find((q) => q.id === id && (arg === undefined || q.arg === arg));
  if (!o) return null;
  for (const text of [o.label, o.note || '', o.go]) need(!/[{}]|undefined/.test(text), 'badly put: ' + text);
  for (const x of R.TALK_MORE) {
    const w = x.use(s, p, o.id, o.arg, 3);
    if (w) return need(!/[{}]|undefined/.test(w), 'badly said: ' + w), w;
  }
  return null;
};
const kinds = F.cultures.map((c) => c.id).concat(['burghers*afronauts', 'curves*daykeepers', 'finders*domes']);
let walked = 0;
for (const c of X.list) {
  for (const id of F.cultures.map((q) => q.id)) need(c.by[id], c.id + ': the ' + id + ' have nothing of their own to say');
  need(c.deed.ways.length === 2, c.id + ' wants two ways out');
  const gains = [];
  kinds.forEach((folk, k) => {
    const name = folk + ', ' + c.id,
      w = c.deed.ways[k % 2],
      s = R.newGame(400 + k, {}, { folk, cond: c.id, towns: 2 }),
      t = R.allTowns(s).find((q, i) => i && (q.culture || {}).rare !== 'unfallen'),
      f0 = R.folkAt(s, t);
    enter(s, t);
    need(f0.condition === c.id && !f0.after, name + ': not befallen');
    need(!/[{}]|undefined/.test(R.tellOf(s, t)) && R.tellOf(s, t).includes(f0.befell), name + ': badly told');
    for (let d = 0; d < 12; d++) {
      const p = { seed: 1234 + d * 7 };
      const l = f0.says(p, d);
      if (l) need(!/[{}]|undefined/.test(l), name + ': badly said: ' + l);
    }
    // what stands in the square: nobody is on it or walks over it, by day or night, for some days
    const at = R.placeOf(s, t),
      tid = t.id || 'town';
    need(at && at.length === 2, name + ': no room in the square');
    if (at) {
      for (const q of at) need(!R.passable(s, q.x, q.y), name + ': one can walk through what stands in the square');
      const on = new Set(at.map((q) => q.x + ',' + q.y));
      for (const p of R.peopleOf(s, tid))
        for (let h = 0; h < 24 * (k < 3 ? 20 : 3); h += 0.75) {
          const q = R.whereIs(s, p, h * 60);
          if (q.area === tid) need(!on.has(Math.round(q.x) + ',' + Math.round(q.y)), name + ': ' + p.name + ' is in the ' + c.id);
        }
      // and one can get to every door, and to all that is free
      const T = R.mapOf(s, tid).terrain,
        seen = new Set([18 * 36 + 18 + 1]),
        q = [18 * 36 + 18 + 1];
      while (q.length) {
        const j = q.pop();
        for (const e of [j - 1, j + 1, j - 36, j + 36]) if (T[e] !== undefined && T[e] !== R.WALL && !seen.has(e) && !on.has((e % 36) + ',' + Math.floor(e / 36))) seen.add(e), q.push(e); // prettier-ignore
      }
      for (const b of R.buildingsOf(s, tid)) need(seen.has(b.door.oy * 36 + b.door.ox), name + ': a door that cannot be reached');
    }
    // the deed
    let xp = s.player.xp;
    const good = (s.name || {})[tid] || 0,
      items = s.player.items.length;
    need(ask(s, t).length === 1, name + ': the elder should first be asked');
    ask(s, t, 'deedAsk');
    need(ask(s, t).filter((o) => o.id === 'deedDo').length === 2, name + ': two ways should be on offer');
    s.player.fuel = 0;
    s.player.mats = {};
    if (w.needs) {
      need(/It wants/.test(ask(s, t, 'deedDo', w.id)) && !t.deed.way, name + ': done with nothing to do it with');
      s.player.fuel = 9;
      s.player.mats = { salvage: 5, hide: 5, bone: 5, herbs: 5 };
    }
    const time = s.time;
    ask(s, t, 'deedDo', w.id);
    if (w.carry) {
      const to = R.townById(s, t.deed.to),
        gone = s.player.items.filter((i) => i.deed);
      need(to && gone.length === 1, name + ': nothing to carry, or nowhere to take it');
      need(
        R.worldNotes(s).some((q) => q.text.includes(to.name)),
        name + ': the journal does not say where to take it',
      );
      // lost on the way, and given another
      s.player.items = s.player.items.filter((i) => !i.deed);
      need(ask(s, t, 'deedLost'), name + ': lost, and no other to be had');
      const again = R.deserialize(R.serialize(s)).state; // and saved on the way
      const u = R.townById(again, t.id || 'town'),
        v = R.townById(again, u.deed.to);
      enter(again, v);
      xp = again.player.xp; // (a town seen for the first time is worth something too)
      need(ask(again, v, 'deedThere'), name + ': the other elder will not take it');
      need(!ask(again, v).some((o) => o.id === 'deedThere'), name + ': taken twice');
      if (w.carry.back) {
        enter(again, u);
        need(ask(again, u, 'deedBack'), name + ': they will not have it back');
      }
      done(again, u);
    } else {
      need(s.time - time === w.hours * 60, name + ': it took ' + (s.time - time) + ' minutes');
      done(s, t);
    }
    function done(s, t) {
      walked++;
      need(!ask(s, t).length, name + ': more on offer when it is done');
      need(!s.player.items.some((i) => i.deed), name + ': something is still carried');
      need(s.player.items.length === items + 1, name + ': no thanks');
      gains.push([s.player.xp - xp, ((s.name || {})[t.id || 'town'] || 0) - good].join());
      const many = R.peopleOf(s, t.id || 'town').length;
      need(!R.folkAt(s, t).after || !w.days, name + ': seen before it can be');
      s.time += w.days * 1440;
      const f = R.folkAt(s, t);
      need(f.after === w.id && f.befell !== f0.befell, name + ': nothing to see of it');
      need(!/[{}]|undefined/.test(R.tellOf(s, t)), name + ': badly told afterwards');
      const p2 = R.placeOf(s, t);
      need(JSON.stringify(p2) === JSON.stringify(at), name + ': what stands in the square has moved');
      if (w.homes) need(R.peopleOf(s, t.id || 'town').length > many, name + ': nobody has come to live there');
    }
    if (c.homes) {
      const l = R.peopleOf(R.deserialize(R.serialize(s)).state, tid);
      need(l.length >= 5 && l.length <= 26, name + ': ' + l.length + ' people');
      for (let d = 0; d < 8; d++) {
        s.time = d * 1440 + 360;
        need(!R.crowdIn(s, tid), name + ': a market among the last three families');
      }
    }
  });
  need(new Set(gains).size === 1, c.id + ': the ways are not worth the same: ' + [...new Set(gains)].join(' / '));
}
if (bad.length) {
  console.log('problems with what befell them:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('conditions ok: ' + all + ' towns, ' + JSON.stringify(n) + '; ' + walked + ' deeds done');
