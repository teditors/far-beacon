# Surfaces that fight: two faces in the same plane, turned the same way, over the same spot, in different colours. The
# graphics chip cannot tell which is in front, so they flicker as one walks. Looks through the towns of each people.
# Usage: python3 tools/fighting.py [peoples] [lands] [quality]    e.g. python3 tools/fighting.py 'afronauts,burghers*domes=ruins' hot,cold high
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
arg = lambda i, d: (sys.argv[i] if len(sys.argv) > i else d).split(',')
FIND = r"""async ([folk, land, q]) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); g.newWorld(2, { folk: folk.split('=')[0], how: folk.split('=')[1] || '', land, palette: 'earth' }); document.querySelectorAll('#modal-close').forEach((b) => b.click());
  const S = g.S; Rules.setTheme(S, null); Rules.setGodMode(S, true); Rules.jumpTo(S, 'town:town'); g.refresh(); g.buildStatic();
  let town = null; g.scene.traverse((o) => { if (o.userData.townGroup && !town) town = o; }); town.updateMatrixWorld(true); const inv = town.matrixWorld.clone().invert();
  const GAP = 0.0004, planes = new Map(), T = [];
  town.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.outline || o.material.transparent || !o.geometry.attributes.color) return;
    const ga = o.geometry.attributes, ix = o.geometry.index && o.geometry.index.array, flat = (a) => { if (!ix) return a.array; const f = new Float32Array(ix.length * 3); for (let i = 0; i < ix.length; i++) { f[i*3] = a.getX(ix[i]); f[i*3+1] = a.getY(ix[i]); f[i*3+2] = a.getZ(ix[i]); } return f; }, // (models share their corners since C14.15)
      p = flat(ga.position), c = flat(ga.color), m = inv.clone().multiply(o.matrixWorld).elements, both = o.material.side === 2, map = o.material.map ? o.material.map.uuid : '', at = (i) => [m[0]*p[i]+m[4]*p[i+1]+m[8]*p[i+2]+m[12], m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13], m[2]*p[i]+m[6]*p[i+1]+m[10]*p[i+2]+m[14]];
    for (let i = 0; i < p.length; i += 9) { const a = at(i), b = at(i+3), d = at(i+6), u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], v = [d[0]-a[0], d[1]-a[1], d[2]-a[2]];
      let n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]; const l = Math.hypot(...n); if (l < 0.02) continue; n = n.map((x) => x / l); if ((a[1] < 0.02 && b[1] < 0.02 && d[1] < 0.02) || (n[1] < -0.9 && a[1] < 0.6)) continue; // (nobody sees those)
      const raw = n; if (both) { const k = n.findIndex((x) => Math.abs(x) > 0.05); if (n[k] < 0) n = n.map((x) => -x); }
      const w = n[0]*a[0]+n[1]*a[1]+n[2]*a[2], t = { p: [a, b, d], n, raw, both, w, area: l / 2, c: [c[i], c[i+1], c[i+2]], map, id: T.length };
      T.push(t); for (const e of [0, 1]) { const key = n.map((x) => Math.round(x * 40)).join() + '|' + (Math.floor(w / 0.02) + e); (planes.get(key) || planes.set(key, []).get(key)).push(t); } } });
  const within = (x, y, t) => { const [a, b, c] = t, s = (p, q) => (x - q[0]) * (p[1] - q[1]) - (p[0] - q[0]) * (y - q[1]), d = s(a, b), e = s(b, c), f = s(c, a); return (d > 1e-4 && e > 1e-4 && f > 1e-4) || (d < -1e-4 && e < -1e-4 && f < -1e-4); };
  // buried: looking out from there, the first thing one meets is the back of something, so it lies inside a wall or under a roof
  const buried = (x, n) => { let best = 40, back = false;
    for (const t of T) { const f = n[0]*t.n[0] + n[1]*t.n[1] + n[2]*t.n[2]; if (Math.abs(f) < 1e-3) continue; const s = (t.w - (x[0]*t.n[0] + x[1]*t.n[1] + x[2]*t.n[2])) / f; if (s < 0.002 || s >= best) continue;
      const k = [0, 1, 2].filter((q) => q !== [0, 1, 2].reduce((m, q) => Math.abs(t.n[q]) > Math.abs(t.n[m]) ? q : m, 0));
      if (within(x[k[0]] + n[k[0]]*s, x[k[1]] + n[k[1]]*s, t.p.map((v) => [v[k[0]], v[k[1]]]))) { best = s; back = n[0]*t.raw[0] + n[1]*t.raw[1] + n[2]*t.raw[2] > 0 && (!t.both || s < 12); } }
    return back; };
  const found = new Map(), seen = new Set(), hex = (c) => '#' + c.map((v) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)).toString(16).padStart(2, '0')).join('');
  for (const list of planes.values()) { if (list.length < 2 || list.length > 6000) continue; const ax = [0, 1, 2].filter((k) => k !== [0, 1, 2].reduce((m, k) => Math.abs(list[0].n[k]) > Math.abs(list[0].n[m]) ? k : m, 0));
    for (const t of list) { t.q = t.p.map((v) => [v[ax[0]], v[ax[1]]]); t.x0 = Math.min(...t.q.map((v) => v[0])); t.x1 = Math.max(...t.q.map((v) => v[0])); }
    list.sort((a, b) => a.x0 - b.x0);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].x0 < list[i].x1; j++) { const a = list[i], b = list[j]; if (Math.abs(a.w - b.w) > GAP || a.n[0]*b.n[0]+a.n[1]*b.n[1]+a.n[2]*b.n[2] < 0.9995) continue;
      if (a.map === b.map && Math.hypot(a.c[0]-b.c[0], a.c[1]-b.c[1], a.c[2]-b.c[2]) < 0.09) continue; const k = Math.min(a.id, b.id) + ',' + Math.max(a.id, b.id); if (seen.has(k)) continue; seen.add(k);
      // how much of the smaller lies in the other: a few points of it asked
      const [s, o] = a.area < b.area ? [a, b] : [b, a]; let hit = 0, all = 0; const spots = []; for (let u = 1; u < 7; u++) for (let v = 1; v < 7 - u + 1; v++) { const f = u / 8, h = v / 8, e = 1 - f - h; all++; if (within(s.q[0][0]*f+s.q[1][0]*h+s.q[2][0]*e, s.q[0][1]*f+s.q[1][1]*h+s.q[2][1]*e, o.q)) { hit++; if ((hit & 3) === 1) spots.push([0, 1, 2].map((k) => s.p[0][k]*f + s.p[1][k]*h + s.p[2][k]*e)); } }
      const area = s.area * hit / all; if (area < 0.02) continue; const rim = [0, 2].some((k) => Math.abs(s.n[k]) > 0.9 && Math.abs(s.p[0][k]) > 69.5) && Math.max(...s.p.map((v) => v[1])) < 0.4; if (rim) continue; // (the paving's edge, where the town ends: in the ground)
      if (spots.every((x) => buried(x, s.n) && (!s.both || buried(x, s.n.map((v) => -v))))) continue;
      const col = [hex(s.c), hex(o.c)].sort().join(' '), way = Math.abs(s.n[1]) > 0.9 ? (s.n[1] > 0 ? 'top' : 'underside') : Math.abs(s.n[1]) > 0.2 ? 'slope' : 'side', key = way + ' at ' + s.p[0][1].toFixed(1) + ' m  ' + col, r = found.get(key) || { key, area: 0, n: 0, at: s.p[0].map((v) => +v.toFixed(2)) }; r.area += area; r.n++; found.set(key, r); } }
  return { looked: T.length, found: [...found.values()].sort((a, b) => b.area - a.area) }; }"""
async def main():
    total = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 120, 'height': 120}); pg.on('pageerror', lambda e: print('page error:', e))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort()); await pg.goto('file://' + ROOT + '/dist/index.html'); await pg.wait_for_timeout(600)
        for f in arg(1, 'burghers,afronauts,daykeepers,domes,curves,finders'):
            for l in arg(2, 'temperate'):
                got = await pg.evaluate(FIND, [f, l, arg(3, 'high')[0]]); r = got['found']; area = sum(x['area'] for x in r); total += area
                print('%s, %s: %d kinds, %.1f square metres, of %d triangles looked at' % (f, l, len(r), area, got['looked']))
                if got['looked'] < 20000: print('   too few to be a town: this says nothing')
                for x in r[:int(os.environ.get('MOST', '12'))]: print('   %7.2f m2 %4d  %s   near %s' % (x['area'], x['n'], x['key'], x['at']))
        await b.close()
asyncio.run(main())
