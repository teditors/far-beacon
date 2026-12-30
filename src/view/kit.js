/* The modelling kit (commission 5): a model is built from simple parts (boxes, cones, balls...), each with its own
   colour and place, merged into one geometry with the colours in its vertices. One merged model is one draw call, and
   with instancing a whole forest of them is one draw call too. Trees, buildings, people and creatures are all built
   with it. Parts with few sides keep cut faces; round parts are smooth. */
import * as THREE from 'three';
import { celMat, patch } from './cel.js';
import { Q } from './quality.js';
import { edgeOf, edged, hardSides, linesOn } from './edges.js';
import { store } from './stores.js';

// which way a part is longest: 0 x, 1 y, 2 z
function longest(a) {
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < a.length; i++) (lo[i % 3] = Math.min(lo[i % 3], a[i])), (hi[i % 3] = Math.max(hi[i % 3], a[i]));
  const d = [0, 1, 2].map((k) => hi[k] - lo[k]);
  return d.indexOf(Math.max(...d));
}
// A part with every triangle's points its own, and without triangles that have no face (at the tip of a cone).
function whole(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(),
    p = g.attributes.position.array,
    n = p.length / 9,
    same = (a, b) => p[a] === p[b] && p[a + 1] === p[b + 1] && p[a + 2] === p[b + 2],
    keep = [];
  for (let t = 0; t < n; t++) {
    const o = t * 9;
    if (!same(o, o + 3) && !same(o + 3, o + 6) && !same(o, o + 6)) keep.push(t);
  }
  if (keep.length === n) return g;
  for (const k of Object.keys(g.attributes)) {
    const a = g.attributes[k],
      w = a.itemSize * 3,
      out = new a.array.constructor(keep.length * w);
    keep.forEach((t, i) => out.set(a.array.subarray(t * w, (t + 1) * w), i * w));
    g.setAttribute(k, new THREE.BufferAttribute(out, a.itemSize, a.normalized));
  }
  return g;
}
const PREP = store('parts', 500); // parts already made non-indexed, by shape and size
const _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _v = new THREE.Vector3(),
  _s = new THREE.Vector3(),
  _a = new THREE.Vector3(),
  _b = new THREE.Vector3(),
  _n = new THREE.Vector3(),
  _c = new THREE.Color();

// a matrix from a place: { x, y, z, rx, ry, rz, sx, sy, sz, s }
function placeMatrix(p) {
  p = p || {};
  _e.set(p.rx || 0, p.ry || 0, p.rz || 0);
  _q.setFromEuler(_e);
  const s = p.s || 1;
  _s.set((p.sx || 1) * s, (p.sy || 1) * s, (p.sz || 1) * s);
  _v.set(p.x || 0, p.y || 0, p.z || 0);
  return _m.compose(_v, _q, _s);
}

/* A geometry already turned or moved by hand must be passed through raw() first: the kit keeps the usual shapes (box,
   drum, ball...) ready made by their measures, and would otherwise use the unturned one. */
const raw = (g) => ((g.parameters = undefined), g);
// Everything put into any kit while run() runs is moved by fn(positions) once it is in place: a house that leans (folk/odd.js).
// If fn answers false the part is left out: it has come down (folk/meeting.js)
let warp = null;
// (for a hat on a cat: a cat's head is rounder and has ears on, so what it wears sits up between them)
const perched = (p) => {
  for (let i = 0; i < p.length; i += 3) (p[i] *= 0.92), (p[i + 1] += 0.085);
};
function warped(fn, run) {
  warp = fn;
  try {
    return run();
  } finally {
    warp = null;
  }
}
/* In a town thousands of parts meet, and where two faces lie in exactly one plane the graphics chip cannot tell which is in
   front: they flicker as one walks. So each part of a town's kits is grown by a hair of its own, up to a centimetre, no two of
   twenty-one alike and those that follow each other well apart (tools/fighting.py looks for what is left). */
