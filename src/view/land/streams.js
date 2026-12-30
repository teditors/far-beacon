/* Running water (commission 15): which way each river goes and how fast, where it breaks round stones, and where it falls.
   The rules know a river as tiles; terrain.js gives each tile its level. From those levels alone:

   - THE CURRENT runs from each tile to the lowest beside it, faster where the drop is greater. The ripples go with it (waters.js).
   - FALLS: where a reach drops more than a man's height to the next, and no road or site is by, the drop is taken all at once, over a ledge
     at the head of a pool, instead of as a slope. The water never stands higher than the river did, so its banks still hold it.
   - STONES stand in the stream, with white water round each on the side it comes from and trailing from it on the other.

   streamsOf is asked by terrain.js while the land is made; streamGroup makes what is drawn beside the water itself. */
import * as THREE from 'three';
import { HALF, TS, clamp } from '../ctx.js';
import { celMat, patch } from '../cel.js';
import { WIND } from '../kit.js';
import { soilTextures } from './soil.js';
import { bySquare, inParts } from '../parts.js';

const LEDGE = 3.5, // the fall's foot is one step of the fine ground from its lip
  FOOT = 2.2, // where the water below is drawn from, so that the fall is steeper than the ground's own grid
  LEAST = 1.05, // metres: less is a rapid, not a fall
  WIDE = 17;
const smooth = (t) => t * t * (3 - 2 * t);

