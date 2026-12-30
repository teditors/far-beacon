/* What the finders wear (commission 15; see wear.js): coats made of other coats, bright, whole and well sewn, with pockets on all
   sides and something looking out of each; a scarf that has been two scarves; and on the head whatever was the right size: a colander, a
   tea cosy, the lid of a pot, a straw hat with a spoon in its band. The one they listen to wears a coat to the ground and a lampshade. */
import * as THREE from 'three';
import { P as PT, raw } from '../kit.js';
import { loft, sculpt, tube } from '../shape.js';
import { Q } from '../quality.js';

const EYE_Y = 1.638;
const mixN = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const pickOf = (r) => (n, l) => l[Math.floor(r(n) * l.length) % l.length];
const finders = {
  dress(L, r, what, C) {
    const pick = pickOf(r),
      apron = L.outfit === 'apron',
      turn = Math.floor(r(50) * C.cloth.length);
    L.rags = C.cloth.map((_, i) => C.cloth[(i + turn) % C.cloth.length]);
    L.thread = mixN(L.rags[0], 0x2a221c, 0.6);
    if (!apron) L.outfit = L.bust && r(51) < 0.45 ? 'dress' : 'tunic';
    if (what === 'elder') L.outfit = 'robe';
    L.sleeve = L.rags[2 % L.rags.length];
    L.legs = mixN(L.rags[1 % L.rags.length], 0x3a3430, 0.55);
    L.shoes = 0;
    L.boot = 0x6a4a34;
    L.coat = apron || what === 'child' ? 0 : what === 'elder' ? 0.2 : 0.58 + r(52) * 0.22;
    L.shirt = L.rags[3 % L.rags.length];
    L.cloak = L.stole = L.ruff = 0;
    L.scarf = 0;
    L.wrapped = what === 'child' ? 0 : r(53) < 0.7 ? 1 : 0;
    L.hat = L.rags[1 % L.rags.length];
    L.hatKind = what === 'elder' ? 'shade' : r(54) < 0.72 ? pick(55, ['colander', 'cosy', 'potlid', 'straw']) : 0;
    L.belted = L.coat ? 0 : 1;
    L.satchel = L.coat ? 0 : 1; // (with that many pockets one needs no bag)
    if (what === 'elder') L.staff = 1;
    L.tone = L.rags[0];
  },
  on(k, L, B) {
    const o = { bone: 0, edge: 0 },
      no = Object.assign({ ink: 0 }, o),
      lite = Q.lite;
    if (L.coat) {
      const hem = L.coat,
        out = (1 - hem) * 0.13,
        g = 0.02,
        ring = (y, rx, rz, z, n) => ({ y, rx, rz, z, n }),
        body = [
          ring(1.47, 0.09, 0.082, -0.012),
          ring(1.435, B.sh * 0.88 + g, 0.106, -0.012, 2.2),
          ring(1.36, B.sh + 0.034 + g, 0.128, -0.006, 2.3),
          ring(1.1, B.sh + 0.02 + g, 0.147, 0, 2.2),
          ring(hem + 0.1, B.sh + 0.055 + g + out, 0.176 + out, 0, 2.1),
          ring(hem, B.sh + 0.06 + g + out, 0.18 + out, 0, 2.1),
        ],
        point = (a, y, more) => {
          // on the coat's outside at the angle a and the height y
          let i = 0;
          while (i < body.length - 2 && body[i + 1].y > y) i++;
          const p = body[i],
            q = body[i + 1],
            t = (p.y - y) / (p.y - q.y),
            m = (u, v) => u + (v - u) * t,
            e = 2 / 2.2,
            s = Math.sin(a),
            c = Math.cos(a);
          return { x: Math.sign(s) * Math.abs(s) ** e * (m(p.rx, q.rx) + more), y, z: m(p.z || 0, q.z || 0) + Math.sign(c) * Math.abs(c) ** e * (m(p.rz, q.rz) + more), ry: a }; // prettier-ignore
        };
      // open down the front, made in panels, each from another cloth
      const cuts = [0.2, 1.25, 2.2, 3.14, 4.08, 5.03, 6.08];
      for (let i = 0; i < 6; i++)
        k.add(
          loft(body, { seg: lite ? 3 : 5, exact: true, from: cuts[i], to: cuts[i + 1] }),
          L.rags[[0, 1, 2, 0, 3, 1][i] % L.rags.length],
          {},
          o,
        );
      // patches, and pockets with things in them
      if (!lite)
        for (const [
          a,
          y,
          s,
          i,
        ] of [[0.75, 1.24, 0.1, 3], [-0.95, 1.02, 0.12, 2], [2.7, 1.16, 0.15, 4], [3.7, 0.94, 0.12, 1], [1.7, 0.98, 0.1, 0]]) // prettier-ignore
          if (y - s > hem)
            k.add(
              raw(new THREE.PlaneGeometry(s, s * 1.1)),
              L.rags[i % L.rags.length],
              { ...point(a, y, 0.006), rz: 0.12 * Math.sin(i * 5) },
              no,
            );
      for (const [a, i] of [
        [0.7, 1],
        [-0.7, 3],
        [1.45, 2],
        [-1.5, 0],
      ]) {
        const y = Math.max(hem + 0.14, 0.93);
        k.add(PT.box(0.125, 0.13, 0.035), L.rags[i % L.rags.length], point(a, y, 0.012), o);
        if (lite) continue;
        k.add(PT.box(0.135, 0.028, 0.045), L.thread, point(a, y + 0.06, 0.012), no);
        // a spoon, a feather, a rolled paper, a sprig
        const p = point(a, y + 0.13, 0.008);
        if (i === 1) k.add(PT.box(0.014, 0.13, 0.01), 0xd8d8dc, p, no), k.add(PT.ball(0.026, 7, 5), 0xd8d8dc, { ...p, y: p.y + 0.075, sz: 0.4 }, no); // prettier-ignore
        if (i === 3) k.add(PT.cyl(0.016, 0.016, 0.14, 6), 0xf2ead6, { ...p, rz: 0.2 }, no);
        if (i === 2) k.add(raw(new THREE.ConeGeometry(0.022, 0.17, 5)), 0x5a9a6a, { ...p, y: p.y + 0.02, rz: -0.25 }, no);
      }
    }
    if (L.wrapped) {
      const a = L.rags[1 % L.rags.length],
        b = L.rags[3 % L.rags.length];
      k.add(
        raw(new THREE.TorusGeometry(0.092, 0.037, 7, lite ? 10 : 18)).rotateX(Math.PI / 2),
        a,
        { y: 1.488, z: 0.004, rx: 0.16 },
        o,
      );
      k.add(
        tube(
          [
            [0.05, 1.47, 0.11, 0.036],
            [0.09, 1.36, 0.156, 0.042],
            [0.07, 1.2, 0.172, 0.044],
          ],
          { seg: 6, smooth: 1, flat: 0.45 },
        ),
        a,
        {},
        o,
      );
      k.add(
        tube(
          [
            [0.07, 1.2, 0.173, 0.043],
            [0.1, 1.04, 0.18, 0.05],
          ],
          { seg: 6, flat: 0.45 },
        ),
        b,
        {},
        o,
      );
    }
  },
};
const HATS = {
  // holes and two handles
  colander(k, c, L, o) {
    const s = Object.assign({ gloss: 0.7 }, o, { edge: 0 }),
      y = EYE_Y + 0.062;
    k.add(loft([{ y: 0.115, r: 0.02 }, { y: 0.108, rx: 0.06, rz: 0.065 }, { y: 0.07, rx: 0.098, rz: 0.108 }, { y: 0, rx: 0.114, rz: 0.13 }, { y: -0.012, rx: 0.128, rz: 0.144 }], { seg: 18, top: true }), 0xcfd2d6, { y, z: -0.012 }, s); // prettier-ignore
    for (const e of [-1, 1])
      k.add(
        raw(new THREE.TorusGeometry(0.034, 0.009, 5, 9)).rotateX(Math.PI / 2),
        0xb8bcc2,
        { x: e * 0.15, y: y - 0.004, z: -0.012 },
        s,
      );
    if (!Q.lite)
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          t = 0.25 + (i % 3) * 0.24,
          h = 0.098 * (1 - t * t) + 0.01,
          q = 0.112 * Math.sqrt(1 - (h / 0.118) ** 2);
        k.add(
          PT.ball(0.008, 4, 3),
          0x5a5f66,
          { x: Math.sin(a) * q, y: y + h, z: Math.cos(a) * q * 1.12 - 0.012 },
          Object.assign({ ink: 0 }, s),
        );
      }
  },
  // a tea cosy, striped, with a bobble; the spout goes over one ear
  cosy(k, c, L, o) {
    const R = L.rags || [c, 0xf0e0c0, c],
      y = EYE_Y + 0.05,
      s = Object.assign({}, o, { edge: 0 });
    for (let i = 0; i < 4; i++) {
      const f = (t) => Math.sqrt(Math.max(0.02, 1 - (t / 1.02) ** 2.4));
      k.add(loft([{ y: (i + 1) * 0.042, rx: 0.104 * f((i + 1) / 4), rz: 0.121 * f((i + 1) / 4) }, { y: i * 0.042, rx: 0.106 * f(i / 4), rz: 0.123 * f(i / 4) }], { seg: 18, top: true }), R[i % 2 ? 1 : 0], { y, z: -0.012 }, s); // prettier-ignore
    }
    k.add(
      sculpt(8, 6, (a, b, d) => [a * 0.036, b * 0.036, d * 0.036]),
      R[2 % R.length],
      { y: y + 0.185, z: -0.012 },
      s,
    );
  },
  // the lid of a great pot, by its knob
  potlid(k, c, L, o) {
    const s = Object.assign({ gloss: 0.6 }, o, { edge: 0 }),
      y = EYE_Y + 0.085;
    k.add(loft([{ y: 0.05, r: 0.02 }, { y: 0.045, r: 0.08 }, { y: 0.008, r: 0.17 }, { y: -0.012, r: 0.178 }, { y: -0.002, rx: 0.09, rz: 0.105 }], { seg: 20, top: true }), c, { y, z: -0.01, rz: 0.08 }, s); // prettier-ignore
    k.add(PT.cyl(0.02, 0.014, 0.04, 8), 0x3a3430, { y: y + 0.07, z: -0.01 }, s);
    k.add(tube([[-0.1, -0.005, 0.03, 0.007], [-0.088, -0.11, 0.055, 0.007], [0, -0.198, 0.07, 0.007], [0.088, -0.11, 0.055, 0.007], [0.1, -0.005, 0.03, 0.007]], { seg: 4, smooth: 1 }), 0x5a4030, { y, z: 0 }, s); // prettier-ignore
  },
  // a lampshade, its fringe all round, a little askew
  shade(k, c, L, o) {
    const R = L.rags || [c, c],
      y = EYE_Y + 0.05,
      s = Object.assign({}, o, { edge: 0 }),
      n = Q.lite ? 6 : 8;
    for (let i = 0; i < n; i++)
      k.add(loft([{ y: 0.22, r: 0.07 }, { y: 0.1, r: 0.125 }, { y: 0, r: 0.2 }], { seg: 3, exact: true, from: (i / n) * 6.2832, to: ((i + 1) / n) * 6.2832 }), R[i % 2 ? 1 % R.length : 0], { y, z: -0.012, rx: -0.06 }, s); // prettier-ignore
    k.add(PT.cyl(0.07, 0.07, 0.012, 12), R[2 % R.length], { y: y + 0.222, z: -0.026 }, s);
    if (!Q.lite) for (let i = 0; i < 20; i++) k.add(PT.box(0.02, 0.035, 0.006), R[2 % R.length], { x: Math.sin(i * 0.314) * 0.198, y: y - 0.014 + Math.cos(i * 0.314) * 0.012, z: Math.cos(i * 0.314) * 0.198 - 0.012, ry: i * 0.314 }, Object.assign({ ink: 0 }, s)); // prettier-ignore
  },
};
export { HATS, finders };
