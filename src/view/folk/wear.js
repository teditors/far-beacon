/* What a people wears (commission 14): the BODY part of a culture (content/folk.js). people.js makes a person; this says, for
   each culture, which clothes, hats and hair (dress), and makes the pieces only they have (HATS_OF, HAIR_OF, on).

     dress(L, r, what, C)   changes a look L (see people.js personModel) once it is rolled. r(n) are the person's own dice,
                            what their part (elder, inn, a service's id, child, old...), C the palette's colours as numbers
                            { cloth: [], metal, light }. A keeper keeps what they are known by: apron, hammer, scales
     on(k, L, B, T)         adds the pieces; T has the shapes and the joints to hang them from

   Skin and build are a person's own, not their culture's, but for `tones`, where a people's looks belong to a tradition of
   its own (the Afronauts are a tribute to Black music and Afrofuturism, and look it). */
import * as THREE from 'three';
import { P as PT, raw } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';
import { slab, starPts } from './cut.js';
import { HAIR as DAY_HAIR, daykeepers } from './wear-daykeepers.js';
import { HATS as CURVE_HATS, curves } from './wear-curves.js';
import { HATS as FINDER_HATS, finders } from './wear-finders.js';
import { HAIR as DOME_HAIR, HATS as DOME_HATS, domes } from './wear-domes.js';

const EYE_Y = 1.638;
const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const LINEN = 0xf4efe2;
const pickOf = (r) => (n, l) => l[Math.floor(r(n) * l.length) % l.length];
const joint = (s, B) => ({ bone: s < 0 ? 3 : 4, pivot: [s * B.sh, 1.405, -0.004] });

