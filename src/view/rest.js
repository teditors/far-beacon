/* How people lie on beds and sit on seats without sinking into them (commission 15, after Andrew's pictures). Nothing here knows how high
   any bed, chair or pillow is: it is measured from the models themselves (heights.js), so a new bed, seat, people or way of dressing needs no numbers.

     seatOf(geo, x, z)   how high one sits on it at a point
     posed(geo, how)     where a person's points are in a pose, as the actors' shader puts them (actors.js, `joint`)
     lay(mesh, bed, x)   lays a person on a bed's model, x metres from its middle: { y, z, nod } so the back rests on what is under it and
                         the head on the pillow, and `over`, a blanket fallen over them, in the bed's own colours
     sunk()              everybody drawn now, and how deep any of them is in the floor, their seat or bed (tools/sinking.py) */
import * as THREE from 'three';
import { kit } from './kit.js';
import { grid } from './shape.js';
import { tools } from './furniture.js';
import { addOutline } from './outline.js';
import { asThing, stuffMat } from './things.js';
import { CELL, arr, heights, topOf } from './heights.js';
import { store } from './stores.js';

// the middle one of some heights
const middle = (list) => (list.length ? list.sort((a, b) => a - b)[list.length >> 1] : 0);
function under(top, x0, x1, z0, z1) {
  const out = [];
  for (let x = x0; x <= x1 + 1e-6; x += CELL)
    for (let z = z0; z <= z1 + 1e-6; z += CELL) {
      const y = top.at(x, z);
      if (y > -1) out.push(y);
    }
  return out;
}
const seatOf = (geo, x, z) => middle(under(topOf(geo), x - 0.12, x + 0.12, z - 0.1, z + 0.12));

/* ---------- a person's points in a pose ---------- */
const { sin, cos, max, min } = Math,
  ramp = (a, b, v) => ((v = max(0, min(1, (v - a) / (b - a)))), v * v * (3 - 2 * v));
/* The same sums as `joint` in actors.js, for the joints a person has: how: { pose: [x, y, z, w], nod, swing, phase, arm, head }. */
function posed(geo, how) {
  const p = arr(geo.attributes.position),
    bone = arr(geo.attributes.bone),
    piv = arr(geo.attributes.pivot),
    knee = arr(geo.attributes.knee),
    out = new Float32Array(p.length),
    [sit, left, right, bent] = how.pose || [0, 0, 0, 0],
    nod = how.nod || 0,
    swing = how.swing || 0,
    arm = how.arm || 0,
    head = how.head || 0,
    s = sin(how.phase || 0),
    c = cos(how.phase || 0);
  let x, y, z;
  const turn = (a, py, pz) => {
    const q = cos(a),
      r = sin(a),
      Y = y - py,
      Z = z - pz;
    y = q * Y - r * Z + py;
    z = r * Y + q * Z + pz;
  };
  for (let i = 0; i < p.length; i += 3) {
    x = p[i];
    y = p[i + 1];
    z = p[i + 2];
    const v = i / 3,
      b = bone ? bone[v] : 0;
    if (sit > 0.01 && b < 2.5 && y < 0.96) {
      const Y = y;
      turn(1.5 * ramp(0.55, 0.43, Y) * sit, 0.49, 0);
      turn(-1.5 * ramp(0.96, 0.84, Y) * sit, 0.9, 0);
    } else {
      let a = 0,
        e = 0;
      if (b > 0.5 && b < 1.5) (a = s * swing), (e = swing * 1.7 * max(0, -c));
      else if (b > 1.5 && b < 2.5) (a = -s * swing), (e = swing * 1.7 * max(0, c));
      else if (b > 2.5 && b < 3.5) (a = -s * swing * 0.8 - arm - left), (e = -0.18 - swing * (0.5 - 0.35 * s) - arm * 0.4 - bent);
      else if (b > 3.5 && b < 4.5) (a = s * swing * 0.8 - arm - right), (e = -0.18 - swing * (0.5 + 0.35 * s) - arm * 0.4 - bent);
      if (knee && knee[v * 4 + 3] > 0) turn(e * knee[v * 4 + 3], knee[v * 4 + 1], knee[v * 4 + 2]);
      if (a) turn(a, piv[i + 1], piv[i + 2]);
      if ((b > 4.5 && b < 5.5) || b > 7.5) {
        if (nod && (b < 8.5 || b > 12.5)) turn(nod, piv[i + 1], piv[i + 2]);
        if (head) {
          const X = x - piv[i],
            Z = z - piv[i + 2];
          x = cos(head) * X + sin(head) * Z + piv[i];
          z = -sin(head) * X + cos(head) * Z + piv[i + 2];
        }
      }
    }
    out[i] = x;
    out[i + 1] = y;
    out[i + 2] = z;
  }
  return out;
}

