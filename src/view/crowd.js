/* Many people for the price of a few (commission 16): the strangers of a market, an inn or a feast (rules/crowds.js). They
   are the same people as everybody (people.js), but drawn together: a few bodies, each as many times as wanted, every one in
   clothes, skin and hair of their own; and what each does is worked out in the shader from who they are and the time, so
   forty of them ask nothing of the processor. Further off than NEAR a body is drawn from a sixth of the triangles.

     crowdGroup(area, at, ts, body, climate, P)   what to put in the scene for this area, or null; kept while the same people stand there
     moveCrowds(dt, px, pz, still)                each frame
   What they can do: the acts in DOES below (`act` in rules/crowds.js), written in the shader (GLSL). Two people talking take
   turns; whoever stands steps aside for you. */
import * as THREE from 'three';
import { R, V } from './ctx.js';
import { joints, personModel } from './actors.js';
import { dressOf, faceOf } from './people.js';
import { celMat, patch } from './cel.js';
import { linesOn } from './kit.js';
import { addOutline, outlineMat, outlineOn, smoothNormals } from './outline.js';
import { beatOn, beats, tuneBeats } from './folk/beat.js';
import { blob } from './fx.js';
import { SEEN, inView } from './plants.js';
import { feline } from './themeflag.js';
import { eyeOf, furOf } from './catkit.js';
import { coarse } from './coarse.js';
import { STANDERS } from './life.js';
import { store } from './stores.js';
import { turnFeast } from './folk/customs.js';
import { Q } from './quality.js';

const NEAR = 8.5;
const U = { cTime: { value: 0 }, cBeat: { value: 0 }, cYou: { value: new THREE.Vector3(0, 0, -99) } };
const DOES = ['stand', 'talk', 'browse', 'sell', 'sit', 'dance', 'cheer', 'mourn', 'play', 'walk', 'bear'];
// how each people dances (content/customs.js, dance), as the shader counts them
const STEPS = ['groove', 'rows', 'stamp', 'sway', 'turn', 'hop'];

