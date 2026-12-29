/* The impossible towns (commission 14): a people in a land it would never choose, and what it did about it, which nobody there
   finds strange. The words are in content/folk.js (`odd`), one entry for each such land; here is what one sees of it.
     ODD['<bones>:<land>'] = { town(T, tools), lean, plain } : town stands in for what the land puts into a town (lands.js) and
     returns true, or adds to it and returns false; lean: its houses are sinking (not the great building: that is straight);
     plain: its houses do without the land's fixes (fixes.js) */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { sculpt } from '../shape.js';
import { mix } from './colour.js';
import { raft } from './daykeepers-town.js';
import { ODD_MORE } from './odd-more.js';

const flat = { edge: 0, ink: 0 };
const disc = (w, d, n) => raw(new THREE.CircleGeometry(1, n || 12)).rotateX(-Math.PI / 2).scale(w, 1, d); // prettier-ignore
const ODD = {
  // it is sinking a little, each house its own way; nobody will discuss it
  'burghers:cold': {
    lean: true,
    town(T, { about }) {
      const { K } = T;
      // the ice, showing through the snow, and cracked
      about(T, Q.lite ? 8 : 26, false, (put, k) => {
        const w = 2 + (k % 4) * 0.6,
          d = 1.3 + (k % 3) * 0.5;
        put(K.plain, disc(w, d, 9), '#a9cfe2', 0, 0.14, 0, null, flat);
        put(K.plain, disc(w * 0.6, d * 0.5, 7), '#c8e4f0', w * 0.15, 0.148, -d * 0.2, null, flat);
        for (let i = 0; i < 4; i++) {
          const a = i * 1.7 + k;
          put(
            K.plain,
            P.box(w * 0.55, 0.01, 0.05),
            '#5f8ea8',
            Math.sin(a) * w * 0.3,
            0.155,
            Math.cos(a) * d * 0.35,
            { ry: a },
            flat,
          );
        }
      });
      return false;
    },
  },
  // the waste is swept: in rows, by size, with a number on each heap
  'burghers:hot': {
    plain: true,
    town(T, { along, yards }) {
      const { K, C, ts, W, at, c } = T,
        sand = '#e3c491';
      yards(T, mix(T.L.stone, '#ffffff', 0.12), 'cobble', 2.6);
      along(T, 7.5, 1.5, 2.15, (put, k) => {
        put(K.ground, P.cone(1.15, 1.35, 16), sand, 0, 0.78, 0, null, { uv: 2, edge: 0 });
        put(K.wood, P.cyl(0.02, 0.02, 0.9, 5), C.frame, 0, 1.8, 0);
        put(K.plain, P.box(0.34, 0.24, 0.02), '#f6f0de', 0.18, 2.1, 0, null, { ink: 0.6 });
        for (let i = 0; i <= k % 3; i++) put(K.plain, P.box(0.03, 0.14, 0.01), '#3a3436', 0.1 + i * 0.07, 2.1, 0.016, null, flat);
      });
      // the marks of the brooms, all one way
      if (Q.lite) return true;
      const near = 6.7 * ts,
        far = (W * ts) / 2;
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          for (let x = 2.5 * ts; x < far - 1; x += 0.8) {
            const z0 = x < near ? near : 2.5 * ts;
            K.plain.add(P.box(0.07, 0.012, far - z0 - 1), mix(sand, T.L.stone, 0.4), { x: at(c) + s * x, y: 0.135, z: at(c) + (t * (far + z0)) / 2 }, flat); // prettier-ignore
          }
      return true;
    },
  },
  // the canals are ice, the gardens are frozen fast in them, and the gardeners skate (skate.js)
  'daykeepers:cold': {
    town(T) {
      const { K, at, c, ts, W } = T;
      const o = at(c) - 1.56 * ts;
      for (let q = 7.6; q < W / 2 - 1; q += 1.9)
        for (const e of [-1, 1])
          for (const turned of [false, true]) {
            const a = at(c) + e * q * ts,
              put = T.stand(turned ? a : o, turned ? o : a, turned ? Math.PI / 2 : 0);
            raft(T, put, 0, 0, 0.92, 3);
            // ice has climbed its sides
            for (const s of [-1, 1]) put(K.plain, sculpt(8, 3, (x, y, z) => [x * 0.55, Math.max(0, y) * 0.3, z * 0.25]), '#d8edf6', 0, 0.12, s * 1.6, null, flat); // prettier-ignore
          }
      // what skates leave behind, on the other two
      const p = at(c) + 1.56 * ts;
      for (const e of [-1, 1])
        for (const turned of [false, true]) {
          const len = (W / 2 - 7.4) * ts,
            put = T.stand(turned ? e * (7 * ts + len / 2) : p, turned ? p : e * (7 * ts + len / 2), turned ? Math.PI / 2 : 0);
          for (let i = 0; i < 9; i++) {
            const g = P.box(0.025, 0.012, len / 5);
            put(
              K.plain,
              g,
              '#7fa9bf',
              Math.sin(i * 2.1) * 0.3,
              0.166,
              ((i % 5) - 2) * (len / 5.4),
              { ry: Math.sin(i * 1.3) * 0.05 },
              flat,
            );
          }
        }
      return false;
    },
  },
  // nobody landed: the weather is a special effect, and here is how it is done
  'afronauts:temperate': {
    town(T) {
      const { K, C, L, at, c } = T;
      const put = T.stand(at(c), at(c), 0),
        cloud = (x, y, z, s) => {
          for (const [a, b, q] of [
            [-1.1, 0, 0.7],
            [0, 0.35, 1],
            [1.15, 0.05, 0.75],
            [0.1, -0.25, 0.8],
          ])
            for (const k of [0, 1]) put(K.plain, raw(new THREE.CircleGeometry(q * s * (k ? 0.9 : 1), 18)).translate(0, 0, k * 0.06), k ? '#ffffff' : '#b9c6da', x + a * s, y + b * s, z, null, flat); // prettier-ignore
          for (const e of [-0.9, 0.9])
            put(K.plain, P.box(0.03, 12.5 - y, 0.03), '#4a4658', x + e * s, (12.5 + y) / 2, z, null, flat);
        };
      // two masts and a wire, a painted sun, three painted clouds
      for (const s of [-1, 1]) {
        put(K.chrome, P.cyl(0.1, 0.17, 13, 8), mix('#ffffff', C.wall, 0.3), s * 15, 6.5, -13);
        put(K.stone, P.cyl(0.9, 1.1, 0.5, 10), L.stone, s * 15, 0.25, -13, null, { uv: 1.5 });
      }
      put(K.plain, P.box(30, 0.06, 0.06), '#4a4658', 0, 12.5, -13, null, flat);
      cloud(-8.5, 9.6, -13, 1.5);
      cloud(1.5, 10.3, -13, 1.15);
      cloud(9.5, 9, -13, 1.7);
      put(K.plain, raw(new THREE.CircleGeometry(1.5, 24)), '#ffd04a', -2.8, 10.6, -13.1, null, flat);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        put(K.plain, raw(new THREE.ConeGeometry(0.26, 0.9, 3)).scale(1, 1, 0.05).translate(0, 2.1, 0).rotateZ(a), '#ff9a3c', -2.8, 10.6, -13.1, null, flat); // prettier-ignore
      }
      // the machine that makes the wind: a fan as tall as a man on wheels, aimed at the sky
      const fan = T.stand(at(c + 4), at(c - 3), -2.3);
      for (const s of [-1, 1]) fan(K.wood, P.box(0.14, 2, 0.14), C.frame, s * 0.95, 1, 0);
      fan(K.chrome, new THREE.TorusGeometry(1.05, 0.12, 8, 22), '#e8e6f0', 0, 1.75, 0, { rx: -0.5 });
      for (let i = 0; i < 5; i++)
        fan(K.plain, raw(P.box(0.34, 0.9, 0.05)).translate(0, 0.52, 0).rotateZ((i / 5) * Math.PI * 2), C.cloth[i % 3], 0, 1.75, 0, { rx: -0.5 }, { ink: 0.6 }); // prettier-ignore
      fan(K.chrome, P.ball(0.2, 10, 8), '#e8e6f0', 0, 1.77, 0.04);
      return false;
    },
  },
};
Object.assign(ODD, ODD_MORE);
const oddOf = (folk) => (folk.odd && ODD[folk.parts.bones + ':' + folk.land]) || null;
const oddTown = (T, tools) => {
  const o = oddOf(T.st.folk);
  return !!(o && o.town && o.town(T, tools));
};
export { ODD, oddOf, oddTown };
