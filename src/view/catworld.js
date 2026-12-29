/* The world dressed for Super Feline Mode (commission 9): what the land's own models become when the world is feline
   (view/themeflag.js). Each is a small function the usual model's maker calls in its place or adds to it:
   - the beacon is a great scratching-post tower, wrapped in sisal, with carpeted platforms, a dangling toy, and a red
     laser dot at its top for the beam (catBeacon);
   - your camp is a round cat bed with a cushion, and a warm laptop glowing by the fire (catBed);
   - ruins are cardboard, overgrown with yarn, and big boxes with tape, open flaps and a round door lie among them
     (cardboard);
   - town roofs grow a pair of cat ears at each end of the ridge (roofEars);
   - trees are cat trees: sisal posts with round carpeted platforms in the woodland's own colour (SHAPES.cattree in
     plants.js uses catTree);
   - the sun has whiskers and ears (sunWhiskers).
   Built with the same kit as everything else, in the look's palette where it can be, so the light colours them. */
import * as THREE from 'three';
import { P, kit, kitMat, raw } from './kit.js';
import { loft, sculpt, tube } from './shape.js';
import { pillar } from './fx.js';
import { addOutline } from './outline.js';
import { surface } from './paint.js';
import { Q } from './quality.js';

const PI = Math.PI,
  SISAL = 0xd2b47c,
  CARPET = 0x9a78c0,
  CARD = 0xc89a66;
const mesh = (k, tex, side) => {
  const m = new THREE.Mesh(k.build(), kitMat({ map: tex ? surface(tex) : null, side: side || THREE.FrontSide }));
  addOutline(m, 2, 90);
  return m;
};
const glowMat = (c, o) =>
  new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, fog: false, depthWrite: o >= 1 });
// a post wound round with rope, coil on coil: r thick, from y0 to y1
const sisal = (k, x, z, r, y0, y1, coil, seg) => {
  const n = Math.max(2, Math.round((y1 - y0) / coil)),
    rings = [];
  for (let i = n; i >= 0; i--) {
    const y = ((y1 - y0) * i) / n;
    if (i < n) rings.push({ y: y + ((y1 - y0) / n) * 0.5, r: r * 1.05 });
    rings.push({ y, r: r * 0.93 });
  }
  k.add(raw(loft(rings, { seg: seg || 14, top: true })), SISAL, { x, y: y0, z }, { edge: 0 });
};
// a platform in deep carpet: its edge rolled over, its top a little paler
const plush = (k, x, y, z, r, h, c, seg) => {
  const C = new THREE.Color(c);
  k.add(
    raw(
      loft(
        [
          { y: h, r: r * 0.9 },
          { y: h * 0.8, r: r * 0.985 },
          { y: h * 0.45, r: r * 1.02 },
          { y: h * 0.1, r: r * 0.97 },
          { y: 0, r: r * 0.86 },
        ],
        { seg: seg || 22, top: true, bottom: true },
      ),
    ),
    c,
    { x, y, z },
    { edge: 0 },
  );
  k.add(
    P.cyl(r * 0.8, r * 0.8, 0.03, seg || 22),
    C.clone().lerp(new THREE.Color(0xffffff), 0.2).getHex(),
    { x, y: y + h + 0.012, z },
    { edge: 0, ink: 0 },
  );
};
// a paw print lying flat: s across
const paw = (k, x, y, z, s, c, ry) => {
  const put = (dx, dz, r, sx) =>
    k.add(
      P.cyl(r * s, r * s, 0.03, 12),
      c,
      {
        x: x + (dx * Math.cos(ry || 0) + dz * Math.sin(ry || 0)) * s,
        y,
        z: z + (dz * Math.cos(ry || 0) - dx * Math.sin(ry || 0)) * s,
        sx: sx || 1,
      },
      { edge: 0, ink: 0 },
    );
  put(0, 0.16, 0.27, 1.15);
  for (const [dx, dz] of [
    [-0.36, -0.1],
    [-0.13, -0.33],
    [0.13, -0.33],
    [0.36, -0.1],
  ])
    put(dx, dz, 0.115);
};

