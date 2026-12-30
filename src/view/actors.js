/* People and creatures that move (commission 5). Each is one merged model (kit.js) whose parts hang from joints: legs
   and arms swing from hip and shoulder, the head turns, a tail wags, a serpent's body ripples. The joints are worked in
   the vertex shader from a few numbers per actor (its stride's phase, how far the limbs swing, where the head looks),
   so an actor is one draw call however many limbs it has, and moving them costs the processor nothing.
   - Walking: when the rules move someone between two builds of the scene, they walk from where they were drawn to
     where they are, legs swinging, body bobbing, turned the way they go (track / animateActors).
   - Idle: a slow breath, a glance about, and the head turning to watch the traveller when near.
   - Fighting: the creature you fight crouches, lunges at you now and then, and flinches when hurt.
   Joints (bone numbers): 0 body, 1 and 2 the two halves of a gait (left leg and right foreleg, and so on), 3 and 4
   the arms, 5 the head, 6 a tail, 7 a serpent's body, 8 the eyes (on the head, and always bright). */
import * as THREE from 'three';
import { BAR, beatOn, beats } from './folk/beat.js';
import { kit, linesOn } from './kit.js';
import { celMat, patch } from './cel.js';
import { addOutline, outlineMat, outlineOn } from './outline.js';
import { feline } from './themeflag.js';
import { LOOK_SWITCHES, Q, lookOn } from './quality.js';
import { creatureInto, finish } from './creatures.js';
import { eyeOf, furOf } from './catkit.js';
import { catCreature } from './catfoes.js';
import { restOf } from './heights.js';
import { FACE, FACE_AT, dressOf, faceOf, living, personModel, shoulderOf } from './people.js';
import { TOIL, act, carryHeld, holdIn, gait, isPerson, pairUp } from './life.js';
import { V } from './ctx.js';
import { store } from './stores.js';
import { farther } from './coarse.js';

LOOK_SWITCHES.push(['coats', 'Animals: fur, feather and scale, ears and tails that tell']);

/* ---------- the shader ---------- */
const COMMON = (bend, face) => `
attribute float bone;
attribute vec3 pivot;
${bend ? 'attribute vec4 knee;' : ''}
uniform float aPhase;
uniform float aSwing;
uniform float aHead;
uniform float aArm;
uniform float aTail;
uniform float aNod;  // the head and neck bent down, to graze (C12)
uniform vec2 aWing; // how far open wings are, and their beat (C12)
${
  face
    ? `uniform vec4 aOut;   // the arms opened sideways, left and right; the forearms turned in, left and right (C16: life.js)
uniform vec4 aBody;  // the trunk turned, leant aside, stooped; the weight on one leg
uniform vec4 aBend;  // each elbow bent more; the head put aside
uniform vec4 aCloth; // which way hems and cloaks trail, how much they stir, the time
`
    : 'uniform vec3 aMien; // an animal: its ears laid back (-) or pricked (+), its tail up or down, its ears spread (C16)\n'
}uniform vec4 aPose; // sitting, the left arm and the right raised, both bent (C11: people at home)
varying float vGlow;
${face === 2 ? 'varying vec3 vFace; uniform vec3 aShape;' : ''}
vec3 rotX(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rotZ(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
// how far the limb of joint b is swung, and how far its lower half is bent on top of that
vec2 swingOf(float b) {
  float s = sin(aPhase), c = cos(aPhase);
  if (b < 0.5 || b > 4.5) return vec2(0.0);
  if (b < 1.5) return vec2(s * aSwing, aSwing * 1.7 * max(0.0, -c));
  if (b < 2.5) return vec2(-s * aSwing, aSwing * 1.7 * max(0.0, c));
  if (b < 3.5) return vec2(-s * aSwing * 0.8 - aArm - aPose.y, -0.18 - aSwing * (0.5 - 0.35 * s) - aArm * 0.4 - aPose.w);
  return vec2(s * aSwing * 0.8 - aArm - aPose.z, -0.18 - aSwing * (0.5 + 0.35 * s) - aArm * 0.4 - aPose.w);
}
float yawOf(float b) {
  if ((b > 4.5 && b < 5.5) || b > 7.5) return aHead;
  if (b > 5.5 && b < 6.5) return aTail;
  return 0.0;
}
// seated: everything below the hip, skirts and coat tails too, goes forward over the seat and down from the knee
vec2 seat(vec3 p) {
  if (aPose.x < 0.01 || bone > 2.5) return vec2(0.0);
  return vec2(-1.5 * smoothstep(0.96, 0.84, p.y), 1.5 * smoothstep(0.55, 0.43, p.y)) * aPose.x;
}
${
  face
    ? `// how much a point goes with the shoulders: arms and head wholly, the trunk from the waist up
