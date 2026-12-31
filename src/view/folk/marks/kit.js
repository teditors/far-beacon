/* For the things a people leaves on its land (commission 17): what several of them need. B is a building being made (frame.js), at the middle of the place, its front to +z.
   Green of the place itself (moss, ivy, a tree come up through a floor) is `moss(B)`; a thing that goes round for ever is told to `turning(B, ...)`, and scene.js turns it. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { sculpt, tube } from '../../shape.js';
import { mix, tone } from '../colour.js';
import { stick } from '../stick.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const TAU = Math.PI * 2;
const GREEN = { cold: '#6f8a72', desert: '#8a9a58', steppe: '#8f9a56', tropical: '#4f9a58', temperate: '#5f9450' };
const moss = (B, i) => tone(GREEN[B.st.folk.land] || GREEN.temperate, [1, 1.12, 0.88][(i || 0) % 3]);
const seeded = (n) => {
  let a = (n * 7919 + 13) >>> 0;
  return () => ((a = (Math.imul(a ^ (a >>> 15), 2246822519) + 0x6d2b79f5) >>> 0), ((a ^ (a >>> 13)) >>> 0) / 4294967296);
};
// a soft lump: moss on a stone, a bush, a hill of a size [x, y, z]
const lump = (B, x, y, z, s, c, o) => B.put(B.K.plain, sculpt(B.lite ? 8 : 13, B.lite ? 5 : 8, (a, b, d) => [a * s[0] * (1 + 0.1 * Math.sin(b * 5 + z)), Math.max(-0.2, b) * s[1], d * s[2] * (1 + 0.08 * Math.sin(a * 6 + x))]), c, x, y, z, null, o || soft); // prettier-ignore
/* A tree of theirs at (x, z), h high: pts of a bent trunk, and leaves in a few lumps */
function tree(B, x, z, h, o) {
  o = o || {};
  const { K } = B,
    r = seeded(Math.round(x * 31 + z * 17 + h * 5)),
    lean = [(r() - 0.5) * h * 0.14, (r() - 0.5) * h * 0.14],
    w = o.w || h * 0.045,
    bark = o.bark || mix(B.L.wood, '#6a5140', 0.5),
    y = o.y || 0;
  B.put(K.plain, tube([[x, y - 0.2, z, w * 1.7], [x + lean[0] * 0.3, y + h * 0.18, z + lean[1] * 0.3, w], [x + lean[0], y + h * 0.62, z + lean[1], w * 0.7]], { seg: 9, smooth: 3 }), bark, 0, 0, 0, null, soft); // prettier-ignore
  const n = o.n || 5;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + r(),
      d = i ? h * 0.2 : 0,
      s = h * (i ? 0.17 + r() * 0.06 : 0.27);
    const [lx, ly, lz] = [x + lean[0] + Math.sin(a) * d, y + h * (i ? 0.6 + r() * 0.18 : 0.8), z + lean[1] + Math.cos(a) * d];
    if (i) stick(B, K.plain, bark, x + lean[0] * 0.8, y + h * 0.45, z + lean[1] * 0.8, lx, ly, lz, w * 0.7);
    B.put(
      K.plain,
      sculpt(B.lite ? 8 : 12, B.lite ? 6 : 8, (p, q, e) => [p * s, q * s * 0.78, e * s]),
      o.leaf || moss(B, i),
      lx,
      ly,
      lz,
      null,
      { edge: 0, ink: 0.7 },
    );
  }
}
// grass and small flowers round the foot of something, r1 out
function tufts(B, r0, r1, n, flowers) {
  const r = seeded(Math.round(r0 * 10 + n));
  for (let i = 0; i < (B.lite ? n / 3 : n); i++) {
    const a = r() * TAU,
      d = r0 + (r1 - r0) * r(),
      s = 0.16 + r() * 0.22,
      [x, z] = [Math.sin(a) * d, Math.cos(a) * d];
    for (const k of [-1, 0, 1]) B.put(B.K.plain, raw(new THREE.ConeGeometry(s * 0.13, s * (k ? 1.5 : 2.1), 3)), moss(B, i + k + 1), x + k * s * 0.2, s * (k ? 0.65 : 0.95), z + k * s * 0.1, { rz: -k * 0.32 + (r() - 0.5) * 0.3 }, flat); // prettier-ignore
    if (flowers && i % 3 === 0)
      B.put(B.K.plain, P.blob(0.07), B.C.flowers[i % B.C.flowers.length], x + 0.1, s * 1.9, z, null, flat);
  }
}
// ivy hanging down a face: put, from (x, y) downward, w wide
function ivy(B, put, x, y, w, h, n) {
  const r = seeded(Math.round(x * 13 + y * 7 + n));
  for (let i = 0; i < (B.lite ? n / 2 : n); i++) {
    const s = 0.2 + r() * 0.26;
    put(
      B.K.plain,
      sculpt(7, 5, (a, b, d) => [a * s, b * s * 1.25, d * s * 0.4]),
      moss(B, i),
      x + (r() - 0.5) * w,
      y - r() ** 1.5 * h,
      0.08,
      null,
      flat,
    );
  }
}
const ball = (B, k, c, x, y, z, r, o) => B.put(k, P.ball(r, 12, 9), c, x, y, z, null, o || soft);
const ringAt = (B, k, c, x, y, z, r, t, turn, o) =>
  B.put(k, raw(new THREE.TorusGeometry(r, t, 7, B.lite ? 16 : 34)), c, x, y, z, turn || null, o || soft);
/* at: where its middle is; make(q): build it round (0, 0, 0) with a B of its own; speed, radians a second round axis (z unless said) */
const turning = (B, at, o, make) => B.turning.push(Object.assign({ at, make }, o));
export {
  GREEN,
  P,
  TAU,
  THREE,
  ball,
  flat,
  ivy,
  lump,
  mix,
  moss,
  raw,
  ringAt,
  sculpt,
  seeded,
  soft,
  stick,
  tone,
  tree,
  tube,
  tufts,
  turning,
};