/* ---------- lying down ---------- */
const LIE = [0, 0.1, 0.1, 0.06], // the arms a little forward, to lie beside the body and not under it
  EYES = 1.66, // how high a model's eyes are
  PILLOW = -0.74, // where along a bed the eyes come: over the pillow
  GIVE = 0.012; // how far a body presses in
// so many of the list are no larger than this (0 to 1)
const nearlyAll = (list, k) => (list.length ? list.sort((a, b) => a - b)[Math.floor((list.length - 1) * k)] : 0);
const LAID = store('sleepers', 400);
function lay(mesh, bed, x) {
  const geo = mesh.geometry,
    S = mesh.scale,
    key = [geo.uuid, bed.uuid, x.toFixed(2), S.x.toFixed(3), S.y.toFixed(3)].join();
  if (LAID.has(key)) return LAID.get(key);
  const top = topOf(bed),
    z = PILLOW + EYES * S.y + (1 - S.y) * 0.2, // (a child lower, its shoulders off the pillow)
    bone = arr(geo.attributes.bone),
    p = posed(geo, { pose: LIE }),
    n = p.length / 3,
    // how high the body must lie for this point to touch what is under it
    need = (q, i) => top.at(x + q[i * 3] * S.x, z - q[i * 3 + 1] * S.y) - q[i * 3 + 2] * S.z;
  const back = [];
  for (let i = 0; i < n; i++) {
    const h = p[i * 3 + 1];
    if (bone[i] < 0.5 && h > 0.95 && h < 1.34 && Math.abs(p[i * 3]) < 0.17) {
      const v = need(p, i);
      if (v > -1) back.push(v);
    }
  }
  let y = nearlyAll(back, 0.97) - GIVE,
    nod = 0;
  // the head is lifted until it lies on the pillow and not in it; hair gives, a skull does not
  const skull = bone.includes(13) ? 13 : 5,
    piv = arr(geo.attributes.pivot),
    head = [];
  for (let i = 0; i < n; i++) if (bone[i] === skull) head.push(p[i * 3], p[i * 3 + 1] - piv[i * 3 + 1], p[i * 3 + 2] - piv[i * 3 + 2], piv[i * 3 + 1], piv[i * 3 + 2]); // prettier-ignore
  for (let over = 1; ; nod += 0.05) {
    const c = cos(nod),
      s = sin(nod),
      list = [];
    for (let i = 0; i < head.length; i += 5) {
      const Y = c * head[i + 1] - s * head[i + 2] + head[i + 3],
        v = top.at(x + head[i] * S.x, z - Y * S.y) - (s * head[i + 1] + c * head[i + 2] + head[i + 4]) * S.z;
      if (v > -1) list.push(v);
    }
    over = nearlyAll(list, 0.98) - GIVE * 2 - y;
    if (over <= 0) break;
    if (nod > 0.7) {
      y += over;
      break;
    }
  }
  const out = { y, z, nod, pose: LIE, over: blanket(p, bone, bed, top, { x, y, z, S }) };
  if (LAID.size > 60) LAID.delete(LAID.keys().next().value);
  LAID.set(key, out);
  return out;
}
/* The blanket: a cloth let fall over whoever lies there. It lies on the highest of the body and the bed under each point of it, slopes away
   from the body no steeper than cloth does, and is tucked into the bed's own cover at its edges, in the same colour. */
