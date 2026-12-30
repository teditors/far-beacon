// How they live (commission 16): every people has its dishes, its tune, two feasts and a way with its dead; the days come round; a feast has room for everybody in it, whatever the town;
// what one may do there is worth the same everywhere; and nobody dies of it.
const { Rules: R } = require('./lib');
const X = R.C.customs,
  F = R.C.folk,
  bad = [];
const need = (ok, text) => ok || bad.length > 30 || bad.push(text);
const ill = (t) => typeof t !== 'string' || /[{}]|undefined|NaN/.test(t);
const TS = 35 / 9;

/* ---------- the content ---------- */
const names = new Set();
for (const c of F.cultures) {
  const q = X.of[c.id];
  need(q && q.food.length === 3 && q.feasts.length === 2 && q.played && q.dance && q.song && q.dead.line && q.dead.stand && q.dead.seen, c.id + ': something is missing'); // prettier-ignore
  need(R.C.music.places['folk:' + c.id], c.id + ': no tune');
  for (const f of q.food.concat(q.feasts)) need(!names.has(f.name) && names.add(f.name), 'twice: ' + f.name);
  for (const f of q.feasts) need(/\{when\}/i.test(f.road) && /\{town\}/.test(f.road) && f.dawn && f.eve && f.contest.win && f.contest.lose && f.walk.text, c.id + ', ' + f.id); // prettier-ignore
}
const voices = F.cultures.map((c) => R.C.music.places['folk:' + c.id].voice);
need(new Set(voices).size === voices.length, 'two peoples play the same instrument');
need(new Set(F.cultures.map((c) => X.of[c.id].dance)).size === F.cultures.length, 'two peoples dance alike');

/* ---------- a feast has room for everybody ---------- */
const HOURS = [9.5, 11, 13, 15, 16.6, 18.5, 20.6, 22.5];
const at = (s, day, h) => (s.time = day * 1440 - 360 + Math.round(h * 60));
let feasts = 0,
  most = 0,
  least = 99,
  burials = 0,
  towns = 0;
