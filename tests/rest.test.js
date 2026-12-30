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
      export { personModel, dressOf } from './src/view/people.js'; export { geoOf, modelGeo } from './src/view/things.js';
      export { madeBy } from './src/view/folk/inside.js'; export { coloursOf, stuffOf } from './src/view/folk/colour.js';
      export { inPieces, kit, P, warped } from './src/view/kit.js'; export { setQuality } from './src/view/quality.js'; export { R, V } from './src/view/ctx.js';`,
    resolveDir: ROOT,
  },
  bundle: true,
  format: 'cjs',
  platform: 'node',
  outfile: out,
  logLevel: 'error',
});
const {
  lay,
  posed,
  seatOf,
  heights,
  topOf,
  personModel,
  dressOf,
  geoOf,
  modelGeo,
  madeBy,
  coloursOf,
  stuffOf,
  setQuality,
  inPieces,
  kit,
  P,
  warped,
  R,
  V,
} = require(out);
const errs = [],
  s = R.newGame(11);
let laid = 0,
  worst = 0;
const need = (ok, msg) => ok || errs.push(msg);
setQuality('Medium');
const beds = [0, 1, 2].map((g) => ({ k: 'bed', g })).concat({ k: 'cot' }),
  // whose furniture it is: a people sleeps in beds of its own making (view/folk/furniture.js)
  madeOf = (skin) => {
    const folk = { land: 'temperate', palette: 'earth', parts: { skin, bones: skin } };
    return madeBy(
      skin,
      coloursOf({ folk }, () => 0.3, { cx: 0 }),
      stuffOf(folk),
    );
  },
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
    for (const t of body && !cat ? beds.concat({ k: 'bed', g: 1, own: madeOf(body) }) : beds)
      for (const x of t.k === 'cot' || !t.g ? [0] : [0, 0.235, -0.235]) {
        const bed = t.own ? modelGeo('bed', 0, false, t, t.own) : geoOf(s, 'overworld', Object.assign({ x: 0, y: 0 }, t)),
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
            (t.own ? ' of their own' : t.g === undefined ? '' : t.g) +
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
// and what each people makes is as high as the rules think such a thing is, and no wider than the plain one but a little
for (const b of R.C.folk.cultures) {
  const own = madeOf(b.id);
  for (const k of ['chair', 'stool', 'bench', 'table', 'longtable', 'chest', 'counter', 'shelf', 'bed', 'hearth'])
    for (const g of [0, 1, 2])
      for (const x of [0, 1, 2, 3]) {
        const geo = modelGeo(k, 0x8a6440, false, { k, g, x }, own),
          plain = modelGeo(k, 0x8a6440, false, { k, g: 1 }),
          name = b.id + ' ' + k + g + ' (' + x + ')';
        for (const q of [geo, plain]) q.boundingBox || q.computeBoundingBox();
        const A = geo.boundingBox,
          B = plain.boundingBox;
        need(A.min.y > -0.03, name + ' goes ' + A.min.y + ' into the floor');
        need(A.max.x - A.min.x < B.max.x - B.min.x + 0.2, name + ' is ' + (A.max.x - A.min.x) + ' wide');
        need(A.max.z - A.min.z < B.max.z - B.min.z + 0.28, name + ' is ' + (A.max.z - A.min.z) + ' deep');
        if (/chair|stool|bench/.test(k)) {
          const h = seatOf(geo, 0, 0);
          need(h > 0.4 && h < 0.52, name + ' is sat on at ' + h);
        }
        if (/table|counter/.test(k)) {
          const h = k === 'counter' ? A.max.y : topOf(geo).at(0.1, 0.1),
            want = R.thingKind(k).top;
          need(Math.abs(h - want) < 0.05, name + ' has its top at ' + h + ', not ' + want);
        }
      }
}
// nobody in a town is the double of somebody else (commission 16): thirty people, by bones and face, hair, skin and dress
let doubles = 0;
V.S = s;
for (let town = 0; town < 20; town++) {
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const L = dressOf(0x6a6a5a, 0, (town * 977 + i * 3571 + 13) % 99991, null, undefined, 'mild').look,
      key = [L.bust, L.skin, L.hair, L.hairdo, L.beard, L.outfit, L.nose, L.bones && L.bones.w].join();
    if (seen.has(key)) doubles++;
    seen.add(key);
  }
}
need(doubles < 4, doubles + ' doubles among 600 people of 20 towns');
// a model laid part by part, with pauses (kit.js inPieces), is the same to the last number as one laid at once: leaning parts, left out ones, reused places
{
  const make = (k) => {
      const at = { x: 0, y: 1, z: 0, ry: 0.3 };
      for (let i = 0; i < 12; i++)
        (at.x = i * 1.7), k.add(P.box(1, 2, 0.4 + i * 0.1), 0x808080 + i * 999, at, { uv: 1.5, jitter: 0.1 });
      const lean = (p) => {
        if (p[0] > 14) return false;
        for (let i = 0; i < p.length; i += 3) p[i] += p[i + 1] * 0.1;
      };
      warped(lean, () => {
        for (let i = 0; i < 12; i++) k.add(P.cyl(0.2, 0.3, 2, 8), '#7a5836', { x: i * 1.7, y: 3, rz: i * 0.1 }, { along: true });
      });
      k.add(P.ball(0.5, 8, 6), 0xc04030, { y: 5 }, { round: true });
    },
    once = kit(),
    slow = kit();
  make(once);
  let pauses = 0;
  for (const _ of inPieces(() => make(slow))) pauses++;
  need(pauses === 25, 'laid in ' + pauses + ' pieces, not 25');
  const a = once.build().attributes,
    b = slow.build().attributes;
  for (const k in a)
    need(b[k] && Buffer.compare(Buffer.from(a[k].array.buffer), Buffer.from(b[k].array.buffer)) === 0, 'in pieces another ' + k);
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
