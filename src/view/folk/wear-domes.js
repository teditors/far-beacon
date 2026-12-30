/* What the dome people wear (commission 15; see wear.js): soft pale suits in layers, each a little shorter than the one under it,
   so that two or three quiet colours show at the hem; a deep round collar one can draw up over the mouth; a green leaf pinned
   where others wear a jewel; and on the back, often, a small bell of glass with a seedling in it. Nobody hurries. */
import * as THREE from 'three';
import { P as PT, raw, perched, warped } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';

const EYE_Y = 1.638,
  PALE = [0xeceee6, 0xdfe6e2, 0xe8e2d4, 0xd6dfe0];
const mixN = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const pickOf = (r) => (n, l) => l[Math.floor(r(n) * l.length) % l.length];
const domes = {
  dress(L, r, what, C) {
    const pick = pickOf(r),
      apron = L.outfit === 'apron',
      strong = L.cloth;
    L.leaf = C.metal === 0xd4d4da ? 0x5a605c : 0x5c9a4a;
    // pale over a quiet version of their colour
    L.cloth = pick(51, PALE);
    L.layers = [mixN(strong, 0xe8ebe4, 0.12), mixN(L.trim, 0xe8ebe4, 0.3)];
    L.trim = L.layers[0];
    if (!apron) L.outfit = what === 'elder' || L.bust || r(52) < 0.4 ? 'robe' : 'plain';
    L.suit = apron ? 1 : what === 'elder' ? 3 : 2;
    L.sleeve = L.cloth;
    L.legs = mixN(L.cloth, L.layers[1], 0.5);
    L.shoes = 1;
    L.boot = 0xb9bfbc;
    L.ruff = L.puffs = L.beard = L.stubble = L.scarf = L.stole = L.cloak = L.belted = 0;
    if (what !== 'elder' && r(53) < 0.35) L.beard = 0;
    L.high = what === 'child' ? 1 : r(54) < 0.6 ? 2 : 1; // the collar, up or down
    L.hairdo =
      what === 'elder' ? 'close' : L.bust ? pick(8, ['knot', 'close', 'knot', 'fringe']) : pick(8, ['close', 'close', 'fringe']);
    L.hatKind = what === 'elder' ? 0 : ['shop', 'inn'].includes(what) ? 0 : r(55) < 0.5 ? 'cowl' : 0;
    L.hat = L.cloth;
    L.sprig = what === 'elder' ? 0 : r(56) < 0.6 ? 1 : 0;
    L.wreath = what === 'elder' ? 1 : 0;
    L.seedling = what === 'elder' || (what !== 'child' && r(57) < 0.42) ? 1 : 0;
    if (!what) L.satchel = 0;
  },
  on(k, L, B, T) {
    const o = { bone: 0 },
      soft = Object.assign({ edge: 0 }, o),
      n = Q.lite ? Math.min(2, L.suit) : L.suit;
    // the layers: each shorter and wider than the one under it, cut round at the hem
    for (let i = 0; i < n; i++) {
      const hem = [0.44, 0.7, 1.0][i + (3 - Math.max(2, n))] || 1.0,
        g = 0.012 + i * 0.017,
        out = (1 - hem) * 0.17, // the lower the hem, the wider it stands: over the skirt of the robe
        c = i === n - 1 ? L.cloth : L.layers[i % 2];
      k.add(
        loft(
          [
            { y: 1.478, rx: 0.076 + g, rz: 0.07 + g, z: -0.01 },
            { y: 1.44, rx: B.sh * 0.86 + g, rz: 0.092 + g, z: -0.01, n: 2.2 },
            { y: 1.36, rx: B.sh + 0.03 + g, rz: 0.12 + g, z: -0.004, n: 2.3 },
            { y: 1.12, rx: B.sh + 0.022 + g, rz: 0.138 + g, z: 0.002, n: 2.2 },
            { y: hem + 0.06, rx: B.sh + 0.06 + g + out, rz: 0.176 + g + out, z: 0.002, n: 2.1 },
            { y: hem, rx: B.sh + 0.05 + g + out, rz: 0.167 + g + out, z: 0.002, n: 2.1 },
          ],
          { seg: Q.lite ? 14 : 24 },
        ),
        c,
        {},
        soft,
      );
    }
    // the collar: a deep soft ring, or two
    for (let i = 0; i < L.high; i++)
      k.add(
        raw(new THREE.TorusGeometry(0.083 + (L.high - 1 - i) * 0.017, 0.032, 7, Q.lite ? 12 : 20)).rotateX(Math.PI / 2),
        i ? L.layers[1] : L.layers[0],
        { y: 1.482 + i * 0.043, z: 0.002, rx: 0.12 },
        soft,
      );
    // a leaf, pinned
    if (!Q.lite) for (const e of [0, 1]) k.add(leafShape(0.052 - e * 0.012), e ? mixN(L.leaf, 0xffffff, 0.25) : L.leaf, { x: B.sh * 0.52 + e * 0.012, y: 1.345, z: 0.148 + e * 0.003, rz: -0.6 - e * 0.7 }, Object.assign({ ink: 0 }, soft)); // prettier-ignore
    if (L.seedling) {
      // a bell of glass on the back, and what grows in it
      const at = { y: 1.24, z: -0.235 };
      k.add(PT.cyl(0.075, 0.06, 0.07, 12), 0xf0f1ea, { y: at.y - 0.09, z: at.z }, soft);
      k.add(loft([{ y: 0.13, rx: 0.01, rz: 0.01 }, { y: 0.115, rx: 0.045, rz: 0.045 }, { y: 0.07, rx: 0.07, rz: 0.07 }, { y: -0.055, rx: 0.074, rz: 0.074 }], { seg: 12, top: true }), 0xa9d2c4, at, Object.assign({ gloss: 0.9 }, soft)); // prettier-ignore
      if (!Q.lite) for (let i = 0; i < 4; i++) k.add(leafShape(0.075), L.leaf, { x: Math.sin(i * 1.6) * 0.03, y: at.y - 0.03 + (i % 2) * 0.03, z: at.z - 0.076 + (i % 2) * 0.002, rz: (i - 1.5) * 0.7, ry: Math.PI }, Object.assign({ ink: 0 }, soft)); // prettier-ignore
      for (const s of [-1, 1])
        k.add(tube([[s * 0.05, 1.18, -0.2, 0.013], [s * 0.1, 1.4, -0.14, 0.013], [s * 0.1, 1.462, -0.02, 0.013], [s * 0.105, 1.36, 0.14, 0.013], [s * 0.13, 1.16, 0.12, 0.012]], { seg: 6, smooth: 1 }), L.layers[1], {}, soft); // prettier-ignore
    }
    if (L.wreath) {
      const ring = () => {
        for (let i = 0; i < (Q.lite ? 9 : 17); i++) {
          const a = (i / (Q.lite ? 9 : 17)) * Math.PI * 2;
          k.add(leafShape(0.085), i % 3 ? L.leaf : mixN(L.leaf, 0xe8f0c0, 0.35), { x: Math.sin(a) * 0.098, y: EYE_Y + 0.062 + (i % 2) * 0.012, z: Math.cos(a) * 0.115 - 0.01, ry: a, rz: i % 2 ? 0.7 : -0.7, rx: -0.35 }, Object.assign({ edge: 0 }, T.head)); // prettier-ignore
        }
      };
      if (L.cat) warped(perched, ring);
      else ring();
    } else if (L.sprig && !L.cat && !L.hatKind)
      for (const e of [0, 1]) k.add(leafShape(0.07 - e * 0.015), L.leaf, { x: 0.09, y: EYE_Y + 0.05 + e * 0.02, z: -0.01 - e * 0.02, ry: 1.3, rz: 0.5 + e * 0.5 }, Object.assign({ edge: 0 }, T.head)); // prettier-ignore
  },
};
const leafShape = (l) => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(l * 0.42, l * 0.45, 0, l);
  s.quadraticCurveTo(-l * 0.42, l * 0.45, 0, 0);
  return raw(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 4 }));
};
function cap(k, L, o, T, t, low) {
  k.add(
    T.shell(
      (a, y) => y - (low ? Math.max(T.hairline(a, 0), low(a)) : T.hairline(a, 0)),
      () => t,
      { y0: 0.121, y1: -0.088, seg: 30 },
    ),
    L.hair,
    { y: EYE_Y },
    o,
  );
}
const HAIR = {
  close: (k, L, o, T) => cap(k, L, o, T, 0.009),
  fringe: (k, L, o, T) => cap(k, L, o, T, 0.019, (a) => (Math.abs(a) < 0.9 ? 0.028 : -0.05)),
  knot(k, L, o, T) {
    cap(k, L, o, T, 0.012);
    k.add(
      sculpt(12, 8, (x, y, z) => [x * 0.045, y * 0.04, z * 0.045]),
      L.hair,
      { y: EYE_Y + 0.11, z: -0.09 },
      o,
    );
  },
};
const HATS = {
  // a soft round hood, close behind and open at the face
  cowl(k, c, L, o) {
    k.add(
      sculpt(20, 12, (a, b, z) => [a * 0.108, b * 0.128 + 0.018, z > 0.42 ? 0.052 : z * 0.136 - 0.012]),
      c,
      { y: EYE_Y + 0.012 },
      Object.assign({}, o, { edge: 0 }),
    );
    k.add(raw(new THREE.TorusGeometry(0.094, 0.018, 7, 20)).scale(1, 1.2, 1), L.layers ? L.layers[0] : c, { y: EYE_Y + 0.026, z: 0.05 }, Object.assign({}, o, { edge: 0 })); // prettier-ignore
  },
};
export { HAIR, HATS, domes };