/* ---------- the burghers: linen, felt and good cloth, everything pressed ---------- */
const burghers = {
  dress(L, r, what, C) {
    const pick = pickOf(r);
    if (!what || what === 'old') {
      L.outfit = L.bust ? 'dress' : pick(52, ['coat', 'vest', 'vest']);
      L.apron = L.bust && r(53) < 0.7 ? 1 : 0;
      L.cloak = 0;
      L.hatKind = L.bust ? pick(54, ['wings', 'coif', 'coif', 'wings']) : pick(54, ['flatcap', 'flatcap', 'tall', 0]);
    }
    if (what === 'child') (L.hatKind = L.bust ? 'coif' : 'flatcap'), (L.apron = L.bust);
    if (what === 'shop') L.hatKind = 'flatcap';
    if (what === 'inn') (L.hatKind = L.bust ? 'coif' : 0), (L.outfit = 'apron');
    if (what === 'elder')
      (L.hatKind = 'flatcap'), (L.outfit = 'coat'), (L.chain = C.metal), (L.furred = 1), (L.belted = 1), (L.stole = 0);
    if (['coif', 'wings'].includes(L.hatKind)) L.hat = LINEN;
    else L.hat = dk(L.cloth, 0.5);
    if (L.hairdo === 'curls' || L.hairdo === 'long') L.hairdo = 'braid';
    if (!L.bust && L.outfit !== 'robe' && L.outfit !== 'armour') (L.hose = pick(56, C.cloth)), (L.legs = LINEN), (L.shoes = 1);
    L.boot = 0x2e2624;
    if (L.outfit !== 'armour' && L.outfit !== 'robe') L.ruff = what === 'elder' || r(57) < 0.45 ? 2 : 1;
    if (L.outfit !== 'apron' && L.outfit !== 'armour' && L.outfit !== 'robe') L.puffs = 1;
  },
  on(k, L, B, T) {
    const o = { bone: 0 };
    if (L.ruff) {
      // the ruff: a wheel of starched folds; or a plain broad collar
      const wide = L.ruff > 1 ? 0.07 : 0.026,
        n = 22;
      k.add(
        loft(
          [
            { y: 1.532, rx: 0.056, rz: 0.058, z: -0.006 },
            { y: 1.538, rx: 0.07 + wide, rz: 0.075 + wide, z: 0.0 },
            { y: 1.49, rx: 0.076 + wide, rz: 0.081 + wide, z: 0.0 },
            { y: 1.47, rx: 0.06, rz: 0.062, z: -0.006 },
          ],
          {
            seg: L.ruff > 1 ? 44 : 20,
            exact: L.ruff > 1 && !Q.lite,
            fold: (a, t, i) => (L.ruff > 1 && (i === 1 || i === 2) ? 1 + 0.075 * Math.sin(a * n) : 1),
          },
        ),
        LINEN,
        {},
        Object.assign({ edge: 0 }, o),
      );
    }
    for (const s of [-1, 1]) {
      if (L.puffs)
        // a puffed sleeve, slashed to show the lining
        for (let i = 0; i < (Q.lite ? 1 : 2); i++)
          k.add(
            sculpt(14, 7, (x, y, z) => {
              const f = i ? 1.03 : 1,
                q = i && Math.sin(Math.atan2(x, z) * 5) < 0.45 ? 0.86 : 1;
              return [x * 0.085 * f * q, y * 0.085, z * 0.092 * f * q];
            }),
            i ? L.cloth : L.trim,
            { x: s * (B.sh + 0.012), y: 1.352 },
            joint(s, B),
          );
      if (L.hose) {
        // full breeches to the knee, gathered into a band
        const O = { bone: s < 0 ? 1 : 2, pivot: [s * 0.092, 0.9, 0], bend: { pivot: [s * 0.1, 0.49, 0.008], w: () => 0 } };
        k.add(
          loft(
            [
              { y: 0.98, rx: 0.085, rz: 0.1, x: s * 0.08 },
              { y: 0.86, rx: 0.112, rz: 0.125, x: s * 0.1 },
              { y: 0.72, rx: 0.118, rz: 0.13, x: s * 0.108 },
              { y: 0.6, rx: 0.098, rz: 0.108, x: s * 0.106 },
              { y: 0.565, rx: 0.07, rz: 0.076, x: s * 0.102, z: 0.006 },
              { y: 0.54, rx: 0.07, rz: 0.076, x: s * 0.102, z: 0.006 },
            ],
            { seg: 14, fold: (a, t) => 1 + 0.035 * Math.sin(a * 7) * Math.sin(t * Math.PI) },
          ),
          L.hose,
          {},
          O,
        );
        if (!Q.lite)
          k.add(
            PT.box(0.05, 0.034, 0.012),
            0xc8a040,
            { x: s * 0.108, y: 0.075, z: 0.115 },
            { bone: O.bone, pivot: O.pivot, bend: { pivot: O.bend.pivot, w: () => 1 }, gloss: 0.8 },
          );
      }
    }
    if (L.furred)
      k.add(
        loft(
          [
            { y: 1.475, rx: 0.1, rz: 0.09, z: -0.012 },
            { y: 1.44, rx: B.sh + 0.03, rz: 0.125, z: -0.014 },
            { y: 1.36, rx: B.sh + 0.075, rz: 0.155, z: -0.012 },
            { y: 1.33, rx: B.sh + 0.05, rz: 0.13, z: -0.01 },
          ],
          { seg: 34, from: 0.3, to: Math.PI * 2 - 0.3, fold: (a, t) => 1 + 0.03 * Math.sin(a * 17 + t * 6) },
        ),
        0x6a4a34,
        {},
        Object.assign({ edge: 0 }, o),
      );
    if (L.chain !== undefined) {
      // the chain of office
      for (let i = 0; i <= 14; i++) {
        const t = i / 14,
          a = -2.2 + 4.4 * t,
          y = 1.44 - 0.17 * Math.cos(a / 2) ** 2;
        k.add(
          PT.ball(0.0135, 6, 5),
          L.chain,
          { x: Math.sin(a) * (0.135 - 0.02 * Math.cos(a)), y, z: 0.148 * Math.cos(a / 2.3) },
          Object.assign({ gloss: 0.9, ink: 0 }, o),
        );
      }
      k.add(
        raw(PT.cyl(0.036, 0.036, 0.012, 14)).rotateX(Math.PI / 2),
        L.chain,
        { y: 1.235, z: 0.158 },
        Object.assign({ gloss: 0.9 }, o),
      );
    }
    if (L.broom) {
      const X = -(B.sh + 0.075);
      k.add(PT.cyl(0.012, 0.013, 1.25, 7), 0x9a7448, { x: X, y: 0.78, z: 0.05 }, T.held);
      k.add(
        loft(
          [
            { y: 0.24, r: 0.022 },
            { y: 0.19, r: 0.038 },
            { y: 0.1, r: 0.062 },
            { y: 0.01, r: 0.085 },
          ],
          { seg: 12, bottom: true, fold: (a, t) => 1 + 0.12 * t * Math.sin(a * 9) },
        ),
        0xc8a050,
        { x: X, z: 0.05 },
        T.held,
      );
      k.add(PT.cyl(0.032, 0.036, 0.03, 10), 0x8a3a2a, { x: X, y: 0.2, z: 0.05 }, T.held);
    }
  },
};

