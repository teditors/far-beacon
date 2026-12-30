// Build: bundles src/ into one self-contained dist/index.html, and the rules alone into build/rules.cjs for the tests.
// Usage: node tools/build.js
const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

function buildRules() {
  // made beside its place and then put there in one step, so that tests started together never read half a file
  const out = path.join(ROOT, 'build/rules.cjs'),
    made = out + '.' + process.pid;
  esbuild.buildSync({
    entryPoints: [path.join(ROOT, 'src/rules/index.js')],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    banner: { js: '"use strict";' },
    outfile: made,
    logLevel: 'error',
  });
  fs.renameSync(made, out);
  return out;
}
// The version shown in Menu comes from package.json. To release: set "version" there, build, commit, then tag v<version>.
function versionLabel() {
  return 'v' + require(path.join(ROOT, 'package.json')).version.replace(/\.0$/, '');
}
// The piece the benchmark's report names (C16.12): the newest one in the journal, so that nobody has to remember to change it.
function pieceLabel() {
  const m = fs.readFileSync(path.join(ROOT, 'JOURNAL.md'), 'utf8').match(/^## (C\d+\.\d+)/m);
  return m ? m[1] : '';
}
// Three.js (0.188) and the game in one file, made small: node tools/build.js --plain leaves the code readable.
function buildPage(plain) {
  const out = esbuild.buildSync({
    entryPoints: [path.join(ROOT, 'src/main.js')],
    bundle: true,
    format: 'iife',
    minify: !plain,
    legalComments: 'eof', // (three.js asks for its licence to be kept)
    target: 'es2020',
    banner: { js: '"use strict";' },
    define: { __MARK__: JSON.stringify(pieceLabel()) },
    write: false,
    logLevel: 'error',
  });
  const js = out.outputFiles[0].text;
  if (js.includes('</script')) throw new Error('bundle contains a closing script tag');
  const shell = fs.readFileSync(path.join(ROOT, 'src/shell.html'), 'utf8');
  const html = shell.replace('/*BUNDLE*/', () => js).replace('__VERSION__', versionLabel());
  fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'dist/index.html'), html);
  return { file: path.join(ROOT, 'dist/index.html'), bytes: html.length };
}
module.exports = { buildRules, buildPage };
if (require.main === module) {
  buildRules();
  const p = buildPage(process.argv.includes('--plain'));
  console.log('built', path.relative(ROOT, p.file), Math.round(p.bytes / 1024) + ' KB');
}
