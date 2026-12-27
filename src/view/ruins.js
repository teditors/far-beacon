/* Ruins that show what they were (commission 5, built anew in commission 10). A ruin is a building first, whole, the way
   its people built; then it is aged, and marked by how they ended, so the five traits of a lost people (rules/civ.js,
   content/peoples.js) can be read from a distance:
   - style: what they built with. River-valley builders lay mud brick in steps with bands of glazed tile; steppe riders
     pile fieldstone thick and low between upright slabs; highland monastics lean white walls inward under a red band and
     string flags; sea traders raise columns under a lintel; forest clans set dark stone under carved timber.
   - habit: what they built: a cistern, a watchtower, a tomb, a storehouse, a waystation's arch.
   - age: how much stands. Recent ruins keep their full height and their roofs; long fallen ones have ragged tops, bare
     rafters and a side open; ancient ones are stumps with corners standing, the rest in heaps. Moss comes with age.
   - doom: plague leaves pale poles with rags; fire leaves the stone black, soot heaviest at the top; famine leaves
     empty jars at the doors; war a ring of sharpened stakes; a quiet end leaves doors standing open.
   - affinity: their beast, carved and painted on a stone by the door in their colour, and over it.
   Walls are sheets of stones: a grid in which a stone is there or is not, so that decay takes stones away, the broken
   edge is ragged, and one looks through a gap at the far side of the hall. */
import { R } from './ctx.js';
import { P, kit, kitMat, raw } from './kit.js';
import { addOutline } from './outline.js';
import { surface } from './paint.js';
import { Q } from './quality.js';
import { both, dk, mix, tools } from './furniture.js';
import { PARTS } from './levelparts.js';
import { asThing, merge, stuffMat } from './things.js';
import { water } from './fx.js';

const PI = Math.PI;
function dice(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (i, j, k) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
// tex: the drawn surface and uv: metres to one repeat of it; lean: how far a wall draws in as it rises; wood: their timber
const STYLE = {
  river: { tex: 'brick', uv: 2.6, thick: 1, lean: 0.12, wood: 0x7a5a3a, roof: ['adobe', 0xc09a68, 3] },
  steppe: { tex: 'rubble', uv: 2.6, thick: 1.25, lean: 0.3, rough: 0.16, wood: 0x6a5238, roof: ['thatch', 0xa8925a, 2.2] },
  highland: { tex: 'plaster', uv: 4, thick: 1.15, lean: 0.4, wood: 0x5a2a22, roof: ['shingle', 0x5a4a48, 2.2] },
  sea: { tex: 'stone', uv: 2.6, thick: 0.9, lean: 0, wood: 0x8a6a48, roof: ['tiles', 0xc8704a, 3] },
  forest: { tex: 'stone', uv: 2.2, thick: 1, lean: 0.1, wood: 0x4a3626, moss: 0.35, roof: ['shingle', 0x4e4438, 2.2] },
};
// how much stands: the share of the height left at the weakest, how ragged, and how much moss
const AGE = {
  recent: { stand: 1, rag: 0, holes: 0.0, roof: 0.94, moss: 0.05 },
  old: { stand: 0.5, rag: 0.3, holes: 0.03, roof: 0, moss: 0.3 },
  ancient: { stand: 0.16, rag: 0.24, holes: 0, roof: 0, moss: 0.6 },
};

/* A sheet of stones: nu by nv cells. solid(i, j) says 1 (a stone), 0 (gone: its neighbours' edges are ragged) or 2 (an
   opening made on purpose: clean edges). at(u, v, d) gives the point u, v metres along it, on its front (d = 1) or its
   back (d = -1); col(v, up, back) a colour. Only faces that can be seen are made. */
function sheet(k, nu, nv, du, dv, thick, solid, at, col, uvs, seed) {
  const pos = [],
    uv = [],
    cl = [],
    S = [],
    s = (i, j) => (i < 0 || j < 0 || i >= nu || j >= nv ? -1 : S[j * nu + i]);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) S.push(solid(i, j));
  const pt = (i, j, d) => {
      // a corner that a missing stone touches is knocked about a little
      const near = [s(i - 1, j - 1), s(i, j - 1), s(i - 1, j), s(i, j)],
        torn = near.includes(0) && j > 0;
      const u = i * du + (torn && i > 0 && i < nu ? (hash(i, j, seed) - 0.5) * 0.55 * du : 0),
        v = j * dv + (torn ? (hash(i, j, seed + 5) - 0.6) * 0.7 * dv : 0);
      return [at(u, v, d), u, v];
    },
    c = new THREE.Color(),
    quad = (q, across, up, back) => {
      for (const n of [0, 1, 2, 0, 2, 3]) {
        const [p, u, v] = q[n];
        pos.push(p[0], p[1], p[2]);
        uv.push((across ? across[n] * thick : u) / uvs, (up ? up[n] * thick : v) / uvs);
        c.set(col(v, !!up, back, u));
        cl.push(c.r, c.g, c.b);
      }
    };
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      if (s(i, j) !== 1) continue;
      const a = [pt(i, j, 1), pt(i + 1, j, 1), pt(i + 1, j + 1, 1), pt(i, j + 1, 1)],
        b = [pt(i, j, -1), pt(i + 1, j, -1), pt(i + 1, j + 1, -1), pt(i, j + 1, -1)];
      quad(a, null, null, false);
      quad([b[1], b[0], b[3], b[2]], null, null, true);
      if (s(i - 1, j) !== 1) quad([b[0], a[0], a[3], b[3]], [0, 1, 1, 0]);
      if (s(i + 1, j) !== 1) quad([a[1], b[1], b[2], a[2]], [0, 1, 1, 0]);
      if (s(i, j + 1) !== 1) quad([a[3], a[2], b[2], b[3]], null, [0, 0, 1, 1]);
      if (j > 0 && s(i, j - 1) !== 1) quad([b[0], b[1], a[1], a[0]], null, [0, 0, 1, 1]);
    }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  k.add(g, 0xffffff, {}, { own: true, ownUv: true });
}

// a round stone (a drum of a pillar, a ring) with its courses running round it, not projected through it
function drum(k, rt, rb, h, n, color, place, uvs, lying) {
  const g = new THREE.CylinderGeometry(rt, rb, h, Q.lite ? Math.min(n, 8) : n),
    u = g.attributes.uv,
    nr = g.attributes.normal,
    round = Math.max(1, Math.round((2 * PI * Math.max(rt, rb)) / uvs)); // whole repeats, so it joins
  for (let i = 0; i < u.count; i++)
    if (Math.abs(nr.getY(i)) > 0.9) u.setXY(i, ((u.getX(i) - 0.5) * 2 * rt) / uvs, ((u.getY(i) - 0.5) * 2 * rt) / uvs);
    else u.setXY(i, u.getX(i) * round, (u.getY(i) * h) / uvs);
  if (lying) g.rotateZ(PI / 2);
  k.add(raw(g), color, place, { ownUv: true });
}