/* wk: 0 dry, 1 water, 2 ice; deepT: 1 the sea or a lake; wl: levels; field(grid, ease): between tiles; barred(e): a road or a site there. */
function streamsOf({ EW, MARGIN, wk, deepT, wl, field, barred }) {
  const n = EW * EW,
    fx = new Float32Array(n),
    fz = new Float32Array(n),
    nbr = [1, -1, EW, -EW],
    river = (e) => wk[e] === 1 && !deepT[e],
    drop = new Float32Array(n),
    to = new Int32Array(n);
  for (let e = EW; e < n - EW; e++) {
    if (!river(e)) continue;
    let b = 0,
      low = wl[e];
    for (const d of nbr) if (wk[e + d] === 1 && wl[e + d] < low) (low = wl[e + d]), (b = d);
    to[e] = b;
    drop[e] = wl[e] - low;
    const v = 0.35 + Math.min(1.1, drop[e] * 0.45);
    if (b) (fx[e] = Math.abs(b) === 1 ? b * v : 0), (fz[e] = Math.abs(b) === 1 ? 0 : (b / EW) * v);
  }
  // a hollow in the river, and its bends, take their way from what is beside them
  for (let pass = 0; pass < 2; pass++) {
    const x = fx.slice(),
      z = fz.slice();
    for (let e = EW; e < n - EW; e++) {
      if (!river(e)) continue;
      let a = x[e] * 2,
        b = z[e] * 2,
        k = 2;
      for (const d of nbr) if (river(e + d)) (a += x[e + d]), (b += z[e + d]), k++;
      (fx[e] = a / k), (fz[e] = b / k);
    }
  }
  // the falls: each the greatest drop for two tiles about, between banks, clear of roads and sites
  const could = (e) => {
    const d = to[e];
    if (!d || drop[e] < LEAST || !river(e + d)) return false;
    const s = Math.abs(d) === 1 ? EW : 1;
    let wide = 0;
    for (const q of [e, e + d])
      for (const o of [0, s, -s]) {
        if (barred(q + o)) return false;
        if (o && wk[q + o]) wide++;
      }
    return wide < 2; // (one more channel may join it: it tapers off there)
  };
  const falls = [],
    at = new Map();
  for (let e = EW * 4; e < n - EW * 4; e++) {
    if (e % EW < 4 || e % EW >= EW - 4 || !could(e)) continue;
    let first = true;
    for (let i = -2; i <= 2 && first; i++)
      for (let j = -2; j <= 2; j++) {
        const q = e + i * EW + j;
        if (q !== e && could(q) && (drop[q] > drop[e] || (drop[q] === drop[e] && q > e))) first = false;
      }
    if (!first) continue;
    const d = to[e],
      dx = Math.abs(d) === 1 ? d : 0,
      dz = dx ? 0 : d / EW,
      f = {
        x: ((e % EW) - MARGIN + 0.5) * TS - HALF,
        z: (Math.floor(e / EW) - MARGIN + 0.5) * TS - HALF,
        dx,
        dz,
        side: [
          dx ? wk[e - EW * dx] || wk[e + d - EW * dx] : wk[e + dz] || wk[e + d + dz],
          dx ? wk[e + EW * dx] || wk[e + d + EW * dx] : wk[e - dz] || wk[e + d - dz],
        ], // is there water to the left and right of it (l > 0, l < 0)?
        up: wl[e],
        dn: wl[e + d],
        e,
      };
    falls.push(f);
    const s = dx ? EW : 1;
    for (const q of [e, e + d]) for (const o of [0, s, -s]) at.set(q + o, f);
  }
  const base = field(wl, true),
    FX = field(fx, false),
    FZ = field(fz, false),
    from = (x, z) => {
      if (!falls.length) return null;
      const f = at.get((Math.floor((z + HALF) / TS) + MARGIN) * EW + Math.floor((x + HALF) / TS) + MARGIN);
      if (!f) return null;
      const s = (x - f.x) * f.dx + (z - f.z) * f.dz,
        l = Math.abs((x - f.x) * f.dz - (z - f.z) * f.dx);
      if (s <= 0 || s >= TS || l >= WIDE + 11) return null;
      return [f, s, l < WIDE ? 1 : 1 - smooth((l - WIDE) / 11)];
    };
  return {
    falls,
    level(x, z) {
      const h = base(x, z),
        q = from(x, z);
      if (!q) return h;
      const [f, s, w] = q;
      return h + (f.up + (f.dn - f.up) * clamp(s / LEDGE, 0, 1) - h) * w;
    },
    // a pool under each fall: how much deeper
    pool(x, z) {
      const q = from(x, z);
      return q ? 1.3 * q[2] * smooth(clamp(q[1] / 7, 0, 1)) * (1 - smooth(clamp((q[1] - 12) / 14, 0, 1))) : 0;
    },
    // out: the current in metres a second (x, z), and how white the water is
    run(x, z, out) {
      out[0] = FX(x, z);
      out[1] = FZ(x, z);
      const q = from(x, z);
      out[2] = q ? q[2] * (1 - smooth(clamp((q[1] - 2) / 15, 0, 1))) : 0;
      return out;
    },
    // where the water's corner at x, z is drawn: those at a fall's foot come in under it
    nudge(x, z) {
      const q = from(x, z);
      if (!q || q[1] < LEDGE - 0.1 || q[1] > 7.1 || q[2] < 0.5) return null;
      const back = q[1] - FOOT;
      return [x - q[0].dx * back, z - q[0].dz * back];
    },
    wakes: [], // filled by stonesIn: { x, y, z, w, turn }
  };
}

