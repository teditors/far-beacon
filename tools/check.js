// Runs every test, one to a core (the build first, the browser last with nothing beside it but the playtest).
// Use before publishing: node tools/check.js   (add --quick to skip the slow playtest and browser test)
const { execFile } = require('child_process');
const CORES = Math.max(3, Math.min(8, require('os').cpus().length));
const path = require('path');
const ROOT = path.join(__dirname, '..');
const quick = process.argv.includes('--quick');
const steps = [
  ['build', 'node', ['tools/build.js']],
  ['watch', 'node', ['tests/watch.test.js']],
  ['content', 'node', ['tests/content.test.js']],
  ['state', 'node', ['tests/state.test.js']],
  ['fuzz', 'node', ['tests/fuzz.js']],
  ['quest', 'node', ['tests/quest.js']],
  ['pieces', 'node', ['tests/pieces.test.js']],
  ['plots', 'node', ['tests/plots.test.js']],
  ['c4', 'node', ['tests/c4.test.js']],
  ['explore', 'node', ['tests/explore.js']],
  ['plain', 'node', ['tests/plain.test.js']],
  ['script', 'node', ['tests/script.test.js']],
  ['residents', 'node', ['tests/residents.test.js']],
  ['rest', 'node', ['tests/rest.test.js']],
  ['ties', 'node', ['tests/ties.test.js']],
  ['beasts', 'node', ['tests/beasts.test.js']],
  ['wildlife', 'node', ['tests/wildlife.test.js']],
  ['callings', 'node', ['tests/callings.test.js']],
  ['packs', 'node', ['tests/packs.test.js']],
  ['great', 'node', ['tests/great.test.js']],
  ['perils', 'node', ['tests/perils.test.js']],
  ['home', 'node', ['tests/home.test.js']],
  ['company', 'node', ['tests/company.test.js']],
  ['customs', 'node', ['tests/customs.test.js']],
  ['feasts', 'node', ['tests/feasts.test.js']],
  ['wander', 'node', ['tests/wander.test.js']],
  ['storeys', 'node', ['tests/storeys.test.js']],
  ['ground', 'node', ['tests/ground.test.js']],
  ['marks', 'node', ['tests/marks.test.js']],
  ['chart', 'node', ['tests/chart.test.js']],
  ['tour', 'node', ['tests/tour.test.js']],
  ['sketchbook', 'node', ['tests/sketchbook.test.js']],
  ['corners', 'node', ['tests/corners.test.js']],
  ['befallen', 'node', ['tests/conditions.test.js']],
  ['hidden', 'node', ['tests/hidden.test.js']],
  ['homepart', 'node', ['tests/homeparts.test.js']],
  ['stay', 'node', ['tests/stay.test.js']],
  ['greats', 'node', ['tests/greats.js', '240', '--check']],
  ['meets', 'node', ['tests/meets.js', '2400', '--check']],
  ['classes', 'node', ['tests/meets.js', '3000', '--classes', '--check']],
  ['almanac', 'node', ['tools/almanac.js', '--check']],
];
if (!quick)
  steps.push(
    ['playtest', 'node', ['tests/playtest.js', '40']],
    ['bench', 'python3', ['tests/benchmark.py']],
    ['unseen', 'python3', ['tools/unseen.py']],
    ['climb', 'python3', ['tests/climb.py']],
    ['shared', 'python3', ['tools/shared.py']],
    ['browser', 'python3', ['tests/smoke.py']],
  );
let failed = 0;
// The rules are built once, by the first step: BUILT tells tests/lib.js not to build them again under another test's feet.
const run = ([name, cmd, args]) =>
  new Promise((done) => {
    const t0 = Date.now();
    execFile(
      cmd,
      args,
      {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 1 << 26,
        timeout: ['browser', 'bench', 'unseen', 'shared', 'climb'].includes(name) ? 1200000 : 600000, // the browser test is slow on a software renderer
        env: Object.assign({}, process.env, name === 'build' ? {} : { BUILT: '1' }),
      },
      (e, out, err) => {
        const lines = out.trim().split('\n');
        if (e) {
          failed++;
          console.log('FAIL ' + name + '\n' + (out + err).split('\n').slice(-15).join('\n'));
        } else
          console.log(
            'PASS ' +
              name.padEnd(9) +
              ((Date.now() - t0) / 1000).toFixed(1).padStart(5) +
              's  ' +
              (name === 'playtest' ? lines.slice(0, 2).join(' | ') : lines.slice(-2).join(' | ')),
          );
        done(!e);
      },
    );
  });
async function main() {
  if (await run(steps.shift())) {
    const late = steps.filter((s) => ['browser', 'bench', 'unseen', 'shared', 'playtest'].includes(s[0])),
      todo = steps.filter((s) => !late.includes(s)),
      slow = ['pieces', 'quest', 'perils', 'stay', 'c4', 'home', 'company', 'classes'], // the longest first
      at = (s) => (slow.indexOf(s[0]) + slow.length) % slow.length; // (-1: the last)
    todo.sort((a, b) => slow.includes(b[0]) - slow.includes(a[0]) || at(a) - at(b));
    const worker = async () => {
      while (todo.length) await run(todo.shift());
    };
    await Promise.all(Array.from({ length: CORES }, worker));
    await Promise.all(late.map(run));
  }
  console.log(failed ? failed + ' step(s) failed' : 'all checks passed');
  process.exit(failed ? 1 : 0);
}
main();