/* ---------- each one's numbers, worked out in the shader ---------- */
const GLSL = `
attribute vec4 iMe;   // what they do, who they are (0 to 1), how high they sit, how old (0 child, 1 grown, 2 old)
attribute vec4 iWith; // whom they stand with (a number for all of them), which of them they are, how many, a cup in the hand
attribute vec4 iCol;  // cloth, trim, skin, hair
attribute float slot; // which of those a point has, and how light
uniform float cTime;
uniform float cBeat;
uniform vec3 cYou;
varying vec4 vMood;
varying float vBlink;
float hh(float n) { return fract(sin(n * 12.9898 + iMe.y * 78.233) * 43758.5453); }
float hw(float n) { return fract(sin(n * 12.9898 + iWith.x * 78.233) * 43758.5453); }
vec4 gA, gB, gC, gD; // shoulders fwd and forearms in; opened and elbows; the trunk; tilt, nod
void gest(vec4 a, vec4 b, vec4 c, vec2 d, float k) { gA += a * k; gB += b * k; gC += c * k; gD.xy += d * k; }
// standing about, one way or another
void idle(float g, float k) {
  if (g < 0.2) gest(vec4(0.03, 0.03, 0.25, 0.25), vec4(0.05, 0.05, 0.12, 0.3), vec4(0.0, 0.05, 0.0, 0.045), vec2(-0.05, 0.0), k);
  else if (g < 0.4) gest(vec4(0.03, 0.03, 0.25, 0.25), vec4(0.05, 0.05, 0.3, 0.12), vec4(0.0, -0.05, 0.0, -0.045), vec2(0.05, 0.0), k);
  else if (g < 0.56) gest(vec4(0.42, 0.32, 1.4, 1.4), vec4(0.02, 0.02, 1.35, 1.35), vec4(0.0, 0.0, 0.0, 0.03), vec2(0.0), k);
  else if (g < 0.68) gest(vec4(-0.32, 0.03, 1.15, 0.25), vec4(0.8, 0.05, 1.3, 0.12), vec4(0.0, -0.05, 0.0, -0.05), vec2(0.0), k);
  else if (g < 0.8) gest(vec4(-0.5, -0.5, 1.2, 1.2), vec4(0.12, 0.12, 0.35, 0.35), vec4(0.0, 0.0, -0.03, 0.02), vec2(0.0), k);
  else if (g < 0.9) gest(vec4(0.75, 0.3, 0.7, 1.35), vec4(0.0, 0.0, 1.95, 1.35), vec4(0.0), vec2(0.08, 0.08), k);
  else gest(vec4(-0.32, -0.32, 1.15, 1.15), vec4(0.8, 0.8, 1.3, 1.3), vec4(0.0, 0.0, 0.0, 0.035), vec2(0.0), k);
}
// saying something with the hands
void say(float g, float k, float t) {
  float w = sin(t * 5.0) * 0.12;
  if (g < 0.35) gest(vec4(0.5 + w, 0.05, 0.4, 0.25), vec4(0.18, 0.05, 1.35, 0.15), vec4(0.05, 0.0, 0.03, 0.03), vec2(0.0), k);
  else if (g < 0.6) gest(vec4(0.35 + w, 0.35 - w, 0.1, 0.1), vec4(0.25, 0.25, 1.15, 1.15), vec4(0.0, 0.0, 0.03, 0.0), vec2(0.0), k);
  else if (g < 0.78) gest(vec4(0.4, 0.4, 0.7, 0.7), vec4(0.05, 0.05, 1.45 + w, 1.4 - w), vec4(0.0), vec2(0.0, 0.12), k);
  else if (g < 0.9) gest(vec4(1.25, 0.0, 0.0, 0.2), vec4(0.35, 0.05, 0.1, 0.1), vec4(-0.22, 0.0, 0.0, 0.0), vec2(0.0), k);
  else gest(vec4(0.2, 0.2, -0.3, -0.3), vec4(0.4, 0.4, 1.4, 1.4), vec4(0.0), vec2(0.14, 0.0), k);
}
void crowd() {
  float t = cTime + iMe.y * 61.0, act = iMe.x, sits = 0.0, gape = 0.0, smile = (iMe.y - 0.3) * 0.5, brow = 0.0;
  aPhase = 0.0; aSwing = 0.0; aArm = 0.0; aTail = 0.0; aWing = vec2(0.0);
  gA = vec4(0.0); gB = vec4(0.0); gC = vec4(0.0); gD = vec4(0.0);
  float span = 3.6 + 3.0 * iMe.y, n = floor(t / span), k = smoothstep(0.0, 0.16, fract(t / span));
  aHead = sin(t * 0.37) * sin(t * 0.21) * 0.8;
  if (act < 0.5) {
    idle(hh(n - 1.0), 1.0 - k);
    idle(hh(n), k);
  } else if (act < 1.5) {
    // by turns: everyone who stands together agrees whose it is
    float turn = floor(cTime / 3.9 + iWith.x), who = floor(hw(turn) * iWith.z), was = floor(hw(turn - 1.0) * iWith.z),
          q = smoothstep(0.0, 0.14, fract(cTime / 3.9 + iWith.x)), fun = step(0.84, hw(turn + 500.0));
    bool me = abs(who - iWith.y) < 0.5, me0 = abs(was - iWith.y) < 0.5;
    if (me0) say(hh(turn - 1.0), 1.0 - q, t); else idle(hh(floor((turn - 1.0) / 2.0) + 77.0), 1.0 - q);
    if (me) say(hh(turn), q, t); else idle(hh(floor(turn / 2.0) + 77.0), q);
    float syll = sin(t * 13.0) * sin(t * 5.3) + 0.25;
    if (me) { gape = max(0.0, syll) * 0.6; gD.y += syll * 0.05; brow = max(0.0, sin(t * 0.9)) * 0.6; aHead = sin(t * 0.8) * 0.35; }
    else { gD.y += max(0.0, sin(t * 4.4)) * 0.12 * step(hh(turn + 50.0), 0.6); aHead = iWith.z > 2.5 ? sin((who - iWith.y) * 6.2832 / iWith.z) * 0.6 : sin(t * 0.5) * 0.12; smile += 0.3; }
    smile = mix(smile, 1.1, fun); gape = mix(gape, 0.45 + 0.3 * abs(sin(t * 8.0)), fun); gC.z += fun * 0.05 * abs(sin(t * 8.0));
  } else if (act < 2.5) {
    // looking the goods over: a hand out to one, held up and turned, put back
    float c = fract(t / 7.5), take = smoothstep(0.1, 0.22, c) * (1.0 - smoothstep(0.86, 0.95, c)), up = smoothstep(0.3, 0.42, c) * (1.0 - smoothstep(0.68, 0.8, c));
    gest(vec4(0.03, 0.03, 0.25, 0.25), vec4(0.05, 0.05, 0.15, 0.3), vec4(0.0, 0.03, 0.05, 0.03), vec2(0.0, 0.3), 1.0 - take);
    gest(vec4(0.95 - 0.35 * up, 0.1, 0.25, 0.4), vec4(0.0, 0.05, 0.35 + 1.0 * up, 0.5), vec4(0.0, 0.0, 0.22 - 0.2 * up, 0.0), vec2(0.1 * up, 0.35 - 0.2 * up), take);
    aHead = sin(t * 0.33) * 0.3; brow = up * 0.7;
  } else if (act < 3.5) {
    // calling out, holding something up, leaning on the board
    float c = floor(t / 4.2), q = smoothstep(0.0, 0.15, fract(t / 4.2)) * (1.0 - smoothstep(0.88, 1.0, fract(t / 4.2))), g = hh(c);
    gest(vec4(0.62, 0.62, 0.1, 0.1), vec4(0.12, 0.12, 0.35, 0.35), vec4(0.0, 0.0, 0.16, 0.0), vec2(0.0), 1.0 - q);
    if (g < 0.4) { gest(vec4(1.9, 0.5, 0.1, 0.2), vec4(0.25 + 0.15 * sin(t * 6.0), 0.1, 0.5, 0.5), vec4(0.1, 0.0, 0.0, 0.0), vec2(0.0, -0.05), q); gape = q * (0.55 + 0.35 * sin(t * 6.0)); }
    else say(g * 1.6 - 0.62, q, t);
    aHead = sin(t * 0.7) * 0.6; smile = 0.7;
  } else if (act < 4.5) {
    // sitting: a cup to the mouth now and then, a word to the next, leaning in and back
    sits = 1.0;
    float c = floor(t / 6.5), f = fract(t / 6.5), drink = hh(c) < 0.45 ? smoothstep(0.1, 0.25, f) * (1.0 - smoothstep(0.5, 0.65, f)) : 0.0,
          word = hh(c + 31.0) < 0.5 ? 1.0 : 0.0;
    gA = vec4(0.62 + 0.3 * drink, 0.62, 0.45 - 0.1 * drink, 0.5); gB = vec4(0.05, 0.05, 0.75 + 1.05 * drink, 0.8);
    gC.z = mix(0.02 + 0.12 * hh(c - 1.0), 0.02 + 0.12 * hh(c), smoothstep(0.0, 0.2, f)) - 0.06 * drink; gD.y = -0.12 * drink;
    gape = max(0.0, sin(t * 13.0) * sin(t * 5.3) + 0.25) * 0.6 * word * (1.0 - drink); smile += 0.4 + word * 0.3;
    aHead = (hh(c + 9.0) - 0.5) * 1.1 * smoothstep(0.0, 0.1, f) * (1.0 - smoothstep(0.9, 1.0, f));
  } else if (act < 5.5) {
    // dancing, each people in its own way (STEPS); b counts beats
    float b = cBeat + 0.05, way = iMe.z, mine = mod(iWith.y, 2.0), s = sin(b * 1.5708 + 3.14159 * mine);
    smile = 1.0;
    if (way < 0.5) {
      // on the one: down on the beat, over to one side and the other, the arms up on every eighth
      float up = max(0.0, 1.0 - abs(mod(b, 8.0) - 0.4) * 0.9);
      aPhase = b * 3.14159; aSwing = 0.24;
      gA = vec4(0.45 + 0.35 * s + 1.5 * up, 0.45 - 0.35 * s + 1.5 * up, 0.4, 0.4); gB = vec4(0.3, 0.3, 1.1 - 0.7 * up, 1.1 - 0.7 * up);
      gC = vec4(0.22 * s, 0.1 * s, 0.03, 0.07 * s); gD.x = -0.12 * s; gape = 0.3 * up; aHead = 0.25 * s;
    } else if (way < 1.5) {
      // very upright, hands on hips, a step to the side and back, and on every eighth a bow
      float bow = smoothstep(0.0, 0.4, mod(b, 8.0) - 6.4) * (1.0 - smoothstep(0.0, 0.3, mod(b, 8.0) - 7.6)), q = sin(b * 1.5708);
      aPhase = b * 3.14159; aSwing = 0.13 * (1.0 - bow);
      gest(vec4(-0.32, -0.32, 1.15, 1.15), vec4(0.8, 0.8, 1.3, 1.3), vec4(0.0, 0.0, -0.05, 0.09 * q), vec2(0.0), 1.0 - bow);
      gest(vec4(0.1, -0.4, 0.3, 1.2), vec4(0.1, 0.2, 0.2, 0.5), vec4(0.0, 0.0, 0.5, 0.0), vec2(0.0, 0.2), bow);
    } else if (way < 2.5) {
      // low, heavy on the ground, arms held out like wings, tipping
      float q = sin(b * 0.7854 + 3.14159 * mine);
      aPhase = b * 3.14159; aSwing = 0.4;
      gA = vec4(0.25, 0.25, 0.0, 0.0); gB = vec4(1.25 + 0.3 * q, 1.25 - 0.3 * q, 0.25, 0.25);
      gC = vec4(0.3 * q, 0.16 * q, 0.16, 0.03 * q); gD.x = 0.1 * q; aHead = 0.3 * q;
    } else if (way < 3.5) {
      // hardly moving their feet: arms up like something growing, leaning all one way and then the other
      float q = sin(b * 0.39 + iWith.y * 0.35), u = 0.5 + 0.5 * sin(b * 0.196);
      gA = vec4(1.2 + 1.3 * u, 1.2 + 1.3 * u, 0.1, 0.1); gB = vec4(0.45, 0.45, 0.5 - 0.3 * u, 0.5 - 0.3 * u);
      gC = vec4(0.12 * q, 0.2 * q, -0.04, 0.05 * q); gD = vec4(0.12 * q, -0.15 * u, 0.0, 0.0); smile = 0.6;
    } else if (way < 4.5) {
      // turning, turning, one arm up and one behind (crowdAside turns them about)
      aPhase = b * 3.14159; aSwing = 0.2;
      gA = vec4(2.6, -0.5, 0.35, 1.2); gB = vec4(0.3, 0.12, 0.7, 0.4); gC = vec4(0.0, 0.12 * s, -0.08, 0.05 * s); gD.x = -0.1; aHead = 0.35;
    } else {
      // a hop on every beat, and a clap on the second and the fourth
      float clap = max(0.0, 1.0 - abs(mod(b, 2.0) - 1.0) * 3.0);
      aPhase = b * 3.14159; aSwing = 0.5;
      gA = vec4(1.0 + 0.3 * clap, 1.0 + 0.3 * clap, 0.2 + 0.75 * clap, 0.2 + 0.75 * clap); gB = vec4(0.45 * (1.0 - clap), 0.45 * (1.0 - clap), 0.9, 0.9);
      gC = vec4(0.12 * s, 0.05 * s, 0.05, 0.0); gape = 0.35 * clap;
    }
  } else if (act < 6.5) {
    float b = cTime * 1.3 + iMe.y, up = smoothstep(0.35, 0.75, sin(b)) ;
    idle(hh(floor(b / 6.2832 + 0.25)), 1.0 - up);
    gest(vec4(2.5, 2.5, 0.2, 0.2), vec4(0.35, 0.35, 0.45, 0.45), vec4(0.1 * sin(t * 7.0), 0.0, -0.08, 0.0), vec2(0.0, -0.15), up);
    smile = 0.9; gape = 0.55 * up;
  } else if (act > 9.5) {
    // with a pole on the shoulder, one hand up to it
    aPhase = cTime * 3.6 + iWith.y * 0.6; aSwing = 0.3;
    gA = vec4(2.2, 0.1, 0.3, 0.3); gB = vec4(0.1, 0.1, 1.4, 0.3); smile = 0.5;
  } else if (act > 8.5) {
    // walking in the procession, a wave now and then
    float wv = step(0.72, hh(floor(t / 4.0))) * smoothstep(0.0, 0.15, fract(t / 4.0)) * (1.0 - smoothstep(0.8, 1.0, fract(t / 4.0)));
    aPhase = cTime * 3.6 + iMe.y * 9.0; aSwing = 0.34;
    gest(vec4(0.0, 2.35, 0.0, 0.0), vec4(0.05, 0.5 + 0.28 * sin(t * 9.0), 0.0, 0.5), vec4(0.0), vec2(0.06, 0.0), wv);
    smile = 0.8; aHead = sin(t * 0.5) * 0.5; gape = 0.25 * max(0.0, sin(t * 3.0));
  } else if (act > 7.5) {
    // at an instrument: both hands to it, one after the other, on the beat
    float b = cBeat + iWith.y, l = max(0.0, cos(b * 3.14159)), q = max(0.0, -cos(b * 3.14159));
    gA = vec4(0.75 + 0.3 * l, 0.75 + 0.3 * q, 0.35, 0.35); gB = vec4(0.12, 0.12, 0.75, 0.75);
    gC = vec4(0.06 * sin(b * 1.5708), 0.05 * sin(b * 1.5708), 0.14, 0.03 * sin(b * 1.5708)); gD = vec4(0.06 * sin(b * 1.5708), 0.2 + 0.06 * l, 0.0, 0.0); smile = 0.7;
  } else {
    // quiet: hands together, the head bent
    gest(vec4(0.3, 0.3, 1.15, 1.15), vec4(0.0, 0.0, 0.75, 0.75), vec4(0.0, 0.0, 0.04, 0.0), vec2(0.0, 0.28 + 0.03 * sin(t * 0.5)), 1.0);
    aHead = 0.0; smile = -0.3;
  }
  if (iWith.w > 0.5 && act < 1.5) { gA.x = 0.35; gA.z = 0.45; gB.x = 0.03; gB.z = 1.25; } // a cup in the hand
  if (iMe.w > 1.5) gC.z += 0.14;
  gC.y += sin(t * 0.6) * 0.012; gC.z += sin(t * 1.8) * 0.008;
  aPose = vec4(sits, gA.x, gA.y, 0.0);
  aOut = vec4(gB.x, gB.y, gA.z, gA.w);
  aBend = vec4(gB.z, gB.w, gD.x, 0.0);
  aBody = gC;
  aNod = gD.y;
  aCloth = vec4(0.0, 0.0, 0.008, t);
  float bl = fract(t * 0.27 + sin(t * 0.13) * 0.4);
  vBlink = max(0.0, 1.0 - abs(bl - 0.5) / 0.022);
  vMood = vec4(smile, gape, brow, 0.0);
}
vec3 unpack(float v) { vec3 c = vec3(floor(v / 65536.0), floor(mod(v, 65536.0) / 256.0), mod(v, 256.0)) / 255.0; return c * c; }
// those who dance turning go right round, in four beats, every other one the other way
float crowdTurn() { return iMe.x > 4.5 && iMe.x < 5.5 && iMe.z > 3.5 && iMe.z < 4.5 ? cBeat * 1.5708 * (mod(iWith.y, 2.0) < 0.5 ? 1.0 : -1.0) : 0.0; }
// down onto a seat, a bob on the beat, and out of your way; in the figure's own frame
vec3 crowdAside() {
  vec3 o = vec3(0.0);
  if (iMe.x > 3.5 && iMe.x < 4.5) { o.y = iMe.z / instanceMatrix[1].y - 0.82; return o; }
  if (iMe.x > 4.5 && iMe.x < 5.5) o.y += iMe.z > 4.5 ? 0.1 * abs(sin(cBeat * 3.14159)) : iMe.z > 2.5 && iMe.z < 3.5 ? 0.0 : (iMe.z > 1.5 && iMe.z < 2.5 ? -0.11 : -0.07) * abs(cos(cBeat * 3.14159));
  o.y += sin((cTime + iMe.y * 61.0) * 1.8) * 0.006;
  vec2 d = instanceMatrix[3].xz - cYou.xy;
  float l = length(d);
  if (l < 1.0 && l > 0.001) {
    d *= min(0.38, 1.0 - l) / l;
    float s = instanceMatrix[1].y * instanceMatrix[1].y;
    o.x += dot(instanceMatrix[0].xz, d) / s;
    o.z += dot(instanceMatrix[2].xz, d) / s;
  }
  return o;
}
`;