for (let i = 1; i <= 36; i++) {
  const s = R.newGame(
    i * 7,
    {},
    i % 4 ? {} : { folk: ['curves*domes', 'finders*afronauts', 'daykeepers*burghers'][(i / 4) % 3] },
  );
  s.weather.storm = false;
  for (const t of R.allTowns(s).slice(0, 3)) {
    const id = t.id || 'town',
      where = 'seed ' + i * 7 + ', ' + id;
    if (!s.areas[id]) continue;
    towns++;
    const days = [];
    for (let d = 1; d <= 80; d++) if (R.feastDay(s, t, d)) days.push(d);
    if (!days.length) {
      need((t.cond || '') === 'last' || t.cond, where + ': no feasts at all');
      continue;
    }
    need(days.length === 4 && days.every((d, k) => !k || d - days[k - 1] === X.every), where + ': feasts on ' + days);
    need(R.feastDay(s, t, days[0]).id !== R.feastDay(s, t, days[1]).id && R.feastDay(s, t, days[0]) === R.feastDay(s, t, days[2]), where + ': not turn about'); // prettier-ignore
    const m = R.mapOf(s, id),
      doors = R.buildingsOf(s, id).map((b) => [b.door.ox + 0.5, b.door.oy + 0.5]);
    for (const d of days.slice(0, 2))
      for (const h of HOURS) {
        at(s, d, h);
        const c = R.crowdIn(s, id);
        need(c && c.kind === 'feast', where + ': nobody has come at ' + h);
        if (!c || c.kind !== 'feast') continue;
        feasts++;
        most = Math.max(most, c.folk.length);
        if (h > 10 && h < 22) least = Math.min(least, c.folk.length);
        const spots = c.folk.map((q) => [(q.x + 0.5 + q.px) * TS, (q.y + 0.5 + q.pz) * TS, q.act]);
        const things = c.stalls.map((q) => [(q.x + 0.5 + q.px) * TS, (q.y + 0.5 + q.pz) * TS]);
        spots.forEach(([x, z, act], k) => {
          const tx = Math.floor(x / TS),
            ty = Math.floor(z / TS);
          need(R.passable(Object.assign({}, s, { area: id }), tx, ty) || !m.terrain || m.terrain[ty * R.W + tx] !== R.WALL, where + ' ' + h + ': in a wall'); // prettier-ignore
          if (doors.some(([a, b]) => Math.hypot(a * TS - x, b * TS - z) < 0.7)) need(false, where + ' ' + h + ': before a door');
          for (let j = k + 1; j < spots.length; j++) if (Math.hypot(spots[j][0] - x, spots[j][1] - z) < 0.45) need(false, where + ' ' + h + ': two in one place, ' + act + ' and ' + spots[j][2]); // prettier-ignore
        });
        // the procession has its way clear: nothing stands on it, and no house
        if (h === 16.6) {
          for (const [x, z] of things) need(Math.abs(Math.hypot(x - 18.5 * TS, z - 18.5 * TS) - 6.6) > 1.6, where + ': something stands in the way of the procession'); // prettier-ignore
          for (let a = 0; a < 40; a++) {
            const x = Math.floor(18.5 + (Math.sin(a / 6.3) * 6.6) / TS),
              y = Math.floor(18.5 + (Math.cos(a / 6.3) * 6.6) / TS);
            need(m.terrain[y * R.W + x] !== R.WALL, where + ': the procession goes through a house');
          }
          need(spots.filter((q) => q[2] === 'bear').length === 4 && spots.filter((q) => q[2] === 'walk').length >= 4, where + ': nobody to carry it'); // prettier-ignore
        }
        // and those who live there stand clear of all of it
        for (const p of R.peopleOf(s, id)) {
          const w = R.nowAt(s, p);
          if (w.area !== id || w.walking) continue;
          const x = (w.x + 0.5 + w.px) * TS,
            z = (w.y + 0.5 + w.pz) * TS;
          if (spots.some((q) => q[2] !== 'walk' && Math.hypot(q[0] - x, q[1] - z) < 0.35)) need(false, where + ' ' + h + ': ' + p.name + ' stands in somebody'); // prettier-ignore
        }
      }
    for (let d = 1; d <= 30; d++) {
      at(s, d, 17);
      const g = R.burialNow(s, id);
      if (!g) continue;
      burials++;
      const c = R.crowdIn(s, id);
      need(
        c.kind === 'burial' && c.folk.length === 7 && c.folk.every((q) => q.act === 'mourn'),
        where + ': a burial with nobody at it',
      );
      need(m.sites[g.gy * R.W + g.gx].kind === 'grave', where + ': no grave');
    }
  }
}
need(most <= 50 && least >= 7, 'between ' + least + ' and ' + most + ' come to a feast');
need(burials > 10, 'only ' + burials + ' burials');