// The beacon as a scratching-post tower, 30 m: a rope post, plush platforms on posts of their own, a hammock, toys, a
// bed at the top with ears, the red dot.
function catBeacon() {
  const g = new THREE.Group(),
    k = kit();
  plush(k, 0, 0, 0, 6.2, 1.1, CARPET, 28);
  sisal(k, 0, 0, 2.2, 1.1, 29, 0.62, 18);
  for (const [y, r, x, z, c] of [
    [8, 5, 1.5, 0, 0xe88ab0],
    [16, 4.2, -1.2, 1, 0x6ab0c0],
    [23, 4.6, 0.8, -1.2, CARPET],
  ]) {
    plush(k, x, y, z, r, 0.9, c, 26);
    sisal(k, x + r * 0.72, z, 0.34, y - 4.6, y, 0.3, 9); // a short post under its edge, with its foot
    plush(k, x + r * 0.72, y - 5, z, 0.8, 0.4, c, 12);
  }
  // a cat's own house on the lowest platform, with a round door
  k.add(P.box(3, 2.6, 2.6), 0xf0d8e4, { x: 3.3, y: 10.2, z: 1.6, ry: 0.4 }, { edge: 0.12 });
  k.add(P.prism(3.4, 1.3, 3), 0xc85a86, { x: 3.3, y: 11.5, z: 1.6, ry: 0.4 });
  k.add(
    raw(P.cyl(0.78, 0.78, 0.06, 18).rotateX(PI / 2)),
    0x2a1c2c,
    { x: 3.3 + Math.sin(0.4) * 1.32, y: 10, z: 1.6 + Math.cos(0.4) * 1.32, ry: 0.4 },
    { edge: 0 },
  );
  // the bed at the top: a rolled rim round a cushion, two ears on it
  plush(k, 0, 28.8, 0, 4.2, 0.9, CARPET, 26);
  k.add(raw(new THREE.TorusGeometry(3.5, 0.8, 9, 28).rotateX(PI / 2)), 0xe88ab0, { y: 30.1 }, { edge: 0 });
  k.add(
    sculpt(16, 7, (a, b, c) => [a * 3, b * 0.5, c * 3]),
    0xf8dce8,
    { y: 30.2 },
    { edge: 0 },
  );
  for (const s of [-1, 1]) {
    k.add(raw(P.cone(1.1, 2.2, 4)), 0xe88ab0, { x: s * 2.5, y: 31.7, z: 2.2, rz: s * -0.25 }, { flat: true });
    k.add(raw(P.cone(0.62, 1.3, 4)), 0xffc8d8, { x: s * 2.46, y: 31.5, z: 2.72, rz: s * -0.25 }, { flat: true });
  }
  // toys on strings: a ball, and a fish
  k.add(P.cyl(0.05, 0.05, 3, 5), 0xf4f0e8, { x: -2.9, y: 6.6, z: 1.2 });
  k.add(P.ball(0.7, 16, 12), 0xe8344a, { x: -2.9, y: 4.8, z: 1.2 }, { edge: 0, gloss: 0.8 });
  k.add(P.cyl(0.05, 0.05, 2.4, 5), 0xf4f0e8, { x: -4.4, y: 14.9, z: 2.6 });
  k.add(
    sculpt(12, 8, (a, b, c) => [a * 1.0, b * 0.52, c * 0.3]),
    0x6ab0e0,
    { x: -4.4, y: 13.2, z: 2.6 },
    { edge: 0 },
  );
  k.add(
    raw(
      P.cone(0.5, 0.8, 4)
        .rotateZ(-PI / 2)
        .scale(1, 1, 0.35),
    ),
    0x4a90c8,
    { x: -5.6, y: 13.2, z: 2.6 },
  );
  k.add(P.ball(0.09, 8, 6), 0x1c1a24, { x: -3.75, y: 13.35, z: 2.86 }, { edge: 0 });
  // its door: a flap with a paw on it
  k.add(P.box(2.4, 3.4, 0.4), 0x7a5aa0, { y: 2.7, z: 2.2 });
  k.add(P.box(1.8, 2.8, 0.2), 0x2a1c2c, { y: 2.5, z: 2.4 });
  g.add(mesh(k));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(2, 18, 12), glowMat(0xff2030, 0.95));
  dot.position.y = 33.4;
  const beam = pillar('beam', 420, 1.1, 0xff3040);
  beam.position.y = 30;
  g.add(dot, beam);
  return g;
}
// Your camp: a round cat bed (a rolled rim, a cushion with a paw print) where the tent stood, and a warm laptop by the fire.
function catBed() {
  const g = new THREE.Group(),
    k = kit();
  k.add(raw(new THREE.TorusGeometry(2.25, 0.62, 10, 26).rotateX(PI / 2)), 0xe0608e, { y: 0.55 }, { uv: 2, edge: 0 });
  k.add(
    raw(
      loft(
        [
          { y: 0.55, r: 2.2 },
          { y: 0, r: 2.3 },
        ],
        { seg: 24, bottom: true },
      ),
    ),
    0xc84a7a,
    {},
    { edge: 0 },
  );
  k.add(
    sculpt(20, 7, (a, b, c) => [a * 2.05, b * 0.28, c * 2.05]),
    0xfae0ea,
    { y: 0.78 },
    { edge: 0 },
  );
  paw(k, 0.7, 1.05, 0.9, 1.1, 0xe0608e, 0.3);
  for (const s of [-1, 1])
    k.add(raw(P.cone(0.62, 1.1, 4)), 0xe0608e, { x: s * 1.35, y: 1.35, z: -1.9, rz: s * -0.3 }, { flat: true }); // ears at its head
  // the warm laptop: a base with its keys, and its lid open
  k.add(P.box(1.4, 0.08, 1.0), 0xb8bcc8, { x: -3.2, y: 0.08, z: 0.8 });
  k.add(P.box(1.18, 0.02, 0.5), 0x3a3a44, { x: -3.2, y: 0.13, z: 0.7 }, { edge: 0 });
  k.add(P.box(1.4, 0.95, 0.06), 0xb8bcc8, { x: -3.2, y: 0.54, z: 0.2, rx: -0.25 });
  g.add(mesh(k, 'cloth'));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.78), glowMat(0x9ad0ff, 1));
  screen.position.set(-3.2, 0.55, 0.245);
  screen.rotation.x = -0.25;
  g.add(screen);
  return g;
}
/* Over a ruin: every stone the colour of old boxes, what grows on it turned to yarn, and big cardboard boxes among the
   stones, taped, one flap up, a round door cut in some (seeded, the same each time). */
