# Pages of the sketchbook (commission 17), as the game draws them.
# Usage: python3 tools/sketches.py <seed> <what,what...> [out.jpg] [columns]
#   what as in rules/sketchbook.js: b:windmill, b:crane, h, p (of the town where the first such is), m:dragon, d:belly; world: the Grand Tour of that seed
import asyncio, base64, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED = int(sys.argv[1]); WHAT = sys.argv[2].split(','); OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'build', 'sketches.jpg'); COLS = int(sys.argv[4]) if len(sys.argv) > 4 else 3
FILL = """([seed, what]) => { const g = window.__g; g.newWorld(seed, { tour: 1, wander: 1 }); const S = g.S, R = Rules; R.setTheme(S, null); S.godMode = true; S.sketches = []; const miss = [];
  for (const w of what) { const [k, id, of] = w.split(':'); let e = null;
    if (k === 'm') { const q = R.markById(id); for (let cy = 0; cy < S.world.rows && !e; cy++) for (let cx = 0; cx < S.world.cols && !e; cx++) { const rec = R.ensureRegion(S, cx, cy); if (Object.values(R.marksOf(S, rec.id)).some((m) => m.id === id)) e = [w, rec.id]; } if (!e && q) e = [w, 'overworld']; }
    else if (k === 'd') { const d = S.deeps.find((q) => q.theme === id); if (d) e = [w, d.id]; }
    else for (const t of S.world.tour) { if (e) break; const T = R.townById(S, t), f = R.folkAt(S, T); if ((k === 'h' || k === 'p') && id && f.id !== id) continue; R.jumpTo(S, 'town:' + t); const b = R.buildingsOf(S, t).find((q) => k === 'b' ? q.great === id && (!of || f.id === of) : q.kind === 'inn'); if (b) e = [k === 'b' ? 'b:' + id + ':' + f.id : k + ':' + f.id, t]; }
    if (e) S.sketches.push([...e, 420 + S.sketches.length * 190, S.char.name]); else miss.push(w); }
  return miss; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 412, 'height': 860}, device_scale_factor=2); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(800)
        await pg.evaluate("window.__g.setQuality('high'); window.__g.autoQuality(false)")
        print('not found:', await pg.evaluate(FILL, [SEED, WHAT]))
        n = await pg.evaluate("window.__g.S.sketches.length"); cells = []
        await pg.evaluate("document.getElementById('btn-notes').click()")
        for i in range(n):
            if i: await pg.click("text=Page before")
            try: await pg.wait_for_function("document.querySelector('.leaf.done')", timeout=40000)
            except Exception: print('page', i, 'was not drawn:', await pg.evaluate("document.getElementById('modal-body').innerText.slice(0, 200)"), *errs[:4]); errs.clear(); cells.append(Image.new('RGB', (880, 640), (200, 60, 60))); continue
            await pg.wait_for_timeout(400)
            url = await pg.evaluate("() => { const l = document.querySelectorAll('.leaf canvas'), c = document.createElement('canvas'); c.width = l[0].width; c.height = l[0].height; const x = c.getContext('2d'); x.drawImage(l[0], 0, 0); x.drawImage(l[1], 0, 0); return c.toDataURL('image/png'); }")
            cells.append(Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB'))
            if i == n - 1 and os.environ.get('SCREEN'): await pg.wait_for_timeout(3500); await pg.screenshot(path=os.environ['SCREEN'])
        cells.reverse()
        if cells:
            w, h = cells[0].size; sheet = Image.new('RGB', (min(COLS, n) * w, -(-n // COLS) * h), (250, 245, 232))
            for i, im in enumerate(cells): sheet.paste(im, (i % COLS * w, i // COLS * h))
            sheet.save(OUT, quality=88); print(OUT, sheet.size)
        print(*errs[:4]); await b.close()
asyncio.run(main())