let nth = 0;
function hair(g) {
  const p = g.attributes.position.array,
    n = g.attributes.normal && g.attributes.normal.array,
    e = ((nth++ * 5) % 21) * 0.0005;
  if (!e) return;
  let top = -Infinity;
  for (let i = 1; i < p.length; i += 3) top = Math.max(top, p[i]);
  if (top < 0.4) return; // what lies on the ground is laid in thin layers by hand, and stays so
  let sheet = !!n;
  for (let i = 3; sheet && i < n.length; i += 3) sheet = n[i] * n[0] + n[i + 1] * n[1] + n[i + 2] * n[2] > 0.999;
  for (let k = 0; k < 3; k++) {
    if (sheet) {
      // a sheet has no thickness to grow: it is moved the way it faces
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      for (let i = k; i < p.length; i += 3) p[i] += (n[k] / l) * e;
      continue;
    }
    let lo = Infinity,
      hi = -Infinity;
    for (let i = k; i < p.length; i += 3) (lo = Math.min(lo, p[i])), (hi = Math.max(hi, p[i]));
    const half = (hi - lo) / 2,
      mid = lo + half;
    if (half > 0.001) for (let i = k; i < p.length; i += 3) p[i] = mid + (p[i] - mid) * (1 + e / half);
  }
}
/* A house in pieces (commission 16). A house is some hundreds of parts, and laying them all took thirty to seventy thousandths of a second: whoever was
   walking at the time saw the picture stand still. Within inPieces(run) the kits only write down what is to be laid, and it is then laid part by part, with a
   pause possible after each: the same parts, in the same order, to the last number (tests/rest.test.js looks). */
let queue = null;
function lay() {
  const jobs = queue;
  queue = null;
  for (const job of jobs.splice(0)) job();
  queue = jobs;
}
function* inPieces(run) {
  if (queue) return void run();
  const jobs = (queue = []);
  try {
    run();
  } finally {
    queue = null;
  }
  for (const job of jobs) job(), yield;
}
/* A model being put together. add(geometry, colour, place, opts) puts in one part: opts.flat gives it cut faces,
   opts.shade(y) darkens it by height (for a crown darker underneath), opts.jitter gives each part (each face, if cut) a
   tone of its own, opts.round lights a blob as the ball it stands for, opts.gloss (0 to 1) gives it a drawn highlight, opts.ink: 0
   leaves it without a line round it, opts.edge: 0 without inner lines. build() gives one non-indexed BufferGeometry
   with position, normal, colour, uv and edge. Shapes with more form than these: shape.js. */
