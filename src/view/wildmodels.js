/* The game of the land (commission 12), facing +z: what each kind of content/kinds/ with `game` looks like. All are built on
   the same joints as the other creatures (actors.js): 0 body, 1 and 2 the gait, 5 the head and neck (which can also bend
   down to graze), 6 a tail, 8 what shines, 9 and 10 wings. c is the land's colour for its creatures; v, 0 to 3, the cut:
   - grazers: an oryx with long straight horns, a woolly ram, a deer with antlers, a shaggy ox;
   - birds: a crow, a bald vulture, a crane on long legs, a magpie;
   - scroungers: a fox, a jackal, a marten, a fennec that is mostly ears;
   - tuskers, high in the shoulder and low in the head, with a crest of bristles;
   - the lantern stag, pale, with a light between its antlers; and the walking hill, a tortoise with a garden on it. */
import * as THREE from 'three';
import { hull, loft, sculpt, sstep, tube } from './shape.js';
import { Q } from './quality.js';

const dk = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex(),
  mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(),
  put = Object.assign,
  rich = () => !Q.lite,
  ball = (a, b, c, s, r) => sculpt(s || 10, r || 8, (x, y, z) => [x * a, y * b, z * c]),
  DARK = 0x1c1614,
  HORN = 0x4a4038,
  BONE = 0xe6dcc0;
const spike = (pts, r, seg) =>
  tube(
    pts.map((p, i) => [...p, r * (1 - (i / (pts.length - 1)) * 0.92)]),
    { seg: seg || 6, smooth: 2 },
  );

/* Four legs. L: { x: half the stance, zf, zb: where they stand, hip, knee: heights, r: thickness, shin, foot: colours,
   paw: a paw and not a hoof } */
function legs(k, c, L) {
  for (const s of [-1, 1])
    for (const back of [0, 1]) {
      const z = back ? L.zb : L.zf,
        x = s * L.x,
        r = L.r * (back ? 1.1 : 1),
        o = {
          bone: (s < 0 ? 1 : 2) === (back ? 2 : 1) ? 1 : 2,
          pivot: [x, L.hip, z],
          bend: { pivot: [x, L.knee, z - back * L.r * 0.9], w: (a, y) => 1 - sstep(L.knee - 0.05, L.knee + 0.05, y) },
          edge: 0,
        },
        shin = L.shin || c,
        hock = back ? -L.r * 1.3 : 0;
      k.add(
        loft(
          [
            { y: L.hip + r * 1.3, rx: r * 0.6, rz: r, z, c },
            { y: L.hip, rx: r * 1.25, rz: r * (back ? 2.1 : 1.7), z, c },
            { y: L.knee + (L.hip - L.knee) * 0.45, rx: r * 0.95, rz: r * (back ? 1.5 : 1.15), z: z + (back ? r * 0.3 : 0), c },
            { y: L.knee, rx: r * 0.6, rz: r * 0.72, z: z + hock, c: shin },
            { y: L.knee * 0.42, rx: r * 0.46, rz: r * 0.5, z: z + hock * 0.6, c: shin },
            { y: 0.075, rx: r * (L.paw ? 0.66 : 0.56), rz: r * (L.paw ? 0.8 : 0.62), z: z + 0.01, c: L.foot || HORN },
            {
              y: 0,
              rx: r * (L.paw ? 0.72 : 0.68),
              rz: r * (L.paw ? 1.25 : 0.86),
              z: z + (L.paw ? 0.035 : 0.015),
              c: L.foot || HORN,
            },
          ].map((q) => put({ x }, q)),
          { seg: 9, bottom: true },
        ),
        0xffffff,
        {},
        put({ own: true }, o),
      );
    }
}
// An eye with a dark rim; what shines carries the mood.
function eyes(k, eye, x, y, z, r, H) {
  for (const s of [-1, 1]) {
    k.add(ball(r * 1.35, r * 1.2, r), DARK, { x: s * x, y, z }, put({}, H, { ink: 0 }));
    k.add(ball(r * 0.95, r * 0.85, r * 0.8), eye, { x: s * (x + r * 0.45), y, z: z + r * 0.25 }, put({}, H, { bone: 8, ink: 0 }));
    k.add(ball(r * 0.4, r * 0.6, r * 0.4, 6, 5), DARK, { x: s * (x + r * 1.15), y, z: z + r * 0.5 }, put({}, H, { ink: 0 }));
  }
}
const ears = (k, c, H, pts, r, flat) => {
  for (const s of [-1, 1])
    k.add(
      tube(
        pts.map(([x, y, z], i) => [s * x, y, z, r * [0.55, 1, 0.8, 0.08][Math.min(3, i + (pts.length < 4 && i ? 1 : 0))]]),
        { seg: 7, smooth: 2, flat: flat || 0.4 },
      ),
      c,
      {},
      Object.assign({}, H, { bend: { pivot: [s * pts[0][0], pts[0][1], pts[0][2]], w: () => -1 } }), // (they move: actors.js, aMien)
    );
};

