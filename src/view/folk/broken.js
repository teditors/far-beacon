/* The two surfaces of the curve-builders, and the one of the finders (commission 15), painted by the shader so that a whole roof is one plain shape:
     tileMat()   broken tile set in white: no two pieces alike, every piece a shade of its own, one here and there of another colour
     patchMat()  boards and signs nailed over one another (the finders)
     combMat()   soft stone full of long holes, row over row, some of them lit at night. A piece says itself, in its texture
                 coordinates, how many holes there are round it and up it (`comb` below makes such a shape)
   Both know how far off they are: where a piece would be smaller than a point of the screen it fades into the mean of them all, so
   that nothing crawls. The colour given with a part is the one the surface is made around. */
import * as THREE from 'three';
import { celMat, patch } from '../cel.js';
import { NIGHT } from '../houseparts.js';
import { raw } from '../kit.js';
import { Q } from '../quality.js';
import { grid } from '../shape.js';

const HASH = 'float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }';
const MATS = {};
function made(key, body, o) {
  key += Q.label;
  if (MATS[key]) return MATS[key];
  const m = celMat({ side: THREE.DoubleSide }, {});
  patch(m, key, (sh) => {
    sh.uniforms.bNight = NIGHT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPiece;\nvarying vec3 vAt, vOut;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvPiece = uv; vAt = position; vOut = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vPiece; varying vec3 vAt, vOut; uniform float bNight; vec3 within;\n${HASH}`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\nwithin = vec3(0.0);\n{\n' + body + '\n}')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o || ''));
  });
  m.dispose = () => {};
  return (MATS[key] = m);
}
const tileMat = () =>
  made(
    'broken',
    `  vec3 n = abs(vOut), base = diffuseColor.rgb;
  vec2 p = (n.y > n.x && n.y > n.z ? vAt.xz : n.x > n.z ? vAt.zy : vAt.xy) / 0.3;
  float w = max(length(dFdx(p)), length(dFdy(p))), near = 1.0 - smoothstep(0.3, 0.75, w);
  vec3 mean = mix(base, vec3(0.93, 0.92, 0.88), 0.14);
  if (near > 0.0) {
    vec2 i = floor(p), f = p - i, id = i;
    float a = 9.0, b = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y)), c = g + 0.12 + 0.76 * vec2(hh(i + g), hh(i + g + 57.3)) - f;
      float d = max(abs(c.x) + abs(c.y) * 0.5, abs(c.y) * 1.06 + abs(c.x) * 0.2); // (straight sides: shards, not pebbles)
      if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d;
    }
    float h = hh(id + 3.1), k = hh(id + 9.7);
    vec3 piece = base * (0.8 + 0.4 * h);
    if (k > 0.84) piece = mix(piece, vec3(0.96, 0.94, 0.88), 0.85);
    else if (k < 0.12) piece = mix(base, base.gbr, 0.75) * (0.85 + 0.3 * h);
    float joint = 1.0 - smoothstep(0.05, 0.05 + 0.05 + w * 0.7, b - a);
    diffuseColor.rgb = mix(mean, mix(piece, vec3(0.9, 0.88, 0.82), joint * 0.85), near);
  } else diffuseColor.rgb = mean;`,
  );
// boards, signs and sheets nailed over one another, no two of a size: what the finders build with
const patchMat = () =>
  made(
    'patch',
    `  vec3 n = abs(vOut), base = diffuseColor.rgb;
  vec2 p = n.y > 0.8 ? vAt.xz : vec2(n.x > n.z ? vAt.z : vAt.x, vAt.y / max(0.35, sqrt(1.0 - n.y * n.y)));
  // three layers, each its own size of board; the uppermost that has one here is the one seen
  float w = max(length(dFdx(p)), length(dFdy(p))), near = 1.0 - smoothstep(0.1, 0.3, w), seam = 0.0;
  vec3 c = base;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 s = i == 0 ? vec2(0.85, 1.7) : i == 1 ? vec2(1.35, 0.62) : vec2(0.7, 0.95), q = p / s + fi * vec2(0.37, 0.61);
    q.x += 0.35 * hh(vec2(floor(q.y), fi)); // (rows out of step)
    vec2 id = floor(q), f = fract(q);
    float h = hh(id + fi * 17.0), k = hh(id + 5.3 + fi);
    if (i > 0 && h < 0.52) continue;
    vec2 e = min(f, 1.0 - f) * s;
    float rim = min(e.x, e.y);
    c = k < 0.3 ? base : k < 0.46 ? mix(base.gbr, base, 0.3) : k < 0.62 ? mix(base.brg, base, 0.35) : k < 0.8 ? vec3(dot(base, vec3(0.4))) * vec3(1.15, 1.0, 0.82) : vec3(0.9, 0.86, 0.76);
    c *= 0.82 + 0.34 * h;
    // some are boards, some have a painted band
    if (k > 0.3 && k < 0.7) c *= 1.0 - 0.16 * step(0.82, fract(f.x * s.x / 0.21)) * near;
    else if (k > 0.8) c = mix(c, base, step(abs(f.y - 0.5), 0.14));
    seam = 1.0 - smoothstep(0.022, 0.03 + w * 0.8, rim);
  }
  diffuseColor.rgb = mix(mix(base * 0.95, c, 0.75), mix(c, c * 0.42, seam), near);`,
  );
const combMat = () =>
  made(
    'comb',
    `  vec3 base = diffuseColor.rgb;
  float row = floor(vPiece.y), odd = mod(row, 2.0) * 0.5, w = max(fwidth(vPiece.y), fwidth(vPiece.x));
  vec2 id = vec2(floor(vPiece.x + odd), row), q = vec2(fract(vPiece.x + odd) - 0.5, fract(vPiece.y) - 0.46);
  // a long hole, pointed above, wider below
  float d = length(vec2(q.x / (0.31 - 0.12 * q.y), q.y / 0.37)), e = w * 3.0,
    hole = 1.0 - smoothstep(1.0 - e, 1.0 + e, d), lip = (1.0 - smoothstep(1.28 - e, 1.28 + e, d)) * (1.0 - hole);
  float far = smoothstep(0.22, 0.6, w), lit = step(0.52, hh(id + 4.7));
  vec3 c = mix(base, base * 1.12 + 0.03, lip);
  c = mix(c, base * (q.y > 0.12 ? 0.2 : 0.34), hole);
  diffuseColor.rgb = mix(c, base * 0.74, far);
  within = vec3(1.0, 0.72, 0.36) * mix(hole * lit, 0.13, far) * smoothstep(0.2, 0.8, bNight);`,
    'totalEmissiveRadiance += within * 0.85;',
  );
/* A tall shape with holes in it: rows rings from the top down, at(t, a) giving [x, y, z] for t 0 (top) to 1 and the angle a;
   `round` holes about it and `up` rows of them. */
function comb(rows, cols, at, round, up) {
  const g = grid(rows, cols, false, (r, c) => at(r / (rows - 1), (c / cols) * Math.PI * 2)),
    uv = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) uv.push((c / cols) * round, (1 - r / (rows - 1)) * up);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return raw(g);
}
export { comb, combMat, patchMat, tileMat };
