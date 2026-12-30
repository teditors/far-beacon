/* Towns of two peoples, as one sees them (commission 15; who and how: rules/meeting.js, the words: content/mixing.js). The people of a
   town are st.folk; the second people st.folk.two. What each building and each piece of the town is made by:

     marriage   everything by both, bones of one and skin of the other (frame.js does that); in the square the thing of both.js
     conquest   great building, wall and gates by the second; their banner over every door, and round the square
     trade      every other house by the second, and the things in the street and the lamps; signs in both styles
     ruins      every house by the second, long ago: broken off, faded, grown over; the first people have moved in (roofs in the holes,
                doors, lamps, washing)

   All of it is made with the parts the peoples have already: this file names no people. */
import * as THREE from 'three';
import { P, raw, warped } from '../kit.js';
import { grid, sculpt } from '../shape.js';
import { R } from '../ctx.js';
import { THINGS } from './both.js';
import { mix } from './colour.js';
import { stick } from './stick.js';

const flat = { edge: 0, ink: 0 };
const soft = { edge: 0 };
const pure = (id) => ({ bones: id, skin: id, body: id, habits: id });
const clothOf = (palette) => R.paletteOf(palette).cloth;
// the town's style as the second people would have it; old: as they left it
function second(st, old) {
  const key = old ? 'theirsOld' : 'theirs';
  if (st[key]) return st[key];
  const { two, palette, parts } = st.folk,
    f = Object.assign({}, st.folk, {
      parts: pure(two.id),
      palette: two.palette,
      mixed: false,
      how: null,
      two: null,
      odd: null,
      faded: !!old,
    });
  f.near = [{ id: parts.bones, palette }].concat((st.folk.near || []).filter((o) => o.id !== two.id));
  const s = Object.assign({}, st, { folk: f, banners: clothOf(two.palette) });
  Object.defineProperty(st, key, { value: s, enumerable: false });
  return s;
}
const hash = (x) => {
  let h = 7;
  for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h ^ (h >>> 9)) >>> 0;
};
/* Whether a house is the second people's: key is the house's own id (as the rules have it), or its place, kind what it is. Used for
   the outside here, and for its rooms and whoever lives in it (inside.js, residents.js). */
function twos(f, key, kind) {
  if (f.how === 'conquest') return kind === 'elder';
  if (f.how !== 'trade' || kind === 'elder' || kind === 'inn') return false;
  return kind === 'shop' || hash(key) % 2 === 1;
}

/* ---------- one building ---------- */
// their banner on a pole out over the door, to be read along the street
function banner(B, st, x) {
  const put = B.face(0, B.d / 2, 0),
    c = clothOf(st.folk.palette),
    { K } = B;
  put(K.wood, P.box(0.1, 0.1, 1.5), '#4a3c34', x, 3.16, 0.7, null, soft);
  put(K.cloth, raw(new THREE.PlaneGeometry(1.05, 1.9)).rotateY(Math.PI / 2), c[0], x, 2.2, 0.85, null, flat);
  put(K.cloth, raw(new THREE.PlaneGeometry(1.05, 0.22)).rotateY(Math.PI / 2), c[1 % c.length], x + 0.012, 1.36, 0.85, null, flat);
  put(K.cloth, raw(new THREE.PlaneGeometry(1.05, 0.22)).rotateY(Math.PI / 2), c[1 % c.length], x - 0.012, 1.36, 0.85, null, flat);
  for (const s of [-1, 1])
    for (const [g, q] of st.mark(0.82))
      put(
        K.plain,
        raw(g)
          .rotateY((s * Math.PI) / 2)
          .translate(s * 0.022, 0, 0),
        q,
        x,
        2.35,
        0.85,
        null,
        flat,
      );
}
/* A line of washing between two points of the building's frame: shirts, cloths, a pair of trousers */
function washing(B, x0, y0, z0, x1, y1, z1, n) {
  const l = Math.hypot(x1 - x0, z1 - z0) || 1,
    ry = Math.atan2(-(z1 - z0), x1 - x0),
    p = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - l * 0.2 * t * (1 - t), z0 + (z1 - z0) * t];
  for (let i = 0; i < 3; i++) stick(B, B.K.plain, '#6a5c50', ...p(i / 3), ...p((i + 1) / 3), 0.03);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = p((i + 0.7) / (n + 0.4)),
      w = [0.62, 0.9, 0.5][i % 3],
      h = [0.72, 0.62, 0.95][i % 3],
      s = new THREE.Shape();
    if (i % 3 === 0) for (const [a, b] of [[-0.31, 0], [0.31, 0], [0.52, -0.26], [0.4, -0.36], [0.26, -0.22], [0.26, -0.75], [-0.26, -0.75], [-0.26, -0.22], [-0.4, -0.36], [-0.52, -0.26]]) s.lineTo(a, b); // prettier-ignore
    else if (i % 3 === 1) for (const [a, b] of [[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]]) s.lineTo(a, b); // prettier-ignore
    else for (const [a, b] of [[-0.24, 0], [0.24, 0], [0.28, -h], [0.05, -h], [0, -0.32], [-0.05, -h], [-0.28, -h]]) s.lineTo(a, b); // prettier-ignore
    B.put(
      B.K.cloth,
      raw(new THREE.ShapeGeometry(s)),
      B.C.cloth[(i * 2) % B.C.cloth.length],
      x,
      y,
      z,
      { ry, rx: 0.08 * Math.sin(i * 3) },
      flat,
    );
  }
}
const green = ['#5f8a48', '#7a9c50', '#4c7440'];
const tuft = (B, x, y, z, s, i) =>
  B.put(B.K.plain, sculpt(7, 5, (a, b, c) => [a * s * (1 + 0.2 * Math.sin(a * 7 + b * 5)), Math.max(-0.4, b) * s * 0.8, c * s]), green[i % 3], x, y, z, null, { ink: 0.5, edge: 0 }); // prettier-ignore
