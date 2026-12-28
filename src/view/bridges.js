/* Bridges (commission 10): where a road crosses water it is carried over on something a person built. A track goes over on
   split planks laid across two beams, on trestles that stand in the river, with a post-and-rail on each side; a paved way
   goes over on stone arches: piers with a sharp nose to the stream, a ring of dressed stones round each arch, and a
   parapet with its coping. One mesh for each bridge. roads.js says where they run and paves the stone ones. */
import * as THREE from 'three';
import { P, kit, raw } from './kit.js';
import { dk, tools } from './furniture.js';
import { asThing, stuffMat } from './things.js';
import { addOutline } from './outline.js';
import { dice } from './masonry.js';

const WOOD = [0x8b6a45, 0x7c5d3c, 0x987650, 0x84664a],
  STONE = [0xa59f92, 0x9a9488, 0xb0aa9c, 0x938d82];
/* pts: [{ x, z, y }] along the middle, y the top of the way; w its width; stone or wood; bed(x, z): the river's bed. */
function bridgeMesh(pts, w, stone, bed) {
  const at0 = [0];
  for (let i = 1; i < pts.length; i++) at0.push(at0[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
  const L = at0[at0.length - 1],
    o = pts[pts.length >> 1],
    r = dice(Math.round(o.x * 3 + o.z * 7)),
    pick = (a) => a[Math.floor(r() * a.length)];
  // a point s metres along, `off` to the side: where it is (from the bridge's middle), and which way the bridge runs
  const at = (s, off) => {
    s = Math.max(0, Math.min(L, s));
    let i = 1;
    while (i < pts.length - 1 && at0[i] < s) i++;
    const a = pts[i - 1],
      b = pts[i],
      l = at0[i] - at0[i - 1] || 1,
      t = (s - at0[i - 1]) / l,
      dx = (b.x - a.x) / l,
      dz = (b.z - a.z) / l;
    return {
      x: a.x + (b.x - a.x) * t - dz * (off || 0) - o.x,
      z: a.z + (b.z - a.z) * t + dx * (off || 0) - o.z,
      y: a.y + (b.y - a.y) * t - o.y,
      ry: Math.atan2(dx, dz),
      rx: -Math.atan2(b.y - a.y, l),
    };
  };
  const k = kit(),
    T = tools(k),
    put = (s, off, up, more) => {
      const q = at(s, off);
      return Object.assign(q, { y: q.y + up }, more);
    },
    floor = (s, off) => {
      const q = at(s, off);
      return Math.max(q.y - 9, bed(q.x + o.x, q.z + o.z) - o.y - 0.6);
    },
    both = (f) => (f(-1), f(1));
  if (!stone) {
    const half = w / 2;
    for (let s = 0.15; s < L; s += 0.33) {
      const t = 0.24 + r() * 0.05;
      T.w(P.box(w + 0.2 + r() * 0.22, 0.08, t), pick(WOOD), put(s, (r() - 0.5) * 0.08, (r() - 0.5) * 0.02, { jy: 0 }));
    }
    const nS = Math.max(1, Math.round(L / 2.2)),
      ds = L / nS;
    for (let i = 0; i < nS; i++) {
      const s = (i + 0.5) * ds;
      both((e) => {
        T.w(P.box(0.2, 0.26, ds + 0.06), 0x6b4f33, put(s, e * half * 0.7, -0.17));
        T.w(P.box(0.09, 0.11, ds + 0.1), pick(WOOD), put(s, e * (half + 0.04), 1.02));
        T.w(P.box(0.06, 0.09, ds + 0.1), pick(WOOD), put(s, e * (half + 0.04), 0.56));
      });
    }
    for (let i = 0; i <= nS; i++) {
      const s = Math.min(L, i * ds);
      both((e) => T.w(P.box(0.15, 1.2, 0.15), 0x6b4f33, put(s, e * half, 0.5)));
      if (i % 2) continue;
      // a trestle: two leaning legs, a beam across their heads, a brace each way
      const f = floor(s, 0),
        y = at(s, 0).y,
        h = y - 0.3 - f;
      if (h < 0.5) continue;
      T.w(P.box(w + 0.8, 0.24, 0.24), 0x5f462d, put(s, 0, -0.4));
      both((e) => {
        const q = put(s, e * (half + 0.12), 0);
        T.w(P.cyl(0.13, 0.17, h, 7), 0x5f462d, { x: q.x, y: y - 0.3 - h / 2, z: q.z });
        if (h > 1.6) {
          const g = raw(P.box(Math.hypot(w, h * 0.6), 0.14, 0.07).rotateZ(e * Math.atan2(h * 0.6, w)));
          T.w(g, 0x6b4f33, { x: at(s, 0).x, y: y - 0.5 - h * 0.35, z: at(s, 0).z, ry: q.ry });
        }
      });
    }
  } else {
    const half = w / 2 + 0.32,
      nA = Math.max(1, Math.round(L / 6.5)),
      span = L / nA,
      open = 0.8, // how much of each span the arch takes
      // the underside: how far below the way, u from -1 to 1 across a span
      under = (s) => {
        const u = Math.abs(((((s / span) % 1) + 1) % 1) - 0.5) * 2;
        return u >= open ? 9 : 0.42 + 1.75 * (1 - Math.sqrt(1 - (u / open) ** 2));
      };
    // the walls between the arches, both sides, and the vault's underside
    const N = nA * 14,
      wall = [],
      quad = (a, b, c, d) => wall.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let i = 0; i < N; i++) {
      const s0 = (i / N) * L,
        s1 = ((i + 1) / N) * L,
        um = under((s0 + s1) / 2),
        lo = (s, e) => {
          const q = at(s, e * half);
          return [q.x, um > 8 ? Math.min(q.y - 1, floor(s, 0)) : q.y - Math.min(under(s), 2.2), q.z];
        },
        hi = (s, e) => {
          const q = at(s, e * half);
          return [q.x, q.y - 0.02, q.z];
        };
      quad(lo(s0, -1), hi(s0, -1), hi(s1, -1), lo(s1, -1));
      quad(lo(s1, 1), hi(s1, 1), hi(s0, 1), lo(s0, 1));
      // (its floor, under the paving)
      const fl = (s, e) => {
        const q = at(s, e * half);
        return [q.x, q.y - 0.06, q.z];
      };
      quad(fl(s0, -1), fl(s0, 1), fl(s1, 1), fl(s1, -1));
      if (um < 8) quad(lo(s0, 1), lo(s0, -1), lo(s1, -1), lo(s1, 1));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(wall, 3));
    g.computeVertexNormals();
    T.s(raw(g), STONE[1], {}, { edge: 0 });
    // the ring of each arch
    for (let a = 0; a < nA; a++)
      for (let i = 0; i <= 10; i++) {
        const u = (i / 10) * 2 - 1,
          s = (a + 0.5 + (u * open) / 2) * span,
          d = 0.42 + 1.75 * (1 - Math.sqrt(Math.max(0, 1 - u * u)));
        both((e) =>
          T.s(
            raw(P.box(0.12, 0.36, (span * open) / 10.6).rotateX(Math.asin(u * 0.92))),
            pick(STONE),
            put(s, e * (half + 0.03), 0.12 - d),
          ),
        );
      }
    // piers: a nose to the stream on both sides, with a cap
    for (let a = 0; a <= nA; a++) {
      const s = Math.min(L, a * span),
        f = floor(s, 0),
        y = at(s, 0).y - 0.75,
        h = y - f;
      if (h < 0.4) continue;
      both((e) => {
        const q = at(s, e * (half + 0.05));
        T.s(raw(P.cyl(0.62, 0.7, h, 4)), STONE[3], { x: q.x, y: f + h / 2, z: q.z, ry: q.ry });
        T.s(raw(P.cone(0.8, 0.55, 4)), STONE[2], { x: q.x, y: y + 0.27, z: q.z, ry: q.ry });
      });
    }
    // the parapets
    const nP = Math.max(2, Math.round(L / 1.1)),
      dp = L / nP;
    for (let i = 0; i < nP; i++)
      both((e) => {
        const s = (i + 0.5) * dp;
        T.s(P.box(0.32, 0.72, dp + 0.02), dk(STONE[0], 0.94 + r() * 0.1), put(s, e * half, 0.33), { edge: 0 });
        T.s(P.box(0.46, 0.14, dp - 0.03), pick(STONE), put(s, e * half, 0.76));
      });
    for (const s of [0, L])
      both((e) => {
        T.s(P.box(0.62, 1.5, 0.62), STONE[0], put(s, e * half, 0.4, { rx: 0 }));
        T.s(raw(P.cone(0.56, 0.4, 4).rotateY(Math.PI / 4)), STONE[2], put(s, e * half, 1.33, { rx: 0 }));
      });
  }
  const m = new THREE.Mesh(asThing(k.build()), stuffMat());
  m.position.set(o.x, o.y, o.z);
  m.castShadow = m.receiveShadow = true;
  m.renderOrder = -1;
  m.userData.bridge = true;
  addOutline(m, 2, 55);
  return m;
}
export { bridgeMesh };
