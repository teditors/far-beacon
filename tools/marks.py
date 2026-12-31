# What a people leaves on its land, where it stands (commission 17): one picture for each asked, from its front.
# Usage: python3 tools/marks.py <asked,comma> [quality] [out.jpg]      asked: seed:id[:metres[:hour[:how far round]]]
#   id: one of content/marks.js; the nearest of its kind to the middle of that seed's world is gone to. e.g. 1:dragon:80:17  2:panman
# Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session. CELL=WxH the size of one picture.
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASK = sys.argv[1].split(','); QUAL = sys.argv[2] if len(sys.argv) > 2 else 'high'
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'build', 'marks.jpg')
W, H = map(int, os.environ.get('CELL', '700x500').split('x'))
JS = """async ([seed, id, far, hour, round, q]) => { const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms)); g.setQuality(q); g.autoQuality(false); g.newWorld(seed, {}); Rules.setTheme(g.S, null); g.refresh(); const S = g.S, w = S.world;
  let f = null; for (let cy = 0; cy < w.rows && !f; cy++) for (let cx = 0; cx < w.cols && !f; cx++) { const a = Rules.regionId(S, cx, cy); Rules.ensureRegion(S, cx, cy); const M = Rules.marksOf(S, a); for (const k in M) if (M[k].id === id) { f = { a, k: +k, m: M[k] }; break; } }
  if (!f) return 'none';
  const x = f.k % 36, y = Math.floor(f.k / 36), a = f.m.ry + round, cx = (x + 0.5) * 28 - 504, cz = (y + 0.5) * 28 - 504, px = cx + Math.sin(a) * far, pz = cz + Math.cos(a) * far, t = (v) => Math.max(0, Math.min(35, Math.floor((v + 504) / 28)));
  Rules.travelTo(S, f.a, t(px), t(pz)); S.creatures.length = 0; S.weather.storm = false; S.weather.fog = 0; S.time = Math.floor(S.time / 1440) * 1440 + ((hour + 18) % 24) * 60; S.moment = null; g.refresh(); g.buildStatic(); g.refresh();
  g.P.x = px; g.P.z = pz; g.P.y = g.V.terrain.height(px, pz) + 1.75; g.P.yaw = Math.atan2(-(cx - px), -(cz - pz)); g.P.pitch = Math.min(0.25, 0.02 + (f.m.kind === 'wonder' ? 9 / far : 0)); document.body.classList.add('bare'); await wait(900); return f.a; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(800)
        await pg.add_style_tag(content='body > *:not(canvas):not(#view){visibility:hidden!important} canvas{visibility:visible!important}')
        cells = []
        for a in ASK:
            q = a.split(':'); got = await pg.evaluate(JS, [int(q[0]), q[1], float(q[2]) if len(q) > 2 else 9, float(q[3]) if len(q) > 3 else 13, float(q[4]) if len(q) > 4 else 0.35, QUAL])
            if got == 'none': print('no', a); continue
            cells.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
        c = min(int(os.environ.get('COLS', 3)), len(cells)); sheet = Image.new('RGB', (c * W, (len(cells) + c - 1) // c * H))
        for i, im in enumerate(cells): sheet.paste(im, (i % c * W, i // c * H))
        sheet.save(OUT, quality=88); print(len(cells), 'pictures:', OUT, *errs[:3]); await b.close()
asyncio.run(main())
