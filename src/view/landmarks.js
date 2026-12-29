/* Landmarks (commission 5, built anew in commission 10): everything that stands alone in the land and is walked to: the
   beacon, the god's shrine, caves, the locked place, wells, doors to other worlds, camps, a wayfarer's fire, the places in
   the water seen from the shore, and the places in the sky seen from below. Each LANDMARKS[kind](S, site) returns a group
   standing on its own foot, its front to +z. Built with the kit, furniture.js's tools and masonry.js. */
import * as THREE from 'three';
import { R } from './ctx.js';
import { P, kit, kitMat, raw } from './kit.js';
import { grid, loft, sculpt, tube } from './shape.js';
import { addOutline } from './outline.js';
import { surface } from './paint.js';
import { Q } from './quality.js';
import { both, dk, mix, tools } from './furniture.js';
import { stuffMat } from './things.js';
import { crag, dice, drum, hash, sheet, seenTo, things } from './masonry.js';
import { tent } from './props.js';
import { fire, pillar } from './fx.js';
import { feline } from './themeflag.js';
import { catBeacon } from './catworld.js';

const PI = Math.PI,
  DARK = 0x14131c;
const mesh = (k, tex, opt, f) => {
  const m = new THREE.Mesh(k.build(), kitMat(Object.assign({ map: tex ? surface(tex) : null }, opt), f));
  m.renderOrder = -1;
  addOutline(m, 2, 90); // gone by 90 m so far lines never crawl (C7.1)
  return m;
};
// a model of mixed stuff (wood, stone, cloth, plain) as one mesh
const stuff = (fn, far) => {
  const k = kit();
  fn(tools(k));
  const g = k.build(),
    m = new THREE.Mesh(g, stuffMat());
  m.renderOrder = -1;
  addOutline(m, 2, far || 60);
  if (Q.lite) seenTo(m, 45);
  return m;
};
// unlit: lights are seen through the haze (no fog); dark things (a cave's mouth) fade into the air like the land (C7.1)
const glowMat = (c, o, fog) =>
  new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, fog: !!fog });
const dark = (geo, p) => {
  const m = new THREE.Mesh(geo, glowMat(DARK, 1, true));
  m.position.set(p.x || 0, p.y || 0, p.z || 0);
  if (p.ry) m.rotation.y = p.ry;
  return m;
};

/* A round tower: r0 at the foot to r1 at the top, h high, x, z its middle; o: tex's uv, col, gaps (angle from +z, y0, y1:
   openings). */
function shaft(k, x, z, r0, r1, h, col, uvs, o) {
  o = o || {};
  const nu = Q.lite ? 10 : r0 > 3 ? 24 : 16,
    nv = Math.max(2, Math.round(h / (Q.lite ? 2.4 : 1.4))),
    round = 2 * PI * r0,
    rep = round / Math.max(1, Math.round(round / uvs)); // whole repeats, so it joins
  sheet(
    k,
    nu,
    nv,
    round / nu,
    h / nv,
    0.6,
    (i, j) => {
      const y = ((j + 0.5) * h) / nv,
        a = ((i + 0.5) / nu) * 2 * PI;
      for (const [ga, y0, y1, w] of o.gaps || [])
        if (Math.abs(((a - ga + 3 * PI) % (2 * PI)) - PI) * r0 < w / 2 && y > y0 && y < y1) return 2;
      return 1;
    },
    (u, v, d) => {
      const a = (u / round) * 2 * PI,
        rr = r0 + (r1 - r0) * (v / h) + d * 0.3 - 0.3;
      return [x + Math.sin(a) * rr, v + (o.y || 0), z + Math.cos(a) * rr];
    },
    (v, up, back) => dk(col, back ? 0.6 : v < h * 0.12 ? 0.86 : 1),
    rep,
    5,
  );
}
// a pointed roof of tiles, its eaves a little turned up
const spire = (k, x, y, z, rad, h, col) => {
  k.add(
    raw(
      loft(
        [
          { y: h, r: 0.04 },
          { y: h * 0.45, r: rad * 0.46 },
          { y: h * 0.14, r: rad * 0.82 },
          { y: 0, r: rad * 1.12 },
        ],
        { seg: 14, bottom: true },
      ),
    ),
    col,
    { x, y, z },
    { slope: true, uv: 2.4, edge: 0 },
  );
};
// a row of merlons along a line
const merlons = (put, x0, z0, x1, z1, y, step, w, t) => {
  const len = Math.hypot(x1 - x0, z1 - z0),
    n = Math.round(len / step),
    ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    put(w, w, t, { x: x0 + (x1 - x0) * f, y: y + w / 2, z: z0 + (z1 - z0) * f, ry });
  }
};
// wedge stones in a half ring over an opening: r to their middle, springing from y
const arch = (k, col, uvs, r, y, z, deep, wide, n) => {
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * PI,
      key = i === (n - 1) / 2;
    k.add(
      raw(P.box(((PI * (r + wide / 2)) / n) * 0.96, wide * (key ? 1.3 : 1), deep * (key ? 1.1 : 1)).rotateZ(a - PI / 2)),
      dk(col, 0.97 + ((i * 5) % 3) * 0.07),
      { x: Math.cos(a) * r, y: y + Math.sin(a) * r, z },
      { uv: uvs },
    );
  }
};

/* The sky of another world in a doorway: bands of drawn cloud wheeling slowly round a bright middle, with stars. */
const DOOR_T = { value: 0 };
function portalMat(c) {
  const col = new THREE.Color(c);
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      tm: DOOR_T,
      a: { value: col.clone().lerp(new THREE.Color(0x201840), 0.72) },
      b: { value: col },
      c: { value: col.clone().lerp(new THREE.Color(0xffffff), 0.75) },
    },
    vertexShader:
      'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float tm; uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec2 q;