/* ---------- grazers ---------- */
// The common body: B: { len, high, wide, deep, hump, shaggy }; the head hangs on a neck from the shoulder (bone 5).
function hoofed(k, c, eye, B) {
  const y = B.high,
    zf = B.len * 0.36,
    zb = -B.len * 0.4,
    back = B.back || dk(c, 0.72),
    pale = B.pale || mix(c, 0xf0e6d0, 0.6),
    H = { bone: 5, pivot: [0, y + B.deep * 0.25, zf + 0.04], edge: 0 };
  k.add(
    hull(
      [
        { z: zf + 0.24, y: y + 0.02, w: B.wide * 0.4, t: B.deep * 0.4, b: B.deep * 0.5 },
        { z: zf + 0.12, y, w: B.wide * 0.85, t: B.deep * (0.9 + B.hump * 0.6), b: B.deep * 1.0 },
        { z: zf - 0.1, y, w: B.wide, t: B.deep * (1 + B.hump), b: B.deep * 1.08 },
        { z: 0, y: y - 0.01, w: B.wide * 1.02, t: B.deep * 0.92, b: B.deep * 1.08 },
        { z: zb + 0.2, y: y + 0.01, w: B.wide * 0.98, t: B.deep * 0.92, b: B.deep * 0.92 },
        { z: zb, y: y + 0.01, w: B.wide * 0.95, t: B.deep * 0.94, b: B.deep * 0.8 },
        { z: zb - 0.17, y: y + 0.0, w: B.wide * 0.62, t: B.deep * 0.72, b: B.deep * 0.6 },
        { z: zb - 0.24, y: y + 0.02, w: 0.05, t: 0.08, b: 0.08 },
      ],
      {
        seg: 18,
        split: [0.7, 2.1],
        color: (a, t) =>
          B.spots && a > 0.5 && a < 1.5 && Math.sin(t * 46 + Math.floor(a * 6) * 2) > 0.72
            ? pale
            : B.rump && t > 0.88
              ? pale
              : B.line && a > 1.95 && a < 2.25
                ? DARK
                : a < 0.7
                  ? back
                  : a > 2.1
                    ? pale
                    : c,
        fold: B.shaggy
          ? (a, t) => 1 + B.shaggy * (0.5 + 0.5 * Math.sin(a * 11 + t * 9)) * (0.6 + 0.4 * Math.sin(t * 34 + a * 5))
          : null,
      },
    ),
    0xffffff,
    {},
    { bone: 0, edge: 0, own: true },
  );
  legs(k, c, {
    x: B.wide * 0.62,
    zf,
    zb,
    hip: y - B.deep * 0.35,
    knee: y * 0.42,
    r: B.leg,
    shin: B.shin || c,
  });
  // the neck and head, one piece from the shoulder, so that it can go down to the grass
  const [hx, hy, hz] = [0, y + B.neck[0], zf + B.neck[1]];
  k.add(
    tube(
      [
        [hx, y + B.deep * 0.15, zf - 0.02, B.nape * 1.45],
        [hx, y + B.neck[0] * 0.45, zf + B.neck[1] * 0.42, B.nape * 1.15],
        [hx, hy, hz, B.nape * 0.85],
      ],
      { seg: 12, smooth: 3 },
    ),
    B.mane || c,
    {},
    H,
  );
  const m = B.muzzle || 1;
  k.add(
    hull(
      [
        { z: hz + 0.33 * m, y: hy - 0.115, w: 0.03, t: 0.03, b: 0.03 },
        { z: hz + 0.3 * m, y: hy - 0.105, w: 0.052, t: 0.045, b: 0.045 },
        { z: hz + 0.18 * m, y: hy - 0.06, w: 0.056, t: 0.055, b: 0.05 },
        { z: hz + 0.05, y: hy - 0.005, w: 0.083, t: 0.075, b: 0.085 },
        { z: hz - 0.05, y: hy + 0.03, w: 0.082, t: 0.07, b: 0.09 },
        { z: hz - 0.12, y: hy + 0.02, w: 0.04, t: 0.04, b: 0.05 },
      ],
      {
        seg: 14,
        split: [0.55, 1.5],
        color: (a, t) =>
          t < 0.22 ? DARK : B.mask ? (a < 0.55 || (t > 0.5 && t < 0.7) ? B.mask : pale) : a < 0.55 ? back : a > 1.5 ? pale : c,
      },
    ),
    0xffffff,
    {},
    put({ own: true }, H),
  );
  eyes(k, eye, 0.074, hy + 0.028, hz + 0.055, 0.019, H);
  ears(
    k,
    back,
    H,
    [
      [0.06, hy + 0.06, hz - 0.05],
      [0.14, hy + 0.075, hz - 0.07],
      [0.2, hy + (B.droop ? 0.0 : 0.09), hz - 0.08],
    ],
    0.036,
  );
  B.horns(k, H, hy, hz);
  // a tail
  k.add(
    tube(
      [
        [0, y + 0.1, zb - 0.2, 0.025],
        [0, y - 0.05, zb - 0.27, 0.022],
        [0, y - (B.tail || 0.16), zb - 0.27, B.tail > 0.3 ? 0.04 : 0.028],
        [0, y - (B.tail || 0.16) - 0.09, zb - 0.26, 0.006],
      ],
      { seg: 6, smooth: 2 },
    ),
    B.tail > 0.3 ? DARK : pale,
    {},
    { bone: 6, pivot: [0, y + 0.1, zb - 0.2], edge: 0 },
  );
  return { H, hy, hz, y, zf, zb };
}
const straightHorns = (k, H, hy, hz) => {
  for (const s of [-1, 1])
    k.add(
      spike(
        [
          [s * 0.035, hy + 0.07, hz + 0.0],
          [s * 0.07, hy + 0.35, hz - 0.12],
          [s * 0.11, hy + 0.72, hz - 0.3],
        ],
        0.022,
      ),
      HORN,
      {},
      H,
    );
};
const curledHorns = (k, H, hy, hz) => {
  for (const s of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 7; i++) {
      const a = 1.9 - i * 0.72,
        r = 0.13 - i * 0.006;
      pts.push([s * (0.07 + i * 0.017), hy + 0.0 + Math.sin(a) * r, hz - 0.075 + -Math.cos(a) * -r]);
    }
    k.add(spike(pts, 0.045, 8), mix(HORN, BONE, 0.55), {}, H);
  }
};
function antlers(k, H, hy, hz, col, big) {
  for (const s of [-1, 1]) {
    const b = big || 1,
      beam = [
        [s * 0.035, hy + 0.07, hz - 0.02],
        [s * 0.14 * b, hy + 0.2 * b, hz - 0.12 * b],
        [s * 0.27 * b, hy + 0.4 * b, hz - 0.1 * b],
        [s * 0.25 * b, hy + 0.62 * b, hz + 0.04 * b],
      ];
    k.add(spike(beam, 0.02 * b), col, {}, H);
    for (const [i, dx, dy, dz] of [
      [1, 0.0, 0.17, 0.16],
      [2, -0.08, 0.2, 0.08],
      [2, 0.14, 0.13, -0.05],
    ]) {
      const p = beam[i];
      k.add(
        spike(
          [
            p,
            [p[0] + s * dx * 0.5 * b, p[1] + dy * 0.45 * b, p[2] + dz * 0.7 * b],
            [p[0] + s * dx * b, p[1] + dy * b, p[2] + dz * b],
          ],
          0.014 * b,
          5,
        ),
        col,
        {},
        H,
      );
    }
  }
}
const wideHorns = (k, H, hy, hz) => {
  for (const s of [-1, 1])
    k.add(
      spike(
        [
          [s * 0.05, hy + 0.06, hz - 0.04],
          [s * 0.24, hy + 0.08, hz - 0.02],
          [s * 0.36, hy + 0.17, hz + 0.05],
          [s * 0.36, hy + 0.33, hz + 0.07],
        ],
        0.036,
        8,
      ),
      BONE,
      {},
      H,
    );
};
function grazer(k, c, eye, v) {
  if (v === 0)
    hoofed(k, mix(c, 0xd8c8a8, 0.45), eye, {
      len: 1.15,
      high: 0.98,
      wide: 0.2,
      deep: 0.23,
      hump: 0.12,
      leg: 0.062,
      neck: [0.5, 0.3],
      nape: 0.095,
      mask: DARK,
      line: true,
      pale: 0xf2ead8,
      shin: 0xe8dcc4,
      tail: 0.42,
      horns: straightHorns,
    });
  else if (v === 1) {
    const wool = mix(c, 0xe6dcc8, 0.6),
      q = hoofed(k, wool, eye, {
        len: 0.95,
        high: 0.74,
        wide: 0.25,
        deep: 0.25,
        hump: 0.02,
        leg: 0.052,
        neck: [0.27, 0.27],
        nape: 0.12,
        shaggy: 0.14,
        back: mix(wool, 0xffffff, 0.12),
        pale: dk(wool, 0.86),
        mask: dk(c, 0.3),
        shin: dk(c, 0.3),
        horns: curledHorns,
        droop: true,
        tail: 0.12,
      });
    // the fleece, in tufts
    if (rich())
      for (let i = 0; i < 26; i++) {
        const a = Math.sin(i * 12.9) * 1.9,
          z = q.zb - 0.1 + ((i * 0.618) % 1) * (q.zf - q.zb + 0.25);
        k.add(
          ball(0.075, 0.065, 0.085, 7, 5),
          i % 3 ? wool : mix(wool, 0xffffff, 0.2),
          { x: Math.sin(a) * 0.23, y: q.y + 0.03 + Math.cos(a) * 0.23, z },
          { bone: 0, edge: 0 },
        );
      }
  } else if (v === 2)
    hoofed(k, mix(c, 0xa8744a, 0.35), eye, {
      len: 1.05,
      high: 0.95,
      wide: 0.17,
      deep: 0.2,
      hump: 0.02,
      leg: 0.052,
      neck: [0.46, 0.27],
      nape: 0.082,
      spots: true,
      rump: true,
      tail: 0.1,
      horns: (kk, H, hy, hz) => antlers(kk, H, hy, hz, mix(HORN, BONE, 0.45)),
    });
  else {
    const coat = mix(c, 0x6a4630, 0.4),
      q = hoofed(k, coat, eye, {
        len: 1.35,
        high: 1.0,
        wide: 0.32,
        deep: 0.36,
        hump: 0.3,
        leg: 0.085,
        neck: [0.1, 0.42],
        nape: 0.17,
        shaggy: 0.07,
        muzzle: 1.15,
        tail: 0.5,
        horns: wideHorns,
        droop: true,
        mane: dk(coat, 0.72),
        pale: dk(coat, 0.8),
      });
    // a skirt of long hair
    if (rich())
      for (let i = 0; i < 22; i++) {
        const s = i % 2 ? 1 : -1,
          z = q.zb - 0.05 + (Math.floor(i / 2) / 10) * (q.zf - q.zb + 0.2);
        k.add(
          tube(
            [
              [s * 0.31, q.y - 0.08, z, 0.06],
              [s * 0.33, q.y - 0.3, z - 0.02, 0.05],
              [s * 0.3, q.y - 0.5 - (i % 3) * 0.04, z - 0.04, 0.006],
            ],
            { seg: 5, smooth: 2, flat: 0.5 },
          ),
          i % 3 ? coat : dk(coat, 0.8),
          {},
          { bone: 0, edge: 0 },
        );
      }
  }
}

