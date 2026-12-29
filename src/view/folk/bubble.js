/* Glass with a garden behind it (commission 15), for the dome people: bubbles of triangles, and flat glazing. What stands
   inside is painted, not built: the shader looks through the pane, along the eye's own line, and finds leaves at three depths, so the
   garden moves behind the bars as one walks past. At night the leaves are lit from within.
     bubble(rx, ry, rz, cut, detail, foot, tall)   a ball of triangles, cut off level at `cut` (-1 the whole ball, 0 half), its garden
                                                   standing at the height `foot` (of the town) and about `tall` metres high
     bubbleMat(flat)   its material; flat: for panes in a wall or a roof, whose bars are laid out by the metre
   The colour given with a piece is that of its leaves. */
import * as THREE from 'three';
import { celMat, patch } from '../cel.js';
import { NIGHT } from '../houseparts.js';
import { raw } from '../kit.js';
import { Q } from '../quality.js';

// In the texture coordinates: which corner of its triangle a point is (the parts after the comma), foot and height (before it).
function bubble(rx, ry, rz, cut, detail, foot, tall) {
  const g = new THREE.IcosahedronGeometry(1, detail),
    p = g.attributes.position.array,
    pos = [],
    nor = [],
    uv = [],
    F = Math.max(0, Math.min(60, Math.round(foot))),
    H = Math.max(1, Math.min(60, Math.round(tall)));
  for (let i = 0; i < p.length; i += 9) {
    if (Math.max(p[i + 1], p[i + 4], p[i + 7]) <= cut + 0.02) continue;
    for (let k = 0; k < 3; k++) {
      const x = p[i + k * 3],
        y = Math.max(cut, p[i + k * 3 + 1]),
        z = p[i + k * 3 + 2],
        // (points pulled up to the cut go out to where the ball is at that height)
        q = Math.hypot(x, z) || 1,
        out = y > p[i + k * 3 + 1] ? Math.sqrt(Math.max(0, 1 - cut * cut)) / q : 1;
      pos.push(x * out * rx, y * ry, z * out * rz);
      const n = [(x * out) / rx, y / ry, (z * out) / rz],
        l = Math.hypot(...n) || 1;
      nor.push(n[0] / l, n[1] / l, n[2] / l);
      uv.push(F + (k === 1 ? 0.98 : 0.02), H + (k === 2 ? 0.98 : 0.02));
    }
  }
  g.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return raw(out);
}
const MATS = {};
function bubbleMat(flat) {
  const key = (flat ? 'panes' : 'bubble') + Q.label;
  if (MATS[key]) return MATS[key];
  const m = celMat({ side: flat ? THREE.DoubleSide : THREE.FrontSide }, {}),
    deep = Q.lite || Q.plainFolk ? 1 : 3;
  patch(m, key, (sh) => {
    sh.uniforms.gNight = NIGHT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vPane;\nvarying vec3 vAt, vWay, vOut;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvPane = uv; vAt = position; vWay = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition; vOut = normal;',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vPane; varying vec3 vAt, vWay, vOut; uniform float gNight; vec3 within;
float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec3 leaf = diffuseColor.rgb;
  ${
    flat
      ? `// bars by the metre: a net of triangles
  vec2 q = vec2(vPane.x + vPane.y * 0.577, vPane.y * 1.155) / 1.1, c = fract(q);
  vec3 b = c.x + c.y < 1.0 ? vec3(c, 1.0 - c.x - c.y) : vec3(1.0 - c, c.x + c.y - 1.0);
  float foot = floor(vAt.y / 3.3) * 3.3, tall = 2.6, bar = 0.05;`
      : `vec2 c = clamp((fract(vPane) - 0.02) / 0.96, 0.0, 1.0);
  vec3 b = vec3(c, 1.0 - c.x - c.y);
  float foot = floor(vPane.x), tall = floor(vPane.y), bar = 0.045;`
  }
  float e = min(b.x, min(b.y, b.z)), w = fwidth(${flat ? 'q.x + q.y' : 'e'}) + 1e-5;
  float strut = mix(1.0 - smoothstep(bar - w * 0.7, bar + w * 0.7, e), 0.26, smoothstep(0.7, 2.4, w / bar));
  vec3 d = normalize(vWay), n = normalize(vOut);
  float graze = 1.0 - abs(dot(d, n));
  // the glass: the sky in it, paler where one looks along it, in clear steps
  vec3 air = mix(vec3(0.62, 0.78, 0.82), vec3(0.85, 0.93, 0.95), smoothstep(0.52, 0.56, graze));
  air = mix(air, leaf * 1.5 + 0.12, 0.28);
  within = air; float green = 0.0;
  for (int i = 0; i < ${deep}; i++) {
    vec3 at = vAt + d * (0.5 + float(i) * tall * 0.34);
    float top = foot + tall * (0.3 + 0.75 * soft(at.xz * (2.4 / (tall + 1.5)) + float(i) * 7.3)) + 0.35 * (soft(vec2(at.x + at.z, at.y) * 2.6) - 0.5) * min(tall, 3.0);
    if (at.y < top && at.y > foot - 0.4) {
      float s = soft(vec2(at.x * 1.7 - at.z * 1.7, at.y * 2.4) + float(i) * 3.1);
      within = mix(leaf * (s > 0.62 ? 1.32 : s > 0.36 ? 1.0 : 0.66), air, float(i) * 0.2); green = 1.0;
      break;
    }
  }
  // a pane here and there gives back the sky
  vec2 pane = ${flat ? 'floor(q) + step(1.0, c.x + c.y) * 0.5' : 'floor(n.xz * 5.0 + n.y * 3.0)'};
  float back = step(0.8, hh(pane)) * 0.45 + smoothstep(0.8, 0.84, graze) * 0.4;
  diffuseColor.rgb = mix(within, air * 1.06, min(back, 0.7) * (1.0 - 0.8 * gNight));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.95, 0.93), strut);
  within = mix((green > 0.0 ? within * 1.15 + vec3(0.04, 0.08, 0.02) : leaf * 0.8 + vec3(0.24, 0.3, 0.16)), leaf * 0.25, strut) * smoothstep(0.2, 0.8, gNight);
}`,
      )
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += within * 0.8;`);
  });
  m.dispose = () => {};
  return (MATS[key] = m);
}
export { bubble, bubbleMat };
