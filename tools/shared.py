# Do models that share their corners (weld.js share) look exactly as they would with every corner of their own? Draws one frozen
# moment both ways, in towns, open land and a room, and counts the points that differ. Usage: python3 tools/shared.py [quality] [first world]
# (Light settles slowly, so the first way is drawn again afterwards, and the other may differ no more than those two.)
import asyncio, base64, io, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = sys.argv[1] if len(sys.argv) > 1 else 'high'; SEED = int(sys.argv[2]) if len(sys.argv) > 2 else 11
PLACES = [('Towns', 13), ('Regions', 15), ('Houses', 11), ('Towns', 22)]
if os.environ.get('PART'): PLACES = [PLACES[int(os.environ['PART'])]]  # (one of them alone, so that they can go side by side)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 300, 'height': 480}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + ROOT + '/dist/index.html'); await pg.wait_for_timeout(700)
        await pg.evaluate("""([q, seed]) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); g.newWorld(seed); document.querySelectorAll('#modal-close').forEach((b) => b.click());
          const S = g.S; Rules.setTheme(S, null); Rules.setGodMode(S, true); S.weather.storm = false; S.weather.changeAt = 1e9; window.__now = performance.now.bind(performance); }""", [Q, SEED])
        bad = n = 0
        for place, hour in PLACES:
            k = await pg.evaluate("""async ([group, hour]) => { const g = window.__g, S = g.S; performance.now = window.__now; g.V.bench = null; Rules.jumpTo(S, Rules.places(S).filter((x) => x.group === group)[0].id); S.time = hour * 60 - 360; g.refresh(); g.buildStatic();
              await new Promise((r) => setTimeout(r, 900)); g.V.bench = { idle: true }; const t = performance.now(); performance.now = () => t;
              window.__two = []; g.scene.traverse((o) => { const q = o.geometry; if (o.isMesh && !o.isInstancedMesh && q.index && q.attributes.edge) { let e = window.__two.find((x) => x.q === q); if (!e) window.__two.push((e = { q, own: q.toNonIndexed(), all: [] })); e.all.push(o); } });
              return window.__two.length; }""", [place, hour])
            for i in range(2):
                shots = []
                for own in (False, True, False):
                    u = await pg.evaluate("""([i, own, times]) => { const g = window.__g; for (const e of window.__two) for (const o of e.all) o.geometry = own ? e.own : e.q;
                      g.P.yaw = i * 2.2 - 0.2; g.P.pitch = -0.05; if (times > 2) g.settle(); for (let k = 0; k < times; k++) g.drawOnce(true); return document.getElementById('c').toDataURL('image/png'); }""", [i, own, 2 if shots else 8])
                    shots.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
                diff = lambda a, c: sum(ImageChops.difference(a, c).convert('L').histogram()[5:]) / (a.size[0] * a.size[1]) * 100
                d, still = min(diff(shots[0], shots[1]), diff(shots[1], shots[2])), diff(shots[0], shots[2]); n += 1
                print('%-8s %2d h  way %d: %d models, %.3f%% differ (the same twice: %.3f%%)' % (place, hour, i, k, d, still))
                if d > still + 0.05 or not k: bad += 1
                if still > 2: bad += 1; print('   the picture had not settled: this proves nothing')
        print('%d of %d pictures differ' % (bad, n)); await b.close()
        if errs: print('page errors:', errs[:3])
        if bad or errs: sys.exit(1)
asyncio.run(main())