/* The beasts the peoples held to, a metre high, facing +z: carved in relief and painted. */
const flatShape = (pts, d) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return raw(new THREE.ExtrudeGeometry(s, { depth: d || 0.08, bevelEnabled: false }));
};
const arcBand = (r0, r1, a0, a1, n) => {
  const p = [];
  for (let i = 0; i <= n; i++) p.push([Math.cos(a0 + ((a1 - a0) * i) / n) * r1, Math.sin(a0 + ((a1 - a0) * i) / n) * r1]);
  for (let i = n; i >= 0; i--) {
    const w = r1 - (r1 - r0) * (1 - (i / n) ** 2 * 0.85); // a horn: thick at its root, a point at its tip
    p.push([Math.cos(a0 + ((a1 - a0) * i) / n) * w, Math.sin(a0 + ((a1 - a0) * i) / n) * w]);
  }
  return p;
};
const disc = (r, d) => raw(P.cyl(r, r, d || 0.08, 14).rotateX(PI / 2));
const SIGNS = {
  heron(a) {
    a(
      flatShape([
        [-0.32, 0.36],
        [-0.1, 0.56],
        [0.14, 0.52],
        [0.2, 0.42],
        [0.02, 0.28],
        [-0.16, 0.26],
      ]),
      0,
      0,
    ); // body
    a(
      flatShape([
        [0.06, 0.5],
        [0.18, 0.62],
        [0.06, 0.8],
        [0.12, 0.94],
        [0.24, 0.95],
        [0.5, 0.86],
        [0.24, 0.86],
        [0.18, 0.8],
        [0.32, 0.62],
        [0.2, 0.44],
      ]),
      0,
      0,
    ); // neck, head and beak
    a(P.box(0.045, 0.34, 0.08), -0.02, 0.15, 0.04);
    a(P.box(0.045, 0.24, 0.08), 0.1, 0.2, 0.04, -0.5);
    a(P.box(0.2, 0.045, 0.08), 0.02, 0.0, 0.04);
  },
  bear(a) {
    a(
      flatShape([
        [-0.3, 0.2],
        [-0.24, 0.42],
        [0, 0.52],
        [0.24, 0.42],
        [0.3, 0.2],
        [0.18, 0.06],
        [0, 0.12],
        [-0.18, 0.06],
      ]),
      0,
      0,
    );
    for (const [x, y] of [
      [-0.36, 0.55],
      [-0.14, 0.72],
      [0.14, 0.72],
      [0.36, 0.55],
    ]) {
      a(disc(0.105), x, y, 0.04);
      a(
        flatShape([
          [-0.04, 0],
          [0.04, 0],
          [0, 0.16],
        ]),
        x * 1.12,
        y + 0.11,
        0,
      );
    }
  },
  ibex(a) {
    a(
      flatShape([
        [-0.13, 0.52],
        [0.13, 0.52],
        [0.09, 0.2],
        [0.05, 0.02],
        [-0.05, 0.02],
        [-0.09, 0.2],
      ]),
      0,
      0,
    );
    both((s) => {
      a(
        flatShape(
          [
            [0.12, 0.5],
            [0.34, 0.42],
            [0.14, 0.4],
          ]
            .map(([x, y]) => [x * s, y])
            .reverse(),
        ),
        0,
        0,
      );
      const h = arcBand(0.3, 0.44, PI * 1.02, PI * 0.12, 9).map(([x, y]) => [s * (x + 0.46), y * 1.1 + 0.52]);
      a(flatShape(h), 0, 0);
    });
  },
  owl(a) {
    a(
      flatShape([
        [-0.36, 0.95],
        [-0.2, 0.84],
        [0, 0.88],
        [0.2, 0.84],
        [0.36, 0.95],
        [0.4, 0.5],
        [0.26, 0.12],
        [0, 0],
        [-0.26, 0.12],
        [-0.4, 0.5],
      ]),
      0,
      0,
    );
    both((s) => {
      a(disc(0.17, 0.06), s * 0.18, 0.6, 0.1, 0, 0xf4ecd0);
      a(disc(0.08, 0.05), s * 0.18, 0.6, 0.15, 0, 0x201c28);
    });
    a(
      flatShape(
        [
          [-0.07, 0.5],
          [0.07, 0.5],
          [0, 0.32],
        ],
        0.16,
      ),
      0,
      0,
      0,
      0,
      0xe0a840,
    );
  },
  ox(a) {
    a(
      flatShape([
        [-0.2, 0.56],
        [0.2, 0.56],
        [0.17, 0.24],
        [0.13, 0.04],
        [-0.13, 0.04],
        [-0.17, 0.24],
      ]),
      0,
      0,
    );
    both((s) => {
      a(
        flatShape(
          [
            [0.18, 0.52],
            [0.42, 0.42],
            [0.2, 0.38],
          ]
            .map(([x, y]) => [x * s, y])
            .reverse(),
        ),
        0,
        0,
      );
      a(
        flatShape(
          [
            [0.1, 0.52],
            [0.36, 0.58],
            [0.5, 0.74],
            [0.48, 0.96],
            [0.62, 0.72],
            [0.5, 0.5],
            [0.3, 0.44],
          ].map(([x, y]) => [x * s, y]),
        ),
        0,
        0,
      );
      a(disc(0.035, 0.05), s * 0.06, 0.13, 0.09, 0, 0x201c28);
    });
  },
};
function sign(k, id, color, x, y, z, s, ry) {
  const turn = ry || 0;
  (SIGNS[id] || SIGNS.owl)((g, dx, dy, dz, rz, c) => {
    const X = dx * s,
      Z = (dz || 0) * s;
    k.add(
      g,
      c || color,
      {
        x: x + X * Math.cos(turn) + Z * Math.sin(turn),
        y: y + dy * s,
        z: z - X * Math.sin(turn) + Z * Math.cos(turn),
        s,
        ry: turn,
        rz: rz || 0,
      },
      { edge: 0 },
    );
  });
}

