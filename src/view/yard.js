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
// a sheep: a cloud on four sticks, with a dark face looking out of it (v: white, cream, grey, and one black one)
function sheep(k, v) {
  const [wool, face] = [
      [0xf2ece0, 0x38322e],
      [0xe6dac4, 0x4a3e36],
      [0xb8b0a8, 0x2e2a2a],
      [0x3e3836, 0x24201f],
    ][v],
    o = { bone: 0, edge: 0 },
    curl = (x, y, z) => 1 + 0.045 * Math.sin(x * 9 + z * 4) * Math.cos(y * 8 + z * 7);
  k.add(
    sculpt(18, 12, (x, y, z) => [x * 0.27 * curl(x, y, z), 0.62 + y * 0.25 * curl(z, x, y) + 0.02 * z, z * 0.46 * curl(y, z, x)]),
    wool,
    {},
    o,
  );
  k.add(sculpt(8, 6, (x, y, z) => [x * 0.05, 0.62 + y * 0.09, -0.49 + z * 0.05]), wool, {}, { bone: 6, pivot: [0, 0.68, -0.44], edge: 0 }); // prettier-ignore
  const h = { bone: 5, pivot: [0, 0.72, 0.32], edge: 0 };
  k.add(
    sculpt(12, 8, (x, y, z) => [x * 0.15, 0.78 + y * 0.16 + z * 0.05, 0.42 + z * 0.15]),
    wool,
    {},
    h,
  );
  k.add(tube([[0, 0.86, 0.5, 0.085], [0, 0.82, 0.6, 0.075], [0, 0.75, 0.7, 0.05], [0, 0.735, 0.73, 0.02]], { seg: 10, smooth: 2 }), face, {}, h); // prettier-ignore
  k.add(
    sculpt(9, 6, (x, y, z) => [x * 0.1, 0.94 + y * 0.055, 0.5 + z * 0.08]),
    wool,
    {},
    h,
  );
  for (const s of [-1, 1]) {
    k.add(
      sculpt(7, 5, (x, y, z) => [s * 0.155 + x * 0.085, 0.86 - x * s * 0.025 + y * 0.018, 0.5 + z * 0.035]),
      face,
      {},
      h,
    );
    k.add(sculpt(6, 5, (x, y, z) => [s * 0.066 + x * 0.008, 0.85 + y * 0.015, 0.59 + z * 0.015]), 0xe8c860, {}, Object.assign({ ink: 0 }, h)); // prettier-ignore
    for (const f of [-1, 1]) {
      const at = [s * 0.13, 0.5, f * 0.27];
      k.add(loft([{ y: 0.52, r: 0.05 }, { y: 0.28, r: 0.034 }, { y: 0.05, r: 0.03 }, { y: 0, r: 0.036 }], { seg: 7, bottom: true }), face, { x: at[0], z: at[2] }, { bone: s * f > 0 ? 1 : 2, pivot: at, edge: 0 }); // prettier-ignore
    }
  }
}
// a goose: a boat with a neck, and an opinion
function goose(k, v) {
  const c = [0xf4f2ec, 0xb0a698][v],
    wing = [0xe4e0d6, 0x857a6c][v],
    o = { bone: 0, edge: 0 },
    h = { bone: 5, pivot: [0, 0.36, 0.17], edge: 0 };
  k.add(hull([{ z: 0.28, y: 0.34, w: 0.05, t: 0.07, b: 0.07 }, { z: 0.18, y: 0.31, w: 0.12, t: 0.11, b: 0.12 }, { z: 0, y: 0.29, w: 0.145, t: 0.12, b: 0.13 }, { z: -0.18, y: 0.31, w: 0.1, t: 0.09, b: 0.09 }, { z: -0.33, y: 0.38, w: 0.03, t: 0.03, b: 0.03 }], { seg: 14 }), c, {}, o); // prettier-ignore
  for (const s of [-1, 1]) k.add(sculpt(10, 7, (x, y, z) => [x * 0.025, y * 0.085 - z * 0.02, z * 0.2]), wing, { x: s * 0.135, y: 0.33, z: -0.06, rx: 0.16, rz: s * 0.1 }, o); // prettier-ignore
  k.add(tube([[0, 0.33, 0.17, 0.075], [0, 0.45, 0.25, 0.045], [0, 0.6, 0.25, 0.034], [0, 0.7, 0.27, 0.042], [0, 0.71, 0.31, 0.03]], { seg: 10, smooth: 3 }), c, {}, h); // prettier-ignore
  k.add(loft([{ y: 0, r: 0.004, z: 0.09 }, { y: -0.004, rx: 0.02, rz: 0.02, z: 0.04 }, { y: -0.01, rx: 0.026, rz: 0.02 }], { seg: 8, bottom: true }), 0xe08a30, { y: 0.7, z: 0.31 }, h); // prettier-ignore
  for (const s of [-1, 1]) {
    k.add(sculpt(6, 5, (x, y, z) => [x * 0.004, y * 0.009, z * 0.009]), 0x1a1614, { x: s * 0.038, y: 0.715, z: 0.285 }, Object.assign({ ink: 0 }, h)); // prettier-ignore
    const l = { bone: s < 0 ? 1 : 2, pivot: [s * 0.06, 0.2, 0], edge: 0 };
    k.add(
      loft(
        [
          { y: 0.21, r: 0.026 },
          { y: 0.1, r: 0.014 },
          { y: 0.02, r: 0.014 },
        ],
        { seg: 6 },
      ),
      0xe08a30,
      { x: s * 0.06 },
      l,
    );
    k.add(
      sculpt(7, 4, (x, y, z) => [x * 0.05 * (1.2 + z * 0.5), 0.012 + y * 0.01, 0.04 + z * 0.06]),
      0xe08a30,
      { x: s * 0.06 },
      l,
    );
  }
}
// what each is made of: a model, whether its limbs bend, how large
const KIN = {
  sheep: { v: 4, size: 1, make: (v) => own('sheep' + v, (k) => sheep(k, v)), step: 0.8, roam: 0.9 },
  goose: { v: 2, size: 1, make: (v) => own('goose' + v, (k) => goose(k, v)), step: 0.7, roam: 0.8 },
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
  asleep: { ears: -0.3, lift: -0.1, rest: 1, stiff: 1, tail: 0.3 },
  lies: { rest: 1, stiff: 1, tail: 5 },
  scratch: { nod: 0.95, peck: 6.5, tail: 1 },
  graze: { nod: 0.9, tail: 2 },
  about: { ears: 0.25, lift: 0.7, tail: 7 },
  sits: { lift: 0.3, low: 0.02, stiff: 1, tail: 1.2 },
};
function drawYard(group, area, at, ts, eye) {
  if (Q.lite) return;
  for (const q of R.animalsIn(V.S, area)) {
    if (feline() && ['dog', 'cat', 'goat'].includes(q.kind)) continue; // (cats have cats enough, and dogs are another matter)
    const K = KIN[q.kind],
      [x, y, z] = at(q.y * R.W + q.x, q.px * ts, q.pz * ts);
    if (Math.hypot(x - eye.x, z - eye.z) > 60) continue;
    const g = new THREE.Group(),
      m = animalActor(K.make(q.seed % K.v), q.kind, K.bend);
    m.scale.multiplyScalar(K.size * (0.92 + ((q.seed % 13) / 13) * 0.16));
    g.add(m);
    const sh = blob({ hen: 0.16, cat: 0.2, dog: 0.45, goat: 0.45, sheep: 0.42, goose: 0.24 }[q.kind]);
    g.add(sh);
    g.position.set(x, y, z);
    g.rotation.y = q.ry;
    group.add(g);
    track(g, m, {
      key: 'yard:' + area + ':' + q.kind + q.n,
      speed: q.with ? 2.4 : K.step,
      busy: ['graze', 'scratch'].includes(q.mood),
      roam: q.with || q.mood === 'asleep' || q.mood === 'lies' ? 0 : K.roam,
      rise: false,
      stance: STANCES[q.mood] || STANCES.about,
      near: 45,
      hurry: 1.2,
    });
  }
}
export { drawYard, KIN as YARD };
