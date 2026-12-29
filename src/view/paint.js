/* Drawn surfaces, made in code when the page starts: no image files (commission 10 drew them all anew).

   A surface is a drawing, not a photograph: blocks, tiles, planks and straws as clean shapes, in a few flat tones, with
   their joints, dark marks (cracks, grain, nails) and light marks (an edge that catches the light). To stay crisp at
   any size, a texture does not hold the drawing itself but how far each point is from its shapes' edges, and the cel
   shader (cel.js, CEL_SURF) cuts the shapes out at the screen's own sharpness:
     r  the tone of the piece here (0.5 the surface's own colour)
     g  the joints: below 0.5 is a gap     b  dark marks: above 0.5     a  light marks: above 0.5
   Far away the marks average out to nothing, so a wall goes calmly flat instead of shimmering.
   One texture serves every colour of stone or cloth: it is laid over the surface's own colour. */
import * as THREE from 'three';
import { Q } from './quality.js';

// a small seeded source, so the textures are the same on every load
function rnd(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// value noise that wraps at n cells across a texture of size px: tiles without a seam
function noiseField(px, n, seed) {
  const r = rnd(seed),
    g = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) g[i] = r();
  const out = new Float32Array(px * px),
    s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < px; y++)
    for (let x = 0; x < px; x++) {
      const u = (x / px) * n,
        v = (y / px) * n,
        x0 = Math.floor(u),
        y0 = Math.floor(v),
        tx = s(u - x0),
        ty = s(v - y0),
        at = (i, j) => g[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
      out[y * px + x] =
        (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
    }
  return out;
}
const toByte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
function dataTexture(data, px) {
  const t = new THREE.DataTexture(data, px, px, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = Q.aniso || 2;
  t.needsUpdate = true;
  return t;
}

// Stones on a jittered grid of n x n cells (wrapping): for a pixel, the distance to the nearest stone's middle (d1), to
// the next (d2), that stone's own number (b) and how far below its middle the pixel is (dy). Only the 3 x 3 cells round
// the pixel are looked at, so it is quick at any size.
function stones(px, n, r, jit) {
  const P = [],
    cell = px / n;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) P.push([(i + 0.5 + (r() - 0.5) * jit) * cell, (j + 0.5 + (r() - 0.5) * jit) * cell, r()]);
  const out = { d1: 0, d2: 0, b: 0, dy: 0 };
  return (x, y) => {
    const ci = Math.floor(x / cell),
      cj = Math.floor(y / cell);
    let d1 = 1e9,
      d2 = 1e9;
    for (let dj = -1; dj <= 1; dj++)
      for (let di = -1; di <= 1; di++) {
        const ii = ci + di,
          jj = cj + dj,
          q = P[(((jj % n) + n) % n) * n + (((ii % n) + n) % n)],
          qx = q[0] + Math.floor(ii / n) * px,
          qy = q[1] + Math.floor(jj / n) * px,
          d = Math.hypot(x - qx, y - qy);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          out.b = q[2];
          out.dy = y - qy;
        } else if (d < d2) d2 = d;
      }
    out.d1 = d1;
    out.d2 = d2;
    return out;
  };
}

/* ---------- the drawing board ----------
   Lengths are in units: 256 to a texture, whatever its real size in pixels (px). */
const U = 256,
  REACH = 8; // units either side of an edge that the texture remembers
