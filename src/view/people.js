/* People (commission 10): a person about 1.76 m tall, seven and a half heads, facing +z, built with the kit from lofts
   (shape.js): a sculpted head, hair with body to it, clothes cut and folded as clothes are, hands with fingers. Limbs
   bend at the knee and the elbow (actors.js). The face itself (eyes, brows, mouth) is drawn on the head by the actor's
   shader, crisp at any distance, and it blinks (FACE, below).

   personModel(look) gives the merged model, cached. look: all of { cloth, trim, skin, hair, hat } colours; outfit:
   tunic, robe, apron, coat, vest, dress, armour; hairdo: crop, side, long, bun, braid, tail, curls, bald; beard: 0 none,
   1 short, 2 full, 3 long; hatKind: straw, cap, hood, wrap, helm, beret, fur; build: broad, slim or plain; and bits:
   cloak, scarf, satchel, pack, staff, hammer, quill... Which people wear what: dressOf. */
import * as THREE from 'three';
import { V } from './ctx.js';
import { P as PT, kit, perched, raw, warped } from './kit.js';
import { fine, loft, sculpt, soften, sstep, tube } from './shape.js';
import { catHead, catTail } from './catkit.js';
import { LOOK_SWITCHES, Q, lookOn } from './quality.js';
import { share } from './weld.js';
import { HAIR_OF, HATS_OF, WEAR, wear } from './folk/wear.js';
import { smoothNormals } from './outline.js';
import { store } from './stores.js';

/* Commission 16, life (switch `life`): no two heads alike (bones, below), marks of age, sun and accident, a face that
   shows what somebody feels (FACE, aMood), bodies of more sizes, and a neck under every collar. */
LOOK_SWITCHES.push(['life', 'People as they are: faces, gestures, talk']);
const living = () => lookOn('life') && !Q.lite;
const EYE_Y = 1.638, // how high the eyes are, before the head is made larger
  HEAD = 1.09,
  NECK = [0, 1.5, 0]; // where the head turns
const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

/* ---------- the head ----------
   Level sections, from the crown down: y (from the eyes), half width, front, back. */