/* ---------- the bodies ---------- */
const BODIES = store('crowds', 40);
const lin = (h) => {
  const c = new THREE.Color(h);
  return [c.r, c.g, c.b];
};
// which of the four colours each point has, and how light a shade of it: 0 for a colour of its own
function slots(geo, look) {
  const c = geo.attributes.color,
    base = [look.cloth, look.trim, look.skin, look.hair].map(lin),
    out = new Float32Array(c.count);
  for (let i = 0; i < c.count; i++) {
    let best = 0.12,
      v = 0;
    for (let k = 0; k < 4; k++) {
      const q = [c.getX(i), c.getY(i), c.getZ(i)].map((x, j) => (x + 0.002) / (base[k][j] + 0.002)),
        hi = Math.max(...q),
        lo = Math.min(...q),
        m = (q[0] + q[1] + q[2]) / 3;
      if (m < 0.25 || m > 1.9) continue;
      const off = (hi - lo) / hi + Math.abs(m - 1) * 0.02;
      if (off < best) (best = off), (v = k + 1 + Math.min(0.99, m / 2));
    }
    out[i] = v;
  }
  geo.setAttribute('slot', new THREE.BufferAttribute(out, 1));
}
const pack = (h) => {
  const [r, g, b] = lin(h).map((v) => Math.round(Math.sqrt(v) * 255));
  return r * 65536 + g * 256 + b;
};
// how many different bodies: a child, an old one, the rest grown
const kinds = () => (Q.lite ? 3 : (Q.outline || 0) >= 2 ? 8 : 5);
const lookFor = (seed, age, body, climate, cup) => {
  const { look, r } = dressOf([0x6a6a5a, 0x7a5a3a, 0x4a5a7a, 0x8a6a4a, 0x5a6a4a, 0x8a4a3a, 0x6a5a7a, 0xa08a60][seed % 8], 0, seed, null, age === 'grown' ? undefined : age, climate, body); // prettier-ignore
  if (cup && age !== 'child') (look.tankard = 1), (look.grip = 1), (look.staff = look.satchel = 0);
  return { look, r };
};
function bodyFor(i, body, climate, cup, seed) {
  const age = i === 0 ? 'child' : i === 1 ? 'old' : 'grown',
    key = [i, body ? JSON.stringify(body).length + body.body + (body.palette && (body.palette.key || body.palette.id)) : '', climate, cup ? 1 : 0, seed, feline() ? 'cat' : '', Q.label].join(); // prettier-ignore
  let e = BODIES.get(key);
  if (e) return e;
  const { look, r } = lookFor(seed * 31 + i * 977 + 5, age, body, climate, cup);
  if (feline()) look.cat = { fur: furOf(seed + i), eye: eyeOf(seed + i) };
  const full = personModel(look).clone();
  full.deleteAttribute('uv');
  if (look.cat) look.skin = look.hair = look.cat.fur;
  slots(full, look);
  const far = coarse(full, 0.05);
  smoothNormals(far);
  for (const g of [full, far]) g.deleteAttribute('ink');
  const how = { bend: true, person: true, face: !look.cat, crowd: GLSL },
    mats = [full, far].map((g, j) => {
      const m = celMat(null, { rim: true, actor: true, edge: linesOn() && !j ? 0.004 : 0 }),
        u = Object.assign({}, look.cat ? {} : faceOf(look, r), { aGaze: { value: new THREE.Vector2() } }, U);
      return patch(m, 'crowd' + (look.cat ? 'c' : '') + j, (sh) => joints(sh, u, how, true));
    }),
    line = outlineOn(1) && outlineMat(70, (sh) => joints(sh, U, how, false), 'crowd', 0.0055);
  for (const m of mats) m.dispose = () => {}; // kept with the body
  e = { full, far, mats, line, look, dispose: () => (full.dispose(), far.dispose()) };
  for (const g of [full, far]) g.kept = true;
  BODIES.set(key, e);
  return e;
}