function board(px, seed) {
  const N = px * px,
    k = U / px,
    B = {
      px,
      k,
      r: rnd(seed),
      T: new Float32Array(N).fill(0.5),
      J: new Float32Array(N).fill(REACH),
      D: new Float32Array(N).fill(-REACH),
      L: new Float32Array(N).fill(-REACH),
      // run fn(x, y, i) for every pixel, x and y in units
      each(fn) {
        for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) fn((x + 0.5) * k, (y + 0.5) * k, y * px + x);
      },
      // a stroke from (x0, y0) to (x1, y1), w0 units thick at its start and w1 at its end (half widths), into field f
      stroke(f, x0, y0, x1, y1, w0, w1) {
        const m = Math.max(w0, w1) + REACH * 0.5,
          ax = Math.floor((Math.min(x0, x1) - m) / k),
          bx = Math.ceil((Math.max(x0, x1) + m) / k),
          ay = Math.floor((Math.min(y0, y1) - m) / k),
          by = Math.ceil((Math.max(y0, y1) + m) / k),
          dx = x1 - x0,
          dy = y1 - y0,
          ll = dx * dx + dy * dy || 1;
        for (let iy = ay; iy <= by; iy++)
          for (let ix = ax; ix <= bx; ix++) {
            const x = (ix + 0.5) * k,
              y = (iy + 0.5) * k,
              t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / ll)),
              d = w0 + (w1 - w0) * t - Math.hypot(x - x0 - dx * t, y - y0 - dy * t),
              i = (((iy % px) + px) % px) * px + (((ix % px) + px) % px);
            if (d > f[i]) f[i] = d;
          }
      },
      // a wandering line of n strokes: a crack, a root
      crack(f, x, y, a, step, n, w, bend) {
        for (let i = 0; i < n; i++) {
          a += (B.r() - 0.5) * bend;
          const x1 = x + Math.cos(a) * step,
            y1 = y + Math.sin(a) * step;
          B.stroke(f, x, y, x1, y1, (w * (n - i)) / n, (w * (n - i - 1)) / n);
          x = x1;
          y = y1;
        }
      },
      spot(f, x, y, rad) {
        B.stroke(f, x, y, x + 0.01, y, rad, rad);
      },
      tex() {
        const d = new Uint8Array(N * 4),
          enc = (v) => toByte(0.5 + v / (REACH * 2));
        for (let i = 0; i < N; i++) {
          d[i * 4] = toByte(B.T[i]);
          d[i * 4 + 1] = enc(B.J[i]);
          d[i * 4 + 2] = enc(B.D[i]);
          d[i * 4 + 3] = enc(B.L[i]);
        }
        return dataTexture(d, px);
      },
    };
  return B;
}
// one of a few flat tones, from a number 0 to 1: most pieces the middle one, some lighter, some darker
const tones = (v, k) => 0.5 + [-1, -0.45, 0, 0, 0.45, 0.9][Math.min(5, Math.floor(v * 6))] * k;
// how far inside a block with rounded corners a point is (units); w, h its size, x, y from its corner
function inside(x, y, w, h, rad) {
  const dx = Math.abs(x - w / 2) - (w / 2 - rad),
    dy = Math.abs(y - h / 2) - (h / 2 - rad);
  return rad - Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - Math.min(Math.max(dx, dy), 0);
}
/* Courses of blocks: rows of heights hs (summing to 256), each cut at its own places. one(row, i, w, h, seed) may give a
   piece its tone. wob: how far hands were from straight. lip: light along the upper edge. */