const SKULL = [
  [0.121, 0.016, 0.012, -0.03],
  [0.114, 0.041, 0.038, -0.058],
  [0.098, 0.061, 0.062, -0.082],
  [0.074, 0.0735, 0.081, -0.097],
  [0.048, 0.0765, 0.0885, -0.101],
  [0.022, 0.0755, 0.0895, -0.099],
  [0.0, 0.074, 0.0845, -0.094],
  [-0.02, 0.0715, 0.087, -0.086],
  [-0.045, 0.0655, 0.088, -0.072],
  [-0.068, 0.0575, 0.0865, -0.055],
  [-0.09, 0.0455, 0.085, -0.032],
  [-0.104, 0.032, 0.079, -0.008],
  [-0.1125, 0.015, 0.066, 0.02],
];
// the section at height y, straight between the nearest two
function section(y, out) {
  let i = 0;
  while (i < SKULL.length - 2 && y < SKULL[i + 1][0]) i++;
  const a = SKULL[i],
    b = SKULL[i + 1],
    t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
  for (let k = 1; k < 4; k++) out[k - 1] = a[k] + (b[k] - a[k]) * t;
  return out;
}
const _s = [0, 0, 0];
// a point of the head's surface: angle a (0 the front), height y; off: how far outside the skin
function skin(a, y, off, wide) {
  section(y, _s);
  const w = _s[0] * (wide || 1),
    mid = (_s[1] + _s[2]) / 2,
    half = (_s[1] - _s[2]) / 2,
    s = Math.sin(a),
    c = Math.cos(a),
    e = 0.93;
  return [Math.sign(s) * Math.pow(Math.abs(s), e) * (w + off), y, mid + Math.sign(c) * Math.pow(Math.abs(c), e) * (half + off)];
}
const gauss = (x, s) => Math.exp(-(x * x) / (2 * s * s));
function headGeo(L) {
  // rows close together round the nose and mouth, sides close together at the front
  const lite = Q.lite,
    rows = lite
      ? [0.121, 0.1, 0.06, 0.02, 0.004, -0.018, -0.034, -0.046, -0.07, -0.092, -0.1125]
      : [
          0.121, 0.116, 0.104, 0.084, 0.06, 0.036, 0.018, 0.008, -0.002, -0.012, -0.021, -0.029, -0.035, -0.04, -0.045, -0.052,
          -0.06, -0.068, -0.078, -0.09, -0.1, -0.108, -0.1125,
        ],
    seg = fine(lite ? 18 : 26),
    big = L.nose || 1,
    N = L.bones || { hook: 0, cheek: 1, brow: 1, chin: 1, tip: 1 },
    wide = L.jaw || 1,
    pos = [],
    idx = [];
  for (const y of rows)
    for (let c = 0; c < seg; c++) {
      const u = (c / seg) * Math.PI * 2,
        a = u - 0.62 * Math.sin(u), // denser at the front
        p = skin(a, y, 0, y < -0.03 ? 1 + (wide - 1) * sstep(-0.03, -0.08, y) : 1);
      if (Math.cos(a) > 0) {
        const x = p[0],
          // the nose: a ridge from between the eyes, fullest at its tip, tucked in sharply below
          ridge = y > 0.014 ? 0 : y > -0.032 ? Math.pow((0.014 - y) / 0.046, 1.25) : sstep(-0.047, -0.034, y);
        p[2] += ridge * 0.0235 * big * gauss(x, (0.0055 + 0.0055 * ridge) * N.tip);
        p[2] += (0.004 + 0.006 * N.hook) * gauss(x, 0.007) * gauss(y - 0.012 + 0.016 * N.hook, 0.012); // the bridge, high on some
        p[2] -= 0.0065 * (gauss(x - 0.031, 0.013) + gauss(x + 0.031, 0.013)) * gauss(y - 0.0, 0.0095); // the sockets
        p[2] += 0.0032 * N.brow * gauss(y - 0.021, 0.007) * gauss(Math.abs(x) - 0.03, 0.02); // the brow
        p[2] += 0.0028 * N.cheek * (gauss(x - 0.042, 0.014) + gauss(x + 0.042, 0.014)) * gauss(y + 0.03, 0.014); // the cheeks
        p[2] += 0.0035 * gauss(x, 0.014) * gauss(y + 0.066, 0.008); // the lips
        p[2] += 0.004 * N.chin * gauss(x, 0.014) * gauss(y + 0.098, 0.01); // the chin
      }
      pos.push(...p);
    }
  const n = rows.length;
  for (let r = 0; r < n - 1; r++)
    for (let c = 0; c < seg; c++) {
      const a = r * seg + c,
        b = r * seg + ((c + 1) % seg);
      idx.push(a, a + seg, b, b, a + seg, b + seg);
    }
  for (const r of [0, n - 1]) {
    const m = pos.length / 3,
      mid = [0, 0, 0];
    for (let c = 0; c < seg; c++) for (let k = 0; k < 3; k++) mid[k] += pos[(r * seg + c) * 3 + k] / seg;
    pos.push(...mid);
    for (let c = 0; c < seg; c++) {
      const a = r * seg + c,
        b = r * seg + ((c + 1) % seg);
      if (r === 0) idx.push(a, b, m);
      else idx.push(b, a, m);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return soften(g, 0.62, 0, 0.0, -0.012, 0.72); // one clean edge of light across the face
}
/* A shell over the head: hair or a beard. over(a, y) says how far inside its area a point is, in metres (negative: not
   covered, and tucked under the skin); thick(a, y) how thick it is there. */
function shell(over, thick, o) {
  const seg = fine(o.seg || 34),
    rows = fine(o.rows || 15),
    y0 = o.y0,
    y1 = o.y1,
    pos = [],
    idx = [];
  for (let r = 0; r <= rows; r++) {
    const t = r / rows,
      y = y0 + (y1 - y0) * (o.even ? t : t * t * 0.35 + t * 0.65);
    for (let c = 0; c < seg; c++) {
      const a = (c / seg) * Math.PI * 2,
        k = sstep(-0.004, 0.012, over(a > Math.PI ? a - Math.PI * 2 : a, y)),
        off = k > 0 ? thick(a > Math.PI ? a - Math.PI * 2 : a, y) * k - 0.004 * (1 - k) : -0.006,
        p = skin(a, y, off);
      if (y > 0.09) p[1] += off * sstep(0.08, 0.121, y) * 1.1;
      pos.push(...p);
    }
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < seg; c++) {
      const a = r * seg + c,
        b = r * seg + ((c + 1) % seg);
      idx.push(a, a + seg, b, b, a + seg, b + seg);
    }
  const m = pos.length / 3;
  let top = 0;
  for (let c = 0; c < seg; c++) top += pos[c * 3 + 1] / seg;
  pos.push(0, top + 0.002, (pos[2] + pos[Math.floor(seg / 2) * 3 + 2]) / 2);
  for (let c = 0; c < seg; c++) idx.push(c, (c + 1) % seg, m);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// how low the hair comes at an angle round the head: the brow, the temple, before the ear, the nape
function hairline(a, high) {
  const b = Math.abs(a);
  return b < 0.75
    ? 0.066 + (high || 0) - 0.012 * sstep(0.35, 0.75, b)
    : b < 1.25
      ? 0.054 + (high || 0) - (0.072 + (high || 0)) * sstep(0.75, 1.2, b)
      : b < 1.75
        ? -0.018 + 0.02 * sstep(1.3, 1.6, b)
        : 0.002 - 0.082 * sstep(1.75, 2.35, b);
}
function hairOn(k, L, o) {
  const c = L.hair,
    d = L.hairdo,
    at = { y: EYE_Y },
    opt = Object.assign({ gloss: 0.12, edge: 0 }, o),
    lock = (n, amp) => (a, y) => 1 + amp * Math.sin(a * n + y * 26);
  if (HAIR_OF[d]) return HAIR_OF[d](k, L, opt, { shell, hairline }); // a people's own (folk/wear.js)
  const strands = lock(9, 0.13);
  if (d === 'bald') {
    k.add(
      shell(
        (a, y) => Math.min(y - hairline(a), 0.03 - y, Math.abs(a) - 1.1),
        () => 0.009,
        { y0: 0.06, y1: -0.085, even: true },
      ),
      c,
      at,
      opt,
    );
    return;
  }
  const thick = { crop: 0.011, side: 0.019, long: 0.018, bun: 0.013, braid: 0.014, tail: 0.013, curls: 0.028 }[d] || 0.014;
  k.add(
    shell(
      (a, y) => {
        let l = hairline(a, d === 'curls' ? -0.006 : 0);
        // a parting on one side, the fringe sweeping down across the brow toward the other
        if (d === 'side') l -= a > -0.25 && a < 1.1 ? 0.026 * Math.sin(((a + 0.25) / 1.35) * Math.PI) : 0;
        if (d === 'long') l -= Math.abs(a) > 0.35 && Math.abs(a) < 1.4 ? 0.03 * sstep(0.3, 0.9, Math.abs(a)) : 0;
        return y - l;
      },
      (a, y) => {
        let t = thick * strands(a, y);
        if (d === 'side') t *= 1 + 0.55 * Math.max(0, Math.sin(a * 0.9 + 0.35)) * (1 - gauss(a + 0.42, 0.12) * 0.8);
        if (d === 'long') t *= 1 - 0.75 * gauss(a, 0.1) * sstep(0.02, 0.08, y);
        if (d === 'curls') t *= 1 + 0.32 * Math.sin(a * 7 + Math.sin(y * 60) * 1.5) * Math.cos(y * 95 + a * 2);
        if (d === 'crop') t *= 0.75 + 0.5 * sstep(0.02, 0.1, y);
        if (L.hatKind) t = Math.min(t, 0.004 + 0.02 * sstep(0.055, 0.02, y)); // pressed flat under a hat
        return t;
      },
      { y0: 0.121, y1: -0.088, seg: d === 'curls' ? 40 : 34 },
    ),
    c,
    at,
    opt,
  );
  const back = (rings, n, extra) =>
    k.add(
      loft(
        rings,
        Object.assign({ seg: 16, top: true, bottom: true, fold: (a, t) => 1 + 0.1 * t * Math.sin(a * n + t * 4) }, extra),
      ),
      c,
      {},
      opt,
    );
  if (d === 'long')
    back(
      [
        { y: EYE_Y + 0.03, rx: 0.078, rz: 0.035, z: -0.075 },
        { y: EYE_Y - 0.05, rx: 0.09, rz: 0.042, z: -0.074 },
        { y: EYE_Y - 0.13, rx: 0.1, rz: 0.04, z: -0.082 },
        { y: EYE_Y - 0.21, rx: 0.108, rz: 0.036, z: -0.098 },
        { y: EYE_Y - 0.29, rx: 0.09, rz: 0.026, z: -0.108 },
        { y: EYE_Y - 0.33, rx: 0.045, rz: 0.012, z: -0.11 },
      ],
      8,
    );
  if (d === 'bun') {
    k.add(
      sculpt(14, 9, (x, y, z) => [x * 0.045, y * 0.042 * (1 + 0.08 * Math.sin(Math.atan2(x, z) * 5)), z * 0.04]),
      c,
      { y: EYE_Y + 0.062, z: -0.135 },
      opt,
    );
    k.add(PT.cyl(0.026, 0.026, 0.02, 10), L.trim, { y: EYE_Y + 0.055, z: -0.108, rx: 1.25 }, o);
  }
  if (d === 'braid' || d === 'tail') {
    const pts = [];
    const n = d === 'braid' ? 9 : 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([
        d === 'braid' ? 0.012 * Math.sin(i * Math.PI) : 0,
        EYE_Y + 0.03 - t * (d === 'braid' ? 0.42 : 0.3),
        -0.112 - 0.05 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.6) + (d === 'braid' ? 0.02 * t : 0),
        (d === 'braid' ? 0.021 + 0.007 * (i % 2) : 0.018 + 0.017 * Math.sin(t * Math.PI)) * (t > 0.9 ? 0.55 : 1),
      ]);
    }
    k.add(tube(pts, { seg: 8, smooth: d === 'braid' ? 1 : 2 }), c, {}, opt);
    k.add(
      PT.cyl(0.02, 0.02, 0.018, 8),
      L.trim,
      { y: EYE_Y + (d === 'braid' ? -0.35 : 0.035), z: d === 'braid' ? -0.135 : -0.115, rx: d === 'braid' ? 0 : 1.2 },
      o,
    );
  }
}
function beardOn(k, L, o) {
  const c = L.hair,
    opt = Object.assign({ gloss: 0.15, edge: 0 }, o),
    n = L.beard,
    thick = [0, 0.007, 0.014, 0.017][n];
  k.add(
    shell(
      (a, y) => {
        const b = Math.abs(a),
          x = Math.sin(b) * 0.075,
          top = b < 0.55 ? -0.046 : -0.046 + 0.05 * sstep(0.55, 1.35, b), // from the lip up along the jaw to the ear
          mouth = Math.hypot(x / 1.7, y + 0.0655) - 0.0095; // the mouth stays clear
        return Math.min(top - y, mouth * 1.6, 1.62 - b);
      },
      (a, y) => thick * (1 + 0.16 * Math.sin(a * 13 + y * 40)) * (0.45 + 0.75 * sstep(-0.05, -0.1, y)),
      { y0: 0.012, y1: -0.1125, rows: 18, even: true },
    ),
    c,
    { y: EYE_Y },
    opt,
  );
  if (n > 1) {
    const len = n === 3 ? 0.26 : 0.075;
    k.add(
      loft(
        [
          { y: EYE_Y - 0.088, rx: 0.044, rz: 0.034, z: 0.052 },
          { y: EYE_Y - 0.112 - len * 0.25, rx: 0.046, rz: 0.03, z: 0.062 },
          { y: EYE_Y - 0.112 - len * 0.65, rx: 0.034, rz: 0.024, z: 0.074 },
          { y: EYE_Y - 0.112 - len, rx: 0.008, rz: 0.008, z: 0.08 },
        ],
        { seg: 14, top: true, bottom: true, fold: (a, t) => 1 + 0.12 * Math.sin(a * 6 + t * 3) },
      ),
      c,
      {},
      opt,
    );
  }
}

/* ---------- hats, by kind ---------- */
const HATS = {
  straw(k, c, L, o) {
    const y = EYE_Y + 0.062;
    k.add(
      loft(
        [
          { y: y + 0.098, rx: 0.05, rz: 0.06, z: -0.008 },
          { y: y + 0.09, rx: 0.074, rz: 0.086, z: -0.008 },
          { y: y + 0.02, rx: 0.09, rz: 0.105, z: -0.008 },
          { y: y + 0.004, rx: 0.1, rz: 0.115, z: -0.008 },
          { y: y - 0.012, rx: 0.2, rz: 0.21, z: -0.004 },
          { y: y - 0.02, rx: 0.202, rz: 0.212, z: -0.004 },
          { y: y - 0.004, rx: 0.1, rz: 0.115, z: -0.008 },
        ],
        { seg: 24, top: true, fold: (a, t, r) => (r > 3 && r < 6 ? 1 + 0.025 * Math.sin(a * 2 + 0.6) : 1) },
      ),
      c,
      {},
      o,
    );
    k.add(
      loft(
        [
          { y: y + 0.034, rx: 0.0905, rz: 0.1055, z: -0.008 },
          { y: y + 0.01, rx: 0.0965, rz: 0.1115, z: -0.008 },
        ],
        { seg: 24 },
      ),
      L.trim,
      {},
      o,
    );
  },
  cap(k, c, L, o) {
    // a soft felt cap with a turned-up band
    const y = EYE_Y + 0.045;
    k.add(
      loft(
        [
          { y: y + 0.112, rx: 0.02, rz: 0.03, z: -0.05, x: 0.02 },
          { y: y + 0.105, rx: 0.052, rz: 0.066, z: -0.04, x: 0.014 },
          { y: y + 0.07, rx: 0.083, rz: 0.1, z: -0.02, x: 0.006 },
          { y: y + 0.02, rx: 0.09, rz: 0.108, z: -0.008 },
        ],
        { seg: 20, top: true, fold: (a, t) => 1 + 0.03 * Math.sin(a * 5 + t * 5) },
      ),
      c,
      {},
      o,
    );
    k.add(
      loft(
        [
          { y: y + 0.045, rx: 0.091, rz: 0.108, z: -0.008 },
          { y: y + 0.045, rx: 0.098, rz: 0.116, z: -0.008 },
          { y: y + 0.004, rx: 0.094, rz: 0.112, z: -0.008 },
        ],
        { seg: 20 },
      ),
      dk(c, 0.78),
      {},
      o,
    );
  },
  beret(k, c, L, o) {
    const y = EYE_Y + 0.07;
    k.add(
      loft(
        [
          { y: y + 0.052, rx: 0.02, rz: 0.03, x: 0.03, z: -0.03 },
          { y: y + 0.05, rx: 0.075, rz: 0.085, x: 0.026, z: -0.026 },
          { y: y + 0.028, rx: 0.115, rz: 0.125, x: 0.026, z: -0.022 },
          { y: y + 0.01, rx: 0.105, rz: 0.118, x: 0.016, z: -0.016 },
          { y: y - 0.012, rx: 0.086, rz: 0.104, z: -0.008 },
        ],
        { seg: 20, top: true, fold: (a, t) => 1 + 0.03 * Math.sin(a * 6) * t },
      ),
      c,
      {},
      o,
    );
    k.add(
      tube(
        [
          [0.05, y + 0.03, 0.06, 0.004],
          [0.12, y + 0.08, 0.0, 0.016],
          [0.17, y + 0.1, -0.1, 0.018],
          [0.18, y + 0.07, -0.19, 0.004],
        ],
        { seg: 6, smooth: 2, flat: 0.35 },
      ),
      0xf0e8d8,
      {},
      o,
    ); // a feather
  },
  wrap(k, c, L, o) {
    // a wound head-cloth, a tail of it down the back
    const y = EYE_Y + 0.05;
    k.add(
      sculpt(20, 9, (x, yy, z) => [x * 0.096, yy > 0 ? yy * 0.085 : yy * 0.03, z * 0.113 - 0.01]),
      dk(c, 0.92),
      { y },
      o,
    );
    for (let i = 0; i < 3; i++) {
      const pts = [],
        n = 14;
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * Math.PI * 2;
        pts.push([
          Math.sin(a) * 0.094,
          y - 0.006 + i * 0.027 + 0.016 * Math.cos(a + i * 2.1),
          Math.cos(a) * 0.111 - 0.01,
          0.019 - i * 0.002,
        ]);
      }
      k.add(tube(pts, { seg: 7, open: true }), i % 2 ? dk(c, 0.88) : c, {}, o);
    }
    k.add(
      loft(
        [
          { y: y + 0.0, rx: 0.035, rz: 0.012, z: -0.118 },
          { y: y - 0.14, rx: 0.045, rz: 0.012, z: -0.125 },
          { y: y - 0.26, rx: 0.055, rz: 0.008, z: -0.122 },
        ],
        { seg: 8, bottom: true },
      ),
      c,
      {},
      o,
    );
  },
  hood(k, c, L, o) {
    // a hood drawn up: open round the face, a point behind, resting on the shoulders
    const pos = (a, r) => r;
    k.add(
      loft(
        [
          { y: EYE_Y + 0.142, rx: 0.03, rz: 0.06, z: -0.05 },
          { y: EYE_Y + 0.128, rx: 0.075, rz: 0.1, z: -0.028 },
          { y: EYE_Y + 0.08, rx: 0.103, rz: 0.128, z: -0.02 },
          { y: EYE_Y + 0.0, rx: 0.108, rz: 0.13, z: -0.022 },
          { y: EYE_Y - 0.08, rx: 0.102, rz: 0.12, z: -0.02 },
          { y: EYE_Y - 0.13, rx: 0.105, rz: 0.11, z: -0.01 },
        ],
        { seg: 22, from: 0.72, to: Math.PI * 2 - 0.72, fold: (a, t) => pos(a, 1 + 0.02 * Math.sin(a * 7)) },
      ),
      c,
      {},
      o,
    );
    k.add(
      loft(
        [
          { y: EYE_Y + 0.143, rx: 0.02, rz: 0.03, z: -0.03 },
          { y: EYE_Y + 0.128, rx: 0.076, rz: 0.102, z: -0.024 },
          { y: EYE_Y + 0.086, rx: 0.102, rz: 0.128, z: -0.018 },
        ],
        { seg: 22, top: true },
      ),
      c,
      {},
      o,
    );
    // the rolled edge about the face
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12,
        a = -2.35 + t * 4.7;
      pts.push([
        Math.sin(a) * 0.084,
        EYE_Y + 0.004 + Math.cos(a) * 0.112,
        0.074 - 0.03 * Math.abs(Math.sin(a)) + 0.018 * Math.cos(a),
        0.0125,
      ]);
    }
    k.add(tube(pts, { seg: 6 }), dk(c, 0.85), {}, o);
  },
  helm(k, c, L, o) {
    // a kettle hat: a riveted steel bowl with a brim
    const y = EYE_Y + 0.046,
      g = Object.assign({}, o, { gloss: 0.8 });
    k.add(
      loft(
        [
          { y: y + 0.112, rx: 0.02, rz: 0.024, z: -0.01 },
          { y: y + 0.1, rx: 0.055, rz: 0.066, z: -0.01 },
          { y: y + 0.06, rx: 0.086, rz: 0.102, z: -0.01 },
          { y: y + 0.012, rx: 0.095, rz: 0.112, z: -0.01 },
          { y: y - 0.014, rx: 0.135, rz: 0.15, z: -0.008 },
          { y: y - 0.02, rx: 0.135, rz: 0.15, z: -0.008 },
          { y: y - 0.002, rx: 0.094, rz: 0.11, z: -0.01 },
        ],
        { seg: 22, top: true },
      ),
      c,
      {},
      g,
    );
    k.add(
      loft(
        [
          { y: y + 0.116, rx: 0.006, rz: 0.07, z: -0.01 },
          { y: y + 0.09, rx: 0.007, rz: 0.092, z: -0.01 },
        ],
        { seg: 12, top: true },
      ),
      c,
      {},
      g,
    );
    k.add(
      tube(
        [
          [-0.09, y - 0.01, 0.03, 0.005],
          [-0.062, EYE_Y - 0.08, 0.05, 0.005],
          [0, EYE_Y - 0.118, 0.062, 0.005],
          [0.062, EYE_Y - 0.08, 0.05, 0.005],
          [0.09, y - 0.01, 0.03, 0.005],
        ],
        { seg: 5, smooth: 2 },
      ),
      0x4a3222,
      {},
      o,
    );
  },
  fur(k, c, L, o) {
    const y = EYE_Y + 0.05,
      rag = (a, t) => 1 + 0.05 * Math.sin(a * 11 + t * 9) + 0.03 * Math.sin(a * 23);
    k.add(
      sculpt(18, 8, (x, yy, z) => [x * 0.092, yy > 0 ? yy * 0.092 : yy * 0.02, z * 0.108 - 0.01]),
      L.trim,
      { y: y + 0.01 },
      o,
    );
    k.add(
      loft(
        [
          { y: y + 0.07, rx: 0.086, rz: 0.102, z: -0.01 },
          { y: y + 0.066, rx: 0.106, rz: 0.123, z: -0.01 },
          { y: y + 0.035, rx: 0.121, rz: 0.139, z: -0.01 },
          { y: y + 0.004, rx: 0.11, rz: 0.127, z: -0.01 },
          { y: y - 0.004, rx: 0.088, rz: 0.104, z: -0.01 },
        ],
        { seg: 30, fold: rag },
      ),
      mix(c, 0xd8c8a8, 0.45),
      {},
      Object.assign({}, o, { edge: 0 }),
    );
  },
};

