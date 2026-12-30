// Freezes saves of v0.28 (before commission 17 gave the buildings storeys), with what lies where in every house of their first town.
// Run once, on v0.28's rules:  node tools/once/make-v28-fixtures.js      (tests/storeys.test.js asks for the same houses again)
const fs = require('fs');
const { Rules: R } = require('../../tests/lib');
const dir = __dirname + '/../../tests/fixtures/',
  told = {};
const digest = (s, town) =>
  R.buildingsOf(s, town).map((b) => {
    const L = R.houseLayout(s, town, b);
    return [
      b.id,
      b.kind,
      L.terrain.map((t) => (t === R.WALL ? 1 : 0)).join(''),
      L.things.map((t) => [t.id, t.k, t.x, t.y].join()).join(';'),
    ];
  });
const want = {
  hall: (s, R2) => R2.buildingsOf(s, 'town').find((b) => b.kind === 'elder'),
  house: (s, R2) => R2.buildingsOf(s, 'town').find((b) => b.kind === 'house'),
  inn: (s, R2) => R2.buildingsOf(s, 'town').find((b) => b.kind === 'inn'),
};
let seed = 2800;
for (const k in want)
  for (; seed < 4000; seed++) {
    const s = R.newGame(seed),
      P = R.places(s).find((p) => p.group === 'Towns');
    if (!R.interiorsOn(s, 'town') || !P) continue;
    P.go(s);
    const b = want[k](s, R);
    if (!b) continue;
    s.player.x = b.door.ox;
    s.player.y = b.door.oy;
    R.move(s, b.door.x - b.door.ox, b.door.y - b.door.oy);
    if (s.area !== b.id) continue;
    const name = 'save-v' + R.VERSION + '-v28-' + k + '.json';
    fs.writeFileSync(dir + name, R.serialize(s));
    told[name] = { town: digest(s, 'town'), folk: R.allTowns(s).map((t) => [t.id || 'town', t.race, R.folkAt(s, t).id]) };
    seed += 17;
    break;
  }
// (the lists are long and only ever compared: kept as a number each)
const sum = (t) => {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0;
  return h;
};
for (const k in told) told[k].town = told[k].town.map(([id, kind, a, b]) => [id, kind, sum(a), sum(b)]);
fs.writeFileSync(dir + 'v28-houses.json', JSON.stringify(told, null, 1));
console.log(Object.keys(told));