/* ---------- what one may do ---------- */
const use = (s, id) => {
  const I = R.customInfo(s),
    o = I && I.options.find((q) => q.id === id);
  if (!o) return null;
  for (const t of [I.title, ...I.text, I.note || '', o.label, o.go, o.note]) need(!ill(t), 'badly put: ' + t);
  const from = s.log.length;
  need(R.customUse(s, id), 'cannot: ' + id);
  for (const l of s.log.slice(from)) need(!ill(l.msg), 'badly said: ' + l.msg);
  return s.log.slice(from).map((l) => l.msg).join(' '); // prettier-ignore
};
const gains = new Set();
for (const c of F.cultures.map((q) => q.id).concat(['burghers*daykeepers']))
  for (const turn of [0, 1]) {
    const s = R.newGame(41, {}, { folk: c, cond: 'none', hid: 'none', odd: 0 }),
      t = s.town;
    R.setGodMode(s, true);
    R.jumpTo(s, 'town:town');
    R.setGodMode(s, false);
    s.weather.storm = false;
    s.weather.changeAt = 1e9;
    let d = 1;
    for (let n = 0; d < 90; d++) if (R.feastDay(s, t, d) && n++ === turn) break;
    at(s, d, 10.2);
    const p = s.player;
    [p.x, p.y] = [18, 21];
    p.hp = Math.ceil(p.hpMax / 2);
    R.emit(s, 'did', {});
    const feast = R.feastDay(s, t, d);
    need(
      s.log.some((l) => l.msg.includes(feast.dawn.slice(0, 24))),
      c + ': nobody says that it is a feast',
    );
    need(
      R.actions(s).some((a) => a.section === 'custom'),
      c + ': nothing to press',
    );
    const { coin, xp } = p,
      said = use(s, 'contest'),
      won = said && said.includes(feast.contest.win.slice(0, 20));
    need(said && (won || said.includes(feast.contest.lose.slice(0, 20))), c + ': no contest');
    gains.add((won ? 'won ' : 'lost ') + (p.coin - coin) + ' ' + (p.xp - xp));
    need(!R.customInfo(s).options.some((o) => o.id === 'contest'), c + ': a contest twice');
    at(s, d, 12.5);
    const hp = p.hp;
    need(use(s, 'table') && p.hp > hp && p.warmth === 100 && p.water >= 90, c + ': no better for the long table');
    need(use(s, 'song'), c + ': no music');
    at(s, d, 16.3);
    need(use(s, 'walk'), c + ': no procession');
    const again = R.deserialize(R.serialize(s)).state;
    need(!R.customInfo(again).options.length, c + ': forgotten in the save');
    at(s, d, 20.5);
    R.emit(s, 'did', {});
    need(
      s.log.some((l) => l.msg.includes(feast.eve.slice(0, 24))),
      c + ': no lamps',
    );
    need(!s.over && p.hp > 0, c + ': died of a feast');
    // heard of beforehand
    at(s, d - 3, 12);
    need(R.nextFeast(s, t).days === 3 && R.nextFeast(s, t).c === feast, c + ': not three days off');
  }
need([...gains].filter((g) => /^won/.test(g)).length <= 1 && [...gains].filter((g) => /^lost/.test(g)).length <= 1, 'feasts are not worth the same: ' + [...gains].join(' / ')); // prettier-ignore

/* ---------- asked to supper ---------- */
let suppers = 0;
for (const c of F.cultures.map((q) => q.id)) {
  const s = R.newGame(43, {}, { folk: c, cond: 'none', hid: 'none', odd: 0 });
  s.weather.storm = false;
  s.weather.changeAt = 1e9;
  for (const p of R.peopleOf(s, 'town').filter((q) => q.age === 'grown' && !q.keeper)) {
    let w = null;
    for (let h = 17; h < 21 && !(w && w.doing === 'meal'); h += 0.2) at(s, 2, h), (w = R.nowAt(s, p));
    if (!w || w.doing !== 'meal' || w.area === 'town') continue;
    const b = R.buildingsOf(s, 'town').find((q) => q.id === w.area);
    s.areas[w.area] = s.areas[w.area] || { kind: 'house', indoor: true, town: 'town', b, name: 'a house' };
    s.area = w.area;
    const o = R.TALK_MORE.map((x) => ({ x, o: x.options(s, p, 3).find((q) => q.id === 'supper') })).find((q) => q.o);
    s.player.hp = 5;
    need(o && !ill(o.o.note), c + ': not asked to supper by ' + p.name);
    if (!o) break;
    need(!o.x.options(s, p, 1).length, c + ': asked by somebody who does not know you');
    need(!ill(o.x.use(s, p, 'supper')) && s.player.hp > 5, c + ': supper does no good');
    need(!o.x.options(s, p, 3).length, c + ': two suppers in a day');
    suppers++;
    break;
  }
}
need(suppers >= 5, 'only ' + suppers + ' peoples ask one to supper');
{
  const s = R.newGame(7, { customs: true }, {});
  for (let d = 1; d < 45; d++) at(s, d, 13), need(!R.feastDay(s, s.town, d) && !R.burialNow(s, 'town') && !R.crowdIn(s, 'town'), 'the switch does nothing'); // prettier-ignore
}
if (bad.length) {
  console.log('problems with how they live:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('feasts ok: ' + feasts + ' hours of feasts in ' + towns + ' towns, ' + least + ' to ' + most + ' people; ' + burials + ' burials; ' + suppers + ' suppers'); // prettier-ignore