/* ---------- the Afronauts: dressed to be seen from the back row ---------- */
const afronauts = {
  tones: [0x6e4630, 0x5a3826, 0x8a5a3a, 0x4a2e22, 0x9c6843, 0x7a4e34],
  dress(L, r, what, C) {
    const pick = pickOf(r),
      robe = ['healer', 'temple'].includes(what);
    if (r(51) < 0.88) L.skin = pick(50, this.tones);
    L.hair =
      what === 'old' || what === 'elder'
        ? pick(5, [0xb8b4b0, 0xd8d4d0])
        : r(58) < 0.16
          ? pick(59, C.cloth)
          : pick(5, [0x1c1614, 0x2a1c16, 0x3a241a]);
    L.hairdo =
      what === 'child'
        ? pick(8, ['puffs', 'afro'])
        : L.bust
          ? pick(8, ['afro', 'bigafro', 'puffs', 'bigafro', 'crown'])
          : pick(8, ['afro', 'afro', 'bigafro', 'flattop', 'crown']);
    L.hatKind = what === 'trainer' ? 'bubble' : 0;
    L.scarf = 0;
    L.apron = 0;
    if (L.outfit !== 'apron') L.outfit = robe ? 'robe' : 'suit';
    L.legs = L.cloth;
    L.flare = L.outfit === 'robe' ? 0 : 1;
    L.shoes = 1;
    L.boot = pick(16, [0xd8dce6, L.trim, 0xe8ecf4]);
    L.lift = 0.085;
    L.glasses = what === 'child' ? pick(60, C.cloth) : pick(60, [...C.cloth, 0xe8ecf4]);
    L.glassesUp = r(61) < 0.28 ? 1 : 0; // pushed up into the hair, to look at you
    L.band = !L.glassesUp && r(62) < 0.4 ? pick(63, C.cloth) : 0;
    L.star = C.metal;
    if (what === 'elder')
      (L.cloak = 1),
        (L.hairdo = 'bigafro'),
        (L.staff = 0),
        (L.starstaff = 1),
        (L.wide = 2),
        (L.stole = 0),
        (L.beard = L.beard ? 2 : 0),
        (L.build = 'plain');
    else if (!what || what === 'trader' || what === 'old') (L.cloak = r(64) < 0.42 ? 1 : 0), (L.wide = r(65) < 0.6 ? 1 : 0);
    if (L.cloak) (L.cloakColor = pick(66, C.cloth)), (L.lining = pick(67, C.cloth));
    if (L.cloakColor === L.cloth) L.cloakColor = L.trim;
  },
  on(k, L, B, T) {
    const o = { bone: 0 },
      shine = Object.assign({ gloss: 0.9 }, o);
    for (const s of [-1, 1]) {
      const leg = {
        bone: s < 0 ? 1 : 2,
        pivot: [s * 0.092, 0.9, 0],
        bend: { pivot: [s * 0.1, 0.49, 0.008], w: (x, y) => (y < 0.46 ? 1 : 0) },
      };
      if (L.flare) {
        k.add(
          loft(
            [
              { y: 0.5, rx: 0.066, rz: 0.07, x: s * 0.102, z: 0.004 },
              { y: 0.38, rx: 0.078, rz: 0.084, x: s * 0.104, z: 0 },
              { y: 0.2, rx: 0.108, rz: 0.122, x: s * 0.108, z: 0.004 },
              { y: 0.035, rx: 0.136, rz: 0.158, x: s * 0.112, z: 0.01 },
            ],
            { seg: 16, fold: (a, t) => 1 + 0.05 * t * Math.sin(a * 6) },
          ),
          L.cloth,
          {},
          leg,
        );
        // a stripe let in at the side
        k.add(
          loft(
            [
              { y: 0.42, rx: 0.077, rz: 0.081, x: s * 0.104, z: 0 },
              { y: 0.2, rx: 0.111, rz: 0.125, x: s * 0.108, z: 0.004 },
              { y: 0.034, rx: 0.14, rz: 0.162, x: s * 0.112, z: 0.01 },
            ],
            { seg: 6, from: s * 1.57 - 0.42, to: s * 1.57 + 0.42 },
          ),
          L.trim,
          {},
          Object.assign({ edge: 0 }, leg),
        );
      }
      // the platform under the shoe (people.js lifts the foot onto it)
      const y = -L.lift / (1 - L.lift / 0.95);
      k.add(
        loft(
          [
            { y: 0.01, rx: 0.054, rz: 0.132, x: s * 0.112, z: 0.054, n: 2.3 },
            { y: y + 0.004, rx: 0.056, rz: 0.13, x: s * 0.112, z: 0.052, n: 2.3 },
          ],
          { seg: 14, top: true, bottom: true },
        ),
        L.star,
        {},
        Object.assign({ gloss: 0.8 }, leg, { bend: { pivot: leg.bend.pivot, w: () => 1 } }),
      );
      if (L.wide)
        // shoulders that arrive first
        k.add(
          loft(
            [
              { y: 0.05, rx: 0.02, rz: 0.03 },
              { y: 0.035, rx: 0.085 * (0.8 + 0.2 * L.wide), rz: 0.09 },
              { y: 0, rx: 0.12 * (0.75 + 0.25 * L.wide), rz: 0.1 },
              { y: -0.02, rx: 0.09, rz: 0.08 },
            ],
            { seg: 14, top: true, n: 2.5 },
          ),
          0xe4e8f2,
          { x: s * (B.sh + 0.03), y: 1.44, rz: s * 0.24 },
          Object.assign({ gloss: 0.9 }, joint(s, B)),
        );
    }
    if (L.outfit === 'suit') {
      // the collar: two long points
      for (const s of [-1, 1])
        k.add(
          slab(
            [
              [0, 0.05],
              [0.055, 0.045],
              [0.125, -0.055],
              [0.03, -0.05],
            ].map(([x, y]) => [x * s, y]),
            0.012,
          ),
          L.trim,
          { x: s * 0.028, y: 1.452, z: 0.105, rx: -0.42 },
          o,
        );
      k.add(slab(starPts(0.048, 5, 0.45), 0.02), L.star, { y: 1.066, z: 0.134 * (B.belly || 1) }, shine);
    }
    if (L.cloak)
      // the cape's high collar
      k.add(
        loft(
          [
            { y: 1.68, rx: 0.2, rz: 0.17, z: -0.05 },
            { y: 1.56, rx: 0.15, rz: 0.13, z: -0.035 },
            { y: 1.455, rx: 0.115, rz: 0.1, z: -0.02 },
          ],
          { seg: 18, from: 1.35, to: Math.PI * 2 - 1.35 },
        ),
        L.lining === undefined ? L.trim : L.lining,
        {},
        o,
      );
    if (L.starstaff) {
      const X = -(B.sh + 0.075);
      k.add(PT.cyl(0.013, 0.013, 1.72, 8), 0xe4e8f2, { x: X, y: 0.86, z: 0.05 }, Object.assign({ gloss: 0.9 }, T.held));
      k.add(slab(starPts(0.13, 5, 0.42), 0.03), L.star, { x: X, y: 1.8, z: 0.05 }, Object.assign({ gloss: 0.9 }, T.held));
    }
    if (L.cat) {
      // on a cat: the glasses over a cat's round eyes, and what great hair there is, between the ears
      if (L.glasses !== undefined)
        for (const s of [-1, 1]) {
          const at = { x: s * 0.074, y: EYE_Y + 0.036, z: 0.178, ry: s * 0.2 };
          k.add(slab(starPts(0.078, 5, 0.55), 0.012), L.glasses, at, Object.assign({ edge: 0 }, T.head));
          k.add(slab(starPts(0.056, 5, 0.58), 0.02), 0x1c1a2a, at, Object.assign({ gloss: 0.9, ink: 0, edge: 0 }, T.head));
        }
      const R = { afro: 0.1, bigafro: 0.15, puffs: 0.08, crown: 0.09, flattop: 0.09 }[L.hairdo];
      if (R && !L.hatKind)
        k.add(ball(R, R * 0.92, R), L.hair, { y: EYE_Y + 0.13 + R * 0.75, z: -0.05 }, Object.assign({ gloss: 0 }, T.head));
    } else if (L.glasses !== undefined) {
      const y = L.glassesUp ? EYE_Y + 0.078 : EYE_Y + 0.001,
        z = L.glassesUp ? 0.102 : 0.1,
        rx = L.glassesUp ? -0.5 : 0;
      for (const s of [-1, 1]) {
        k.add(
          slab(starPts(0.044, 5, 0.5), 0.009),
          L.glasses,
          { x: s * 0.037, y, z, rx, ry: s * 0.16 },
          Object.assign({ edge: 0 }, T.head),
        );
        k.add(
          slab(starPts(0.03, 5, 0.52), 0.012),
          0x1c1a2a,
          { x: s * 0.037, y, z: z + 0.001, rx, ry: s * 0.16 },
          Object.assign({ gloss: 0.9, ink: 0, edge: 0 }, T.head),
        );
        if (!L.glassesUp)
          k.add(PT.box(0.004, 0.007, 0.1), L.glasses, { x: s * 0.079, y, z: 0.048 }, Object.assign({ ink: 0 }, T.head));
      }
      k.add(PT.box(0.02, 0.007, 0.007), L.glasses, { y, z }, Object.assign({ ink: 0 }, T.head));
    }
  },
};

