// What commission 16 promises of how people live: who comes on a market day, who sits in the inn, whose dog that is.
const { R } = require('./lib.js');
const errs = [];
const need = (ok, what) => ok || errs.includes(what) || errs.push(what);
/* How they live (commission 16, switch `customs`): strangers on a market day and in the inn, and the animals of the towns. */
{
  const TS = 35 / 9,
    HS = 1.3;
  let markets = 0,
    evenings = 0,
    beasts = 0;
  for (const seed of [11, 40, 13]) {
    const s = R.newGame(seed);
    R.setGodMode(s, true);
    for (const t of R.allTowns(s).slice(0, 2)) {
      const id = t.id || 'town',
        who = 'customs: seed ' + seed + ', ' + id;
      R.jumpTo(s, 'town:' + id);
      const T = R.mapOf(s, id).terrain,
        B = R.buildingsOf(s, id),
        doors = new Set(B.map((b) => b.door.ox + ',' + b.door.oy)),
        inn = B.find((b) => b.kind === 'inn');
      let had = 0;
      for (let d = 0; d < 20; d++)
        for (const h of [7, 10, 13, 15, 19, 22]) {
          s.time = d * 1440 + (h - 6) * 60;
          s.weather.storm = false;
          const c = R.crowdIn(s, id),
            stand = [],
            clear = (q, r, what) => {
              // the tiles it touches are street, and none is a doorstep
              for (const a of [-r, r])
                for (const b of [-r, r]) {
                  const x = Math.floor(q.x + 0.5 + q.px + a / TS),
                    y = Math.floor(q.y + 0.5 + q.pz + b / TS);
                  need(T[y * R.W + x] === R.FLOOR, who + ': ' + what + ' stands in a wall');
                }
            };
          if (c) {
            // (a feast or a burial is a crowd too, on its own day: tests/feasts.test.js. All that follows holds for them as well)
            if (h === 13 && R.isMarket(s, id)) had++;
            markets++;
            need(c.kind !== 'market' || (h >= 9 && h < 16 && R.isMarket(s, id)), who + ': a market at ' + h);
            for (const q of c.folk) {
              clear(q, 0.3, 'a stranger');
              const X = (q.x + 0.5 + q.px) * TS,
                Y = (q.y + 0.5 + q.pz) * TS;
              need(!doors.has(Math.floor(X / TS) + ',' + Math.floor(Y / TS)), who + ': a stranger before a door');
              for (const [a, b] of stand) need(Math.hypot(a - X, b - Y) > 0.6, who + ': two strangers in one place');
              stand.push([X, Y]);
            }
            for (const q of c.stalls) clear(q, 1.3, 'a stall');
            for (const { w } of R.peopleIn(s, id))
              if (!w.walking)
                for (const [a, b] of stand)
                  need(Math.hypot(a - (w.x + 0.5 + w.px) * TS, b - (w.y + 0.5 + w.pz) * TS) > 0.6, who + ': a stranger where ' + w.doing); // prettier-ignore
          }
          for (const q of R.animalsIn(s, id)) {
            beasts++;
            need(T[q.y * R.W + q.x] === R.FLOOR, who + ': a ' + q.kind + ' in a wall');
            need(!(q.kind === 'hen' && (h < 6 || h >= 20.5)), who + ': hens out at night');
          }
        }
      need(had === 5, who + ': ' + had + ' market days in twenty');
      if (inn && seed !== 13) {
        R.jumpTo(s, 'house:' + inn.id);
        const L = R.houseLayout(s, id, inn);
        for (let d = 0; d < 6; d++)
          for (const h of [12, 18, 20, 22]) {
            s.time = d * 1440 + (h - 6) * 60;
            const c = R.crowdIn(s, inn.id);
            need(h !== 12 || !c, who + ': guests in the inn at noon');
            if (!c) continue;
            evenings++;
            const sat = new Set(R.peopleIn(s, inn.id).map(({ w }) => [w.x + w.px, w.y + w.pz].map((v) => v.toFixed(1)).join()));
            const at = [];
            for (const q of c.folk) {
              need(q.act === 'sit' || L.terrain[q.y * R.W + q.x] === R.FLOOR, who + ': a guest in a wall'); // (a bench may stand against one)
              need(L.rooms[L.cells[q.y * R.W + q.x]].purpose === 'taproom', who + ': a guest where no guest should be');
              need(q.act !== 'sit' || !sat.has([q.x + q.px, q.y + q.pz].map((v) => v.toFixed(1)).join()), who + ': a guest on a taken seat'); // prettier-ignore
              for (const [a, b] of at)
                need(Math.hypot(a - q.x - q.px, b - q.y - q.pz) * HS > 0.4, who + ': two guests in one place');
              at.push([q.x + q.px, q.y + q.pz]);
            }
          }
      }
      s.off = Object.assign({}, s.off, { customs: true });
      need(!R.crowdIn(s, id) && !R.animalsIn(s, id).length, who + ': somebody is there though it is off');
      delete s.off.customs;
    }
  }
  need(markets > 20 && evenings > 12 && beasts > 100, 'customs: too little life: ' + [markets, evenings, beasts]);
}
// Rooms (rules/cosy.js): every corner of every house can still be reached from its door, seats and all; what is there was asked for by a
// room that had the floor for it; and with the switch off a house is as it was.
{
  let houses = 0,
    seats = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = R.newGame(seed),
      off = R.newGame(seed, { customs: true });
    for (const S of [s, off]) R.setGodMode(S, true), R.jumpTo(S, 'town:town');
    for (const b of R.buildingsOf(s, 'town')) {
      const L = R.houseLayout(s, 'town', b),
        plain = R.houseLayout(off, 'town', b),
        W = R.W,
        more = L.things.filter((t) => String(t.id)[0] === 'c'),
        name = seed + ' ' + b.id + ': ';
      houses++;
      need(!plain.things.some((t) => String(t.id)[0] === 'c'), name + 'furnished with the switch off');
      need(
        plain.things.every((t, i) => L.things[i].id === t.id && L.things[i].k === t.k),
        name + 'what was there before is gone',
      );
      const doors = new Set(L.open.map(([k]) => k)),
        // (a bench may lie over two tiles)
        shut = new Set(
          more
            .filter((t) => ['chair', 'stool', 'bench', 'table'].includes(t.k) && !near(t, more))
            .flatMap((t) =>
              (t.k === 'bench' ? [0.4, -0.4] : [0]).map(
                (a) => Math.floor(t.y + 0.5 + t.pz - Math.sin(t.ry) * a) * W + Math.floor(t.x + 0.5 + t.px + Math.cos(t.ry) * a),
              ),
            ),
        ),
        go = (k) => L.terrain[k] === R.FLOOR && !shut.has(k),
        q = [L.entry.y * W + L.entry.x],
        seen = new Set(q);
      while (q.length) {
        const k = q.pop();
        for (const n of [k - 1, k + 1, k - W, k + W]) if (go(n) && !seen.has(n)) seen.add(n), q.push(n);
      }
      for (let k = 0; k < W * W; k++) need(!go(k) || seen.has(k), name + 'a corner behind the chairs cannot be reached');
      for (const t of more) {
        need(!R.thingKind(t.k).fixed || t.k === 'rug' || !doors.has(t.y * W + t.x), name + t.k + ' in a doorway');
        if (/chair|stool/.test(t.k)) seats++;
      }
    }
  }
  need(seats > houses, seats + ' seats in ' + houses + ' houses');
  // (a chair at a table of the same group shares the table's tile, which is closed already)
  function near(t, more) {
    return t.k !== 'table' && more.some((o) => o.k === 'table' && o.x === t.x && o.y === t.y);
  }
}
// whoever sits at a fire in the wilds tells of the next feast, and it is in the notebook from then on
{
  let told = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const s = R.newGame(seed),
      m = R.mapOf(s, s.area),
      { x, y } = s.player,
      [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => R.passable(s, x + a, y + b) && !m.sites[(y + b) * R.W + x + a]) || []; // prettier-ignore
    if (dx === undefined) continue;
    m.sites[(y + dy) * R.W + x + dx] = { kind: 'wayfarer', way: 'pilgrim', name: 'Old Ysolt' };
    R.move(s, dx, dy);
    const info = R.serviceInfo(s),
      notes = R.worldNotes(s).filter((n) => n.label === 'Feasts to come');
    need(info, seed + ': nobody at the fire');
    const said = info && info.text.join(' ');
    need(!/undefined|\{/.test(said), seed + ': ' + said);
    if (notes.length) told++, need(info.text.length > 1, seed + ': in the notebook, and never said');
  }
  need(told >= 4, 'only ' + told + ' of 12 wayfarers knew of a feast');
}
if (errs.length) {
  console.log('problems with how they live:\n  ' + errs.slice(0, 30).join('\n  '));
  process.exit(1);
}
console.log('customs ok: market days, evenings at the inn, the animals of the towns');
