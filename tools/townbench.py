# What a town costs to draw, for each people and quality (commission 14): triangles, draw calls, how long it takes to build
# and to draw a frame, standing in the square and in a street. Slow software drawing, but comparable with itself.
# Usage: python3 tools/townbench.py <qualities> [peoples] [seed]    e.g. python3 tools/townbench.py low,medium burghers,afronauts
# 'none' among the peoples: the same town in the same land with their look switched off, as towns were before.
# LAND=cold: in that land. PAGE=/path/to/index.html measures another version (up to v0.25 with three.min.js beside it; peoples then make no difference).
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))
QUALS = (sys.argv[1] if len(sys.argv) > 1 else 'low,medium').split(',')
FOLK = (sys.argv[2] if len(sys.argv) > 2 else 'none,burghers,afronauts,daykeepers').split(',')
SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 2
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 412, 'height': 915}, device_scale_factor=1)
        pg.on('pageerror', lambda e: print('page error:', e))
        await pg.route('**/three.min.js', lambda r: r.fulfill(path=os.path.join(os.path.dirname(PAGE), 'three.min.js')))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + PAGE); await pg.wait_for_timeout(1200)
        print('%-9s %-14s %9s %6s %9s %9s %9s' % ('quality', 'people', 'triangles', 'calls', 'build ms', 'square ms', 'street ms'))
        for q in QUALS:
            for f in FOLK:
                r = await pg.evaluate("""async ([q, folk, seed, land]) => { const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                  g.autoQuality(false); g.setQuality(q); const none = folk === 'none'; if (none) folk = 'burghers'; if (g.SET && g.SET.off) { if (none) g.SET.off.folk = 1; else delete g.SET.off.folk; } g.newWorld(seed, { folk, land: land || 'temperate', palette: 'earth' }); document.querySelectorAll('#modal-close').forEach((b) => b.click());
                  const S = g.S; Rules.setGodMode(S, true); S.weather.storm = false; S.weather.changeAt = 1e9; Rules.jumpTo(S, 'town:town'); S.time = 13 * 60 - 360; g.refresh();
                  const t0 = performance.now(); g.buildStatic(); const build = performance.now() - t0; g.refresh(); await wait(1500);
                  const time = async (x, z, yaw) => { g.P.x = x; g.P.z = z; g.P.yaw = yaw; g.P.pitch = 0.02; await wait(500); const l = []; let last = performance.now();
                    for (let i = 0; i < 14; i++) { await new Promise((r) => requestAnimationFrame(r)); const n = performance.now(); l.push(n - last); last = n; } return l.sort((a, b) => a - b)[7]; };
                  const street = await time(2, 48, 0), sq = await time(-12, 16, -0.6), i = g.renderer.info.render; return [i.triangles, i.calls, build, sq, street]; }""", [q, f, SEED, os.environ.get('LAND')])
                print('%-9s %-14s %9d %6d %9.0f %9.0f %9.0f' % (q, f, *r))
        await b.close()
asyncio.run(main())