// apart: for a town's kits (hair, above)
function kit(apart) {
  const own = [];
  let anyBone = false,
    anyBend = false,
    anyInk = false;
  const put = (geo, color, at, opts, bent) => {
    let g, hard;
    if (geo.parameters) {
      // the same part again (a block, a drum): reuse its prepared form rather than making it anew
      const key = geo.type + JSON.stringify(geo.parameters),
        pre = PREP.get(key) || PREP.set(key, whole(geo)).get(key);
      g = new THREE.BufferGeometry();
      g.setAttribute('position', pre.attributes.position.clone());
      if (pre.attributes.normal) g.setAttribute('normal', pre.attributes.normal.clone());
      if (linesOn() && opts.edge !== 0) hard = pre.hard || (pre.hard = hardSides(pre.attributes.position.array));
    } else {
      g = whole(geo);
      if (linesOn() && opts.edge !== 0) hard = hardSides(g.attributes.position.array);
    }
    geo.dispose();
    if (opts.round) {
      // a blob lit as the ball it stands for: each point's normal points out from the middle (C6: few faces, no facets)
      const p = g.attributes.position,
        nn = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          l = Math.hypot(x, y, z) || 1;
        nn.set([x / l, y / l, z / l], i * 3);
      }
      g.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    }
    g.applyMatrix4(at);
    if (bent && bent(g.attributes.position.array) === false) return self;
    if (apart) hair(g);
    if (opts.flat || !g.attributes.normal) g.computeVertexNormals();
    if (opts.flat) {
      // one normal per face
      const p = g.attributes.position,
        n = g.attributes.normal,
        a = new THREE.Vector3(),
        b = new THREE.Vector3(),
        c = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, i + 1);
        c.fromBufferAttribute(p, i + 2);
        c.sub(b);
        a.sub(b);
        c.cross(a).normalize();
        for (let k = 0; k < 3; k++) n.setXYZ(i + k, c.x, c.y, c.z);
      }
    }
    const p = g.attributes.position,
      col = new Float32Array(p.count * 3);
    _c.set(color);
    let lo = Infinity,
      hi = -Infinity;
    if (opts.shade) for (let i = 0; i < p.count; i++) (lo = Math.min(lo, p.getY(i))), (hi = Math.max(hi, p.getY(i)));
    for (let i = 0; i < p.count; i++) {
      let k = 1;
      if (opts.shade) k *= opts.shade(hi > lo ? (p.getY(i) - lo) / (hi - lo) : 1);
      if (opts.jitter)
        k *= 1 + Math.sin((opts.flat ? Math.floor(i / 3) * 12.9898 : 0) + p.getX(0) * 78.233 + p.getZ(0) * 37.7) * opts.jitter; // a tone of its own for each part (each face, if cut)
      col[i * 3] = _c.r * k;
      col[i * 3 + 1] = _c.g * k;
      col[i * 3 + 2] = _c.b * k;
    }
    if (geo.attributes.color && opts.own) col.set(g.attributes.color.array); // a part with colours of its own
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    // texture coordinates from where each point is, a repeat every opts.uv metres: walls take theirs across and up,
    // floors from above, roofs (opts.slope) across and up the slope, so a texture lines up from part to part
    let uv = new Float32Array(p.count * 2);
    const N = g.attributes.normal.array,
      A = p.array,
      rep = opts.uv || 1,
      long = opts.along ? longest(p.array) : -1; // the grain of wood runs along a part
    for (let i = 0; i < p.count; i++) {
      if (opts.slope) {
        // a roof's face: across the slope and up it, so tiles run in rows and hang the right way
        const t = i - (i % 3);
        if (t === i) {
          _a.fromBufferAttribute(p, t);
          _b.fromBufferAttribute(p, t + 1).sub(_a);
          _v.fromBufferAttribute(p, t + 2).sub(_a);
          _n.crossVectors(_b, _v).normalize();
          const l = Math.hypot(_n.x, _n.z);
          if (l > 0.05) _a.set(_n.z / l, 0, -_n.x / l);
          else _a.set(1, 0, 0);
          _b.crossVectors(_n, _a);
        }
        _v.fromBufferAttribute(p, i);
        uv[i * 2] = _v.dot(_a) / rep;
        uv[i * 2 + 1] = _v.dot(_b) / rep;
        continue;
      }
      const j = i * 3,
        ax = Math.abs(N[j]),
        ay = Math.abs(N[j + 1]),
        az = Math.abs(N[j + 2]),
        f = ay > ax && ay > az ? 1 : ax > az ? 0 : 2, // the way it faces
        u = f === 0 ? 2 : 0,
        v = f === 1 ? 2 : 1,
        turn = v === long;
      uv[i * 2] = A[j + (turn ? v : u)] / rep + (opts.skin || 0);
      uv[i * 2 + 1] = A[j + (turn ? u : v)] / rep;
    }
    if (opts.ownUv) uv = g.attributes.uv.array; // a part that says itself where its surface lies
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (linesOn()) g.setAttribute('edge', new THREE.BufferAttribute(edgeOf(p.array, hard, opts.gloss, !hard), 4, true));
    if (opts.ink !== undefined) (g.userData.ink = opts.ink), (anyInk = true);
    // a moving part (actors.js): which joint it hangs from, and where that joint is
    if (opts.bone !== undefined) {
      const pv = opts.pivot || [0, 0, 0];
      g.userData.bone = opts.bone;
      g.userData.pivot = pv;
      anyBone = true;
    }
    // a second joint down the same limb (a knee, an elbow): where it is, and how far each point turns with it
    if (opts.bend) {
      const kn = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) {
        kn.set(opts.bend.pivot, i * 4);
        kn[i * 4 + 3] = opts.bend.w(p.getX(i), p.getY(i), p.getZ(i));
      }
      g.setAttribute('knee', new THREE.BufferAttribute(kn, 4));
      anyBend = true;
    }
    for (const k of Object.keys(g.attributes))
      if (k !== 'position' && k !== 'normal' && k !== 'color' && k !== 'uv' && k !== 'edge' && k !== 'knee') g.deleteAttribute(k);
    own.push(g);
    return self;
  };
  const self = {
    add(geo, color, place, opts) {
      const at = placeMatrix(place);
      if (!queue) return put(geo, color, at, opts || {}, warp);
      const m = at.clone(),
        w = warp;
      queue.push(() => put(geo, color, m, opts || {}, w));
      return self;
    },
    get empty() {
      if (queue) lay();
      return !own.length;
    },
    get count() {
      if (queue) lay();
      return own.length;
    },
    /* The parts sorted by the square of ground they stand on, `size` metres wide (what is longer than that lies by itself):
       a list of lists, each to be given to build. A kit of fewer than `least` triangles stays whole. */
    lots(size, least) {
      if (queue) lay();
      let n = 0;
      for (const g of own) n += g.attributes.position.count / 3;
      if (n < least) return [own];
      const by = new Map();
      for (const g of own) {
        const p = g.attributes.position.array;
        let x0 = Infinity,
          x1 = -Infinity,
          z0 = Infinity,
          z1 = -Infinity;
        for (let i = 0; i < p.length; i += 3) {
          if (p[i] < x0) x0 = p[i];
          if (p[i] > x1) x1 = p[i];
          if (p[i + 2] < z0) z0 = p[i + 2];
          if (p[i + 2] > z1) z1 = p[i + 2];
        }
        const at = (a, c) => Math.floor((a + c) / 2 / size + 0.5),
          key = Math.max(x1 - x0, z1 - z0) > size ? 'long' : at(x0, x1) + ',' + at(z0, z1);
        (by.get(key) || by.set(key, []).get(key)).push(g);
      }
      return [...by.values()];
    },
    build(some) {
      if (queue) lay();
      const parts = some || own;
      let n = 0;
      for (const g of parts) n += g.attributes.position.count;
      const pos = new Float32Array(n * 3),
        nor = new Float32Array(n * 3),
        col = new Float32Array(n * 3),
        uv = new Float32Array(n * 2),
        edge = linesOn() ? new Int16Array(n * 4) : null,
        ink = anyInk ? new Float32Array(n) : null;
      let o = 0;
      for (const g of parts) {
        pos.set(g.attributes.position.array, o * 3);
        nor.set(g.attributes.normal.array, o * 3);
        col.set(g.attributes.color.array, o * 3);
        uv.set(g.attributes.uv.array, o * 2);
        if (edge && g.attributes.edge) edge.set(g.attributes.edge.array, o * 4);
        if (ink) ink.fill(g.userData.ink === undefined ? 1 : g.userData.ink, o, o + g.attributes.position.count);
        o += g.attributes.position.count;
        g.dispose();
      }
      const out = new THREE.BufferGeometry();
      out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      out.setAttribute('color', new THREE.BufferAttribute(col, 3));
      out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      if (edge) out.setAttribute('edge', new THREE.BufferAttribute(edge, 4, true));
      if (ink) out.setAttribute('ink', new THREE.BufferAttribute(ink, 1)); // folded into the outline's normals (outline.js)
      if (anyBone) {
        const bone = new Float32Array(n),
          piv = new Float32Array(n * 3);
        let q = 0;
        for (const g of parts) {
          const c = g.attributes.position.count,
            b = g.userData.bone || 0,
            pv = g.userData.pivot || [0, 0, 0];
          for (let i = 0; i < c; i++, q++) {
            bone[q] = b;
            piv[q * 3] = pv[0];
            piv[q * 3 + 1] = pv[1];
            piv[q * 3 + 2] = pv[2];
          }
        }
        out.setAttribute('bone', new THREE.BufferAttribute(bone, 1));
        out.setAttribute('pivot', new THREE.BufferAttribute(piv, 3));
        if (anyBend) {
          const kn = new Float32Array(n * 4);
          let w = 0;
          for (const g of parts) {
            if (g.attributes.knee) kn.set(g.attributes.knee.array, w * 4);
            w += g.attributes.position.count;
          }
          out.setAttribute('knee', new THREE.BufferAttribute(kn, 4));
        }
      }
      out.computeBoundingSphere();
      return out;
    },
  };
  return self;
}
// shorthand for the usual parts
const few = (n, most) => (Q.lite ? Math.min(n, most) : n); // Fallback's round things have fewer sides
const P = {
  box,
  cyl: (rt, rb, h, n, _, open) => new THREE.CylinderGeometry(rt, rb, h, few(n || 6, 6), 1, !!open), // open: no ends
  cone: (r, h, n) => new THREE.ConeGeometry(r, h, few(n || 6, 6)),
  ball: (r, w, h) => new THREE.SphereGeometry(r, few(w || 8, 7), few(h || 6, 4)),
  blob: (r, d) => Object.assign(gem(d || 0).scale(r, r, r), { parameters: { radius: r, detail: d || 0 } }),
  plane: (w, h) => new THREE.PlaneGeometry(w, h),
  prism, // a gable roof: w wide (x), h high (y, from 0), d long (z)
};
/* Boxes and many-sided balls are most of what everything is made of, and three.js is slow to make them, so each is made
   once at size one and copied. */
