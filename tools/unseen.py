# Nothing may be missing from the picture because it was left out as out of sight (plants.js lookFrom): draws the same moment
# with everything and with only what is in view, from many places and ways, and counts the points that differ.
# (Light and air settle slowly, so the whole picture is drawn before and after, and the other may differ no more than those two.)
# Usage: python3 tools/unseen.py [quality] [first world] [out.png: the worst pair, side by side]
import asyncio, base64, io, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = sys.argv[1] if len(sys.argv) > 1 else 'high'; SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 11
PLACES = [('Towns', 9), ('Regions', 15), ('Towns', 22)]
if os.environ.get('PART'): PLACES = [PLACES[int(os.environ['PART'])]]  # (one of them alone, so that they can go side by side)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 300, 'height': 620}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + ROOT + '/dist/index.html'); await pg.wait_for_timeout(700)
        await pg.evaluate("""async ([q, seed]) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); g.newWorld(seed); document.querySelectorAll('#modal-close').forEach((b) => b.click());
          const S = g.S; Rules.setTheme(S, null); Rules.setGodMode(S, true); S.weather.storm = false; S.weather.changeAt = 1e9; }""", [Q, SEED])
        worst = (0, None); bad = 0; n = 0; base = 0
        for place, hour in PLACES:
            await pg.evaluate("""async ([group, hour]) => { const g = window.__g, S = g.S; g.V.bench = null; Rules.jumpTo(S, Rules.places(S).filter((x) => x.group === group)[0].id); S.time = hour * 60 - 360; g.refresh(); g.buildStatic();
              await new Promise((r) => setTimeout(r, 900)); g.V.bench = { idle: true }; const t = performance.now(); performance.now = () => t; window.__x = g.P.x; window.__z = g.P.z; }""", [place, hour])
            for i in range(5):
                shots = []
                for wide in ('true', 'false', 'true'):
                    u = await pg.evaluate("""([i, wide, first]) => { const g = window.__g; g.P.x = window.__x + i * 3; g.P.z = window.__z - i * 4; g.P.yaw = i * 1.31; g.P.pitch = [0, 0.25, -0.35, 0.05, -0.8][i]; if (first > 1) g.settle();
                      for (let k = 0; k < first; k++) g.drawOnce(wide); return document.getElementById('c').toDataURL('image/png'); }""", [i, wide == 'true', 1 if shots else 7])
                    shots.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
                diff = lambda a, c: sum(ImageChops.difference(a, c).convert('L').histogram()[13:]) / (a.size[0] * a.size[1]) * 100
                d, still = min(diff(shots[0], shots[1]), diff(shots[1], shots[2])), diff(shots[0], shots[2]); n += 1; base = max(base, still)
                print('%-8s %5.1f h  way %d: %.3f%% differ (all of it, before and after: %.3f%%)' % (place, hour, i, d, still))
                if d > still + 0.05: bad += 1
                if still > 2: bad += 1; print('   the picture had not settled: this proves nothing')
                if d >= worst[0]: worst = (d, shots)
        if len(sys.argv) > 3 and worst[1]:
            a, c = worst[1][0], worst[1][1]; o = Image.new('RGB', (a.size[0] * 3, a.size[1])); o.paste(a, (0, 0)); o.paste(c, (a.size[0], 0)); o.paste(ImageChops.difference(a, c).point(lambda v: min(255, v * 6)), (a.size[0] * 2, 0)); o.save(sys.argv[3])
        print('%d of %d pictures miss something' % (bad, n)); await b.close()
        if errs: print('page errors:', errs[:3])
        if bad or errs: sys.exit(1)
asyncio.run(main())
