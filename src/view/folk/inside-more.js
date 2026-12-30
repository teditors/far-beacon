/* The rooms of the three peoples of commission 15: entries for INSIDE (inside.js says what each part is). */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q, lookOn } from '../quality.js';
import { mix, tone } from './colour.js';
import { grid, sculpt, tube } from '../shape.js';

const flat = { edge: 0, ink: 0 };
const CEIL = 2.9;
const tuft = (w, h, d) =>
  sculpt(7, 4, (a, b, c) => [a * w * 0.5, Math.max(-0.1, b) * h * (1 + 0.18 * Math.sin(a * 5 + c * 7)), c * d * 0.5]);
const ROOMS = {
  // smooth walls that round over into the ceiling, a shelf of growing things all the way round, a mossy floor
  domes(I) {
    const { C, L } = I,
      pale = C.id === 'neon' ? mix('#c8d0e0', C.wall, 0.45) : mix('#f4f5ee', C.wall, 0.14),
      soft = tone(pale, 0.9),
      green = (i) => {
        const g = ['#4d8a48', '#6fa24a', '#3c7a58'][i % 3];
        return C.id === 'chalk' ? mix(g, '#6a6e6a', 0.55) : C.id === 'neon' ? mix(g, '#12e0c8', 0.4) : g;
      };
    return {
      wall: 'plaster',
      wcol: pale,
      floor: 'stone',
      fcol: mix(mix(L.stone, pale, 0.5), green(0), 0.18),
      ceil: 'plaster',
      ccol: tone(pale, 0.97),
      beam: null,
      frame: soft,
      trim: tone(pale, 0.75),
      curtain: null,
      wallOn(put, k, len, low) {
        // the corner over the wall is filled in round
        put(k.wood, raw(P.cyl(0.2, 0.2, len, 10)).rotateZ(Math.PI / 2), tone(pale, 0.98), 0, CEIL - 0.06, 0.02, null, {
          edge: 0,
        });
        if (len < 0.5) return;
        const y = low ? 2.18 : 2.5;
        put(k.wood, raw(P.cyl(0.07, 0.07, len, 7)).rotateZ(Math.PI / 2), soft, 0, y - 0.1, 0.1, null, { edge: 0 });
        const n = Math.max(1, Math.round(len / (I.lite ? 0.8 : 0.34)));
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * len,
            j = Math.round(Math.abs(x * 13 + len * 7));
          put(k.wood, tuft(0.38, 0.2 + (j % 3) * 0.06, 0.24), green(j), x, y - 0.04, 0.1, null, flat);
          // some of it hangs
          if (!I.lite && j % 2) put(k.wood, P.cone(0.05, 0.3 + (j % 5) * 0.09, 5), green(j + 1), x, y - 0.24 - (j % 5) * 0.045, 0.13, { rx: Math.PI }, flat); // prettier-ignore
        }
      },
      windowOn(put, k, q) {
        // six sides, and the leaves of the bed outside against it
        put(k.pane, raw(new THREE.CircleGeometry(0.5, 6, Math.PI / 6)), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
        put(k.wood, raw(new THREE.TorusGeometry(0.52, 0.06, 6, 6)).rotateZ(Math.PI / 6), soft, 0, q.y, 0.03, null, { edge: 0 });
        for (let i = 0; i < 3; i++) put(k.wood, P.box(0.03, 1, 0.03), soft, 0, q.y, 0.02, { rz: (i * Math.PI) / 3 }, flat);
      },
      over(put, k) {
        put(k.glow, P.ball(0.07, 8, 6), mix('#d8f8c0', C.light, 0.25), 0, 2.42, 0.1, null, flat);
        put(k.wood, raw(new THREE.TorusGeometry(0.13, 0.03, 6, 16)), soft, 0, 2.42, 0.06, null, flat);
      },
      ceiling(k, w, d, cx, cz) {
        // a round eye of light in the middle, a ring of leaves about it
        const r = Math.min(0.9, Math.min(w, d) * 0.28);
        k.glow.add(P.cyl(r, r, 0.04, 6), mix('#f2fbe8', C.light, 0.12), { x: cx, y: CEIL - 0.03, z: cz }, flat);
        k.wood.add(
          raw(new THREE.TorusGeometry(r + 0.05, 0.08, 6, 6)).rotateX(Math.PI / 2),
          soft,
          { x: cx, y: CEIL - 0.04, z: cz },
          { edge: 0 },
        );
        for (let i = 0; i < 3; i++)
          k.wood.add(P.box(r * 2, 0.03, 0.05), soft, { x: cx, y: CEIL - 0.06, z: cz, ry: (i * Math.PI) / 3 + Math.PI / 6 }, flat);
      },
      below(k, w, d, cx, cz) {
        // a round mat, as soft as moss
        const r = Math.min(1.9, Math.min(w, d) * 0.4);
        k.cloth.add(
          raw(new THREE.CircleGeometry(r, 28)).rotateX(-Math.PI / 2),
          mix(green(1), pale, 0.45),
          { x: cx, y: 0.092, z: cz },
          flat,
        );
        k.cloth.add(
          raw(new THREE.CircleGeometry(r * 0.72, 28)).rotateX(-Math.PI / 2),
          mix(green(1), pale, 0.62),
          { x: cx, y: 0.096, z: cz },
          flat,
        );
      },
    };
  },
  // walls that go in and out, tile to the knee in a wave, ribs like a whale's over one's head
  curves(I) {
    const { C, L } = I,
      sand = C.id === 'neon' ? mix(C.wall, '#c8c0e0', 0.3) : mix('#f3e8d2', C.wall, 0.3),
      bone = tone(sand, 0.9),
      tile = (i) => (C.id === 'chalk' || C.id === 'neon' ? C.cloth[i % C.cloth.length] : mix(C.cloth[i % C.cloth.length], ['#1f8a94', '#3f9a5a', '#e2a63a', '#2f62a8'][i % 4], 0.4)); // prettier-ignore
    return {
      wall: 'plaster',
      wcol: sand,
      floor: 'stone',
      fcol: mix(L.stone, sand, 0.6),
      ceil: 'plaster',
      ccol: tone(sand, 0.98),
      beam: null,
      frame: bone,
      trim: tone(tile(0), 0.85),
      curtain: C.cloth[2 % C.cloth.length],
      wallOn(put, k, len, low) {
        const n = Math.max(2, Math.round(len / (I.lite ? 0.8 : 0.32))),
          wave = (x) => 0.05 * Math.sin(x * 2.3 + len);
        if (low) {
          // broken tile, each piece a plate of its own
          const g = 0.17,
            across = Math.max(1, Math.round(len / g));
          put(k.cloth, grid(2, n, false, (r, c) => { const x = (c / n - 0.5) * len; return [x, r ? 0.08 : 0.74 + wave(x) * 2.2, 0.012]; }), '#efe8d8', 0, 0, 0, null, flat); // prettier-ignore
          if (!I.lite)
            for (let i = 0; i < across; i++)
              for (let j = 0; j < 4; j++) {
                const x = ((i + 0.5 + 0.2 * Math.sin(j * 5 + i * 3)) / across - 0.5) * (len - 0.05),
                  q = Math.abs(Math.sin(i * 12.9 + j * 7.7)) * 4;
                put(k.cloth, raw(new THREE.CircleGeometry(0.083 + 0.012 * Math.sin(i * 3 + j), 4 + (i + j) % 3, q)), q < 0.5 ? '#fbf6ea' : tone(tile(q > 3.4 ? 1 : 0), 0.85 + q * 0.08), x, 0.16 + j * 0.155 + wave(x) * (1 + j * 0.35), 0.018, null, flat); // prettier-ignore
              }
        }
        if (len < 0.5) return;
        // a rib along the top that swells and thins
        put(k.wood, tube(Array.from({ length: n + 1 }, (_, i) => [(i / n - 0.5) * len, CEIL - 0.13 + wave(i) * 0.7, 0.03, 0.12 + 0.03 * Math.sin(i * 1.4)]), { seg: 6 }), bone, 0, 0, 0, null, { edge: 0 }); // prettier-ignore
      },
      windowOn(put, k, q) {
        const w = q.w * 0.94,
          h = q.h * 0.98;
        put(k.pane, raw(new THREE.CircleGeometry(0.5, 20)).scale(w, h, 1), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
        put(k.wood, raw(new THREE.TorusGeometry(0.52, 0.075, 6, 18)).scale(w, h, 1.4), bone, 0, q.y, 0.03, null, { edge: 0 });
        put(k.wood, tube([[0, h / 2, 0.03, 0.06], [0.03, 0, 0.04, 0.025], [0, -h / 2, 0.03, 0.06]], { seg: 6, smooth: 2 }), bone, 0, q.y, 0, null, flat); // prettier-ignore
        if (!I.lite)
          for (const s of [-1, 1]) put(k.cloth, raw(new THREE.CircleGeometry(0.08, 8)).scale(1, 1.5, 1), ['#e8a04a', '#5a9ac0'][s > 0 ? 1 : 0], s * w * 0.27, q.y + h * 0.2, 0.012, null, flat); // prettier-ignore
      },
      over(put, k) {
        for (let i = 0; i < 5; i++) put(k.cloth, raw(new THREE.CircleGeometry(0.075, 5)), tile(i), (i - 2) * 0.17, 2.42 + 0.09 * Math.cos((i - 2) * 0.9), 0.03, { rz: i }, flat); // prettier-ignore
      },
      ceiling(k, w, d, cx, cz) {
        // ribs across, each bent its own way, all meeting nowhere in particular
        const long = w > d,
          l = long ? w : d,
          s = long ? d : w,
          n = Math.max(2, Math.round(l / 1.1));
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) / n - 0.5) * l,
            b = 0.22 * Math.sin(i * 2.2),
            at = (t) => [u + b * Math.sin((t + 0.5) * Math.PI), CEIL - 0.04 - 0.26 * (2 * t) ** 4, t * s],
            pts = [-0.5, -0.38, -0.2, 0, 0.2, 0.38, 0.5].map((t) => [...at(t), 0.055 + 0.05 * Math.abs(t)]);
          k.wood.add(tube(pts.map(([a, y, c, r]) => (long ? [cx + a, y, cz + c, r] : [cx + c, y, cz + a, r])), { seg: 6, smooth: 1 }), bone, {}, { edge: 0 }); // prettier-ignore
        }
      },
      below(k, w, d, cx, cz) {
        // a whorl of tile in the floor
        const r = Math.min(1.9, Math.min(w, d) * 0.4),
          n = 44;
        k.cloth.add(grid(n + 1, 1, false, (i, c) => {
          const t = i / n,
            a = t * Math.PI * 5,
            q = r * (0.08 + 0.86 * t) + (c ? 0.075 : -0.075);
          return [cx + Math.cos(a) * q, 0.094, cz + Math.sin(a) * q];
        }), tile(0), {}, flat); // prettier-ignore
      },
    };
  },
  // panels of old doors, shelves with everything in jars, sailcloth overhead, rugs on rugs
  finders(I) {
    const { C, L } = I,
      wood = C.id === 'neon' ? mix(L.wood, '#6a5a9a', 0.5) : mix(L.wood, '#c89a62', 0.45),
      cloth = (i) => C.cloth[((i % C.cloth.length) + C.cloth.length) % C.cloth.length];
    return {
      wall: 'grain',
      wcol: mix(wood, C.wall, 0.45),
      floor: 'wood',
      fcol: tone(wood, 1.05),
      ceil: 'wood',
      ccol: mix(wood, '#e0c090', 0.3),
      beam: tone(wood, 0.7),
      frame: cloth(1),
      trim: tone(wood, 0.75),
      curtain: cloth(3),
      wallOn(put, k, len, low) {
        if (len < 0.4) return;
        if (low) {
          // doors, one against the next, to the height of a hand
          const n = Math.max(1, Math.round(len / 0.72));
          for (let i = 0; i < n; i++) {
            const x = ((i + 0.5) / n - 0.5) * len,
              w = (len / n) * 0.96,
              h = 1.0 + ((i * 5 + Math.round(len * 3)) % 4) * 0.08,
              c = i % 3 === 1 ? wood : mix(cloth(i + Math.round(len * 2)), wood, 0.25);
            put(k.wood, P.box(w, h, 0.03), c, x, h / 2 + 0.07, -0.002, null, { along: true, uv: 1 });
            if (!I.lite) put(k.wood, P.box(w * 0.62, h * 0.5, 0.012), tone(c, 0.76), x, h * 0.52, 0.018, null, flat);
          }
        }
        const y = low ? 2.12 : 2.52;
        put(k.wood, P.box(len, 0.045, 0.2), tone(wood, 0.85), 0, y, 0.09, null, { along: true, edge: 0 });
        const m = Math.max(1, Math.round(len / (I.lite ? 0.7 : 0.27)));
        for (let i = 0; i < m; i++) {
          const x = ((i + 0.5) / m - 0.5) * len,
            j = Math.round(Math.abs(i * 7 + len * 13)),
            s = 0.055 + (j % 4) * 0.012,
            c = j % 4 ? cloth(j) : '#e8e2d0';
          put(k.wood, j % 3 ? P.cyl(s, s * 0.85, s * 2.7, 7) : P.box(s * 2.1, s * 1.8, s * 2), c, x, y + 0.02 + s * (j % 3 ? 1.35 : 0.9), 0.1, null, { ink: 0.4, edge: 0 }); // prettier-ignore
        }
      },
      windowOn(put, k, q) {
        // a different frame on every side
        put(k.pane, new THREE.PlaneGeometry(q.w, q.h), 0xffffff, 0, q.y, 0.006, null, { edge: 0 });
        put(k.wood, P.box(0.13, q.h + 0.24, 0.08), cloth(0), -(q.w / 2 + 0.05), q.y, 0.03, { rz: 0.02 }, { along: true });
        put(k.wood, P.box(0.09, q.h + 0.2, 0.1), wood, q.w / 2 + 0.03, q.y, 0.03, null, { along: true });
        put(k.wood, P.box(q.w + 0.34, 0.12, 0.1), cloth(2), 0, q.y + q.h / 2 + 0.05, 0.04, { rz: -0.015 }, { along: true });
        put(k.wood, P.box(q.w + 0.3, 0.07, 0.24), wood, 0, q.y - q.h / 2 - 0.03, 0.09, null, { along: true });
        put(k.wood, P.box(0.035, q.h, 0.03), wood, q.w * 0.16, q.y, 0.02, null, flat);
        put(k.wood, P.box(q.w, 0.035, 0.03), wood, 0, q.y + q.h * 0.14, 0.02, null, flat);
      },
      over(put, k) {
        // half a wheel
        put(k.wood, raw(new THREE.TorusGeometry(0.34, 0.035, 5, 12, Math.PI)), cloth(0), 0, 2.28, 0.05, null, flat);
        for (let i = 1; i < 5; i++) put(k.wood, raw(P.box(0.03, 0.32, 0.03)).translate(0, 0.16, 0), wood, 0, 2.28, 0.05, { rz: (i / 5 - 0.5) * Math.PI }, flat); // prettier-ignore
      },
      ceiling(k, w, d, cx, cz) {
        // strings of small flags across, corner to corner
        for (const s of [-1, 1])
          for (let i = 0, n = I.lite ? 5 : 11; i < n; i++) {
            const t = (i + 0.5) / n,
              x = cx + (t - 0.5) * w * 0.94,
              z = cz + s * (t - 0.5) * d * 0.94,
              y = CEIL - 0.12 - 0.28 * 4 * t * (1 - t),
              f = new THREE.Shape([new THREE.Vector2(-0.1, 0), new THREE.Vector2(0.1, 0), new THREE.Vector2(0, -0.2)]);
            k.cloth.add(
              raw(new THREE.ShapeGeometry(f)),
              cloth(i + (s > 0 ? 2 : 0)),
              { x, y, z, ry: -Math.atan2(s * d, w) },
              flat,
            );
          }
      },
      below(k, w, d, cx, cz) {
        // (commission 16) no two boards of their floor were the same thing before
        if (!Q.lite && lookOn('furnish')) {
          let x = -w / 2 + 0.04,
            i = Math.round(w * 7 + d * 5);
          while (x < w / 2 - 0.1) {
            const q = Math.min(w / 2 - x - 0.02, 0.17 + ((i * 7) % 5) * 0.05);
            let z = -d / 2 + 0.04;
            while (z < d / 2 - 0.1) {
              const l = Math.min(d / 2 - z - 0.02, 0.9 + ((i * 11) % 7) * 0.28),
                c = (i * 13) % 4 ? tone(wood, 0.84 + ((i * 3) % 6) * 0.06) : mix(cloth(i), wood, 0.62);
              k.wood.add(raw(new THREE.PlaneGeometry(q - 0.012, l - 0.012)).rotateX(-Math.PI / 2), c, { x: cx + x + q / 2, y: 0.0912, z: cz + z + l / 2 }, { uv: 0.8, edge: 0, ink: 0 }); // prettier-ignore
              z += l;
              i++;
            }
            x += q;
          }
        }
        // three rugs, each lying a little over the last
        const a = Math.min(3.2, w * 0.7),
          b = Math.min(2.4, d * 0.6);
        for (const [x, z, p, q, ry, i] of [
          [-0.2, 0.15, 0.8, 0.85, 0.12, 0],
          [0.28, -0.12, 0.66, 0.75, -0.2, 2],
          [0.02, 0.1, 0.42, 0.5, 0.35, 3],
        ]) {
          k.cloth.add(
            P.box(a * p, 0.006, b * q),
            cloth(i),
            { x: cx + x * a * 0.5, y: 0.09 + i * 0.003, z: cz + z * b, ry },
            flat,
          );
          k.cloth.add(P.box(a * p * 0.8, 0.006, b * q * 0.62), mix(cloth(i + 1), '#f0e4c8', 0.4), { x: cx + x * a * 0.5, y: 0.0915 + i * 0.003, z: cz + z * b, ry }, flat); // prettier-ignore
        }
      },
    };
  },
};
export { ROOMS };