/* What an old wall comes down to: everything over the line is brought down to a hand's breadth above it, so that what was a
   storey is a broken edge. line(x, z) in the town's own metres. */
const broken = (line) => (p) => {
  const lo = [1e9, 1e9, 1e9],
    hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < p.length; i++) (lo[i % 3] = Math.min(lo[i % 3], p[i])), (hi[i % 3] = Math.max(hi[i % 3], p[i]));
  // a shutter, a pane, the hand of a clock: it is gone if the wall about it is, or it would hang in the air
  if (hi[1] > 3.6 && Math.max(hi[0] - lo[0], hi[2] - lo[2]) < 1.8) {
    const x = (lo[0] + hi[0]) / 2,
      z = (lo[2] + hi[2]) / 2;
    for (const [a, b] of ABOUT) if ((lo[1] + hi[1]) / 2 > line(x + a, z + b)) return false;
  }
  for (let i = 0; i < p.length; i += 3) {
    const y = line(p[i], p[i + 2]);
    if (p[i + 1] > y) p[i + 1] = y + (p[i + 1] - y) * 0.035;
  }
};
const ABOUT = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [1.1, 1.1], [-1.1, 1.1], [1.1, -1.1], [-1.1, -1.1]]; // prettier-ignore
/* How a building of a town of two is made. make(st) builds it with a style and gives { B, top }: called here for whichever people,
   and then what the other people have done to it. st: the town's; b: the block. */
