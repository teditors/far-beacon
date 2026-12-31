// What the peoples leave on their land (commission 17, piece C17.5): where it may stand, that it stays there, and that it is told once.
const fs = require('fs');
const path = require('path');
const { Rules: R } = require('./lib');
const errs = [];
const need = (c, m) => {
  if (!c && errs.length < 20) errs.push(m);
};
const X = R.C.marks,
  drawn = fs
    .readdirSync(path.join(__dirname, '../src/view/folk/marks'))
    .map((f) => fs.readFileSync(path.join(__dirname, '../src/view/folk/marks', f), 'utf8'))
    .join('\n');
for (const of in X.peoples)
  for (const q of [...X.peoples[of].marks, X.peoples[of].ruin, X.peoples[of].wonder]) {
    need(new RegExp('function ' + q.id + '\\(B\\)').test(drawn), 'nobody draws ' + q.id);
    need(q.name && q.says && Array.isArray(q.solid), q.id + ' is not all there');
  }
let regions = 0,
  marks = 0,
  wonders = 0,
  told = 0,
  bare = 0;
for (let seed = 1; seed <= 30; seed++) {
  const s = R.newGame(seed),
    W = R.wondersOf(s),
    seen = {};
  need(Object.keys(W).length >= 1, 'world ' + seed + ' has no wonder at all');
  need(new Set(Object.values(W)).size === Object.values(W).length, 'world ' + seed + ' has the same wonder twice');
  need(!W.overworld, 'world ' + seed + ' has a wonder at its very beginning');
  for (let cy = 0; cy < s.world.rows; cy++)
    for (let cx = 0; cx < s.world.cols; cx++) {
      const id = R.ensureRegion(s, cx, cy).id,
        m = R.mapOf(s, id),
        all = R.marksOf(s, id),
        town = R.townInRegion(s, id);
      if (R.biomeOf && R.byId(R.C.biomes, s.areas[id].biome).sea) continue;
      regions++;
      if (Object.keys(all).length < 3) bare++;
      seen[id] = JSON.stringify(all);
      for (const k in all) {
        const q = all[k],
          at = 'world ' + seed + ', ' + id + ', ' + q.id;
        marks++;
        need(!m.sites[k], at + ' stands on something');
        need(m.terrain[k] < 4 && m.terrain[k] !== 2, at + ' stands in the water or in a rock');
        need(!m.road || !m.road[k], at + ' stands in the middle of the road');
        for (const i in m.sites)
          if (m.sites[i].kind === 'town') need(Math.max(Math.abs((i % 36) - (k % 36)), Math.abs(Math.floor(i / 36) - Math.floor(k / 36))) >= 5, at + ' stands in a town');
        if (q.kind === 'wonder') wonders++, need(W[id] === q.of, at + ' is not where it was said to be');
        else if (town) {
          const f = R.folkAt(s, town, true);
          need([f.parts.bones, f.parts.skin].includes(q.of), at + ' was left by people who do not live there');
        }
      }
    }
  // the same after a save, and none of it is in the save
  const text = JSON.stringify(s);
  need(!/milestone|firestep|loosedoor|bellglass/.test(text), 'the marks are in the save');
  const b = JSON.parse(text);
  for (const id in seen) need(JSON.stringify(R.marksOf(b, id)) === seen[id], 'world ' + seed + ': the marks of ' + id + ' moved over a save');
  // come to one: it is told once
  const id = Object.keys(W)[0],
    k = Object.keys(R.marksOf(s, id)).find((i) => R.marksOf(s, id)[i].kind === 'wonder');
  if (k !== undefined) {
    R.travelTo(s, id, k % 36, Math.floor(k / 36));
    s.creatures.length = 0;
    const says = R.marksOf(s, id)[k].says;
    for (let i = 0; i < 6; i++) R.emit(s, 'did', { id: 'move' });
    const n = s.log.filter((l) => l.msg === says).length;
    need(n === 1, 'world ' + seed + ': the wonder was told ' + n + ' times');
    told++;
  }
  // an old world has none; nor one with the switch off
  delete b.world.marks;
  need(!Object.keys(R.marksOf(b, id)).length, 'an old world has got marks');
}
// what each people has under its towns: all of it can be walked, the way out is by the way in, and nobody is there who means harm
const below = {};
for (let seed = 1; seed <= 40; seed++) {
  const s = R.newGame(seed);
  s.godMode = true;
  for (const d of s.deeps.filter((q) => q.quiet)) {
    const t = R.townById(s, d.area),
      th = R.C.folkDeeps.themes.find((q) => q.id === d.theme);
    need(d.depth === 1 && t, 'world ' + seed + ': ' + d.name + ' is not one level under a town');
    need(R.folkAt(s, t, true).parts.bones === th.of, 'world ' + seed + ': ' + d.name + ' is under the wrong people');
    if ((below[d.theme] = (below[d.theme] || 0) + 1) > 4) continue;
    need(R.jumpTo(s, 'deep:' + d.id + ':1'), 'world ' + seed + ': no way down into ' + d.name);
    const m = R.mapOf(s, s.area),
      from = s.player.y * 36 + s.player.x,
      been = new Set([from]);
    for (const i of been) for (const j of [i + 1, i - 1, i + 36, i - 36]) if (m.terrain[j] !== R.WALL && !been.has(j)) been.add(j);
    need(been.size > 100 && been.size === m.terrain.filter((v) => v !== R.WALL).length, d.name + ': part of it cannot be come to');
    need([...been].some((i) => m.sites[i] && m.sites[i].kind === 'exit' && Math.abs((i % 36) - s.player.x) + Math.abs(Math.floor(i / 36) - s.player.y) <= 1), d.name + ': the way out is not by the way in'); // prettier-ignore
    need(!m.creatures.length && !Object.keys(m.depots).length, d.name + ': something lives there');
  }
}
for (const th of R.C.folkDeeps.themes) need(below[th.id], 'no world of forty has a ' + th.name);
need(marks / regions > 5, 'hardly any marks: ' + (marks / regions).toFixed(1) + ' to a region');
need(told > 25, 'few wonders could be come to: ' + told);
if (errs.length) {
  console.log(errs.join('\n'));
  process.exit(1);
}
console.log('marks ok: ' + marks + ' marks in ' + regions + ' regions (' + bare + ' with fewer than three), ' + wonders + ' wonders in 30 worlds; under the towns of forty: ' + JSON.stringify(below));
