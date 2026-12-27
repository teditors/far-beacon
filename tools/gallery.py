# The gallery (commission 10): every model alone, from the front and three-quarters, close and small, on contact sheets.
# Usage: python3 tools/gallery.py <what> [quality] [views] [out.jpg]
#   what: the start of the models' names, several joined by commas: person, creature-hound, tree, thing, person-elder ...
#   views: any of f (front), q (three-quarters), s (side), b (back), h (head and shoulders), n (small: as from 25 m),
#          w (walking), with r (by room light) or d (underground) or m (by moonlight) after one to change its light.
#   e.g. python3 tools/gallery.py person medium f,q,h
# Set CHROME=/opt/pw-browsers/chromium in a cloud session. CELL=WxH the size of one picture.
import asyncio, base64, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE = os.path.join(ROOT, 'node_modules/three/build/three.min.js')
WHAT = (sys.argv[1] if len(sys.argv) > 1 else 'person').split(',')
QUAL = sys.argv[2] if len(sys.argv) > 2 else 'medium'
VIEWS = (sys.argv[3] if len(sys.argv) > 3 else 'f,q').split(',')
OUT = sys.argv[4] if len(sys.argv) > 4 else os.path.join(ROOT, 'build', 'gallery-%s-%s.jpg' % (WHAT[0], QUAL))
CW, CH = map(int, os.environ.get('CELL', '260x300').split('x'))
COLS = int(os.environ.get('COLS', '0'))
LABELS = os.environ.get('LABELS', '1') == '1'
VIEW = {'f': {'yaw': 0}, 'q': {'yaw': 0.75}, 's': {'yaw': 1.57}, 'b': {'yaw': 2.6}, 'h': {'yaw': 0.35, 'at': 0.9, 'dist': 0.3, 'pitch': 0.02},
        'n': {'yaw': 0.6, 'real': 25, 'fov': 9}, 'w': {'yaw': 0.9, 'phase': 0.6, 'fresh': True}, 'W': {'yaw': 1.57, 'phase': 1.6, 'fresh': True}}
LIGHT = {'r': 'room', 'd': 'dark', 'm': 'night'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 360, 'height': 360})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text[:1500]) if m.type == 'error' and 'ERR_' not in m.text else None)
        await pg.route('**/three.min.js', lambda r: r.fulfill(path=THREE))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(800)
        names = await pg.evaluate("""([q, what]) => { const g = window.__g; g.setQuality(q); g.autoQuality(false); g.newWorld(11, {});
          if (%s) Rules.setTheme(g.S, 'feline'); else Rules.setTheme(g.S, null); g.refresh();
          window.__S = g.S; const list = g.gallery.list(); return list.filter((n) => what.some((w) => n.startsWith(w))).concat(what.filter((w) => w.includes('~') && !list.includes(w))); }""" % ('true' if os.environ.get('FELINE') else 'false'), [QUAL, WHAT])
        cells = []
        for n in names:
            for v in VIEWS:
                view = dict(VIEW[v[0]], size=[CW, CH], light=LIGHT.get(v[1:2], 'day'))
                url = await pg.evaluate("""([n, v]) => { const g = window.__g, S = g.V.S; const u = g.gallery.show(n, v); return u; }""", [n, view])
                im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB') if url else Image.new('RGB', (CW, CH))
                if LABELS: ImageDraw.Draw(im).text((5, 4), n if v == VIEWS[0] else v, fill=(20, 20, 30))
                cells.append(im)
        cols = COLS or max(len(VIEWS), (8 // len(VIEWS)) * len(VIEWS))
        cols = min(cols, max(1, len(cells)))
        sheet = Image.new('RGB', (cols * CW, ((len(cells) + cols - 1) // cols) * CH), (40, 40, 48))
        for i, im in enumerate(cells): sheet.paste(im, ((i % cols) * CW, (i // cols) * CH))
        os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
        sheet.save(OUT, quality=90)
        print('%d models, %s: %s' % (len(names), 'x'.join(map(str, sheet.size)), OUT))
        for e in errs[:3]: print('page error:', e)
        await b.close()
asyncio.run(main())
