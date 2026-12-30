/* What an impossible town can be made of (commission 15): each part one thing that can be seen of what a people did about a land it
   would never choose. A story in the content (`odd`, content/folk.js and morefolk.js) lists the parts it wants, by name, or as
   [name, options]; several together make a town, and most would do in another people's just as well. See odd.js.

     town(T, tools, o)   builds it in the streets (T: street.js; tools: lands.js; o: the options)
     clears              the land puts nothing of its own into this town (no sand, no snow)
     the rest are only read, where the thing itself is made: odd.js says by whom */
import * as THREE from 'three';
import { P, raw } from '../kit.js';
import { Q } from '../quality.js';
import { loft, sculpt } from '../shape.js';
import { bubble } from './bubble.js';
import { mix } from './colour.js';
import { raft } from './daykeepers-town.js';
import { leaves, pale } from './domes.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 },
  soft = { edge: 0 };
const disc = (w, d, n) => raw(new THREE.CircleGeometry(1, n || 12)).rotateX(-Math.PI / 2).scale(w, 1, d); // prettier-ignore
// what there is to sweep
const GRIT = { hot: '#e3c491', ashen: '#8c868c', cold: '#eef4f8', steppe: '#cdb878', wet: '#6b5a44', temperate: '#b08a4a' };
// what one can carve a town of: what lies about, a block of it, a thing half made
const STUFFS = { ice: ['#bfe2f0', '#a6d4ea', '#cdeaf5'], sand: ['#dcb984', '#d2a868', '#ecd2a0'] };
/* What is in the case, on the cushion (its top at 1.5) */
const SHOWN = {
  spoon(put, K) {
    const silver = '#e4e6ea';
    put(
      K.chrome,
      sculpt(10, 6, (a, b, d) => [a * 0.13, b * 0.035, d * 0.18]),
      silver,
      0,
      1.58,
      0.2,
      { rx: -0.25 },
      { edge: 0 },
    );
    put(K.chrome, P.box(0.055, 0.04, 0.5), silver, 0, 1.6, -0.12, { rx: -0.1 }, { edge: 0 });
  },
  // it is alive, and rather enjoys it
  frog(put, K) {
    const green = '#6fa03c';
    put(
      K.plain,
      sculpt(10, 8, (a, b, d) => [a * 0.2, b * 0.15 + 0.05 * d, d * 0.24]),
      green,
      0,
      1.66,
      0.02,
      null,
      soft,
    );
    for (const s of [-1, 1]) {
      put(K.plain, P.ball(0.062, 8, 6), green, s * 0.1, 1.83, 0.14, null, soft);
      put(K.plain, P.ball(0.036, 7, 5), '#22221c', s * 0.11, 1.84, 0.18, null, flat);
      put(
        K.plain,
        sculpt(7, 5, (a, b, d) => [a * 0.07, b * 0.08, d * 0.16]),
        green,
        s * 0.2,
        1.58,
        -0.04,
        { ry: s * 0.4 },
        soft,
      );
      put(K.plain, P.box(0.05, 0.14, 0.05), green, s * 0.12, 1.56, 0.2, null, soft);
    }
    // (a very small collar: it has been made a member of something)
    put(
      K.plain,
      sculpt(8, 4, (a, b, d) => [a * 0.13, b * 0.02, d * 0.1]),
      '#f4f0e4',
      0,
      1.62,
      0.2,
      { rx: 0.9 },
      flat,
    );
  },
};
/* What stands under each of the bells */
const KEPT = {
  flower(put, K, B, x, z) {
    put(K.plain, P.cyl(0.02, 0.02, 0.4, 5), leaves(B, 0), x, 0.72, z, null, flat);
    put(K.plain, P.ball(0.05, 6, 5), '#f2c64a', x, 0.94, z, null, flat);
    for (let k = 0; k < 6; k++) put(K.plain, P.ball(0.045, 5, 4), '#ffffff', x + Math.sin(k * 1.047) * 0.09, 0.94, z + Math.cos(k * 1.047) * 0.09, null, flat); // prettier-ignore
  },
  // one for each day, and today's is doing well
  sprout(put, K, B, x, z, i) {
    const h = 0.12 + (i % 5) * 0.05;
    put(K.plain, P.cyl(0.26, 0.22, 0.16, 10), '#5a4438', x, 0.62, z, null, soft);
    put(K.plain, P.cyl(0.014, 0.018, h, 5), '#7fb04a', x, 0.7 + h / 2, z, null, flat);
    for (const s of [-1, 1])
      put(
        K.plain,
        sculpt(6, 4, (a, b, d) => [a * 0.09, b * 0.02, d * 0.045]),
        '#8fc454',
        x + s * 0.07,
        0.72 + h,
        z,
        { rz: s * 0.5 },
        flat,
      );
  },
  // no two alike
  snowball(put, K, B, x, z, i) {
    const s = 0.15 + ((i * 3) % 4) * 0.028;
    put(
      K.cloth,
      sculpt(8, 4, (a, b, d) => [a * 0.28, b * 0.06, d * 0.28]),
      B.C.cloth[i % B.C.cloth.length],
      x,
      0.6,
      z,
      null,
      soft,
    );
    put(
      K.plain,
      sculpt(8, 6, (a, b, d) => [a * s * (1 + 0.1 * Math.sin(b * 5 + i)), b * s, d * s]),
      '#f4f9fd',
      x,
      0.64 + s,
      z,
      null,
      soft,
    );
  },
};