Object.assign(HATS, HATS_OF);

/* ---------- the body and its clothes ---------- */
// folds: how a skirt or a cloak hangs in pleats, deeper toward the hem
const pleats = (n, amp, seed) => (a, t) =>
  1 + amp * t * (Math.sin(a * n + seed) * 0.7 + Math.sin(a * (n * 0.6) + seed * 2.3) * 0.5);
function limbs(k, L, B) {
  const { cloth, trim } = L,
    robe = L.outfit === 'robe' || L.outfit === 'dress',
    legs = L.legs || dk(cloth, 0.62),
    boot = L.boot || 0x4a3426,
    sleeve = L.sleeve ? L.sleeve : L.outfit === 'apron' || L.outfit === 'vest' ? L.shirt || 0xd8cdb6 : cloth,
    rolled = L.outfit === 'apron';
  for (const s of [-1, 1]) {
    const hip = [s * 0.092, 0.9, 0],
      knee = [s * 0.1, 0.49, 0.008],
      b = s < 0 ? 1 : 2,
      bendK = { pivot: knee, w: (x, y) => 1 - sstep(0.44, 0.54, y) },
      o = { bone: b, pivot: hip, bend: bendK };
    if (!robe)
      k.add(
        loft(
          [
            { y: 0.95, rx: 0.08, rz: 0.095, x: s * 0.08, z: -0.004 },
            { y: 0.86, rx: 0.088 * B.w, rz: 0.098, x: s * 0.09, z: -0.002 },
            { y: 0.72, rx: 0.076 * B.w, rz: 0.086, x: s * 0.096, z: 0.004 },
            { y: 0.58, rx: 0.064, rz: 0.07, x: s * 0.1, z: 0.008 },
            { y: 0.5, rx: 0.059, rz: 0.063, x: s * 0.101, z: 0.012 },
            { y: 0.44, rx: 0.057, rz: 0.061, x: s * 0.102, z: 0.004 },
            { y: 0.37, rx: 0.063, rz: 0.066, x: s * 0.103, z: -0.004 },
          ],
          { seg: 11, fold: (a, t) => 1 + 0.035 * Math.sin(a * 3 + t * 22 + s) * sstep(0.35, 0.6, t) },
        ),
        legs,
        {},
        o,
      );
    // boots: a turned-down top, a shaft creased at the ankle, a foot with a sole
    if (!L.shoes) {
      k.add(
        loft(
          [
            { y: 0.4, rx: 0.069, rz: 0.073, x: s * 0.103, z: -0.004 },
            { y: 0.405, rx: 0.075, rz: 0.079, x: s * 0.103, z: -0.004 },
            { y: 0.34, rx: 0.074, rz: 0.078, x: s * 0.103, z: -0.006 },
            { y: 0.335, rx: 0.064, rz: 0.069, x: s * 0.103, z: -0.006 },
          ],
          { seg: 11 },
        ),
        dk(boot, 1.25),
        {},
        o,
      );
      k.add(
        loft(
          [
            { y: 0.36, rx: 0.065, rz: 0.069, x: s * 0.103, z: -0.006 },
            { y: 0.26, rx: 0.056, rz: 0.062, x: s * 0.104, z: -0.012 },
            { y: 0.15, rx: 0.043, rz: 0.05, x: s * 0.105, z: -0.012 },
            { y: 0.1, rx: 0.045, rz: 0.057, x: s * 0.106, z: -0.004 },
            { y: 0.065, rx: 0.047, rz: 0.092, x: s * 0.109, z: 0.028 },
            { y: 0.036, rx: 0.05, rz: 0.124, x: s * 0.112, z: 0.052, n: 2.3 },
            { y: 0.022, rx: 0.05, rz: 0.128, x: s * 0.112, z: 0.054, n: 2.3 },
          ],
          { seg: 12 },
        ),
        boot,
        {},
        Object.assign({ gloss: 0.12 }, o),
      );
    } else {
      k.add(
        loft(
          [
            { y: 0.42, r: 0.056, x: s * 0.103 },
            { y: 0.3, r: 0.054, x: s * 0.104, z: -0.01 },
            { y: 0.12, rx: 0.036, rz: 0.042, x: s * 0.105, z: -0.01 },
            { y: 0.06, rx: 0.036, rz: 0.05, x: s * 0.106, z: 0 },
          ],
          { seg: 9 },
        ),
        robe ? 0xb8a888 : legs,
        {},
        o,
      );
      k.add(
        loft(
          [
            { y: 0.085, rx: 0.042, rz: 0.055, x: s * 0.106, z: 0.0 },
            { y: 0.06, rx: 0.046, rz: 0.09, x: s * 0.109, z: 0.028 },
            { y: 0.034, rx: 0.049, rz: 0.12, x: s * 0.112, z: 0.05, n: 2.3 },
            { y: 0.022, rx: 0.049, rz: 0.124, x: s * 0.112, z: 0.052, n: 2.3 },
          ],
          { seg: 12, top: true },
        ),
        boot,
        {},
        o,
      );
    }
    k.add(
      loft(
        [
          { y: 0.024, rx: 0.053, rz: 0.131, x: s * 0.112, z: 0.054, n: 2.3 },
          { y: 0.0, rx: 0.052, rz: 0.129, x: s * 0.112, z: 0.053, n: 2.3 },
        ],
        { seg: 12, bottom: true, top: true },
      ),
      dk(boot, 0.55),
      {},
      o,
    );

    // the arm: from the shoulder, a little away from the body, bent at the elbow
    const W = B.sh,
      sh = [s * W, 1.405, -0.004],
      el = [s * (W + 0.042), 1.135, -0.012],
      ab = s < 0 ? 3 : 4,
      ao = { bone: ab, pivot: sh, bend: { pivot: el, w: (x, y) => 1 - sstep(1.09, 1.18, y) } },
      full = L.outfit === 'robe';
    const arm = (y, r, dx, dz, c) => ({ y, rx: r * B.w, rz: r * B.w * 1.05, x: s * (W + dx), z: dz, c });
    const rings = [
      arm(1.441, 0.006, -0.03, -0.004),
      arm(1.436, 0.03, -0.02, -0.004),
      arm(1.421, 0.049, -0.008, -0.004),
      arm(1.39, 0.06, 0.002, -0.004),
      arm(1.34, 0.062, 0.01, -0.005),
      arm(1.26, 0.056, 0.024, -0.009),
      arm(1.18, 0.052, 0.036, -0.012),
    ];
    if (full)
      rings.push(
        arm(1.12, 0.056, 0.044, -0.01),
        arm(1.03, 0.068, 0.05, 0.0),
        arm(0.93, 0.086, 0.054, 0.006),
        arm(0.905, 0.09, 0.055, 0.008),
      );
    else if (rolled) rings.push(arm(1.15, 0.056, 0.04, -0.012), arm(1.12, 0.06, 0.044, -0.01), arm(1.105, 0.054, 0.045, -0.009));
    else
      rings.push(
        arm(1.12, 0.05, 0.044, -0.01),
        arm(1.04, 0.047, 0.052, 0.006),
        arm(0.95, 0.041, 0.058, 0.02),
        arm(0.905, 0.043, 0.06, 0.026),
      );
    k.add(
      loft(rings, { seg: 11, fold: (a, t) => 1 + 0.045 * Math.sin(a * 2 + t * 26 + s) * sstep(0.25, 0.5, t) }),
      sleeve,
      {},
      ao,
    );
    if (!rolled)
      // the cuff
      k.add(
        loft(
          full
            ? [
                arm(0.935, 0.088, 0.054, 0.006),
                arm(0.935, 0.092, 0.054, 0.006),
                arm(0.898, 0.096, 0.056, 0.008),
                arm(0.898, 0.07, 0.056, 0.008),
              ]
            : [
                arm(0.945, 0.042, 0.058, 0.021),
                arm(0.945, 0.0475, 0.058, 0.021),
                arm(0.9, 0.048, 0.06, 0.027),
                arm(0.9, 0.035, 0.06, 0.027),
              ],
          { seg: 11 },
        ),
        trim,
        {},
        ao,
      );
    // the forearm where it shows, and the hand
    k.add(
      loft(
        [
          ...(rolled
            ? [arm(1.14, 0.045, 0.042, -0.01), arm(1.06, 0.044, 0.05, 0.003), arm(0.97, 0.034, 0.057, 0.017)]
            : [arm(full ? 0.96 : 0.93, 0.03, 0.058, 0.02)]),
          { y: 0.905, rx: 0.022, rz: 0.029, x: s * (W + 0.06), z: 0.026 },
          { y: 0.885, rx: 0.02, rz: 0.03, x: s * (W + 0.06), z: 0.028 },
        ],
        { seg: 9 },
      ),
      L.glove || L.skin,
      {},
      ao,
    );
    hand(k, s, W + 0.06, L.glove || L.skin, ao, L.grip);
  }
}
function hand(k, s, X, c, o, grip) {
  const x = s * X,
    q = Object.assign({ edge: 0 }, o),
    z0 = 0.03;
  k.add(
    loft(
      [
        { y: 0.892, rx: 0.02, rz: 0.029, x, z: z0 },
        { y: 0.87, rx: 0.019, rz: 0.038, x: x - s * 0.001, z: z0 + 0.003 },
        { y: 0.835, rx: 0.017, rz: 0.042, x: x - s * 0.003, z: z0 + 0.004 },
        { y: 0.806, rx: 0.014, rz: 0.04, x: x - s * 0.006, z: z0 + 0.003 },
      ],
      { seg: 10, bottom: true },
    ),
    c,
    {},
    q,
  );
  if (Q.lite || (Q.outline || 0) < 2) {
    // a closed mitten of fingers for the plainer levels
    k.add(
      loft(
        [
          { y: 0.812, rx: 0.014, rz: 0.04, x: x - s * 0.006, z: z0 + 0.003 },
          { y: 0.77, rx: 0.013, rz: 0.036, x: x - s * 0.013, z: z0 + 0.004 },
          { y: 0.74, rx: 0.009, rz: 0.024, x: x - s * 0.02, z: z0 + 0.003 },
        ],
        { seg: 8, bottom: true },
      ),
      c,
      {},
      q,
    );
  } else
    for (let i = 0; i < 4; i++) {
      const z = z0 + 0.032 - i * 0.0195,
        l = [0.064, 0.074, 0.069, 0.053][i],
        r = 0.0092,
        curl = grip ? 0.05 : 0.018 + i * 0.004;
      k.add(
        tube(
          [
            [x - s * 0.006, 0.815, z, r],
            [x - s * (0.008 + curl * 0.3), 0.815 - l * 0.55, z, r * 0.98],
            [x - s * (0.01 + curl), 0.815 - l * (grip ? 0.72 : 1), z, r * 0.72],
          ],
          { seg: 6 },
        ),
        c,
        {},
        q,
      );
    }
  k.add(
    tube(
      [
        [x - s * 0.002, 0.878, z0 + 0.026, 0.0125],
        [x - s * 0.008, 0.845, z0 + 0.05, 0.0115],
        [x - s * 0.013, 0.815, z0 + 0.056, 0.0075],
      ],
      { seg: 6 },
    ),
    c,
    {},
    q,
  );
}
function torso(k, L, B) {
  const { cloth, trim } = L,
    w = B.w,
    o = { bone: 0 },
    f = L.outfit,
    seed = L.seed || 0,
    chest = L.bust ? 1.07 : 1,
    waist = (L.bust ? 0.128 : 0.14) * w * (B.belly || 1),
    under = f === 'apron' || f === 'vest' || f === 'coat' ? L.shirt || 0xd8cdb6 : cloth,
    // the trunk, from the neck to the belt
    trunk = (g) => [
      { y: 1.488, rx: 0.056 + g, rz: 0.056 + g, z: -0.012 },
      { y: 1.466, rx: 0.078 + g, rz: 0.066 + g, z: -0.013 },
      { y: 1.447, rx: B.sh * 0.66 + g, rz: 0.077 + g, z: -0.014, n: 2.1 },
      { y: 1.41, rx: B.sh * 0.93 + g, rz: 0.097 + g, z: -0.01, n: 2.3 },
      { y: 1.34, rx: B.sh * 0.95 + g, rz: 0.115 * chest + g, z: 0.0, n: 2.5 },
      { y: 1.26, rx: B.sh * 0.91 + g, rz: 0.118 * chest + g, z: 0.004, n: 2.4 },
      { y: 1.17, rx: waist * 1.1 + g, rz: 0.106 * (B.belly || 1) + g, z: 0.004, n: 2.2 },
      { y: 1.06, rx: waist + g, rz: 0.1 * (B.belly || 1) + g, z: 0.004 },
    ],
    crease = (a, t) => 1 + 0.018 * Math.sin(a * 4 + t * 17 + seed) * sstep(0.45, 0.9, t);
  k.add(loft(trunk(0), { seg: 22, fold: crease }), under, {}, o);
  // how wide the body is at height y above the belt, with a gap g over it
  const over = (y, g) => {
    const T = trunk(g);
    let i = 0;
    while (i < T.length - 2 && y < T[i + 1].y) i++;
    const a = T[i],
      b = T[i + 1],
      t = Math.max(0, Math.min(1, (y - a.y) / (b.y - a.y))),
      m = (q, d) => (a[q] || d) + ((b[q] || d) - (a[q] || d)) * t;
    return { y, rx: m('rx'), rz: m('rz'), z: m('z', 0), n: m('n', 2) };
  };
  // the skirt of whatever it is, from the belt down
  const skirt = (hem, rx, rz, n, amp, c, from, to, g) => {
    const y0 = 1.075,
      rows = 6,
      rings = [];
    for (let i = 0; i <= rows; i++) {
      const t = i / rows,
        q = Math.pow(t, 0.75);
      rings.push({
        y: y0 + (hem - y0) * t,
        rx: waist + (g || 0.004) + (rx - waist) * q,
        rz: 0.102 * (B.belly || 1) + (g || 0.004) + (rz - 0.102) * q,
        z: 0.002,
      });
    }
    const opt = { seg: 26, fold: pleats(n, amp, seed) };
    if (from !== undefined) (opt.from = from), (opt.to = to);
    k.add(loft(rings, opt), c, {}, o);
    // a band along the hem, in the second colour
    const l = rings[rows],
      m = rings[rows - 1],
      u = 0.72,
      band = [
        { y: m.y + (l.y - m.y) * u, rx: m.rx + (l.rx - m.rx) * u + 0.004, rz: m.rz + (l.rz - m.rz) * u + 0.004, z: 0.002 },
        { y: l.y - 0.004, rx: l.rx + 0.004, rz: l.rz + 0.004, z: 0.002 },
      ];
    const pf = pleats(n, amp, seed),
      bo = { seg: 26, fold: (a, t) => pf(a, (rows - 1 + u + (1 - u) * t) / rows) };
    if (from !== undefined) (bo.from = from), (bo.to = to);
    k.add(loft(band, bo), trim, {}, o);
    return l;
  };
  const belt = (c, h, buckle) => {
    k.add(
      loft(
        [
          { y: 1.066 + h, rx: waist + 0.004, rz: 0.106 * (B.belly || 1), z: 0.004 },
          { y: 1.064 + h, rx: waist + 0.013, rz: 0.114 * (B.belly || 1), z: 0.004 },
          { y: 1.066 - h, rx: waist + 0.015, rz: 0.116 * (B.belly || 1), z: 0.004 },
          { y: 1.064 - h, rx: waist + 0.004, rz: 0.106 * (B.belly || 1), z: 0.004 },
        ],
        { seg: 20 },
      ),
      c,
      {},
      Object.assign({ gloss: 0.1 }, o),
    );
    const z = 0.122 * (B.belly || 1);
    if (buckle) {
      k.add(PT.box(0.052, 0.05, 0.012), buckle, { y: 1.066, z }, Object.assign({ gloss: 0.9 }, o));
      k.add(PT.box(0.028, 0.026, 0.013), dk(c, 0.7), { y: 1.066, z: z + 0.001 }, o);
      k.add(PT.box(0.022, 0.1, 0.008), c, { x: 0.045, y: 1.015, z: z - 0.002, rz: 0.12 }, o); // its loose end
    }
  };
  // a band round the neck, open at the throat
  const collar = (c, r, h) =>
    k.add(
      loft(
        [
          { y: 1.492 + h, rx: 0.056 + r, rz: 0.057 + r, z: -0.008 },
          { y: 1.492 + h, rx: 0.064 + r, rz: 0.066 + r, z: -0.008 },
          { y: 1.47, rx: 0.074 + r, rz: 0.076 + r, z: -0.006 },
          { y: 1.458, rx: 0.088 + r, rz: 0.079 + r, z: -0.004 },
        ],
        { seg: 16, from: 0.32, to: Math.PI * 2 - 0.32 },
      ),
      c,
      {},
      o,
    );
  // the slit at the throat, showing what is under it
  const throat = (c, deep) => {
    k.add(
      loft(
        [
          { y: 1.483, rx: 0.03, rz: 0.01, z: 0.052 },
          { y: 1.44, rx: 0.026, rz: 0.012, z: 0.077 },
          { y: 1.44 - deep, rx: 0.003, rz: 0.006, z: 0.1 + deep * 0.1 },
        ],
        { seg: 8 },
      ),
      c,
      {},
      o,
    );
  };
  if (f === 'robe') {
    const l = skirt(0.07, 0.235, 0.21, 9, 0.085, cloth);
    belt(trim, 0.03);
    // the sash's two ends, and a broad band down the front
    for (const x of L.blouse ? [] : [0.03, 0.062])
      k.add(
        loft(
          [
            { y: 1.05, rx: 0.014, rz: 0.006, x, z: 0.128 },
            { y: 0.8, rx: 0.018, rz: 0.006, x: x + 0.012, z: 0.166 },
            { y: 0.66 + x, rx: 0.02, rz: 0.005, x: x + 0.018, z: 0.184 },
          ],
          { seg: 6, bottom: true },
        ),
        dk(trim, 0.92),
        {},
        o,
      );
    collar(trim, 0.004, 0.012);
    throat(L.shirt || 0xe4dac4, 0.09);
    if (L.stole)
      for (const s of [-1, 1])
        k.add(
          loft(
            [
              { y: 1.475, rx: 0.026, rz: 0.012, x: s * 0.064, z: 0.036 },
              { y: 1.4, rx: 0.03, rz: 0.012, x: s * 0.07, z: 0.09 },
              { y: 1.25, rx: 0.03, rz: 0.012, x: s * 0.066, z: 0.121 },
              { y: 1.07, rx: 0.03, rz: 0.01, x: s * 0.06, z: 0.112 },
              { y: 0.8, rx: 0.032, rz: 0.01, x: s * 0.072, z: 0.156 },
              { y: 0.6, rx: 0.034, rz: 0.008, x: s * 0.08, z: 0.176 },
            ],
            { seg: 8, bottom: true },
          ),
          L.stole,
          {},
          o,
        );
    return l;
  }
  if (f === 'dress') {
    skirt(0.13, 0.27, 0.25, 11, 0.09, cloth);
    // a laced bodice over a shift
    k.add(
      loft(
        trunk(0.007)
          .slice(4)
          .concat([{ y: 1.0, rx: waist + 0.02, rz: 0.115, z: 0.004 }]),
        { seg: 22, from: 0.24, to: Math.PI * 2 - 0.24 },
      ),
      trim,
      {},
      o,
    );
    for (let i = 0; i < 5; i++)
      k.add(PT.box(0.062, 0.006, 0.006), 0xe8dcc0, { y: 1.32 - i * 0.052, z: 0.123 - i * 0.003, rz: i % 2 ? 0.35 : -0.35 }, o);
    throat(L.skin, 0.06);
    collar(L.shirt || 0xe4dac4, 0.002, 0.0);
    if (L.apron)
      k.add(
        loft(
          [
            { y: 1.05, rx: waist + 0.02, rz: 0.13 },
            { y: 0.75, rx: 0.2, rz: 0.2 },
            { y: 0.34, rx: 0.25, rz: 0.24 },
          ],
          { seg: 14, from: -0.72, to: 0.72, fold: pleats(11, 0.05, seed) },
        ),
        0xe8dfca,
        {},
        o,
      );
    return;
  }
  if (f === 'suit') {
    // all of a piece, close to the hip, open at the throat, a broad belt
    skirt(0.9, 0.168, 0.14, 4, 0.01, cloth, undefined, undefined, 0.002);
    belt(dk(trim, 0.9), 0.036);
    throat(L.skin, 0.13);
    return;
  }
  if (f === 'coat') {
    // a long coat, open at the front, over a shirt and waistcoat
    k.add(
      loft([over(1.075, 0.004), over(1.05, 0.006), Object.assign(over(1.05, 0.012), { y: 0.93 })], { seg: 16 }),
      under,
      {},
      o,
    );
    k.add(loft(trunk(0.016).slice(1), { seg: 24, from: 0.34, to: Math.PI * 2 - 0.34 }), cloth, {}, o);
    skirt(0.42, 0.21, 0.2, 8, 0.075, cloth, 0.34, Math.PI * 2 - 0.34, 0.016);
    // lapels and a standing collar
    for (const s of [-1, 1])
      k.add(
        loft(
          [
            { y: 1.475, rx: 0.02, rz: 0.012, x: s * 0.062, z: 0.05 },
            { y: 1.42, rx: 0.034, rz: 0.012, x: s * 0.07, z: 0.094 },
            { y: 1.33, rx: 0.026, rz: 0.01, x: s * 0.062, z: 0.126 },
            { y: 1.2, rx: 0.007, rz: 0.008, x: s * 0.046, z: 0.127 },
          ],
          { seg: 8, top: true, bottom: true },
        ),
        trim,
        {},
        o,
      );
    collar(trim, 0.012, 0.03);
    for (let i = 0; i < 4; i++)
      k.add(
        sculpt(6, 4, (x, y, z) => [x * 0.011, y * 0.011, z * 0.006], { exact: true }),
        0xd8b050,
        { x: 0.052, y: 1.3 - i * 0.07, z: 0.134 - i * 0.004 },
        Object.assign({ gloss: 0.8, ink: 0 }, o),
      );
    if (L.belted) belt(0x4a3222, 0.024, 0xd8b050);
    return;
  }
  if (f === 'apron') {
    const lea = L.leather ? 0x6a4630 : 0xe4dac4;
    skirt(0.72, 0.18, 0.15, 8, 0.035, cloth);
    // the apron: a bib held by straps, a skirt to the knee, a pocket
    k.add(
      loft(
        [1.37, 1.3, 1.24, 1.17, 1.1, 1.06].map((y) => over(y, 0.012)),
        { seg: 12, from: -0.62, to: 0.62 },
      ),
      lea,
      {},
      o,
    );
    const by = B.belly || 1,
      ap = (y, g) => {
        const t = (1.06 - y) / 0.54;
        return {
          y,
          rx: waist + 0.022 + (0.215 - waist) * Math.pow(t, 0.7) + g,
          rz: 0.1 * by + 0.024 + (0.212 - 0.1 * by) * Math.pow(t, 0.7) * 0.92 + g,
        };
      };
    k.add(
      loft(
        [1.06, 0.98, 0.9, 0.8, 0.68, 0.52].map((y) => ap(y, 0)),
        { seg: 14, from: -1.0, to: 1.0, fold: pleats(9, 0.03, seed) },
      ),
      lea,
      {},
      o,
    );
    k.add(loft([ap(0.9, 0.009), ap(0.77, 0.011)], { seg: 8, from: -0.36, to: 0.36 }), dk(lea, 0.85), {}, o);
    for (const s of [-1, 1])
      k.add(
        tube(
          [
            [s * 0.075, 1.36, 0.128, 0.012],
            [s * 0.083, 1.43, 0.092, 0.012],
            [s * 0.08, 1.472, 0.03, 0.012],
            [s * 0.07, 1.47, -0.05, 0.012],
            [s * 0.05, 1.41, -0.112, 0.012],
          ],
          { seg: 5, smooth: 2 },
        ),
        dk(lea, 0.8),
        {},
        o,
      );
    belt(dk(lea, 0.8), 0.012);
    collar(L.shirt || 0xd8cdb6, 0.004, 0.012);
    throat(L.skin, 0.05);
    return;
  }
  if (f === 'vest') {
    skirt(0.93, 0.168, 0.135, 6, 0.03, L.shirt || 0xd8cdb6);
    k.add(
      loft(
        trunk(0.011)
          .slice(2)
          .concat([{ y: 0.96, rx: waist + 0.03, rz: 0.128, z: 0.004 }]),
        { seg: 22, from: 0.3, to: Math.PI * 2 - 0.3 },
      ),
      cloth,
      {},
      o,
    );
    belt(0x4a3222, 0.022, 0xd8b050);
    collar(L.shirt || 0xd8cdb6, 0.006, 0.016);
    throat(L.skin, 0.06);
    return;
  }
  if (f === 'armour') {
    const st = 0x7e8794,
      g = Object.assign({ gloss: 0.8 }, o);
    skirt(0.7, 0.19, 0.162, 9, 0.06, cloth);
    k.add(
      loft(
        trunk(0.016)
          .slice(3)
          .map((r, i) => (i === 1 ? Object.assign({}, r, { rz: r.rz + 0.012 }) : r)),
        { seg: 22 },
      ),
      st,
      {},
      g,
    ); // the breastplate
    k.add(
      loft(
        [
          { y: 1.4, rx: 0.004, rz: 0.01, z: 0.128 },
          { y: 1.3, rx: 0.006, rz: 0.014, z: 0.142 },
          { y: 1.1, rx: 0.004, rz: 0.01, z: 0.118 },
        ],
        { seg: 6 },
      ),
      dk(st, 1.12),
      {},
      g,
    );
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        k.add(
          sculpt(12, 7, (x, y, z) => [x * (0.082 - i * 0.004), y > 0 ? y * 0.05 : y * 0.014, z * 0.086]),
          i % 2 ? dk(st, 0.9) : st,
          { x: s * (B.sh + 0.012 + i * 0.009), y: 1.425 - i * 0.034, rz: -s * 0.28 },
          Object.assign({}, g, { bone: s < 0 ? 3 : 4, pivot: [s * B.sh, 1.405, -0.004] }),
        );
    belt(0x4a3222, 0.026, 0xd8b050);
    collar(st, 0.012, 0.022);
    return;
  }
  // a tunic: to the thigh, belted, with a banded hem and a pouch
  skirt(0.63, 0.196, 0.168, 8, 0.07, cloth);
  belt(0x4a3222, 0.024, 0xd8b050);
  collar(trim, 0.004, 0.01);
  throat(L.shirt || 0xe4dac4, 0.075);
  k.add(
    loft(
      [
        { y: 1.04, rx: 0.034, rz: 0.02 },
        { y: 1.0, rx: 0.042, rz: 0.026 },
        { y: 0.945, rx: 0.04, rz: 0.024 },
        { y: 0.93, rx: 0.03, rz: 0.018 },
      ],
      { seg: 10, top: true, bottom: true },
    ),
    0x6a4a2e,
    // on the belt, a quarter round: as far out as the belly under it, and its own thickness more
    { x: -(waist + 0.026) * 0.72, z: (0.106 * (B.belly || 1) + 0.026) * 0.72, ry: -0.8 },
    o,
  );
}
function extras(k, L, B) {
  const o = { bone: 0 },
    seed = L.seed || 0;
  if (L.cloak) {
    const c = L.cloakColor || L.trim;
    k.add(
      loft(
        [
          { y: 1.485, rx: 0.075, rz: 0.075, z: -0.012 },
          { y: 1.45, rx: B.sh * 0.9 + 0.02, rz: 0.1, z: -0.018, n: 2.2 },
          { y: 1.39, rx: B.sh + 0.075, rz: 0.125, z: -0.022, n: 2.3 },
          { y: 1.2, rx: B.sh + 0.09, rz: 0.15, z: -0.03, n: 2.2 },
          { y: 0.9, rx: B.sh + 0.105, rz: 0.19, z: -0.035 },
          { y: 0.55, rx: B.sh + 0.12, rz: 0.235, z: -0.04 },
          { y: 0.32, rx: B.sh + 0.125, rz: 0.26, z: -0.042 },
        ],
        { seg: 26, from: 1.12, to: Math.PI * 2 - 1.12, fold: pleats(10, 0.09, seed) },
      ),
      c,
      {},
      o,
    );
    k.add(
      tube(
        [
          [-0.105, 1.44, 0.075, 0.011],
          [0, 1.425, 0.108, 0.011],
          [0.105, 1.44, 0.075, 0.011],
        ],
        { seg: 6, smooth: 3 },
      ),
      dk(c, 0.8),
      {},
      o,
    );
    k.add(
      sculpt(10, 6, (x, y, z) => [x * 0.02, y * 0.02, z * 0.01]),
      0xd8b050,
      { x: -0.1, y: 1.437, z: 0.09 },
      Object.assign({ gloss: 0.9 }, o),
    );
  }
  if (L.scarf) {
    const c = L.scarf;
    for (let i = 0; i < 2; i++) {
      const pts = [];
      for (let j = 0; j <= 12; j++) {
        const a = (j / 12) * Math.PI * 2;
        pts.push([
          Math.sin(a) * (0.082 + i * 0.008),
          1.51 - i * 0.03 + 0.012 * Math.cos(a * 2 + i * 2),
          Math.cos(a) * (0.084 + i * 0.01) - 0.004,
          0.026,
        ]);
      }
      k.add(tube(pts, { seg: 7, open: true }), i ? dk(c, 0.9) : c, {}, o);
    }
    k.add(
      loft(
        [
          { y: 1.48, rx: 0.03, rz: 0.018, z: 0.1, x: 0.045 },
          { y: 1.32, rx: 0.036, rz: 0.014, z: 0.142, x: 0.055 },
          { y: 1.17, rx: 0.038, rz: 0.01, z: 0.138, x: 0.06 },
        ],
        { seg: 8, bottom: true },
      ),
      c,
      {},
      o,
    );
  }
  if (L.satchel) {
    k.add(
      tube(
        [
          [-0.13, 1.45, -0.03, 0.013],
          [-0.05, 1.35, 0.128, 0.013],
          [0.1, 1.12, 0.128, 0.013],
          [0.2, 0.95, 0.05, 0.013],
        ],
        { seg: 5, smooth: 3, flat: 0.45 },
      ),
      0x5a3c26,
      {},
      o,
    );
    k.add(
      tube(
        [
          [-0.13, 1.45, -0.03, 0.013],
          [-0.03, 1.3, -0.135, 0.013],
          [0.12, 1.08, -0.125, 0.013],
          [0.2, 0.95, 0.0, 0.013],
        ],
        { seg: 5, smooth: 3, flat: 0.45 },
      ),
      0x5a3c26,
      {},
      o,
    );
    k.add(PT.box(0.075, 0.17, 0.22), 0x7a5234, { x: 0.235, y: 0.87, z: 0.01, rz: 0.08 }, o);
    k.add(PT.box(0.082, 0.1, 0.225), 0x6a4630, { x: 0.237, y: 0.912, z: 0.01, rz: 0.08 }, o);
    if (L.satchel === 'cross')
      for (const [h, d] of [
        [0.075, 0.022],
        [0.022, 0.075],
      ])
        k.add(PT.box(0.006, h, d), 0xd84a4a, { x: 0.281, y: 0.905, z: 0.01, rz: 0.08 }, o);
  }
  if (L.scrolls) {
    // a case of rolled maps on the back
    k.add(PT.cyl(0.048, 0.044, 0.44, 12), 0x7a5234, { x: 0.02, y: 1.24, z: -0.17, rz: 0.55 }, o);
    for (const [x, z, h] of [
      [-0.015, 0.0, 0.1],
      [0.018, 0.012, 0.07],
      [0.005, -0.018, 0.12],
    ])
      k.add(PT.cyl(0.014, 0.014, 0.2, 8), 0xf0e6cc, { x: -0.105 + x, y: 1.44 + h * 0.6, z: -0.17 + z, rz: 0.55 }, o);
  }
  if (L.pack) {
    k.add(
      loft(
        [
          { y: 1.47, rx: 0.1, rz: 0.06, z: -0.2 },
          { y: 1.44, rx: 0.15, rz: 0.095, z: -0.215 },
          { y: 1.2, rx: 0.165, rz: 0.115, z: -0.225 },
          { y: 1.02, rx: 0.15, rz: 0.1, z: -0.215 },
          { y: 0.99, rx: 0.1, rz: 0.06, z: -0.205 },
        ],
        { seg: 14, top: true, bottom: true },
      ),
      0x8a6a42,
      {},
      o,
    );
    k.add(PT.cyl(0.062, 0.062, 0.4, 12), L.trim, { y: 1.535, z: -0.2, rz: Math.PI / 2 }, o); // a bedroll
    for (const s of [-1, 1]) k.add(PT.box(0.022, 0.42, 0.02), 0x4a3222, { x: s * 0.08, y: 1.25, z: -0.338 }, o);
    for (const s of [-1, 1])
      k.add(
        tube(
          [
            [s * 0.1, 1.45, -0.12, 0.014],
            [s * 0.115, 1.462, 0.0, 0.014],
            [s * 0.12, 1.36, 0.125, 0.014],
            [s * 0.14, 1.16, 0.09, 0.014],
            [s * 0.13, 1.1, -0.1, 0.014],
          ],
          { seg: 5, smooth: 2, flat: 0.45 },
        ),
        0x4a3222,
        {},
        o,
      );
  }
  // what is in the right hand, standing or hanging from the grip
  const X = -(B.sh + 0.075),
    held = { bone: 3, pivot: [-B.sh, 1.405, -0.004], bend: { pivot: [-(B.sh + 0.042), 1.135, -0.012], w: () => 1 } };
  if (L.staff) {
    k.add(
      tube(
        [
          [X, 0.02, 0.05, 0.014],
          [X + 0.004, 0.6, 0.052, 0.015],
          [X - 0.003, 1.2, 0.05, 0.016],
          [X, 1.72, 0.05, 0.02],
        ],
        { seg: 7, smooth: 2 },
      ),
      0x6a4a30,
      {},
      held,
    );
    k.add(
      tube(
        [
          [X, 1.7, 0.05, 0.02],
          [X, 1.8, 0.09, 0.017],
          [X, 1.86, 0.04, 0.015],
          [X, 1.82, -0.01, 0.012],
          [X, 1.77, 0.012, 0.008],
        ],
        { seg: 7, smooth: 2 },
      ),
      0x6a4a30,
      {},
      held,
    );
  }
  if (L.hammer) {
    k.add(PT.cyl(0.013, 0.014, 0.36, 8), 0x8a6040, { x: X, y: 0.8, z: 0.13, rx: 1.35 }, held);
    k.add(PT.box(0.062, 0.12, 0.062), 0x565b66, { x: X, y: 0.77, z: 0.29, rx: -0.22 }, Object.assign({}, held, { gloss: 0.7 }));
  }
  // a hay fork, its tines up
  if (L.fork) {
    k.add(PT.cyl(0.013, 0.014, 1.5, 7), 0x9a7448, { x: X, y: 0.78, z: 0.05 }, held);
    k.add(PT.box(0.17, 0.018, 0.018), 0x5a606c, { x: X, y: 1.53, z: 0.05 }, held);
    for (const d of [-1, 0, 1])
      k.add(
        tube(
          [
            [X + d * 0.075, 1.53, 0.05, 0.009],
            [X + d * 0.08, 1.66, 0.075, 0.008],
            [X + d * 0.078, 1.83, 0.06, 0.002],
          ],
          { seg: 5, smooth: 2 },
        ),
        0x7a808c,
        {},
        held,
      );
  }
  // a balance: a beam from the hand, a pan at each end
  if (L.scales) {
    const M = Object.assign({}, held, { gloss: 0.8 }),
      z = 0.05,
      y = 0.74;
    k.add(PT.cyl(0.008, 0.008, 0.14, 6), 0xd8b050, { x: X, y: y + 0.05, z }, M);
    k.add(PT.box(0.02, 0.016, 0.36), 0xd8b050, { x: X, y, z }, M);
    for (const e of [-1, 1]) {
      for (const d of [-1, 1])
        k.add(
          tube(
            [
              [X, y, z + e * 0.17, 0.004],
              [X, y - 0.2, z + e * 0.17 + d * 0.06, 0.004],
            ],
            { seg: 4 },
          ),
          0xb89040,
          {},
          held,
        );
      k.add(
        sculpt(12, 5, (a, b, c) => [a * 0.075, Math.min(b, 0) * 0.04, c * 0.075]),
        0xd8b050,
        { x: X, y: y - 0.195, z: z + e * 0.17 },
        M,
      );
      k.add(PT.ball(0.03, 7, 5), e < 0 ? 0x8a5a34 : 0xe8e0d0, { x: X, y: y - 0.175, z: z + e * 0.17 }, held);
    }
  }
  // a tankard with a head on it, by its handle
  if (L.tankard) {
    k.add(PT.cyl(0.058, 0.064, 0.15, 12), 0xb07838, { x: X, y: 0.83, z: 0.13 }, held);
    for (const h of [-0.05, 0.05]) k.add(PT.cyl(0.067, 0.067, 0.018, 12), 0x5a606c, { x: X, y: 0.83 + h, z: 0.13 }, held);
    for (const [a, b] of [
      [0.02, 0.15],
      [-0.028, 0.13],
      [0.01, 0.105],
    ])
      k.add(PT.ball(0.036, 8, 6), 0xfff6e0, { x: X + a, y: 0.915, z: b }, Object.assign({}, held, { ink: 0.4 }));
  }
  // a map, unrolled down from the hand: a coast, a road, a cross
  if (L.map) {
    const N = Object.assign({}, held, { ink: 0 });
    k.add(PT.box(0.014, 0.36, 0.3), 0xf2e6c4, { x: X - 0.012, y: 0.66, z: 0.09 }, held);
    for (const h of [0.18, -0.18])
      k.add(raw(PT.cyl(0.02, 0.02, 0.33, 9).rotateX(Math.PI / 2)), 0xd8c08a, { x: X - 0.012, y: 0.66 + h, z: 0.09 }, held);
    for (const f of [-1, 1]) {
      const x = X - 0.012 + f * 0.0085;
      k.add(
        sculpt(9, 6, (a, b, c) => [a * 0.002, b * 0.07 * (1 + 0.25 * a), c * 0.075]),
        0x8fb868,
        { x, y: 0.7, z: 0.13 },
        N,
      );
      k.add(
        sculpt(9, 6, (a, b, c) => [a * 0.002, b * 0.045, c * 0.11]),
        0x7ab0d0,
        { x, y: 0.55, z: 0.08 },
        N,
      );
      for (let i = 0; i < 5; i++)
        k.add(PT.box(0.003, 0.01, 0.026), 0x6a4a30, { x, y: 0.62 + i * 0.02, z: 0.0 + i * 0.03, rx: -0.5 }, N);
      for (const t of [0.8, -0.8]) k.add(PT.box(0.004, 0.014, 0.075), 0xc8382c, { x, y: 0.74, z: 0.15, rx: t }, N);
    }
  }
  if (L.sword) {
    const s = 1;
    k.add(PT.box(0.02, 0.62, 0.05), 0x5a3a26, { x: s * 0.205, y: 0.78, z: -0.06, rx: 0.32 }, o);
    k.add(PT.box(0.03, 0.022, 0.15), 0xd8b050, { x: s * 0.205, y: 1.08, z: 0.045, rx: 0.32 }, Object.assign({ gloss: 0.9 }, o));
    k.add(PT.cyl(0.014, 0.014, 0.12, 8), 0x3a2a20, { x: s * 0.205, y: 1.145, z: 0.066, rx: 0.32 }, o);
  }
}