/* ---------- hats and hair of their own; T: { shell, hairline } from people.js ---------- */
const HATS_OF = {
  // a close cap of linen, turned back from the face
  coif(k, c, L, o) {
    const y = EYE_Y + 0.03;
    k.add(
      sculpt(18, 9, (a, b, z) => [a * 0.093, (b > 0 ? b * 0.108 : b * 0.07) + (z < 0 ? 0 : 0.012), z * 0.105 - 0.024]),
      c,
      { y },
      o,
    );
    k.add(
      loft(
        [
          { y: 0.03, rx: 0.105, rz: 0.125 },
          { y: 0, rx: 0.098, rz: 0.118 },
          { y: -0.02, rx: 0.1, rz: 0.12 },
        ],
        { seg: 20, from: -1.7, to: 1.7 },
      ),
      c,
      { y: y + 0.045, z: -0.016, rx: -0.42 },
      Object.assign({ edge: 0 }, o),
    );
  },
  // a bonnet with two starched wings
  wings(k, c, L, o) {
    HATS_OF.coif(k, c, L, o);
    for (const s of [-1, 1])
      k.add(
        loft(
          [
            { y: 0.09, rx: 0.02, rz: 0.03, x: s * 0.17, z: -0.03 },
            { y: 0.075, rx: 0.055, rz: 0.075, x: s * 0.145, z: -0.03 },
            { y: 0.01, rx: 0.04, rz: 0.1, x: s * 0.105, z: -0.02 },
            { y: -0.06, rx: 0.012, rz: 0.06, x: s * 0.09, z: -0.02 },
          ],
          { seg: 12, top: true, bottom: true },
        ),
        c,
        { y: EYE_Y + 0.05 },
        o,
      );
  },
  // broad, flat and soft, with a feather
  flatcap(k, c, L, o) {
    const y = EYE_Y + 0.075;
    k.add(
      loft(
        [
          { y: y + 0.055, rx: 0.02, rz: 0.02, z: -0.02 },
          { y: y + 0.052, rx: 0.12, rz: 0.125, z: -0.018 },
          { y: y + 0.03, rx: 0.15, rz: 0.158, z: -0.014 },
          { y: y + 0.008, rx: 0.135, rz: 0.145, z: -0.012 },
          { y: y - 0.004, rx: 0.088, rz: 0.106, z: -0.01 },
          { y: y - 0.028, rx: 0.088, rz: 0.106, z: -0.01 },
        ],
        { seg: 22, top: true, fold: (a, t) => 1 + 0.02 * Math.sin(a * 8) * (t > 0.2 && t < 0.7 ? 1 : 0) },
      ),
      c,
      { rz: 0.09 },
      o,
    );
    k.add(
      tube(
        [
          [0.06, y + 0.03, 0.1, 0.004],
          [0.14, y + 0.09, 0.04, 0.02],
          [0.2, y + 0.11, -0.08, 0.022],
          [0.22, y + 0.07, -0.2, 0.004],
        ],
        { seg: 6, smooth: 2, flat: 0.35 },
      ),
      L.trim,
      {},
      o,
    );
  },
  // tall felt with a buckled band
  tall(k, c, L, o) {
    const y = EYE_Y + 0.066;
    k.add(
      loft(
        [
          { y: y + 0.2, rx: 0.068, rz: 0.075, z: -0.014 },
          { y: y + 0.01, rx: 0.09, rz: 0.108, z: -0.01 },
          { y: y - 0.004, rx: 0.165, rz: 0.18, z: -0.006 },
          { y: y - 0.014, rx: 0.165, rz: 0.18, z: -0.006 },
          { y: y - 0.006, rx: 0.088, rz: 0.105, z: -0.01 },
        ],
        { seg: 22, top: true },
      ),
      c,
      {},
      o,
    );
    k.add(
      loft(
        [
          { y: y + 0.05, rx: 0.088, rz: 0.104, z: -0.01 },
          { y: y + 0.012, rx: 0.0935, rz: 0.1115, z: -0.01 },
        ],
        { seg: 20 },
      ),
      L.trim,
      {},
      o,
    );
  },
  // a round helmet pushed back, its visor up
  bubble(k, c, L, o) {
    const y = EYE_Y + 0.02;
    k.add(
      sculpt(22, 12, (a, b, z) => [a * 0.125, b * 0.135 + 0.02, z > 0.45 ? 0.045 : z * 0.14 - 0.018]),
      0xe4e8f2,
      { y },
      Object.assign({}, o, { gloss: 0.9 }),
    );
    k.add(
      loft(
        [
          { y: 0.05, rx: 0.13, rz: 0.142 },
          { y: -0.02, rx: 0.13, rz: 0.142 },
        ],
        { seg: 16, from: -1.2, to: 1.2 },
      ),
      L.trim,
      { y: y + 0.115, z: -0.012, rx: -0.5 },
      Object.assign({}, o, { gloss: 0.9 }),
    );
  },
};
const ball = (rx, ry, rz) =>
  sculpt(20, 12, (a, b, z) => {
    const q = 1 + 0.035 * Math.sin(a * 9 + b * 7) * Math.sin(z * 8 + b * 5);
    return [a * rx * q, b * ry * q, z * rz * q];
  });
