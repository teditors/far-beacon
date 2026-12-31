# Looks for floors that shimmer (commission 17): two level faces of different colours within a millimetre of each other with room to stand above them, or a part of the outside of the house lying over its own floor within, in every great
# building and every other kind of building one can go up in. Prints whose, how high, how many of the points tried, the two colours and where (metres from the middle of the town).
# Usage: python3 tools/shimmer.py [people ...]       Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session.
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WHO = sys.argv[1:] or ['burghers', 'daykeepers', 'afronauts', 'domes', 'curves', 'finders']
JS = r"""async (who) => { const g = window.__g, out = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)); g.setQuality('high'); g.autoQuality(false);
 for (const work of [''].concat(Object.keys(Rules.C.works).filter((k) => Rules.C.works[k].of === who))) {
  g.newWorld(24, { folk: who, land: 'temperate', palette: 'earth', work }); const S = g.S; Rules.setTheme(S, null); Rules.setGodMode(S, true); Rules.jumpTo(S, 'town:town'); g.refresh();
  const E = Rules.buildingsOf(S, 'town').find((b) => b.great && (work ? b.great === work : b.kind === 'elder')); if (!E) { out.push(work + ': none'); continue; }
  S.player.x = E.door.ox; S.player.y = E.door.oy; g.refresh(); Rules.move(S, E.door.x - E.door.ox, E.door.y - E.door.oy); g.refresh(); g.settle && g.settle(); await wait(400); g.scene.updateMatrixWorld(true);
  const T = 0.5, grid = new Map(), cx = g.P.x, cz = g.P.z;
  g.scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || o.material.isMeshBasicMaterial) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
   let part = ''; for (let q = o; q && !part; q = q.parent) part = Object.keys(q.userData || {}).filter((k) => /^(within|shaft|great|hall|house|room)$/.test(k)).join('+');
   const pa = o.geometry.attributes.position, ix = o.geometry.index, C = o.geometry.attributes.color, m = o.matrixWorld.elements, N = ix ? ix.count : pa.count; if (N > 3e6 || !C) return;
   const P = (k) => { const X = pa.getX(k), Y = pa.getY(k), Z = pa.getZ(k); return [m[0]*X+m[4]*Y+m[8]*Z+m[12], m[1]*X+m[5]*Y+m[9]*Z+m[13], m[2]*X+m[6]*Y+m[10]*Z+m[14]]; };
   for (let i = 0; i < N; i += 3) { const id = [0,1,2].map((k) => ix ? ix.getX(i+k) : i+k), [a,b,c] = id.map(P); if (Math.max(a[0],b[0],c[0]) < cx-15 || Math.min(a[0],b[0],c[0]) > cx+15 || Math.max(a[2],b[2],c[2]) < cz-28 || Math.min(a[2],b[2],c[2]) > cz+2) continue;
    const d = (b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]); if (Math.abs(d) < 1e-7) continue; const up = d < 0, level = Math.max(a[1],b[1],c[1]) - Math.min(a[1],b[1],c[1]) < 0.02;
    const col = [C.getX(id[0]), C.getY(id[0]), C.getZ(id[0])];
    for (let gx = Math.ceil((Math.min(a[0],b[0],c[0])-0.23)/T); gx*T+0.23 <= Math.max(a[0],b[0],c[0]); gx++) for (let gz = Math.ceil((Math.min(a[2],b[2],c[2])-0.21)/T); gz*T+0.21 <= Math.max(a[2],b[2],c[2]); gz++) {
     const x = gx*T+0.23, z = gz*T+0.21; if (Math.abs(x-cx) > 15 || z < cz-28 || z > cz+2) continue; const u = ((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d, w = ((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d; if (u < 0 || w < 0 || u+w > 1) continue;
     const k = gx+','+gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push([u*a[1]+w*b[1]+(1-u-w)*c[1], up, level, col, x, z, part]); } } });
  const found = {};
  for (const hits of grid.values()) { hits.sort((p, q) => q[0]-p[0]);
   for (let i = 0; i + 1 < hits.length; i++) { const p = hits[i]; if (!p[2] || (i && hits[i-1][0]-p[0] < 1.2)) continue;
    for (let j = i+1; j < hits.length && p[0]-hits[j][0] < 0.06; j++) { const q = hits[j]; if (!q[2] || !p[1] || !q[1]) continue; const over = /within/.test(q[6]) && !/within|shaft/.test(p[6]) && p[6]; if (p[0]-q[0] > 0.0012 && !over) continue; const far = Math.max(...p[3].map((v, n) => Math.abs(v-q[3][n]))); if (far < 0.06) continue;
     const key = p[0].toFixed(1) + p[6] + q[6], f = found[key] || (found[key] = { n: 0, gap: p[0]-q[0], a: p[3].map((v) => +v.toFixed(2)), b: q[3].map((v) => +v.toFixed(2)), at: [], up: p[6]+' over '+q[6], y: p[0].toFixed(3) }); f.n++; if (f.n % 7 === 1 && f.at.length < 4) f.at.push([+(p[4]).toFixed(1), +(p[5]).toFixed(1)]); break; } } }
  out.push((work || 'great') + ' ' + grid.size + ' points' + Object.values(found).filter((f) => f.n > 2).map((f) => '\n    y ' + f.y + ' gap ' + f.gap.toFixed(4) + ' x' + f.n + ' ' + JSON.stringify([f.a, f.b, f.up, f.at])).join('')); }
 return out; }"""
async def main():
    async with async_playwright() as p:
        jobs = asyncio.Semaphore(3)
        async def one(w):
            async with jobs:
                b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
                pg = await b.new_page(viewport={'width': 200, 'height': 150}); await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
                await pg.goto('file://' + os.path.join(ROOT, 'dist/index.html')); await pg.wait_for_timeout(500)
                for l in await pg.evaluate(JS, w): print(w, l, flush=True)
                await b.close()
        await asyncio.gather(*[one(w) for w in WHO])
asyncio.run(main())
