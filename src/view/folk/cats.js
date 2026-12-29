/* Super Feline Mode on the towns of the peoples (commission 14): every house has ears, and on many a roof sits a cat. The
   bones say where, in the building's own frame; in the ordinary game these do nothing:

     crown(B, x, y, z, gap, s)   two ears, `gap` either side of x, s high
     perch(B, x, y, z)           a place a cat would choose: up high, with a view of the street; now and then one has

   Neither draws from the building's dice: the same town stands there with the mode off. */
import { P } from '../kit.js';
import { FURS } from '../catkit.js';
import { roofCat } from '../catworld.js';
import { feline } from '../themeflag.js';
import { mix } from './colour.js';

const PINK = '#f2a0b0';
const dice = (B, x, z) => Math.abs((Math.round((B.b.cx + x) * 10) * 73856093) ^ (Math.round((B.b.cz + z) * 10) * 19349663));
function crown(B, x, y, z, gap, s) {
  if (!feline()) return;
  s *= 1.5; // to be seen from the street
  const c = mix(B.C.roof, B.C.cloth[0], 0.35);
  for (const e of [-1, 1]) {
    const tip = -e * 0.22;
    B.put(B.K.plain, P.cone(s * 0.5, s, 4), c, x + e * gap, y + s * 0.42, z, { ry: Math.PI / 4, rz: tip }, { flat: true });
    B.put(B.K.plain, P.cone(s * 0.32, s * 0.68, 4), PINK, x + e * gap, y + s * 0.34, z + s * 0.16, { ry: Math.PI / 4, rz: tip }, { flat: true, ink: 0 }); // prettier-ignore
  }
}
function perch(B, x, y, z) {
  if (!feline()) return;
  const h = dice(B, x, z);
  if (h % 100 > 60) return;
  const [cx, cz] = B.at(x, z);
  roofCat(B.K.cats, cx, y, cz, B.front + (((h >> 5) % 100) / 100 - 0.5) * 1.6, FURS[(h >> 12) % FURS.length]);
}
export { crown, perch };
