/* Nobody sinks into a bed (commission 15): people of every culture and age are laid on every kind of bed, and what they are made of is measured
   against it (view/rest.js, without a screen). Also seats, and the tops of furniture against what the rules believe of them.
   Usage: node tests/rest.test.js */
const path = require('path'),
  esbuild = require('esbuild'),
  ROOT = path.join(__dirname, '..'),
  out = path.join(ROOT, 'build', 'rest.cjs');
esbuild.buildSync({
  stdin: {
    contents: `export { lay, posed, seatOf } from './src/view/rest.js'; export { heights, topOf } from './src/view/heights.js';
      export { personModel, dressOf } from './src/view/people.js'; export { geoOf } from './src/view/things.js';
      export { setQuality } from './src/view/quality.js'; export { R } from './src/view/ctx.js';`,
    resolveDir: ROOT,
  },
  bundle: true,
  format: 'cjs',
  platform: 'node',
  outfile: out,
  logLevel: 'error',
});
const { lay, posed, seatOf, heights, topOf, personModel, dressOf, geoOf, setQuality, R } = require(out);
const errs = [],
  s = R.newGame(11);
let laid = 0,
  worst = 0;
const need = (ok, msg) => ok || errs.push(msg);
setQuality('Medium');
const beds = [0, 1, 2].map((g) => ({ k: 'bed', g })).concat({ k: 'cot' }),
  folks = [null, ...R.C.folk.cultures.map((b) => b.id)],
  palette = R.C.folk.palettes[0];
for (const [body, cat] of folks
  .map((f) => [f, 0])
  .concat([
    [null, 1],
    ['afronauts', 1],
  ]))
  for (const [i, what] of [undefined, undefined, 'child', 'old', 'elder', 'inn', 'watch'].entries()) {
    const seed = 101 + i * 977,
      { look } = dressOf(0x6a6a5a, 0, seed, null, what, 'bed', body && { body, palette }),
      geometry = personModel(cat ? Object.assign(look, { cat: { fur: 0xd88a3a, eye: 0x80c040 } }) : look),
      k = what === 'child' ? 0.6 + (seed % 5) * 0.035 : 1,
      mesh = { geometry, scale: { x: 1.03 * k, y: k, z: 1.03 * k } },
      bone = geometry.attributes.bone.array,
      rest = geometry.attributes.position.array,
      head = cat ? 5 : 13;
    for (const t of beds)
      for (const x of t.k === 'cot' || !t.g ? [0] : [0, 0.235, -0.235]) {
        const bed = geoOf(s, 'overworld', Object.assign({ x: 0, y: 0 }, t)),
          top = topOf(bed),
          l = lay(mesh, bed, x),
          p = posed(geometry, l),
          cover = heights(l.over.attributes.position.array, null, 9),
          name =
            (cat ? 'cats, ' : '') +
            (body || 'nobody') +
            ' ' +
            (what || 'grown') +
            ' on ' +
            t.k +
            (t.g === undefined ? '' : t.g) +
            ' at ' +
            x +
            ': ';
        let deep = 0,
          bare = 0,
          core = 0,
          low = 9;
        for (let v = 0; v < bone.length; v++) {
          const X = x + p[v * 3] * mesh.scale.x,
            Y = l.y + p[v * 3 + 2] * mesh.scale.z,
            Z = l.z - p[v * 3 + 1] * mesh.scale.y,
            h = rest[v * 3 + 1];
          if ((bone[v] < 0.5 && h > 0.95 && h < 1.4) || bone[v] === head) {
            const d = top.at(X, Z) - Y;
            core++;
            if (d > 0.05) deep++;
            if (h > 0.95 && h < 1.4) low = Math.min(low, -d);
          }
          if (bone[v] < 4.5 && h < 1.1 && cover.at(X, Z) < Y - 0.004) bare++;
        }
        laid++;
        worst = Math.max(worst, deep / core);
        need(Number.isFinite(l.y) && Number.isFinite(l.z), name + 'no place');
        need(deep / core < 0.02, name + Math.round((deep / core) * 100) + '% of them is in the bed');
        need(
          low < (t.k === 'cot' ? 0.11 : 0.075), // (a cot's canvas sags away under the back)
          name + 'floats ' + Math.round(low * 100) + ' cm over it',
        );
        need(bare / bone.length < 0.01, name + Math.round((bare / bone.length) * 100) + '% of them comes through the blanket');
        need(l.z + 0.02 < top.z1 + 0.12, name + 'their feet are ' + Math.round((l.z - top.z1) * 100) + ' cm past its end');
      }
  }
for (const k of ['chair', 'stool', 'bench']) {
  const h = seatOf(geoOf(s, 'overworld', { k, g: 1, x: 0, y: 0 }), 0, 0);
  need(h > 0.3 && h < 0.65, 'a ' + k + ' is sat on at ' + h);
}
if (errs.length) {
  console.log('rest problems:\n  ' + errs.slice(0, 30).join('\n  '));
  process.exit(1);
}
console.log(
  'rest ok: ' +
    laid +
    ' sleepers of ' +
    folks.length +
    ' peoples on ' +
    beds.length +
    ' beds, at most ' +
    (worst * 100).toFixed(1) +
    '% of one pressed in',
);