function cardboard(group, seed) {
  const c1 = new THREE.Color(CARD),
    yarn = new THREE.Color(0xf088b0);
  group.traverse((o) => {
    const at = o.isMesh && !o.userData.outline && o.geometry && o.geometry.attributes.color;
    if (!at || !o.material.map) return;
    const c = at.array;
    for (let i = 0; i < c.length; i += at.itemSize) {
      const lum = c[i] * 0.3 + c[i + 1] * 0.59 + c[i + 2] * 0.11,
        green = c[i + 1] > c[i] * 1.08 && c[i + 1] > c[i + 2] * 1.2,
        to = green ? yarn : c1,
        k = green ? 0.55 + lum : 0.45 + lum * 0.9;
      c[i] = to.r * k;
      c[i + 1] = to.g * k;
      c[i + 2] = to.b * k;
    }
    at.needsUpdate = true;
  });
  let a = (seed | 0) + 12345;
  const r = () => (a = (Math.abs(a) * 16807 + 1) % 2147483647) / 2147483647;
  const k = kit();
  for (let i = 0; i < 6; i++) {
    const w = 1.5 + r() * 1.8,
      h = w * (0.65 + r() * 0.3),
      d = w * (0.75 + r() * 0.2),
      an = (i / 6) * 2 * PI + r() * 0.6,
      ds = 6.4 + r() * 2.4,
      x = Math.sin(an) * ds,
      z = Math.cos(an) * ds,
      ry = an + (r() - 0.5) * 1.2,
      put = (geo, c, lx, ly, lz, o, e) =>
        k.add(
          geo,
          c,
          Object.assign(
            { x: x + lx * Math.cos(ry) + lz * Math.sin(ry), y: ly, z: z + lz * Math.cos(ry) - lx * Math.sin(ry), ry },
            o,
          ),
          e,
        );
    put(P.box(w, h, d), CARD, 0, h / 2 - 0.02, 0, null, { jitter: 0.05 });
    put(P.box(w * 1.004, h * 1.004, 0.2), 0xe8d8a8, 0, h / 2 - 0.01, 0, null, { edge: 0, ink: 0 }); // tape, right round
    if (i % 3 === 0) {
      put(raw(P.cyl(h * 0.27, h * 0.27, 0.03, 18).rotateX(PI / 2)), 0x4a3022, w * 0.16, h * 0.4, d / 2 + 0.01, null, { edge: 0 });
      for (const s of [-1, 1])
        put(
          raw(P.cone(h * 0.13, h * 0.2, 3).scale(1, 1, 0.15)),
          0x4a3022,
          w * 0.16 + s * h * 0.17,
          h * 0.66,
          d / 2 + 0.01,
          null,
          { edge: 0, ink: 0 },
        ); // (the door has ears)
    } else {
      // this way up
      for (const s of [-1, 1]) {
        put(P.box(0.07, h * 0.24, 0.02), 0x8a5a34, w * 0.2 + s * h * 0.1, h * 0.36, d / 2 + 0.01, null, { edge: 0, ink: 0 });
        put(raw(P.cone(h * 0.075, h * 0.12, 3).scale(1, 1, 0.1)), 0x8a5a34, w * 0.2 + s * h * 0.1, h * 0.53, d / 2 + 0.01, null, {
          edge: 0,
          ink: 0,
        });
      }
    }
    for (const s of [-1, 1]) {
      // the flaps, hinged on the long edges, standing open
      const tilt = s * (0.5 + r() * 0.5);
      put(
        raw(
          P.box(w, 0.045, d * 0.48)
            .translate(0, 0, s * d * 0.24)
            .rotateX(-tilt),
        ),
        new THREE.Color(CARD).multiplyScalar(1.1).getHex(),
        0,
        h,
        (s * d) / 2,
        null,
        { jitter: 0.05 },
      );
    }
  }
  // a ball of yarn someone left, unwinding
  const yx = 5.2,
    yz = 5.4;
  k.add(P.ball(0.62, 16, 12), 0xf088b0, { x: yx, y: 0.6, z: yz }, { edge: 0 });
  for (let i = 0; i < 4; i++)
    k.add(
      raw(new THREE.TorusGeometry(0.61, 0.045, 5, 20).rotateY(i * 0.8).rotateX(i * 0.7)),
      0xc85a86,
      { x: yx, y: 0.6, z: yz },
      { edge: 0, ink: 0 },
    );
  k.add(
    tube(
      [
        [yx, 0.06, yz + 0.5, 0.045],
        [yx + 1.2, 0.06, yz + 1.1, 0.045],
        [yx + 1.6, 0.06, yz + 0.1, 0.045],
        [yx + 2.8, 0.06, yz + 0.7, 0.045],
      ],
      { seg: 5, smooth: 4 },
    ),
    0xf088b0,
    {},
    { edge: 0, ink: 0 },
  );
  group.add(mesh(k));
  return group;
}
// Cat ears on a roof ridge: two little cones at each end. K: the town's kit set; along, len, h: the ridge.
function roofEars(K, cx, cz, y, len, along, col) {
  for (const e of [-1, 1]) {
    const ex = along ? 0 : (e * len) / 2 - e * 0.6,
      ez = along ? (e * len) / 2 - e * 0.6 : 0;
    for (const s of [-1, 1]) {
      const ox = along ? s * 0.55 : 0,
        oz = along ? 0 : s * 0.55;
      K.roof.add(
        P.cone(0.8, 1.9, 4),
        col,
        { x: cx + ex + ox * 1.6, y: y + 0.85, z: cz + ez + oz * 1.6, ry: Math.PI / 4 },
        { flat: true, uv: 2 },
      );
    }
  }
}
// A cat tree in a woodland's colour (for plants.js, the same size as its other trees: about 1 across, 4.5 high).
function catTree(k, leaf, far) {
  if (far) {
    k.add(P.cyl(0.14, 0.16, 4.2, 4), SISAL, { y: 2.1 });
    for (const y of [1.6, 3.0, 4.2]) k.add(P.cyl(0.9, 0.9, 0.22, 6), leaf, { y });
    return;
  }
  sisal(k, 0, 0, 0.17, 0, 4.2, Q.lite ? 0.6 : 0.2, 8);
  for (const [y, r, x, z] of [
    [1.5, 0.95, 0.25, 0],
    [2.8, 0.8, -0.2, 0.15],
    [4.0, 0.85, 0, -0.1],
  ])
    plush(k, x, y, z, r, 0.24, leaf, 14);
  // a bed at the top: a rolled rim, a cushion
  k.add(raw(new THREE.TorusGeometry(0.62, 0.17, 6, 14).rotateX(PI / 2)), leaf, { y: 4.42, z: -0.1 }, { edge: 0 });
  k.add(P.cyl(0.56, 0.56, 0.12, 12), 0xf8e4d4, { y: 4.4, z: -0.1 }, { edge: 0 });
  k.add(P.cyl(0.015, 0.015, 0.7, 4), 0xf4f0e8, { x: 0.98, y: 1.2 }, { edge: 0 });
  k.add(P.ball(0.14, 10, 8), 0xe8344a, { x: 0.98, y: 0.8 }, { edge: 0 }); // a toy on a string
}
// Whiskers and ears on the sun's disc (radius r), shown only in the mode.
function sunWhiskers(disc, r, color) {
  const g = new THREE.Group(),
    m = new THREE.MeshBasicMaterial({ color, fog: false, transparent: true, depthWrite: false });
  for (const s of [-1, 1]) {
    for (const w of [-1, 0, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.1, r * 0.05), m);
      p.position.set(s * r * 1.25, -r * 0.15 + w * r * 0.18, 0);
      p.rotation.z = s * w * 0.18;
      g.add(p);
    }
    const ear = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 3), m);
    ear.position.set(s * r * 0.6, r * 0.82, 0);
    ear.rotation.z = Math.PI / 2 + s * 0.35;
    g.add(ear);
  }
  g.renderOrder = -9;
  g.traverse((o) => {
    o.renderOrder = -9;
    o.frustumCulled = false;
  });
  disc.add(g);
  return g;
}
export { catBeacon, catBed, cardboard, roofEars, catTree, sunWhiskers };

