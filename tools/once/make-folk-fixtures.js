// Freezes saves of worlds made when there were three peoples (v0.26, before commission 15), with what each town's people were, so
// that the state test can check that a world keeps its peoples. Run once, on v0.26's rules:  node tools/once/make-folk-fixtures.js
const fs = require('fs');
const { Rules: R } = require('../../tests/lib');
const dir = __dirname + '/../../tests/fixtures/',
  told = {};
const all = (s) => R.allTowns(s).map((t) => [t.id || 'town', t.race, R.folkAt(s, t).id, R.folkAt(s, t).name, R.folkAt(s, t).palette, t.odd || 0]);
// a world with a mixed town, one with an impossible town, and an ordinary one
const want = { mixed: (l) => l.some((t) => t[2].includes('*')), odd: (l) => l.some((t) => t[5]), plain: (l) => l.length > 3 };
for (const k in want)
  for (let seed = 40; seed < 2000; seed++) {
    const s = R.newGame(seed),
      l = all(s);
    if (!want[k](l)) continue;
    R.survey(s);
    R.move(s, 1, 0);
    fs.writeFileSync(dir + 'save-v' + R.VERSION + '-three-peoples-' + k + '.json', R.serialize(s));
    told['save-v' + R.VERSION + '-three-peoples-' + k + '.json'] = l;
    break;
  }
fs.writeFileSync(dir + 'three-peoples.json', JSON.stringify(told, null, 1));
console.log(Object.keys(told).map((k) => k + ' ' + JSON.stringify(told[k])).join('\n'));
