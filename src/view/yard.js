/* The animals of a town (commission 16): dogs that lie before a door or go with somebody, hens that scratch in a corner, cats
   where the sun is, goats by the last house. Whose they are and where they are now comes from the rules (crowds.js, animalsIn);
   they stand as the wild ones do (beasts.js), so an ear or a tail says the same thing about both. */
import * as THREE from 'three';
import { R, V } from './ctx.js';
import { hull, loft, sculpt, tube } from './shape.js';
import { kit } from './kit.js';
import { animalActor, creatureModel, track } from './actors.js';
import { finish } from './creatures.js';
import { store } from './stores.js';
import { blob } from './fx.js';
import { feline } from './themeflag.js';
import { Q } from './quality.js';

const MODELS = store('yard', 24);
const COMB = 0xc8382e,
  BEAK = 0xe0a040;
// a hen, or a cock with a tail to be proud of (v = 3)
function hen(k, v) {
  const [c, wing, tail] = [
      [0xb8683a, 0x8a4a2a, 0x3a2a26],
      [0xf0e8da, 0xd8cdb8, 0xe8e0d0],
      [0x3a3638, 0x2a2629, 0x1e3a36],
      [0xc87830, 0x7a2e22, 0x1c4a44],
    ][v],
    o = { bone: 0, edge: 0 },
    cock = v === 3;
  k.add(
    hull(
      [
        { z: 0.15, y: 0.24, w: 0.03, t: 0.05, b: 0.04 },
        { z: 0.11, y: 0.23, w: 0.075, t: 0.085, b: 0.08 },
        { z: 0.02, y: 0.215, w: 0.1, t: 0.085, b: 0.095 },
        { z: -0.08, y: 0.225, w: 0.085, t: 0.08, b: 0.075 },
        { z: -0.16, y: 0.26, w: 0.045, t: 0.05, b: 0.05 },
        { z: -0.2, y: 0.29, w: 0.015, t: 0.03, b: 0.02 },
      ],
      { seg: 14, fold: (a, t) => 1 + 0.03 * Math.sin(a * 7 + t * 16) },
    ),
    c,
    {},
    o,
  );
  for (const s of [-1, 1])
    k.add(
      sculpt(10, 7, (x, y, z) => [x * 0.022, y * 0.06 - z * 0.012, z * 0.105]),
      wing,
      { x: s * 0.096, y: 0.235, z: -0.02, rx: 0.12, rz: s * 0.14 },
      o,
    );
  // the tail: a fan of feathers, longer and in an arch for the cock
  const n = cock ? 7 : 5;
  for (let i = 0; i < n; i++) {
    const a = (i / (n - 1) - 0.5) * (cock ? 0.7 : 0.9),
      l = cock ? 1.75 : 1;
    k.add(
      tube(
        [
          [a * 0.05, 0.27, -0.16, 0.022],
          [a * 0.12, 0.27 + 0.11 * l, -0.2 - 0.04 * l, 0.024],
          [a * 0.2, 0.27 + (cock ? 0.13 : 0.14) * l, -0.24 - 0.1 * (cock ? l : 0.3), 0.005],
        ],
        { seg: 6, smooth: 2, flat: 0.4 },
      ),
      tail,
      {},
      { bone: 6, pivot: [0, 0.27, -0.15], edge: 0 },
    );
  }
  const h = { bone: 5, pivot: [0, 0.27, 0.09], edge: 0 };
  k.add(
    tube(
      [
        [0, 0.25, 0.08, 0.062],
        [0, 0.33, 0.125, 0.045],
        [0, 0.405, 0.145, 0.034],
        [0, 0.43, 0.15, 0.012],
      ],
      { seg: 10, smooth: 2 },
    ),
    cock ? 0xd89838 : c,
    {},
    h,
  );
  k.add(loft([{ y: 0, r: 0.002, z: 0.05 }, { y: -0.004, rx: 0.014, rz: 0.012, z: 0.02 }, { y: -0.012, rx: 0.016, rz: 0.016 }], { seg: 7, bottom: true }), BEAK, { y: 0.41, z: 0.168 }, h); // prettier-ignore
  for (let i = 0; i < 3; i++) k.add(sculpt(7, 5, (x, y, z) => [x * 0.006, y * 0.018 * (cock ? 1.5 : 1), z * 0.014]), COMB, { y: 0.438 + (i === 1 ? 0.006 : 0), z: 0.13 + i * 0.02 }, h); // prettier-ignore
  k.add(
    sculpt(7, 5, (x, y, z) => [x * 0.01, y * 0.02, z * 0.008]),
    COMB,
    { y: 0.378, z: 0.178 },
    h,
  );
  for (const s of [-1, 1]) k.add(sculpt(6, 5, (x, y, z) => [x * 0.004, y * 0.007, z * 0.007]), 0x1a1614, { x: s * 0.03, y: 0.413, z: 0.158 }, Object.assign({ ink: 0 }, h)); // prettier-ignore
  for (const s of [-1, 1]) {
    const l = { bone: s < 0 ? 1 : 2, pivot: [s * 0.04, 0.17, 0], edge: 0 };
    k.add(
      loft(
        [
          { y: 0.17, r: 0.02 },
          { y: 0.1, r: 0.01 },
          { y: 0.02, r: 0.009 },
        ],
        { seg: 6 },
      ),
      BEAK,
      { x: s * 0.04 },
      l,
    );
    for (const a of [-0.5, 0, 0.5])
      k.add(tube([[0, 0.014, 0, 0.009], [Math.sin(a) * 0.05, 0.007, Math.cos(a) * 0.055, 0.004]], { seg: 5 }), BEAK, { x: s * 0.04 }, l); // prettier-ignore
  }
}
// what each is made of: a model, whether its limbs bend, how large
const KIN = {
  hen: { v: 4, size: 1, make: (v) => own('hen' + v, (k) => hen(k, v)), step: 0.5, roam: 0.55 },
  dog: { v: 4, size: 0.8, bend: false, make: (v) => creatureModel('hound', 0xffffff, 0x2a1c12, v, true), step: 1.6, roam: 0.5 },
  cat: { v: 4, size: 1, make: (v) => creatureModel('housecat', 0xffffff, [0x2a2a30, 0xd88a3a, 0xe8e0d4, 0x8a8a90][v], v, true), step: 1.1, roam: 0.4 }, // prettier-ignore
  goat: { v: 2, size: 0.62, bend: true, make: (v) => creatureModel('grazer', [0xe8e0d0, 0x9a7a5a][v], 0xc8a040, 1, false), step: 0.9, roam: 0.6 }, // prettier-ignore
};
function own(name, fn) {
  const key = name + Q.label;
  let g = MODELS.get(key);
  if (g) return g;
  const k = kit();
  fn(k);
  g = finish(k.build());
  g.kept = true;
  g.dispose = () => {};
  MODELS.set(key, g);
  return g;
}
const STANCES = {
  asleep: { rest: 1, stiff: 1, tail: 0.3 },
  lies: { rest: 1, stiff: 1, tail: 5 },
  scratch: { nod: 0.95, peck: 6.5, tail: 1 },
  graze: { nod: 0.9, tail: 2 },
  about: { tail: 7 },
  sits: { low: 0.02, stiff: 1, tail: 1.2 },
};
function drawYard(group, area, at, ts, eye) {
  if (Q.lite) return;
  for (const q of R.animalsIn(V.S, area)) {
    if (feline() && q.kind !== 'hen') continue; // (cats have cats enough, and dogs are another matter)
    const K = KIN[q.kind],
      [x, y, z] = at(q.y * R.W + q.x, q.px * ts, q.pz * ts);
    if (Math.hypot(x - eye.x, z - eye.z) > 60) continue;
    const g = new THREE.Group(),
      m = animalActor(K.make(q.seed % K.v), q.kind, K.bend);
    m.scale.multiplyScalar(K.size * (0.92 + ((q.seed % 13) / 13) * 0.16));
    g.add(m);
    const sh = blob({ hen: 0.16, cat: 0.2, dog: 0.45, goat: 0.45 }[q.kind]);
    g.add(sh);
    g.position.set(x, y, z);
    g.rotation.y = q.ry;
    group.add(g);
    track(g, m, {
      key: 'yard:' + area + ':' + q.kind + q.n,
      speed: q.with ? 2.4 : K.step,
      roam: q.with || q.mood === 'asleep' || q.mood === 'lies' ? 0 : K.roam,
      rise: false,
      stance: STANCES[q.mood] || STANCES.about,
      near: 45,
      hurry: 1.2,
    });
  }
}
export { drawYard, KIN as YARD };
