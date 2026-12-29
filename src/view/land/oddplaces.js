/* Places in the sky and under the sea (commission 15): the same care as the land has. levels.js builds such a place as it always did; with the
   new land on, it asks here what more there is to dress it with (moreOf), and for what is not of any one tile (oddTouches): long grass and
   ragged turf on an isle, other isles adrift about it, rock adrift about the moon, shoals of fish under the sea.
   Only the picture knows of any of this. What stands on a tile goes where levels.js finds room, never where the rules have put something. */
import * as THREE from 'three';
import { patch } from '../cel.js';
import { dk, mix, tools } from '../furniture.js';
import { P, WIND, kit, kitMat, raw } from '../kit.js';
import { PARTS, lathe } from '../levelparts.js';
import { lookOn, Q } from '../quality.js';
import { grid, sculpt, tube } from '../shape.js';
import { asThing, stuffMat } from '../things.js';
import { wonderModel } from './strange.js';
import { bare, cluster, none, TAU } from './wonders.js';

/* What more a place has, by its name: props as in levels.js DRESS; fuller: how much more there is of everything; not: what it does without. */
const MORE = {
  isle: { fuller: 1.3, props: [['flowers', 16, 'any'], ['fern', 7, 'corner'], ['fern', 5, 'any']] },
  moon: { fuller: 1.5, not: 'crater', props: [['bigcrater', 11, 'open'], ['moonglass', 2.5, 'corner'], ['moonglass', 1.2, 'open']] },
  seacave: { fuller: 2.6, props: [['reef', 7, 'wall'], ['reef', 5, 'corner'], ['tallkelp', 7, 'corner'], ['tallkelp', 5, 'any'], ['anemones', 7, 'any']] }, // prettier-ignore
  merhall: { fuller: 2.2, props: [['reef', 5, 'corner'], ['reef', 3, 'wall'], ['anemones', 6, 'any']] },
  wreck: { fuller: 1.6, props: [['reef', 4, 'corner'], ['anemones', 6, 'any'], ['tallkelp', 3, 'corner']] },
  drowned: { fuller: 2, props: [['reef', 5, 'corner'], ['tallkelp', 5, 'corner'], ['anemones', 5, 'any']] },
}; // prettier-ignore
const on = () => lookOn('land') && !Q.lite;
const DRESSED = new Map();
function moreOf(D, place) {
  const m = on() && MORE[place];
  if (!m) return D;
  if (!DRESSED.has(D))
    DRESSED.set(
      D,
      Object.assign({}, D, {
        get fuller() {
          return near() ? m.fuller : 1 + (m.fuller - 1) * 0.4;
        },
        props: D.props.filter((p) => p[0] !== m.not).concat(m.props),
      }),
    );
  return DRESSED.get(D);
}

/* ---------- what stands on a tile ---------- */
const REEF = [0xe8705c, 0xf0a048, 0xd860a0, 0xf0cc58, 0x58b8a8, 0x8a68c8],
  near = () => (Q.outline || 0) >= 3; // the most points
