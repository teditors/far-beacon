/* Super Feline Mode is gone (commission 18), and no world with it. Saves of v0.29 that wore it (asked for, rolled from the seed, and refused), and
   plain ones beside them, load as the worlds they were: the same land, towns, houses, people, things, home and pack, under their plain names.
   What they were is in fixtures/v29-worlds.json, written by v0.29 itself (tools/once/make-v29-fixtures.js). Usage: node tests/plain.test.js */
const fs = require('fs'),
  path = require('path');
const { Rules: R } = require('./lib');
const digest = require('./digest');
const errs = [],
  need = (c, m) => c || errs.push(m);
const dir = path.join(__dirname, 'fixtures'),
  told = JSON.parse(fs.readFileSync(path.join(dir, 'v29-worlds.json'), 'utf8'));
let towns = 0;
for (const f in told) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8'),
    s = R.deserialize(text).state,
    now = JSON.parse(JSON.stringify(digest(R, s)));
  for (const k in told[f]) need(JSON.stringify(now[k]) === JSON.stringify(told[f][k]), f + ': ' + k + ' is not as it was');
  towns += now.towns.length;
  need(!('theme' in s) && !s.off.felineroll, f + ': still says something of the mode');
  need(!/feline/i.test(R.serialize(s)), f + ': the word is still in the save');
  need(!/\b(purr|meow|kibble|mew)/i.test(s.log.map((l) => l.msg).join(' ') + R.objective(s).text), f + ': cat words');
}
// seeds that rolled the mode make the land they always made, and say nothing of it
for (const seed of [7, 128, 199, 200, 211, 280]) {
  const s = R.newGame(seed);
  need(!R.worldNotes(s).some((n) => /feline/i.test(n.label + n.text)), 'seed ' + seed + ' has a note on the mode');
  need(!('theme' in s), 'seed ' + seed + ' wears a theme');
}
// and nothing of it is left in what is read
const words = [];
(function walk(o, at) {
  if (typeof o === 'string') return void (/feline/i.test(o) && words.push(at));
  if (o && typeof o === 'object') for (const k in o) walk(o[k], at + '.' + k);
})(R.C, 'C');
need(!words.length, 'the content still speaks of the mode: ' + words.slice(0, 5).join(' '));
if (errs.length) {
  console.log(errs.slice(0, 25).join('\n'));
  process.exit(1);
}
console.log('plain ok: ' + Object.keys(told).length + ' worlds of v0.29 with ' + towns + ' towns, as they were');