function buildMet(K, st, r, b, make, start) {
  const f = st.folk,
    key = b.home || Math.round(b.cx) + ',' + Math.round(b.cz);
  if (f.how === 'ruins') return settled(K, st, r, b, make, start);
  if (twos(f, key, b.kind)) return make(second(st));
  const out = make(st);
  if (f.how === 'conquest' && !out.B.lite) {
    const s = second(st),
      T = start(K, s, r, { cx: 0, cz: 0, w: 1, d: 1 });
    banner(
      out.B,
      { folk: s.folk, mark: (q) => T.skin.motif(T, q) },
      out.B.doorX > 0 ? Math.max(-out.B.w / 2 + 0.5, out.B.doorX - 2) : Math.min(out.B.w / 2 - 0.5, out.B.doorX + 2),
    );
  }
  return out;
}
function settled(K, st, r, b, make, start) {
  const great = b.kind === 'elder',
    old = second(st, true),
    // no lights in their windows, no shine on what shone
    dark = Object.assign({}, K, {
      chrome: K.plain,
      neon: K.plain,
      glass: { add: (g, c, at, o) => K.plain.add(g, '#2a2b30', at, Object.assign({ ink: 0, edge: 0 }, o)) },
    }),
    n = hash(Math.round(b.cx) + ',' + Math.round(b.cz)),
    a = n % 7,
    low = 3.42, // (over the rooms, which are whole)
    up = great ? 9.5 : 3.6 + (n % 3) * 1.1,
    wave = (x, z) => {
      const u = (x - b.cx) * 0.62 + a,
        v = (z - b.cz) * 0.55 - a * 1.7;
      return 0.46 + 0.3 * Math.sin(u) + 0.24 * Math.sin(v * 1.3 + u * 0.4);
    },
    // broken in steps, as courses of stone come away, with a tooth here and there
    line = (x, z) => {
      const h = up * Math.max(0, wave(x, z)) ** 1.5 * 1.2;
      return low + Math.floor(h / 0.55) * 0.55 + 0.22 * Math.sin(x * 5.1 + z * 4.3);
    },
    smoke = K.smoke.length,
    clocks = K.clocks ? K.clocks.length : 0;
  // the walls as they left them, but for the door, which is ours
  const mine = start(K, st, r, b),
    out = warped(broken(line), () => make(old, (B) => {
      const skin = B.skin;
      B.K = dark;
      B.skin = Object.assign({}, skin, { door: (_, put, x, m) => mine.skin.door(mine, put, x, m) });
    })); // prettier-ignore
  if (K.clocks) K.clocks.length = clocks; // (nor wound the clock)
  K.smoke.length = smoke; // (nobody has lit those fires for a hundred years)
  const theirs = out.B.C;
  const B = mine,
    { w, d } = B,
    yAt = (x, z) => line(...B.at(x, z)),
    // where it stands lowest is the hole: there our own roof goes on
    spots = [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.2], [0.22, 0.2], [0, 0]].map(([x, z]) => [x * w, z * d]).sort((p, q) => yAt(...p) - yAt(...q)), // prettier-ignore
    [hx, hz] = spots[0],
    s = Math.min(w, d) * (great ? 0.3 : 0.29),
    y = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, k]) => yAt(hx + i * s * 0.8, hz + k * s * 0.8))) - 0.7; // prettier-ignore
  // (on legs, where there is nothing left under it)
  const foot = Math.max(3.3, y - 0.6);
  if (foot > 3.9)
    for (const i of [-1, 1]) for (const k of [-1, 1]) B.skin.leg(B, { x: hx + i * s * 0.84, z: hz + k * s * 0.74, y0: 3.3, y1: foot + 0.1, r: 0.17 }); // prettier-ignore
  B.mass({ x: hx, z: hz, y: foot, w: s * 1.9, h: 2.2, d: s * 1.7, bare: B.lite });
  B.skin.edge(B, { x: hx, z: hz, w: s * 1.9, d: s * 1.7, y: foot + 2.2 });
  const roof = foot + 2.2;
  B.skin.dome(B, { x: hx, z: hz, y: roof, r: s * 0.98, rx: s * 1.0, rz: s * 0.9, h: s * 1.1 });
  B.skin.finial(B, hx, roof + s * 1.05, hz, great ? 1.3 : 0.8, n % 3);
  B.smoke(hx, roof + s * 1.3, hz);
  // what has grown along the broken edge
  if (!B.lite)
    for (let i = 0; i < (great ? 22 : 9); i++) {
      const t = (i * 0.618) % 1,
        side = i % 4,
        x = side < 2 ? (t - 0.5) * w * 0.94 : ((side - 2.5) * 2 * w) / 2.1,
        z = side < 2 ? ((side - 0.5) * 2 * d) / 2.1 : (t - 0.5) * d * 0.94;
      tuft(B, x, Math.min(yAt(x, z), low + 0.25) + 0.05, z, 0.28 + (i % 4) * 0.1, i);
    }
  // what came down lies at the foot of the walls, clear of the door; and vines go up them
  for (let i = 0; i < (B.lite ? 4 : great ? 20 : 11); i++) {
    const t = (i * 0.618 + a * 0.1) % 1,
      side = i % 3, // (never in front)
      x = side ? (side === 1 ? -1 : 1) * (w / 2 + 0.28 + (i % 4) * 0.12) : (t - 0.5) * w,
      z = side ? (t - 0.5) * d : -d / 2 - 0.35,
      q = 0.24 + (i % 4) * 0.13;
    B.put(
      K.stone,
      P.box(q * 1.7, q, q * 1.2),
      mix(B.L.stone, theirs.wall, 0.4),
      x,
      q * 0.35,
      z,
      { ry: i * 1.3, rz: 0.3 * Math.sin(i * 2) },
      { uv: 1.4, edge: 0 },
    );
  }
  if (!B.lite)
    for (let i = 0; i < (great ? 9 : 5); i++) {
      const e = i % 2 ? 1 : -1,
        fx = B.doorX + e * (1.75 + i * 0.55 + (n % 3) * 0.2);
      if (Math.abs(fx) > w / 2 - 0.15) continue;
      const h = 1.5 + ((n + i * 3) % 5) * 0.42;
      for (let k = 0; k < 7; k++) B.put(K.plain, sculpt(6, 4, (p, q, c) => [p * 0.24, q * 0.2, c * 0.09]), green[(i + k) % 3], fx + 0.16 * Math.sin(k * 1.7 + i) * (1 - k * 0.08), 0.2 + (k / 6) * h, d / 2 + 0.1, null, { ink: 0.5, edge: 0 }); // prettier-ignore
    }
  // washing, from the new roof to the old wall, over the street side
  const e = hx > 0 ? -1 : 1,
    q = [e * w * 0.47, d * 0.5 + 0.25];
  stick(B, K.wood, B.L.wood, q[0], 2.6, q[1], q[0], yAt(q[0], d * 0.45) + 1.4, q[1], 0.09);
  washing(B, hx - e * s * 0.4, roof - 0.15, hz + s * 0.86, q[0], yAt(q[0], d * 0.45) + 1.3, q[1], great ? 6 : B.lite ? 3 : 4);
  out.top = Math.max(roof + s, 0);
  return out;
}