Object.assign(PARTS, {
  // a bank of coral: rock grown over with plates, pipes, fans and knobs, each in a colour of its own
  reef(T, r) {
    const col = () => REEF[Math.floor(r() * REEF.length)],
      d = near(),
      spot = (a, o) => [Math.cos(a) * o, Math.sin(a) * o * 0.75];
    T.p(raw(sculpt(d ? 13 : 9, d ? 7 : 5, (a, b, e) => { const w = 1 + 0.16 * Math.sin(a * 5 + e * 7); return [a * 1.15 * w, Math.max(-0.2, b) * 0.62 * w, e * 0.85 * w]; })), 0x7a7468, {}, { flat: true, edge: 0 }); // prettier-ignore
    const [x0, z0] = spot(r() * TAU, 0.45),
      plate = col();
    for (let i = 0; i < 3; i++)
      T.p(lathe([[0, 0], [0.12, 0.02], [0.5 - i * 0.08, 0.13], [0.56 - i * 0.08, 0.19], [0.44 - i * 0.08, 0.17], [0, 0.09]].map(([q, y]) => [Math.max(0.001, q), y]), { seg: d ? 14 : 9 }), dk(plate, 0.9 + 0.1 * i), { x: x0 + 0.13 * i, y: 0.42 + i * 0.26, z: z0 - 0.08 * i }, { edge: 0 }); // prettier-ignore
    T.p(P.cyl(0.07, 0.11, 0.7, 6), dk(plate, 0.75), { x: x0 + 0.08, y: 0.6, z: z0 }, bare);
    const pipes = col();
    for (let i = 0; i < 6; i++) {
      const [x, z] = spot(2.2 + r() * 1.6, 0.6 + r() * 0.4),
        h = 0.5 + r() * 0.75;
      T.p(lathe([[0.075, 0], [0.1, h * 0.6], [0.125, h], [0.085, h], [0.06, h * 0.7]], { seg: d ? 8 : 6 }), dk(pipes, 0.88 + r() * 0.24), { x, y: 0.12, z, rz: (r() - 0.5) * 0.35, rx: (r() - 0.5) * 0.35 }, { edge: 0 }); // prettier-ignore
    }
    // a fan, spread across the current
    const fan = col(),
      [fx, fz] = spot(4.4 + r(), 0.75);
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.2;
      T.p(tube([[fx, 0.2, fz, 0.035], [fx + Math.sin(a) * 0.6, 0.2 + Math.cos(a) * 0.65, fz + 0.05, 0.024], [fx + Math.sin(a) * 1.05 + 0.03 * i, 0.2 + Math.cos(a) * 1.2, fz, 0.01]], { seg: 4, smooth: 2 }), fan, {}, { edge: 0, ink: 0.5 }); // prettier-ignore
    }
    for (const y of [0.45, 0.75, 1.02])
      T.p(tube([-3, -1, 1, 3].map((i) => [fx + Math.sin(i * 0.22) * y, 0.2 + Math.cos(i * 0.22) * y, fz + 0.02, 0.013]), { seg: 3, smooth: 2 }), dk(fan, 0.9), {}, { edge: 0, ink: 0.4 }); // prettier-ignore
    for (let i = 0; i < 4; i++) {
      const [x, z] = spot(i * 1.7 + r(), 0.95),
        s = 0.17 + r() * 0.16;
      T.p(sculpt(d ? 11 : 7, 5, (a, b, e) => { const q = 1 + 0.07 * Math.sin(a * 13) * Math.cos(e * 11); return [a * s * q, Math.max(-0.2, b) * s * 0.85 * q, e * s * q]; }), dk(col(), 0.95), { x, y: 0.2, z }, { edge: 0 }); // prettier-ignore
    }
  },
  // kelp that goes up out of the lamplight, with floats along it
  tallkelp(T, r, o) {
    for (let i = 0; i < 3; i++) {
      const x = (r() - 0.5) * 1.1,
        z = (r() - 0.5) * 1.1,
        h = (o.roofed ? o.h - 0.5 : 6.5) * (0.75 + r() * 0.25),
        c = [0x7a8a3a, 0x5f8a4a, 0x96903c][i];
      const bend = (t) => [x + Math.sin(t * 3.4 + i) * 0.22 * t, t * h, z + Math.cos(t * 2.9 + i * 2) * 0.2 * t];
      T.weed(
        tube(
          [0, 0.33, 0.66, 1].map((t) => [...bend(t), 0.04 - 0.028 * t]),
          { seg: 4, smooth: 2 },
        ),
        dk(c, 0.8),
      );
      for (let j = 1; j < 15; j++) {
        const t = j / 15,
          [bx, by, bz] = bend(t),
          a = j * 2.4 + i,
          l = 0.62 - 0.25 * t;
        T.weed(grid(4, 1, false, (q, k) => { const u = q / 3, w = 0.085 * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.15)); return [bx + Math.cos(a) * u * l - Math.sin(a) * w * (k * 2 - 1), by + 0.25 * u - 0.34 * u * u, bz + Math.sin(a) * u * l + Math.cos(a) * w * (k * 2 - 1)]; }), dk(c, 0.9 + 0.25 * (j % 2))); // prettier-ignore
      }
    }
  },
  anemones(T, r) {
    for (let i = 0; i < 3; i++) {
      const x = (r() - 0.5) * 1.1,
        z = (r() - 0.5) * 1.1,
        s = 0.12 + r() * 0.1,
        c = [0xf08aa0, 0xf0b878, 0xa88ae0, 0x78d0b8][Math.floor(r() * 4)];
      T.p(P.cyl(s * 0.8, s, s * 1.3, 8), dk(c, 0.7), { x, y: s * 0.6, z }, bare);
      for (let j = 0, m = near() ? 11 : 7; j < m; j++) {
        const a = j * 2.4,
          q = 0.25 + 0.75 * (j / m);
        T.weed(tube([[x + Math.cos(a) * s * q * 0.7, s * 1.1, z + Math.sin(a) * s * q * 0.7, s * 0.14], [x + Math.cos(a) * s * q * 1.5, s * 2.3, z + Math.sin(a) * s * q * 1.5, s * 0.1]], { seg: 3 }), mix(c, 0xffffff, 0.12)); // prettier-ignore
      }
    }
  },
  fern(T, r) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + r() * 0.4,
        l = 0.6 + r() * 0.35;
      T.p(grid(5, 2, false, (q, k) => { const u = q / 4, w = 0.13 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.2)); return [Math.cos(a) * u * l - Math.sin(a) * w * (k - 1), 0.62 * u - 0.42 * u * u * u + (k === 1 ? 0.02 : 0), Math.sin(a) * u * l + Math.cos(a) * w * (k - 1)]; }), dk(0x4f8a44, 0.85 + 0.12 * (i % 3)), {}, none); // prettier-ignore
    }
  },
  // where something struck: a low ring one steps over, darker within, with what it threw out lying about
  bigcrater(T, r, o) {
    const R0 = 1.5 + r() * 0.35,
      wob = (a) => 1 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7);
    T.p(grid(5, near() ? 26 : 16, true, (q, k) => { const a = (k / (near() ? 26 : 16)) * TAU, [u, y] = [[1.32, 0.0], [1.08, 0.19], [0.98, 0.22], [0.8, 0.06], [0.0, 0.03]][q]; return [Math.cos(a) * R0 * u * wob(a), y, Math.sin(a) * R0 * u * wob(a)]; }), dk(o.floor, 1.12), {}, { edge: 0, shade: (u) => 0.8 + 0.3 * u }); // prettier-ignore
    for (let i = 0; i < 7; i++) {
      const a = r() * TAU,
        q = R0 * (1.35 + r() * 0.35),
        s = 0.05 + r() * 0.13;
      T.p(raw(sculpt(5, 3, (x, y, z) => [x * s, y * s * 0.8, z * s])), dk(o.c, 1.05), { x: Math.cos(a) * q, y: s * 0.4, z: Math.sin(a) * q, ry: a }, { flat: true, edge: 0 }); // prettier-ignore
    }
  },
  // needles of blue glass, grown where no rain ever fell
  moonglass: (T, r) => cluster(T, [0x9ad0e8, 0xb8a8e8, 0xa8e0d0][Math.floor(r() * 3)], near(), 7, 1.5 + r() * 0.8, 0.2),
});