const MODELS = store('people', 160);
const kept = (g) => ((g.dispose = () => {}), (g.kept = true), g);
const BUILDS = {
  plain: { w: 1, sh: 0.168 },
  broad: { w: 1.12, sh: 0.186 },
  slim: { w: 0.9, sh: 0.153 },
  stout: { w: 1.1, sh: 0.172, belly: 1.22 },
  heavy: { w: 1.24, sh: 0.184, belly: 1.5 },
  lanky: { w: 0.8, sh: 0.15 },
  burly: { w: 1.24, sh: 0.2, belly: 1.12 },
};
function personModel(L) {
  const key = JSON.stringify(Object.assign({}, L, { marks: 0 })) + Q.label; // (marks are drawn, not built)
  let g = MODELS.get(key);
  if (g) return g;
  const k = kit(),
    B = BUILDS[L.build] || BUILDS.plain,
    head = { bone: 5, pivot: NECK };
  if (L.cat) L = Object.assign({}, L, { skin: L.cat.fur, beard: 0 });
  torso(k, L, B);
  limbs(k, L, B);
  extras(k, L, B);
  if (WEAR[L.wear])
    WEAR[L.wear].on(k, L, B, {
      head,
      held: { bone: 3, pivot: [-B.sh, 1.405, -0.004], bend: { pivot: [-(B.sh + 0.042), 1.135, -0.012], w: () => 1 } },
    });
  // the neck
  k.add(
    loft(
      [
        { y: 1.575, rx: 0.05, rz: 0.052, z: 0.004 },
        { y: 1.52, rx: 0.049 * B.w, rz: 0.051, z: -0.004 },
        { y: 1.46, rx: 0.062 * B.w, rz: 0.058, z: -0.01 },
      ],
      { seg: 12 },
    ),
    L.skin,
    {},
    { bone: 0, edge: 0 },
  );
  // where it goes into the shoulders, so that an open collar has somebody in it
  if (living())
    k.add(
      loft(
        [
          { y: 1.535, rx: 0.045 * B.w, rz: 0.047, z: -0.006 },
          { y: 1.5, rx: 0.058 * B.w, rz: 0.058, z: -0.008 },
          { y: 1.478, rx: 0.07, rz: 0.064, z: -0.01 },
          { y: 1.452, rx: 0.084, rz: 0.066, z: -0.013 },
        ],
        { seg: 14 },
      ),
      dk(L.skin, 0.94),
      {},
      { bone: 0, edge: 0, ink: 0 },
    );
  if (L.cat) {
    catHead(k, L.cat.fur, L.abed ? null : L.cat.eye, NECK, EYE_Y + 0.005);
    if (!L.abed) catTail(k, L.cat.fur, 0.98); // (in bed it is under the blanket)
  } else {
    k.add(headGeo(L), L.skin, { y: EYE_Y }, { bone: 13, pivot: NECK, edge: 0 });
    // the ears
    for (const s of [-1, 1]) {
      const q = Object.assign({ edge: 0, ink: 0.6 }, head);
      k.add(
        sculpt(9, 7, (x, y, z) => [x * 0.009, y * 0.031 * (y < 0 ? 0.85 : 1), z * (0.018 + 0.004 * y)]),
        L.skin,
        { x: s * 0.0765, y: EYE_Y - 0.011, z: -0.012, ry: s * 0.38, rx: -0.12 },
        q,
      );
      if (!Q.lite)
        k.add(
          sculpt(7, 5, (x, y, z) => [x * 0.004, y * 0.019, z * 0.01]),
          dk(L.skin, 0.72),
          { x: s * 0.0835, y: EYE_Y - 0.008, z: -0.008, ry: s * 0.38 },
          Object.assign({}, q, { ink: 0 }),
        );
    }
    if (L.beard) beardOn(k, L, head);
    if (!L.hatKind || !['hood', 'wrap'].includes(L.hatKind))
      hairOn(k, L.hatKind && L.hairdo === 'curls' ? Object.assign({}, L, { hairdo: 'crop' }) : L, head);
  }
  const hat = () => L.hatKind && HATS[L.hatKind] && HATS[L.hatKind](k, L.hat, L, head);
  if (L.cat && !['hood', 'wrap', 'fur'].includes(L.hatKind)) warped(perched, hat);
  else hat();
  g = kept(k.build());
  // the head a little larger than life, so the face reads
  const p = g.attributes.position,
    b = g.attributes.bone;
  for (let i = 0; i < p.count; i++)
    if (b.getX(i) === 5 || b.getX(i) === 13 || b.getX(i) === 8)
      if (L.bones) {
        const dy = p.getY(i) - EYE_Y;
        p.setXYZ(
          i,
          p.getX(i) * HEAD * L.bones.w,
          NECK[1] + (EYE_Y + dy * (dy < 0 ? L.bones.lo : L.bones.hi) - NECK[1]) * HEAD,
          p.getZ(i) * HEAD,
        );
      } else p.setXYZ(i, p.getX(i) * HEAD, NECK[1] + (p.getY(i) - NECK[1]) * HEAD, p.getZ(i) * HEAD);
  // on platform soles (L.lift) the legs are as much shorter as the foot is higher, so the face stays where it is drawn
  if (L.lift) {
    const f = 1 - L.lift / 0.95,
      kn = g.attributes.knee;
    for (let i = 0; i < p.count; i++)
      if (b.getX(i) === 1 || b.getX(i) === 2) {
        p.setY(i, L.lift + p.getY(i) * f);
        if (kn) kn.setY(i, L.lift + kn.getY(i) * f);
      }
  }
  if (Q.outline) smoothNormals(g); // (its line is worked out from single triangles, so before they share)
  share(g);
  MODELS.set(key, g);
  return g;
}