function courses(B, rows, per, o) {
  const r = B.r,
    hs = [],
    cuts = [];
  let tot = 0;
  for (let i = 0; i < rows; i++) hs.push(1 + (r() - 0.5) * (o.vary || 0)), (tot += hs[i]);
  for (let i = 0; i < rows; i++) {
    hs[i] *= U / tot;
    const n = per,
      off = ((i % 2) * 0.5 + (r() - 0.5) * (o.jag || 0)) * (U / n),
      c = [];
    for (let j = 0; j < n; j++) c.push(off + ((j + (r() - 0.5) * (o.cut || 0)) * U) / n);
    cuts.push(c.map((x) => ({ x, tone: r(), light: r(), chip: r() })));
  }
  const n1 = noiseField(B.px, 8, 7 + rows),
    n2 = noiseField(B.px, 8, 57 + rows),
    wob = o.wob || 0,
    gap = o.gap || 1.5,
    rad = o.rad || 3;
  B.each((x, y, i) => {
    let yy = (y + (n2[i] - 0.5) * wob + U) % U,
      row = 0;
    while (row < rows - 1 && yy >= hs[row]) yy -= hs[row++];
    const c = cuts[row],
      xx = x + (n1[i] - 0.5) * wob;
    // the block this point is in
    let a = c.length - 1;
    const rel = (((xx - c[0].x) % U) + U) % U;
    for (let j = 0; j < c.length; j++) {
      const s = (((c[j].x - c[0].x) % U) + U) % U,
        e = j + 1 < c.length ? (((c[j + 1].x - c[0].x) % U) + U) % U : U;
      if (rel >= s && rel < e) {
        a = j;
        break;
      }
    }
    const s = (((c[a].x - c[0].x) % U) + U) % U,
      e = a + 1 < c.length ? (((c[a + 1].x - c[0].x) % U) + U) % U : U,
      w = e - s,
      h = hs[row],
      fx = rel - s,
      d = inside(fx, yy, w, h, rad) - gap;
    B.J[i] = Math.min(REACH, d);
    B.T[i] = o.tone ? o.tone(c[a], yy / h, fx / w, row) : tones(c[a].tone, 0.3);
    // the upper edge catches the light on some blocks, along part of its length
    if (o.lip && c[a].light < o.lip) {
      const top = 1.3 - Math.abs(h - yy - gap - 3.2),
        part = Math.min(fx - w * 0.12, w * (0.35 + c[a].light) - fx);
      B.L[i] = Math.max(B.L[i], Math.min(top, part));
    }
  });
  return { hs, cuts };
}
// Stones of every size set close: n across, jit how irregular. gap between them; dome: a light crescent on each.
function setStones(B, n, jit, gap, rad, dome) {
  const at = stones(B.px, n, B.r, jit),
    cell = U / n;
  B.each((x, y, i) => {
    const c = at(x / B.k - 0.5, y / B.k - 0.5),
      edge = ((c.d2 - c.d1) * B.k) / 2,
      d = Math.min(edge - gap, cell * rad - c.d1 * B.k);
    B.J[i] = Math.min(REACH, d);
    B.T[i] = tones(c.b, 0.34);
    if (dome) {
      // the side toward the light: a crescent just inside the upper edge
      const up = (c.dy * B.k) / cell;
      B.L[i] = Math.min(1.5 - Math.abs(d - 3.4), (up - 0.16) * cell * 0.6, c.b * 6 - 1.5);
    }
  });
}
// a board's marks as one height: light marks stand up to 0.7 and more, dark marks (and joints) go down to 0.3 and less
function heights(B, soft) {
  const out = new Float32Array(B.px * B.px),
    k = soft || 3,
    up = (d) => (d <= -k ? 0 : Math.min(1.6, (d + k) / k)) * 0.18;
  for (let i = 0; i < out.length; i++) out[i] = B.T[i] + up(B.L[i]) - Math.max(up(B.D[i]), up(-B.J[i]));
  return out;
}
const V3 = (v, a, b, c) => [a, b, c][v];
const MAKERS = {
  // dressed stone in courses: chipped corners, a crack here and there
  stone(B, v) {
    courses(B, V3(v, 5, 4, 6), V3(v, 3, 2, 3), { vary: 0.5, jag: 0.3, cut: 0.35, wob: 5, gap: 1.7, rad: 4, lip: 0.55 });
    for (let i = 0; i < 9; i++) {
      const x = B.r() * U,
        y = B.r() * U;
      if (i < 4) B.crack(B.D, x, y, B.r() * 6.3, 7, 4, 1.1, 1.6);
      else B.stroke(B.D, x, y, x + 3 + B.r() * 5, y + (B.r() - 0.5) * 3, 0.9, 0.2); // a chisel's nick
    }
  },
  brick(B, v) {
    courses(B, V3(v, 12, 10, 14), V3(v, 5, 4, 6), { vary: 0.12, jag: 0.12, cut: 0.1, wob: 3, gap: 1.25, rad: 2, lip: 0.3 });
    for (let i = 0; i < 8; i++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 4, 3, 0.9, 2);
  },
  rubble(B, v) {
    setStones(B, V3(v, 5, 4, 6), 0.85, 2, 0.72, true);
    for (let i = 0; i < 10; i++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 5, 3, 0.9, 1.5);
  },
  // boards running across, each in lengths, with grain, knots and nails
  wood(B, v) {
    const rows = V3(v, 6, 5, 8),
      { hs, cuts } = courses(B, rows, 1, { vary: 0.35, jag: 1, wob: 1.5, gap: 1.2, rad: 1.5, lip: 0 });
    let y = 0;
    for (let i = 0; i < rows; i++) {
      const h = hs[i],
        x = cuts[i][0].x;
      for (const e of [4.5, -4.5]) for (const t of [0.28, 0.72]) B.spot(B.D, x + e, y + h * t, 1.3); // nails either side of a joint
      for (let g = 0; g < 5; g++) {
        const gx = B.r() * U,
          gy = y + h * (0.18 + 0.64 * B.r()),
          len = 25 + B.r() * 70,
          bow = (B.r() - 0.5) * 5;
        B.stroke(B.D, gx, gy, gx + len / 2, gy + bow, 0.15, 0.75);
        B.stroke(B.D, gx + len / 2, gy + bow, gx + len, gy, 0.75, 0.1);
      }
      if (B.r() < 0.55) {
        // a knot, with the grain parting round it
        const kx = B.r() * U,
          ky = y + h * 0.5;
        B.stroke(B.D, kx - 2, ky, kx + 2, ky, 1.8, 1.8);
        for (const q of [-1, 1]) {
          B.stroke(B.D, kx - 15, ky + q * 1.5, kx, ky + q * h * 0.26, 0.2, 0.7);
          B.stroke(B.D, kx, ky + q * h * 0.26, kx + 15, ky + q * 1.5, 0.7, 0.2);
        }
      }
      if (B.r() < 0.6) {
        const lx = B.r() * U;
        B.stroke(B.L, lx, y + h * 0.84, lx + 30 + B.r() * 50, y + h * 0.84, 0.9, 0.3);
      }
      y += h;
    }
  },
  // planed wood, for furniture: grain running one way, a knot or two, no joints
  grain(B, v) {
    const n = noiseField(B.px, 3, 61 + v),
      m = noiseField(B.px, 9, 63 + v);
    B.each((x, y, i) => {
      const q = ((y + (n[i] - 0.5) * 26 + (m[i] - 0.5) * 5) / U) * 7,
        f = q - Math.floor(q);
      B.T[i] = f < 0.22 ? 0.4 : f > 0.8 ? 0.6 : 0.5;
    });
    for (let g = 0; g < 30; g++) {
      const x = B.r() * U,
        y = B.r() * U,
        l = 30 + B.r() * 70,
        bow = (B.r() - 0.5) * 7;
      B.stroke(B.D, x, y, x + l / 2, y + bow, 0.1, 0.75);
      B.stroke(B.D, x + l / 2, y + bow, x + l, y, 0.75, 0.1);
    }
    for (let k = 0; k < 2; k++) {
      const x = B.r() * U,
        y = B.r() * U;
      B.stroke(B.D, x - 3, y, x + 3, y, 2, 2);
      for (const q of [-1, 1])
        B.stroke(B.D, x - 16, y + q * 2, x, y + q * 7, 0.2, 0.8), B.stroke(B.D, x, y + q * 7, x + 16, y + q * 2, 0.8, 0.2);
    }
  },
  // logs laid one on another, each the whole length of the wall: lit along the top, the round of its belly in shade,
  // moss and mud packed between, bark in long strokes and a knot here and there
  logs(B, v) {
    const rows = V3(v, 6, 5, 7),
      n = noiseField(B.px, 3, 5 + rows),
      m = noiseField(B.px, 12, 9),
      hs = [],
      top = [];
    let tot = 0;
    for (let i = 0; i < rows; i++) hs.push(1 + (B.r() - 0.5) * 0.25), (tot += hs[i]);
    for (let i = 0, y = 0; i < rows; i++) (hs[i] *= U / tot), top.push(y), (y += hs[i]);
    B.each((x, y, i) => {
      const yy = (y + (n[i] - 0.5) * 5 + (m[i] - 0.5) * 1.6 + U) % U;
      let r = rows - 1;
      while (r > 0 && yy < top[r]) r--;
      const f = (yy - top[r]) / hs[r];
      B.J[i] = Math.min(REACH, Math.min(f, 1 - f) * hs[r] - 1.7);
      B.T[i] = f < 0.26 ? 0.16 : f < 0.7 ? 0.5 : 0.78;
    });
    for (let i = 0; i < rows; i++) {
      for (let g = 0; g < 6; g++) {
        const x = B.r() * U,
          gy = top[i] + hs[i] * (0.25 + 0.55 * B.r()),
          l = 18 + B.r() * 40;
        B.stroke(B.D, x, gy, x + l, gy + (B.r() - 0.5) * 2, 0.9, 0.2);
      }
      if (B.r() < 0.6) B.spot(B.D, B.r() * U, top[i] + hs[i] * 0.52, 2.6);
    }
  },
  // thatch: straws in combed layers, each layer's ragged lip shading the one below
  thatch(B, v) {
    const layers = V3(v, 4, 3, 5),
      h = U / layers,
      rag = noiseField(B.px, 32, 5),
      sl = noiseField(B.px, 6, 6);
    B.each((x, y, i) => {
      const f = ((((y + (rag[i] - 0.5) * 12 + (sl[i] - 0.5) * 10) / h) % 1) + 1) % 1;
      B.J[i] = Math.min(REACH, Math.min(f, 1 - f) * h - 1.6 + (rag[i] - 0.5) * 3);
      B.T[i] = f > 0.76 ? 0.2 : f > 0.4 ? 0.5 : 0.68;
    });
    for (let k = 0; k < V3(v, 210, 160, 260); k++) {
      const x = B.r() * U,
        y = B.r() * U,
        l = 10 + B.r() * 22,
        lean = (B.r() - 0.5) * 5;
      B.stroke(B.r() < 0.55 ? B.D : B.L, x, y, x + lean, y + l, 0.85, 0.15);
    }
  },
  // roof tiles: rows of rounded scales lapping one another, each its own tone, lit at the shoulder
  tiles(B, v) {
    scales(B, V3(v, 7, 6, 8), V3(v, 7, 6, 8), 0.5, 0.36);
  },
  // wooden shingles: short boards in staggered rows, split and weathered
  shingle(B, v) {
    const rows = V3(v, 7, 6, 8),
      per = V3(v, 6, 5, 7);
    courses(B, rows, per, {
      vary: 0.1,
      jag: 0.5,
      cut: 0.4,
      wob: 1,
      gap: 1.2,
      rad: 1,
      lip: 0.25,
      tone: (c, fy) => tones(c.tone, 0.34) - (fy > 0.8 ? 0.16 : 0),
    });
    for (let i = 0; i < rows * per * 0.9; i++) {
      const x = B.r() * U,
        y = (Math.floor(B.r() * rows) + 0.12) * (U / rows);
      B.stroke(B.D, x, y, x + (B.r() - 0.5) * 2, y + (U / rows) * (0.3 + B.r() * 0.4), 0.8, 0.15);
    }
  },
  // cloth: flat colour with a few long soft creases and stitches
  cloth(B, v) {
    const n = noiseField(B.px, 4, 11 + v);
    B.each((x, y, i) => (B.T[i] = n[i] > 0.62 ? 0.62 : n[i] < 0.36 ? 0.38 : 0.5));
    for (let i = 0; i < V3(v, 7, 10, 5); i++) {
      const x = B.r() * U,
        y = B.r() * U;
      B.stroke(B.D, x, y, x + (B.r() - 0.5) * 16, y + 26 + B.r() * 40, 0.2, 1.1);
    }
  },
  // plaster or daub: flat, with a few patches of another tone, trowel marks and hairline cracks
  plaster(B, v) {
    const n = noiseField(B.px, 5, 21 + v),
      m = noiseField(B.px, 19, 23 + v);
    B.each((x, y, i) => {
      const q = n[i] * 0.8 + m[i] * 0.2;
      B.T[i] = q > 0.66 ? 0.6 : q < 0.33 ? 0.38 : 0.5;
    });
    for (let i = 0; i < V3(v, 3, 5, 1); i++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 9, 5, 0.9, 1.5);
    for (let i = 0; i < 12; i++) {
      const x = B.r() * U,
        y = B.r() * U;
      B.stroke(i % 3 ? B.D : B.L, x, y, x + 5 + B.r() * 12, y + (B.r() - 0.5) * 3, 0.7, 0.1);
    }
  },
  // adobe: hand-smoothed mud flecked with straw, a mud brick showing here and there
  adobe(B, v) {
    MAKERS.plaster(B, v);
    for (let k = 0; k < 90; k++) {
      const x = B.r() * U,
        y = B.r() * U,
        a = B.r() * 6.3,
        l = 2.5 + B.r() * 4;
      B.stroke(B.r() < 0.5 ? B.L : B.D, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.75, 0.4);
    }
  },
  // cobbles: rounded stones set close, each with its crescent of light
  cobble(B, v) {
    setStones(B, V3(v, 7, 6, 8), 0.6, 1.7, 0.62, true);
  },
  // packed dirt: patches trodden and loose, a few pebbles
  dirt(B, v) {
    const n = noiseField(B.px, 5, 31 + v),
      m = noiseField(B.px, 21, 33 + v);
    B.each((x, y, i) => {
      const q = n[i] * 0.65 + m[i] * 0.35;
      B.T[i] = q > 0.6 ? 0.62 : q < 0.4 ? 0.36 : 0.5;
    });
    for (let k = 0; k < V3(v, 26, 18, 40); k++) {
      const x = B.r() * U,
        y = B.r() * U,
        w = 1.4 + B.r() * 2.4;
      B.stroke(B.D, x, y - 1, x + w, y - 1, w, w * 0.8);
      B.stroke(B.L, x, y, x + w, y, w * 0.9, w * 0.7);
    }
  },
  // bark: long ridges splitting and joining, with dark clefts between
  bark(B, v) {
    const n = V3(v, 9, 7, 12),
      w1 = noiseField(B.px, 5, 41 + v),
      w2 = noiseField(B.px, 12, 43 + v);
    B.each((x, y, i) => {
      const q = (((((x + (w1[i] - 0.5) * 46 + (w2[i] - 0.5) * 12) / U) * n) % 1) + 1) % 1,
        d = (Math.min(q, 1 - q) * U) / n;
      B.J[i] = Math.min(REACH, d - 1.4 - (w2[i] - 0.4) * 4);
      B.T[i] = q < 0.32 ? 0.7 : q < 0.7 ? 0.5 : 0.28;
    });
    for (let i = 0; i < 18; i++) {
      const x = B.r() * U,
        y = B.r() * U;
      B.stroke(B.D, x, y, x + 8 + B.r() * 9, y + (B.r() - 0.5) * 5, 1.2, 0.3);
    }
  },
  // living rock: broad planes of a few tones, cracks between some, chips along them
  rock(B, v) {
    const at = stones(B.px, V3(v, 4, 3, 5), B.r, 0.95),
      n = noiseField(B.px, 14, 47 + v);
    B.each((x, y, i) => {
      const c = at(x / B.k - 0.5, y / B.k - 0.5),
        d = ((c.d2 - c.d1) * B.k) / 2 + (n[i] - 0.5) * 3;
      B.T[i] = tones(c.b, 0.3);
      if (c.b > 0.45) B.J[i] = Math.min(REACH, d - 0.9);
      B.L[i] = Math.min(1.2 - Math.abs(d - 3), (c.dy * B.k) / 6, c.b * 5 - 2.5);
    });
    for (let i = 0; i < 9; i++) B.crack(B.D, B.r() * U, B.r() * U, B.r() * 6.3, 11, 5, 1.6, 1.1);
  },
  // hammered iron and bronze: a few dents and scratches
  metal(B) {
    for (let i = 0; i < 26; i++) {
      const x = B.r() * U,
        y = B.r() * U,
        a = B.r() * 6.3;
      B.stroke(i % 2 ? B.D : B.L, x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 0.8, 0.2);
    }
  },
  // fish-scale shell and coral crust for drowned places
  shell(B, v) {
    scales(B, V3(v, 5, 4, 6), V3(v, 5, 4, 6), 0.5, 0.5);
  },
};
// Rows of round-ended scales, each lapping the row below: roof tiles and shells.
function scales(B, rows, per, round, k) {
  const h = U / rows,
    w = U / per,
    tone = [];
  for (let i = 0; i < rows * per; i++) tone.push(B.r());
  B.each((x, y, i) => {
    // rows hang downward (v falls): the scale whose rounded tip covers this point, looking at the row above first
    const yy = U - y;
    let row = Math.floor(yy / h),
      best = null;
    for (const q of [row - 1, row]) {
      const off = (((q % 2) + 2) % 2) * 0.5,
        cx = Math.floor(x / w - off),
        fx = (x / w - off - cx - 0.5) * w,
        fy = yy - q * h, // from the top of this scale's own row, down to 1.3 rows
        tip = h * 1.36,
        rad = w * 0.5,
        cy = tip - rad * (0.6 + round * 0.4),
        d = fy < cy ? Math.min(rad - Math.abs(fx), tip) : rad - Math.hypot(fx, (fy - cy) * (rad / (tip - cy)));
      if (d > 0 || q === row) {
        best = {
          d,
          fx,
          fy,
          t: tone[((((q % rows) + rows) % rows) * per + (((cx % per) + per) % per)) | 0],
          side: rad - Math.abs(fx),
          cy,
          tip,
          rad,
        };
        if (d > 0) break;
      }
    }
    B.J[i] = Math.min(REACH, best.d - 1.3);
    B.T[i] = tones(best.t, k) - (best.fy < h * 0.42 ? 0.2 : 0);
    B.L[i] = Math.min(1.4 - Math.abs(best.d - 3.6), best.fx * -0.4 - 0.5, best.fy - h * 0.62);
  });
}
const SURF = {};
// A surface's texture by name, in one of three variants (v: 0, 1, 2: other sizes of block, plank or tile, another
// seed), at the quality's size.
function surface(name, v) {
  if (!MAKERS[name]) return null;
  v = Math.abs(v | 0) % 3;
  const px = Q.texPx || 128,
    key = name + ':' + v + ':' + px;
  if (SURF[key]) return SURF[key];
  const B = board(px, name.charCodeAt(0) * 101 + name.length * 977 + v * 7919);
  MAKERS[name](B, v);
  const t = B.tex();
  t.dispose = () => {}; // shared by every build
  return (SURF[key] = t);
}
/* Leaves for a crown (CEL_LEAF): r is a field of overlapping leaves, highest in the middle of each, so that the edge of
   the light across a crown breaks into leaf shapes. kind: 'broad', 'small', 'needle'. */