/* ---------- a crowd in its place ---------- */
const HERE = new Map(); // by area: the crowd drawn there
const M = new THREE.Matrix4(),
  T = new THREE.Vector3(),
  E = new THREE.Quaternion(),
  UP = new THREE.Vector3(0, 1, 0),
  Z = new THREE.Vector3();
class Crowd {
  constructor(list, area, body, climate) {
    this.list = list;
    this.group = new THREE.Group();
    this.sorts = [];
    this.looked = -9;
    const town = (area || '').split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7),
      many = kinds(),
      of = new Map();
    for (const q of list) {
      const cup = q.act === 'sit' || q.cup,
        i = q.age === 'child' ? 0 : q.age === 'old' ? 1 : 2 + (q.n % (many - 2)),
        k = i + (cup ? 'c' : '') + (q.body ? q.body.body : '');
      if (!of.has(k)) of.set(k, { e: bodyFor(i, q.body || body, climate, cup, (V.S.seed + town) % 9973), who: [] });
      of.get(k).who.push(q);
    }
    for (const { e, who } of of.values()) {
      const s = { who, meshes: [] };
      for (const j of [0, 1]) {
        const g = (j ? e.far : e.full).clone(), // (its own list of numbers for each; the points themselves are shared)
          src = j ? e.far : e.full;
        for (const a in src.attributes) g.setAttribute(a, src.attributes[a]);
        g.setIndex(src.index);
        for (const a of ['iMe', 'iWith', 'iCol'])
          g.setAttribute(a, new THREE.InstancedBufferAttribute(new Float32Array(who.length * 4), 4));
        g.kept = true;
        const m = new THREE.InstancedMesh(g, e.mats[j], who.length);
        m.count = 0;
        m.frustumCulled = false;
        m.userData.crowd = true;
        m.dispose = () => {};
        g.dispose = () => {};
        this.group.add(m);
        if (e.line) addOutline(m, 1, 70, e.line).dispose = () => {};
        s.meshes.push(m);
      }
      for (const q of who) {
        const own = lookFor(q.seed, q.age, q.body || body, climate, 0).look;
        q.col = [own.cloth, own.trim, own.skin, own.hair].map(pack);
        if (feline()) q.col[2] = q.col[3] = pack(furOf(q.seed));
        q.tall = (0.93 + ((q.seed % 97) / 97) * 0.14) * (q.age === 'child' ? 0.6 + (q.seed % 5) * 0.035 : 1);
      }
      this.sorts.push(s);
    }
    if (blob(0.5).visible && list.some((q) => q.act !== 'sit')) {
      const b = blob(0.5),
        stand = list.filter((q) => q.act !== 'sit');
      this.shade = new THREE.InstancedMesh(b.geometry, b.material, stand.length);
      stand.forEach((q, i) => this.shade.setMatrixAt((q.shade = i), M.makeTranslation(q.X, q.Y + 0.05, q.Z)));
      this.shade.renderOrder = 1;
      this.shade.frustumCulled = false;
      this.shade.userData.blob = true;
      this.group.add(this.shade);
    }
    this.walks = list.some((q) => q.a !== undefined);
    this.middle = new THREE.Vector3();
    for (const q of list) this.middle.add(T.set(q.X, q.Y, q.Z));
    this.middle.divideScalar(list.length);
    this.wide = Math.max(...list.map((q) => Math.hypot(q.X - this.middle.x, q.Z - this.middle.z))) + 2;
  }
  // near ones from the whole model, the others from the coarse one; looked at again a few times a second
  sort(px, pz) {
    for (const s of this.sorts) {
      const n = [0, 0];
      for (const q of s.who) {
        if (!inView(q.X - px, q.Z - pz, -8)) continue; // behind one's back
        const d = Math.hypot(q.X - px, q.Z - pz),
          j = d < NEAR + (q.close ? 1 : 0) ? 0 : 1,
          m = s.meshes[j],
          i = n[j]++,
          a = m.geometry.attributes;
        q.close = !j;
        m.setMatrixAt(
          i,
          M.compose(T.set(q.X, q.Y, q.Z), E.setFromAxisAngle(UP, q.ry), Z.set(q.tall * 1.03, q.tall, q.tall * 1.03)),
        );
        a.iMe.setXYZW(i, Math.max(0, DOES.indexOf(q.act)), (q.seed % 1000) / 1000, q.h || 0, q.age === 'child' ? 0 : q.age === 'old' ? 2 : 1); // prettier-ignore
        a.iWith.setXYZW(i, q.with[0], q.with[1], q.with[2], q.cup ? 1 : 0);
        a.iCol.setXYZW(i, ...q.col);
      }
      s.meshes.forEach((m, j) => {
        m.count = n[j];
        m.visible = n[j] > 0;
        m.instanceMatrix.needsUpdate = true;
        for (const k of ['iMe', 'iWith', 'iCol']) m.geometry.attributes[k].needsUpdate = true;
      });
    }
  }
  drop() {
    for (const s of this.sorts)
      for (const m of s.meshes) {
        THREE.InstancedMesh.prototype.dispose.call(m); // (its bodies' points go with it, and are sent again if it comes back)
        THREE.BufferGeometry.prototype.dispose.call(m.geometry);
      }
  }
}
// who stands with whom: those of one tile and one act, in the order they come
function mates(list) {
  const by = new Map();
  for (const q of list) {
    const k = [q.x, q.y, q.act].join();
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(q);
  }
  for (const [k, l] of by) {
    const h = [...k].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 977, 5) / 97.7;
    l.forEach((q, i) => (q.with = [h, i, l.length]));
  }
}
function crowdGroup(area, at, ts, body, climate, frame, now) {
  const c = R.crowdIn(V.S, area),
    old = HERE.get(area);
  if (!c || !c.folk.length) {
    if (old) old.drop(), HERE.delete(area);
    return null;
  }
  const key = [frame, Q.label, feline(), V.S.seed, V.S.realm, c.folk.map((q) => q.n + q.act).join(' '), c.kind, body && body.palette && (body.palette.key || body.palette.id)].join(); // prettier-ignore
  if (old && old.key === key) return old.group;
  if (old) old.drop();
  const list = c.folk.map((q) => {
    const [X, Y, Zz] = at(q.y * R.W + q.x, q.px * ts, q.pz * ts);
    return Object.assign({}, q, { X, Y, Z: Zz });
  });
  if (c.kind === 'feast') {
    const [X0, , Z0] = at(18 * R.W + 18, 0, 0);
    for (const q of list) {
      if (q.act === 'dance') q.h = Math.max(0, STEPS.indexOf(c.steps));
      if (q.act !== 'walk' && q.act !== 'bear') continue;
      // round the well: from here on they are moved along (moveCrowds)
      Object.assign(q, { ox: X0, oz: Z0, a: q.ry - Math.PI / 2, r: q.h, h: 0 });
    }
  }
  mates(list);
  const n = new Crowd(list, area, body, climate);
  n.key = key;
  HERE.set(area, n);
  n.sort(now.x, now.z);
  return n.group;
}
let clock = 0;
function moveCrowds(dt, px, pz, still) {
  if (!HERE.size) return;
  clock += still ? 0 : dt;
  U.cTime.value = clock % 3600;
  U.cBeat.value = still ? 0 : beatOn() ? beats() % 4096 : (tuneBeats() === null ? clock * 1.6 : tuneBeats()) % 4096;
  U.cYou.value.set(px, pz, 0);
  for (const c of HERE.values()) {
    if (!c.group.parent) continue;
    if (c.walks) march(c, px, pz);
    if (Math.abs(clock - c.looked) < 0.3 && c.eye === SEEN.n) continue;
    c.eye = SEEN.n;
    c.looked = clock;
    if (!c.walks) c.sort(px, pz);
  }
}
// the procession: a step on, everybody and what they carry (0.8 metres a second)
const RING = 6.6;
function march(c, px, pz) {
  const on = (U.cTime.value * 0.8) / RING;
  for (const q of c.list) {
    if (q.a === undefined) continue;
    q.X = q.ox + Math.sin(q.a + on) * q.r;
    q.Z = q.oz + Math.cos(q.a + on) * q.r;
    q.ry = q.a + on + Math.PI / 2;
    if (q.shade !== undefined) c.shade.setMatrixAt(q.shade, M.makeTranslation(q.X, q.Y + 0.05, q.Z));
  }
  if (c.shade) c.shade.instanceMatrix.needsUpdate = true;
  turnFeast(on);
  c.sort(px, pz);
}
// where they stand, for those who would step round them (life.js)
function* crowded() {
  for (const c of HERE.values()) if (c.group.parent) yield* c.list;
}
STANDERS.push(crowded);
function forgetCrowds() {
  for (const c of HERE.values()) c.drop();
  HERE.clear();
}
export { crowdGroup, moveCrowds, crowded, forgetCrowds };