/* A cat sitting up on a roof ridge or a flat roof, looking out over the street, its tail hanging down the slope.
   k: a plain kit (the town's `cats`); x, y, z: where it sits; ry: which way it faces; fur: its colour. */
function roofCat(k, x, y, z, ry, fur) {
  const s = 2.6, // roof cats are big cats: they must read from the street
    at = (lx, ly, lz) => {
      const c = Math.cos(ry),
        sn = Math.sin(ry);
      return { x: x + (lx * c + lz * sn) * s, y: y + ly * s, z: z + (-lx * sn + lz * c) * s };
    },
    light = fur === 0x26252a ? 0x3a393f : 0xf2ece2;
  k.add(P.blob(0.2, 1), fur, Object.assign(at(0, 0.2, 0), { sx: s * 0.8, sy: s * 1.2, sz: s * 0.9 }), { round: true }); // body, sitting up
  k.add(P.ball(0.13, 10, 8), fur, Object.assign(at(0, 0.5, 0.06), { s })); // head
  k.add(P.ball(0.05, 6, 4), light, Object.assign(at(0, 0.46, 0.17), { s })); // muzzle
  for (const e of [-1, 1])
    k.add(P.cone(0.05, 0.11, 4), fur, Object.assign(at(e * 0.07, 0.65, 0.04), { s, rz: -e * 0.3, ry }), { flat: true });
  for (let i = 0; i < 5; i++) k.add(P.ball(0.04, 6, 4), fur, Object.assign(at(0.05, 0.05 - i * 0.09, -0.18 - i * 0.03), { s })); // tail down the roof
}
export { roofCat };
