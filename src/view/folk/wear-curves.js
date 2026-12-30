/* What the curve-builders wear (commission 15; see wear.js): smocks the colour of plaster whose hems go up and down like water,
   with sherds of tile sewn along them; a rolled cloth wound about the shoulders; caps like mushrooms, and for the eldest a tall one that
   winds up to a point with a fruit on it; and always a trowel in the belt, in case. */
import * as THREE from 'three';
import { P as PT, raw } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';

const EYE_Y = 1.638,
  PLASTER = [0xe8dcc2, 0xdccba8, 0xf0e8d6, 0xd2bc98];
const mixN = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const pickOf = (r) => (n, l) => l[Math.floor(r(n) * l.length) % l.length];
const curves = {
  dress(L, r, what, C) {
    const pick = pickOf(r),
      apron = L.outfit === 'apron';
    L.sherds = C.cloth.slice(0, 4);
    const strong = L.cloth;
    L.smock = r(51) < 0.6 ? pick(52, PLASTER) : mixN(strong, 0xe8dcc2, 0.25);
    L.roll = r(51) < 0.6 ? strong : L.trim;
    L.cloth = L.smock;
    L.sleeve = r(53) < 0.5 ? L.smock : mixN(L.trim, 0x000000, 0.1);
    L.legs = mixN(strong, 0x4a3a30, 0.55);
    L.shoes = 1;
    L.boot = 0x7a5636;
    if (!apron) L.outfit = L.bust && r(54) < 0.5 ? 'robe' : 'plain';
    if (what === 'elder') L.outfit = 'robe';
    L.wavy = apron ? 0 : what === 'elder' ? 0.5 : L.outfit === 'robe' ? 0.62 : 0.72 + r(55) * 0.12;
    L.cloak = L.stole = L.scarf = L.puffs = L.ruff = 0;
    L.wound = what === 'child' ? 0 : r(56) < 0.75 ? 1 : 0;
    L.hatKind = what === 'elder' ? 'whorl' : r(57) < 0.62 ? 'mushroom' : 0;
    L.hat = pick(58, C.cloth);
    if (L.hat === L.roll) L.hat = L.trim;
    L.belted = what === 'child' || apron ? 0 : 1;
    L.trowel = L.belted;
    if (!L.bust && what !== 'child' && !L.beard && r(59) < 0.45) L.beard = 2;
    if (what === 'elder') L.staff = 1;
    L.satchel = 0; // (its strap would lie under the smock)
  },
  on(k, L, B, T) {
    const o = { bone: 0, edge: 0 },
      wave = (a) => 0.045 * Math.sin(a * 4 + 0.7) + 0.022 * Math.sin(a * 7);
    if (L.wavy) {
      const hem = L.wavy,
        out = (1 - hem) * 0.16,
        top = [
          { y: 1.47, rx: 0.088, rz: 0.08, z: -0.01 },
          { y: 1.435, rx: B.sh * 0.86 + 0.02, rz: 0.106, z: -0.01, n: 2.2 },
          { y: 1.36, rx: B.sh + 0.042, rz: 0.134, z: -0.004, n: 2.3 },
          { y: 1.1, rx: B.sh + 0.03, rz: 0.152, z: 0.002, n: 2.2 },
        ],
        low = { y: hem, rx: B.sh + 0.07 + out, rz: 0.188 + out, z: 0.002, n: 2.1 },
        seg = Q.lite ? 14 : 28,
        g = loft([...top, { ...low, y: hem + 0.16, rx: low.rx * 0.97, rz: low.rz * 0.97 }, low], { seg, exact: true, fold: (a, t) => 1 + 0.05 * t * t * Math.sin(a * 4 + 0.7) }), // prettier-ignore
        p = g.attributes.position;
      // the hem goes up and down
      for (let i = p.count - seg; i < p.count; i++) p.setY(i, p.getY(i) + wave(Math.atan2(p.getX(i), p.getZ(i))));
      k.add(g, L.smock, {}, o);
      // sherds along it, no two of a size
      const n = Q.lite ? 7 : 17;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          e = 2 / 2.1,
          s = Math.sin(a),
          c = Math.cos(a),
          f = (1 + 0.05 * Math.sin(a * 4 + 0.7)) * 1.004,
          w = 0.034 + 0.012 * Math.sin(i * 2.7);
        k.add(raw(new THREE.CircleGeometry(w, 4 + (i % 3))), L.sherds[i % L.sherds.length], { x: Math.sign(s) * Math.abs(s) ** e * low.rx * 0.985 * f, y: hem + 0.075 + wave(a) * 0.8, z: 0.004 + Math.sign(c) * Math.abs(c) ** e * low.rz * 0.985 * f, ry: a, rz: i * 1.3 }, Object.assign({ ink: 0 }, o)); // prettier-ignore
      }
    }
    if (L.wound) {
      // a rolled cloth round the shoulders, its end thrown over one of them
      const w = B.sh;
      k.add(tube([[w * 0.5, 1.47, 0.09, 0.04], [0.02, 1.41, 0.135, 0.05], [-w * 0.62, 1.455, 0.075, 0.048], [-w * 0.6, 1.49, -0.06, 0.046], [0, 1.48, -0.13, 0.046], [w * 0.62, 1.485, -0.05, 0.046], [w * 0.5, 1.47, 0.09, 0.04]], { seg: 8, smooth: 2 }), L.roll, {}, o); // prettier-ignore
      k.add(tube([[w * 0.5, 1.47, 0.1, 0.045], [w * 0.62, 1.32, 0.15, 0.05], [w * 0.5, 1.16, 0.168, 0.04], [w * 0.6, 1.02, 0.18, 0.055]], { seg: 7, smooth: 2, flat: 0.5 }), L.roll, {}, o); // prettier-ignore
    }
    if (L.trowel && !Q.lite) {
      const at = { x: -B.sh * 0.72, z: 0.13, rz: 0.25, ry: -0.5 };
      k.add(PT.cyl(0.015, 0.018, 0.1, 6), 0x9a6a3a, { ...at, y: 1.06 }, o);
      k.add(raw(new THREE.ConeGeometry(0.05, 0.13, 4)).scale(1, 1, 0.16), 0xb9bdc2, { ...at, y: 0.93, x: at.x + 0.03, rx: Math.PI }, Object.assign({ gloss: 0.8 }, o)); // prettier-ignore
    }
  },
};
const HATS = {
  // broad and soft, higher on one side, spotted
  mushroom(k, c, L, o) {
    const y = EYE_Y + 0.07,
      tip = 0.1, // worn a little to one side
      s = Object.assign({}, o, { edge: 0 });
    k.add(
      loft(
        [
          { y: 0.13, rx: 0.015, rz: 0.015, z: -0.02 },
          { y: 0.12, rx: 0.075, rz: 0.08, z: -0.02 },
          { y: 0.075, rx: 0.14, rz: 0.15, z: -0.016 },
          { y: 0.015, rx: 0.176, rz: 0.186, z: -0.012 },
          { y: -0.01, rx: 0.17, rz: 0.18, z: -0.012 },
          { y: 0.004, rx: 0.088, rz: 0.106, z: -0.01 },
          { y: -0.024, rx: 0.088, rz: 0.106, z: -0.01 },
        ],
        { seg: 20, top: true, fold: (a, t) => 1 + 0.05 * Math.sin(a * 5) * (t > 0.3 && t < 0.75 ? 1 : 0) },
      ),
      c,
      { y, rz: tip },
      s,
    );
    const dots = L.sherds || [0xf4ecd8];
    for (let i = 0; i < (Q.lite ? 3 : 8); i++) {
      const a = i * 2.4,
        q = i < 3 ? 0.07 : 0.125;
      k.add(sculpt(6, 4, (p, r, d) => [p * 0.021, Math.max(-0.2, r) * 0.012, d * 0.021]), dots[i % dots.length], { x: Math.sin(a) * q - 0.012, y: y + (i < 3 ? 0.122 : 0.083) + Math.sin(a) * q * tip, z: Math.cos(a) * q - 0.016, rx: Math.cos(a) * (i < 3 ? 0.4 : 0.8), rz: -Math.sin(a) * (i < 3 ? 0.4 : 0.8) }, Object.assign({ ink: 0 }, s)); // prettier-ignore
    }
  },
  // tall, wound round and round, a fruit at the top
  whorl(k, c, L, o) {
    const y = EYE_Y + 0.055,
      s = Object.assign({}, o, { edge: 0 }),
      n = Q.lite ? 14 : 30,
      pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = t * Math.PI * 2 * 4,
        q = 0.082 * (1 - t) ** 0.8 + 0.004;
      pts.push([Math.sin(a) * q, y + 0.02 + t * 0.3, Math.cos(a) * q * 1.15 - 0.012 - t * 0.05, 0.034 * (1 - t * 0.55)]);
    }
    k.add(tube(pts, { seg: 7 }), c, {}, s);
    k.add(loft([{ y: 0.25, r: 0.012 }, { y: 0.02, rx: 0.078, rz: 0.092 }, { y: -0.02, rx: 0.086, rz: 0.103 }], { seg: 14 }), mixN(c, 0x000000, 0.15), { y: y + 0.02, z: -0.012 }, s); // prettier-ignore
    k.add(
      sculpt(8, 6, (a, b, d) => [a * 0.034, b * 0.04, d * 0.034]),
      (L.sherds || [0xd84a3a])[0],
      { y: y + 0.36, z: -0.065 },
      s,
    );
  },
};
export { HATS, curves };