/* The stones of river tile x, y. lay(px, pz, w, h, sink) sets one down on the bed; r: the tile's own dice. */
const RUN = [0, 0, 0];
function stonesIn(T, x, y, r, share, lay) {
  const st = T.water.streams,
    x0 = x * TS - HALF,
    z0 = y * TS - HALF,
    one = (px, pz, w, out, wake) => {
      if (T.water.mask(px, pz) < 0.55 || (T.roadNear && T.roadNear(px, pz) < 7)) return;
      const top = T.water.level(px, pz) + out,
        h = (top - T.height(px, pz)) / 0.78;
      if (h <= 0.2) return;
      lay(px, pz, w, Math.max(h, w * 0.6), 0);
      st.run(px, pz, RUN);
      if (wake && Math.hypot(RUN[0], RUN[1]) > 0.15) st.wakes.push({ x: px, y: top - out, z: pz, w, turn: Math.atan2(RUN[0], RUN[1]) }); // prettier-ignore
    };
  const cx = x0 + TS / 2,
    cz = z0 + TS / 2;
  st.run(cx, cz, RUN);
  const fast = Math.hypot(RUN[0], RUN[1]);
  if (fast < 0.12) return;
  // few in slow water, more where it hurries; often two or three together
  let n = Math.floor(r() * (1.2 + fast * 2.6) * share + r() * 0.8);
  while (n-- > 0) {
    const px = x0 + r() * TS,
      pz = z0 + r() * TS,
      w = 0.55 + r() * r() * 1.5;
    one(px, pz, w, 0.12 + w * 0.3 * r(), true);
    if (r() < 0.4) one(px + 1.2 + w + r(), pz + (r() - 0.5) * 3, w * 0.55, 0.12 + 0.2 * r(), true);
  }
  // on the lip of a fall, where they part it, and one at either end
  const f = st.falls.find((f) => Math.abs(f.x - cx) < 1 && Math.abs(f.z - cz) < 1);
  if (f)
    for (const l of [-13.5, -11 + r() * 6, -2 + r() * 5, 5 + r() * 5, 13.5])
      one(f.x + f.dz * l + f.dx * (r() * 1.2 - 0.4), f.z - f.dx * l + f.dz * (r() * 1.2 - 0.4), 1 + r() * 1.1, 0.25 + r() * 0.7, false); // prettier-ignore
}

