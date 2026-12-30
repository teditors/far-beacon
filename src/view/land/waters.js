/* Water in the new land (commission 15): what is drawn on the surface that water.js lays out. It takes the place of the middle of that
   shader; the shape of the surface, the foam's line and the mirrored sky stay as they were.

   - CLEAR AT THE EDGE: one sees the bed through the shallows, with the light playing on it; it closes over with depth.
   - RIPPLES come from the ground's own macro picture, read three times as it drifts: never a repeat, no lines that could be counted.
     They are flat shapes in three tones, and they break up the sky that lies in the water.
   - RAIN opens rings on it and roughens it; a storm raises white caps on deep water. */
import { patch, celMat } from '../cel.js';
import { WIND } from '../kit.js';
import { Q } from '../quality.js';
import { RINGS, soilTextures } from './soil.js';
import { LAND } from './now.js';

const MATS = {};
function lakeMat(far, SKY) {
  const key = (far ? 'far' : 'near') + Q.label;
  if (MATS[key]) return MATS[key];
  const m = celMat({ transparent: true, depthWrite: false }, { ground: true }),
    near = !far,
    hi = near && Q.outline > 2, // the current costs one more reading: High only
    macro = soilTextures().macro;
  m.dispose = () => {};
  return (MATS[key] = patch(m, 'lake-' + key, (sh) => {
    Object.assign(sh.uniforms, { wTime: WIND.time, wSky: SKY, gM: { value: macro }, lRain: LAND.rain, lGale: LAND.gale });
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 wa; attribute float shore; attribute vec3 run; varying vec3 vRun; varying vec3 vWa; varying float vSh; varying vec2 vWp; uniform float wTime, lGale;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWa = wa; vSh = shore; vRun = run; vWp = position.xz;
${far ? '' : 'transformed.y += (sin(position.x * 0.045 + wTime * 0.7) + sin(position.z * 0.06 - wTime * 0.55)) * (0.2 + 0.3 * lGale) * wa.y * (1.0 - wa.z);'}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vWa, vRun; varying float vSh; varying vec2 vWp; uniform float wTime, lRain, lGale; uniform vec3 wSky; uniform sampler2D gM;
${RINGS}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
float ice = smoothstep(0.02, 0.3, vWa.z), calm = 1.0 - ice, tm = wTime * (1.0 + 0.5 * lGale);
vec2 p = vWp;
// ripples: the macro picture read three times over as it drifts, each finer; what is too fine for this distance is left out
float px = max(length(dFdx(p)), length(dFdy(p))), f3 = 1.0 - smoothstep(0.03, 0.14, px);
${
  hi
    ? `// a river's go with its current: two pictures carried down it by turns, each let go of while the other is seen
float ph = fract(wTime * 0.21), pk = abs(ph * 2.0 - 1.0);
vec2 go = vRun.xy * 4.76 * (1.0 + 0.3 * lGale), pa = p - go * ph, pb = p - go * fract(ph + 0.5);`
    : ''
}
vec4 r1 = texture2D(gM, p / 47.0 + tm * vec2(0.0035, 0.002)), r2 = texture2D(gM, p.yx / 19.0 + tm * vec2(-0.0075, 0.006)); // (the finest only where it can be seen: open water fills the picture)
vec4 r3 = r2; if (f3 > 0.0) r3 = ${hi ? 'mix(texture2D(gM, pa / 6.7 + tm * vec2(0.021, -0.017) * 0.6 + r2.rg * 0.12), texture2D(gM, pb / 6.7 + 0.37 + tm * vec2(0.021, -0.017) * 0.6 + r2.rg * 0.12), pk)' : 'texture2D(gM, p / 6.7 + tm * vec2(0.021, -0.017) + r2.rg * 0.12)'};
${hi ? 'r3 = (r3 - 0.5) * (1.0 + 1.4 * pk * (1.0 - pk)) + 0.5; // (two pictures laid over each other are paler than one)' : ''}
float f2 = 1.0 - smoothstep(0.12, 0.5, px);
float rip = ((r1.g - 0.5) * 0.55 + (r2.a - 0.5) * 0.75 * f2 + (r3.g - 0.5) * 0.85 * f3) * calm * (1.0 + 0.6 * lGale);
// the depths: the bed shows through at the edge, and closes over
float in_ = max(vSh, 0.0) + rip * 1.1;
float clear = 1.0 - smoothstep(0.2, 4.2, in_);
float d1 = cutS(1.1, in_), d2 = cutS(2.6, in_), d3 = cutS(0.55, vWa.y + rip * 0.2);
diffuseColor.rgb *= mix(1.34, 1.0, d1 * 0.5 + d2 * 0.5) * mix(1.0, 0.76, d3);
diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.84, 1.1, 1.0), diffuseColor.rgb, d2);
diffuseColor.a = mix(mix(0.3, 0.6, d1), mix(0.8, 0.95, d3), d2);
diffuseColor.a = mix(diffuseColor.a, 1.0, ice);
// flat shapes: the back of a ripple a shade darker, its face a shade lighter
float hi = cutS(0.115, rip), lo = 1.0 - cutS(-0.1, rip);
diffuseColor.rgb *= 1.0 + 0.1 * hi - 0.1 * lo;
// light playing on the bed of the shallows
float net = abs(r3.g - r3.a + (r2.g - 0.5) * 0.3);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + 0.04, (1.0 - cutS(0.022, net)) * clear * f3 * calm * 0.7);
diffuseColor.a = max(diffuseColor.a, (1.0 - cutS(0.022, net)) * clear * f3 * calm * 0.6);
// how squarely one looks down into it, and so how much of the sky lies in it, broken up by the ripples
float look = abs(dot(normalize(vViewPosition), normalize(vNormal)));
float mir = 0.3 * cutS(0.0, 0.33 + rip * 0.8 - look) + 0.3 * cutS(0.0, 0.15 + rip * 0.45 - look);
mir *= 1.0 - ice * 0.75;
if (ice > 0.02) {
  // ice, laid down smooth: clear dark blue where it is thin over deep water, white where it is thick or old; long fine cracks, bubbles
  // frozen in, and snow blown over it in drifts
  float drift = (r1.g - 0.5) * 2.4 + (texture2D(gM, p / 61.0 + 0.3).r - 0.5) * 2.2 + 0.7 * (1.0 - smoothstep(0.0, 3.5, vSh)) - 0.12;
  vec4 s1 = texture2D(gM, p / 83.0), s2 = texture2D(gM, p / 21.0 + 0.41), s3 = texture2D(gM, p / 7.3);
  float thick = s1.a * 0.7 + s2.g * 0.3;
  vec3 iced = mix(vec3(0.2, 0.36, 0.48), vec3(0.42, 0.58, 0.7), cutS(0.47, thick));
  iced = mix(iced, vec3(0.6, 0.73, 0.82), cutS(0.6, thick));
  float c1 = abs(s1.r - 0.5 + (s2.a - 0.5) * 0.16), c2 = abs(s2.r - 0.52 + (s3.a - 0.5) * 0.1);
  float crack = max(1.0 - smoothstep(0.0022, 0.0045 + px * 0.012, c1), (1.0 - smoothstep(0.005, 0.01 + px * 0.05, c2)) * 0.7 * f2);
  iced = mix(iced, vec3(0.8, 0.88, 0.94), crack * 0.75);
  iced = mix(iced, vec3(0.62, 0.74, 0.82), cutS(0.74, s3.g) * f3 * 0.6);
  float dr = drift + (s3.g - 0.5) * 0.25 * f3;
  iced = mix(iced, vec3(0.56, 0.65, 0.78), cutS(0.2, dr));
  iced = mix(iced, vec3(0.73, 0.79, 0.87), cutS(0.27, dr));
  diffuseColor.rgb = mix(diffuseColor.rgb, iced, ice);
  mir *= 1.0 - ice * cutS(0.2, dr);
}
// the shore: a thin broken line of foam, and on wide water a second one washing in; white caps in a gale
float foam = 0.0, quick = length(vRun.xy) + vRun.z;
if (vSh < 3.2) {
float sh0 = vSh + (r2.g - 0.5) * 0.5 + (r3.g - 0.5) * 0.35 * f3 + 0.07 * sin(tm * 0.8 + p.x * 0.3 + p.y * 0.2);
foam = (1.0 - cutS(0.16, sh0)) * calm * (0.55 + 0.45 * cutS(0.46, r3.a));
float wash = 1.5 + 0.7 * sin(tm * 0.6 + p.x * 0.09 + p.y * 0.07);
foam = max(foam, (1.0 - cutS(0.11, abs(sh0 - wash) + 0.16 * r3.a)) * smoothstep(0.1, 0.5, vWa.y) * f2 * calm);
}
if (lGale > 0.01) foam = max(foam, cutS(0.235 - 0.03 * lGale, rip) * step(0.25, vWa.y) * lGale * f2 * 0.8);
// white where it hurries, and under a fall
if (quick > 0.5) foam = max(foam, cutS(0.71 - 0.13 * length(vRun.xy) - 0.3 * vRun.z - 0.35 * smoothstep(0.6, 1.0, vRun.z), r3.a * 0.6 + r3.g * 0.4) * smoothstep(0.55, 0.9, quick) * calm * max(f3, 0.6 * vRun.z));
diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.8, 0.86, 0.9), vec3(1.25, 1.28, 1.3), smoothstep(0.2, 0.7, vRun.z)), foam * 0.85);
diffuseColor.a = max(diffuseColor.a, foam * 0.9);
mir *= 1.0 - foam;
${near ? 'if (lRain > 0.02 && calm > 0.5) { float rg = rings(p, wTime) * lRain * f3; diffuseColor.rgb = mix(diffuseColor.rgb, wSky * 1.3 + 0.06, rg * 0.6); diffuseColor.a = max(diffuseColor.a, rg * 0.7); }' : ''}
diffuseColor.a *= cutS(0.09, vWa.x);`,
      )
      .replace(
        '#include <fog_fragment>',
        `gl_FragColor.rgb = mix(gl_FragColor.rgb, wSky, mir * calm);
gl_FragColor.a = max(gl_FragColor.a, mir * step(0.09, vWa.x));
// the sun's road: bright shapes where the ripples would throw it back
#if NUM_DIR_LIGHTS > 0
{
  vec3 up = normalize(vNormal), n2 = normalize(up + (viewMatrix * vec4(r3.g - r3.a, 0.0, r3.r - 0.5, 0.0)).xyz * 0.22 * f3 + (viewMatrix * vec4(r2.g - 0.5, 0.0, r2.a - 0.5, 0.0)).xyz * 0.2);
  float sp = dot(n2, normalize(directionalLights[0].direction + normalize(vViewPosition)));
  float gl = cutS(0.9955, sp) * calm * f2 * (1.0 - lRain);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, min(vec3(1.0), directionalLights[0].color * 1.4 + 0.2), gl * 0.85);
  gl_FragColor.a = max(gl_FragColor.a, gl * step(0.09, vWa.x));
}
#endif
#include <fog_fragment>`,
      );
  }));
}
export { lakeMat };
