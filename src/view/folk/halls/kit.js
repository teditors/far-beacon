/* What every great building is put together from (commission 17), whoever's it is: the floors, stairs, rails and walls of a plan of content/halls.js,
   in metres, so that what is seen is what is walked on. The peoples' own files (curves.js...) say what it all looks like.

   G, the building's measures: w, d (the plan's tiles across and deep), T (metres a tile), X(px), Z(py) (a point of the plan, in metres from the building's
   middle), floors (the rules' sheets by number), at(id) (one of them by its name). Inside, y is 0 at the top of the ground floor; outside, SILL above the street. */
import * as THREE from 'three';
import { P, raw } from '../../kit.js';
import { R, TOWN_TS } from '../../ctx.js';
import { grid } from '../../shape.js';

const T = TOWN_TS / 3,
  SILL = 0.17,
  EDGE = 6; // (rules/storeys.js)
const soft = { edge: 0 };
function measures(floors) {
  const P0 = R.hallOf(floors[0].great),
    w = P0.size[0] * 3,
    d = P0.size[1] * 3;
  return {
    w,
    d,
    T,
    W: w * T, // metres
    D: d * T,
    X: (x) => (x - w / 2) * T,
    Z: (y) => (y - d / 2) * T,
    floors,
    list: Object.keys(floors).map(Number).sort((a, b) => a - b).map((n) => floors[n]), // prettier-ignore
    at: (id) => Object.values(floors).find((L) => L.id === id),
    letter: (L, x, y) => L.letters[(y + EDGE) * R.W + x + EDGE] || ' ',
    lift: (L, x, y) => L.lift[(y + EDGE) * R.W + x + EDGE],
    each(L, fn) {
      for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) fn(x, y, this.letter(L, x, y), this.lift(L, x, y));
    },
  };
}
// a flat shape stood on its edge or laid down, given thickness: points [[x, z]...] going round, from y0 to y1
function prism(pts, y0, y1) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) a += pts[i][0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * pts[i][1];
  const p = a > 0 ? pts.slice().reverse() : pts,
    n = p.length;
  return raw(grid(2, n, true, (r, c) => [p[c][0], r ? y0 : y1, p[c][1]], { top: true, bottom: true }));
}
/* The floor of a sheet: slabs over every tile that is not a hole, a stair or solid wall; at different heights where it is stepped. o: { k, c (or c(x, y, letter)), t (how thick), top } */
function slabs(G, L, put, o) {
  const done = new Set(),
    t = o.t || 0.34,
    key = (x, y) => {
      const l = G.letter(L, x, y),
        q = G.lift(L, x, y);
      if (l === ' ' || l === '#' || l === 'o') return null;
      // (under a stair there is floor only on the ground, or the grass would show)
      if (q && q.from) return !L.y && q.lo >= 0 && q.hi >= 0 ? '0|' + (o.zone ? o.zone(x, y, l) : '') : null;
      return (typeof q === 'number' ? q : 0) + '|' + (o.zone ? o.zone(x, y, l) : '');
    },
    wall = (x, y) => (G.letter(L, x, y) === '#' ? 1 : 0);
  G.each(L, (x, y) => {
    const k = key(x, y);
    if (k === null || done.has(x + ',' + y)) return;
    let w = 1,
      h = 1;
    while (key(x + w, y) === k && !done.has(x + w + ',' + y)) w++;
    grow: for (;;) {
      for (let i = 0; i < w; i++) if (key(x + i, y + h) !== k || done.has(x + i + ',' + (y + h))) break grow;
      h++;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) done.add(x + i + ',' + (y + j));
    // (on under the foot of the walls)
    const all = (n, f) => Array.from({ length: n }, (_, i) => f(i)).every(Boolean),
      e = o.under === undefined ? 0.3 : o.under,
      x0 = x - (all(h, (j) => wall(x - 1, y + j)) ? e : 0),
      x1 = x + w + (all(h, (j) => wall(x + w, y + j)) ? e : 0),
      y0 = y - (all(w, (i) => wall(x + i, y - 1)) ? e : 0),
      y1 = y + h + (all(w, (i) => wall(x + i, y + h)) ? e : 0),
      lift = +k.split('|')[0],
      top = L.y + lift;
    put(x0, y0, x1, y1, top, t + Math.max(0, lift), k.split('|')[1]);
  });
}
const slabBox = (B, G, k, c, o) => (x0, y0, x1, y1, top, t) =>
  B.put(k, P.box((x1 - x0) * T, t, (y1 - y0) * T), c, (G.X(x0) + G.X(x1)) / 2, top - t / 2, (G.Z(y0) + G.Z(y1)) / 2, null, Object.assign({ uv: 2.4, edge: 0 }, o)); // prettier-ignore