function blanket(p, bone, bed, top, at) {
  const { x, y, z, S } = at,
    body = [];
  for (let i = 0; i < p.length; i += 9) {
    if (bone[i / 3] > 4.5 || (p[i + 2] < 0 && p[i + 5] < 0 && p[i + 8] < 0)) continue; // the head stays out, and the back is below
    for (let j = 0; j < 9; j += 3) body.push(x + p[i + j] * S.x, y + p[i + j + 2] * S.z, z - p[i + j + 1] * S.y);
  }
  const lies = heights(body, null, 9, null, true),
    mid = middle(under(top, -0.2, 0.2, 0.1, 0.7));
  let w = 0;
  while (w < 1 && top.at(w + 0.02, 0.4) > mid - 0.09) w += 0.02; // the bed's edge
  const both = Math.abs(x) > 0.1, // somebody may lie on the other side
    edge = [Math.min(x > 0.1 ? -0.1 : -w - 0.03, lies.x0 - 0.03), Math.max(x < -0.1 ? 0.1 : w + 0.03, lies.x1 + 0.03)],
    z0 = z - 1.24 * S.y,
    z1 = Math.max(top.z1 - 0.01, z + 0.06),
    cols = Math.round((edge[1] - edge[0]) / 0.05),
    rows = Math.round((z1 - z0) / 0.06),
    N = cols + 1,
    X = (c) => edge[0] + ((edge[1] - edge[0]) * c) / cols,
    Z = (r) => z0 + ((z1 - z0) * r) / rows,
    bedAt = (a, b) => (Math.abs(a) > w || b > top.z1 - 0.03 ? mid - 0.1 : Math.max(top.at(a, b), mid - 0.03)),
    flat = new Float32Array(N * (rows + 1)),
    hard = new Float32Array(N * (rows + 1));
  for (let r = 0; r <= rows; r++)
    for (let c = 0; c <= cols; c++) {
      let h = -Infinity;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) h = Math.max(h, lies.at(X(c) + a * 0.04, Z(r) + b * 0.045));
      const k = r * N + c;
      flat[k] = bedAt(X(c), Z(r)) + 0.014;
      hard[k] = Math.max(h + 0.016, flat[k]);
    }
  let h = hard.slice();
  // no steeper than cloth falls
  const fall = (k, n, d) => (h[k] = Math.max(h[k], h[n] - d));
  for (let t = 0; t < 2; t++)
    for (let r = 0; r <= rows; r++)
      for (let c = 0; c <= cols; c++) {
        const [R, C] = t ? [rows - r, cols - c] : [r, c],
          k = R * N + C,
          e = t ? 1 : -1;
        if (R + e >= 0 && R + e <= rows) fall(k, k + e * N, 0.075);
        if (C + e >= 0 && C + e <= cols) fall(k, k + e, 0.055);
      }
  for (let t = 0; t < 2; t++) {
    const g = h.slice();
    for (let r = 1; r < rows; r++)
      for (let c = 1; c < cols; c++) {
        const k = r * N + c;
        g[k] = Math.max(hard[k], (h[k] * 2 + h[k - 1] + h[k + 1] + h[k - N] + h[k + N]) / 6);
      }
    h = g;
  }
  // its edges: tucked in where they lie on the bed, hanging where they are over the side
  for (let r = 0; r <= rows; r++)
    for (const c of [0, cols])
      h[r * N + c] = Math.max(hard[r * N + c] - 0.016, flat[r * N + c] - (both && (c === 0) === x > 0 ? 0.04 : 0.026));
  for (let c = 0; c <= cols; c++) h[rows * N + c] = Math.max(hard[rows * N + c] - 0.016, flat[rows * N + c] - 0.026);
  // the bed's own colour, where its cover is
  const seen = new Map();
  for (let a = -0.3; a <= 0.3; a += CELL)
    for (let b = 0.1; b < 0.85; b += CELL) {
      const k = top.cell(a, b);
      if (k < 0 || top.h[k] < mid - 0.1) continue;
      const q = [0, 1, 2].map((i) => top.c[k * 3 + i]),
        id = q.map((v) => Math.round(v * 14)).join(),
        e = seen.get(id) || seen.set(id, [0, q]).get(id);
      e[0]++;
    }
  const [, col] = [...seen.values()].sort((a, b) => b[0] - a[0])[0] || [0, [0.4, 0.3, 0.25]],
    hex = new THREE.Color(col[0], col[1], col[2]).getHex(),
    k = kit(),
    T = tools(k),
    sheet = (from, to, lift) => grid(to - from + 1, cols, false, (r, c) => [X(c), h[(r + from) * N + c] + lift, Z(r + from)]);
  T.c(sheet(0, rows, 0), hex, {}, { edge: 0 });
  T.c(sheet(0, Math.max(1, Math.round(0.13 / 0.06)), 0.012), 0xf4eedf, {}, { edge: 0, ink: 0 }); // the sheet turned down over it
  return asThing(k.build());
}
// somebody's blanket, ready to stand where the bed's middle is
function blanketMesh(laid) {
  const m = new THREE.Mesh(laid.over, stuffMat());
  addOutline(m, 2, 30);
  return m;
}
/* ---------- the sweep ---------- */
/* Everybody drawn now, measured: [{ key, pose, floor, in, by, stuck }], in centimetres. floor: how far they reach under the floor they stand
   on; in: how deep the head and trunk are in furniture, their own seat or bed among it; share: how much of the head and trunk; stuck: they
   stand in the middle of something. actors: from actors.js; root: what is drawn. */