function ruinGroup(S, seed) {
  const civ = S.civ,
    style = R.trait(S, 'style'),
    st = STYLE[civ.style] || STYLE.river,
    age = AGE[civ.age] || AGE.old,
    recent = age === AGE.recent,
    ancient = age === AGE.ancient,
    doom = civ.doom,
    affinity = R.trait(S, 'affinity'),
    beast = civ.affinity,
    r = dice(seed),
    walls = kit(), // the walls' own stone
    wood = kit(),
    roof = kit(),
    cloth = kit(),
    paint = kit(), // smooth painted things: the sign, glazed tile
    dark = kit(),
    things = [], // small things, folded away far off
    g = new THREE.Group(),
    base = civ.style === 'highland' ? 0xf0ece0 : civ.style === 'forest' ? 0x7c8072 : style.stone,
    moss = Math.min(0.8, age.moss + (st.moss || 0)),
    H = 5.2,
    cell = Q.lite ? 1.1 : 0.75,
    course = Q.lite ? 0.8 : 0.55,
    TH = st.thick,
    doors = [];
  let wn = 0; // which wall is being built, for its own dice
  const tint = new THREE.Color(),
    MOSS = new THREE.Color(0x6f8a3c),
    SOOT = new THREE.Color(0x2a2430),
    PALE = new THREE.Color(0xe6e6d6),
    RED = new THREE.Color(0x9a3a30);
  // a stone's colour: mossy at the foot and on what the rain falls on, black toward the top after a fire
  const stoneAt = (y, up, back) => {
    tint.set(base);
    if (back) tint.multiplyScalar(0.86);
    if (up) tint.multiplyScalar(1.1);
    if (doom === 'plague') tint.lerp(PALE, 0.3);
    if (doom === 'fire') tint.lerp(SOOT, Math.min(0.86, 0.35 + Math.max(0, y) * 0.13));
    if (moss) tint.lerp(MOSS, up ? moss : y < 0.6 ? moss * 0.8 : 0);
    return tint.getHex();
  };
  const timber = (k) => (doom === 'fire' ? 0x2c262a : dk(st.wood, k || 1));
  // a dressed block of the walls' stone; a beam; a small thing of its own
  const block = (w, h, d, p, k) => walls.add(P.box(w, h, d), dk(stoneAt(p.y || 0), k || 1.06), p, { uv: st.uv });
  const beam = (w, h, d, p, k) => wood.add(P.box(w, h, d), timber(k), p, { uv: 1.3, along: true });
  const put = (name, x, z, o) => {
    const k = kit();
    o = Object.assign({ c: stoneAt(0.8), y: 0, ry: r() * 6.3, grass: 0x7fa04e }, o);
    const T = tools(k);
    T.weed = (g, c, e) => T.p(g, c, e || {}, { edge: 0, ink: 0 }); // (on land it does not sway as in water)
    PARTS[name](T, r, o);
    if (!k.empty) things.push({ g: asThing(k.build()), x, y: o.y, z, ry: o.ry });
  };
  const heap = (x, z, n) => {
    for (let i = 0; i < n; i++)
      put('rubble', x + (r() - 0.5) * 2.2, z + (r() - 0.5) * 2.2, { built: st.tex !== 'rubble', y: -0.05 });
  };

  /* A wall from (x0, z0) to (x1, z1), its front to the right hand of one walking backwards along it (so round a hall from
     the front left corner the fronts are outside). o.h: its height, or a height along it (a gable); o.doors and
     o.windows: { at, w, y0, y1, arch }; o.fall: 0 to 1, how much worse this wall has fared than the age says. */
  function wall(x0, z0, x1, z1, o) {
    const len = Math.hypot(x1 - x0, z1 - z0),
      ux = (x1 - x0) / len,
      uz = (z1 - z0) / len,
      nu = Math.max(2, Math.round(len / cell)),
      du = len / nu,
      hmax = o.hmax || o.h,
      nv = Math.round((hmax + 1) / course),
      dv = (hmax + 1) / nv,
      me = (seed % 977) + ++wn * 13,
      stand = Math.max(0.1, age.stand * (1 - (o.fall || 0))),
      open = (o.doors || []).concat(o.windows || []),
      tops = [];
    for (let i = 0; i < nu; i++) {
      const u = (i + 0.5) * du,
        full = typeof o.h === 'function' ? o.h(u) - (recent ? 0.45 : 0) : o.h, // (a gable's steps hide under its roof)
        e = Math.min(u, len - u) / 2.4, // corners stand longest
        n = hash(Math.floor(i / 2), 1, me) * 0.6 + hash(i, 2, me) * 0.4 + 0.5 * Math.sin(u * 0.7 + me);
      let t = age.rag
        ? stand + (1 - stand) * (o.corner === undefined ? 0.75 : o.corner) * Math.max(0, 1 - e) + age.rag * (n - 0.35)
        : 1 - (o.fall || 0);
      tops.push(1 + Math.max(0.5, Math.min(1, t) * full));
    }
    const solid = (i, j) => {
      const u = (i + 0.5) * du,
        y = (j + 0.5) * dv - 1;
      for (const w of open) {
        const half = w.w / 2 - (w.step && y > w.y1 - 1.1 ? (y - (w.y1 - 1.1)) * 0.75 : 0);
        if (Math.abs(u - w.at) < half && y > w.y0 && y < w.y1) return y < tops[i] ? 2 : 0;
      }
      if (y + 1 > tops[i]) return typeof o.h === 'function' && recent ? 2 : 0;
      return y > 1.2 && hash(i, j, me + 3) < age.holes ? 0 : 1;
    };
    const lean = o.lean === undefined ? st.lean : o.lean,
      rough = Q.lite ? 0 : st.rough || 0;
    sheet(
      walls,
      nu,
      nv,
      du,
      dv,
      TH,
      solid,
      (u, v, d) => {
        const y = v - 1,
          a = Math.max(0, y) / 5.2,
          bump = rough ? (hash(Math.round(u * 9), Math.round(v * 9), me + d) - 0.5) * 2 * rough : 0,
          off = (d * (o.t || TH)) / 2 - (d > 0 ? lean * a : 0) + bump;
        // its front draws in as it rises
        return [x0 + ux * u - uz * off, y, z0 + uz * u + ux * off];
      },
      (v, up, back) => {
        const y = v - 1,
          h = stoneAt(y, up, back);
        // the red band under a monastery's eaves
        if (civ.style === 'highland' && !up && !back && hmax > 3 && y > hmax - 1.0) return tint.set(h).lerp(RED, 0.85).getHex();
        return h;
      },
      st.uv,
      me,
    );
    const at = (u, y, out) => ({ x: x0 + ux * u - uz * out, y, z: z0 + uz * u + ux * out, ry: -Math.atan2(uz, ux) });
    const topAt = (u) => tops[Math.max(0, Math.min(nu - 1, Math.floor(u / du)))] - 1;
    for (const w of open) {
      const isDoor = w.y0 <= 0,
        left = Math.min(topAt(w.at - w.w / 2 - 0.3), 9),
        right = Math.min(topAt(w.at + w.w / 2 + 0.3), 9),
        whole = Math.min(left, right, topAt(w.at)) >= w.y1 - 0.2,
        front = TH / 2 - (lean * w.y0) / 5.2;
      if (w.gate) continue; // a gap in a low wall, open to the sky
      if (isDoor) frame(at, w, left, right, whole);
      else if (whole) {
        // a window: a sill, and a lintel or a dark wooden frame, wider at the foot
        const p = (u, y, o2) => at(w.at + u, y, front + (o2 || 0));
        if (civ.style === 'highland' || civ.style === 'forest') {
          both((s) =>
            beam(0.16, w.y1 - w.y0 + 0.1, 0.2, Object.assign(p(s * (w.w / 2 + 0.02), (w.y0 + w.y1) / 2), { rz: s * 0.06 }), 0.8),
          );
          beam(w.w + 0.7, 0.22, 0.34, p(0, w.y1 + 0.08), 0.95);
        } else block(w.w + 0.5, 0.3, 0.3, p(0, w.y1 + 0.12, -0.02), 1.12);
        block(w.w + 0.4, 0.16, 0.4, p(0, w.y0 - 0.06, 0), 1.15);
      }
      // a roofed hall is dark inside
      if (recent && !w.see) {
        const q = at(w.at, (w.y0 + w.y1) / 2, -TH * 0.42);
        dark.add(P.box(w.w + 0.1, w.y1 - w.y0 + 0.1, 0.05), 0x14131c, q);
      }
    }
    return { at, topAt, len };
  }
  // what stands round a doorway, by the people
  function frame(at, w, left, right, whole) {
    const o = TH / 2,
      h = w.y1;
    if (civ.style === 'river') {
      // glazed tiles beside and over it
      both((s) => {
        const top = Math.min(h - 0.9, (s < 0 ? left : right) - 0.1);
        for (let y = 0.25; y < top; y += 0.42)
          paint.add(
            P.box(0.34, 0.36, 0.1),
            dk((Math.round(y / 0.42) + (s > 0 ? 1 : 0)) % 2 ? affinity.color : 0x2f7f9a, doom === 'fire' ? 0.5 : 1),
            at(w.at + s * (w.w / 2 + 0.24), y, o),
          );
      });
      if (whole)
        for (let i = 0; i < 7; i++)
          paint.add(
            P.box(0.36, 0.36, 0.1),
            dk(i % 2 ? affinity.color : 0x2f7f9a, doom === 'fire' ? 0.5 : 1),
            at(w.at + (i - 3) * 0.42, h + 0.32, o - 0.05),
          );
    } else if (civ.style === 'steppe') {
      both((s) =>
        walls.add(
          P.box(0.62, h + 0.3, 0.7),
          dk(stoneAt(1), 1.12),
          Object.assign(at(w.at + s * (w.w / 2 + 0.2), h / 2 - 0.1, o - 0.1), { rz: -s * 0.05 }),
          { uv: 3 },
        ),
      );
      if (!ancient)
        walls.add(P.box(w.w + 1.7, 0.62, 0.95), dk(stoneAt(1), 1.18), Object.assign(at(w.at, h + 0.25, o - 0.15), { rz: 0.03 }), {
          uv: 3,
        });
    } else if (civ.style === 'sea') {
      both((s) => {
        const top = Math.min(h, s < 0 ? left : right);
        block(0.4, top, 0.3, at(w.at + s * (w.w / 2 + 0.16), top / 2, o), 1.14);
      });
      if (whole)
        block(w.w + 1.2, 0.42, 0.42, at(w.at, h + 0.2, o), 1.16), block(w.w + 1.5, 0.16, 0.6, at(w.at, h + 0.48, o), 1.24);
    } else {
      both((s) => {
        const top = Math.min(h, (s < 0 ? left : right) + 0.6);
        beam(0.34, top, 0.4, at(w.at + s * (w.w / 2 - 0.02), top / 2, o), 1.05);
      });
      if (whole) beam(w.w + 1.3, 0.4, 0.5, at(w.at, h + 0.1, o), 1.15), beam(w.w + 0.8, 0.22, 0.4, at(w.at, h + 0.42, o), 0.85);
    }
  }
  // a hall w wide and d deep round the middle, its door in the +z side
  function hall(w, d, h, o) {
    o = o || {};
    const a = w / 2,
      b = d / 2,
      e = TH / 2,
      worse = Math.floor(r() * 3); // one side has fared worst
    const F = wall(
      -a - e,
      b,
      a + e,
      b,
      Object.assign(
        { h, fall: 0.1, corner: 1, doors: [{ at: a + e, w: 1.9, y0: -1, y1: 2.7, step: civ.style === 'river' }] },
        o.front,
      ),
    );
    const B = wall(a + e, -b, -a - e, -b, Object.assign({ h, fall: worse === 0 ? 0.3 : 0 }, o.back));
    const side = (n) => Object.assign({ h, fall: worse === n ? 0.35 : 0, windows: o.windows }, o.side);
    wall(a, b - e, a, -b + e, side(1));
    wall(-a, -b + e, -a, b - e, side(2));
    doors.push([0, b + e]);
    return { F, B };
  }
  // paving underfoot, with grass coming through
  function paving(w, d, y) {
    const nu = Math.round(w / 1.1),
      nv = Math.round(d / 1.1),
      n = 77 + (seed % 91);
    sheet(
      walls,
      nu,
      nv,
      w / nu,
      d / nv,
      0.5,
      (i, j) => (hash(i, j, n) < (recent ? 0.02 : ancient ? 0.35 : 0.14) ? 0 : 1),
      (u, v, dd) => [u - w / 2, y + (dd - 1) * 0.35, d / 2 - v],
      () => dk(stoneAt(0.9), 0.92),
      st.tex === 'plaster' ? 6 : 3.2,
      n,
    );
  }
  // an upright round pillar of drums; how much of it is left by its age
  function pillar(x, z, h, rad, whole) {
    const left = whole || recent ? 1 : Math.max(0.12, Math.min(1, age.stand * (0.45 + r() * 1.3))),
      n = Math.max(1, Math.round((h * left) / 0.95));
    block(rad * 3, 0.3, rad * 3, { x, y: 0.15, z }, 0.95);
    drum(walls, rad * 1.12, rad * 1.3, 0.24, 14, dk(stoneAt(0.9), 1.12), { x, y: 0.4, z }, st.uv);
    for (let i = 0; i < n; i++)
      drum(
        walls,
        rad * (1 - (i + 1) * 0.012),
        rad * (1 - i * 0.012),
        0.94,
        14,
        dk(stoneAt(1 + i), 1.05 + (i % 2) * 0.06),
        { x: x + (r() - 0.5) * 0.03, y: 0.98 + i * 0.95, z, ry: r() * 6 },
        st.uv,
      );
    const top = 0.51 + n * 0.95;
    if (left > 0.9) {
      drum(walls, rad * 1.45, rad * 0.98, 0.34, 14, dk(stoneAt(1), 1.14), { x, y: top + 0.17, z }, st.uv);
      block(rad * 3.1, 0.24, rad * 3.1, { x, y: top + 0.45, z }, 1.18);
    } else if (!ancient || r() < 0.6)
      // its fallen drums, lying as they rolled
      for (let i = 0; i < 2 + r() * 2; i++)
        drum(
          walls,
          rad,
          rad,
          0.92,
          14,
          dk(stoneAt(0.6), 1.08),
          { x: x + (r() - 0.5) * 1.6 + 0.9 * (x < 0 ? -1 : 1), y: rad * 0.85, z: z + 0.9 + i * 0.95 + r() * 0.3, ry: r() * 1.2 },
          st.uv,
          true,
        );
    return left > 0.9 ? top + 0.57 : 0;
  }
  const roofed = age.roof > 0,
    [rTex, rCol, rUv] = st.roof;
  // a pitched roof over a hall w by d whose walls end at y, h high at the ridge
  function pitched(w, d, y, h) {
    const over = 0.7,
      run = w / 2 + over,
      drop = (h * over) / (w / 2),
      sl = Math.hypot(run, h + drop),
      nu = Math.round(d / 0.9),
      nv = Math.round(sl / 0.7),
      L = d + 1;
    both((s) =>
      sheet(
        roof,
        nu,
        nv,
        L / nu,
        sl / nv,
        0.2,
        (i, j) =>
          hash(Math.floor(i / 2), Math.floor(j / 2), wn + s * 3) > age.roof ||
          (doom === 'fire' && hash(Math.floor(i / 3), Math.floor(j / 3), 9 + s) < 0.4)
            ? 0
            : 1,
        (u, v, dd) => {
          const f = v / sl;
          return [s * (run * (1 - f)) + s * dd * 0.09, y - drop + (h + drop) * f + dd * 0.09, s * (L / 2 - u)];
        },
        (v, up, back) => dk(doom === 'fire' ? 0x3a3236 : rCol, back ? 0.6 : 1),
        rUv,
        (seed % 311) + s,
      ),
    );
    roof.add(P.box(0.42, 0.2, L + 0.1), dk(rCol, doom === 'fire' ? 0.4 : 0.8), { y: y + h + 0.1 }, { uv: rUv });
    rafters(w, d, y, h, true);
  }
  function rafters(w, d, y, h, all) {
    const n = Math.round(d / 1.7),
      a = Math.atan2(h, w / 2),
      sl = Math.hypot(w / 2, h) + 0.6;
    for (let i = 0; i <= n; i++) {
      const z = -d / 2 + (i * d) / n,
        there = all || r() < 0.62;
      if (!there) continue;
      beam(w + 0.2, 0.26, 0.24, { y: y - 0.1, z, rz: all ? 0 : (r() - 0.5) * 0.06 }, 0.95);
      both(
        (s) =>
          (all || r() < 0.8) &&
          beam(sl, 0.2, 0.18, { x: (s * w) / 4 + s * 0.2, y: y + h / 2 - 0.12 - (0.2 * h) / (w / 2), z, rz: -s * a }, 1.05),
      );
      if (all || r() < 0.7) beam(0.18, h, 0.18, { y: y + h / 2, z }, 0.9);
    }
    if (!all) beam(0.2, 0.22, d * 0.6, { y: y + h, z: d * 0.15, rx: 0.02 }, 1.1);
  }
  // a wall's top set with merlons, stepped as the river people make them
  const merlons = (at, len, y) => {
    for (let u = 0.6; u < len - 0.3; u += 1.5) {
      block(0.85, 0.5, TH * 0.6, at(u, y + 0.25, 0), 1.04);
      if (civ.style === 'river') block(0.45, 0.4, TH * 0.6, at(u, y + 0.68, 0), 1.08);
    }
  };

  /* ---------- what they built ---------- */
  if (civ.habit === 'tower') {
    const rad = 3.3,
      h = recent ? 16 : 14,
      round = 2 * PI * rad,
      nu = Q.lite ? 14 : 22,
      nv = Math.round((h + 1) / (course * 1.15)),
      du = round / nu,
      dv = (h + 1) / nv,
      broken = r() * 1.6 + 2.2, // which side has come down (never the door's)
      me = seed % 733,
      top = (a) => {
        if (recent) return h;
        const f = 0.5 + 0.5 * Math.cos(a - broken);
        return ancient
          ? 2 + 3.4 * (1 - f) ** 2 + hash(Math.round(a * 4), 1, me) * 0.9
          : h * (1 - 0.62 * f ** 1.4) + hash(Math.round(a * 4), 1, me) * 1.4 - 0.7;
      },
      slim = (y) => 1 - (0.16 * Math.max(0, y)) / 16;
    // the angle runs from the door, at +z
    const place = (a, y, out) => ({ x: Math.sin(a) * (rad * slim(y) + out), y, z: Math.cos(a) * (rad * slim(y) + out), ry: a });
    sheet(
      walls,
      nu,
      nv,
      du,
      dv,
      1,
      (i, j) => {
        const a = ((i + 0.5) / nu) * 2 * PI,
          y = (j + 0.5) * dv - 1,
          fromDoor = Math.min(a, 2 * PI - a) * rad;
        if (fromDoor < 0.9 && y < 2.7) return 2;
        if (y > top(a)) return 0;
        // slits, climbing round with the stair
        const lvl = Math.floor((y - 3.6) / 3.2),
          up = y - 3.6 - lvl * 3.2;
        if (lvl >= 0 && up < 1.3 && i === Math.round((lvl * 0.31 + 0.02) * nu) % nu) return 2;
        return 1;
      },
      (u, v, d) => {
        const p = place(
          (u / round) * 2 * PI,
          v - 1,
          d * 0.5 +
            (st.rough && !Q.lite ? (hash(Math.round(u * 9) % Math.round(round * 9), Math.round(v * 9), me + d) - 0.5) * 0.24 : 0),
        );
        return [p.x, p.y, p.z];
      },
      (v, up, back) => {
        const y = v - 1,
          c = stoneAt(y * 0.5, up, back);
        return civ.style === 'highland' && y > h - 1.4 && !back ? tint.set(c).lerp(RED, 0.85).getHex() : c;
      },
      st.uv,
      me,
    );
    // string courses, as far round as the wall still stands
    for (const y of [3.4, 7.2, 11])
      for (let i = 0; i < nu; i++) {
        const a = ((i + 0.5) / nu) * 2 * PI;
        if (top(a) > y + 0.8) block(du * 1.03 * slim(y) * 1.17, 0.26, 0.28, place(a, y, 0.58), 1.14);
      }
    for (const y of [3.3, 7.1, 10.9])
      if (!ancient)
        for (let i = -1; i < 2; i++) {
          const l = 2 * Math.sqrt(rad * rad - (i * 1.5) ** 2);
          if (recent || r() < 0.75) beam(l, 0.26, 0.26, { x: 0, y, z: i * 1.5, ry: 0.0 }, 1);
        }
    // the stair, winding up inside: seen where a side has come down
    if (!recent)
      for (let i = 0; i < 40; i++) {
        const a = 0.5 + i * 0.3,
          y = 0.3 + i * 0.28;
        if (y > top(a) - 0.3) continue;
        block(1.0, 0.24, 0.72, { x: Math.sin(a) * 2.35, y, z: Math.cos(a) * 2.35, ry: a + PI / 2 }, 1.1);
      }
    if (recent) {
      // its head: corbels, a gallery with merlons, and a cap
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 2 * PI;
        block(0.3, 0.7, 0.8, place(a, h - 0.4, 0.75), 1.05);
      }
      drum(walls, 3.95, 3.75, 0.45, 20, dk(stoneAt(6), 1.14), { y: h + 0.2 }, st.uv);
      for (let i = 0; i < 12; i++) {
        const a = ((i + 0.5) / 12) * 2 * PI;
        block(1.05, 1.1, 0.4, { x: Math.sin(a) * 3.62, y: h + 0.95, z: Math.cos(a) * 3.62, ry: a }, 1.04);
      }
      roof.add(P.cone(3.5, 3.6, 14), doom === 'fire' ? 0x3a3236 : rCol, { y: h + 3.4 }, { uv: rUv, slope: true });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 2 * PI;
        beam(0.2, 1.8, 0.2, { x: Math.sin(a) * 2.7, y: h + 1.0, z: Math.cos(a) * 2.7 });
      }
      beam(0.1, 2, 0.1, { y: h + 6 });
      cloth.add(P.box(1.4, 0.7, 0.03), affinity.color, { x: 0.75, y: h + 6.6 });
      dark.add(P.box(2, 2.8, 0.06), 0x14131c, { y: 1.3, z: 2.75 });
    } else {
      const x = Math.sin(broken) * (rad + 1.6),
        z = Math.cos(broken) * (rad + 1.6);
      heap(x, z, ancient ? 3 : 6);
      for (let i = 0; i < 5; i++)
        walls.add(
          P.box(1.1, 0.7, 0.8),
          dk(stoneAt(0.4), 1),
          { x: x + (r() - 0.5) * 3.4, y: 0.2 + r() * 0.4, z: z + (r() - 0.5) * 3.4, rx: r(), ry: r() * 6, rz: r() },
          { uv: st.uv },
        );
    }
    frame((u, y, out) => ({ x: u, y, z: rad * slim(y) + out }), { at: 0, w: 1.9, y0: 0, y1: 2.7 }, 3, 3, true);
    sign(paint, beast, affinity.color, 0, 3.75, rad + 0.35, ancient ? 0 : 1.5);
    doors.push([0, rad + 0.5]);
  } else if (civ.habit === 'cistern') {
    const h = 2.7,
      w = 11,
      d = 10,
      f = hall(w, d, h, { front: { doors: [{ at: w / 2 + TH / 2, w: 3, y0: -1, y1: 9, gate: true }] }, side: { lean: 0 } });
    paving(w - 0.8, d - 0.8, 0.14);
    if (recent) merlons(f.B.at, f.B.len, h);
    // the tank: a round rim of dressed stone, two steps, water, and the beast in stone in the middle, water at its feet
    const rim = 18;
    for (const [rr, y, hh, dd] of [
      [3.55, 0.25, 0.3, 0.8],
      [2.95, 0.55, 0.95, 0.55],
    ])
      for (let i = 0; i < rim; i++) {
        if (ancient && r() < 0.22) continue;
        const a = (i / rim) * 2 * PI;
        block(
          ((2 * PI * rr) / rim) * 1.04,
          hh,
          dd,
          { x: Math.sin(a) * rr, y, z: Math.cos(a) * rr, ry: a },
          1.04 + (i % 2) * 0.08,
        );
      }
    const pool = water(2.72, doom === 'plague');
    pool.position.y = ancient ? 0.45 : 0.78;
    g.add(pool);
    block(1.3, 1.5, 1.3, { y: 0.7 }, 1.02);
    if (!ancient) {
      block(0.8, 1.2, 0.8, { y: 1.8 }, 1.1);
      block(1.15, 0.2, 1.15, { y: 2.45 }, 1.2);
      sign(paint, beast, affinity.color, 0, 2.55, -0.06, 1.3);
      both((s) =>
        cloth.add(raw(P.cyl(0.05, 0.09, 1.1, 6).rotateZ(s * 0.5)), doom === 'plague' ? 0x7a7a3a : 0x9ad4ec, {
          x: s * 0.62,
          y: 1.35,
          z: 0,
        }),
      ); // still running
    }
    // four pillars that held a canopy
    let top = 0;
    for (const [x, z] of [
      [-4.1, -3.7],
      [4.1, -3.7],
      [-4.1, 3.7],
      [4.1, 3.7],
    ])
      top = Math.max(top, pillar(x, z, 4.2, 0.36));
    if (recent && top) {
      both(
        (s) => (beam(9.4, 0.36, 0.4, { y: top + 0.15, z: s * 3.7 }), beam(0.36, 0.36, 8.4, { x: s * 4.1, y: top + 0.45, z: 0 })),
      );
      for (let i = 0; i < 7; i++) beam(0.18, 0.18, 8.8, { x: -3.6 + i * 1.2, y: top + 0.72 }, 1.1);
    }
  } else if (civ.habit === 'tomb') {
    const w = 9,
      d = 7,
      h = 3.3;
    for (let i = 0; i < 3; i++) block(w + 5.4 - i * 1.1, 0.34, d + 6.4 - i * 1.1, { y: 0.0 + i * 0.3, z: 1.1 }, 0.96 + i * 0.07);
    hall(w, d, h, { side: { lean: 0, windows: [] } });
    doors[0][1] = d / 2 + TH / 2 + 2.3;
    if (!recent) for (const [x, z] of [[0, -0.6]]) put('tomb', x, z, { y: 0.78, ry: 0 });
    if (recent) {
      block(w + 2, 0.5, d + 2, { y: h + 0.25 }, 1.1);
      block(w + 1, 0.4, d + 1, { y: h + 0.7 }, 1.02);
      block(w - 1, 0.5, d - 1, { y: h + 1.1 }, 1.08);
    } else if (!ancient) {
      // half its roof still lies across the back; the rest broke and slid down
      block(w + 1.6, 0.5, d * 0.42, { y: h * 0.86, z: -d * 0.34, rz: 0.05 }, 1.1);
      block(3.6, 0.5, 2.6, { x: w * 0.58, y: 1.25, z: 0.8, rz: -0.9, ry: 0.3 }, 1.1);
    }
    // the porch
    const tops = [-3.3, -1.7, 1.7, 3.3].map((x) => pillar(x, d / 2 + 2.6, h + 0.2, 0.4));
    if (tops.every(Boolean)) {
      const y = tops[0];
      block(8.6, 0.6, 1.1, { y: y + 0.3, z: d / 2 + 2.6 }, 1.12);
      block(9.2, 0.2, 1.6, { y: y + 0.7, z: d / 2 + 2.5 }, 1.2);
      walls.add(P.prism(9, 1.9, 1.1), dk(stoneAt(1), 1.08), { y: y + 0.8, z: d / 2 + 2.6 }, { uv: st.uv });
      sign(paint, beast, affinity.color, 0, y + 1.0, d / 2 + 3.16, 1.15);
      block(9, 0.4, 2.6, { y: y + 0.2, z: d / 2 + 1.4 }, 1);
    }
    // the slab that sealed it, dragged aside
    if (!ancient) block(1.7, 2.6, 0.3, { x: 1.35, y: 1.95, z: d / 2 + TH / 2 + 0.5, ry: -0.35, rz: 0.03 }, 1.25);
    both((s) => put('statue', s * 2.6, d / 2 + 1.2, { ry: 0, y: 0.76, c: dk(stoneAt(0.9), 1.1) }));
    // fire bowls, long cold
    both((s) => {
      block(0.7, 0.9, 0.7, { x: s * 5, y: 0.5, z: d / 2 + 3.2 }, 1.04);
      drum(walls, 0.62, 0.34, 0.42, 14, dk(stoneAt(0.9), 1.16), { x: s * 5, y: 1.16, z: d / 2 + 3.2 }, st.uv);
      walls.add(P.cyl(0.52, 0.52, 0.03, 14), 0x3a3438, { x: s * 5, y: 1.375, z: d / 2 + 3.2 }, { edge: 0 });
    });
  } else if (civ.habit === 'granary') {
    const w = 7,
      d = 13,
      h = 4,
      peak = 3.4,
      gable = (u) => h + peak * Math.max(0, 1 - Math.abs(u - (w + TH) / 2) / ((w + TH) / 2)),
      wins = [2.6, 6, 9.4].map((at) => ({ at, w: 0.8, y0: 2.1, y1: 3.1 }));
    const loft = { at: (w + TH) / 2, w: 1.1, y0: 4.4, y1: 5.7 };
    hall(w, d, h, {
      windows: wins,
      front: {
        h: gable,
        hmax: h + peak,
        corner: 0.7,
        fall: 0,
        lean: 0,
        doors: [{ at: (w + TH) / 2, w: 2.3, y0: -1, y1: 3, step: civ.style === 'river' }],
        windows: [loft],
      },
      back: { h: gable, hmax: h + peak, corner: 0.5, lean: 0 },
    });
    paving(w, d, 0.1);
    // buttresses between the windows
    for (const z of [-4.6, -1.4, 1.9, 5])
      both((s) => {
        const y = recent ? 2.7 : ancient ? 0.7 + r() * 0.5 : 1.6 + r();
        block(0.8, y + 0.6, 0.9, { x: s * (w / 2 + TH / 2 + 0.35), y: y / 2 - 0.3, z }, 1.02);
        if (recent)
          walls.add(
            raw(P.box(0.95, 0.24, 1).rotateZ(-s * 0.5)),
            dk(stoneAt(1), 1.14),
            { x: s * (w / 2 + TH / 2 + 0.32), y: y + 0.2, z },
            { uv: st.uv },
          );
      });
    if (roofed) pitched(w + TH, d + TH, h, peak);
    else if (!ancient) rafters(w, d, h, peak);
    else
      for (let i = 0; i < 3; i++)
        beam(0.26, 0.26, 4.5, { x: -1.6 + i * 1.5, y: 0.45 + r() * 0.3, z: -3 + i * 2.4, ry: r() * 2, rx: 0.08 });
    // a hoist over the loft door
    if (!ancient)
      beam(0.24, 0.24, 2, { y: 6.2, z: d / 2 + 0.9 }),
        cloth.add(P.cyl(0.035, 0.035, 1.6, 5), 0xc8b48a, { y: 5.3, z: d / 2 + 1.7 });
    // what it held: bins along the walls, and the great jars
    for (let i = 0; i < 4; i++)
      both(
        (s) =>
          r() < 0.8 && put(i % 2 ? 'urns' : civ.style === 'sea' ? 'amphorae' : 'barrels', s * 2.4, -4.6 + i * 2.8, { y: 0.1 }),
      );
    sign(paint, beast, affinity.color, 0, 3.35, d / 2 + TH / 2 + 0.04, recent ? 0.95 : 0);
  } else {
    // a waystation: the road goes through its arch, with a room to sleep in on one side
    const pier = 1.9,
      half = 2.1,
      deep = 2.2,
      spring = 3.6,
      whole = !ancient,
      h = 7.4;
    both((s) => {
      const left = ancient ? 1.6 + r() * 2 : spring + 0.2,
        x = s * (half + pier / 2);
      block(pier + 0.4, 0.8, deep + 0.4, { x, y: 0.1 }, 0.94);
      for (let y = 0.5; y < left; y += 0.62)
        block(
          pier - (y > left - 0.7 && ancient ? 0.6 : 0),
          0.62,
          deep,
          { x: x + (y > left - 0.7 && ancient ? 0.3 * s : 0), y: y + 0.31 },
          1 + (Math.round(y / 0.62) % 2) * 0.05,
        );
      if (whole) block(pier + 0.36, 0.3, deep + 0.36, { x, y: spring + 0.35 }, 1.18);
      // a niche in each pier, where a lamp or an offering stood
      if (whole)
        dark.add(P.box(0.7, 1.3, 0.06), 0x1c1a24, { x, y: 2, z: deep / 2 + 0.01 }),
          block(1, 0.16, 0.34, { x, y: 1.28, z: deep / 2 + 0.1 }, 1.2),
          block(1, 0.2, 0.2, { x, y: 2.75, z: deep / 2 + 0.06 }, 1.16);
    });
    if (whole) {
      const n = 13,
        y0 = spring + 0.5,
        rr = half + 0.36;
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * PI;
        walls.add(
          raw(P.box(((PI * (rr + 0.3)) / n) * 0.97, i === (n - 1) / 2 ? 1.05 : 0.76, deep + 0.16).rotateZ(a - PI / 2)),
          dk(stoneAt(2), 1.06 + ((i * 5) % 3) * 0.07),
          { x: Math.cos(a) * rr, y: y0 + Math.sin(a) * rr },
          { uv: st.uv },
        );
      }
      // the wall over the arch, course by course; an old one has lost a corner of it
      for (let j = 0; j < 7; j++) {
        const y = y0 + 0.24 + j * 0.5,
          dy = Math.max(0, y - y0),
          R2 = rr + 0.36,
          inn = dy < R2 ? Math.sqrt(R2 * R2 - dy * dy) : 0,
          out = half + pier;
        both((s) => {
          const cut = recent ? 0 : s > 0 ? Math.max(0, j - 3) * 1.05 : Math.max(0, j - 5) * 0.6,
            wd = out - inn - cut;
          if (wd > 0.2) block(wd, 0.5, deep - 0.1, { x: s * (inn + wd / 2), y }, 1 + (j % 2) * 0.05);
        });
      }
      if (recent) {
        block(9.2, 0.3, deep + 0.7, { y: h + 0.45 }, 1.2);
        block(8.4, 0.9, deep, { y: h + 1.0 }, 1.02);
        block(8.8, 0.24, deep + 0.4, { y: h + 1.55 }, 1.18);
        both((s) => sign(paint, beast, affinity.color, s * 3.1, 5.6, deep / 2 + 0.02, 1.2));
      } else sign(paint, beast, affinity.color, -3.1, 5.4, deep / 2 + 0.02, 1.2);
    } else heap(2.5, 2, 3), heap(-1.5, -2.4, 2);
    // the road's slabs, and a bench and a milestone beside it
    for (let i = 0; i < 9; i++)
      for (let q = -1; q < 2; q++)
        if (r() > (recent ? 0.02 : ancient ? 0.3 : 0.12))
          walls.add(
            P.box(1.16, 0.5, 1.34),
            dk(stoneAt(0.9), 0.96 + r() * 0.14),
            { x: q * 1.22 + (i % 2) * 0.12, y: -0.13 + r() * 0.05, z: -5.8 + i * 1.44, ry: (r() - 0.5) * 0.07 },
            { uv: st.tex === 'plaster' ? 6 : 3.4 },
          );
    const x0 = 4.6,
      z0 = -1.2;
    wall(x0 + 4, z0, x0 + 4, z0 - 5, { h: 3 });
    wall(x0 + 4.5, z0 - 5, x0 - 0.5, z0 - 5, { h: 3, windows: [{ at: 2.5, w: 1, y0: 1.2, y1: 2.1 }] });
    wall(x0, z0 - 4.5, x0, z0 - 1.6, { h: 3, fall: 0.2 });
    if (recent) {
      for (let i = 0; i < 6; i++) beam(5.6, 0.2, 0.22, { x: x0 + 2, y: 3.1 + (i - 2.5) * 0.05, z: z0 - 4.9 + i * 0.98 });
      roof.add(
        raw(P.box(6, 0.22, 6.2).rotateX(-0.05)),
        doom === 'fire' ? 0x3a3236 : rCol,
        { x: x0 + 2, y: 3.36, z: z0 - 2.5 },
        { uv: rUv },
      );
    }
    put('candles', x0 + 3, z0 - 4, {});
    block(2.2, 0.2, 0.7, { x: -4.6, y: 0.62, z: 2.6, ry: 1.3 }, 1.16);
    both((s) => block(0.3, 0.8, 0.6, { x: -4.6 + s * 0.2, y: 0.2, z: 2.6 + s * 0.75, ry: 1.3 }, 1));
    drum(walls, 0.36, 0.42, 1.9, 12, dk(stoneAt(0.9), 1.18), { x: 3.1, y: 0.7, z: 5.4, rz: ancient ? 0.3 : 0.04 }, st.uv);
    doors.push([0, 1.4]);
  }

  /* ---------- the people's own marks ---------- */
  const back = civ.habit === 'granary' ? -6.5 : -5;
  if (civ.style === 'sea' && civ.habit !== 'tomb' && civ.habit !== 'cistern') {
    // a colonnade before the door
    const z = doors[0][1] + 2.2,
      tops = [-4.2, -1.9, 1.9, 4.2].map((x) => pillar(x, z, 3.7, 0.4));
    if (tops.every(Boolean))
      block(9.8, 0.5, 1.0, { y: tops[0] + 0.25, z }, 1.12), block(10.2, 0.18, 1.35, { y: tops[0] + 0.58, z }, 1.22);
  }
  if (civ.style === 'highland') {
    // strings of flags from the roof to two poles
    const high = ancient ? 3.2 : civ.habit === 'tower' ? 9 : 6;
    both((s) => {
      const px = s * 8.4,
        pz = 5.5 * s + 1,
        n = 9;
      beam(0.14, high, 0.14, { x: px, y: high / 2 - 0.2, z: pz, rz: s * 0.04 }, 1.2);
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n,
          x = px * (1 - f),
          z = pz * (1 - f) + back * 0.3 * f,
          y = high - 0.3 - Math.sin(f * PI) * 1.1 + f * (ancient ? 0 : 0.6),
          ry = Math.atan2(-(back * 0.3 - pz), -px);
        cloth.add(P.box(px / -n / Math.cos(ry) || 0.9, 0.03, 0.03), 0xd8ccb0, { x, y: y + 0.32, z, ry, rz: 0 });
        if (r() < (ancient ? 0.5 : 0.85))
          cloth.add(P.box(0.62, 0.62 - (r() < 0.3 ? 0.25 : 0), 0.02), [0xc84a3a, 0xe8c04a, 0x3a72b0, 0xf4efe0, 0x4a924a][i % 5], {
            x,
            y,
            z,
            ry,
            rx: 0.12,
          });
      }
    });
    if (!ancient)
      for (const s of [-1, 1])
        walls.add(P.cone(0.8, 1.5, 4), 0xf6f2e6, { x: s * 6.4, y: 1.5, z: doors[0][1] + 1.4, ry: PI / 4 }, { uv: 4, flat: true }),
          block(1.2, 0.9, 1.2, { x: s * 6.4, y: 0.35, z: doors[0][1] + 1.4 }, 1.02);
  }
  if (civ.style === 'steppe')
    // horsehair standards by the door
    both((s) => {
      const x = s * 3.4,
        z = doors[0][1] + 1.6;
      if (ancient && s > 0) return;
      beam(0.12, 5, 0.12, { x, y: 2.4, z, rz: s * 0.05 }, 1.3);
      paint.add(P.ball(0.2, 10, 8), 0xd8a840, { x: x - s * 0.12, y: 4.95, z });
      for (let i = 0; i < 6; i++)
        cloth.add(raw(P.cone(0.09, 1.2, 5).rotateX(PI)), i % 2 ? 0x3a2c26 : 0xc8b898, {
          x: x - s * 0.12 + Math.cos(i) * 0.16,
          y: 4.2,
          z: z + Math.sin(i) * 0.16,
        });
    });
  if (civ.style === 'forest') {
    // carved posts at the door, their heads the beast's
    both((s) => {
      const x = s * 2.7,
        z = doors[0][1] + 1.3,
        h = ancient ? 1.6 : 3.6;
      wood.add(P.cyl(0.24, 0.3, h, 9), timber(1.2), { x, y: h / 2, z }, { uv: 1.3, along: true });
      for (let i = 0; i < Math.floor(h); i++)
        paint.add(P.cyl(0.29, 0.29, 0.14, 9), dk(affinity.color, 0.85), { x, y: 0.7 + i, z });
      if (!ancient) sign(paint, beast, affinity.color, x, h, z - 0.04, 0.8);
    });
  }
  if (civ.style === 'river' && !ancient && civ.habit !== 'road')
    // brick altars by the path, stepped
    both((s) => {
      const x = s * 3.6,
        z = doors[0][1] + 2;
      for (let i = 0; i < 3; i++) block(1.5 - i * 0.42, 0.4, 1.5 - i * 0.42, { x, y: 0.15 + i * 0.4, z }, 1 + i * 0.05);
    });

  /* ---------- how they ended ---------- */
  const ringed = civ.habit === 'granary' ? 10.5 : 9.5;
  if (doom === 'plague')
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.28 + 0.6,
        x = Math.cos(a) * ringed,
        z = Math.sin(a) * ringed,
        tilt = (r() - 0.5) * 0.16;
      wood.add(P.cyl(0.09, 0.12, 6.4, 7), 0xf2efe2, { x, y: 3, z, rz: tilt }, { uv: 1.5, along: true });
      wood.add(P.box(1.7, 0.12, 0.12), 0xf2efe2, { x: x - tilt * 5.6, y: 5.6, z, ry: a }, { uv: 1.5 });
      for (const q of [-0.6, 0, 0.6])
        cloth.add(P.box(0.4, 1.1 + r() * 0.7, 0.03), [0xe8e2c4, 0xd6cda0, 0xf0ecd8][Math.round(q + 1)], {
          x: x - tilt * 5 + Math.cos(a) * q,
          y: 4.9 - r() * 0.2,
          z: z - Math.sin(a) * q,
          ry: a,
          rx: 0.1,
        });
    }
  if (doom === 'war') {
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + 0.14,
        toDoor = Math.abs(((a - PI / 2 + PI) % (2 * PI)) - PI);
      if (toDoor < 0.3 || (ancient && r() < 0.5)) continue; // the way in stays open
      const x = Math.cos(a) * ringed,
        z = Math.sin(a) * ringed;
      const q = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)),
        m = new THREE.Matrix4().makeRotationAxis(q, -0.62 + (r() - 0.5) * 0.2),
        len = 2.5 + r() * 0.7;
      const stake = P.cyl(0.13, 0.16, len, 7)
          .translate(0, len / 2, 0)
          .applyMatrix4(m),
        tip = P.cone(0.13, 0.55, 7)
          .translate(0, len + 0.27, 0)
          .applyMatrix4(m);
      wood.add(raw(stake), dk(0x6e5238, 0.9 + r() * 0.25), { x, y: -0.3, z }, { uv: 1.3, along: true });
      wood.add(raw(tip), 0xd8b888, { x, y: -0.3, z }, { uv: 1.3 });
    }
    // broken shields and arrows left where they fell
    for (let i = 0; i < 3; i++) {
      const p = { x: -5 + i * 4.2, y: 0.18, z: doors[0][1] + 2.6 + r(), rx: 0.3 * (i - 1), rz: 0.2 };
      wood.add(P.cyl(0.62, 0.62, 0.05, 16), dk(st.wood, 1.1), p, { uv: 1.3 });
      paint.add(P.cyl(0.52, 0.54, 0.08, 16), i % 2 ? affinity.color : 0x9a4638, p);
      paint.add(P.ball(0.15, 10, 6), 0xa8a8b0, p, { gloss: 0.6 });
    }
    for (let i = 0; i < 7; i++)
      beam(0.05, 1, 0.05, { x: (r() - 0.5) * 9, y: 0.4, z: doors[0][1] + 1 + r() * 2.6, rx: r() - 0.3, rz: r() - 0.5 }, 1.6);
  }
  if (doom === 'famine')
    for (const [dx, dz] of doors) both((s) => (put('urns', dx + s * 1.9, dz + 0.9, {}), put('urns', dx + s * 2.7, dz + 1.7, {})));
  if (doom === 'quiet')
    for (const [dx, dz] of doors) {
      // a door on its hinges, wide open; a chair-height bench and a lamp put out
      if (civ.habit !== 'road' && civ.habit !== 'cistern') {
        for (let i = 0; i < 4; i++)
          wood.add(
            P.box(0.4, 2.5, 0.1),
            dk(affinity.color, 0.62 + (i % 2) * 0.08),
            { x: dx + 1.1 + (i * 0.41 + 0.2) * 0.45, y: 1.28, z: dz + 0.1 + (i * 0.41 + 0.2) * 0.9, ry: -1.1 },
            { uv: 1.3, along: true },
          );
        for (const y of [0.5, 2]) beam(1.6, 0.14, 0.14, { x: dx + 1.1 + 0.37, y, z: dz + 0.84, ry: -1.1 }, 0.7);
      }
      beam(1.7, 0.1, 0.5, { x: dx - 2.6, y: 0.5, z: dz + 0.9 }, 1.3);
      both((s) => beam(0.1, 0.5, 0.45, { x: dx - 2.6 + s * 0.65, y: 0.25, z: dz + 0.9 }, 1.1));
    }
  if (doom === 'fire' && !ancient)
    for (let i = 0; i < 5; i++)
      beam(
        0.24,
        0.24,
        2 + r() * 2.4,
        {
          x: (r() - 0.5) * 5,
          y: 0.5 + r() * 0.5,
          z: (r() - 0.5) * 6 + (civ.habit === 'cistern' ? 5 : 0),
          rx: r() * 0.5,
          ry: r() * 3,
        },
        1,
      );

  // their stone by the way in: the beast on a rounded slab
  {
    const x = doors[0][0] + (civ.habit === 'road' ? 5.2 : 4.6),
      z = doors[0][1] + (civ.habit === 'road' ? 2.6 : 0.7),
      face = -0.35;
    const slab = flatShape(
      [
        [-0.75, 0],
        [0.75, 0],
        [0.72, 1.9],
        [0.5, 2.35],
        [0, 2.55],
        [-0.5, 2.35],
        [-0.72, 1.9],
      ],
      0.36,
    );
    walls.add(slab.translate(0, 0, -0.36), dk(stoneAt(0.9), 1.2), { x, y: 0, z, ry: face, rz: ancient ? 0.08 : 0 }, { uv: 3 });
    block(2, 0.4, 0.9, { x: x - 0.06, y: 0.1, z: z - 0.16, ry: face }, 0.95);
    sign(paint, beast, affinity.color, x, 1.05, z, 1.12, face);
    for (let i = 0; i < 3; i++)
      paint.add(P.box(0.9 - i * 0.12, 0.06, 0.04), dk(stoneAt(0.9), 0.6), {
        x: x + Math.sin(face) * 0.01,
        y: 0.86 - i * 0.16,
        z: z + 0.01,
        ry: face,
      });
  }
  // fallen stone and what grows there
  if (!recent) {
    heap(-5.6, 2.5, 2);
    heap(4.2, back - 1.4, 2);
    if (!ancient) heap(0.5, back + 2.2, 1);
  }
  const green = recent ? 6 : ancient ? 16 : 12;
  for (let i = 0; i < green; i++) {
    const a = r() * 6.3,
      d = 5.2 + r() * 2.8;
    put(i % 4 === 3 && moss > 0.3 ? 'fernlike' : 'tuft', Math.cos(a) * d, Math.sin(a) * d * 1.1, {});
  }
  if (!recent && civ.habit !== 'tomb') for (let i = 0; i < 6; i++) put('tuft', (r() - 0.5) * 6, (r() - 0.5) * 6, { y: 0.1 });

  /* ---------- the meshes ---------- */
  const add = (k, mat, line) => {
    if (k.empty) return;
    const m = new THREE.Mesh(k.build(), mat);
    m.renderOrder = -1;
    g.add(m);
    if (line) addOutline(m, 2, 70);
  };
  add(walls, kitMat({ map: surface(st.tex, seed >>> 3) }), true); // each ruin's stone a variant of its people's
  add(wood, kitMat({ map: surface('wood') }), true);
  add(roof, kitMat({ map: surface(rTex) }), true);
  add(paint, kitMat(), true);
  add(cloth, kitMat({ side: THREE.DoubleSide }));
  add(dark, new THREE.MeshBasicMaterial({ vertexColors: true }));
  if (things.length) {
    const m = new THREE.Mesh(merge(things), stuffMat());
    m.renderOrder = -1;
    g.add(m);
    addOutline(m, 2, 30);
  }
  return g;
}
export { ruinGroup, sign };