/* The edges one could look down from, where a floor meets a hole, a stair well or the open air: straight runs [x0, z0, x1, z1] in metres, the drop on the right
   as one goes; fn(run, how long). A stair that comes up or goes down there is left open. */
function edges(G, L, fn) {
  const runs = [],
    floor = (x, y) => {
      const l = G.letter(L, x, y),
        q = G.lift(L, x, y);
      return l !== ' ' && l !== '#' && l !== 'o' && !(q && q.from);
    },
    E = 0.4999,
    hollow = (x, y, dx, dy) => {
      const l = G.letter(L, x, y),
        q = G.lift(L, x, y);
      if (l !== 'o' && !(q && q.from)) return false;
      // may one step there from here, to this sheet or the one below?
      const h = L.y + (typeof G.lift(L, x - dx, y - dy) === 'number' ? G.lift(L, x - dx, y - dy) : 0);
      for (const n in G.floors) {
        const M = G.floors[n],
          k = (y + EDGE) * R.W + x + EDGE;
        if (M.terrain[k] === R.FLOOR && Math.abs(R.floorAt(M, x + EDGE + 0.5 - dx * E, y + EDGE + 0.5 - dy * E) - h) < 0.36)
          return false;
      }
      return true;
    };
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) // prettier-ignore
    for (let a = 0; a < (dx ? G.w : G.d); a++) {
      let from = -1;
      const n = dx ? G.d : G.w;
      for (let b = 0; b <= n; b++) {
        const x = dx ? a : b,
          y = dx ? b : a,
          is = b < n && floor(x, y) && hollow(x + dx, y + dy, dx, dy);
        if (is && from < 0) from = b;
        if (!is && from >= 0) {
          const q = dx ? a + (dx > 0 ? 1 : 0) : a + (dy > 0 ? 1 : 0);
          runs.push(dx ? (dx > 0 ? [q, b, q, from] : [q, from, q, b]) : dy > 0 ? [from, q, b, q] : [b, q, from, q]);
          from = -1;
        }
      }
    }
  for (const [x0, y0, x1, y1] of runs) fn([G.X(x0), G.Z(y0), G.X(x1), G.Z(y1)], Math.hypot(x1 - x0, y1 - y0) * T);
}
/* The steps of a sheet's stair: fn(points, top, i) for each, four to a tile, round the corners as they turn */
const STEPS = 4;
function stairs(G, L, fn) {
  for (const [gx, gy] of L.stair || []) {
    const x = gx - EDGE,
      y = gy - EDGE,
      q = G.lift(L, x, y),
      [ex, ey] = q.from,
      [ox, oy] = q.to,
      straight = ex === -ox && ey === -oy,
      m = (u, v) => [G.X(x + u), G.Z(y + v)];
    for (let j = 0; j < STEPS; j++) {
      const a = j / STEPS,
        b = (j + 1) / STEPS,
        top = L.y + q.lo + (q.hi - q.lo) * ((j + 0.55) / STEPS);
      let pts;
      if (straight) {
        // along the way from the edge one comes in by
        const at = (t, s) => m(0.5 + ex * (0.5 - t) + ey * s, 0.5 + ey * (0.5 - t) + ex * s);
        pts = [at(a, -0.5), at(a, 0.5), at(b, 0.5), at(b, -0.5)];
      } else {
        // about the corner the two edges share: from the edge one comes in by round to the other
        const cx = 0.5 + (ex + ox) / 2,
          cy = 0.5 + (ey + oy) / 2,
          ray = (t) => {
            const g = (t * Math.PI) / 2,
              vx = -ox * Math.cos(g) - ex * Math.sin(g),
              vy = -oy * Math.cos(g) - ey * Math.sin(g),
              k = 1 / Math.max(Math.abs(vx), Math.abs(vy));
            return [cx + vx * k, cy + vy * k];
          };
        pts = [[cx, cy], ray(a)];
        if (a < 0.5 && b > 0.5) pts.push([cx - ox - ex, cy - oy - ey]);
        pts.push(ray(b));
        pts = pts.map(([u, v]) => m(u, v));
      }
      fn(pts, top, q.i * STEPS + j, L);
    }
  }
}
/* A broad stair (^ in a plan) from (y0, z0) back and up to (y1, z1), w wide about x: one block to a step, each running back to the head */
function broad(B, { k, c, o, x, w, y0, z0, y1, z1, rise }) {
  const n = Math.max(2, Math.round((y1 - y0) / (B.lite ? 0.5 : rise || 0.26))),
    run = z0 - z1;
  for (let i = 0; i < n; i++) {
    const top = y0 + ((i + 1) * (y1 - y0)) / n,
      deep = run - (i * run) / n;
    B.put(
      k,
      P.box(w, (y1 - y0) / n + 0.02, deep),
      c,
      x,
      top - (y1 - y0) / n / 2,
      z1 + deep / 2,
      null,
      Object.assign({ edge: 0 }, o),
    );
  }
}
// a slab from [x0, y0, z0] to [x1, y1, z1]
const slabOf = (B, k, c, a, b, o) =>
  B.put(k, P.box(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])), c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, null, Object.assign({ edge: 0, uv: 2.4 }, o)); // prettier-ignore
