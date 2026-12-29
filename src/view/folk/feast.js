/* The house whose day it is (commission 14), among the daykeepers: flowers strung along its front, a fresh band of paint,
   petals on the step and a cloth on the ground with food on it. Drawn over the town, which is built once: this is made
   again when the day of the count changes. */
import * as THREE from 'three';
import { R, V } from '../ctx.js';
import { kit, kitMat, P } from '../kit.js';
import { Q, lookOn } from '../quality.js';
import { sculpt } from '../shape.js';

let made = { key: '' };
const RY = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
/* The flowers of today in town `id`, as a group in the town's own frame, or null. */
function feastOf(S, id) {
  const t = R.townById(S, id);
  if (!t || !R.folkOn(S) || !lookOn('folk')) return null;
  const f = R.folkAt(S, t);
  if (f.parts.habits !== 'daykeepers' || !R.interiorsOn(S, id)) return null;
  const today = R.dayCount(S).i,
    key = [S.seed, JSON.stringify(S.gen || 0), id, today, Q.label].join();
  if (made.key === key) return made.mesh;
  const pal = R.byId(R.C.folk.palettes, f.palette),
    num = (c) => parseInt(c.slice(1), 16),
    cloth = pal.cloth.map(num),
    petals = pal.one ? [0xf6f4ee, num(pal.one), 0xd8d8dc] : [0xf09a28, 0xf4c838, 0xd84a5a, 0xf6eede],
    k = kit(),
    ts = 35 / 9;
  let any = false;
  for (const b of R.buildingsOf(S, id)) {
    if (R.houseDay(S, b.id) !== today) continue;
    any = true;
    const side = b.door.side === 'e' || b.door.side === 'w',
      w = ((side ? b.y1 - b.y0 : b.x1 - b.x0) + 1) * ts - 0.5,
      d = ((side ? b.x1 - b.x0 : b.y1 - b.y0) + 1) * ts - 0.5,
      cx = ((b.x0 + b.x1 + 1) / 2) * ts - 70,
      cz = ((b.y0 + b.y1 + 1) / 2) * ts - 70,
      ry = RY[b.door.side],
      c = Math.cos(ry),
      s = Math.sin(ry),
      // in the building's own frame, z out of its front
      put = (g, col, x, y, z, o, opt) => k.add(g, col, Object.assign({ x: cx + x * c + z * s, y, z: cz - x * s + z * c, ry }, o), opt), // prettier-ignore
      off = side ? (b.door.y + 0.5) * ts - 70 - cz : (b.door.x + 0.5) * ts - 70 - cx,
      door = off * { s: 1, n: -1, e: -1, w: 1 }[b.door.side],
      front = d / 2,
      n = Math.max(2, Math.round(w / 2.6)),
      flat = { ink: 0, edge: 0 };
    // strings of flowers, hung in curves from the lip of the roof
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= 9; j++) {
        const t2 = j / 9,
          x = -w / 2 + ((i + t2) * w) / n,
          y = 3.28 - 0.62 * 4 * t2 * (1 - t2);
        if (Math.abs(x - door) < 0.62) continue; // the sign of the day stays clear
        put(P.blob(j % 3 ? 0.1 : 0.14), petals[(i + j) % petals.length], x, y, front + 0.34, null, flat);
      }
    // a wreath about the sign of the day
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      put(P.blob(i % 2 ? 0.12 : 0.15), petals[i % petals.length], door + Math.sin(a) * 0.72, (b.kind === 'elder' ? 3.12 : 3.02) + Math.cos(a) * 0.72, front + 0.42, null, flat); // prettier-ignore
    }
    // two tall jars of flowers beside the door
    for (const e of [-1, 1]) {
      put(sculpt(10, 7, (x, y, z) => [x * 0.24 * (1 - 0.25 * y), y * 0.34 + 0.34, z * 0.24 * (1 - 0.25 * y)]), cloth[e > 0 ? 0 : 1], door + e * 1.35, 0.08, front + 0.55); // prettier-ignore
      for (let i = 0; i < 7; i++) put(P.blob(0.13), petals[i % petals.length], door + e * 1.35 + Math.sin(i * 2.4) * 0.19, 0.86 + (i % 3) * 0.12, front + 0.55 + Math.cos(i * 2.4) * 0.19, null, flat); // prettier-ignore
    }
    // the cloth on the ground to one side, and what is on it
    const m = door + (door > 0 ? -1 : 1) * 3.1,
      z = front + 1.75;
    put(P.box(2.5, 0.03, 1.5), cloth[1], m, 0.17, z, null, flat);
    put(P.box(2.2, 0.03, 1.2), 0xf4ead2, m, 0.185, z, null, flat);
    for (const e of [-1, 1]) put(P.box(2.2, 0.03, 0.12), cloth[0], m, 0.195, z + e * 0.42, null, flat);
    for (let i = 0; i < 6; i++) {
      const x = m - 0.85 + (i % 3) * 0.85,
        zz = z + (i < 3 ? -0.22 : 0.24);
      put(P.cyl(0.2, 0.12, 0.13, 10), i % 2 ? 0xb0683a : 0xd89a5a, x, 0.27, zz);
      if (i % 2) for (let q = 0; q < 3; q++) put(P.cyl(0.15, 0.15, 0.025, 10), 0xe8c070, x, 0.35 + q * 0.03, zz, null, flat);
      else for (let q = 0; q < 4; q++) put(P.blob(0.07), [0xc83a2a, 0x5a8a3a, 0xf0b030][q % 3], x + Math.sin(q * 1.6) * 0.08, 0.36, zz + Math.cos(q * 1.6) * 0.08, null, flat); // prettier-ignore
    }
    // petals on the ground before the door
    if (!Q.lite)
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          q = 0.35 * Math.sqrt(i);
        put(P.box(0.09, 0.015, 0.07), petals[i % petals.length], door + Math.sin(a) * q * 0.75, 0.16, front + 1.2 + Math.abs(Math.cos(a)) * q, { ry: ry + a }, flat); // prettier-ignore
      }
  }
  let mesh = null;
  if (any) {
    const g = k.build();
    g.dispose = () => {}; // kept: the group it is put in is thrown away at every look
    g.kept = true;
    mesh = new THREE.Mesh(g, kitMat());
    mesh.castShadow = !Q.lite;
    mesh.receiveShadow = true;
  }
  made = { key, mesh };
  return mesh;
}
export { feastOf };