/* ---------- small and middling: scroungers and tuskers ---------- */
function fox(k, c, eye, v) {
  const coat = [0xc8622a, mix(c, 0xb89058, 0.6), 0x5a3a28, 0xe2c08a][v],
    pale = [0xf4e8d4, 0xe8d8b8, 0xe6b85a, 0xfaf0dc][v],
    sock = [0x2a1c18, 0x6a4a30, 0x2e1e16, 0xe2c08a][v],
    long = v === 2 ? 1.25 : 1,
    y = v === 2 ? 0.27 : 0.4,
    e = [1, 1.25, 0.6, 2.2][v],
    hy = y + 0.17,
    hz = 0.33 * long,
    H = { bone: 5, pivot: [0, y + 0.05, 0.2 * long], edge: 0 },
    body = { bone: 0, edge: 0 };
  k.add(
    hull(
      [
        { z: 0.27 * long, y: y + 0.01, w: 0.05, t: 0.06, b: 0.07 },
        { z: 0.2 * long, y, w: 0.085, t: 0.085, b: 0.11 },
        { z: 0.02, y: y + 0.005, w: 0.09, t: 0.08, b: 0.1 },
        { z: -0.17 * long, y: y + 0.01, w: 0.08, t: 0.08, b: 0.07 },
        { z: -0.3 * long, y, w: 0.07, t: 0.075, b: 0.075 },
        { z: -0.36 * long, y, w: 0.02, t: 0.03, b: 0.03 },
      ],
      { seg: 14, split: [2.0], color: (a) => (a > 2.0 ? pale : coat) },
    ),
    0xffffff,
    {},
    put({ own: true }, body),
  );
  legs(k, coat, {
    x: 0.055,
    zf: 0.17 * long,
    zb: -0.25 * long,
    hip: y - 0.03,
    knee: y * 0.45,
    r: 0.036,
    shin: sock,
    foot: sock,
    paw: true,
  });
  k.add(
    tube(
      [
        [0, y + 0.03, 0.2 * long, 0.08],
        [0, hy, hz, 0.06],
      ],
      { seg: 10, smooth: 2 },
    ),
    coat,
    {},
    H,
  );
  k.add(
    hull(
      [
        { z: hz + 0.225, y: hy - 0.022, w: 0.012, t: 0.012, b: 0.01 },
        { z: hz + 0.2, y: hy - 0.02, w: 0.02, t: 0.018, b: 0.016 },
        { z: hz + 0.12, y: hy - 0.012, w: 0.03, t: 0.026, b: 0.026 },
        { z: hz + 0.06, y: hy + 0.005, w: 0.07, t: 0.05, b: 0.05 },
        { z: hz - 0.02, y: hy + 0.02, w: 0.075, t: 0.055, b: 0.06 },
        { z: hz - 0.08, y: hy + 0.01, w: 0.03, t: 0.03, b: 0.04 },
      ],
      { seg: 14, split: [1.35], color: (a, t) => (t < 0.08 ? DARK : a > 1.35 ? pale : coat) },
    ),
    0xffffff,
    {},
    put({ own: true }, H),
  );
  k.add(ball(0.016, 0.013, 0.013, 7, 5), DARK, { y: hy - 0.014, z: hz + 0.225 }, put({ gloss: 0.9 }, H));
  eyes(k, eye, 0.046, hy + 0.028, hz + 0.07, 0.0125, H);
  for (const s of [-1, 1]) {
    const ring = (kk, q) => [
      { y: hy + 0.05 + 0.115 * e, rx: 0.003, rz: 0.003, x: s * (0.05 + 0.02 * e), z: hz + q },
      { y: hy + 0.05 + 0.06 * e, rx: 0.02 * Math.sqrt(e) * kk, rz: 0.008, x: s * (0.046 + 0.012 * e), z: hz + q },
      { y: hy + 0.045, rx: 0.028 * Math.sqrt(e) * kk, rz: 0.012, x: s * 0.045, z: hz + q },
    ];
    const E = put({ bend: { pivot: [s * 0.045, hy + 0.05, hz], w: () => -1 } }, H); // (they move: actors.js, aMien)
    k.add(loft(ring(1, 0), { seg: 9 }), v === 0 ? sock : coat, {}, E);
    k.add(loft(ring(0.68, 0.009), { seg: 7 }), pale, {}, put({ ink: 0 }, E));
  }
  // the brush
  k.add(
    tube(
      [
        [0, y + 0.03, -0.33 * long, 0.025],
        [0, y + 0.02, -0.45 * long, v === 1 ? 0.035 : 0.06],
        [0, y - 0.04, -0.62 * long, v === 1 ? 0.045 : 0.085],
        [0, y - 0.05, -0.76 * long, v === 1 ? 0.035 : 0.06],
        [0, y - 0.01, -0.87 * long, 0.006],
      ],
      { seg: 10, smooth: 3, color: (t) => (t > 0.76 ? (v === 1 ? DARK : pale) : coat) },
    ),
    0xffffff,
    {},
    { bone: 6, pivot: [0, y + 0.03, -0.33 * long], edge: 0, own: true },
  );
}
function boar(k, c, eye, v) {
  const coat = [mix(c, 0x4a3426, 0.6), mix(c, 0x6a5a4a, 0.55), mix(c, 0xb08070, 0.55), 0x3a3230][v],
    back = dk(coat, 0.6),
    pale = mix(coat, 0xc8b8a0, 0.35),
    H = { bone: 5, pivot: [0, 0.64, 0.38], edge: 0 },
    o = { bone: 0, edge: 0 };
  k.add(
    hull(
      [
        { z: 0.52, y: 0.62, w: 0.13, t: 0.18, b: 0.17 },
        { z: 0.4, y: 0.62, w: 0.21, t: 0.29, b: 0.26 },
        { z: 0.2, y: 0.61, w: 0.245, t: 0.32, b: 0.28 },
        { z: -0.08, y: 0.59, w: 0.24, t: 0.25, b: 0.26 },
        { z: -0.36, y: 0.58, w: 0.215, t: 0.2, b: 0.2 },
        { z: -0.54, y: 0.57, w: 0.13, t: 0.14, b: 0.14 },
        { z: -0.6, y: 0.57, w: 0.04, t: 0.05, b: 0.06 },
      ],
      {
        seg: 18,
        split: [0.6, 2.2],
        color: (a) => (a < 0.6 ? back : a > 2.2 ? pale : coat),
        fold: (a, t) => 1 + 0.035 * Math.sin(a * 13 + t * 22),
      },
    ),
    0xffffff,
    {},
    put({ own: true }, o),
  );
  legs(k, coat, { x: 0.13, zf: 0.3, zb: -0.4, hip: 0.45, knee: 0.22, r: 0.062, shin: back });
  // the head: a wedge, hung low
  k.add(
    hull(
      [
        { z: 0.985, y: 0.47, w: 0.055, t: 0.055, b: 0.05 },
        { z: 0.97, y: 0.47, w: 0.066, t: 0.064, b: 0.055 },
        { z: 0.84, y: 0.5, w: 0.066, t: 0.07, b: 0.065 },
        { z: 0.7, y: 0.56, w: 0.11, t: 0.12, b: 0.12 },
        { z: 0.56, y: 0.62, w: 0.16, t: 0.17, b: 0.18 },
        { z: 0.42, y: 0.64, w: 0.15, t: 0.16, b: 0.17 },
      ],
      { seg: 16, split: [0.7], color: (a, t) => (t < 0.14 ? mix(coat, 0xb06a60, 0.5) : a < 0.7 ? back : coat) },
    ),
    0xffffff,
    {},
    put({ own: true }, H),
  );
  for (const s of [-1, 1]) {
    k.add(ball(0.013, 0.017, 0.008, 6, 5), DARK, { x: s * 0.024, y: 0.475, z: 0.987 }, put({ ink: 0 }, H));
    k.add(
      spike(
        [
          [s * 0.05, 0.455, 0.88],
          [s * 0.1, 0.47, 0.91],
          [s * 0.115, 0.55, 0.9],
          [s * 0.095, 0.61, 0.86],
        ],
        0.02,
        7,
      ),
      BONE,
      {},
      H,
    );
  }
  eyes(k, eye, 0.1, 0.645, 0.7, 0.017, H);
  ears(
    k,
    back,
    H,
    [
      [0.09, 0.74, 0.58],
      [0.14, 0.82, 0.57],
      [0.17, 0.9, 0.6],
    ],
    0.05,
  );
  if (rich())
    for (let i = 0; i < 15; i++) {
      const t = i / 14,
        z = 0.56 - t * 0.95,
        y = 0.86 - Math.abs(t - 0.25) * 0.17;
      k.add(
        tube(
          [
            [0, y - 0.05, z, 0.04],
            [0, y + 0.07, z - 0.05, 0.028],
            [0, y + 0.13 - t * 0.05, z - 0.12, 0.004],
          ],
          { seg: 5, smooth: 2, flat: 0.45 },
        ),
        back,
        {},
        i < 3 ? H : o,
      );
    }
  k.add(
    tube(
      [
        [0, 0.64, -0.58, 0.018],
        [0, 0.56, -0.66, 0.014],
        [0.03, 0.48, -0.66, 0.012],
        [0, 0.42, -0.65, 0.022],
        [0, 0.36, -0.65, 0.004],
      ],
      { seg: 5, smooth: 2 },
    ),
    back,
    {},
    { bone: 6, pivot: [0, 0.64, -0.58], edge: 0 },
  );
}

