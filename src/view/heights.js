/* How high the upper side of a model is at any point, and its colour there: a height map measured once from its triangles (commission 15).
   What lies, sits or stands on something asks here rather than keeping a number of its own (rest.js, things.js). */
const CELL = 0.04;
/* p: points (x, y, z...), ix: which make triangles (or null), below: nothing higher than this counts (a bed's canopy), col: colours. The
   map holds the highest point over the middle of each cell; -Infinity where there is nothing. */
function heights(p, ix, below, col, fine) {
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9;
  for (let i = 0; i < p.length; i += 3) {
    x0 = Math.min(x0, p[i]);
    x1 = Math.max(x1, p[i]);
    z0 = Math.min(z0, p[i + 2]);
    z1 = Math.max(z1, p[i + 2]);
  }
  const nx = Math.max(1, Math.ceil((x1 - x0) / CELL)),
    nz = Math.max(1, Math.ceil((z1 - z0) / CELL)),
    h = new Float32Array(nx * nz).fill(-Infinity),
    c = col && new Float32Array(nx * nz * 3),
    n = ix ? ix.length : p.length / 3;
  for (let t = 0; t < n; t += 3) {
    const a = (ix ? ix[t] : t) * 3,
      b = (ix ? ix[t + 1] : t + 1) * 3,
      d = (ix ? ix[t + 2] : t + 2) * 3,
      ax = p[a],
      az = p[a + 2],
      bx = p[b] - ax,
      bz = p[b + 2] - az,
      dx = p[d] - ax,
      dz = p[d + 2] - az,
      area = bx * dz - bz * dx;
    if (Math.abs(area) < 1e-9) continue;
    const lo = (v, o) => Math.max(0, Math.floor((v - o) / CELL)),
      hi = (v, o, m) => Math.min(m - 1, Math.floor((v - o) / CELL)),
      i1 = hi(ax + Math.max(0, bx, dx), x0, nx),
      j1 = hi(az + Math.max(0, bz, dz), z0, nz);
    for (let j = lo(az + Math.min(0, bz, dz), z0); j <= j1; j++)
      for (let i = lo(ax + Math.min(0, bx, dx), x0); i <= i1; i++) {
        const x = x0 + (i + 0.5) * CELL - ax,
          z = z0 + (j + 0.5) * CELL - az,
          u = (x * dz - z * dx) / area,
          v = (bx * z - bz * x) / area;
        if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
        const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[d + 1] - p[a + 1]),
          k = j * nx + i;
        if (y > below || y <= h[k]) continue;
        h[k] = y;
        if (c) for (let q = 0; q < 3; q++) c[k * 3 + q] = col[a + q];
      }
  }
  // what is thinner than a cell (a finger) counts too
  if (fine)
    for (let i = 0; i < p.length; i += 3) {
      const k = Math.min(nz - 1, Math.floor((p[i + 2] - z0) / CELL)) * nx + Math.min(nx - 1, Math.floor((p[i] - x0) / CELL));
      if (p[i + 1] <= below && p[i + 1] > h[k]) h[k] = p[i + 1];
    }
  const cell = (x, z) => {
    const i = Math.floor((x - x0) / CELL),
      j = Math.floor((z - z0) / CELL);
    return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i;
  };
  return {
    h,
    c,
    nx,
    nz,
    x0,
    z0,
    x1,
    z1,
    at(x, z) {
      const k = cell(x, z);
      return k < 0 ? -Infinity : h[k];
    },
    cell,
  };
}
const TOPS = new WeakMap(),
  arr = (a) => (a ? a.array : null);
function topOf(geo) {
  let t = TOPS.get(geo);
  if (!t) TOPS.set(geo, (t = heights(arr(geo.attributes.position), arr(geo.index), 0.95, arr(geo.attributes.color))));
  return t;
}
/* How far down a creature must sink for its body (not its legs) to rest on the ground, leaning so far and flattened so much: actors.js, for
   those that sleep. */
const RESTS = new WeakMap();
function restOf(geo, lean, flat) {
  const by = RESTS.get(geo) || RESTS.set(geo, {}).get(geo),
    key = lean + ':' + flat;
  if (by[key] !== undefined) return by[key];
  const p = arr(geo.attributes.position),
    b = arr(geo.attributes.bone),
    ys = [];
  for (let i = 0; i < p.length; i += 3)
    if (!b || b[i / 3] < 0.5) ys.push(p[i + 1] * flat * Math.cos(lean) - p[i + 2] * Math.sin(lean));
  ys.sort((x, y) => x - y);
  return (by[key] = (ys[Math.floor(ys.length * 0.03)] || 0) - 0.01);
}
export { CELL, arr, heights, restOf, topOf };
