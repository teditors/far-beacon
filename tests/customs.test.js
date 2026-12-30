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
            if (h === 13) had++;
            markets++;
            need(h >= 9 && h < 16 && R.isMarket(s, id), who + ': a market at ' + h);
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
if (errs.length) {
  console.log('problems with how they live:\n  ' + errs.slice(0, 30).join('\n  '));
  process.exit(1);
}
console.log('customs ok: market days, evenings at the inn, the animals of the towns');