function leaves(kind) {
  const px = Math.min(256, (Q.texPx || 128) * 2),
    key = 'leaf:' + kind + ':' + px;
  if (SURF[key]) return SURF[key];
  const r = rnd(kind.length * 331),
    N = px * px,
    f = new Float32Array(N),
    big = noiseField(px, 6, 71),
    n = { broad: 150, small: 330, needle: 420 }[kind] || 200,
    len = ({ broad: 26, small: 15, needle: 30 }[kind] / 256) * px,
    wid = ({ broad: 0.42, small: 0.5, needle: 0.13 }[kind] || 0.4) * len;
  for (let k = 0; k < n; k++) {
    const x = r() * px,
      y = r() * px,
      a = kind === 'needle' ? -Math.PI / 2 + (r() - 0.5) * 1.5 : -Math.PI / 2 + (r() - 0.5) * 2.6,
      c = Math.cos(a),
      s = Math.sin(a),
      h = 0.3 + r() * 0.6,
      m = Math.ceil(len);
    for (let j = -m; j <= m; j++)
      for (let i = -m; i <= m; i++) {
        const u = (i * c + j * s) / len + 0.5, // along the leaf
          w = (-i * s + j * c) / wid;
        if (u < 0 || u > 1) continue;
        const half = Math.sin(Math.PI * Math.pow(u, 0.8)) * 0.5; // pointed at both ends, widest near the stalk
        if (Math.abs(w) > half) continue;
        const q = (((Math.round(y + j) % px) + px) % px) * px + (((Math.round(x + i) % px) + px) % px),
          v = h + 0.16 * (1 - Math.abs(w) / Math.max(half, 0.01)) - 0.12 * u;
        if (v > f[q] || r() < 0) f[q] = v;
      }
  }
  const d = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) {
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = toByte((f[i] || 0.15) * 0.8 + (big[i] - 0.5) * 0.35 + 0.02);
    d[i * 4 + 3] = 255;
  }
  const t = dataTexture(d, px);
  t.dispose = () => {};
  return (SURF[key] = t);
}
const SURFACES = Object.keys(MAKERS);
export { surface, leaves, SURFACES, warmSurfaces };
export { rnd, noiseField, stones, dataTexture, toByte, board, courses, heights, tones, U as UNITS, REACH };
// Make every surface ahead of need, one at a time when the page is idle, so the first town seen does not wait for its
// textures (each takes up to a few tens of milliseconds at High's size).
function warmSurfaces() {
  const todo = [];
  for (const n of SURFACES) for (const v of [0, 1, 2]) todo.push([n, v]);
  const next = () => {
    const job = todo.shift();
    if (!job) return;
    surface(job[0], job[1]);
    (window.requestIdleCallback || ((f) => setTimeout(f, 80)))(next);
  };
  setTimeout(next, 1500);
}
if (typeof window !== 'undefined') window.__paint = { surface, SURFACES, SURF };