/* ---------- the town ---------- */
/* Which people makes which part of the town: { paving, square, wall, lamp(i), thing(i), after() }, each a T (street.js) */
function shared(T, st, streets) {
  const f = st.folk,
    how = f && f.how,
    all = { paving: T, square: T, wall: T, lamp: () => st, thing: () => T, after() {} };
  if (!how) return all;
  if (how === 'marriage') {
    all.after = () => marry(T);
    return all;
  }
  const s = second(st, how === 'ruins'),
    { K, r, ts, c, W, at, open, free, span, lo, hi } = T,
    T2 = streets(K, s, r, { ts, c, W, at, open, free, span, lo, hi });
  if (how === 'conquest') Object.assign(all, { wall: T2, after: () => ruled(T, T2) });
  if (how === 'trade')
    Object.assign(all, { lamp: (i) => (i % 2 ? s : st), thing: (i) => (i % 2 ? T2 : T), after: () => bargain(T, T2) });
  if (how === 'ruins') {
    all.paving = T2;
    all.wall = T2;
    all.old = true; // (its wall has come down here and there too)
  }
  return all;
}
const spotOf = (T, l) => l.find(([a, b]) => T.open(T.c + Math.round(a), T.c + Math.round(b)));
// (between the well and whatever the people have in the corners of their square)
function marry(T, alone) {
  const f = T.st.folk,
    make = THINGS[R.pairOf(f)],
    p = make && spotOf(T, [[2.1, -2.1], [-2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]]); // prettier-ignore
  if (p) make(T, T.stand(T.at(T.c + p[0]), T.at(T.c + p[1]), alone ? 0 : Math.atan2(-p[0], -p[1])));
}
// tall poles round the square, with the rulers' sign on each
function ruled(T, T2) {
  const { K, B, C } = T2;
  for (const [i, [a, b]] of [
    [2, -6],
    [-2, -6],
    [2, 6],
    [-2, 6],
    [6, 2],
    [6, -2],
    [-6, 2],
    [-6, -2],
  ].entries()) {
    // prettier-ignore
    if (!T.open(T.c + a, T.c + b)) continue;
    const put = T.stand(T.at(T.c + a), T.at(T.c + b), Math.abs(a) > Math.abs(b) ? Math.PI / 2 : 0);
    put(K.plain, P.cyl(0.1, 0.13, 7.4, 8), '#4a4038', 0, 3.7, 0, null, soft);
    put(K.wood, P.box(1.7, 0.1, 0.1), '#4a4038', 0, 7.0, 0, null, soft);
    for (const s of [-1, 1]) {
      put(
        K.cloth,
        raw(new THREE.PlaneGeometry(1.45, 4.1)).rotateY(s > 0 ? 0 : Math.PI),
        C.cloth[i % 2],
        0,
        4.9,
        s * 0.16,
        null,
        flat,
      );
      put(
        K.cloth,
        raw(new THREE.PlaneGeometry(1.45, 0.4)).rotateY(s > 0 ? 0 : Math.PI),
        C.cloth[(i + 1) % 2],
        0,
        3.05,
        s * 0.17,
        null,
        flat,
      );
      for (const [g, q] of B.skin.motif(B, 1.2))
        put(K.plain, raw(g).rotateY(s > 0 ? 0 : Math.PI), q, 0, 5.6, s * 0.19, null, flat);
    }
  }
}
// stalls of the two, facing each other along the streets, and at each way in a board with both their signs
function bargain(T, T2) {
  const { K, L } = T,
    wood = L.wood;
  let n = 0;
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) // prettier-ignore
    for (const s of [-1, 1])
      for (const u of T.lite ? [8] : [7.6, 10.4]) {
        const x = T.c + dx * u + (dx ? 0 : s * 1.9),
          y = T.c + dy * u + (dy ? 0 : s * 1.9);
        if (!T.free(Math.round(x), Math.round(y))) continue;
        const Q = n++ % 2 ? T2 : T,
          put = T.stand(T.at(x), T.at(y), dx ? (s > 0 ? Math.PI : 0) : s > 0 ? -Math.PI / 2 : Math.PI / 2),
          c = Q.C.cloth;
        for (const a of [-1, 1])
          for (const b of [0, 1])
            put(K.wood, P.box(0.1, 2.5 - b * 0.45, 0.1), wood, a * 1.25, 1.25 - b * 0.22, b * 1.4 - 0.7, null, soft);
        put(
          K.cloth,
          grid(3, 8, false, (i, j) => [
            (j / 8 - 0.5) * 2.9,
            2.62 - i * 0.24 - 0.1 * Math.sin((j / 8) * Math.PI * 4) ** 2 * (i / 2),
            i * 0.85 - 0.85,
          ]),
          c[0],
          0,
          0,
          0,
          null,
          soft,
        );
        for (let j = 0; j < 4; j++)
          put(
            K.cloth,
            grid(3, 1, false, (i, k) => [((j * 2 + k) / 8 - 0.5) * 2.9, 2.64 - i * 0.24, i * 0.86 - 0.86]),
            c[1 % c.length],
            0,
            0,
            0,
            null,
            flat,
          );
        put(K.wood, P.box(2.5, 0.1, 1.0), wood, 0, 0.95, 0, null, { along: true, edge: 0 });
        put(K.cloth, P.box(2.52, 0.6, 0.03), c[2 % c.length], 0, 0.62, 0.51, null, flat);
        for (const [g, q] of Q.B.skin.motif(Q.B, 0.5)) put(K.plain, raw(g), q, 0, 0.62, 0.54, null, flat);
        for (let i = 0; i < (T.lite ? 3 : 10); i++) put(K.plain, i % 3 ? sculpt(7, 5, (a, b, d) => [a * 0.13, b * 0.12, d * 0.13]) : P.cyl(0.1, 0.13, 0.3, 8), c[i % c.length], ((i % 5) - 2) * 0.45, 1.1, i > 4 ? 0.22 : -0.2, null, { ink: 0.6, edge: 0 }); // prettier-ignore
      }
  for (const [x, z, ry] of [
    [2, 6, 0],
    [-2, -6, Math.PI],
    [6, -2, Math.PI / 2],
    [-6, 2, -Math.PI / 2],
  ]) {
    // prettier-ignore
    if (!T.open(T.c + x, T.c + z)) continue;
    const put = T.stand(T.at(T.c + x), T.at(T.c + z), ry);
    put(K.wood, P.box(0.16, 4.4, 0.16), wood, 0, 2.2, 0, null, soft);
    [T, T2].forEach((Q, i) => {
      const y = 3.75 - i * 1.25;
      put(K.wood, P.box(1.9, 1.05, 0.12), Q.C.cloth[0], 0, y, 0.12, { rz: i ? 0.03 : -0.02 }, soft);
      for (const s of [-1, 1])
        for (const [g, q] of Q.B.skin.motif(Q.B, 0.86))
          put(K.plain, raw(g).rotateY(s > 0 ? 0 : Math.PI), q, 0, y, 0.12 + s * 0.08, null, flat);
      put(K.wood, P.box(2.0, 0.09, 0.2), Q.C.cloth[1 % Q.C.cloth.length], 0, y + 0.56, 0.12, null, soft);
    });
  }
}
// a stretch of old wall, come down here and there (T.wall, for ruins)
const fallen = (x, z, run) =>
  warped(
    broken((a, b) => 1.5 + 2.4 * (0.5 + 0.5 * Math.sin(a * 0.31 + b * 0.27 + x + z * 0.7)) ** 1.4),
    run,
  );
export { buildMet, fallen, marry, second, shared, twos };