let BOX = null;
function box(w, h, d) {
  BOX = BOX || new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const g = new THREE.BufferGeometry(),
    p = BOX.attributes.position.array.slice();
  for (let i = 0; i < p.length; i += 3) (p[i] *= w), (p[i + 1] *= h), (p[i + 2] *= d);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', BOX.attributes.normal.clone());
  g.setAttribute('uv', BOX.attributes.uv.clone());
  g.type = 'BoxGeometry';
  g.parameters = { width: w, height: h, depth: d };
  return g;
}
const GEMS = [];
// a ball of 20 * 4^detail even faces, a metre in radius, free to be bent into anything
function gem(detail) {
  const of = GEMS[detail] || (GEMS[detail] = new THREE.IcosahedronGeometry(1, detail)),
    g = new THREE.BufferGeometry();
  for (const k in of.attributes) g.setAttribute(k, of.attributes[k].clone());
  g.type = 'IcosahedronGeometry';
  return g;
}
function prism(w, h, d) {
  const a = w / 2,
    b = d / 2,
    v = [
      // the two slopes
      [-a, 0, b],
      [a, 0, b],
      [0, h, b],
      [-a, 0, -b],
      [0, h, -b],
      [a, 0, -b],
    ],
    tri = [
      [0, 1, 2],
      [3, 4, 5], // gable ends
      [0, 2, 4],
      [0, 4, 3], // left slope
      [1, 5, 4],
      [1, 4, 2], // right slope
    ],
    pos = [];
  for (const t of tri) for (const i of t) pos.push(...v[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/* The material for kit models: cel-shaded, reading the vertex colours, with their inner lines (at most `edge` metres
   wide) and, if given, a drawn surface (paint.js) as its map. f: more features of cel.js. */
const kitMat = (extra, f) => celMat(extra, Object.assign({ edge: linesOn() ? 0.012 : 0, surf: !!(extra && extra.map) }, f || {}));

/* Wind: a shared clock, and a material change that sways the top of an instanced model (trees, grass, banners) while
   its foot stays put. Each instance sways in its own time, from where it stands. */
const WIND = { time: { value: 0 }, strength: { value: 1 } };
function swayPatch(sh, amount) {
  sh.uniforms.windTime = WIND.time;
  sh.uniforms.windStrength = WIND.strength;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nuniform float windTime;\nuniform float windStrength;')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
#ifdef USE_INSTANCING
float wph = instanceMatrix[3].x * 0.071 + instanceMatrix[3].z * 0.053;
#else
float wph = 0.0;
#endif
float wk = max(transformed.y, 0.0);
wk *= wk * ${amount.toFixed(3)} * windStrength;
transformed.x += sin(windTime * 1.3 + wph) * wk;
transformed.z += sin(windTime * 0.9 + wph * 1.7) * wk * 0.6;`,
    );
}
function swaying(mat, amount) {
  mat.userData.sway = amount; // for its outline (outline.js), which sways with it
  return patch(mat, 'sway' + amount, (sh) => swayPatch(sh, amount));
}
export { P, WIND, edged, gem, inPieces, kit, kitMat, linesOn, placeMatrix, raw, swayPatch, swaying, perched, warped };