/* The outline of an opening, going round against the clock as seen from in front: { u, y (its middle across, its foot), w, h, as } */
function outline(o, fine) {
  const { u, y, w, h } = o,
    r = w / 2,
    n = fine || 10,
    out = [];
  if (o.as === 'circle' || o.as === 'eye') {
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      out.push([u + Math.cos(a) * r, y + h / 2 + (Math.sin(a) * h) / 2]);
    }
    return out;
  }
  if (o.as === 'trap') return [[u - r, y], [u + r, y], [u + r * 0.72, y + h], [u - r * 0.72, y + h]]; // prettier-ignore
  if (o.as === 'flat') return [[u - r, y], [u + r, y], [u + r, y + h], [u - r, y + h]]; // prettier-ignore
  out.push([u - r, y], [u + r, y]);
  if (o.as === 'point') {
    // two arcs that meet
    const k = Math.min(h * 0.8, w * 0.95);
    for (let i = 0; i <= n; i++)
      out.push([u + r * Math.cos((i / n) * Math.PI * 0.5) ** 0.8, y + h - k + k * Math.sin((i / n) * Math.PI * 0.5)]);
    for (let i = n - 1; i >= 0; i--)
      out.push([u - r * Math.cos((i / n) * Math.PI * 0.5) ** 0.8, y + h - k + k * Math.sin((i / n) * Math.PI * 0.5)]);
    return out;
  }
  const k = Math.min(r * (o.tall || 1), h); // (a round head; tall: drawn up, like a mouth)
  for (let i = 0; i <= n; i++) out.push([u + r * Math.cos((i / n) * Math.PI), y + h - k + k * Math.sin((i / n) * Math.PI)]);
  return out;
}
const paneOf = (pts, z) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))));
  return raw(z ? g.translate(0, 0, z) : g);
};
/* A wall from a to b ([x, z] in metres), y0 to y1, with openings cut through it (outline's, u from a): going
   from a toward +x its face looks to +z, and so round. o: { t (how thick), back (its other face too), fine }. An opening whose foot is the wall's own is a doorway. Gives put(): a place on its face, x from a. */