float cut(float e, float v) { float w = fwidth(v) * 0.8 + 1e-4; return smoothstep(e - w, e + w, v); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
void main() {
  vec2 p = q - vec2(0.0, 3.4);
  float r = length(p * vec2(1.0, 0.72)), an = atan(p.y, p.x);
  float s = sin(an * 3.0 + log(r + 0.12) * 5.0 - tm * 0.5) * 0.5 + 0.5, f = s * 0.75 + 0.5 - r * 0.26;
  vec3 o = mix(a, mix(a, b, 0.55), cut(0.34, f));
  o = mix(o, b, cut(0.62, f)); o = mix(o, c, cut(0.95, f)); o = mix(o, vec3(1.0), cut(-0.42, -r));
  vec2 g = q * 3.2, i = floor(g), d = fract(g) - 0.5; float st = h2(i);
  o = mix(o, vec3(1.0), (1.0 - cut(0.09 * step(0.86, st) * (0.6 + 0.4 * sin(tm * 2.0 + st * 40.0)), length(d))) * step(0.86, st) * (1.0 - cut(0.62, f)));
  gl_FragColor = vec4(o, 1.0);
}`,
  });
}

const LANDMARKS = {
  /* The beacon: a great lighthouse of an older people. A stepped foot with buttresses and a flight of stairs, a tapering
     shaft with ring courses and lit slits, a gallery on corbels, and a lantern house of slim pillars under a bronze dome,
     where the fire burns. Seen from anywhere by its beam. */
  beacon() {
    if (feline()) return catBeacon(); // C9: a scratching-post tower with the red dot
    const g = new THREE.Group(),
      k = kit(),
      metal = kit(),
      col = 0xa89c88,
      put = (w, h, d, p, c) => k.add(P.box(w, h, d), dk(col, c || 1), p, { uv: 2.6 });
    for (let i = 0; i < 3; i++)
      drum(k, 6.2 - i * 0.7, 6.4 - i * 0.7, 0.6, 8, dk(col, 0.86 + i * 0.06), { y: 0.1 + i * 0.6, ry: PI / 8 }, 2.6);
    shaft(k, 0, 0, 4.1, 2.7, 25, col, 2.6, {
      y: 1.4,
      gaps: [[0, 0, 3.4, 2], ...[0.3, 1.9, 3.6, 5.2].flatMap((a, i) => [[a, 6 + i * 4, 7.8 + i * 4, 0.9]])],
    });
    for (let i = 0; i < 8; i++) {
      // buttresses, each with a sloping cap
      const a = ((i + 0.5) / 8) * 2 * PI,
        x = Math.sin(a) * 4.4,
        z = Math.cos(a) * 4.4;
      put(1, 4.4, 1.4, { x, y: 3.4, z, ry: a }, 0.95);
      k.add(raw(P.box(1.12, 0.3, 1.75).rotateX(0.55)), dk(col, 1.14), { x: x * 0.98, y: 5.75, z: z * 0.98, ry: a }, { uv: 2.6 });
    }
    for (const [y, rr] of [
      [8.6, 3.78],
      [15, 3.42],
      [21.4, 3.06],
    ])
      drum(k, rr + 0.22, rr + 0.12, 0.5, 24, dk(col, 1.16), { y }, 2.6);
    // the door, up its stair
    for (let i = 0; i < 5; i++) put(2.8, 0.34, 0.6, { y: 0.15 + i * 0.28, z: 7.6 - i * 0.62 }, 1.06);
    put(2.8, 1.5, 1.6, { y: 0.6, z: 4.7 }, 1);
    both((s) => put(0.55, 3.2, 0.7, { x: s * 1.25, y: 3, z: 4.15 }, 1.12));
    arch(k, dk(col, 1.14), 2.6, 1.3, 4.2, 4.15, 0.8, 0.6, 9);
    // the gallery
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 2 * PI;
      put(0.36, 1, 0.95, { x: Math.sin(a) * 3.1, y: 26, z: Math.cos(a) * 3.1, ry: a }, 1.02);
    }
    drum(k, 4.1, 3.9, 0.55, 20, dk(col, 1.14), { y: 26.7 }, 2.6);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 2 * PI;
      put(0.22, 0.9, 0.22, { x: Math.sin(a) * 3.85, y: 27.4, z: Math.cos(a) * 3.85, ry: a }, 1.1);
    }
    k.add(raw(new THREE.TorusGeometry(3.85, 0.15, 5, 28).rotateX(PI / 2)), dk(col, 1.2), { y: 27.92 }, { uv: 2.6, edge: 0 });
    // the lantern house
    drum(k, 2.3, 2.5, 0.9, 12, dk(col, 1.06), { y: 27.4 }, 2.6);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * 2 * PI;
      drum(k, 0.2, 0.24, 4.4, 8, dk(col, 1.2), { x: Math.sin(a) * 2.15, y: 30, z: Math.cos(a) * 2.15 }, 2.6);
    }
    drum(k, 2.75, 2.6, 0.5, 16, dk(col, 1.16), { y: 32.4 }, 2.6);
    const BRONZE = 0x4f9a86;
    metal.add(
      raw(
        loft(
          [
            { y: 3.1, r: 0.12 },
            { y: 2.8, r: 0.75 },
            { y: 2.1, r: 1.65 },
            { y: 1.1, r: 2.25 },
            { y: 0, r: 2.55 },
          ],
          { seg: 16, bottom: true },
        ),
      ),
      BRONZE,
      { y: 32.65 },
      { edge: 0, gloss: 0.5 },
    );
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * 2 * PI;
      metal.add(
        tube(
          [
            [0, 3.12, 0, 0.09],
            [Math.sin(a) * 1.68, 2.12, Math.cos(a) * 1.68, 0.09],
            [Math.sin(a) * 2.3, 1.1, Math.cos(a) * 2.3, 0.09],
            [Math.sin(a) * 2.6, 0, Math.cos(a) * 2.6, 0.09],
          ],
          { seg: 4, smooth: 2 },
        ),
        dk(BRONZE, 1.25),
        { y: 32.65 },
        { edge: 0 },
      );
    }
    metal.add(P.cyl(0.08, 0.12, 2.2, 6), 0xd8a840, { y: 36.4 }, { gloss: 0.7 });
    metal.add(P.ball(0.42, 12, 8), 0xe0b048, { y: 36.4 }, { gloss: 0.8 });
    metal.add(
      raw(
        loft(
          [
            { y: 0.9, r: 1.5 },
            { y: 0.4, r: 1.25 },
            { y: 0, r: 0.4 },
          ],
          { seg: 14, bottom: true },
        ),
      ),
      0xb07838,
      { y: 27.9 },
      { edge: 0, gloss: 0.5 },
    );
    g.add(mesh(k, 'stone'), mesh(metal, null, { side: THREE.DoubleSide }));
    g.add(dark(P.box(2, 4.6, 0.3), { y: 3.4, z: 3.55 }));
    const lit = kit();
    for (const [i, a] of [0.3, 1.9, 3.6, 5.2].entries())
      lit.add(P.box(1, 2, 0.1), 0xffd070, {
        x: Math.sin(a) * (3.3 - i * 0.22),
        y: 8.3 + i * 4,
        z: Math.cos(a) * (3.3 - i * 0.22),
        ry: a,
      });
    g.add(new THREE.Mesh(lit.build(), new THREE.MeshBasicMaterial({ vertexColors: true })));
    const f = fire(2.6, true);
    f.position.y = 28.7;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), glowMat(0xffd890, 0.5));
    orb.position.y = 30.3;
    const beam = pillar('beam', 420, 1.9, 0xffb040);
    beam.position.y = 30;
    g.add(f, orb, beam);
    return g;
  },
  /* The god's shrine: a round floor in two steps, five tall stones leaning inward with the god's signs glowing on them, a
     ring of lintels, an altar with offerings, and over it the god's light turning in its rings. */
  shrine(S) {
    const g = new THREE.Group(),
      k = kit(),
      lit = kit(),
      col = R.godOf(S).color,
      ST = 0xaaa498,
      r = dice(S.seed + 77);
    drum(k, 5.7, 5.9, 0.3, 20, dk(ST, 0.86), { y: 0.05 }, 2.4);
    drum(k, 5, 5.1, 0.3, 20, dk(ST, 0.98), { y: 0.33 }, 2.4);
    for (let i = 0; i < 5; i++) {
      const a = ((i + 0.5) / 5) * 2 * PI,
        x = Math.sin(a) * 4.1,
        z = Math.cos(a) * 4.1;
      k.add(
        raw(
          loft(
            [
              { y: 5.3, rx: 0.36, rz: 0.26, n: 5 },
              { y: 4.9, rx: 0.5, rz: 0.34, n: 5 },
              { y: 2.4, rx: 0.56, rz: 0.38, n: 5 },
              { y: 0, rx: 0.66, rz: 0.46, n: 5 },
            ],
            { seg: 12, top: true },
          ).rotateX(-0.07),
        ),
        dk(ST, 0.98 + r() * 0.12),
        { x, y: 0.4, z, ry: a },
        { uv: 3.4, edge: 0 },
      );
      // signs, down the inner and the outer face
      for (let j = 0; j < 4; j++)
        for (const s of [1, -1]) {
          const w = 0.34 - (j % 2) * 0.12,
            d = s * (0.4 - j * -0.012);
          lit.add(raw(P.box(w, 0.07, 0.04)), col, { x: x + Math.sin(a) * d, y: 4.3 - j * 0.72, z: z + Math.cos(a) * d, ry: a });
          lit.add(raw(P.box(0.07, 0.4, 0.04).rotateZ((r() - 0.5) * 1.6)), col, {
            x: x + Math.sin(a) * d,
            y: 4.02 - j * 0.72,
            z: z + Math.cos(a) * d,
            ry: a,
          });
        }
      const b = ((i + 1.5) / 5) * 2 * PI,
        bx = Math.sin(b) * 3.78,
        bz = Math.cos(b) * 3.78,
        ax = Math.sin(a) * 3.78,
        az = Math.cos(a) * 3.78;
      k.add(
        P.box(Math.hypot(bx - ax, bz - az) + 0.55, 0.5, 0.8),
        dk(ST, 1.1),
        { x: (ax + bx) / 2, y: 5.85 + (i % 2) * 0.02, z: (az + bz) / 2, ry: -Math.atan2(bz - az, bx - ax) },
        { uv: 2.4 },
      );
    }
    k.add(P.box(1.9, 0.22, 1.3), dk(ST, 0.9), { y: 0.58 }, { uv: 2.4 });
    k.add(P.box(1.4, 0.75, 0.85), dk(ST, 1.02), { y: 1.05 }, { uv: 2.4 });
    k.add(P.box(1.9, 0.2, 1.2), dk(ST, 1.18), { y: 1.52 }, { uv: 2.4 });
    lit.add(P.box(0.5, 0.06, 0.03), col, { y: 1.12, z: 0.44 });
    lit.add(raw(P.box(0.06, 0.4, 0.03)), col, { y: 1.05, z: 0.44 });
    g.add(mesh(k, 'stone'), new THREE.Mesh(lit.build(), new THREE.MeshBasicMaterial({ vertexColors: true })));
    const small = things(r);
    small.put('candles', -0.62, 0.1, { y: 1.62 });
    small.put('flowers', 0.5, 0.2, { y: 1.6 });
    small.put('candles', 1.5, 1.1, { y: 0.48 });
    small.put('flowers', -1.4, 1.2, { y: 0.48 });
    for (let i = 0; i < 9; i++) small.put('tuft', Math.sin(i * 0.7) * 6.1, Math.cos(i * 0.7) * 6.1, {});
    g.add(small.mesh());
    // the god's light, in its rings
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), glowMat(mix(col, 0xffffff, 0.6), 1)),
      halo = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12), glowMat(col, 0.45));
    orb.position.y = halo.position.y = 3.4;
    g.add(orb, halo);
    for (const [rr, rx, rz] of [
      [1.35, 0.4, 0.2],
      [1.6, 1.4, 0.5],
    ]) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.045, 5, 36), glowMat(mix(col, 0xffffff, 0.25), 1));
      t.position.y = 3.4;
      t.rotation.set(rx, 0, rz);
      g.add(t);
    }
    return g;
  },
  /* A cave: a shoulder of rock in ledges, a mouth under a heavy brow with the dark going back into it, stones and roots at
     its lip. */
  cave(S, st, o) {
    o = o || {};
    const g = new THREE.Group(),
      k = kit(),
      r = dice(((S && S.seed) || 1) + ((st && st.k) || 0) + 5),
      col = o.col || 0x8e8678,
      rock = (rx, ry, rz, p, c, ledge) =>
        k.add(crag(rx, ry, rz, r() * 50, ledge === undefined ? 0.7 : ledge), dk(col, c || 1), p, {
          flat: true,
          uv: 5,
          jitter: 0.05,
        });
    rock(7.2, 5.6, 5, { y: 1.6, z: -3.2 });
    rock(4.6, 4.2, 4.4, { x: -5.6, y: 1, z: -0.6 }, 0.95);
    rock(4.4, 4.6, 4.2, { x: 5.5, y: 1, z: -1 }, 1.03);
    rock(4.9, 1.9, 3.1, { x: 0.3, y: 5.1, z: 0.4, rx: 0.12, rz: 0.05 }, 1.08, 1);
    rock(2.6, 1.7, 2.4, { x: -2.6, y: 6.2, z: -1.6 }, 1); // the brow
    rock(1.7, 2.7, 1.8, { x: -3.1, y: 1.4, z: 2.6 }, 1.02);
    rock(1.6, 2.9, 1.7, { x: 3.2, y: 1.4, z: 2.5 }, 0.97);
    for (let i = 0; i < 7; i++) {
      const a = -1.5 + i * 0.5;
      rock(
        0.5 + r() * 0.7,
        0.4 + r() * 0.5,
        0.5 + r() * 0.6,
        { x: Math.sin(a) * (6.6 + r()), y: 0.15, z: 1.5 + Math.cos(a) * 4 },
        0.95 + r() * 0.1,
        0,
      );
    }
    g.add(mesh(k, 'rock'));
    // the dark, a little way in, and a ring of paler stone round it so the mouth reads
    const hole = new THREE.Shape();
    hole.moveTo(-2.3, -0.4);
    hole.lineTo(2.3, -0.4);
    hole.quadraticCurveTo(2.7, 2.3, 1.5, 3.5);
    hole.quadraticCurveTo(0, 4.5, -1.6, 3.4);
    hole.quadraticCurveTo(-2.7, 2.2, -2.3, -0.4);
    g.add(dark(new THREE.ShapeGeometry(hole), { z: 2.3 }));
    const deep = kit();
    deep.add(
      raw(new THREE.ExtrudeGeometry(hole, { depth: 1.7, bevelEnabled: false })),
      dk(col, 0.42),
      { z: 2.32 },
      { edge: 0, ink: 0 },
    );
    const small = things(r);
    for (let i = 0; i < 4; i++) small.put('roots', -1.5 + i, 3.1, { y: -0.3, ry: 0, h: 4.2, ts: 4 });
    for (let i = 0; i < 6; i++) small.put(i % 3 ? 'tuft' : 'fernlike', -4.4 + i * 1.75, 4.4 + r(), {});
    if (o.more) o.more(small, r);
    g.add(small.mesh(50));
    return g;
  },
  // a beast's den: a cave with bones before it and a bed of torn branches at its lip
  den(S, st) {
    return LANDMARKS.cave(S, st, {
      col: 0x7c7268,
      more(small, r) {
        for (let i = 0; i < 6; i++) small.put('bones', -3 + i * 1.2, 5 + r() * 3, {});
        small.put('nest', 1.6, 4.2, {});
        small.own(
          (T) => {
            // claw marks on a post someone set up as a warning
            T.w(P.cyl(0.13, 0.17, 2.6, 8), 0x6a5038, { y: 1.3 });
            T.w(P.box(1.3, 0.5, 0.09), 0x8a6a48, { y: 2.1, z: 0.14, rz: -0.08 });
            for (const x of [-0.25, 0, 0.25]) T.p(raw(P.box(0.06, 0.44, 0.03).rotateZ(0.35)), 0x8a2a22, { x, y: 2.1, z: 0.2 });
          },
          -4.2,
          7.4,
          { ry: 0.3 },
        );
      },
    });
  },
  // a well: a curb of dressed stones with a coping, a windlass with its crank, rope and bucket, under a little shingled roof
  well() {
    const g = new THREE.Group();
    g.add(
      stuff((T) => {
        const ST = 0xaaa294,
          n = Q.lite ? 8 : 12;
        for (let row = 0; row < 2; row++)
          for (let i = 0; i < n; i++) {
            const a = ((i + row * 0.5) / n) * 2 * PI;
            T.s(
              P.box(((2 * PI * 1.55) / n) * 1.02, 0.44, 0.42),
              dk(ST, 0.92 + ((i * 7 + row * 3) % 4) * 0.05),
              { x: Math.sin(a) * 1.5, y: 0.2 + row * 0.44, z: Math.cos(a) * 1.5, ry: a },
              { uv: 3 },
            );
          }
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * PI;
          T.s(
            P.box(((2 * PI * 1.62) / n) * 1.0, 0.16, 0.62),
            dk(ST, 1.12),
            { x: Math.sin(a) * 1.5, y: 0.94, z: Math.cos(a) * 1.5, ry: a },
            { uv: 3 },
          );
        }
        both((s) => {
          T.w(P.box(0.22, 3.1, 0.22), 0x7a5a3c, { x: s * 1.62, y: 1.6 });
          T.w(raw(P.box(0.13, 0.9, 0.13).rotateZ(s * 0.75)), 0x6a4c32, { x: s * 1.34, y: 2.8 });
        });
        T.w(raw(P.cyl(0.17, 0.17, 2.9, 10).rotateZ(PI / 2)), 0x9a7450, { y: 2.2 });
        T.m(raw(P.cyl(0.05, 0.05, 3.96, 8).rotateZ(PI / 2)), 0x4a4a52, { y: 2.2 }); // its axle, through both posts to the crank
        for (let i = 0; i < 5; i++)
          T.c(raw(new THREE.TorusGeometry(0.19, 0.035, 5, 10).rotateY(PI / 2)), 0xd8c090, { x: -0.16 + i * 0.075, y: 2.2 });
        T.m(raw(P.cyl(0.035, 0.035, 0.55, 6)), 0x4a4a52, { x: 1.95, y: 2.43 });
        T.w(raw(P.cyl(0.05, 0.05, 0.34, 7).rotateZ(PI / 2)), 0x8a6440, { x: 2.1, y: 2.66 });
        T.c(P.cyl(0.028, 0.028, 0.75, 5), 0xd8c090, { x: 0, y: 1.82 });
        // the bucket: staves and two hoops
        T.w(
          raw(
            loft(
              [
                { y: 0.42, r: 0.3 },
                { y: 0, r: 0.24 },
              ],
              { seg: 10, bottom: true },
            ),
          ),
          0x9a6e44,
          { y: 1.1 },
          { edge: 0 },
        );
        T.m(raw(new THREE.TorusGeometry(0.295, 0.022, 4, 14).rotateX(PI / 2)), 0x4a4a52, { y: 1.44 });
        T.m(raw(new THREE.TorusGeometry(0.26, 0.022, 4, 14).rotateX(PI / 2)), 0x4a4a52, { y: 1.22 });
        // the roof, board over board
        both((s) => {
          for (let j = 0; j < 4; j++)
            T.w(raw(P.box(4.1, 0.07, 0.5).rotateX(s * 0.62)), dk(0x8a5a3a, 0.9 + (j % 2) * 0.14), {
              y: 3.86 - j * 0.24,
              z: s * (0.16 + j * 0.34),
            });
          T.w(raw(P.box(0.12, 0.12, 1.75).rotateX(s * 0.62)), 0x6a4c32, { x: -1.62, y: 3.42, z: s * 0.68 });
          T.w(raw(P.box(0.12, 0.12, 1.75).rotateX(s * 0.62)), 0x6a4c32, { x: 1.62, y: 3.42, z: s * 0.68 });
        });
        T.w(P.box(4.2, 0.12, 0.2), 0x6a4c32, { y: 4.0 });
      }),
    );
    const water = new THREE.Mesh(
        new THREE.CircleGeometry(1.32, 16).rotateX(-PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x2c6a94 }),
      ),
      shine = new THREE.Mesh(
        new THREE.RingGeometry(0.7, 0.86, 16, 1, 0.6, 1.5).rotateX(-PI / 2),
        new THREE.MeshBasicMaterial({ color: 0xa8dcf0 }),
      );
    water.position.y = 0.5;
    shine.position.y = 0.52;
    g.add(water, shine);
    return g;
  },
  /* A door to another world: an arch of old stone on a stepped threshold, standing alone, its signs alight, and the sky
     of the other side turning in it. Seen from both sides. */
  door(S, st) {
    const g = new THREE.Group(),
      k = kit(),
      lit = kit(),
      glow = st.back ? 0x9fd0f8 : 0xb48ce0,
      ST = 0x8e887c;
    k.add(P.box(8.4, 0.5, 4.4), dk(ST, 0.86), { y: 0.02 }, { uv: 2.6 });
    k.add(P.box(7.2, 0.3, 3.2), dk(ST, 1.0), { y: 0.36 }, { uv: 2.6 });
    both((s) => {
      k.add(P.box(1.7, 0.7, 1.9), dk(ST, 0.92), { x: s * 2.75, y: 0.8 }, { uv: 2.6 });
      for (let i = 0; i < 4; i++)
        k.add(
          P.box(1.24 - (i % 2) * 0.08, 0.92, 1.3 - (i % 2) * 0.08),
          dk(ST, 1 + (i % 2) * 0.07),
          { x: s * 2.75, y: 1.6 + i * 0.92, ry: 0 },
          { uv: 2.6 },
        );
      k.add(P.box(1.6, 0.34, 1.7), dk(ST, 1.15), { x: s * 2.75, y: 4.95 }, { uv: 2.6 });
      for (const f of [1, -1])
        for (let i = 0; i < 4; i++) {
          lit.add(raw(P.box(0.42 - (i % 2) * 0.16, 0.08, 0.05)), glow, { x: s * 2.75, y: 1.75 + i * 0.9, z: f * 0.65 });
          lit.add(raw(P.box(0.08, 0.38, 0.05).rotateZ(s * (0.5 - (i % 3) * 0.45))), glow, {
            x: s * 2.75,
            y: 1.5 + i * 0.9,
            z: f * 0.65,
          });
        }
    });
    arch(k, dk(ST, 1.08), 2.6, 2.7, 5.1, 0, 1.25, 1.05, 11);
    for (const f of [1, -1]) lit.add(raw(P.cyl(0.24, 0.24, 0.05, 12).rotateX(PI / 2)), glow, { y: 7.85, z: f * 0.72 });
    // stones that have come away, and hang where they were
    for (const [x, y, z, s] of [
      [-3.7, 7.4, 0.3, 0.5],
      [-4.2, 8.3, -0.2, 0.34],
      [3.9, 7.9, 0.1, 0.42],
      [3.4, 9, 0.3, 0.26],
    ])
      k.add(crag(s, s * 0.8, s, x * 7, 0), dk(ST, 1.05), { x, y, z }, { flat: true, uv: 2.6 });
    g.add(mesh(k, 'stone'), new THREE.Mesh(lit.build(), new THREE.MeshBasicMaterial({ vertexColors: true })));
    const hole = new THREE.Shape();
    hole.moveTo(-2.2, 0);
    hole.lineTo(2.2, 0);
    hole.lineTo(2.2, 5.1);
    hole.absarc(0, 5.1, 2.2, 0, PI, false);
    const sky = new THREE.Mesh(new THREE.ShapeGeometry(hole, 14), portalMat(glow));
    sky.position.y = 0.5;
    sky.onBeforeRender = () => (DOOR_T.value = performance.now() / 1000);
    g.add(sky);
    return g;
  },
  // the locked place, by its kind
  vault(S, st, at) {
    return VAULTS[S.quest.vault.id === 'castle' || S.quest.vault.id === 'barrow' ? S.quest.vault.id : 'temple'](S, at);
  },
  /* A place in the sky, from below: the place itself, rock hanging under it, high up and a little faded like a mountain on
     the skyline, and its shadow on the ground. */
  shadow(S, st) {
    const g = new THREE.Group(),
      k = (S.skies || []).find((x) => x.id === st.sky),
      kind = k ? k.kind : 'isle',
      up = new THREE.Group(),
      shade = new THREE.Mesh(new THREE.CircleGeometry(16, 24).rotateX(-PI / 2), glowMat(0x1d2430, 0.35, true));
    shade.position.y = 0.4;
    g.add(shade);
    if (kind === 'moon') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(55, 28, 18), moonMat());
      up.add(m);
      up.position.y = 420;
    } else {
      const rock = kit(),
        top = kit(),
        plain = kit(),
        r = dice(S.seed + String(st.sky).length * 31);
      rock.add(crag(34, 9, 34, 3, 0.4), 0x9a8c78, { y: -8 }, { flat: true, uv: 22 });
      for (const [x, z, s, d] of [
        [0, 0, 22, 34],
        [14, 8, 11, 20],
        [-15, 5, 12, 24],
        [3, -16, 12, 18],
        [-4, 17, 9, 15],
      ])
        rock.add(crag(s, d, s, x + d, 0.6), dk(0x9a8c78, 0.86 + r() * 0.14), { x, y: -12 - d * 0.35, z }, { flat: true, uv: 22 });
      const ground = kind === 'city' ? 0xece6d8 : 0x86ac58;
      top.add(
        raw(
          loft(
            [
              { y: 2, r: 30 },
              { y: 1, r: 34 },
              { y: -4, r: 34.6 },
            ],
            { seg: 22, top: true },
          ),
        ),
        ground,
        {},
        { edge: 0 },
      );
      if (kind === 'castle') {
        for (const [x, z, rr, h] of [
          [0, 0, 6, 34],
          [14, 9, 3.6, 22],
          [-14, 9, 3.6, 22],
          [12, -12, 3.4, 26],
          [-12, -12, 3.4, 20],
        ]) {
          plain.add(P.cyl(rr, rr * 1.08, h, 14), 0xd8d0c0, { x, y: h / 2, z }, { edge: 0 });
          plain.add(P.cyl(rr * 1.2, rr * 1.1, 2, 14), 0xe8e2d4, { x, y: h, z }, { edge: 0 });
          plain.add(P.cone(rr * 1.35, rr * 2.4, 14), 0x4a6a9a, { x, y: h + 1 + rr * 1.2, z }, { edge: 0 });
        }
        for (const [x, z, w, ry] of [
          [0, 11, 26, 0],
          [0, -13, 24, 0],
          [14, -2, 20, PI / 2],
          [-14, -2, 20, PI / 2],
        ])
          plain.add(P.box(w, 11, 3), 0xc8c0b0, { x, y: 5.5, z, ry });
      } else if (kind === 'city')
        for (let i = 0; i < 16; i++) {
          const a = i * 2.4,
            d = 5 + i * 1.45,
            h = 6 + ((i * 5) % 4) * 3 + (i < 2 ? 12 : 0),
            w = 5 + (i % 3) * 1.4;
          plain.add(P.box(w, h, w), [0xf6efe0, 0xf0dcc0, 0xe8e4ea][i % 3], {
            x: Math.cos(a) * d,
            y: h / 2 + 1,
            z: Math.sin(a) * d,
            ry: a,
          });
          if (i % 2)
            plain.add(
              P.ball(w * 0.52, 14, 8),
              [0x3a8aa0, 0xd8a040, 0xc85a4a][i % 3],
              { x: Math.cos(a) * d, y: h + 1, z: Math.sin(a) * d },
              { edge: 0 },
            );
          else
            plain.add(P.cone(w * 0.8, w * 0.7, 4), 0xc8704a, {
              x: Math.cos(a) * d,
              y: h + 1 + w * 0.35,
              z: Math.sin(a) * d,
              ry: PI / 4 - a,
            });
        }
      else {
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4,
            d = 6 + i * 1.9,
            s = 3 + r() * 2.4;
          plain.add(P.cyl(0.5, 0.8, 6, 6), 0x6a4c34, { x: Math.cos(a) * d, y: 4, z: Math.sin(a) * d });
          plain.add(
            sculpt(10, 7, (x, y, z) => [x * s, y * s * 0.85, z * s]),
            dk(0x5a8a42, 0.9 + r() * 0.25),
            { x: Math.cos(a) * d, y: 7 + s * 0.6, z: Math.sin(a) * d },
            { edge: 0 },
          );
        }
        for (const [x, z, h] of [
          [4, 3, 13],
          [9, 1, 8],
          [-1, 7, 10],
        ])
          plain.add(P.cyl(1.2, 1.3, h, 10), 0xe0d8c4, { x, y: h / 2 + 1, z });
      }
      const air = { fog: false, transparent: true, opacity: 0.9 };
      up.add(
        new THREE.Mesh(rock.build(), kitMat(Object.assign({ map: surface('rock') }, air))),
        new THREE.Mesh(top.build(), kitMat(air)),
      );
      if (!plain.empty) up.add(new THREE.Mesh(plain.build(), kitMat(air)));
      up.position.y = 130;
    }
    g.add(up);
    return g;
  },
  /* A place in the water, from the shore: a ship on her side with a broken mast; a raft town's huts and masts; rock with a
     dark mouth; the shell roofs of the merfolk's halls; the tops of drowned pillars. */
  seaplace(S, st) {
    const p = (S.seaPlaces || []).find((x) => x.id === st.place);
    return (SEAPLACES[p ? p.kind : 'wreck'] || SEAPLACES.drowned)(dice(S.seed + String(st.place).length * 17));
  },
  // someone's fire in the wilds: a log to sit on, a pot, a bedroll and a pack (only the ashes, once they have gone on)
  wayfarer(S, st) {
    const g = new THREE.Group();
    if (st.gone) {
      g.add(
        stuff((T) => {
          for (let i = 0; i < 9; i++)
            T.p(
              P.blob(0.2 + (i % 3) * 0.03, 0),
              0x8a847a,
              { x: Math.cos(i * 0.7) * 0.72, y: 0.08, z: Math.sin(i * 0.7) * 0.72, ry: i },
              { flat: true },
            );
          T.p(
            sculpt(12, 5, (a, b, c) => [a * 0.62, Math.max(0, b) * 0.1 + 0.01, c * 0.62]),
            0x6a645e,
            {},
            { edge: 0 },
          );
          for (const a of [0.4, 2.2, 3.9])
            T.w(raw(P.cyl(0.06, 0.08, 0.8, 7).rotateZ(PI / 2)), 0x2c2826, {
              x: Math.cos(a) * 0.2,
              y: 0.12,
              z: Math.sin(a) * 0.2,
              ry: a,
            });
        }),
      );
      return g;
    }
    g.add(
      fire(0.9),
      stuff((T) => {
        // the log to sit on, its ends cut clean
        T.w(raw(P.cyl(0.27, 0.3, 2, 12).rotateZ(PI / 2)), 0x7a5a3c, { x: 2.35, y: 0.28, z: 0.7, ry: 1.25 }, { uv: 1.6 });
        for (const s of [-1, 1])
          T.w(raw(P.cyl(0.25, 0.25, 0.02, 12).rotateZ(PI / 2)), 0xd8b080, {
            x: 2.35 + s * 0.318,
            y: 0.28,
            z: 0.7 - s * 0.955,
            ry: 1.25,
          });
        // the pot over the fire
        for (const a of [0.3, 2.4, 4.5])
          T.w(
            tube(
              [
                [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95, 0.04],
                [0, 1.75, 0, 0.03],
              ],
              { seg: 6 },
            ),
            0x6a4c32,
            {},
          );
        T.m(P.cyl(0.012, 0.012, 0.55, 4), 0x3a3a42, { y: 1.42 });
        T.m(
          raw(
            loft(
              [
                { y: 0.3, r: 0.25 },
                { y: 0.2, r: 0.3 },
                { y: 0.06, r: 0.24 },
                { y: 0, r: 0.1 },
              ],
              { seg: 12, bottom: true },
            ),
          ),
          0x3a3a42,
          { y: 0.86 },
          { edge: 0 },
        );
        T.p(P.cyl(0.24, 0.24, 0.02, 12), 0xc8904a, { y: 1.12 });
        // a bedroll laid out, a pack against it
        T.c(
          sculpt(10, 5, (a, b, c) => [a * 0.42, 0.1 + b * 0.09, c * 1.0]),
          0x8a4a42,
          { x: -1.7, z: 1.1, ry: 0.9 },
        );
        T.c(
          sculpt(8, 5, (a, b, c) => [a * 0.34, 0.2 + b * 0.12, c * 0.18]),
          0xeadfc6,
          { x: -2.34, z: 1.6, ry: 0.9 },
        );
        T.c(
          sculpt(10, 7, (a, b, c) => [a * 0.3, 0.38 + b * 0.36, c * 0.24]),
          0x7a6a3e,
          { x: -1.5, z: -0.8, ry: 0.5 },
        );
        T.c(raw(P.cyl(0.13, 0.13, 0.66, 10).rotateZ(PI / 2)), 0x4a6a8a, { x: -1.5, y: 0.8, z: -0.8, ry: 0.5 });
      }),
    );
    return g;
  },
  // raiders' camp: three tents round a fire, stakes toward the land, their banner, a rack of spears, plunder
  camp() {
    const g = new THREE.Group(),
      K = { cloth: kit(), wood: kit(), plain: kit() };
    for (const [x, z, ry, c, s] of [
      [-4.2, -2, 1.0, '#9a6a44', 1.05],
      [3.4, -3.4, -0.5, '#8a7a4e', 1.1],
      [0.2, -5.4, 0.1, '#7a5a4a', 1.2],
    ])
      tent(K, x, 0, z, ry, c, s);
    g.add(
      mesh(K.cloth, 'cloth', { side: THREE.DoubleSide }),
      mesh(K.wood, 'wood'),
      mesh(K.plain, null, { side: THREE.DoubleSide }),
    );
    g.add(
      fire(1.3),
      stuff((T) => {
        for (let i = 0; i < 13; i++) {
          const a = 0.75 + i * 0.4;
          T.w(raw(P.cyl(0.1, 0.14, 2.2, 7).translate(0, 1.1, 0).rotateX(0.5)), dk(0x7a5a3c, 0.9 + (i % 3) * 0.1), {
            x: Math.sin(a) * 8,
            y: -0.1,
            z: Math.cos(a) * 8,
            ry: a,
          });
          T.w(raw(P.cone(0.1, 0.45, 7).translate(0, 2.42, 0).rotateX(0.5)), 0xd8b080, {
            x: Math.sin(a) * 8,
            y: -0.1,
            z: Math.cos(a) * 8,
            ry: a,
          });
        }
        T.w(P.cyl(0.07, 0.09, 5, 8), 0x6a4a32, { x: 2.4, y: 2.5, z: 1.4 });
        T.w(raw(P.cyl(0.045, 0.045, 1.5, 6).rotateZ(PI / 2)), 0x6a4a32, { x: 2.4, y: 4.7, z: 1.4 });
        T.c(
          grid(6, 4, false, (q, c) => [
            2.4 + (c / 4 - 0.5) * 1.3,
            4.66 - q * 0.4 - (q === 5 ? (c % 2) * 0.34 : 0),
            1.42 + Math.sin(q * 1.2 + c) * 0.05,
          ]),
          0xa83a30,
          {},
          { edge: 0 },
        );
        T.p(P.ball(0.24, 12, 8), 0xf0e6cc, { x: 2.4, y: 3.7, z: 1.5, sz: 0.35 }, { edge: 0 });
        both((s) => T.p(P.ball(0.065, 8, 6), 0x2a2024, { x: 2.4 + s * 0.09, y: 3.73, z: 1.6, sz: 0.4 }, { edge: 0 }));
        T.p(P.box(0.2, 0.12, 0.1), 0xf0e6cc, { x: 2.4, y: 3.47, z: 1.5 });
        // spears in a rack
        both((s) => T.w(P.box(0.1, 1.5, 0.1), 0x6a4a32, { x: -2.6 + s * 0.9, y: 0.75, z: 2.7 }));
        for (const y of [0.55, 1.35]) T.w(P.box(2.1, 0.09, 0.09), 0x6a4a32, { x: -2.6, y, z: 2.7 });
        for (let i = 0; i < 5; i++) {
          T.w(raw(P.cyl(0.03, 0.03, 2.5, 6).rotateX(-0.14)), 0xa07a50, { x: -3.3 + i * 0.35, y: 1.25, z: 2.86 });
          T.m(raw(P.cone(0.07, 0.34, 5).translate(0, 1.4, 0).rotateX(-0.14)), 0xb8bcc4, { x: -3.3 + i * 0.35, y: 1.25, z: 2.86 });
        }
      }),
    );
    const small = things(dice(71));
    small.put('crates', 4.6, 1.2, {});
    small.put('barrels', -5.6, 1.4, {});
    small.put('bones', 1.2, 2.6, {});
    g.add(small.mesh(40));
    return g;
  },
  siege(S, st) {
    return LANDMARKS.camp(S, st);
  },
  // someone living rough: a lean-to of poles and hide, a bed under it, a line of washing
  shelter() {
    const g = new THREE.Group();
    g.add(
      stuff((T) => leanTo(T, 0x9a7a54, false)),
      fire(0.6).translateX(1.5).translateZ(2.6),
    );
    return g;
  },
  // someone lost: a lean-to come half down, a torn blanket, a boot, a rag on a stick to be found by
  lost() {
    const g = new THREE.Group();
    g.add(
      stuff((T) => {
        leanTo(T, 0x7a7a5a, true);
        T.w(raw(P.cyl(0.045, 0.06, 3.4, 7).rotateZ(-0.08)), 0x8a6a48, { x: 2.7, y: 1.6, z: 1.2 });
        T.c(
          grid(4, 4, false, (q, c) => [
            2.86 + c * 0.24,
            3.1 - q * 0.17 - c * 0.05 + (c === 4 ? (q % 2) * 0.1 : 0),
            1.2 + 0.09 * Math.sin(c * 1.7 + q),
          ]),
          0xc84a34,
          {},
          { edge: 0 },
        );
        T.p(
          sculpt(9, 6, (a, b, c) => [a * 0.09, 0.08 + b * 0.075, c * 0.2]),
          0x5a3a28,
          { x: 1.2, z: 1.9, ry: 0.7 },
        );
        T.p(P.cyl(0.085, 0.09, 0.24, 9), 0x5a3a28, { x: 1.12, y: 0.22, z: 1.8 });
      }),
    );
    return g;
  },
  // a black stone in a ring of dead ground
  stone() {
    const g = new THREE.Group(),
      small = things(dice(9)),
      ring = new THREE.Mesh(
        grid(5, 28, true, (q, c) => {
          const a = (c / 28) * 2 * PI,
            rr = [0.01, 2.4, 4.4, 5.6, 6.2][q] * (q > 2 ? 1 + 0.09 * Math.sin(c * 2.7) : 1);
          return [Math.cos(a) * rr, 0.09 - q * 0.012, -Math.sin(a) * rr];
        }),
        glowMat(0x4e4a52, 0.6, true),
      );
    ring.material.side = THREE.DoubleSide;
    small.put('monolith', 0, 0, { ry: 0, y: 0 });
    for (let i = 0; i < 5; i++) small.put('bones', Math.cos(i * 1.3) * 3.4, Math.sin(i * 1.3) * 3.4, {});
    const m = small.mesh(60);
    m.scale.setScalar(1.75);
    g.add(ring, m);
    return g;
  },
  // a patch of healing herbs, in flower, a string of cut ones drying
  herbs() {
    const g = new THREE.Group(),
      small = things(dice(4));
    for (let i = 0; i < 6; i++)
      small.put('herbs', Math.cos(i * 2.4) * (0.5 + i * 0.42), Math.sin(i * 2.4) * (0.5 + i * 0.42), {});
    g.add(small.mesh(50));
    return g;
  },
  // a cache: a cairn of flat stones over a lidded box, a stick with a rag to find it by
  cache() {
    const g = new THREE.Group(),
      r = dice(33);
    g.add(
      stuff((T) => {
        T.w(P.box(1.3, 0.62, 0.85), 0x8a6440, { y: 0.32, z: 0.55 });
        T.w(P.box(1.4, 0.12, 0.95), 0x9a7450, { y: 0.68, z: 0.52, rx: -0.12 });
        both((s) => T.m(P.box(0.09, 0.66, 0.9), 0x4a4a52, { x: s * 0.42, y: 0.34, z: 0.55 }));
        T.m(P.box(0.2, 0.22, 0.06), 0xc8a050, { y: 0.46, z: 0.99 });
        for (let i = 0; i < 16; i++) {
          const row = Math.floor(i / 5),
            a = i * 1.26 + row * 0.5,
            d = 0.85 - row * 0.25;
          T.s(
            crag(0.46 - row * 0.05, 0.19, 0.38 - row * 0.04, i * 3.3, 0),
            dk(0x9c958a, 0.88 + r() * 0.25),
            { x: Math.cos(a) * d, y: 0.16 + row * 0.34, z: -0.45 + Math.sin(a) * d * 0.7, ry: a, rx: (r() - 0.5) * 0.2 },
            { flat: true },
          );
        }
        T.w(raw(P.cyl(0.035, 0.05, 2.1, 6).rotateZ(0.1)), 0x7a5a3c, { x: -0.1, y: 1.5, z: -0.5 });
        T.c(
          grid(3, 4, false, (q, c) => [-0.2 + c * 0.17, 2.4 - q * 0.17, -0.5 + 0.06 * Math.sin(c * 1.9 + q)]),
          0xc8542e,
          {},
          { edge: 0 },
        );
      }),
    );
    return g;
  },
};
// a lean-to: two forked poles, a ridge, hide over ribs down to the ground behind; `down`: half fallen and torn
function leanTo(T, c, down) {
  const POLE = 0x7a5a3c,
    h = (x) => (down && x < 0 ? 0.75 : 1.95),
    ridge = (u) => h(-1) + (h(1) - h(-1)) * ((u + 1.7) / 3.4);
  both((s) => {
    T.w(raw(P.cyl(0.06, 0.08, h(s) + 0.3, 7)), POLE, { x: s * 1.6, y: (h(s) + 0.3) / 2, z: 0.6 });
    T.w(raw(P.cyl(0.04, 0.05, 0.5, 6).rotateX(0.6)), POLE, { x: s * 1.6, y: h(s) + 0.15, z: 0.72 });
  });
  T.w(
    tube(
      [
        [-1.95, ridge(-1.95) + 0.06, 0.6, 0.06],
        [1.95, ridge(1.95) + 0.06, 0.6, 0.055],
      ],
      { seg: 7 },
    ),
    dk(POLE, 1.1),
    {},
  );
  for (let i = 0; i < 5; i++) {
    const x = -1.5 + i * 0.75;
    T.w(
      tube(
        [
          [x, ridge(x) + 0.12, 0.75, 0.035],
          [x * 1.04, 0, -1.7, 0.045],
        ],
        { seg: 6 },
      ),
      dk(POLE, 0.95),
      {},
    );
  }
  T.c(
    grid(8, 10, false, (q, k) => {
      const t = q / 7,
        u = (k / 10 - 0.5) * 3.7,
        torn = down && q === 0 ? 0.35 * Math.abs(Math.sin(k * 2.3)) : 0,
        f = t + torn * 0.4;
      return [u, ridge(u) * (1 - f) + 0.17 - 0.09 * Math.sin(k * 2.51 + 0.6) * Math.sin(t * PI), 0.78 - f * 2.6];
    }),
    c,
    {},
    { edge: 0, uv: 1.4 },
  );
  for (const [x, z, w, d] of [
    [-0.9, -0.3, 0.7, 0.6],
    [0.7, 0.05, 0.5, 0.5],
  ])
    T.c(raw(P.box(w, 0.03, d).rotateX(0.64)), dk(c, 0.72), { x, y: ridge(x) * (1 - (0.78 - z) / 2.6) + 0.2, z }, { edge: 0 });
  T.p(
    sculpt(12, 5, (a, b, e) => [a * 1.25, 0.05 + Math.max(0, b) * 0.12, e * 0.6]),
    0xb09a58,
    { x: -0.1, z: -0.35 },
    { edge: 0 },
  ); // straw to lie on
  T.c(
    sculpt(12, 5, (a, b, e) => [a * 0.9, 0.17 + b * 0.09, e * 0.42]),
    down ? 0x6a5a7a : 0x8a4a42,
    { x: 0.15, z: -0.3, ry: down ? 0.5 : 0 },
    { edge: 0 },
  );
  T.p(P.cyl(0.13, 0.1, 0.2, 9), 0x8a6a4a, { x: 1.2, y: 0.1, z: 0.4 });
}

const VAULTS = {
  // a castle: curtain walls with merlons, four round towers under pointed roofs, a gatehouse with its grating, a keep
  castle() {
    const g = new THREE.Group(),
      k = kit(),
      roof = kit(),
      ST = 0xa49c8e,
      U = 2.8,
      put = (w, h, d, p, c) => k.add(P.box(w, h, d), dk(ST, c || 1), p, { uv: U });
    const wall = (x, z, w, d) => {
      put(w, 7.2, d, { x, y: 3.4, z });
      put(w + 0.3, 0.9, d + 0.5, { x, y: 0.2, z }, 0.86);
      put(w + 0.1, 0.34, d + 0.45, { x, y: 6.5, z }, 1.14);
    };
    wall(0, -8, 16, 1.6);
    wall(-8, 0, 1.6, 16);
    wall(8, 0, 1.6, 16);
    wall(-5.4, 8, 5.4, 1.6);
    wall(5.4, 8, 5.4, 1.6);
    for (const [x0, z0, x1, z1] of [
      [-6, -8, 6, -8],
      [-8, -6, -8, 6],
      [8, -6, 8, 6],
      [-6, 8, -2.4, 8],
      [2.4, 8, 6, 8],
    ])
      merlons((w, h, t, p) => put(w, h, t, p, 1.05), x0, z0, x1, z1, 7, 1.7, 0.95, 0.8);
    for (const [x, z] of [
      [-8, -8],
      [8, -8],
      [-8, 8],
      [8, 8],
    ]) {
      const out = Math.atan2(x, z);
      shaft(k, x, z, 2.9, 2.6, 11.5, ST, U, {
        gaps: [
          [out, 4, 5.8, 0.7],
          [out + 1.2, 7.5, 9.2, 0.7],
          [out - 1.2, 7.5, 9.2, 0.7],
        ],
      });
      drum(k, 3.15, 2.75, 0.8, 16, dk(ST, 1.12), { x, y: 11.4, z }, U);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 2 * PI;
        put(0.8, 0.9, 0.45, { x: x + Math.sin(a) * 2.9, y: 12.2, z: z + Math.cos(a) * 2.9, ry: a }, 1.05);
      }
      spire(roof, x, 12.4, z, 2.7, 5, 0x5a6a8e);
      roof.add(P.cyl(0.05, 0.05, 1.4, 5), 0x4a4a52, { x, y: 18, z });
      roof.add(P.box(1.1, 0.5, 0.03), 0xb84a3c, { x: x + 0.58, y: 18.4, z });
    }
    // the gatehouse
    both((s) => {
      shaft(k, s * 2.55, 8.9, 1.35, 1.25, 9, ST, U, { gaps: [[0, 5, 6.5, 0.6]] });
      drum(k, 1.6, 1.35, 0.5, 14, dk(ST, 1.14), { x: s * 2.55, y: 9.1, z: 8.9 }, U);
      spire(roof, s * 2.55, 9.35, 8.9, 1.4, 2.9, 0x5a6a8e);
    });
    put(4, 3.6, 2, { y: 6.8, z: 8.3 }, 1.03);
    merlons((w, h, t, p) => put(w, h, t, p, 1.08), -1.5, 9.1, 1.5, 9.1, 8.5, 1, 0.6, 0.4);
    arch(k, dk(ST, 1.16), U, 1.75, 3.1, 9.2, 0.7, 0.55, 9);
    // the keep behind the wall
    put(6.4, 13, 6.4, { y: 6.4, z: -2 }, 1.04);
    put(7, 0.5, 7, { y: 12.8, z: -2 }, 1.16);
    for (const [a, b, c, d] of [
      [-3, 1.1, 3, 1.1],
      [-3, -5.1, 3, -5.1],
      [-3.1, -5, -3.1, 1],
      [3.1, -5, 3.1, 1],
    ])
      merlons((w, h, t, p) => put(w, h, t, p, 1.08), a, b, c, d, 13, 1.3, 0.75, 0.5);
    both((s) => put(1.1, 13.4, 1.1, { x: s * 3.2, y: 6.6, z: 1.2 }, 0.96));
    roof.add(P.cone(3.9, 4.4, 4), 0x5a6a8e, { y: 15.2, z: -2, ry: PI / 4 }, { flat: true, slope: true, uv: 2.4 });
    g.add(mesh(k, 'stone'), mesh(roof, 'shingle'));
    g.add(dark(P.box(3.2, 5, 0.2), { y: 2.4, z: 8.6 }));
    for (const [x, y] of [
      [-1.4, 9.4],
      [1.4, 9.4],
      [0, 10.2],
    ])
      g.add(dark(P.box(0.7, 1.5, 0.1), { x, y, z: 1.22 }));
    g.add(
      stuff((T) => {
        for (let i = 0; i < 7; i++) T.m(P.box(0.12, 4.6, 0.12), 0x5a5a64, { x: -1.35 + i * 0.45, y: 2.9, z: 8.95 });
        for (let i = 0; i < 6; i++) T.m(P.box(3.1, 0.12, 0.14), 0x5a5a64, { y: 1 + i * 0.75, z: 8.98 });
        for (let i = 0; i < 7; i++) T.w(P.box(3.4, 0.16, 0.6), dk(0x7a5a3c, 0.9 + (i % 2) * 0.14), { y: 0.12, z: 10 + i * 0.62 });
        both((s) => {
          T.c(
            grid(6, 4, false, (q, c) => [
              s * 5.4 + (c / 4 - 0.5) * 1.3,
              6 - q * 0.62 - (q === 5 ? Math.abs(c - 2) * -0.25 : 0),
              8.92 + 0.04 * Math.sin(c * 2 + q),
            ]),
            0xa83a34,
            {},
            { edge: 0 },
          );
          T.m(
            tube(
              [
                [s * 1.5, 4.6, 9.3, 0.05],
                [s * 1.55, 0.3, 14, 0.05],
              ],
              { seg: 5 },
            ),
            0x4a4a54,
            {},
            { edge: 0 },
          );
        });
      }, 90),
    );
    return g;
  },
  // a barrow: a long mound under turf, a kerb of stones, a passage between uprights under a great lintel, its slab ajar
  barrow(S, at) {
    const g = new THREE.Group(),
      k = kit(),
      turf = kit(),
      r = dice(S.seed + 3),
      ST = 0xa29a8c;
    turf.add(
      sculpt(26, 13, (a, b, c) => {
        const y = Math.max(-0.02, b),
          cut = c > 0.78 && Math.abs(a) < 0.35 ? 0.9 : 1; // drawn in where the passage opens
        return [a * 11, y * 6.2 * (0.94 + 0.06 * Math.sin(a * 5 + c * 4)), c * 11.4 * cut];
      }),
      at && at.biome && at.biome.colors ? mix(parseInt(at.biome.colors[0].slice(1), 16), 0x7f9e54, 0.4) : 0x7f9e54, // the land's own turf
      {},
      { edge: 0 },
    );
    const up = (rx, ry, rz, p, c, s) => k.add(crag(rx, ry, rz, s, 0), dk(ST, c || 1), p, { flat: true, uv: 4 });
    for (let i = 0; i < 26; i++) {
      const a = 0.32 + (i / 25) * (2 * PI - 0.64);
      up(
        0.75 + r() * 0.3,
        0.6 + r() * 0.4,
        0.5,
        { x: Math.sin(a) * 11.2, y: 0.35, z: Math.cos(a) * 11.5, ry: a },
        0.92 + r() * 0.16,
        i,
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = 0.5 + (i / 8) * (2 * PI - 1);
      up(
        0.62,
        2 + r() * 0.9,
        0.42,
        { x: Math.sin(a) * 14, y: 0.8, z: Math.cos(a) * 14.4, ry: a + r() * 0.4, rz: (r() - 0.5) * 0.24 },
        1.05,
        40 + i,
      );
    }
    both((s) => {
      up(0.75, 2.6, 0.8, { x: s * 2.05, y: 1.6, z: 11.3, rz: s * -0.04 }, 1.08, 60 + s);
      up(0.6, 1.9, 1.3, { x: s * 3.2, y: 1.0, z: 11.6, ry: s * 0.5 }, 0.96, 63 + s);
      up(0.6, 1.4, 1.2, { x: s * 4.3, y: 0.7, z: 12.2, ry: s * 0.7 }, 1, 66 + s);
    });
    up(3.4, 0.75, 1.1, { y: 4.45, z: 11.2, rz: 0.02 }, 1.14, 70);
    k.add(P.box(2, 3.1, 0.4), dk(ST, 1.2), { x: 1.5, y: 1.55, z: 12.2, ry: -0.5, rz: 0.03 }, { uv: 5 });
    // cut in the slab and the lintel: rings within rings, as old as the mound
    const rings = kit(),
      ringAt = (x, y, z, s, ry) => {
        for (const q of [0.5, 0.33, 0.16])
          rings.add(raw(new THREE.TorusGeometry(q * s, 0.035, 4, 22)), 0x5a5248, { x, y, z, ry }, { edge: 0, ink: 0 });
      };
    ringAt(1.4, 2.2, 12.42, 1.2, -0.5);
    ringAt(1.4, 1.05, 12.42, 0.8, -0.5);
    ringAt(-1.3, 4.45, 12.22, 0.8, 0);
    ringAt(1.3, 4.45, 12.22, 0.8, 0);
    g.add(mesh(turf, 'dirt'), mesh(k, 'rock'), mesh(rings), dark(P.box(3, 3.9, 0.2), { y: 1.9, z: 10.9 }));
    const small = things(r);
    for (let i = 0; i < 26; i++) {
      const a = r() * 2 * PI,
        d = r() * 0.9;
      small.put(i % 5 ? 'tuft' : 'flowers', Math.sin(a) * d * 11, Math.cos(a) * d * 11.4, {
        y: 6.1 * Math.sqrt(1 - d * d) - 0.1,
      });
    }
    small.put('bones', -2.2, 13, {});
    small.put('candles', -1.3, 12.6, {});
    g.add(small.mesh(60));
    return g;
  },
  // a temple: a stepped mount with a stair up its face, a pillared hall on top under a low pediment, green with age
  temple(S) {
    const g = new THREE.Group(),
      k = kit(),
      r = dice(S.seed + 13),
      ST = 0x8fa8a0,
      U = 2.8,
      tier = (i) => 9 - i * 1.9,
      put = (w, h, d, p, c) => k.add(P.box(w, h, d), dk(ST, c || 1), p, { uv: U });
    for (let i = 0; i < 4; i++) {
      const a = tier(i);
      put(a * 2, 1.8, a * 2, { y: 0.8 + i * 1.8 }, 0.9 + i * 0.05);
      put(a * 2 + 0.3, 0.3, a * 2 + 0.3, { y: 1.6 + i * 1.8 }, 1.16);
      // a frieze of squares along each step
      if (!Q.lite)
        for (let j = 0; j < Math.round(a * 1.1); j++)
          both(
            (s) =>
              Math.abs(j - (Math.round(a * 1.1) - 1) / 2) * 1.8 > 2.4 &&
              put(0.8, 0.8, 0.16, { x: (j - (Math.round(a * 1.1) - 1) / 2) * 1.8, y: 0.78 + i * 1.8, z: s * (a + 0.03) }, 1.1),
          );
    }
    for (let i = 0; i < 16; i++) put(3.6, 0.5, 0.72, { y: 0.15 + i * 0.44, z: 10.4 - i * 0.47 }, 1 + (i % 2) * 0.08);
    both((s) => {
      for (let i = 0; i < 4; i++) put(0.8, 1.9, 2.1, { x: s * 2.2, y: 0.75 + i * 1.8, z: 9.5 - i * 1.9 }, 1.12);
    });
    const y0 = 7.35;
    for (const x of [-2.8, -1.5, 1.5, 2.8])
      for (const z of [2.8, -2.8])
        drum(k, 0.32, 0.38, 4.2, 12, dk(ST, 1.2), { x, y: y0 + 2.3, z }, U),
          put(0.95, 0.3, 0.95, { x, y: y0 + 4.5, z }, 1.22),
          put(0.95, 0.3, 0.95, { x, y: y0 + 0.15, z }, 1.05);
    put(5, 4.2, 4.4, { y: y0 + 2.1, z: -0.5 }, 0.96);
    put(7.2, 0.7, 7.2, { y: y0 + 5 }, 1.1);
    put(7.7, 0.24, 7.7, { y: y0 + 5.45 }, 1.24);
    k.add(P.prism(7.5, 1.8, 7.4), dk(ST, 1.08), { y: y0 + 5.55 }, { uv: U });
    k.add(raw(P.cyl(0.55, 0.55, 0.12, 16).rotateX(PI / 2)), 0xd8b050, { y: y0 + 6.2, z: 3.74 }, { edge: 0 });
    g.add(mesh(k, 'stone'), dark(P.box(2.2, 3.4, 0.12), { y: y0 + 1.7, z: 1.76 }));
    const small = things(r, { c: dk(ST, 1.1) });
    both((s) => {
      small.put('statue', s * 3.4, 10.4, { ry: 0 });
      small.put('brazier', s * 1.35, 3.3, { y: y0, ry: 0 });
    });
    for (let i = 0; i < 22; i++) {
      const t = Math.floor(r() * 4),
        a = tier(t) - 0.6,
        side = r() < 0.5 ? 1 : -1,
        along = (r() - 0.5) * 2 * a;
      if (Math.abs(along) < 2.8) continue;
      small.put(i % 3 ? 'fernlike' : 'tuft', i % 2 ? along : side * a, i % 2 ? side * a : along, { y: 1.75 + t * 1.8 });
    }
    g.add(small.mesh(60));
    return g;
  },
};

// the moon hanging close: seas and craters drawn in flat tones, lit from one side
let MOON = null;
function moonMat() {
  if (MOON) return MOON;
  MOON = new THREE.ShaderMaterial({
    vertexShader:
      'varying vec3 q; void main(){ q = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 q;
float cut(float e, float v) { float w = fwidth(v) * 0.8 + 1e-4; return smoothstep(e - w, e + w, v); }
void main() {
  float sea = sin(q.x * 4.0 + sin(q.y * 5.0)) + sin(q.z * 5.0 + q.y * 3.0) * 0.8;
  vec3 c = mix(vec3(0.93, 0.93, 0.95), vec3(0.76, 0.78, 0.85), cut(0.55, sea));
  for (int i = 0; i < 9; i++) {
    float f = float(i); vec3 p = normalize(vec3(sin(f * 2.4), cos(f * 1.7) * 0.9 - 0.3, cos(f * 2.4)));
    float d = distance(q, p), r = 0.09 + 0.1 * fract(f * 0.37);
    c = mix(c, vec3(0.99), (1.0 - cut(r * 1.15, d)) * cut(r, d));
    c = mix(c, vec3(0.7, 0.72, 0.8), 1.0 - cut(r, d));
  }
  gl_FragColor = vec4(c * mix(0.72, 1.0, cut(-0.25, dot(q, normalize(vec3(0.6, 0.3, 0.7))))), 1.0);
}`,
  });
  MOON.dispose = () => {};
  return MOON;
}