/* ---------- what is drawn beside the water ---------- */
const MATS = {};
// falling water: long shapes in three tones that go down faster than the eye would follow each, white below
function fallMat() {
  if (MATS.fall) return MATS.fall;
  const m = celMat({ transparent: true, side: THREE.DoubleSide, vertexColors: false, color: 0x6f9fb2 }, {});
  m.dispose = () => {};
  return (MATS.fall = patch(m, 'falling', (sh) => {
    Object.assign(sh.uniforms, { wTime: WIND.time, gM: { value: soilTextures().macro } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 pour; varying vec3 vPour;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPour = pour;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPour; uniform float wTime; uniform sampler2D gM;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float a = texture2D(gM, vec2(vPour.x / 7.0, vPour.y / 31.0 - wTime * 0.075)).g, b = texture2D(gM, vec2(vPour.x / 2.9 + 0.3, vPour.y / 17.0 - wTime * 0.16)).a;
float s = (a - 0.5) * 0.9 + (b - 0.5) * 0.9 + vPour.z * 0.16 - 0.03;
diffuseColor.rgb *= 0.84 + 0.2 * cutS(-0.06, s);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.88, 0.92), cutS(0.08, s) * 0.85);
diffuseColor.a = 0.9 + 0.1 * cutS(0.0, s);`,
      );
  }));
}
// white water round a stone: broken by what drifts down on it
function wakeMat() {
  if (MATS.wake) return MATS.wake;
  const m = celMat({ transparent: true, depthWrite: false, vertexColors: false, color: 0xa9c2d2 }, {});
  m.dispose = () => {};
  return (MATS.wake = patch(m, 'wake', (sh) => {
    Object.assign(sh.uniforms, { wTime: WIND.time, gM: { value: soilTextures().macro } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 trail; varying vec2 vTrail, vAt, vDown;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvTrail = trail; vAt = (instanceMatrix * vec4(position, 1.0)).xz; vDown = normalize(instanceMatrix[2].xz);',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vTrail, vAt, vDown; uniform float wTime; uniform sampler2D gM;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
// (in the water's own frame: long down the stream)
vec2 q = vec2(dot(vAt, vDown), dot(vAt, vec2(-vDown.y, vDown.x))) - vec2(wTime * 0.75, 0.0);
float k = texture2D(gM, q / vec2(9.0, 4.2)).g * 0.55 + texture2D(gM, q / vec2(4.1, 2.3) + 0.4).a * 0.45;
diffuseColor.a = cutS(0.36 + 0.13 * vTrail.y + 0.2 * vTrail.x, k) * 0.9;`,
      );
  }));
}
let WAKE = null;
function wakeGeo() {
  if (WAKE) return WAKE;
  const pos = [],
    trail = [],
    idx = [],
    N = 22;
  // round the front from one side to the other (z is down the stream), and a tail from either end
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * 2 - 1,
      side = Math.sign(u) || 1,
      k = Math.max(0, (Math.abs(u) - 0.45) / 0.55),
      a = (Math.min(0.45, Math.abs(u)) / 0.45) * 1.8,
      x = Math.sin(a) * side * (1 + 0.35 * k - 0.25 * k * k),
      z = -Math.cos(a) + k * 2.9,
      nx = k ? side : Math.sin(a) * side,
      nz = k ? 0 : -Math.cos(a),
      wide = 0.3 + 0.25 * Math.min(1, k * 3);
    pos.push(x * 0.66, 0, z * 0.7, x * 0.66 + nx * wide, 0, z * 0.7 + nz * wide);
    trail.push(k, 0, k, 1); // how far down the tail, and how far out
    if (i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  WAKE = new THREE.BufferGeometry();
  WAKE.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  WAKE.setAttribute('trail', new THREE.Float32BufferAttribute(trail, 2));
  WAKE.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); // prettier-ignore
  WAKE.setIndex(idx);
  WAKE.dispose = () => {};
  return WAKE;
}
function streamGroup(T) {
  const st = T.water && T.water.streams;
  if (!st) return null;
  const g = new THREE.Group();
  if (st.falls.length) {
    const pos = [],
      pour = [],
      nrm = [],
      idx = [],
      C = 34,
      ROWS = 6;
    for (const f of st.falls) {
      const h = f.up - f.dn,
        first = pos.length / 3;
      for (let c = 0; c <= C; c++) {
        const l0 = (c / C - 0.5) * 2 * (WIDE + 3),
          l = f.side[l0 > 0 ? 0 : 1] ? clamp(l0, -WIDE, WIDE) : l0,
          push = 0.35 * Math.sin(l * 0.9 + f.x) + 0.2 * Math.sin(l * 2.3 + f.z), // (the lip is worn, and throws it out here and there)
          there = T.water.mask(f.x + f.dz * l, f.z - f.dx * l) > 0.28 && T.water.mask(f.x + f.dz * l + f.dx * 3, f.z - f.dx * l + f.dz * 3) > 0.28; // prettier-ignore
        for (let q = 0; q <= ROWS; q++) {
          const t = q / ROWS,
            s = -0.5 + (FOOT + 0.75 + push * t) * Math.sqrt(t),
            y = there ? f.up + 0.05 - (h + 0.25) * t : f.dn - 2;
          pos.push(f.x + f.dz * l + f.dx * s, y, f.z - f.dx * l + f.dz * s);
          nrm.push(f.dx * 0.8, 0.6, f.dz * 0.8);
          pour.push(l + f.x * 0.13, h * t, t);
          if (c < C && q < ROWS) {
            const a = first + c * (ROWS + 1) + q;
            idx.push(a, a + 1, a + ROWS + 1, a + 1, a + ROWS + 2, a + ROWS + 1);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('pour', new THREE.Float32BufferAttribute(pour, 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, fallMat());
    m.renderOrder = 3; // over the water
    g.add(...inParts(m, 300, 3));
  }
  if (st.wakes.length) {
    const o = new THREE.Object3D();
    for (const sq of bySquare(st.wakes, 200, (w) => [w.x, w.z])) {
      const m = new THREE.InstancedMesh(wakeGeo(), wakeMat(), sq.list.length);
      sq.list.forEach((w, i) => {
        o.position.set(w.x, w.y + 0.035, w.z);
        o.rotation.y = w.turn;
        o.scale.set(w.w * 1.05, 1, w.w * 1.05);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      m.renderOrder = 3;
      g.add(m);
    }
  }
  g.userData.falls = st.falls; // (for looking at: tools/land.py)
  return g;
}
export { streamsOf, stonesIn, streamGroup };