/* ---------- birds ---------- */
// over: another coat for it (catwild.js)
function bird(k, c, eye, v, over) {
  const B = put(
      {},
      [
        {
          leg: 0.1,
          size: 0.2,
          body: 0x26262e,
          belly: 0x32323c,
          head: 0x1e1e26,
          beak: 0x18181c,
          bill: 0.085,
          neck: 0.08,
          tail: 0.17,
        },
        {
          leg: 0.16,
          size: 0.32,
          body: 0x4a3a30,
          belly: 0x6a584a,
          head: 0xd89a88,
          beak: 0x4a4440,
          bill: 0.1,
          neck: 0.2,
          tail: 0.17,
          ruff: 0xe8dcc8,
        },
        {
          leg: 0.42,
          size: 0.26,
          body: 0xd8dce0,
          belly: 0xeef0f0,
          head: 0xf4f4f2,
          beak: 0xc89a3a,
          bill: 0.17,
          neck: 0.42,
          tail: 0.14,
          cap: 0xc03a30,
        },
        {
          leg: 0.1,
          size: 0.18,
          body: 0x20242e,
          belly: 0xf4f2ec,
          head: 0x1c2028,
          beak: 0x18181c,
          bill: 0.07,
          neck: 0.07,
          tail: 0.34,
        },
      ][v],
      over,
    ),
    z = B.size,
    y = B.leg + z * 0.55,
    H = { bone: 5, pivot: [0, y + z * 0.15, z * 0.5], edge: 0 },
    hy = y + z * 0.3 + B.neck,
    hz = z * 0.62 + B.neck * 0.25;
  k.add(
    hull(
      [
        { z: z * 0.78, y: y + z * 0.08, w: z * 0.16, t: z * 0.18, b: z * 0.18 },
        { z: z * 0.5, y: y + z * 0.04, w: z * 0.38, t: z * 0.38, b: z * 0.42 },
        { z: 0, y, w: z * 0.44, t: z * 0.38, b: z * 0.46 },
        { z: -z * 0.6, y: y - z * 0.02, w: z * 0.28, t: z * 0.24, b: z * 0.24 },
        { z: -z * 0.95, y: y - z * 0.04, w: z * 0.1, t: z * 0.08, b: z * 0.08 },
      ],
      { seg: 12, split: [1.75], color: (a) => (a > 1.75 ? B.belly : B.body) },
    ),
    0xffffff,
    {},
    { bone: 0, edge: 0, own: true },
  );
  k.add(
    tube(
      [
        [0, y + z * 0.12, z * 0.45, z * (v === 1 || v === 2 ? 0.17 : 0.3)],
        [0, (y + hy) / 2 + 0.02, (z * 0.6 + hz) / 2 + (v === 1 ? 0.05 : 0), z * (v === 1 || v === 2 ? 0.12 : 0.27)],
        [0, hy, hz, z * 0.2],
      ],
      { seg: 9, smooth: 2 },
    ),
    v === 1 || v === 2 ? B.head : B.body,
    {},
    H,
  );
  const hr = v === 2 ? 0.055 : z * 0.24;
  k.add(ball(hr, hr, hr * 1.15), B.head, { y: hy + hr * 0.2, z: hz + hr * 0.3 }, H);
  if (B.cap) k.add(ball(hr * 0.75, hr * 0.5, hr * 0.8, 8, 6), B.cap, { y: hy + hr * 0.85, z: hz + hr * 0.2 }, put({ ink: 0 }, H));
  if (B.ruff)
    k.add(
      sculpt(12, 7, (x, yy, zz) => [x * z * 0.36 * (1 + 0.1 * Math.sin(Math.atan2(x, zz) * 9)), yy * z * 0.15, zz * z * 0.32]),
      B.ruff,
      { y: y + z * 0.34, z: z * 0.55 },
      { bone: 0, edge: 0 },
    );
  k.add(
    spike(
      [
        [0, hy + hr * 0.15, hz + hr * 1.1],
        [0, hy + hr * 0.12, hz + hr * 1.1 + B.bill * 0.6],
        [0, hy - hr * (v === 1 ? 0.45 : 0.1), hz + hr * 1.1 + B.bill],
      ],
      hr * 0.5,
      7,
    ),
    B.beak,
    {},
    H,
  );
  eyes(k, eye, hr * 0.78, hy + hr * 0.4, hz + hr * 0.75, hr * 0.2, H);
  // the tail, flat
  k.add(
    tube(
      [
        [0, y - z * 0.02, -z * 0.8, z * 0.13],
        [0, y - z * 0.1, -z * 0.8 - B.tail * 0.6, z * 0.24],
        [0, y - z * 0.16, -z * 0.8 - B.tail, z * 0.2],
      ],
      { seg: 6, smooth: 1, flat: 0.16 },
    ),
    dk(B.body, 0.85),
    {},
    { bone: 0, edge: 0 },
  );
  // the wings, spread as built; folded by the joint (actors.js)
  for (const s of [-1, 1]) {
    const P = [s * z * 0.3, y + z * 0.22, z * 0.36],
      W = { bone: s < 0 ? 9 : 10, pivot: P, edge: 0 },
      span = z * (v === 1 ? 3.4 : 2.9);
    k.add(
      sculpt(10, 5, (x, yy, zz) => {
        const t = (x + 1) / 2; // from the shoulder to the tip
        return [
          s * t * span,
          yy * 0.018 + Math.sin(t * 2.6) * z * 0.12,
          zz * z * (0.52 - 0.3 * t * t) - t * t * z * 0.55 - z * 0.12,
        ];
      }),
      B.body,
      { x: P[0], y: P[1], z: P[2] },
      W,
    );
    if (v === 2 || v === 3)
      k.add(
        sculpt(8, 4, (x, yy, zz) => {
          const t = 0.55 + ((x + 1) / 2) * 0.45;
          return [s * t * span * 1.01, yy * 0.022 + Math.sin(t * 2.6) * z * 0.12, zz * z * 0.2 - t * t * z * 0.6 - z * 0.12];
        }),
        v === 2 ? 0x26262c : 0xf4f2ec,
        { x: P[0], y: P[1], z: P[2] },
        put({ ink: 0 }, W),
      );
  }
  for (const s of [-1, 1]) {
    const x = s * z * 0.2,
      o = { bone: s < 0 ? 1 : 2, pivot: [x, y - z * 0.2, 0], edge: 0 };
    k.add(
      tube(
        [
          [x, y - z * 0.25, 0, 0.012],
          [x, 0.012, 0.01, 0.008],
        ],
        { seg: 5 },
      ),
      v === 2 ? DARK : 0x5a4a3a,
      {},
      o,
    );
    for (const a of [-0.5, 0, 0.5, Math.PI])
      k.add(
        tube(
          [
            [x, 0.012, 0.01, 0.008],
            [x + Math.sin(a) * 0.05, 0.006, 0.01 + Math.cos(a) * 0.05, 0.004],
          ],
          { seg: 4 },
        ),
        v === 2 ? DARK : 0x5a4a3a,
        {},
        put({ ink: 0 }, o),
      );
  }
}

