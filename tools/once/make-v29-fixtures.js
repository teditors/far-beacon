// Freezes saves of v0.29 (before commission 18 took out Super Feline Mode and gave towns real ground), with a digest of what each world is:
// its land, its towns and houses, who lives there and what they are called, the things in the rooms, the traveller's pack, home and company.
// Run once, on v0.29's rules:  node tools/once/make-v29-fixtures.js      (tests/plain.test.js asks the same of the loaded saves)
const fs = require('fs');
const { Rules: R } = require('../../tests/lib');
const digest = require('../../tests/digest');
const dir = __dirname + '/../../tests/fixtures/',
  told = {};
const W = R.W;
const well = (s) => {
  Object.assign(s.player, { fuel: 20, water: 6, warmth: 90, hp: s.player.hpMax });
  s.player.mats = { hide: 9, salvage: 9, herbs: 9 };
  s.player.goods = { timber: 3, cloth: 2, salt: 2, tools: 2 };
  s.combat = s.moment = s.over = null;
};
// a place to live with a garden and a shelf, a thing in the pack, some hours gone by, and then the town
function lived(s) {
  const p = s.player;
  well(s);
  for (let i = 0; i < W * R.H; i++) {
    p.x = (i * 7) % W;
    p.y = Math.floor((i * 7) / W) % R.H;
    if (R.canSettle(s) && !s.sites[p.y * W + p.x]) break;
  }
  R.survey(s);
  for (const id of ['hearth', 'roof', 'bed', 'garden']) well(s), R.homeUse(s, 'build', id);
  p.items.push({ id: 90001, base: 'th_cup', known: true, thing: { k: 'cup' }, got: [s.area, 1] });
  p.items.push({ id: 90002, base: 'th_shell', known: true, thing: { k: 'shell' }, got: [s.area, 2] });
  R.homeUse(s, 'shelve', 90001);
  well(s);
  for (let i = 0; i < 12; i++) R.survey(s), well(s);
  R.places(s)
    .find((q) => q.group === 'Towns')
    .go(s);
  p.x = 18;
  p.y = 21;
  well(s);
}
const out = (name, s) => {
  const file = 'save-v' + R.VERSION + '-v29-' + name + '.json',
    text = R.serialize(s);
  fs.writeFileSync(dir + file, text);
  told[file] = digest(R, R.deserialize(text).state);
};
{
  const s = R.newGame(2901); // asked for on the new world screen
  R.setTheme(s, 'feline');
  lived(s);
  out('feline', s);
}
{
  const s = R.newGame(128); // one of the one in fifty
  if (!R.themeRolled(s)) throw new Error('128 is not feline by itself');
  lived(s);
  out('feline-rolled', s);
}
{
  const s = R.newGame(199, { felineroll: true }); // the switch off, and the mode refused
  R.setTheme(s, null);
  R.survey(s);
  out('feline-refused', s);
}
{
  const s = R.newGame(2904, {}, { tour: 1 });
  R.survey(s);
  out('tour', s);
}
// a village, a town and a city, each from the middle of its square (for the ground of commission 18: these stay flat)
let seed = 2910;
for (const size of ['village', 'town', 'city'])
  for (; ; seed++) {
    const s = R.newGame(seed),
      t = R.allTowns(s).find((q) => q.size === size && !q.hamlet);
    if (!t) continue;
    R.setGodMode(s, true);
    R.jumpTo(s, 'town:' + (t.id || 'town'));
    R.setGodMode(s, false);
    delete s.cheated;
    if (s.area !== (t.id || 'town')) throw new Error('not there');
    out(size, s);
    seed++;
    break;
  }
fs.writeFileSync(dir + 'v29-worlds.json', JSON.stringify(told, null, 1));
for (const k in told) console.log(k, fs.statSync(dir + k).size, JSON.stringify(told[k]).length);