function wallOf(B, k, c, a, b, y0, y1, holes, o) {
  o = o || {};
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
    put = B.face(a[0], a[1], ry),
    t = o.t || 0.4,
    opt = Object.assign({ uv: 3, edge: 0 }, o.opt),
    cuts = (holes || []).map((h) => outline(h, o.fine)),
    doors = [],
    rest = [];
  (holes || []).forEach((h, i) => (h.y <= y0 + 0.01 ? doors : rest).push([h, cuts[i]]));
  doors.sort((p, q) => p[0].u - q[0].u);
  const rim = [[0, y0]];
  for (const [, pts] of doors)
    rim.push(...[pts[0]].concat(pts.slice(2).reverse(), [pts[1]]).map(([u, y]) => [u, Math.max(y, y0)]));
  rim.push([len, y0], [len, y1], [0, y1]);
  const shape = () => {
    const s = new THREE.Shape(rim.map(([u, y]) => new THREE.Vector2(u, y)));
    for (const [, pts] of rest) s.holes.push(new THREE.Path(pts.map(([u, y]) => new THREE.Vector2(u, y))));
    return raw(new THREE.ShapeGeometry(s));
  };
  put(k, shape(), c, 0, 0, 0, null, opt);
  if (o.back) {
    const g = shape(),
      i = g.index.array;
    for (let j = 0; j < i.length; j += 3) [i[j], i[j + 1]] = [i[j + 1], i[j]];
    g.computeVertexNormals();
    put(k, g, o.back === true ? c : o.back, 0, 0, -t, null, opt);
  }
  for (const pts of cuts) {
    const p = pts.slice().reverse();
    put(k, raw(grid(2, p.length, true, (r, i) => [p[i][0], p[i][1], -r * t])), c, 0, 0, 0, null, opt);
  }
  put.len = len;
  put.world = (u, y, z) => [
    a[0] + Math.cos(ry) * u + Math.sin(ry) * (z || 0),
    y,
    a[1] - Math.sin(ry) * u + Math.cos(ry) * (z || 0),
  ];
  put.out = [-Math.sin(ry), -Math.cos(ry)]; // which way is out of doors
  return put;
}
/* A flat shape of any outline [[u, y]...] with openings through it, t thick behind its face, both faces and the rims (a gable, seen from within and without) */
function cutOut(pts, holes, t) {
  const s = new THREE.Shape(pts.map(([u, y]) => new THREE.Vector2(u, y)));
  for (const h of holes) s.holes.push(new THREE.Path(outline(h).map(([u, y]) => new THREE.Vector2(u, y))));
  return raw(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })).translate(0, 0, -t);
}
/* Something to hold on to from a to b ([x, y of the floor, z]), level or up a stair: a rail on posts. o: { h, post(put, x, y): what each post is, k, c, thick, gap } */
function banister(B, a, b, o) {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]),
    n = Math.max(1, Math.round(len / (o.gap || (B.lite ? 1.3 : 0.55)))),
    put = B.face((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.atan2(-(b[2] - a[2]), b[0] - a[0])),
    rise = b[1] - a[1],
    h = o.h || 1.0,
    t = o.thick || 0.11,
    lean = Math.atan2(rise, len);
  put(o.k, P.box(Math.hypot(len, rise) + 0.1, t, t * 1.3), o.c, 0, (a[1] + b[1]) / 2 + h, 0, { rz: lean }, soft);
  if (o.foot) put(o.k, P.box(Math.hypot(len, rise), t, t), o.c, 0, (a[1] + b[1]) / 2 + 0.12, 0, { rz: lean }, soft);
  for (let i = 0; i <= n; i++) o.post(put, (i / n - 0.5) * len, a[1] + (rise * i) / n, h, i === 0 || i === n);
}
/* The open sides of a sheet's narrow stair, where one could look down: fn([x, y, z] below, [x, y, z] above) for each straight piece; side: 1 its right as one goes up, -1 its left */
function stairSide(G, L, side, fn) {
  for (const [gx, gy] of L.stair || []) {
    const x = gx - EDGE,
      y = gy - EDGE,
      q = G.lift(L, x, y),
      [ox, oy] = q.to;
    if (q.from[0] !== -ox || q.from[1] !== -oy) continue;
    const at = (t) => [
      G.X(x + 0.5 + ox * t - oy * side * 0.46),
      L.y + (t < 0 ? q.lo : q.hi),
      G.Z(y + 0.5 + oy * t + ox * side * 0.46),
    ];
    fn(at(-0.5), at(0.5), q.i);
  }
}
export {
  banister,
  cutOut,
  stairSide,
  EDGE,
  SILL,
  T,
  broad,
  edges,
  measures,
  outline,
  paneOf,
  prism,
  slabBox,
  slabOf,
  slabs,
  soft,
  stairs,
  wallOf,
};
