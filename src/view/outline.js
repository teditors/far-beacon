/* The outer contours (commission 10): a tinted line round people, creatures, buildings and things, as an artist would
   draw them: thickest near, thinner as things stand further off, gone in the distance; never plain black.

   How: the inverted hull. Each outlined model gets a second copy of itself, drawn from the inside and pushed out a
   little along its smoothed normals, in the dark of its own colour leaning toward the look's ink. What shows round the
   edges is the line, also where an arm crosses a body or a hood a face. A line is about a pixel and a half wide and
   never wider than the model allows in metres (cap), so far things have thin lines, then none, and nothing crawls.
   Parts that must have no line of their own (eyes, a mouth, a nose: no lines across faces) are built with ink: 0
   (kit.js). Inner lines, at the corners of parts, are drawn by the model's own material (cel.js).
   Q.outline says what gets one: 1 people and creatures, 2 also buildings and places, 3 also near trees. */
import * as THREE from 'three';
import { idsOf } from './weld.js';
import { Q } from './quality.js';

const outlineOn = (n) => (Q.outline || 0) >= n;

// shared by every outline, set each frame from the look (setOutline)
const U = {
  olW: { value: 1 }, // width, in pixels
  olInk: { value: new THREE.Color(0x2a2a3a) },
  olPx: { value: 0.0025 }, // metres of push per metre of distance for one pixel (from the screen's height)
};
function setOutline(lk, screenH) {
  if (lk) U.olInk.value.setRGB(lk.ink[0], lk.ink[1], lk.ink[2]);
  else U.olInk.value.setHex(0x2a2a3a);
  U.olW.value = 1.1 + (lk ? lk.outline : 0.6) * 0.5;
  // a pixel at one metre: the camera's view is 70 degrees high
  if (screenH) U.olPx.value = (2 * Math.tan((35 * Math.PI) / 180)) / screenH;
}

/* The normals of a model averaged where its parts meet, so the pushed-out copy closes round corners rather than
   splitting at them, and shortened to nothing where a part wants no line (the kit's `ink`). Kept on the geometry. */
function smoothNormals(geo) {
  if (geo.attributes.outN) return geo;
  const p = geo.attributes.position.array,
    n = geo.attributes.normal.array,
    ink = geo.attributes.ink && geo.attributes.ink.array,
    count = p.length / 3,
    at = new Int32Array(count),
    // a number for each point (to half a centimetre); a rare clash only blurs one corner of one line
    used = idsOf(
      count,
      (i) =>
        ((Math.round(p[i * 3] * 400) * 73856093) ^
          (Math.round(p[i * 3 + 1] * 400) * 19349663) ^
          (Math.round(p[i * 3 + 2] * 400) * 83492791)) >>>
        0,
      at,
    ),
    sum = new Float32Array(used * 3);
  for (let i = 0; i < count; i++) {
    const j = at[i] * 3;
    sum[j] += n[i * 3];
    sum[j + 1] += n[i * 3 + 1];
    sum[j + 2] += n[i * 3 + 2];
  }
  const out = new Int8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const j = at[i] * 3;
    let x = sum[j],
      y = sum[j + 1],
      z = sum[j + 2];
    // two sheets back to back cancel out: each point then keeps its own normal
    if (x * x + y * y + z * z < 0.01) (x = n[i * 3]), (y = n[i * 3 + 1]), (z = n[i * 3 + 2]);
    const l = ((ink ? ink[i] : 1) * 127) / (Math.hypot(x, y, z) || 1);
    out[i * 4] = x * l;
    out[i * 4 + 1] = y * l;
    out[i * 4 + 2] = z * l;
  }
  geo.setAttribute('outN', new THREE.BufferAttribute(out, 4, true));
  if (ink) geo.deleteAttribute('ink');
  return geo;
}
/* The outline's material. far: metres beyond which there is no line. cap: the widest it may be, in metres.
   patch(shader): a further change to the vertex shader for models that move (actors.js: their joints), run first. */
const MATS = new Map();
function outlineMat(far, patch, key, cap) {
  cap = cap || 0.03;
  const k = far + ':' + cap + ':' + (key || '');
  if (!patch && MATS.has(k)) return MATS.get(k);
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    if (patch) patch(sh);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 outN;\nuniform float olW;\nuniform float olPx;')
      .replace(
        '#include <project_vertex>',
        `{
  vec4 wp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  wp = instanceMatrix * wp;
#endif
  float dist = length((modelViewMatrix * wp).xyz); // (three gives plain materials no cameraPosition)
  float push = min(olW * olPx * dist, ${cap.toFixed(4)}) * (1.0 - smoothstep(${(far * 0.6).toFixed(1)}, ${far.toFixed(1)}, dist));
  vec3 dir = outN.xyz;
#ifdef OUTLINE_JOINTS
  dir = jointN(dir);
#endif
  transformed += dir * push;
  if (dot(outN.xyz, outN.xyz) < 0.001) transformed = vec3(0.0); // a part without a line has no second copy
}
#include <project_vertex>`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 olInk;')
      .replace(
        '#include <fog_fragment>',
        'gl_FragColor.rgb = mix(diffuseColor.rgb * 0.34, olInk * 0.8, 0.35);\n#include <fog_fragment>',
      );
  };
  m.customProgramCacheKey = () => 'outline' + k;
  m.dispose = () => {}; // shared
  if (!patch) MATS.set(k, m);
  return m;
}

/* Give mesh an outline: a child drawn from the inside with the outline material. For an instanced mesh the child is
   instanced too, sharing the same places and count. Returns the outline mesh, or null when off. */
function addOutline(mesh, level, far, mat, cap) {
  if (!mesh || !outlineOn(level)) return null;
  smoothNormals(mesh.geometry);
  const m = mat || outlineMat(far || 60, null, '', cap);
  let o;
  if (mesh.isInstancedMesh) {
    o = new THREE.InstancedMesh(mesh.geometry, m, 1);
    o.instanceMatrix = mesh.instanceMatrix;
    Object.defineProperty(o, 'count', { get: () => mesh.count, set: () => {} });
  } else o = new THREE.Mesh(mesh.geometry, m);
  o.frustumCulled = mesh.frustumCulled;
  o.userData.outline = true;
  if (!mesh.isInstancedMesh) o.userData.seen = far || 60; // it has no width beyond that, so it is not drawn (scene.js seenOnly)
  o.castShadow = o.receiveShadow = false;
  o.raycast = () => {};
  mesh.add(o);
  return o;
}
export { addOutline, outlineMat, outlineOn, setOutline, smoothNormals, U as OUTLINE };
