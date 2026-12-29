// The pitched roof of a people's house (commission 14), in what its skin and its land give.
import { P } from '../kit.js';

// A gable roof whose ridge runs from front to back (or, with ry a quarter turn, from side to side): the slopes and the snow
function gable(B, o) {
  const { x, z, y, span, len, h, ry } = Object.assign({ x: 0, z: 0, ry: 0 }, o),
    over = o.over === undefined ? 0.45 : o.over,
    put = B.face(x, z, ry),
    half = span / 2 + over,
    H = h * (half / (span / 2)),
    a = Math.atan2(H, half),
    L = Math.hypot(H, half),
    rf = B.skin.roofing(B),
    wall = B.skin.wall(B, o);
  put(wall.k, P.prism(span, h, len - 0.02), wall.c, 0, y, 0, null, wall.o);
  for (const s of [-1, 1]) {
    const slab = (len2, up, thick, run, k, c, opts) =>
      put(
        k,
        P.box(run, thick, len2),
        c,
        s * (Math.cos(a) * (run / 2) + Math.sin(a) * up),
        y + h - Math.sin(a) * (run / 2) + Math.cos(a) * up,
        0,
        { rz: -s * a },
        opts,
      );
    slab(len + 0.5, 0.11, 0.2, L, rf.k, rf.c, Object.assign({ slope: true }, rf.o));
    if (B.L.snow) slab(len + 0.42, 0.26, 0.16, L * 0.66, B.K.plain, '#eef4f8', { edge: 0 });
  }
  if (B.C.glow)
    for (const s of [-1, 1])
      for (const e of [-1, 1])
        put(
          B.K.neon,
          P.box(L, 0.09, 0.09),
          B.C.glow,
          s * ((Math.cos(a) * L) / 2 + Math.sin(a) * 0.22),
          y + h - (Math.sin(a) * L) / 2 + Math.cos(a) * 0.22,
          e * (len / 2 + 0.27),
          { rz: -s * a },
          { edge: 0, ink: 0 },
        );
  return y + h;
}
export { gable };