/* ---------- what is not of any one tile ---------- */
// a thick clump of long grass
function clump(n, h, wide) {
  const k = kit();
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      d = wide * Math.sqrt(i / n),
      l = h * (0.65 + 0.35 * Math.sin(i * 5.3)),
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      q = i * 1.7;
    k.add(
      grid(3, 1, false, (e, j) => [
        x + Math.cos(q) * (j - 0.5) * 0.075 * (1 - e / 2.15) + Math.cos(a) * 0.17 * (e / 2) ** 2,
        (e / 2) * l,
        z + Math.sin(q) * (j - 0.5) * 0.075 * (1 - e / 2.15) + Math.sin(a) * 0.17 * (e / 2) ** 2,
      ]),
      0xffffff,
      {},
      { skin: 1400, edge: 0, ink: 0, shade: (u) => 0.62 + 0.5 * u },
    );
  }
  return asThing(k.build());
}
function scatter(geo, mat, list, shadow) {
  const m = new THREE.InstancedMesh(geo, mat, list.length),
    e = new THREE.Object3D(),
    c = new THREE.Color();
  list.forEach((p, i) => {
    e.position.set(p.x, p.y, p.z);
    e.rotation.set(0, p.ry || 0, 0);
    e.scale.set(p.s, p.s * (p.tall || 1), p.s);
    e.updateMatrix();
    m.setMatrixAt(i, e.matrix);
    m.setColorAt(i, c.set(p.c === undefined ? 0xffffff : p.c));
  });
  m.computeBoundingSphere();
  m.receiveShadow = !!shadow;
  return m;
}
// a shoal: small fish going round together, each a little out of step (moved on the graphics chip, with the slow water's own clock)
let FISH = null;
function fishMat() {
  if (!FISH) {
    FISH = patch(kitMat({ side: THREE.DoubleSide }, { edge: 0 }), 'shoal', (sh) => {
      sh.uniforms.windTime = WIND.time;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float windTime;\nattribute vec4 swim;') // where in the round, how wide, how fast, own height
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
{ float a = swim.x + windTime * swim.z, r = swim.y * (1.0 + 0.14 * sin(a * 3.0 + swim.w * 9.0));
  transformed.x += sin(windTime * 5.0 + swim.w * 40.0 + position.z * 9.0) * 0.022 * (0.4 - position.z * 2.0);
  vec2 f = vec2(cos(a), -sin(a)); // (the way it goes round)
  transformed = vec3(transformed.x * f.y + transformed.z * f.x + sin(a) * r, transformed.y + swim.w + 0.16 * sin(a * 2.0 + swim.w * 5.0), -transformed.x * f.x + transformed.z * f.y + cos(a) * r); }`,
        );
    });
    FISH.dispose = () => {};
  }
  return FISH;
}
function shoal(r, n, c) {
  const k = kit(),
    T = tools(k);
  T.p(
    sculpt(7, 5, (a, b, e) => [a * 0.032 * (1 - 0.35 * e * e), b * 0.075 * (1 - 0.3 * e), e * 0.17]),
    c,
    {},
    bare,
  );
  T.p(
    sculpt(6, 3, (a, b, e) => [a * 0.034, b * 0.02 + 0.01, e * 0.12]),
    mix(c, 0xffffff, 0.55),
    {},
    bare,
  ); // a stripe along it
  T.p(raw(grid(2, 1, false, (q, i) => [0, (i - 0.5) * (0.05 + 0.13 * q), -0.14 - 0.1 * q])), dk(c, 0.8), {}, bare);
  const geo = k.build(),
    g = new THREE.InstancedBufferGeometry(),
    swim = [];
  for (const key in geo.attributes) g.setAttribute(key, geo.attributes[key]);
  g.setIndex(geo.index);
  const way = r() < 0.5 ? 1 : 0.8;
  for (let i = 0; i < n; i++) swim.push(r() * 1.9, 1.3 + r() * 1.1, 0.22 * way, r() * 1.1);
  g.setAttribute('swim', new THREE.InstancedBufferAttribute(new Float32Array(swim), 4));
  g.instanceCount = n;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 3.4);
  return new THREE.Mesh(g, fishMat());
}

/* c: what levels.js knows of the place: { place, voidy, sunk, r, ts, at, open, air, busy, floorC, stone, W, H, roof } */
function oddTouches(g, c) {
  if (!on()) return;
  const { place, r, ts, at, open, air, W, H } = c,
    tiles = [],
    drops = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!open(x, y)) continue;
      tiles.push([x, y]);
      if (c.voidy) for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (air(x + dx, y + dy)) drops.push([x, y, dx, dy]); // prettier-ignore
    }
  if (place === 'isle' || place === 'moon') {
    // the edge is broken: tussocks, or banks of dust, hang over it here and there
    const turf = place === 'isle',
      k = kit(),
      bank = [];
    tools(k).p(raw(sculpt(near() ? 9 : 7, near() ? 5 : 3, (a, b, e) => { const w = 1 + 0.12 * Math.sin(a * 4 + e * 3); return [a * w, b > 0 ? b * 0.13 : b * 0.5, e * w]; })), 0xffffff, {}, { edge: 0, shade: (u) => 0.72 + 0.32 * u }); // prettier-ignore
    for (const [x, y, dx, dy] of drops)
      for (let i = 0; i < 2; i++) {
        const u = (i + 0.2 + r() * 0.6) / 2 - 0.5,
          s = 0.75 + r() * 0.7,
          o = ts / 2 + 0.25 - s * 0.45;
        bank.push({ x: at(x) + dx * o + dy * u * ts, y: -0.07, z: at(y) + dy * o + dx * u * ts, s, ry: r() * TAU, c: dk(c.floorC, 1.0 + r() * 0.08) }); // prettier-ignore
      }
    if (bank.length) g.add(scatter(asThing(k.build()), stuffMat(), bank));
    // and others like it, adrift
    const half = (W * ts) / 2,
      away = [];
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + r(),
        q = half * (1.1 + r() * (turf ? 1.5 : 0.6)) + (turf ? 25 : 12);
      away.push({ x: Math.cos(a) * q, y: (r() - 0.55) * 60, z: Math.sin(a) * q, s: turf ? 1.4 + r() * 2.6 : 0.8 + r() * 2.2, ry: r() * TAU }); // prettier-ignore
    }
    if (turf) for (const p of away) p.y -= 8;
    const stone = kit();
    tools(stone).p(raw(sculpt(8, 6, (a, b, e) => { const w = 3 * (1 + 0.2 * Math.sin(a * 3 + b * 4) + 0.12 * Math.sin(e * 7 + a * 5)); return [a * w * 1.2, b * w * 0.8, e * w]; })), dk(c.stone, 1.05), {}, { flat: true, edge: 0 }); // prettier-ignore
    g.add(
      scatter(
        turf ? wonderModel('skyisle', { leaf: 0x6a9a48, stone: 0x9a8a78 }, near() ? 1 : 0) : asThing(stone.build()),
        stuffMat(),
        away,
      ),
    );
  }
  if (place === 'isle') {
    // long grass in drifts, thin where feet and signs are
    const grass = [],
      thick = (x, z) => Math.sin(x * 0.13 + 1) + Math.sin(z * 0.17) + Math.sin((x + z) * 0.071 + 2);
    for (const [x, y] of tiles) {
      if (c.busy.has(y * W + x)) continue;
      const n = Math.max(0, Math.round((near() ? 9 : 2.6) * (0.75 + 0.45 * thick(at(x), at(y)))));
      for (let i = 0; i < n; i++)
        grass.push({ x: at(x) + (r() - 0.5) * ts * 0.95, y: -0.02, z: at(y) + (r() - 0.5) * ts * 0.95, s: 0.75 + r() * 0.5, tall: 0.8 + r() * 0.6, ry: r() * TAU, c: dk(c.floorC, 1.0 + r() * 0.25) }); // prettier-ignore
    }
    // (in four quarters, so that what is behind you is not drawn)
    const geo = clump(near() ? 10 : 6, near() ? 0.62 : 0.75, near() ? 0.5 : 0.62);
    for (let q = 0; q < 4; q++) {
      const part = grass.filter((p) => (p.x < 0 ? 0 : 1) + (p.z < 0 ? 0 : 2) === q);
      if (part.length) g.add(scatter(geo, stuffMat(), part, true));
    }
  }
  if (c.sunk) {
    const colours = [0xf0a848, 0x6ac0e8, 0xe87a8a, 0xd8e0e8];
    for (let i = 0; i < (near() ? 16 : 9) && tiles.length; i++) {
      const [x, y] = tiles[Math.floor(r() * tiles.length)],
        s = shoal(r, 9 + Math.floor(r() * 9), colours[i % 4]);
      s.position.set(at(x), 1.9 + r() * 1.3, at(y));
      g.add(s);
    }
  }
}
export { MORE, moreOf, oddTouches };
