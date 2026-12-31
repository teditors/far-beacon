# What a people has under its town (commission 17): a few looks round one such place.
# Usage: python3 tools/deeps.py <seed:level,comma> [quality] [out.jpg]      e.g. 1:d4.1,5:d10.1     VIEWS=<n> looks of each
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASK = sys.argv[1].split(','); QUAL = sys.argv[2] if len(sys.argv) > 2 else 'high'; N = int(os.environ.get('VIEWS', 2))
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'build', 'deeps.jpg')
W, H = map(int, os.environ.get('CELL', '700x500').split('x'))
GO = """async ([seed, lv, q]) => { const g = window.__g; g.setQuality(q); g.autoQuality(false); g.newWorld(seed, {}); Rules.setTheme(g.S, null); g.S.godMode = true; const ok = Rules.jumpTo(g.S, 'deep:' + lv.replace('.', ':')); g.S.creatures.length = 0; g.S.moment = null; g.refresh(); g.buildStatic(); g.refresh(); return ok; }"""
SEE = """async (n) => { const g = window.__g, S = g.S, T = Rules.mapOf(S, S.area).terrain, open = (x, y) => x > 0 && y > 0 && x < 35 && y < 35 && T[y * 36 + x] !== Rules.WALL; let best = [];
  for (let i = 0; i < 1296; i++) { const x = i % 36, y = Math.floor(i / 36); if (!open(x, y)) continue; for (let a = 0; a < 8; a++) { const dx = Math.round(-Math.sin(a * Math.PI / 4)), dy = Math.round(-Math.cos(a * Math.PI / 4)); let k = 1; while (k < 8 && open(x + dx * k, y + dy * k)) k++; best.push([k + ((i * 37 + a * 11) % 10) / 10 + (open(x + dy, y - dx) ? 0.7 : 0), x, y, a]); } }
  best.sort((p, q) => q[0] - p[0]); const out = []; for (const b of best) if (out.every((o) => Math.hypot(o[1] - b[1], o[2] - b[2]) > 6)) { out.push(b); if (out.length > n) break; }
  const [k, x, y, a] = out[n] || best[0]; S.player.x = x; S.player.y = y; g.refresh(); g.P.x = (x + 0.5) * 4 - 72; g.P.z = (y + 0.5) * 4 - 72; g.P.yaw = a * Math.PI / 4 + 0.12; g.P.pitch = 0; await new Promise((r) => setTimeout(r, 900)); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(800)
        await pg.add_style_tag(content='body > *:not(canvas):not(#view){visibility:hidden!important} canvas{visibility:visible!important}')
        cells = []
        for a in ASK:
            seed, lv = a.split(':'); print(a, await pg.evaluate(GO, [int(seed), lv, QUAL]))
            for n in range(N):
                await pg.evaluate(SEE, n); cells.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB'))
        sheet = Image.new('RGB', (N * W, len(ASK) * H))
        for i, im in enumerate(cells): sheet.paste(im, (i % N * W, i // N * H))
        sheet.save(OUT, quality=88); print(OUT, *errs[:3]); await b.close()
asyncio.run(main())