/* ---------- the impossible ones ---------- */
function lantern(k, c, eye) {
  const coat = mix(c, 0xd8e0ea, 0.72),
    q = hoofed(k, coat, eye, {
      len: 1.2,
      high: 1.18,
      wide: 0.19,
      deep: 0.23,
      hump: 0.1,
      leg: 0.056,
      neck: [0.62, 0.3],
      nape: 0.1,
      back: dk(coat, 0.86),
      pale: 0xffffff,
      shin: dk(coat, 0.7),
      tail: 0.2,
      horns: (kk, H, hy, hz) => antlers(kk, H, hy, hz, 0xf0e4c4, 1.35),
    });
  // the lamp, hung on nothing between the antlers
  const L = put({}, q.H, { bone: 8, ink: 0 });
  k.add(ball(0.1, 0.12, 0.1, 12, 10), 0xffd977, { y: q.hy + 0.58, z: q.hz - 0.04 }, L);
  k.add(ball(0.055, 0.075, 0.055, 9, 7), 0xffffff, { y: q.hy + 0.57, z: q.hz + 0.06 }, L);
  for (const [r, y] of [
    [0.075, 0.71],
    [0.075, 0.45],
  ])
    k.add(ball(r, 0.02, r, 10, 5), 0x8a6a3a, { y: q.hy + y, z: q.hz - 0.04 }, q.H);
  // moss that hangs from its neck
  if (rich())
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      k.add(
        spike(
          [
            [Math.sin(i * 2.3) * 0.05, q.y + 0.08 + t * 0.42, q.zf + 0.13 + t * 0.2],
            [Math.sin(i * 2.3) * 0.06, q.y - 0.06 + t * 0.42, q.zf + 0.17 + t * 0.2],
            [Math.sin(i * 2.3) * 0.05, q.y - 0.2 + t * 0.4, q.zf + 0.16 + t * 0.19],
          ],
          0.028,
          5,
        ),
        i % 2 ? 0x9ab88a : 0x7a9a78,
        {},
        q.H,
      );
    }
}
function hill(k, c, eye) {
  const skin = mix(c, 0x6a6a52, 0.6),
    grass = 0x6f9448,
    o = { bone: 0, edge: 0 },
    H = { bone: 5, pivot: [0, 1.0, 1.9], edge: 0 };
  // the shell: a hill, ridged like one, with its plates showing at the rim
  k.add(
    sculpt(30, 18, (x, y, z) => {
      const a = Math.atan2(x, z),
        r = 1 + 0.05 * Math.sin(a * 7) + 0.03 * Math.sin(a * 13 + 2);
      return [
        x * 2.05 * r,
        y > 0 ? 0.95 + Math.pow(y, 0.85) * (1.75 + 0.14 * Math.sin(x * 5) * Math.cos(z * 4)) : 0.95 + y * 0.42,
        z * 2.45 * r,
      ];
    }),
    grass,
    {},
    o,
  );
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.1;
    k.add(
      ball(0.42, 0.24, 0.3, 9, 7),
      i % 2 ? 0x8a7a5e : 0x9a8a6a,
      { x: Math.sin(a) * 2.0, y: 1.0, z: Math.cos(a) * 2.4, ry: a },
      o,
    );
  }
  // stones, a pool, and a tree with somebody living in it
  for (const [x, y, z, r] of [
    [-1.0, 2.15, 0.7, 0.3],
    [-1.25, 1.95, 0.35, 0.2],
    [0.9, 2.2, -1.1, 0.34],
    [1.35, 1.7, 0.7, 0.22],
  ])
    k.add(ball(r, r * 0.8, r * 1.1, 7, 5), 0x9a968a, { x, y, z, ry: x * 3 }, o);
  k.add(ball(0.62, 0.05, 0.5, 16, 5), 0x4a8aa8, { x: 0.55, y: 2.5, z: 0.72, rx: 0.24, rz: -0.18 }, put({ gloss: 0.9 }, o));
  k.add(
    tube(
      [
        [-0.35, 2.4, -0.5, 0.17],
        [-0.3, 3.0, -0.52, 0.12],
        [-0.42, 3.6, -0.6, 0.09],
        [-0.3, 4.2, -0.5, 0.05],
      ],
      { seg: 8, smooth: 3 },
    ),
    0x6a4e36,
    {},
    o,
  );
  for (const [x, y, z, r] of [
    [-0.35, 4.2, -0.5, 0.72],
    [0.1, 3.85, -0.3, 0.5],
    [-0.85, 3.9, -0.65, 0.5],
    [-0.35, 3.85, -0.98, 0.46],
  ])
    k.add(
      sculpt(12, 9, (a, b, d) => {
        const w = 1 + 0.09 * Math.sin(a * 7 + b * 5) + 0.07 * Math.sin(d * 9);
        return [a * r * w, b * r * 0.78 * w, d * r * w];
      }),
      y > 4 ? 0x86ac54 : 0x749a48,
      { x, y, z },
      o,
    );
  if (rich())
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = 0.5 + ((i * 0.618) % 1) * 1.25,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r * 1.2,
        y = 0.95 + 1.75 * Math.pow(Math.max(0, 1 - (x * x) / 4.2 - (z * z) / 6), 0.42);
      k.add(
        spike(
          [
            [x, y - 0.1, z],
            [x + 0.03, y + 0.14, z + 0.02],
            [x + 0.1, y + 0.32, z + 0.05],
          ],
          0.05,
          4,
        ),
        i % 3 ? 0x86ac54 : 0xa8c068,
        {},
        put({ ink: 0 }, o),
      );
    }
  // four feet like the stumps of trees
  for (const s of [-1, 1])
    for (const b of [0, 1]) {
      const x = s * 1.3,
        z = b ? -1.45 : 1.35;
      k.add(
        loft(
          [
            { y: 1.2, rx: 0.4, rz: 0.46, x, z },
            { y: 0.6, rx: 0.38, rz: 0.42, x: x * 1.06, z },
            { y: 0.15, rx: 0.42, rz: 0.48, x: x * 1.08, z: z + 0.05 },
            { y: 0, rx: 0.44, rz: 0.52, x: x * 1.08, z: z + 0.06 },
          ],
          { seg: 12, bottom: true, fold: (a, t) => 1 + 0.03 * Math.sin(a * 9 + t * 11) },
        ),
        skin,
        {},
        { bone: s < 0 === !b ? 1 : 2, pivot: [x, 1.1, z], edge: 0 },
      );
      for (const i of [-1, 0, 1])
        k.add(
          ball(0.09, 0.1, 0.11, 7, 5),
          0x4a4438,
          { x: x * 1.08 + i * 0.2, y: 0.08, z: z + 0.52 - Math.abs(i) * 0.05 },
          { bone: s < 0 === !b ? 1 : 2, pivot: [x, 1.1, z], edge: 0 },
        );
    }
  // a very old head
  k.add(
    tube(
      [
        [0, 1.05, 1.9, 0.42],
        [0, 1.15, 2.5, 0.31],
        [0, 1.4, 2.95, 0.28],
      ],
      { seg: 13, smooth: 3 },
    ),
    skin,
    {},
    H,
  );
  k.add(
    hull(
      [
        { z: 3.62, y: 1.36, w: 0.06, t: 0.07, b: 0.09 },
        { z: 3.52, y: 1.38, w: 0.2, t: 0.18, b: 0.2 },
        { z: 3.2, y: 1.46, w: 0.33, t: 0.28, b: 0.28 },
        { z: 2.9, y: 1.46, w: 0.32, t: 0.27, b: 0.28 },
        { z: 2.72, y: 1.42, w: 0.18, t: 0.16, b: 0.18 },
      ],
      {
        seg: 16,
        split: [1.9],
        color: (a) => (a > 1.9 ? mix(skin, 0xd8ccaa, 0.35) : skin),
        fold: (a, t) => 1 + 0.02 * Math.sin(a * 11 + t * 9),
      },
    ),
    0xffffff,
    {},
    put({ own: true }, H),
  );
  eyes(k, 0xf0d890, 0.29, 1.56, 3.24, 0.062, H);
  k.add(
    tube(
      [
        [0, 1.0, -2.35, 0.16],
        [0, 0.75, -2.75, 0.09],
        [0, 0.6, -3.0, 0.015],
      ],
      { seg: 8, smooth: 2 },
    ),
    skin,
    {},
    { bone: 6, pivot: [0, 1, -2.35], edge: 0 },
  );
}
// The mule (commission 13): long in the ear and round in the barrel, with a pad, two bags and a blanket roll; v 1: with a
// collar instead, for what it pulls.
function mule(k, c, eye, v) {
  const q = hoofed(k, c, eye, {
    len: 1.2,
    high: 0.98,
    wide: 0.25,
    deep: 0.27,
    hump: 0,
    leg: 0.066,
    neck: [0.42, 0.34],
    nape: 0.12,
    muzzle: 1.15,
    pale: mix(c, 0xf0e8dc, 0.7),
    back: dk(c, 0.62),
    mane: c,
    shin: mix(c, 0xe0d4c0, 0.35),
    tail: 0.5,
    horns(k2, H, hy, hz) {
      for (const s of [-1, 1])
        k2.add(
          tube(
            [
              [s * 0.05, hy + 0.05, hz - 0.05, 0.03],
              [s * 0.085, hy + 0.2, hz - 0.08, 0.05],
              [s * 0.12, hy + 0.37, hz - 0.07, 0.038],
              [s * 0.135, hy + 0.47, hz - 0.05, 0.006],
            ],
            { seg: 7, smooth: 2 },
          ),
          dk(c, 0.7),
          {},
          H,
        );
      // a mane that stands up, and a halter
      for (let i = 0; i < (rich() ? 6 : 3); i++)
        k2.add(
          ball(0.03, 0.075, 0.06, 6, 5),
          dk(c, 0.45),
          { y: hy - 0.05 - i * 0.07, z: hz - 0.17 - i * 0.055, rx: -0.6 },
          put({}, H, { ink: 0 }),
        );
      k2.add(new THREE.TorusGeometry(0.075, 0.011, 5, 12), 0x8a4a2c, { y: hy - 0.075, z: hz + 0.2 }, H);
    },
  });
  const B = { bone: 0, edge: 0 },
    top = q.y + 0.25;
  k.add(
    sculpt(10, 6, (a, b, d) => [a * 0.29, Math.max(-0.4, b) * 0.1, d * 0.34]),
    0x9a3f34,
    { y: top, z: 0.02 },
    B,
  );
  if (v)
    return void k.add(new THREE.TorusGeometry(0.29, 0.055, 7, 14), 0x6a4426, { y: q.y + 0.06, z: q.zf + 0.02, rx: -0.25 }, B);
  for (const s of [-1, 1]) {
    k.add(ball(0.13, 0.22, 0.29, 10, 8), 0xb08a5a, { x: s * 0.36, y: q.y - 0.02, z: 0.02 }, B);
    k.add(
      sculpt(8, 5, (a, b, d) => [a * 0.145, Math.max(-0.1, b) * 0.12, d * 0.3]),
      0x7a5632,
      { x: s * 0.36, y: q.y + 0.09, z: 0.02 },
      B,
    );
  }
  k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 10), 0x5a6f86, { y: top + 0.14, z: -0.12, rz: Math.PI / 2 }, B);
}
const WILD = { grazer, fox, boar, bird, lantern, hill, mule };
export { WILD };