float upper(float y) { return bone > 2.5 ? 1.0 : bone > 0.5 ? 0.0 : smoothstep(0.96, 1.3, y); }
vec3 trunk(vec3 p) {
  float k = upper(position.y);
  if (k > 0.0) {
    p -= vec3(0.0, 1.0, 0.0);
    if (aBody.z != 0.0) p = rotX(p, aBody.z * k);
    if (aBody.y != 0.0) p = rotZ(p, aBody.y * k);
    if (aBody.x != 0.0) p = rotY(p, aBody.x * k);
    p += vec3(0.0, 1.0, 0.0);
  }
  p.x += aBody.w * smoothstep(0.05, 0.95, position.y) * (1.0 - 0.35 * k);
  return p;
}
// what hangs from the waist (and a cloak, from the shoulders) goes out with the leg under it, trails, and stirs
vec3 hang(vec3 p) {
  float h = max(clamp((1.0 - p.y) / 0.9, 0.0, 1.0), clamp((1.36 - p.y) / 1.2, 0.0, 1.0) * smoothstep(-0.12, -0.17, p.z));
  if (h <= 0.0) return p;
  float w = h * h;
  p.z += sin(aPhase) * aSwing * 0.5 * h * clamp(p.x * 9.0, -1.0, 1.0) * step(p.y, 1.0);
  p.xz += aCloth.xy * w;
  p.xz += vec2(sin(aCloth.w * 1.7 + p.y * 5.0 + p.z * 8.0), sin(aCloth.w * 2.1 + p.y * 6.0 + p.x * 9.0)) * aCloth.z * w;
  return p;
}`
    : ''
}
vec3 joint(vec3 p) {
  vec2 st = seat(p);
  if (st.x < 0.0) {
    p = rotX(p - vec3(0.0, 0.49, 0.0), st.y) + vec3(0.0, 0.49, 0.0);
    return rotX(p - vec3(0.0, 0.9, 0.0), st.x) + vec3(0.0, 0.9, 0.0);
  }
  vec2 a = swingOf(bone);
  ${
    face
      ? `bool lArm = bone > 2.5 && bone < 3.5, rArm = bone > 3.5 && bone < 4.5;
  if (lArm) a.y -= aBend.x;
  if (rArm) a.y -= aBend.y;
  if (bone < 0.5) p = hang(p);`
      : ''
  }
  ${bend ? 'if (knee.w > 0.0) p = rotX(p - knee.xyz, a.y * knee.w) + knee.xyz;' : ''}
  ${
    face
      ? `if (knee.w > 0.0) {
    if (lArm) p = rotY(p - knee.xyz, aOut.z * knee.w) + knee.xyz;
    if (rArm) p = rotY(p - knee.xyz, -aOut.w * knee.w) + knee.xyz;
  }`
      : ''
  }
  ${bend && !face ? 'if (knee.w < -0.5) p = rotZ(rotX(p - knee.xyz, aMien.x), -sign(knee.x) * aMien.z) + knee.xyz;' : ''}
  p -= pivot;
  ${face ? '' : 'if (bone > 5.5 && bone < 6.5 && aMien.y != 0.0) p = rotX(p, aMien.y);'}
  if (bone > 6.5 && bone < 7.5) p.x += sin(aPhase * 0.8 + pivot.z * 1.3) * (0.1 + aSwing * 0.4) * pivot.y;
  if (a.x != 0.0) p = rotX(p, a.x);
  if (aNod != 0.0 && ((bone > 4.5 && bone < 5.5) || (bone > 7.5 && bone < 8.5) || bone > 12.5)) p = rotX(p, aNod);
  if (bone > 8.5 && bone < 10.5) {
    float side = bone < 9.5 ? -1.0 : 1.0;
    p.x *= 0.42 + 0.58 * aWing.x; // folded along the back, or spread and beating
    p = rotY(p, side * (1.0 - aWing.x) * 1.45);
    p = rotZ(p, side * (aWing.y * aWing.x - (1.0 - aWing.x) * 0.12));
  }
  float y = yawOf(bone);
  if (y != 0.0) p = rotY(p, y);
  ${
    face
      ? `if (lArm) p = rotZ(p, -aOut.x);
  if (rArm) p = rotZ(p, aOut.y);
  if (aBend.z != 0.0 && (abs(bone - 5.0) < 0.5 || bone > 7.5)) p = rotZ(p, aBend.z);
  return trunk(p + pivot);`
      : 'return p + pivot;'
  }
}
vec3 jointN(vec3 n) {
  if (aPose.x > 0.01 && bone < 2.5) {
    vec2 st = seat(position);
    return rotX(n, st.x + st.y);
  }
  vec2 a = swingOf(bone);
  float x = a.x${bend ? ' + a.y * max(knee.w, 0.0)' : ''};
  if (x != 0.0) n = rotX(n, x);
  if (aNod != 0.0 && ((bone > 4.5 && bone < 5.5) || bone > 12.5)) n = rotX(n, aNod);
  float y = yawOf(bone);
  if (y != 0.0) n = rotY(n, y);
  ${
    face
      ? `if (bone > 2.5 && bone < 3.5) n = rotZ(${bend ? 'rotY(n, aOut.z * knee.w)' : 'n'}, -aOut.x);
  if (bone > 3.5 && bone < 4.5) n = rotZ(${bend ? 'rotY(n, -aOut.w * knee.w)' : 'n'}, aOut.y);
  float k = upper(position.y);
  if (k > 0.0) n = rotY(rotX(n, aBody.z * k), aBody.x * k);`
      : ''
  }
  return n;
}
`;
// Work the joints into a shader (the actor's own, or its outline's: outline.js), from the actor's numbers u.
// how: { bend: its limbs bend at a knee, face: it has a drawn face (people.js) }
function joints(sh, u, how, own) {
  Object.assign(sh.uniforms, u);
  let common =
    COMMON(how.bend, how.person ? (own && how.face ? 2 : 1) : 0) + (own && how.coat ? 'varying vec3 vCoat, vCoatN;\n' : '');
  // a crowd (crowd.js) has no numbers of its own for each: they are worked out here, from who it is and the time
  if (how.crowd) common = common.replace(/uniform (float|vec2|vec4) (a[A-Z]\w*);/g, '$1 $2;') + how.crowd;
  if (how.crowd) sh.vertexShader = sh.vertexShader.replace('void main() {', 'void main() {\n  crowd();');
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\n#define OUTLINE_JOINTS\n' + common)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = jointN(objectNormal);')
    .replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
${
  own && how.face
    ? `vFace = bone > 12.5 ? vec3(transformed.x, transformed.y - ${FACE_AT[0].toFixed(4)}, transformed.z - ${FACE_AT[1].toFixed(4)}) * ${FACE_AT[2].toFixed(3)} : vec3(0.0, 0.0, -9.0);
vFace.xy /= vec2(aShape.x, vFace.y < 0.0 ? aShape.y : aShape.z);`
    : ''
}
${own && how.coat ? 'vCoat = position; vCoatN = normal;' : ''}
transformed = joint(transformed);
vGlow = bone > 7.5 && bone < 8.5 ? 1.0 : 0.0;`,
    );
  if (how.crowd)
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
  float col = floor(slot);
  if (col > 0.5) vColor.rgb = unpack(col < 1.5 ? iCol.x : col < 2.5 ? iCol.y : col < 3.5 ? iCol.z : iCol.w) * (slot - col) * 2.0;`,
      )
      .replace(
        'transformed = joint(transformed);',
        'transformed = rotY(joint(transformed), crowdTurn());\n  transformed += crowdAside();',
      );
  if (!own) return;
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>
varying float vGlow;
${how.coat ? 'varying vec3 vCoat, vCoatN;\n' : ''}${how.face ? '#define FACE\nvarying vec3 vFace;' + (how.crowd ? 'varying vec4 vMood; varying float vBlink;\n#define aMood vMood\n#define aBlink vBlink\n' : 'uniform vec4 aMood; uniform float aBlink;') + ' uniform vec2 aGaze; uniform vec3 aIris; uniform vec3 aHairC; uniform vec4 aLook; uniform vec4 aCheek; uniform vec4 aMarks; uniform vec4 aSet;' : ''}`,
    )
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + (how.face ? FACE : how.coat ? coatOf(how.coat) : ''))
    .replace(
      '#include <fog_fragment>',
      'gl_FragColor.rgb = mix(gl_FragColor.rgb, vColor.rgb, vGlow);\ncelShine = vGlow;\n#include <fog_fragment>',
    );
}
// The line round an actor, moving with its joints.
function outlineActor(mesh) {
  if (!outlineOn(1) || mesh.material.transparent) return;
  const { u, how } = mesh.material.userData;
  addOutline(
    mesh,
    1,
    70,
    outlineMat(
      70,
      (sh) => joints(sh, u, how, false),
      'actor' + (how.bend ? 'b' : '') + (how.person ? 'p' : ''),
      how.person ? 0.0055 : 0.011,
    ),
  );
}
function actorMat(opts, how, more) {
  how = how || {};
  const m = celMat(opts, { rim: true, actor: true, edge: linesOn() ? (how.person ? 0.004 : 0.01) : 0 }),
    u = {
      aPhase: { value: 0 },
      aSwing: { value: 0 },
      aHead: { value: 0 },
      aArm: { value: 0 },
      aTail: { value: 0 },
      aNod: { value: 0 },
      aWing: { value: new THREE.Vector2() },
      aPose: { value: new THREE.Vector4() },
    };
  if (!how.person) u.aMien = { value: new THREE.Vector3() };
  if (how.person) for (const n of ['aOut', 'aBody', 'aBend', 'aCloth']) u[n] = { value: new THREE.Vector4(0, 0, 0, 0) }; // (three's own fourth number is 1)
  Object.assign(u, more || {});
  m.userData.u = u;
  m.userData.how = how;
  return patch(m, 'actor' + (how.bend ? 'b' : '') + (how.person ? 'p' : '') + (how.face ? 'f' : '') + (how.coat || ''), (sh) =>
    joints(sh, u, how, true),
  );
}

/* What an animal wears (commission 16), drawn on it in its own frame, so that it goes with every joint: 'fur', short strokes combed back and down; 'feather' and 'scale',
   rows of rounds that overlap. Ink on the coat's own colour, gone before the strokes would run together. */
const COAT = { hound: 'fur', fox: 'fur', grazer: 'fur', boar: 'fur', mule: 'fur', dog: 'fur', cat: 'fur', goat: 'fur', housecat: 'fur', bird: 'feather', hen: 'feather', goose: 'feather', serpent: 'scale' }; // prettier-ignore
const coatFor = (kind) => (Q.outline >= 2 && lookOn('coats') && COAT[kind]) || '';
const coatOf = (what) => `{
  vec3 an = abs(vCoatN);
  vec2 q = an.x > max(an.y, an.z) ? vec2(vCoat.z + vCoat.y * 0.35, vCoat.y - vCoat.z * 0.2) : an.y > an.z ? vCoat.zx : vec2(vCoat.y, vCoat.x);
${
  what === 'fur'
    ? `  q *= vec2(8.5, 30.0);
  float row = floor(q.y); q.x += fract(sin(row * 91.7) * 4375.5) * 5.0;
  vec2 f = fract(q);
  float h = fract(sin(dot(vec2(floor(q.x), row), vec2(127.1, 311.7))) * 43758.5), l = f.x / (0.45 + 0.5 * h), w = fwidth(q.y);
  float ink = step(h, 0.55) * step(l, 1.0) * (1.0 - smoothstep(-w, w, abs(f.y - 0.5 + 0.22 * l * l) - 0.24 * l * (1.35 - l)));
  diffuseColor.rgb *= 1.0 - 0.3 * ink * (1.0 - smoothstep(0.22, 0.5, w));`
    : `  q *= ${what === 'scale' ? 'vec2(17.0, 17.0)' : 'vec2(15.0, 19.0)'};
  float row = floor(q.x), w = fwidth(q.x) + fwidth(q.y);
  vec2 f = vec2(fract(q.x), fract(q.y + 0.5 * mod(row, 2.0)) - 0.5);
  float d = length(vec2(f.x, f.y * 1.5)), ink = 1.0 - smoothstep(0.0, w, abs(d - 0.74) - 0.05);
  diffuseColor.rgb *= 1.0 - ${what === 'scale' ? '0.34' : '0.24'} * ink * (1.0 - smoothstep(0.25, 0.7, w));`
}
}`;

/* ---------- models ---------- */
const MODELS = store('creatures', 90);
const kept = (g) => ((g.dispose = () => {}), (g.kept = true), g);
/* The creatures' models (creatures.js), one for each form, colour, eyes and cut. The eyes carry the temper's colour, so
   they are made per colour too. */
function creatureModel(form, color, eye, cut, cat) {
  const key = ['c', form, cat ? '' : color, eye, cut, cat ? 'cat' : '', Q.label].join();
  if (MODELS.has(key)) return MODELS.get(key);
  const k = kit();
  if (cat)
    catCreature(k, form, eye, cut); // C9: what a cat fears (catfoes.js)
  else creatureInto(k, form, color, eye, cut);
  const g = kept(finish(k.build()));
  MODELS.set(key, g);
  return g;
}

/* ---------- actors in the scene ---------- */
// A person, for the view: the colours of their clothes and hat, a seed for all else about them, the outfit if their
// trade has one, what they are (people.js dressOf) and the climate they dress for.
function personActor(cloth, hat, seed, outfit, what, climate, folk, hair) {
  const s = Math.abs(seed | 0),
    { look, r } = dressOf(cloth, hat, s, outfit, what, climate, folk, hair);
  if (feline()) look.cat = { fur: furOf(s), eye: eyeOf(s) };
  const mesh = new THREE.Mesh(
    personModel(look),
    actorMat(null, { bend: true, person: true, face: !look.cat }, look.cat ? null : faceOf(look, r)),
  );
  const tall = living() ? (look.bust ? 0.95 : 1) * (0.93 + r(57) * 0.14) : (look.bust ? 0.94 : 1) * (0.96 + r(40) * 0.09);
  mesh.scale.set(tall * 1.03, tall, tall * 1.03);
  mesh.userData.actor = {
    kind: 'person',
    seed: s,
    age: what === 'child' ? 'child' : what === 'old' || what === 'elder' ? 'old' : 'grown',
    bust: look.bust,
    full: look.grip ? 1 : 0, // something in the right hand already
    sh: shoulderOf(look),
    cloak: look.cloak ? 1 : 0,
  };
  outlineActor(mesh);
  return mesh;
}
// A creature of a form, in its land's colour, with its temper's eyes; seed (its species' name) gives its own cut.
function creatureActor(form, color, eye, rare, seed, cut) {
  const cat = feline(),
    n = cut !== undefined ? cut : Math.abs(seed | 0);
  if (cat) {
    if (rare === 'docile') form = 'dustbunny'; // C9: the docile ones are dust bunnies
  } else if (rare !== 'gilded') {
    // each species a little lighter or darker, warmer or cooler, than the land's colour for its creatures
    const c = new THREE.Color(color).multiplyScalar(1.15 + (((n >> 4) % 5) - 1) * 0.12);
    c.offsetHSL((((n >> 7) % 5) - 2) * 0.012, 0.03, 0.02);
    if (rare === 'elder') c.lerp(new THREE.Color(0xd8d4cc), 0.3); // grey with age
    color = c.getHex();
  }
  const mesh = new THREE.Mesh(
    creatureModel(form, color, eye, n % 4, cat),
    actorMat(null, { bend: !cat && !['wight', 'serpent', 'bird', 'hill'].includes(form), coat: cat ? '' : coatFor(form) }),
  );
  mesh.userData.actor = { kind: form };
  outlineActor(mesh);
  return mesh;
}

// Any other animal, from a model of its own (yard.js). bend: its limbs bend at a knee.
function animalActor(geo, kind, bend) {
  const mesh = new THREE.Mesh(geo, actorMat(null, { bend: !!bend, coat: coatFor(kind) }));
  mesh.userData.actor = { kind };
  outlineActor(mesh);
  return mesh;
}

/* The poses of people at home (C11): sitting, the left arm, the right arm, how bent both; and what moves: [which arm,
   how far, how fast]. Lying down is the whole figure laid on its back. */
const POSES = {
  sit: { v: [1, 0.35, 0.35, 0.5] },
  eat: { v: [1, 0.35, 0.35, 0.95], move: ['z', 0.45, 1.5] },
  warm: { v: [0, 0.75, 0.75, 0.4] },
  work: { v: [0, 0.55, 0.65, 0.7], move: ['z', 0.35, 4.5] },
  carry: { v: [0, 0, 0, 0], walk: 1 },
  lamp: { v: [0, 0, 0.55, 0.9], walk: 1 },
  play: { v: [0, 0.5, 0.5, 0.3], move: ['y', 0.6, 5], walk: 1 },
  sweep: { v: [0, 0.75, 0.75, 0.45], move: ['z', 0.35, 3] },
  // the same work with weight in it (life.js)
  hammer: { v: [0, 0, 0, 0], toil: TOIL.hammer },
  brush: { v: [0, 0, 0, 0], toil: TOIL.sweep },
  wash: { v: [0, 0, 0, 0], toil: TOIL.wash },
  dig: { v: [0, 0, 0, 0], toil: TOIL.dig },
  make: { v: [0, 0, 0, 0], toil: TOIL.make },
  feast: { v: [0, 0.35, 0.35, 0.95], move: ['z', 0.4, 1.4] },
  groove: { v: [0, 0.5, 0.5, 0.5], beat: 1 },
  rummage: { v: [0, 0.6, 0.7, 0.75], move: ['z', 0.45, 2.6] },
  tile: { v: [0, 0.75, 0.75, 0.6], move: ['z', 0.18, 1.6] }, // pressing something small into a wall
  breathe: { v: [0, 0.22, 0.22, 0.25], move: ['z', 0.12, 0.8] }, // hands a little open, in and out
  lie: { v: [0, 0.1, 0.1, 0.06], lie: 1 }, // (rest.js counts with the same)
};
const NOMOOD = {};
const NOPOSE = { v: [0, 0, 0, 0] };
/* Where each tracked actor was last drawn, so a rebuild of the scene can walk it on from there. key: a creature's id,
   or for townsfolk (who have no lasting id) 'folk:<area>' with the nearest one taken.

   Nothing teleports:
   - an actor moved by the rules walks from where it was drawn to where it now is; the further it has to go (several
     tiles while you rested), the faster it goes, so it always arrives within a few seconds;
   - its feet follow the ground on the way (o.ground), over hills rather than through them;
   - between your actions everyone wanders a little about their spot (o.roam metres), pausing, looking about;
   - someone new rises into view rather than popping in; a creature that is killed topples and sinks away, one that
     leaves sinks away;
   - when the frame of the scene moves (a border crossed, a town gate passed), what is remembered moves with it
     (shiftActors), so the walk carries on across it. */
const LAST = new Map(),
  live = [];
let clock = 0,
  prev = [], // last build's actors, to see who has gone
  killed = new Set(),
  dying = [];
function clearActors() {
  prev = live.slice();
  live.length = 0;
}
// Track g (the group standing at the actor's place) with its animated mesh.
// o: { key, pool, near, speed, fight, hurt, roam, ground(x, z) }
function track(g, mesh, o) {
  const to = g.position.clone();
  let from = null;
  if (o.key && LAST.has(o.key)) {
    const l = LAST.get(o.key);
    if (l.pos.distanceTo(to) < (o.near || 400)) from = l;
  } else if (o.pool) {
    // the nearest of the pool's last places not yet claimed
    let best = null,
      bd = o.near || 10;
    for (const [k, l] of LAST)
      if (k.startsWith(o.pool + '#') && !l.claimed) {
        const d = l.pos.distanceTo(to);
        if (d < bd) (bd = d), (best = l);
      }
    if (best) (best.claimed = true), (from = best);
  }
  const dist = from ? Math.hypot(from.pos.x - to.x, from.pos.z - to.z) : 0,
    a = {
      g,
      mesh,
      u: mesh.material.userData.u,
      key: o.key || (o.pool ? o.pool + '#' + live.length : null),
      anchor: to.clone(),
      to: to.clone(),
      ground: o.ground || null,
      lies: o.lies ? { x: 1e9, z: 1e9, yaw: 9, p: 0, r: 0 } : null, // its body follows the slope it is on
      roam: o.fight ? 0 : o.roam || 0,
      // far to go: hurry, so as to be there within a few seconds
      speed: Math.max(o.speed || 3, dist / (o.hurry || 3)),
      base: o.speed || 3,
      fight: !!o.fight,
      stance: o.stance || null, // how a living creature stands (view/beasts.js)
      craft: o.craft || '', // what they are, if it shows in how the work flies about (motes.js)
      busy: !!o.busy, // it has its own affairs (grazing), and does not turn to look at you
      watch: !!o.watch, // it keeps its eyes on you, and stays put
      leap: o.leap ? { t: 0, kind: o.leap, reach: o.reach || 5 } : null, // it has just come at you
      pose: POSES[o.pose] || null,
      poseName: o.pose || '',
      high: o.high || 0,
      laid: o.laid || null, // how it lies on what is under it, and the blanket over it (rest.js)
      over: o.over || null,

      hurt: o.hurt ? 1 : 0,
      was: from ? from.air : undefined,
      phase: (from && from.phase) || Math.random() * 6,
      swing: 0,
      yaw: from ? from.yaw : g.rotation.y,
      face: g.rotation.y,
      seed: Math.random() * 100,
      rest: 1 + Math.random() * 3, // seconds before it next wanders
      rise: from || !o.key || o.rise === false ? 0 : 1, // a newcomer rises out of the ground
    };
  if (from) {
    g.position.copy(from.pos);
    if (o.within && dist > o.within) {
      // you have met it: it comes the last few steps, not the whole way
      g.position.lerp(to, 1 - o.within / dist);
      if (a.ground) g.position.y = a.ground(g.position.x, g.position.z);
      a.speed = Math.max(a.base, o.within / 1.2);
    }
    // walking somewhere new: it turns that way and goes, rather than gliding backwards
  }
  g.rotation.y = a.yaw;
  mesh.userData.key = a.key; // for the tests: who this is
  if (o.held) holdIn(a, o.held, o.held.userData.up);
  a.n = live.length;
  live.push(a);
  return a;
}
// A new world, or a run loaded: nobody remembered walks on from the world before.
function forgetActors() {
  LAST.clear();
  live.length = 0;
  prev = [];
  for (const d of dying) if (d.g.parent) d.g.parent.remove(d.g);
  dying.length = 0;
}
// After a build: everyone who was drawn before and is not now goes away gently, a killed creature falling over.
function settleActors(group) {
  const now = new Set(live.map((a) => a.key));
  for (const a of prev) {
    if (!a.key || now.has(a.key) || a.key.startsWith('site:') || /^(cat:)?p:/.test(a.key)) continue;
    if (group) {
      // the old group, put back for a moment (its model is kept; its material is remade)
      if (a.g.parent) a.g.parent.remove(a.g);
      group.add(a.g);
      dying.push({ g: a.g, mesh: a.mesh, t: 0, fall: killed.has(a.key) });
    }
  }
  prev = [];
  killed.clear();
}
// A creature's id, told by the rules' 'killed' event (see scene.js), so its going is a fall.
const markKilled = (id) => killed.add('c:' + id);
// The frame of the scene moved by (dx, dz): move what is remembered with it.
// others that keep things in the frame of the scene and must move with it (C9: the paw prints)
const SHIFTS = [];
function shiftActors(dx, dz, dy) {
  dy = dy || 0;
  for (const f of SHIFTS) f(dx, dz, dy);
  for (const [, l] of LAST) (l.pos.x += dx), (l.pos.y += dy), (l.pos.z += dz);
  for (const a of live) {
    a.g.position.x += dx;
    a.g.position.y += dy;
    a.g.position.z += dz;
  }
}
// how high it was when it was last drawn, or how high it flies if it is new here
const from0 = (a, st) => (a.was === undefined ? st.fly || 0 : a.was);
const angDiff = (a, b) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};
// Every frame: walk each actor toward where it is going, swing its limbs, turn its head; px, pz: the traveller.
// further off than FAR a person is drawn from a sixth of the triangles (coarse.js)
const FAR = 11;
let frames = 0;
function lessOf(a, d) {
  const m = a.mesh,
    full = m.userData.full || (m.userData.full = m.geometry),
    want = !a.laid && d > FAR - (m.geometry === full ? 0 : 1.5) ? farther(full) : full;
  if (m.geometry === want) return;
  m.geometry = want;
  for (const o of m.children) if (o.userData.outline) o.geometry = want;
}
function animateActors(dt, px, pz, still) {
  clock += dt;
  for (let i = dying.length - 1; i >= 0; i--) {
    const d = dying[i];
    d.t += dt;
    if (d.fall) d.mesh.rotation.z = Math.min(Math.PI / 2, d.t * 2.2);
    d.g.position.y -= dt * (d.fall ? (d.t > 1.2 ? 1.2 : 0) : 1.6);
    if (d.t > (d.fall ? 2.6 : 1.4)) {
      if (d.g.parent) d.g.parent.remove(d.g);
      dying.splice(i, 1);
    }
  }
  if (!live.length) return;
  const alive = living();
  frames++;
  if (alive && !still) pairUp(live, clock);
  for (const [, l] of LAST) l.claimed = false;
  const keep = new Map();
  for (const a of live) {
    const g = a.g;
    // idling: now and then wander to a new spot near where the rules have it, unhurried
    const one = alive && isPerson(a);
    if (one && !((frames + a.n) % 16)) lessOf(a, Math.hypot(px - g.position.x, pz - g.position.z));
    if (a.roam && !still && !(one && a.mate)) {
      const atGoal = Math.hypot(a.to.x - g.position.x, a.to.z - g.position.z) < 0.1;
      if (atGoal && (a.rest -= dt) <= 0) {
        const ang = Math.random() * Math.PI * 2,
          r = a.roam * Math.sqrt(Math.random());
        a.to.set(a.anchor.x + Math.cos(ang) * r, a.anchor.y, a.anchor.z + Math.sin(ang) * r);
        a.speed = a.base * 0.4;
        a.rest = 2 + Math.random() * 5;
      }
    }
    const dx = a.to.x - g.position.x,
      dz = a.to.z - g.position.z,
      d = Math.hypot(dx, dz);
    let moving = false;
    if (d > 0.08 && !still) {
      const way = Math.atan2(dx, dz),
        // (life) one turns before one sets off
        step = Math.min(d, a.speed * dt * (one ? Math.max(0.12, Math.min(1, 1.25 * Math.cos(angDiff(a.yaw, way))) || 0.12) : 1));
      g.position.x += (dx / d) * step;
      g.position.z += (dz / d) * step;
      if (a.ground) g.position.y = a.ground(g.position.x, g.position.z);
      else g.position.y += (a.to.y - g.position.y) * Math.min(1, (step / d) * 1.5);
      moving = true;
      a.yaw += angDiff(a.yaw, way) * Math.min(1, dt * (one ? 7.5 : 6));
    } else if (one && a.mate && !still) {
      if (d > 0) g.position.copy(a.to);
      if (a.ground && d > 0) g.position.y = a.ground(g.position.x, g.position.z);
      a.yaw +=
        angDiff(a.yaw, Math.atan2(a.mate.g.position.x - g.position.x, a.mate.g.position.z - g.position.z)) * Math.min(1, dt * 4);
    } else {
      if (d > 0) g.position.copy(a.to);
      if (a.ground && d > 0) g.position.y = a.ground(g.position.x, g.position.z);
      if (!a.roam || a.fight || a.watch || Math.hypot(px - g.position.x, pz - g.position.z) < 12)
        a.yaw +=
          angDiff(a.yaw, a.roam && !a.busy ? Math.atan2(px - g.position.x, pz - g.position.z) : a.face) * Math.min(1, dt * 3);
      a.speed = Math.max(a.base * 0.4, a.speed * 0.98);
    }
    g.rotation.y = a.yaw;
    a.going = moving && d > 0.6;
    const pace = Math.min(1.6, a.speed / a.base);
    const st = a.stance;
    a.swing += ((moving ? 0.45 + 0.25 * pace : a.fight ? 0.18 : st ? (st.pace || 0) * 0.6 : 0) - a.swing) * Math.min(1, dt * 6);
    a.phase += dt * (moving ? Math.min(a.speed, a.base * 1.8) * 2.4 : a.fight ? 5 : st && st.pace ? 3 : 1.2);
    // on the one (C14): where the town has a beat, feet fall on it, and those who dance do it together
    const beat = beatOn() && a.mesh.userData.actor && a.mesh.userData.actor.kind === 'person' && !still,
      dance = beat && a.pose && a.pose.beat && !moving;
    if (beat && moving) a.phase = beats() * Math.PI * (a.speed > 2 ? 2 : 1);
    const u = a.u,
      t = clock + a.seed;
    let step = null; // their own way of walking (life.js)
    if (one) {
      if (moving && !beat) a.phase += dt * Math.min(a.speed, a.base * 1.8) * 2.4 * (gait(a).quick - 1);
      step = act(a, dt, t, { moving, still, near: Math.hypot(px - g.position.x, pz - g.position.z), beat: dance, live, px, pz, storm: V.S && V.S.weather && V.S.weather.storm && V.S.area !== 'house', company: 1 }); // prettier-ignore
    }
    u.aPhase.value = a.phase;
    u.aSwing.value = still ? 0 : a.swing * (step && moving ? step.swing : 1);
    // the head: watching the traveller when near, else glancing about now and then
    const tx = px - g.position.x,
      tz = pz - g.position.z,
      near = Math.hypot(tx, tz) < (one ? (a.mate ? 3 : 8) : 18) && !(one && Math.sin(t * 0.43) * Math.sin(t * 0.19) > 0.3), // (nobody stares without a break)
      look =
        one && a.mate && !near
          ? Math.sin(t * 0.5) * Math.max(0, Math.sin(t * 0.31)) * 0.5
          : near
            ? Math.max(-1, Math.min(1, angDiff(a.yaw, Math.atan2(tx, tz))))
            : Math.sin(t * 0.37) * Math.sin(t * 0.21) * 0.8;
    u.aHead.value += (look - u.aHead.value) * Math.min(1, dt * 4);
    if (u.aBlink) {
      // a blink every few seconds, and now and then two; the eyes go a little ahead of the head
      const bl = (t * 0.27 + Math.sin(t * 0.13) * 0.4) % 1;
      u.aBlink.value = still
        ? 0
        : Math.max(0, 1 - Math.abs(bl - 0.5) / 0.022, 1 - Math.abs(bl - 0.58) / 0.022 - (Math.floor(t * 0.27) % 3));
      u.aGaze.value.set(Math.max(-0.045, Math.min(0.045, (look - u.aHead.value) * 0.12)), near ? 0.004 : 0);
    }
    // settled into its pose once it is there; upright on the way (C11)
    const po = a.pose && (!moving || a.pose.walk) ? a.pose : NOPOSE,
      pv = u.aPose.value;
    const arms = one && a.life && a.life.arms;
    if (!st && (a.pose || arms || pv.x + pv.y + pv.z + pv.w > 0.001)) {
      const q = Math.min(1, dt * 5);
      if (!a.posed) pv.set(po.v[0], po.v[1], po.v[2], po.v[3]);
      if (arms) (pv.y -= a.armL || 0), (pv.z -= a.armR || 0); // (its share of the last frame out, and this one's in)
      a.posed = 1;
      const wave =
        po.move && !still
          ? po.move[1] * (0.5 + 0.5 * Math.sin(t * po.move[2]) * Math.min(1, Math.max(0, 1.6 * Math.sin(t * 0.7) + 0.7)))
          : 0;
      pv.x += (po.v[0] - pv.x) * q;
      pv.y += (po.v[1] + (po.move && po.move[0] === 'y' ? wave : 0) - pv.y) * q;
      pv.z += (po.v[2] + (po.move ? wave : 0) - pv.z) * q;
      pv.w += (po.v[3] - pv.w) * q;
      if (arms) (pv.y += a.armL = arms[0]), (pv.z += a.armR = arms[1]);
      if (po.lie) {
        u.aHead.value = 0.25;
        if (u.aBlink) u.aBlink.value = 1;
      }
    }
    u.aTail.value = Math.sin(t * (st && st.tail && !moving ? st.tail : a.fight || moving ? 9 : 4)) * 0.35;
    // breath when standing; a bob in the stride when walking; a crouch and lunge in a fight; a flinch when hurt
    let bob = moving ? Math.abs(Math.sin(a.phase)) * 0.07 * (step ? step.bob * 0.7 : 1) : Math.sin(t * 1.8) * 0.012;
    if (a.mesh.userData.actor.kind === 'wight') bob += 0.25 + Math.sin(t * 1.3) * 0.12;
    if (a.rise > 0) {
      a.rise = Math.max(0, a.rise - dt * 1.5);
      bob -= a.rise * a.rise * 2.5;
    }
    let fwd = 0,
      lean = moving ? Math.min(0.15, (a.speed / a.base - 1) * 0.08) : 0; // leaning into a hurry
    if (a.fight && !still) {
      const cyc = (t * 0.55) % 1,
        l = cyc > 0.8 ? Math.sin(((cyc - 0.8) / 0.2) * Math.PI) : 0;
      fwd = l * 1.2;
      lean += l * 0.25;
      u.aArm.value = 0.6 + l * 1.2;
    } else if (!st || moving) u.aArm.value += (0 - u.aArm.value) * Math.min(1, dt * 4);
    if (u.aMien) {
      // what the ears and the tail say; and an ear flicks now and then, whatever they say
      const m = u.aMien.value,
        q = Math.min(1, dt * 4),
        on = st && lookOn('coats') ? st : NOMOOD,
        flick = !still && !on.ears && Math.sin(t * 0.9) > 0.93 ? 0.5 * Math.sin(t * 24) : 0;
      m.x += ((on.ears || 0) + flick - m.x) * q;
      m.y += ((on.lift || 0) * (moving ? 0.5 : 1) - m.y) * q;
      m.z += ((on.ears || 0) < -0.4 ? 0.45 - m.z : -m.z) * q;
    }
    // a head down in the grass; wings, and how high they carry it (C12)
    if (st) {
      const q = Math.min(1, dt * 2.5),
        nod =
          !moving && st.nod && !still
            ? st.nod * (st.peck ? 0.55 + 0.45 * Math.sin(t * st.peck) : 1 + 0.06 * Math.sin(t * 2.3))
            : 0,
        w = u.aWing.value;
      if (a.air === undefined) (a.air = from0(a, st)), (u.aNod.value = nod), (w.x = st.fly ? 1 : 0);
      u.aNod.value += (nod - u.aNod.value) * q;
      a.air += ((st.fly || 0) - a.air) * Math.min(1, dt * 0.9);
      w.x += ((a.air > 0.3 || st.fly ? 1 : 0) - w.x) * q;
      w.y = Math.sin(t * (a.air < (st.fly || 0) - 1 ? 15 : 8)) * (Math.sin(t * 0.8) > 0.25 && a.air > 6 ? 0.12 : 0.75); // it beats, and glides
      bob += a.air;
    }
    let sway = 0,
      tilt = 0;
    if (st && !moving) {
      // how it stands says how it feels
      a.settled = Math.min(1, (a.settled || 0) + dt * 3);
      const k = a.settled;
      bob -= (st.rest ? restOf(a.mesh.geometry, st.lean || 0, st.flat || 1) : st.low || 0) * k;
      u.aArm.value += ((st.arms || 0) - u.aArm.value) * Math.min(1, dt * 5);
      if (st.one || u.aPose.value.z) u.aPose.value.z += ((st.one || 0) - u.aPose.value.z) * Math.min(1, dt * 5);
      lean += (st.lean || 0) * k;
      if (!still) {
        if (st.shake) bob += Math.sin(t * 38) * 0.008 * st.shake;
        if (st.sway) sway = Math.sin(t * 1.4) * st.sway * k;
        if (st.tilt) tilt = Math.sin(t * 0.9) * st.tilt * k;
      }
    }
    if (a.leap && !moving && !still) {
      // once: up, at you, and back; a bluff stops short
      a.leap.t += dt * 1.9;
      const q = a.leap.t;
      if (q >= 1) a.leap = null;
      else {
        const l = Math.sin(q * Math.PI);
        fwd += l * Math.max(0.8, (a.leap.reach - 1.6) * (a.leap.kind === 'bluff' ? 0.55 : 0.95));
        bob += l * (a.leap.kind === 'bluff' ? 0.1 : 0.75);
        lean -= Math.cos(q * Math.PI) * 0.35;
      }
    }
    if (a.hurt > 0) {
      a.hurt = Math.max(0, a.hurt - dt * 2.5);
      lean -= a.hurt * 0.35;
      fwd -= a.hurt * 0.5;
    }
    if (a.pose && a.pose.lie && !moving) {
      if (one) for (const k of ['aOut', 'aBody', 'aBend', 'aCloth']) u[k].value.set(0, 0, 0, 0);
      // on its back, its head to the headboard
      const l = a.laid;
      a.mesh.position.set(0, (l ? l.y : a.high - 0.06) + Math.sin(t * 1.1) * 0.004, l ? l.z : 0.84 * a.mesh.scale.y);
      u.aNod.value = l ? l.nod : 0;
      if (a.over) a.over.visible = true;
      a.mesh.rotation.x = -Math.PI / 2;
      if (a.key) keep.set(a.key, { pos: g.position.clone(), yaw: a.yaw, phase: a.phase });
      continue;
    }
    if (a.over) (a.over.visible = false), (u.aNod.value = 0); // up, or on the way to bed
    if (dance) {
      // down on every beat, over to one side and the other, and on the one both arms go up
      const b = beats() + 0.08,
        bar = b % BAR,
        side = Math.sin((b * Math.PI) / 2 + (a.seed > 50 ? 0 : Math.PI));
      bob -= 0.07 * Math.abs(Math.cos(b * Math.PI)) ** 2;
      sway += side * 0.13;
      tilt += side * 0.07;
      const up = Math.max(0, 1 - Math.abs(bar - 0.15) * 1.6) + Math.max(0, 1 - Math.abs(bar - 4.15) * 1.6);
      pv.y = 0.35 + 0.25 * side + 1.1 * up;
      pv.z = 0.35 - 0.25 * side + 1.1 * up;
      pv.w = 0.75 - 0.4 * up;
    }
    if (a.high && !moving) bob += (a.high - 0.82 * a.mesh.scale.y) * u.aPose.value.x; // down onto the seat
    // lying low, a long body keeps only part of its height
    if (st || a.flat) {
      a.flat =
        (a.flat === undefined ? 1 : a.flat) +
        (((st && !moving && st.flat) || 1) - (a.flat === undefined ? 1 : a.flat)) * Math.min(1, dt * 4);
      a.mesh.scale.y = a.flat;
    }
    a.mesh.position.set(sway, bob, fwd);
    if (one && a.life) {
      // put aside a little for whoever passes: in the frame of the land, not of the figure
      const s = Math.sin(a.yaw),
        c = Math.cos(a.yaw),
        { ax, az } = a.life;
      a.mesh.position.x += ax * c - az * s;
      a.mesh.position.z += ax * s + az * c;
    }
    a.mesh.rotation.z = tilt;
    if (a.lies && !a.fight) {
      const l = a.lies,
        q = g.position;
      if (Math.abs(l.x - q.x) + Math.abs(l.z - q.z) > 0.15 || Math.abs(angDiff(l.yaw, a.yaw)) > 0.05) {
        const s = Math.sin(a.yaw),
          c = Math.cos(a.yaw),
          h = (f, r) => a.ground(q.x + s * f + c * r, q.z + c * f - s * r);
        l.p = -Math.atan((h(1, 0) - h(-1, 0)) / 2);
        l.r = Math.atan((h(0, 1) - h(0, -1)) / 2);
        (l.x = q.x), (l.z = q.z), (l.yaw = a.yaw);
      }
      lean += l.p;
      a.mesh.rotation.z = l.r + tilt;
    }
    a.mesh.rotation.x = lean;
    if (a.held) carryHeld(a);
    if (a.key) keep.set(a.key, { pos: g.position.clone(), yaw: a.yaw, phase: a.phase, air: a.air });
  }
  for (const [k, v] of keep) LAST.set(k, v);
  if (LAST.size > 300) for (const k of [...LAST.keys()].slice(0, LAST.size - 300)) LAST.delete(k);
}
export {
  joints,
  SHIFTS,
  personActor,
  creatureActor,
  animalActor,
  track,
  animateActors,
  clearActors,
  settleActors,
  shiftActors,
  forgetActors,
  markKilled,
  personModel,
  creatureModel,
  live as ACTORS,
};