function sunk(actors, root) {
  const maps = [],
    v = new THREE.Vector3(),
    out = [];
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || !o.parent || !(o.parent.userData.things || o.userData.bed) || !o.geometry.attributes.mid) return;
    const p = arr(o.geometry.attributes.position);
    maps.push({ o, m: o.matrixWorld.clone().invert(), top: heights(p, arr(o.geometry.index), 0.95) });
  });
  for (const a of actors) {
    if (!a.mesh.parent || a.rise > 0) continue;
    if (a.mesh.userData.actor.kind !== 'person') {
      // a sleeping animal: how high its body lies over the ground under it, its legs left out
      if (!a.stance || !a.stance.rest || (a.settled || 0) < 1) continue;
      const geo = a.mesh.geometry,
        bone = arr(geo.attributes.bone),
        p = arr(geo.attributes.position),
        at = a.g.getWorldPosition(new THREE.Vector3()),
        high = [];
      for (let i = 0; i < p.length; i += 3)
        if (bone[i / 3] < 0.5) high.push(v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(a.mesh.matrixWorld).y - at.y);
      out.push({
        key: a.key,
        beast: a.mesh.userData.actor.kind,
        low: Math.round(nearlyAll(high, 0.05) * 100),
        top: Math.round(nearlyAll(high, 1) * 100),
      });
      continue;
    }
    const u = a.u,
      geo = a.mesh.geometry,
      bone = arr(geo.attributes.bone),
      pv = u.aPose.value,
      rest = arr(geo.attributes.position),
      p = posed(geo, {
        pose: [pv.x, pv.y, pv.z, pv.w],
        nod: u.aNod.value,
        swing: u.aSwing.value,
        phase: u.aPhase.value,
        arm: u.aArm.value,
        head: u.aHead.value,
      }),
      at = a.g.getWorldPosition(new THREE.Vector3()),
      base = at.y;
    let floor = 0,
      core = 0,
      deep = [],
      spot = null;
    for (let i = 0; i < p.length; i += 3) {
      v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(a.mesh.matrixWorld);
      floor = Math.max(floor, base - v.y);
      const b = bone[i / 3];
      if (!((b < 0.5 && rest[i + 1] > 0.95 && rest[i + 1] < 1.4) || b > 12.5)) continue;
      core++;
      let d = 0;
      for (const e of maps) {
        const q = v.clone().applyMatrix4(e.m),
          h = e.top.at(q.x, q.z);
        if (h > q.y) d = Math.max(d, h - q.y);
      }
      if (d <= 0.03) continue;
      deep.push(d);
      if (!spot || d > spot[6])
        spot = [p[i], p[i + 1], p[i + 2], v.x - at.x, v.y - at.y, v.z - at.z, d].map((q) => +q.toFixed(2));
    }
    let stuck = 0;
    if (!a.pose || (!a.pose.lie && !a.pose.v[0]))
      for (const e of maps) {
        const q = at.clone().applyMatrix4(e.m);
        stuck = Math.max(stuck, middle(under(e.top, q.x - 0.1, q.x + 0.1, q.z - 0.1, q.z + 0.1)));
      }
    out.push({
      key: a.key,
      pose: a.poseName,
      floor: Math.round(floor * 100),
      in: Math.round((deep.length ? nearlyAll(deep, 0.95) : 0) * 100),
      share: Math.round((deep.length / Math.max(1, core)) * 100),
      stuck: Math.round(stuck * 100),
      spot, // where on the body, for looking into it
    });
  }
  return out;
}
export { blanketMesh, lay, posed, seatOf, sunk };