const HAIR_OF = {
  afro: (k, L, o, T) => round(k, L, o, T, 0.152),
  bigafro: (k, L, o, T) => round(k, L, o, T, 0.208),
  // two round puffs, and the parting between them
  puffs(k, L, o, T) {
    halo(k, L, o, T, 0.012);
    for (const s of [-1, 1]) k.add(ball(0.078, 0.078, 0.078), L.hair, { x: s * 0.088, y: EYE_Y + 0.135, z: -0.035 }, o);
    for (const s of [-1, 1]) k.add(PT.ball(0.022, 8, 6), L.trim, { x: s * 0.052, y: EYE_Y + 0.098, z: -0.01 }, o);
  },
  flattop(k, L, o, T) {
    halo(k, L, o, T, 0.013);
    k.add(
      loft(
        [
          { y: 0.115, rx: 0.098, rz: 0.108, n: 2.8 },
          { y: 0.06, rx: 0.092, rz: 0.106, n: 2.6 },
          { y: -0.02, rx: 0.079, rz: 0.098, n: 2.3 },
        ],
        { seg: 20, top: true },
      ),
      L.hair,
      { y: EYE_Y + 0.1, z: -0.006 },
      o,
    );
  },
  // wound up high in a bright cloth
  crown(k, L, o, T) {
    halo(k, L, o, T, 0.014);
    k.add(ball(0.095, 0.115, 0.1), L.hair, { y: EYE_Y + 0.185, z: -0.045 }, o);
    for (let i = 0; i < 2; i++)
      k.add(
        loft(
          [
            { y: 0.03, rx: 0.088, rz: 0.1 },
            { y: 0.015, rx: 0.098, rz: 0.112 },
            { y: 0, rx: 0.09, rz: 0.104 },
          ],
          { seg: 18 },
        ),
        i ? L.trim : L.cloth,
        { y: EYE_Y + 0.066 + i * 0.026, z: -0.014 - i * 0.012, rx: -0.2 },
        o,
      );
  },
};
// a great round head of hair, R across the middle to its edge, open at the face
function round(k, L, o, T, R) {
  halo(k, L, o, T, 0.016);
  const up = 0.03 + (R - 0.15) * 0.55;
  k.add(
    sculpt(26, 18, (a, b, z) => {
      const q = R * (1 + 0.022 * Math.sin(a * 13 + b * 9) * Math.sin(z * 12 + b * 7)),
        y = b * q * 0.97 + up,
        // over the brow it stands out; beside and below it is held back behind the temples
        open = y > 0.07 ? 0.075 + (y - 0.07) * 1.3 : 0.075 - (0.07 - y) * 1.6 * Math.max(0, 1 - (Math.abs(a * q) / 0.17) ** 4);
      return [a * q, y, Math.min(z * q - 0.03, Math.max(-0.02, open) + (Math.abs(a * q) > 0.1 ? 0.02 : 0))];
    }),
    L.hair,
    { y: EYE_Y },
    Object.assign({}, o, { gloss: 0 }),
  );
  if (L.band) {
    const g = 0.014;
    k.add(
      loft(
        [
          { y: 0.016, rx: 0.078 + g, rz: 0.094 + g },
          { y: -0.016, rx: 0.078 + g, rz: 0.095 + g },
        ],
        { seg: 16, from: -1.15, to: 1.15 },
      ),
      L.band,
      { y: EYE_Y + 0.062, z: -0.004 },
      o,
    );
  }
}
// hair standing out all round the head, t thick, soft at its edge
function halo(k, L, o, T, t) {
  k.add(
    T.shell(
      (a, y) => y - T.hairline(a, 0.004),
      (a, y) => {
        const face = Math.max(0, Math.cos(a)) * Math.max(0, 1 - (y + 0.02) / 0.13);
        return t * (1 - 0.55 * face) * (1 + 0.05 * Math.sin(a * 11 + y * 70) * Math.sin(y * 90 + a * 5));
      },
      { y0: 0.121, y1: -0.088, seg: 34 },
    ),
    L.hair,
    { y: EYE_Y },
    Object.assign({}, o, { gloss: 0 }),
  );
}

Object.assign(HAIR_OF, DAY_HAIR, DOME_HAIR);
Object.assign(HATS_OF, DOME_HATS, CURVE_HATS, FINDER_HATS);
const WEAR = { burghers, afronauts, daykeepers, domes, curves, finders };
const num = (c) => parseInt(String(c).slice(1), 16);
/* Dress a rolled look as folk ({ body, palette }) do. pal: the palette's entry in content/folk.js. */
function wear(L, r, what, body, pal) {
  const W = WEAR[body];
  if (!W || what === 'foe' || what === 'foelead' || what === 'cult' || what === 'cultlead') return;
  const C = { cloth: pal.cloth.map(num), metal: num(pal.metal || '#d0a040'), light: num(pal.light) },
    i = Math.floor(r(48) * C.cloth.length) % C.cloth.length,
    j = (i + 1 + Math.floor(r(49) * (C.cloth.length - 1))) % C.cloth.length;
  L.wear = body;
  L.cloth = C.cloth[i];
  L.trim = C.cloth[j];
  W.dress(L, r, what, C);
}
export { HAIR_OF, HATS_OF, WEAR, wear };
