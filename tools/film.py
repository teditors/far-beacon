# People and animals as they move (commission 16): a sheet of frames, a row for each scene, time from left to right.
# Usage: python3 tools/film.py out.jpg '<scene json>' ['<scene json>' ...]      QUALITY=high CELL=300x360
#   a scene: {"who": [{"name": "person-folk1", "x": 0, "z": 0, "ry": 0, "pose": "hammer", "gesture": "folded", "walk": [0, 3], "held": "carry"}],
#             "times": [1, 2, 3], "view": {"yaw": 0.4, "dist": 1, "from": [x, y, z], "to": [x, y, z], "you": [x, z]}}
import asyncio, base64, io, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = map(int, os.environ.get('CELL', '300x360').split('x'))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 360, 'height': 360})
        pg.on('pageerror', lambda e: print('page error:', e))
        pg.on('console', lambda m: print(m.text[:1500]) if m.type == 'error' and 'ERR_' not in m.text else None)
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(600)
        await pg.evaluate("([q, cat]) => { const g = window.__g; g.setQuality(q); g.autoQuality(false); g.newWorld(11, {}); if (cat) Rules.setTheme(g.S, 'feline'); g.refresh(); }", [os.environ.get('QUALITY', 'high'), bool(os.environ.get('FELINE'))])
        rows = []
        for a in sys.argv[2:]:
            s = json.loads(a)
            v = dict(s.get('view', {}), size=[W, H])
            urls = await pg.evaluate("([s, v]) => window.__g.gallery.film(s.who, s.times, v)", [s, v])
            rows.append([Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in urls])
        sheet = Image.new('RGB', (W * max(map(len, rows)), H * len(rows)))
        for y, r in enumerate(rows):
            for x, im in enumerate(r): sheet.paste(im, (x * W, y * H))
        sheet.save(sys.argv[1], quality=90); print(sheet.size, sys.argv[1])
        await b.close()
asyncio.run(main())