/* ---------- the face, drawn ----------
   In the actor's shader, on the head's own surface (bone 13): f is the place on the face in tenths of a metre from
   between the eyes. Shapes only, each with an edge one pixel wide. */
const FACE = `
#ifdef FACE
if (vFace.z > 0.0) {
  vec2 f = vFace.xy;
  float px = fwidth(f.x) + 1e-4;
  float side = f.x < 0.0 ? -1.0 : 1.0;
  float smile = aMood.x, gape = aMood.y;
  vec2 e = vec2(abs(f.x) - 0.312 - aSet.x, f.y - 0.004) / aSet.y; // from the middle of an eye, outward
  vec3 skinC = diffuseColor.rgb;
  // cheeks and the tip of the nose a little warmer; stubble along the jaw
  float blush = (1.0 - cutS(0.17, length((f - vec2(0.4 * side, -0.28)) * vec2(0.8, 1.15)))) * 0.5;
  diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(1.06, 0.84, 0.8), blush * aCheek.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(skinC, aHairC, 0.35), aCheek.y * cutS(0.0, min(-0.44 - f.y + 0.35 * max(0.0, abs(f.x) - 0.3), length(vec2(f.x * 0.55, f.y + 0.66)) - 0.12)));
  // years, in soft hollows and never a line: under the eyes, and from the nose to the corners of the mouth
  float years = aMarks.x;
  if (years > 0.01) {
    float bag = 1.0 - cutS(0.1, length((e - vec2(-0.02, -0.13)) * vec2(0.62, 1.5)));
    float fold = 1.0 - cutS(0.052, abs(abs(f.x) - 0.2 - 0.34 * (-0.36 - f.y)) + 2.0 * max(0.0, abs(f.y + 0.5) - 0.15));
    diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(0.84, 0.74, 0.72), years * (0.5 * bag + 0.6 * fold));
  }
  // freckles over the nose and cheeks
  if (aMarks.y > 0.01) {
    vec2 q = f * vec2(13.0, 13.0) + vec2(0.0, 3.0), c = floor(q), d = fract(q) - 0.5;
    float h = fract(sin(dot(c, vec2(12.9, 78.2)) + aMarks.w) * 4375.5), h2 = fract(h * 57.3);
    d -= (vec2(h2, fract(h * 91.7)) - 0.5) * 0.5;
    float there = step(h, 0.55 * aMarks.y) * (1.0 - smoothstep(0.35, 0.62, length((vec2(abs(f.x), f.y) - vec2(0.24, -0.2)) * vec2(0.8, 1.5))));
    diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(0.78, 0.58, 0.46), there * 0.75 * (1.0 - cutS(0.12 + 0.12 * h2, length(d))) * (1.0 - smoothstep(0.02, 0.06, px)));
  }
  // an old scar: short, pale, on one cheek or through one brow
  if (abs(aMarks.z) > 0.01) {
    vec2 q = vec2(f.x * sign(aMarks.z), f.y) - (abs(aMarks.z) > 1.5 ? vec2(0.36, 0.17) : vec2(0.45, -0.38));
    float along = dot(q, vec2(0.42, 0.907)), over = dot(q, vec2(0.907, -0.42)) + along * along * 0.6;
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(skinC, vec3(0.95, 0.72, 0.68), 0.55), 0.85 * cutS(0.0, min(0.018 * (1.0 - abs(along) / 0.17) - abs(over), 0.17 - abs(along))));
  }
  // the lids: how open, and the almond of the eye between them
  float open = (1.0 - aBlink) * aLook.x * (1.0 - 0.3 * max(0.0, smile) + 0.22 * aMood.z - 0.15 * aMood.w);
  float w = 0.158, t = clamp(e.x / w, -1.0, 1.0);
  float up = (0.088 * open + 0.004) * (1.0 - pow(abs(t + 0.12), 2.4)) + t * 0.012 * aLook.z;
  float lo = -0.056 * (0.35 + 0.65 * open) * (1.0 - t * t) + t * 0.012 * aLook.z;
  float inEye = min(min(up - e.y, e.y - lo), w - abs(e.x));
  // the shade of the socket under the brow
  float lidS = min(up + 0.05 - e.y, min(e.y - up, w * 1.05 - abs(e.x + 0.01)));
  diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(0.8, 0.68, 0.66), cutS(0.0, lidS) * 0.55);
  vec3 white = vec3(0.93, 0.92, 0.89);
  vec2 g = vec2(f.x - (0.312 + aSet.x) * side - aGaze.x, f.y - 0.012 - aGaze.y) / aSet.y;
  float r = length(g);
  vec3 eye = mix(white, aIris * 0.8, 1.0 - cutS(0.074, r));
  eye = mix(eye, aIris * 1.45, (1.0 - cutS(0.06, r)) * cutS(0.0, -g.y - 0.012));
  eye = mix(eye, vec3(0.05, 0.04, 0.05), 1.0 - cutS(0.034, r));
  eye *= 1.0 - 0.28 * cutS(0.0, e.y - up + 0.032); // the upper lid's shadow on it
  eye = mix(eye, vec3(1.0), 1.0 - cutS(0.018, length(g - vec2(0.024, 0.028))));
  diffuseColor.rgb = mix(diffuseColor.rgb, eye, cutS(0.0, inEye));
  // the lashes: a tapering line along the upper lid, never thinner than a pixel
  float lw = max(0.0135 + 0.012 * t, px * 0.55);
  float lash = lw - abs(e.y - up - lw * 0.4);
  lash = min(lash, w + 0.018 - abs(e.x));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.08, 0.075), cutS(0.0, lash));
  diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(0.62, 0.48, 0.46), 0.6 * cutS(0.0, min(0.007 - abs(e.y - lo + 0.004), 0.1 - abs(e.x - 0.03))) * step(0.3, open));
  // the brows
  float bt = clamp((e.x + 0.17) / 0.37, 0.0, 1.0);
  float by = 0.166 + 0.05 * sin(bt * 2.3) + aLook.z * (bt - 0.35) * 0.1 + aLook.w + 0.045 * aMood.z - aMood.w * (0.05 - 0.09 * bt);
  float bw = max(0.03 * aCheek.z * (1.0 - 0.72 * bt * bt), px * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, aHairC * 0.8, 0.92 * cutS(0.0, min(bw - abs(e.y - by), min(e.x + 0.18, 0.2 - e.x))));
  // under the nose, two nostrils
  float ns = length((vec2(abs(f.x) - 0.062, f.y + 0.412 + abs(f.x) * 0.2)) * vec2(1.0, 1.9));
  diffuseColor.rgb = mix(diffuseColor.rgb, skinC * vec3(0.55, 0.4, 0.38), 0.85 * (1.0 - cutS(0.027, ns)));
  // the mouth: the line between the lips, the upper lip in shade, the lower lip lighter
  float m = f.x / ((0.215 + 0.045 * smile - 0.05 * gape) * aSet.z), my = -0.655 + aSet.w + clamp(aLook.y + smile * 1.5, -1.6, 2.6) * (m * m - 0.35) * 0.075 - 0.012 * cos(m * 5.0) * (1.0 - aCheek.w);
  float inM = 1.0 - abs(m);
  vec3 lip = mix(skinC * vec3(0.84, 0.6, 0.57), vec3(0.72, 0.28, 0.27), aCheek.w * 0.45);
  float upl = min(0.05 * (1.0 - m * m) + 0.012 * abs(m) - (f.y - my), f.y - my);
  float lol = min(0.068 * sqrt(max(0.0, 1.0 - m * m * 1.15)) - (my - f.y), my - f.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, lip * 0.88, (0.5 + 0.4 * aCheek.w) * cutS(0.0, min(upl, inM)));
  diffuseColor.rgb = mix(diffuseColor.rgb, lip * 1.06, (0.4 + 0.45 * aCheek.w) * cutS(0.0, min(lol, inM)));
  float ml = max(0.0115 * (1.0 - 0.6 * abs(m)), px * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.13, 0.12), 0.9 * cutS(0.0, min(ml - abs(f.y - my), inM * 0.215)));
  // open, to speak or to laugh: the dark of the mouth, the upper teeth
  if (gape > 0.02) {
    float hole = min(my + 0.012 - f.y, f.y - (my - 0.15 * gape * sqrt(max(0.0, 1.0 - m * m))));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.09, 0.09), cutS(0.0, min(hole, inM * 0.2)));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.91, 0.86), cutS(0.0, min(min(hole, 0.045 - (my - f.y)), (0.72 - abs(m)) * 0.2)) * step(0.35, gape));
  }
}
#endif`;
// what the face's drawing is told, for each person: see FACE. All vary a little by seed.
function faceOf(L, r) {
  const col = (h) => new THREE.Color(h);
  const d = L.bones ? r.own : r;
  const IRIS = [0x4a2e1a, 0x6a4424, 0x3a5a6e, 0x5a6a3a, 0x7a5a2a, 0x4a4a5a];
  return {
    aBlink: { value: 0 },
    // what they feel, set as they live (life.js): smiling, mouth open, brows up, brows drawn together
    aMood: { value: new THREE.Vector4(0, 0, 0, 0) },
    // the shape of this head, so that the features sit where its bones are: how wide, how long below the eyes and above
    aShape: { value: L.bones ? new THREE.Vector3(L.bones.w, L.bones.lo, L.bones.hi) : new THREE.Vector3(1, 1, 1) },
    // how far apart the eyes, how large; how wide the mouth, how high it stands
    aSet: { value: L.bones ? new THREE.Vector4((d(60) - 0.5) * 0.1, 0.8 + d(61) * 0.4 + (L.bones.cheek === 1.5 ? 0.12 : 0), 0.76 + d(62) * 0.54, (d(63) - 0.5) * 0.1) : new THREE.Vector4(0, 1, 1, 0) }, // prettier-ignore
    aMarks: { value: new THREE.Vector4(...(L.marks || [0, 0, 0, 0])) }, // years, freckles, a scar and where, which freckles
    aGaze: { value: new THREE.Vector2() },
    aIris: { value: col(L.eyes || IRIS[Math.floor(r(21) * (L.skin < 0xa08000 ? 2 : 6))]) },
    aHairC: { value: col(L.hair).lerp(col(0x2a1c16), 0.3) },
    // how open the eyes, the mouth's curve, the brows' slant (and the eyes'), how high the brows
    aLook: {
      value: L.bones
        ? new THREE.Vector4(0.74 + d(22) * 0.42, -0.45 + d(23) * 1.65, (d(24) - 0.5) * 1.15, d(25) * 0.036)
        : new THREE.Vector4(0.86 + r(22) * 0.26, -0.2 + r(23) * 1.5, (r(24) - 0.5) * 1.1, r(25) * 0.028),
    },
    // how rosy, how stubbly, how heavy the brows, how full the lips
    aCheek: {
      value: new THREE.Vector4(
        0.35 + r(26) * 0.65,
        L.stubble ? 0.6 : 0,
        L.bones ? (L.bust ? 0.45 + d(27) * 0.55 : 0.7 + d(27) * 0.95) : L.bust ? 0.62 : 0.85 + r(27) * 0.45,
        L.bust ? 0.55 + r(28) * 0.45 : r(28) * 0.2,
      ),
    },
  };
}

