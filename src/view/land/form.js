/* The shape of the land (commission 15), laid over the plain hills of terrain.js: what makes one hill different from the next.
   Only the drawn height changes. What can be walked, seen or stood on is the rules' own and knows nothing of this.

   - GULLIES run down the slopes, branching; between them stand spurs.
   - LEDGES: high ground rises in steps, with a face of rock between one and the next: low crags in a green land, tall mesas in a
     hot one.
   - HOLLOWS and knolls on level ground, a stride or two deep.
   - DUNES and snow drifts: long ridges with a gentle side to the wind and a steep one away from it.
   - HUMMOCKS where it is wet; long swells on the steppe.
   Everything comes from noise that repeats with the world, so there is no seam anywhere. */
import { countryOf, rowOf } from './country.js';
import { clamp, smooth } from '../ctx.js';

// how much of each a climate has: ledges, how tall a step is (m), gullies (m deep), knolls (m), dunes (m), hummocks (m)
const FORMS = {
  temperate: { ledge: 0.75, step: 8, gully: 9, knoll: 2.2, dune: 0, hum: 0 },
  wet: { ledge: 0.45, step: 6, gully: 7, knoll: 1.6, dune: 0, hum: 0.9 },
  steppe: { ledge: 0.35, step: 10, gully: 6, knoll: 3.4, dune: 0, hum: 0 },
  hot: { ledge: 1, step: 14, gully: 8, knoll: 0.8, dune: 2.6, hum: 0 },
  ashen: { ledge: 0.8, step: 7, gully: 12, knoll: 2.4, dune: 0, hum: 0.5 },
  cold: { ledge: 0.7, step: 11, gully: 10, knoll: 1.2, dune: 1.3, hum: 0 },
  salt: { ledge: 1, step: 13, gully: 4, knoll: 0.3, dune: 0, hum: 0 },
  moor: { ledge: 0.5, step: 7, gully: 9, knoll: 3.8, dune: 0, hum: 0.7 },
  taiga: { ledge: 0.7, step: 8, gully: 10, knoll: 2.4, dune: 0.3, hum: 0 },
};
const KEYS = ['ledge', 'step', 'gully', 'knoll', 'dune', 'hum'];

/* o: { land, EW, noise(per, salt), field(grid, ease) } from terrain.js. Returns form(x, z, l, h): the shaped height at a point whose
   level is l and plain height h. */
function* landForm({ land, EW, noise, field }) {
  const n = EW * EW,
    blur = (g, B) => {
      const t = new Float32Array(n),
        out = new Float32Array(n);
      for (let y = 0; y < EW; y++)
        for (let x = 0; x < EW; x++) {
          let a = 0;
          for (let i = -B; i <= B; i++) a += g[y * EW + clamp(x + i, 0, EW - 1)];
          t[y * EW + x] = a / (2 * B + 1);
        }
      for (let y = 0; y < EW; y++)
        for (let x = 0; x < EW; x++) {
          let a = 0;
          for (let i = -B; i <= B; i++) a += t[clamp(y + i, 0, EW - 1) * EW + x];
          out[y * EW + x] = a / (2 * B + 1);
        }
      return out;
    },
    kinds = land.biomes.map((b) => rowOf(FORMS, countryOf(b))),
    one = kinds.every((k) => k === kinds[0]),
    P = {};
  for (const k of KEYS) {
    if (one) {
      const v = kinds[0][k];
      P[k] = () => v;
      continue;
    }
    P[k] = field(
      blur(
        Float32Array.from(land.biome, (b) => kinds[b][k]),
        3,
      ),
      false,
    );
    yield;
  }
  // roads keep to easy ground, and at the edge of the drawn land the shape eases back into what lies beyond it (farland.js)
  const calmG = new Float32Array(n);
  for (let e = 0; e < n; e++) {
    const x = e % EW,
      y = Math.floor(e / EW),
      edge = Math.min(x, y, EW - 1 - x, EW - 1 - y);
    calmG[e] = Math.min(land.road[e] ? 0.12 : 1, clamp((edge - 1) / 4, 0, 1));
  }
  const calm = field(calmG, true);
  yield;
  const warp1 = noise(17, 11),
    warp2 = noise(17, 12),
    g1 = noise(8, 13),
    g2 = noise(21, 14),
    kn = noise(19, 15),
    hu = noise(118, 16),
    du = noise(9, 17),
    where = noise(5, 18);
  return (x, z, l, h) => {
    const c = calm(x, z);
    if (c <= 0) return h;
    const wx = (warp1(x, z) - 0.5) * 46,
      wz = (warp2(x, z) - 0.5) * 46,
      hill = smooth(clamp((l - 0.25) / 0.7, 0, 1)),
      flat = 1 - hill;
    let y = h;
    // gullies: the creases of a warped noise, deepest on the flanks
    const gd = P.gully(x, z);
    if (hill > 0.02) {
      const a = 1 - Math.abs(2 * g1(x + wx, z + wz) - 1),
        b = 1 - Math.abs(2 * g2(x + wx * 0.7, z + wz * 0.7) - 1),
        top = 1 - 0.55 * clamp((l - 1.3) / 0.7, 0, 1);
      y -=
        gd *
        c *
        hill *
        top *
        (Math.pow(clamp((a - 0.62) / 0.38, 0, 1), 1.6) + 0.42 * Math.pow(clamp((b - 0.6) / 0.4, 0, 1), 1.5));
      y += gd * 0.3 * c * hill * top;
    }
    // ledges
    const w = l > 0.1 ? P.ledge(x, z) * c * smooth(clamp((l - 0.35 + 0.5 * (where(x, z) - 0.5)) / 0.45, 0, 1)) : 0;
    if (w > 0.02) {
      const st = P.step(x, z),
        t = (y + 9 * (g1(x * 1.0 + 31, z) - 0.5) + 2.2 * (kn(x, z) - 0.5)) / st,
        f = t - Math.floor(t),
        s = smooth(clamp((f - 0.5) / 0.42, 0, 1));
      y += (s - f) * st * w * 0.92;
    }
    if (flat > 0.02) {
      y += (kn(x + wx * 0.4, z + wz * 0.4) - 0.5) * 2 * P.knoll(x, z) * c * flat;
      const d = P.dune(x, z);
      if (d > 0.05) {
        // long ridges across the wind, bent, and dying out here and there
        const u = (x * 0.86 + z * 0.5 + (du(x, z) - 0.5) * 95 + wx * 0.35) / 41,
          f = u - Math.floor(u),
          shape = f < 0.72 ? smooth(f / 0.72) : 1 - smooth((f - 0.72) / 0.28);
        y += shape * d * 1.5 * c * flat * clamp((du(z * 0.8 + 90, x * 0.8) - 0.32) * 3.2, 0, 1);
      }
    }
    const hm = P.hum(x, z);
    if (hm > 0.05) y += (hu(x, z) - 0.35) * hm * c;
    return y;
  };
}
export { landForm, FORMS };
