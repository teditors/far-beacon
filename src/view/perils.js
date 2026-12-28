/* What the land and the people on the road look like when they are trouble (commission 12): dark ice, wet ground that
   shines, scarred slopes, a river over its banks, grass fires and their smoke, and the smoke of a camp you are looking
   for. Where they are and when comes from the rules (rules/hazards.js, rules/plans.js): what is drawn is what is there. */
import * as THREE from 'three';
import { plainLit } from './cel.js';
import { P, R, TS, V } from './ctx.js';
import { fire, flame, pillar } from './fx.js';
import { Q } from './quality.js';

const REACH = 3; // tiles
const PICTURES = {
  // grey-blue, thin to nothing at the edge, with white cracks that branch
  ice(g, n) {
    blot(g, n, 'rgba(24,44,66,0.86)', 'rgba(40,66,90,0.6)');
    g.strokeStyle = 'rgba(226,240,250,0.9)';
    for (let i = 0; i < 9; i++) crack(g, n / 2, n / 2, i * 0.72 + 0.2, n * 0.4, 3);
  },
  // wet: darker, with long pale shines lying on it
  sand(g, n) {
    blot(g, n, 'rgba(70,58,44,0.72)', 'rgba(94,80,60,0.5)');
    g.fillStyle = 'rgba(240,236,214,0.55)';
    for (let i = 0; i < 11; i++) {
      const y = n * (0.24 + 0.052 * i),
        w = n * (0.1 + 0.16 * Math.abs(Math.sin(i * 2.1)));
      g.beginPath();
      g.ellipse(n / 2 + Math.sin(i * 3.7) * n * 0.2, y, w, n * 0.008, 0, 0, 7);
      g.fill();
    }
  },
  // pale streaks down the slope, and stones that have come to rest
  rock(g, n) {
    g.strokeStyle = 'rgba(222,216,204,0.75)';
    for (let i = 0; i < 9; i++) {
      g.lineWidth = n * (0.012 + 0.016 * Math.abs(Math.sin(i * 1.7)));
      g.beginPath();
      g.moveTo(n * (0.2 + i * 0.07), n * 0.14);
      g.quadraticCurveTo(n * (0.24 + i * 0.065), n * 0.5, n * (0.16 + i * 0.085), n * 0.86);
      g.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const x = n * (0.14 + 0.72 * frac(i * 0.618)),
        y = n * (0.4 + 0.46 * frac(i * 0.377)),
        r = n * (0.006 + 0.018 * frac(i * 0.753));
      g.fillStyle = i % 3 ? '#cfc8bb' : '#8d867b';
      g.beginPath();
      g.ellipse(x, y, r * 1.3, r, i, 0, 7);
      g.fill();
    }
  },
  // brown water, with foam
  flood(g, n) {
    blot(g, n, 'rgba(104,78,48,0.95)', 'rgba(120,92,60,0.9)');
    g.strokeStyle = 'rgba(238,228,206,0.7)';
    g.lineWidth = n * 0.008;
    for (let i = 0; i < 12; i++) {
      const y = n * (0.12 + 0.066 * i);
      g.beginPath();
      g.moveTo(n * (0.12 + 0.2 * frac(i * 0.61)), y);
      g.quadraticCurveTo(n * 0.5, y + n * 0.03 * Math.sin(i), n * (0.62 + 0.28 * frac(i * 0.37)), y);
      g.stroke();
    }
  },
  // black, with a little grey in it
  scorched(g, n) {
    blot(g, n, 'rgba(22,18,16,0.86)', 'rgba(34,28,24,0.7)');
    g.fillStyle = 'rgba(150,142,132,0.4)';
    for (let i = 0; i < 60; i++) g.fillRect(n * (0.14 + 0.72 * frac(i * 0.618)), n * (0.14 + 0.72 * frac(i * 0.377)), 2, 2);
  },
};
const frac = (x) => x - Math.floor(x);
function blot(g, n, mid, rim) {
  for (const [c, k] of [
    [rim, 0.47],
    [mid, 0.4],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2,
        r = n * k * (0.84 + 0.1 * Math.sin(a * 3 + k * 9) + 0.06 * Math.sin(a * 7 + 1));
      g.lineTo(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r);
    }
    g.fill();
  }
}
function crack(g, x, y, a, len, w) {
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  for (let k = 1; k <= 5; k++) {
    a += Math.sin(k * 5.3 + len) * 0.4;
    x += (Math.cos(a) * len) / 5;
    y += (Math.sin(a) * len) / 5;
    g.lineTo(x, y);
  }
  g.stroke();
  if (w > 1.5) crack(g, x, y, a + 0.7, len * 0.4, w * 0.5), crack(g, x, y, a - 0.6, len * 0.35, w * 0.5);
}
const MATS = {};
function matOf(id) {
  if (MATS[id]) return MATS[id];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  PICTURES[id](cv.getContext('2d'), 256);
  const m = plainLit(
    new THREE.MeshLambertMaterial({
      map: new THREE.CanvasTexture(cv),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  m.kept = true;
  m.dispose = () => {};
  return (MATS[id] = m);
}
/* A picture laid over the ground, following it: `size` metres across, turned a little, `up` above it. */
function laid(id, x, z, size, turn, up, ground) {
  const n = Q.lite ? 6 : 10,
    g = new THREE.PlaneGeometry(size, size, n, n).rotateX(-Math.PI / 2).rotateY(turn),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) a.setY(i, ground(x + a.getX(i), z + a.getZ(i)) + up);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, matOf(id));
  g.faceted = true; // (left as it is by scene.js facet)
  m.position.set(x, 0, z);
  m.renderOrder = 1;
  m.name = 'peril:' + id;
  return m;
}
const UP = { ice: 0.07, sand: 0.07, rock: 0.09, flood: 0.55, scorched: 0.08 };
/* Everything of the kind near you, as one group, or null. at(i): the middle of a tile in the scene; ground(x, z): what
   one stands on there; roadPlace(kind): what stands at a place on the road (scene.js). */
function perilsMesh(s, at, ground, roadPlace) {
  if (!R.inOverworld(s)) return null;
  const out = new THREE.Group(),
    p = s.player,
    lay = (id, i) => {
      const [x, , z] = at(i);
      out.add(laid(id, x, z, id === 'flood' ? TS * 1.25 : TS * 0.86, (i % 7) * 0.9, UP[id], ground));
    };
  let burning = [];
  for (const h of R.hazardsNear(s, REACH)) {
    const i = h.y * R.W + h.x;
    if (h.kind === 'fire') burning.push(i);
    else lay(h.kind, i);
  }
  const f = R.fireNow(s, s.area, s.time);
  if (f) {
    // the front of it, seen from far off by its smoke; near by, by its flames; and behind it the black land
    const all = [...f.reach.keys()].filter((i) => R.alight(f, i, s.time)),
      far = (i) => Math.hypot((i % R.W) - p.x, Math.floor(i / R.W) - p.y);
    all.sort((a, b) => far(a) - far(b));
    burning = all.filter((i) => far(i) <= 5).slice(0, Q.lite ? 4 : 8);
    // a line of it across each tile, square to the wind: low, broken, with one tall one in it
    const turn = -((f.wind * Math.PI) / 4 + Math.PI / 2);
    for (const i of burning)
      for (let k = 0, n = Q.lite ? 4 : 7; k < n; k++) {
        const u = ((k + 0.3 + 0.4 * frac(i * 0.37 + k * 0.618)) / n - 0.5) * TS * 1.05,
          v = Math.sin(u * 0.4 + i) * 2.2,
          [x, , z] = at(i, u * Math.cos(turn) + v * Math.sin(turn), v * Math.cos(turn) - u * Math.sin(turn)),
          tall = k === i % n,
          m = tall
            ? fire(2.4 + frac(i * 0.19), true)
            : flame(3.4 + 1.6 * frac(k * 0.77 + i), 1.3 + 1.5 * frac(i * 0.19 + k * 0.5));
        m.position.set(x, ground(x, z) - 0.1, z);
        out.add(m);
      }
    for (const i of [all[0], all[Math.floor(all.length / 2)], all[all.length - 1]].filter(
      (i, n, l) => i !== undefined && l.indexOf(i) === n,
    )) {
      const [x, y, z] = at(i),
        m = pillar('smoke', 140, 7, 0x7a6858, 0.72, 16);
      m.position.set(x, y, z);
      out.add(m);
    }
    for (const i of f.reach.keys()) if (far(i) <= REACH && R.scorched(f, i, s.time)) lay('scorched', i);
  }
  // somebody's camp: the one you have promised to come to, or the thief's
  const q = R.planMark(s);
  if (q && q.area === s.area) {
    const [x, y, z] = at(q.y * R.W + q.x),
      m = pillar('smoke', 90, 3.2, 0xb8b0a4, 0.85, 14);
    m.position.set(x, y, z);
    out.add(m);
    if (Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y)) <= 3) {
      const c = fire(0.8);
      c.position.set(x + 2, ground(x + 2, z), z);
      out.add(c);
      const g = roadPlace(q.kind);
      g.position.set(x, ground(x, z), z);
      g.rotation.y = Math.atan2(P.x - x, P.z - z);
      out.add(g);
    }
  }
  return out.children.length ? out : null;
}
// Who stands before you in a moment with somebody in it: { cloth, hat, seed, what }, or null.
const WHO = {
  asked: [0x7a5a48, 0xa08a6a],
  follower: [0x5a5c60, 0x4a4c50],
  camp: [0x5a5c60, 0x4a4c50],
  shaft: [0x7a5a48, 0xa08a6a],
  child: [0x6a6e54, 0x8a7a5a],
  mired: [0x8a7a5a, 0x6a5a40],
};
let where = null; // where they stand: a few steps before you, as you were facing when it began
function whoIsHere(s) {
  const m = s.moment;
  if (!m || !WHO[m.id]) return (where = null);
  if (!where || where.id !== m.id || where.a !== s.area)
    where = { id: m.id, a: s.area, x: P.x - Math.sin(P.yaw) * 6.4, z: P.z - Math.cos(P.yaw) * 6.4 };
  V.meetD = 6.4; // for the eye (ui.js aimAt)
  V.meetH = 1.7;
  return { x: where.x, z: where.z, cloth: WHO[m.id][0], hat: WHO[m.id][1], seed: s.seed + Math.floor(s.time / 1440) };
}
/* Walking with nothing to see (rules/astray.js veer): how fast you turn without knowing it. Asked of the rules once a step. */
let drift = { t: -1, v: 0 };
function veerNow(s) {
  if (drift.t !== s.time || drift.a !== s.area) drift = { t: s.time, a: s.area, v: R.veer(s) };
  return drift.v;
}
// Whether anything burns within hearing, for the sound: 0 to 1.
function roar(s) {
  if (!R.inOverworld(s)) return 0;
  const f = R.fireNow(s, s.area, s.time);
  if (!f) return 0;
  let d = 99;
  for (const i of f.reach.keys())
    if (R.alight(f, i, s.time))
      d = Math.min(d, Math.max(Math.abs((i % R.W) - s.player.x), Math.abs(Math.floor(i / R.W) - s.player.y)));
  return d > 6 ? 0 : 1 - d / 7;
}
const mapGlyph = (g, x, y, r) => {
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + r, y + r * 0.8);
  g.lineTo(x - r, y + r * 0.8);
  g.closePath();
  g.fillStyle = '#ff9a2a';
  g.fill();
  g.lineWidth = 1.2;
  g.strokeStyle = '#2a1408';
  g.stroke();
};
export { mapGlyph, perilsMesh, roar, veerNow, whoIsHere };