const SEAPLACES = {
  wreck() {
    const g = new THREE.Group();
    g.add(
      stuff((T) => {
        // her hull, heeled over and half under, planks sprung on the near side
        const at = (t, a) => {
          const u = t * 2 - 1,
            wide = 2.5 * Math.pow(Math.max(0.0001, 1 - Math.pow(Math.abs(u), 2.6)), 0.7) + 0.12,
            deep = 2.6 - 0.5 * u * u + (u > 0 ? u * u * u * -0.5 : 0);
          return [Math.sin(a) * wide, -Math.cos(a) * deep + 2 + u * u * 0.9, u * 8.2];
        };
        const hull = raw(grid(17, 14, false, (q, c) => at(q / 16, (c / 14 - 0.5) * PI * 1.02)));
        const lean = (gg) => gg.rotateZ(0.42).rotateX(-0.1).translate(0, 0.2, 0);
        T.w(lean(hull), 0x7a5c42, {}, { uv: 1.8, edge: 0 });
        for (let i = 1; i < 8; i++) {
          // ribs standing above the broken rail
          const p = [];
          for (let j = 0; j < 7; j++)
            p.push([...at(i / 8, (j / 6 - 0.5) * PI * 1.16).map((v, n) => (n === 0 ? v * 0.95 : v)), 0.12]);
          T.w(lean(raw(tube(p, { seg: 5, smooth: 2 }))), 0x5e4632, {}, { edge: 0 });
        }
        both((s) =>
          T.w(
            lean(
              raw(
                tube(
                  [0.06, 0.25, 0.5, 0.75, 0.94].map((t) => [...at(t, s * PI * 0.51), 0.12]),
                  { seg: 5, smooth: 3 },
                ),
              ),
            ),
            0x9a7450,
            {},
            { edge: 0 },
          ),
        );
        T.w(lean(raw(P.box(3.6, 0.14, 7).translate(0, 1.45, 0.4))), 0x9a7a58, {}, { uv: 1.4, along: true });
        // the mast, snapped, and what is left of the sail
        T.w(lean(raw(P.cyl(0.17, 0.24, 6.4, 9).translate(0, 4.6, 0.6))), 0x8a6644, {});
        T.w(raw(P.cyl(0.1, 0.16, 4.6, 8).rotateZ(1.1)), 0x8a6644, { x: -5.2, y: 5.6, z: 0.6 });
        T.w(
          lean(
            raw(
              P.cyl(0.09, 0.09, 4.4, 7)
                .rotateZ(PI / 2)
                .translate(0, 6.4, 0.75),
            ),
          ),
          0x7a5a3c,
          {},
        );
        T.c(
          lean(
            raw(
              grid(8, 8, false, (q, c) => [
                (c / 8 - 0.5) * 4,
                6.35 - q * 0.42 * (1 - 0.35 * Math.abs(Math.sin(c * 1.9))),
                0.85 + 0.35 * Math.sin((q / 7) * PI) + 0.08 * Math.sin(c * 2),
              ]),
            ),
          ),
          0xe0d4b8,
          {},
          { edge: 0 },
        );
        T.w(
          lean(
            raw(
              tube(
                [
                  [0, 2.3, 8, 0.14],
                  [0, 3.6, 11, 0.07],
                ],
                { seg: 7 },
              ),
            ),
          ),
          0x8a6644,
          {},
        );
      }, 80),
    );
    return g;
  },
  raft() {
    const g = new THREE.Group();
    g.add(
      stuff((T) => {
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9,
            x = Math.cos(a) * 7 * (i ? 1 : 0),
            z = Math.sin(a) * 7 * (i ? 1 : 0),
            w = 5.4;
          for (let j = 0; j < 6; j++)
            T.w(P.box(w, 0.24, w / 6 - 0.05), dk(0xa07a50, 0.88 + ((j * 3 + i) % 4) * 0.07), {
              x: x + (Math.sin(a) * ((j - 2.5) * w)) / 6,
              y: 0.7,
              z: z + (Math.cos(a) * ((j - 2.5) * w)) / 6,
              ry: a,
            });
          both((s) =>
            T.w(raw(P.cyl(0.42, 0.42, w * 0.9, 10).rotateX(PI / 2)), 0x6e5038, {
              x: x + Math.cos(a) * s * 1.8,
              y: 0.3,
              z: z - Math.sin(a) * s * 1.8,
              ry: a,
            }),
          );
          // a hut with a hooped roof of cloth
          if (i % 2) {
            T.w(P.box(3, 1.7, 2.7), 0x9a7450, { x, y: 1.65, z, ry: a });
            T.c(
              raw(
                grid(7, 4, false, (q, c) => [Math.cos((q / 6) * PI) * 1.75, Math.sin((q / 6) * PI) * 1.25, (c / 4 - 0.5) * 3.2]),
              ),
              [0xc8603c, 0x3a7a8a, 0xd8a848][i % 3],
              { x, y: 2.45, z, ry: a },
              { edge: 0 },
            );
            T.w(
              raw(
                P.cyl(1.5, 1.5, 2.6, 16)
                  .rotateX(PI / 2)
                  .scale(0.98, 0.76, 1),
              ),
              0x8a6644,
              { x, y: 2.45, z, ry: a },
              { edge: 0 },
            );
            T.p(P.box(0.85, 1.35, 0.06), 0x2a1f1c, { x: x + Math.sin(a) * 1.36, y: 1.5, z: z + Math.cos(a) * 1.36, ry: a });
          }
        }
        for (const [x, z, h, c] of [
          [0, 0, 9, 0xf0e2c4],
          [6.6, 1.2, 6.6, 0xe8d2a8],
        ]) {
          T.w(P.cyl(0.13, 0.2, h, 9), 0x8a6440, { x, y: h / 2 + 0.7, z });
          T.w(raw(P.cyl(0.08, 0.08, 4, 7).rotateZ(PI / 2)), 0x7a5636, { x, y: h - 0.4, z });
          T.c(
            raw(
              grid(8, 8, false, (q, k) => [
                (k / 8 - 0.5) * (3.8 - q * 0.06),
                -q * 0.52,
                0.7 * Math.sin((q / 7) * PI) * (1 - ((k / 8 - 0.5) * 2) ** 2 * 0.5),
              ]),
            ),
            c,
            { x, y: h - 0.45, z: z + 0.12 },
            { edge: 0 },
          );
          T.c(
            raw(grid(2, 5, false, (q, k) => [k * 0.3, -q * 0.4 * (1 - k / 5.2), 0.08 * Math.sin(k * 2)])),
            0xc84a3a,
            { x, y: h + 0.75, z },
            { edge: 0 },
          );
        }
        for (let i = 0; i < 6; i++)
          T.p(
            P.ball(0.16, 9, 7),
            [0xffd070, 0xff9a50][i % 2],
            { x: 1 + i * 0.95, y: 4.6 - Math.sin((i / 5) * PI) * 0.7, z: 0.2 + i * 0.16 },
            { edge: 0 },
          );
      }, 80),
    );
    return g;
  },
  seacave(r) {
    const g = LANDMARKS.cave({ seed: 900 + Math.floor(r() * 99) }, null, {
      col: 0x6e7470,
      more(small) {
        for (let i = 0; i < 5; i++) small.put('corals', -4 + i * 2, 5.2, { y: -0.2 });
      },
    });
    g.position.y = -0.6;
    const out = new THREE.Group();
    out.add(g);
    return out;
  },
  merhall(r) {
    const g = new THREE.Group();
    g.add(
      stuff((T) => {
        // spires roofed with shell, their feet under water, round a great pearl on a stalk
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + 0.2,
            h = 3.4 + (i % 3) * 1.3,
            x = Math.cos(a) * 5.2,
            z = Math.sin(a) * 5.2;
          T.s(
            raw(
              loft(
                [
                  { y: h, r: 0.7 },
                  { y: h * 0.5, r: 0.82 },
                  { y: -1.4, r: 1.15 },
                ],
                { seg: 12 },
              ),
            ),
            0x7ec2b0,
            { x, z },
            { edge: 0 },
          );
          T.p(
            raw(
              loft(
                [
                  { y: 2.8, r: 0.03 },
                  { y: 1.9, r: 0.34 },
                  { y: 0.8, r: 0.86 },
                  { y: 0, r: 1.12 },
                ],
                { seg: 18, bottom: true, fold: (q) => 1 + 0.08 * Math.cos(q * 9) },
              ),
            ),
            [0xf2a88e, 0xf0d0a0, 0xd890b0][i % 3],
            { x, y: h, z },
            { edge: 0, gloss: 0.4 },
          );
          T.p(P.box(0.4, 0.95, 0.06), 0x24505c, {
            x: x + Math.cos(a) * 0.8,
            y: h * 0.6,
            z: z + Math.sin(a) * 0.8,
            ry: PI / 2 - a,
          });
        }
        T.s(
          raw(
            loft(
              [
                { y: 2.6, r: 1.1 },
                { y: 1.8, r: 0.5 },
                { y: -1, r: 0.9 },
              ],
              { seg: 12 },
            ),
          ),
          0x7ec2b0,
          {},
          { edge: 0 },
        );
        T.p(P.ball(1.15, 18, 12), 0xfaf0f4, { y: 3.5 }, { edge: 0, gloss: 1 });
      }, 90),
    );
    return g;
  },
  drowned(r) {
    const g = new THREE.Group(),
      k = kit(),
      ST = 0x9ab0a4;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * PI,
        h = 1.2 + r() * 2.8;
      drum(
        k,
        0.42,
        0.46,
        h + 1.4,
        12,
        dk(ST, 0.95 + r() * 0.15),
        { x: Math.cos(a) * 4.6, y: h / 2 - 0.7, z: Math.sin(a) * 4.6, rz: (r() - 0.5) * 0.14 },
        2.4,
      );
      if (h > 2.6)
        k.add(
          P.box(1.3, 0.34, 1.3),
          dk(ST, 1.16),
          { x: Math.cos(a) * 4.6, y: h + 0.14, z: Math.sin(a) * 4.6, ry: a },
          { uv: 2.4 },
        );
    }
    arch(k, ST, 2.4, 1.9, 1.4, -4.8, 0.9, 0.7, 9);
    both((s) => k.add(P.box(0.9, 3, 1), dk(ST, 1.04), { x: s * 1.95, y: 0, z: -4.8 }, { uv: 2.4 }));
    g.add(mesh(k, 'stone'));
    return g;
  },
};
const landmark = (kind, S, st) => (LANDMARKS[kind] ? LANDMARKS[kind](S, st) : null);
export { landmark, LANDMARKS };
