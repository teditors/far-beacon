// Freezes saves of worlds made when there were six peoples and nothing had befallen any of them (v0.27, before commission 16's conditions), with what
// each town's people were. Run once, on v0.27's rules:  node tools/once/make-six-fixtures.js      (see make-folk-fixtures.js)
const fs = require('fs');
const { Rules: R } = require('../../tests/lib');
const dir = __dirname + '/../../tests/fixtures/',
  told = {};
const all = (s) =>
  R.allTowns(s).map((t) => {
    const f = R.folkAt(s, t);
    return [t.id || 'town', t.race, f.id, f.name, f.palette, t.odd || 0, f.how || '', f.two ? f.two.id + ' ' + f.two.palette : ''];
  });
const want = {
  married: (l) => l.some((t) => t[6] === 'marriage') && l.length > 3,
  ruins: (l) => l.some((t) => t[6] === 'ruins') && l.some((t) => t[2] === 'finders'),
  trade: (l) => l.some((t) => t[6] === 'trade') && l.some((t) => t[2] === 'domes'),
  odd: (l) => l.some((t) => t[5]),
};
let from = 300;
for (const k in want)
  for (let seed = from; seed < 4000; seed++) {
    const s = R.newGame(seed),
      l = all(s);
    if (!want[k](l)) continue;
    from = seed + 1;
    // in the town of the quest for a night
    s.player.x = s.town.x;
    s.player.y = s.town.y;
    R.enterTown(s);
    R.move(s, 0, -1);
    const name = 'save-v' + R.VERSION + '-six-peoples-' + k + '.json';
    fs.writeFileSync(dir + name, R.serialize(s));
    told[name] = l;
    break;
  }
fs.writeFileSync(dir + 'six-peoples.json', JSON.stringify(told, null, 1));
console.log(Object.keys(told).map((k) => k + ' ' + JSON.stringify(told[k])).join('\n').slice(0, 1500));