const PARTS = {
  // the houses are sinking, each its own way (not the great building: that is straight); { by: how many times as far as is decent }
  sinking: {},
  // walls of packed snow
  packed: {},
  // everything carved of one stuff, { of: a name in STUFFS }
  carved: {},
  // the hall is no ship: it has always been here, and has roots to show for it
  grown: {},
  // the ice, showing through the snow, and cracked
  icecracks: {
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
    },
  },
  // the whole waste is swept: in rows, by size, with a number on each heap; and the houses do without what the land asks for
  swept: {
    clears: true,
    town(T, { along, yards }) {
      const { K, C, ts, W, at, c } = T,
        sand = GRIT[T.st.folk.land] || GRIT.hot;
      yards(T, mix(T.L.stone, '#ffffff', 0.12), 'cobble', 2.6);
      along(T, 7.5, 1.5, 2.15, (put, k) => {
        put(K.ground, P.cone(1.15, 1.35, 16), sand, 0, 0.78, 0, null, { uv: 2, edge: 0 });
        put(K.wood, P.cyl(0.02, 0.02, 0.9, 5), C.frame, 0, 1.8, 0);
        put(K.plain, P.box(0.34, 0.24, 0.02), '#f6f0de', 0.18, 2.1, 0, null, { ink: 0.6 });
        for (let i = 0; i <= k % 3; i++) put(K.plain, P.box(0.03, 0.14, 0.01), '#3a3436', 0.1 + i * 0.07, 2.1, 0.016, null, flat);
      });
      // the marks of the brooms, all one way
      if (Q.lite) return;
      const near = 6.7 * ts,
        far = T.span / 2;
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          for (let x = 2.5 * ts; x < far - 1; x += 0.8) {
            const z0 = x < near ? near : 2.5 * ts;
            K.plain.add(P.box(0.07, 0.012, far - z0 - 1), mix(sand, T.L.stone, 0.4), { x: at(c) + s * x, y: 0.135, z: at(c) + (t * (far + z0)) / 2 }, flat); // prettier-ignore
          }
    },
  },
  // the canals are ice, and the gardens are frozen fast in them (`canals`: only where there are some)
  gardens: {
    canals: true,
    town(T) {
      const { K, at, c, ts, W } = T;
      const o = at(c) - 1.56 * ts;
      for (let q = 7.6; q < T.span / ts / 2 - 1; q += 1.9)
        for (const e of [-1, 1])
          for (const turned of [false, true]) {
            const a = at(c) + e * q * ts,
              put = T.stand(turned ? a : o, turned ? o : a, turned ? Math.PI / 2 : 0);
            raft(T, put, 0, 0, 0.92, 3);
            // ice has climbed its sides
            for (const s of [-1, 1]) put(K.plain, sculpt(8, 3, (x, y, z) => [x * 0.55, Math.max(0, y) * 0.3, z * 0.25]), '#d8edf6', 0, 0.12, s * 1.6, null, flat); // prettier-ignore
          }
    },
  },
  // ...and the gardeners skate (skate.js); what skates leave behind, on the other two
  skates: {
    canals: true,
    town(T) {
      const { K, at, c, ts, W } = T;
      // what skates leave behind, on the other two
      const p = at(c) + 1.56 * ts;
      for (const e of [-1, 1])
        for (const turned of [false, true]) {
          const len = T.span / 2 - 7.4 * ts,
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
    },
  },
  // the weather is a special effect, and here is how it is done; { hang: 'sun' or 'moon' }
  stagesky: {
    town(T, tools, o) {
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
      put(
        K.plain,
        raw(new THREE.CircleGeometry(1.5, 24)),
        o.hang === 'moon' ? '#e8ecf4' : '#ffd04a',
        -2.8,
        10.6,
        -13.1,
        null,
        flat,
      );
      if (o.hang === 'moon') {
        // (with a face, by somebody who had been told about faces)
        const at = (g, x, y) => put(K.plain, g, '#5a5a78', -2.8 + x, 10.6 + y, -13.04, null, flat);
        for (const s of [-1, 1]) at(raw(new THREE.CircleGeometry(0.17, 12)), s * 0.5, 0.3);
        at(raw(new THREE.RingGeometry(0.72, 0.86, 16, 1, Math.PI * 1.15, Math.PI * 0.7)), 0, 0.15);
        at(raw(new THREE.CircleGeometry(0.1, 3)), 0, -0.05);
      } else
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          put(K.plain, raw(new THREE.ConeGeometry(0.26, 0.9, 3)).scale(1, 1, 0.05).translate(0, 2.1, 0).rotateZ(a), '#ff9a3c', -2.8, 10.6, -13.1, null, flat); // prettier-ignore
        }
    },
  },
  windmachine: {
    town(T) {
      const { K, C, at, c } = T;
      // the machine that makes the wind: a fan as tall as a man on wheels, aimed at the sky
      const fan = T.stand(at(c + 4), at(c - 3), -2.3);
      for (const s of [-1, 1]) fan(K.wood, P.box(0.14, 2, 0.14), C.frame, s * 0.95, 1, 0);
      fan(K.chrome, new THREE.TorusGeometry(1.05, 0.12, 8, 22), '#e8e6f0', 0, 1.75, 0, { rx: -0.5 });
      for (let i = 0; i < 5; i++)
        fan(K.plain, raw(P.box(0.34, 0.9, 0.05)).translate(0, 0.52, 0).rotateZ((i / 5) * Math.PI * 2), C.cloth[i % 3], 0, 1.75, 0, { rx: -0.5 }, { ink: 0.6 }); // prettier-ignore
      fan(K.chrome, P.ball(0.2, 10, 8), '#e8e6f0', 0, 1.77, 0.04);
    },
  },
  // one thing, behind a rope, under glass, with a great deal of explanation; { show: a name in SHOWN }
  museum: {
    town(T, tools, o) {
      const { K, B, at, c, open } = T,
        spot = [[-3, 4], [3, 4], [-4, -3]].find(([a, b]) => open(c + a, c + b)) || [-3, 4], // prettier-ignore
        put = T.stand(at(c + spot[0]), at(c + spot[1]), Math.atan2(-spot[0], -spot[1]));
      for (const [w, y] of [[2.6, 0.15], [1.9, 0.42], [1.1, 0.95]]) put(K.plain, P.cyl(w * 0.62, w * 0.66, y === 0.95 ? 0.8 : 0.28, 20), '#f2eee2', 0, y, 0, null, { edge: 0 }); // prettier-ignore
      // on a cushion, under glass
      put(
        K.cloth,
        sculpt(10, 6, (a, b, d) => [Math.sign(a) * Math.abs(a) ** 0.5 * 0.42, b * 0.1, Math.sign(d) * Math.abs(d) ** 0.5 * 0.42]),
        B.C.cloth[0],
        0,
        1.44,
        0,
        null,
        { edge: 0 },
      );
      SHOWN[o.show || 'spoon'](put, K, B);
      for (const a of [0, 1, 2, 3])
        put(K.plain, P.box(0.05, 1.3, 0.05), '#c8a050', (a % 2 ? 1 : -1) * 0.55, 2.0, (a > 1 ? 1 : -1) * 0.55, null, flat);
      for (const y of [1.36, 2.65]) for (const s of [-1, 1]) put(K.plain, P.box(1.15, 0.05, 0.05), '#c8a050', 0, y, s * 0.55, null, flat), put(K.plain, P.box(0.05, 0.05, 1.15), '#c8a050', s * 0.55, y, 0, null, flat); // prettier-ignore
      put(K.patch, P.cone(1.15, 0.9, 4), B.C.cloth[1], 0, 3.1, 0, { ry: Math.PI / 4 }, { edge: 0 });
      // a rope to keep the crowd back, and a great deal of explanation
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2,
          b = ((i + 1) / 8) * Math.PI * 2,
          r = 2.7;
        put(K.plain, P.cyl(0.05, 0.08, 1, 7), '#c8a050', Math.sin(a) * r, 0.6, Math.cos(a) * r, null, { edge: 0 });
        stick(
          { put },
          K.plain,
          B.C.cloth[2],
          Math.sin(a) * r,
          0.98,
          Math.cos(a) * r,
          Math.sin(b) * r,
          0.98,
          Math.cos(b) * r,
          0.07,
        );
      }
      for (const s of [-1, 1]) {
        put(K.wood, P.box(0.1, 1.9, 0.1), B.L.wood, s * 2.0 * 0.9, 1, 1.9, null, { edge: 0 });
        put(K.plain, P.box(1.0, 1.25, 0.08), '#f6f0de', s * 1.8, 1.75, 2.0, { ry: -s * 0.25 }, { ink: 0.7 });
        for (let i = 0; i < 6; i++)
          put(
            K.plain,
            P.box(0.74 - (i % 3) * 0.12, 0.045, 0.02),
            '#5a5048',
            s * 1.8,
            2.22 - i * 0.18,
            2.05,
            { ry: -s * 0.25 },
            flat,
          );
      }
    },
  },
  // what is waiting to be carved, and what has already run away; { of: a name in STUFFS }
  blocks: {
    town(T, { about }, o) {
      const { K, B } = T,
        [pool, block, shape] = STUFFS[o.of || 'ice'];
      // blocks waiting to be carved, and what has already run away and frozen again
      about(T, Q.lite ? 6 : 18, false, (put, k) => {
        put(K.plain, loft([{ y: 0.03, rx: 1.6 + (k % 3) * 0.5, rz: 1.1 }, { y: 0, rx: 1.7 + (k % 3) * 0.5, rz: 1.2 }], { seg: 12, top: true, fold: (a) => 1 + 0.13 * Math.sin(a * 3 + k) }), pool, 0, 0.12, 0, null, flat); // prettier-ignore
        if (k % 3) return;
        put(K.plain, P.box(1.3, 0.9, 0.9), block, 0, 0.55, 0, { ry: k }, { ink: 0.6 });
        put(
          K.plain,
          sculpt(9, 7, (a, b, d) => [a * 0.42, b * 0.55 + 0.1 * Math.sin(a * 6), d * 0.42]),
          shape,
          0.1,
          1.4,
          0,
          { ry: k },
          { edge: 0 },
        );
        put(
          K.tiles,
          sculpt(7, 5, (a, b, d) => [a * 0.3, Math.max(0, b) * 0.2, d * 0.3]),
          B.C.cloth[k % B.C.cloth.length],
          0.95,
          0.1,
          0.4,
          null,
          { edge: 0 },
        );
      });
    },
  },
  // a second bubble goes up over the whole square
  sealed: {
    town(T) {
      const { K, B, at, c, ts } = T,
        r = 7.2 * ts,
        put = T.stand(at(c), at(c), 0),
        g = new THREE.IcosahedronGeometry(1, Q.lite ? 1 : 2),
        p = g.attributes.position.array,
        seen = new Set(),
        on = { K, put };
      for (let i = 0; i < p.length; i += 9)
        for (let e = 0; e < 3; e++) {
          const a = [0, 1, 2].map((k) => p[i + e * 3 + k]),
            b = [0, 1, 2].map((k) => p[i + ((e + 1) % 3) * 3 + k]),
            id = [a, b].map((q) => q.map((v) => v.toFixed(2)).join()).sort().join('|'); // prettier-ignore
          if (seen.has(id) || Math.min(a[1], b[1]) < 0.02) continue;
          seen.add(id);
          stick(on, K.plain, pale(B), a[0] * r, a[1] * r, a[2] * r, b[0] * r, b[1] * r, b[2] * r, 0.16);
        }
      g.dispose();
    },
  },
  // looked at, one at a time, through glass; { of: a name in KEPT }
  underglass: {
    town(T, tools, o) {
      const { K, B, at, c, ts } = T,
        r = 7.2 * ts,
        put = T.stand(at(c), at(c), 0);
      // each under its own bell, and a small flag to say it has been looked at
      for (let i = 0; i < 10; i++) {
        const a = ((i + 0.5) / 10) * Math.PI * 2,
          x = Math.sin(a) * r * 0.86,
          z = Math.cos(a) * r * 0.86;
        if (Math.abs(x) < 1.8 * ts || Math.abs(z) < 1.8 * ts) continue;
        put(K.plain, P.cyl(0.42, 0.48, 0.5, 12), pale(B), x, 0.3, z, null, { edge: 0 });
        KEPT[o.of || 'flower'](put, K, B, x, z, i);
        put(K.bubble, bubble(0.4, 0.4, 0.4, 0.55, 1, 0, 1), leaves(B, 1), x, 0.93, z, null, { ownUv: true, edge: 0 });
        put(K.plain, P.cyl(0.02, 0.02, 1.6, 5), pale(B), x + 0.5, 0.8, z, null, flat);
        put(K.plain, P.box(0.34, 0.2, 0.02), B.C.cloth[i % B.C.cloth.length], x + 0.68, 1.48, z, null, flat);
      }
    },
  },
};
export { KEPT, PARTS, SHOWN, STUFFS };