/* ---------- who wears what ---------- */
const SKIN = [0xf0c8a4, 0xe0b088, 0xc68d62, 0x9c6843, 0x6e4630, 0xf4d2b4, 0xd29c70],
  HAIR = [0x2a1e1a, 0x4a3022, 0x7a5230, 0xb8863e, 0x9a4a26, 0x8f8a84, 0xd8d2c8, 0x1c1a20],
  TRIMS = [0xc8a040, 0xe4dac4, 0x9a3a30, 0x3a5a7a, 0x4a6a3e, 0x6a4a78, 0x3a3432];
/* A person's whole look from what they are: cloth and hat colours as the scene gives them, seed for the rest, and
   what: their part (elder, inn, shop, trader, a service's id, or folk) and climate, which put them in the right clothes; folk:
   { body, palette }, if their people has clothes of its own (folk/wear.js); hair: its colour, if it is not left to the seed. */
function dressOf(cloth, hat, seed, outfit, what, climate, folk, hair) {
  /* The dice of a person: a number for each question k. The old ones (first) all hang together, so that in a town of thirty a dozen were the doubles of
     somebody else, face, hair, coat and all. New worlds have proper ones, and so have the bones of everybody; in a world from before
     commission 16 the people one knows keep their colours and their clothes. */
  const s = Math.abs(seed | 0),
    mul = (k) => Math.imul(s + 1, 2654435761) ^ Math.imul(k + 7, 1597334677),
    die = (k) => {
      let h = mul(k);
      h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
      h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
      return ((h ^ (h >>> 16)) >>> 8) / 16777216;
    },
    r = V.S && V.S.world && V.S.world.folk >= 3 ? (k) => die(k) : (k) => (mul(k) >>> 8) / 16777216,
    pick = (k, list) => list[Math.floor(r(k) * list.length) % list.length],
    bust = r(1) < 0.5,
    old = r(2) < 0.2;
  r.own = die;
  const L = {
    cloth,
    trim: pick(3, TRIMS),
    skin: pick(4, SKIN),
    hair: old ? pick(5, [0x8f8a84, 0xd8d2c8, 0xb0a89c]) : pick(5, HAIR.slice(0, 5).concat(0x1c1a20)),
    hat: hat || pick(6, [0x5a4030, 0x3a4a5a, 0x6a3030, 0x4a5a3a]),
    outfit:
      outfit ||
      (bust ? pick(7, ['dress', 'dress', 'tunic', 'robe', 'coat']) : pick(7, ['tunic', 'tunic', 'vest', 'coat', 'apron'])),
    hairdo: bust
      ? pick(8, ['long', 'bun', 'braid', 'tail', 'curls', 'side'])
      : pick(8, ['crop', 'side', 'crop', 'curls', 'tail', old ? 'bald' : 'crop']),
    beard: bust ? 0 : pick(9, [0, 0, 0, 1, 2, old ? 3 : 1]),
    stubble: !bust && r(10) < 0.3 ? 1 : 0,
    build: bust ? pick(11, ['plain', 'slim', 'slim', 'stout']) : pick(11, ['plain', 'plain', 'broad', 'slim', 'stout']),
    bust: bust ? 1 : 0,
    nose: 0.85 + Math.round(r(12) * 4) * 0.1,
    jaw: bust ? 0.95 : 1 + Math.round(r(13) * 3) * 0.035,
    shirt: pick(14, [0xe4dac4, 0xd8cdb6, 0xc8b898, 0xb8c0c0]),
    legs: pick(15, [0x5a4a3a, 0x4a4a52, 0x6a5a42, 0x3e4438]),
    boot: pick(16, [0x4a3426, 0x3a2e28, 0x6a4a30]),
    seed: s % 7,
  };
  if (L.outfit === 'robe' || L.outfit === 'dress') L.shoes = 1;
  if (r(17) < 0.18 && !what) L.cloak = 1;
  if (r(18) < 0.22) L.hatKind = bust ? pick(19, ['straw', 'hood', 'wrap']) : pick(19, ['cap', 'straw', 'cap']);
  if (L.outfit === 'dress' && r(20) < 0.5) L.apron = 1;
  const set = {
    elder: {
      outfit: 'robe',
      hairdo: bust ? 'bun' : 'bald',
      hair: 0xe0dad0,
      beard: bust ? 0 : 3,
      staff: 1,
      stole: 0xd8b050,
      trim: 0xd8b050,
      hatKind: 0,
      build: 'plain',
      cloak: 0,
      shoes: 1,
      grip: 1,
      stubble: 0,
    },
    child: {
      outfit: bust ? 'dress' : 'tunic',
      beard: 0,
      stubble: 0,
      build: 'slim',
      hatKind: 0,
      cloak: 0,
      hair: pick(5, HAIR.slice(0, 5)),
      hairdo: bust ? pick(8, ['braid', 'tail', 'curls']) : pick(8, ['crop', 'curls']),
    },
    old: {
      hair: pick(5, [0x8f8a84, 0xd8d2c8, 0xb0a89c]),
      hairdo: bust ? 'bun' : pick(8, ['bald', 'crop', 'side']),
      build: pick(11, ['plain', 'slim', 'stout']),
      cloak: 0,
    },
    inn: { outfit: 'apron', build: 'stout', hatKind: 0, cloak: 0, tankard: 1, grip: 1 },
    shop: { outfit: 'coat', hatKind: 'cap', hat: dk(cloth, 0.7), satchel: 0, belted: 1, cloak: 0, scales: 1, grip: 1 },
    trader: { outfit: 'coat', hatKind: 'wrap', pack: 1, belted: 1, cloak: 0 },
    healer: { outfit: 'robe', hatKind: 'hood', satchel: 'cross', shoes: 1, cloak: 0, trim: 0xe4dac4 },
    temple: { outfit: 'robe', stole: 0xe8d088, shoes: 1, hatKind: 'hood', cloak: 0 },
    trainer: { outfit: 'armour', hatKind: 'helm', hat: 0x7e8794, sword: 1, build: 'broad', cloak: 1, cloakColor: cloth },
    smith: { outfit: 'apron', leather: 1, build: 'broad', hammer: 1, grip: 1, hatKind: 0, cloak: 0, beard: bust ? 0 : 2 },
    mapmaker: { outfit: 'coat', hatKind: 'beret', scrolls: 1, cloak: 0, map: 1, grip: 1 },
    // foes (C12)
    foe: {
      outfit: pick(33, ['vest', 'coat', 'armour']),
      hatKind: pick(34, ['hood', 'cap', 'helm']),
      sword: 1,
      scarf: 0x7a2a24,
      belted: 1,
    },
    foelead: { outfit: 'armour', hatKind: 'helm', sword: 1, build: 'broad', cloak: 1, cloakColor: cloth, belted: 1 },
    cult: { outfit: 'robe', hatKind: 'hood', hat: cloth, shoes: 1, cloak: 0, beard: 0, trim: 0xb8a058 },
    cultlead: {
      outfit: 'robe',
      hatKind: 'hood',
      hat: cloth,
      shoes: 1,
      staff: 1,
      grip: 1,
      stole: 0xd8b050,
      cloak: 1,
      cloakColor: cloth,
    },
    stable: { outfit: 'vest', hatKind: 'straw', hat: 0xd8b868, cloak: 0, fork: 1, grip: 1 },
  }[what];
  if (L.skin < 0xa08000 && !old) L.hair = pick(5, [0x2a1e1a, 0x1c1a20, 0x3a261c]); // dark skin, dark hair, mostly
  if (set) Object.assign(L, set);
  if (living()) {
    // bones of their own; the numbers are rounded so that a model may serve again
    const q = (k, a, b, n = 6) => Math.round((a + (b - a) * (Math.floor(r(k) * n) / (n - 1))) * 1000) / 1000,
      young = what === 'child',
      aged = old || what === 'old' || what === 'elder';
    L.bones = young
      ? { w: q(40, 1.02, 1.09, 3), lo: q(41, 0.82, 0.9, 3), hi: 1.03, hook: -0.4, cheek: 1.5, brow: 0.2, chin: 0.5, tip: 1.05 }
      : {
          w: q(40, 0.85, 1.15),
          lo: q(41, bust ? 0.82 : 0.87, bust ? 1.16 : 1.26),
          hi: q(42, 0.9, 1.14, 5),
          hook: q(43, -0.6, aged ? 1.7 : 1.3),
          cheek: q(44, -1.6, 4),
          brow: q(45, bust ? 0 : 0.5, bust ? 1.6 : 3),
          chin: q(46, -0.6, bust ? 2.4 : 4),
          tip: q(47, 0.75, 1.75),
        };
    L.nose = young ? 0.62 : q(48, 0.55, aged ? 1.95 : 1.8, 7);
    if (!young) L.jaw = q(39, bust ? 0.86 : 0.9, bust ? 1.05 : 1.17, 5); // from a point to a square
    if (!set || !set.build) {
      if (!young)
        L.build = ((l) => l[Math.floor(die(49) * l.length)])(bust ? ['plain', 'slim', 'slim', 'stout', 'heavy', 'lanky'] : ['plain', 'plain', 'broad', 'burly', 'slim', 'lanky', 'stout', 'heavy']); // prettier-ignore
    }
    L.marks = [
      aged ? 0.75 + 0.25 * die(50) : young ? 0 : Math.max(0, die(50) - 0.45) * 0.9,
      L.skin >= 0xc00000 && die(51) < (young ? 0.45 : 0.24) ? 0.5 + die(52) * 0.5 : 0,
      !young && die(53) < (what === 'trainer' || what === 'foe' ? 0.5 : 0.08)
        ? (die(54) < 0.5 ? -1 : 1) * (die(55) < 0.4 ? 2 : 1)
        : 0,
      Math.floor(die(56) * 60),
    ];
  }
  if (folk) wear(L, r, what, folk.body, folk.palette);
  if (hair) L.hair = hair;
  if (climate === 'cold' && !L.cat && L.wear !== 'afronauts') {
    if (!L.hatKind && what !== 'elder') (L.hatKind = 'fur'), (L.hat = 0x6a4a34);
    if (!L.scarf && r(29) < 0.7) L.scarf = pick(30, [0x9a3a30, 0x3a5a7a, 0xc8a040, 0x5a6a4a]);
  }
  if (climate === 'hot' && !L.hatKind && !L.wear && r(31) < 0.6 && what !== 'elder')
    (L.hatKind = 'wrap'), (L.hat = pick(32, [0xe4dac4, 0xc86a3a, 0x3a6a8a]));
  if (climate === 'bed') {
    // asleep: hat off, hands empty, and nothing on that one would not lie down in
    for (const k of IN_BED_NO) L[k] = 0;
    L.glasses = undefined;
    L.abed = 1;
  }
  // sitting down to eat, or among friends: the tools of the trade stay at work
  if (climate === 'rest') for (const k of TOOLS) L[k] = 0;
  if (L.hatKind && L.hairdo === 'bun') L.hairdo = 'braid';
  return { look: L, r };
}
const TOOLS = ['hammer', 'fork', 'scales', 'broom', 'tankard', 'map', 'staff', 'starstaff', 'scrolls', 'grip'];
// what nobody takes to bed: a new thing to carry or wear on the back is named here
const IN_BED_NO =
  'hatKind cloak pack scrolls staff satchel sword broom starstaff hammer fork scales tankard map scarf wide grip'.split(' ');
const FACE_AT = [NECK[1] + (EYE_Y - NECK[1]) * HEAD, 0.012 * HEAD, 10 / HEAD]; // the face's middle: y, z, and its scale
const shoulderOf = (L) => (BUILDS[L.build] || BUILDS.plain).sh;
export { living, shoulderOf, personModel, dressOf, faceOf, FACE, FACE_AT, SKIN, HAIR };
