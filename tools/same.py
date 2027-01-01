# Is it the same picture? Photographs look.py's scenes from one built page and from another, with the clock frozen and
# the dice fixed so that every flame and blade of grass stands alike, and says how far each pair of pictures differ.
# Usage: python3 tools/same.py <old page.html> <new page.html> <quality> [scene ...]
#   pictures go to build/same/<quality>/<scene>.png: old, new, and where they differ (four times as strong)
# The pictures of a page are kept (build/same/kept), so a page that has not changed is photographed once. JOBS=n browsers at once.
# An old page that fetches three.js from the network gets the three.min.js lying beside it instead.
# Three.js rolls its ids with the page's own dice, more or fewer of them from one version to the next: they get dice of their own.
import asyncio, base64, hashlib, io, os, sys
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD, NEW, QUAL, ONLY = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
sys.argv = ['look.py', 'same', QUAL]
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import look
OUT = os.path.join(ROOT, 'build/same', QUAL)
W, H = 360, 640
# a clock that stands still but when told to run, frames drawn only then, and dice that always fall alike
STILL = """(() => { let t = 1000, q = []; const at = Date.UTC(2026, 0, 1);
  performance.now = () => t; Date.now = () => at + t; let r = 7; Math.random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  window.requestAnimationFrame = (f) => q.push(f); window.cancelAnimationFrame = () => {};
  window.__run = (ms) => { for (const end = t + ms; t < end; ) { t += 50; const now = q; q = []; now.forEach((f) => f(t)); } };
  window.__dice = () => (r = 7);
  let u = 9; Math.idDice = () => ((u = (u * 48271) % 2147483647) / 2147483647); })()"""
GO = """async ([seed, set, js]) => {
  const g = window.__g, wait = async (ms) => { await new Promise((r) => setTimeout(r, 20)); window.__run(Math.min(ms, 900)); };
  window.__dice(); g.newWorld(seed, set); document.querySelectorAll('#modal-close').forEach((b) => b.click());
  const S = g.S; if (Rules.setTheme) Rules.setTheme(S, null); g.refresh(); /* (pages up to v0.29) */ for (const c of document.querySelectorAll('#catsplash')) c.remove();
  S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true); S.creatures.forEach((c) => (c.cool = 999));
  const r = await (new Function('g', 'S', 'wait', 'return (async () => {' + js + '})()'))(g, S, wait);
  document.getElementById('modal').hidden = true;
  for (const e of document.body.children) if (e.tagName !== 'CANVAS') e.style.cssText = 'visibility:hidden;opacity:0';
  if (r === false) return null;
  window.__run(1000); const u = document.getElementById('c'); window.__run(50);
  return u.toDataURL('image/png'); }"""
def ids_apart(path): return open(path, encoding='utf8').read().replace('Math.random()*4294967295', 'Math.idDice()*4294967295').replace('4294967295*Math.random()', '4294967295*Math.idDice()')
async def shoot(p, page, shots, files):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
    pg = await b.new_page(viewport={'width': W, 'height': H})
    errs, out = [], {}
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text[:3000]) if m.type in ('error', 'warning') and 'ERR_' not in m.text and 'GPU stall' not in m.text else None)
    await pg.route('**/three.min.js', lambda r: r.fulfill(body=ids_apart(os.path.join(os.path.dirname(page), 'three.min.js')), content_type='text/javascript'))
    await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
    await pg.add_init_script(STILL)
    await pg.route('**/' + os.path.basename(page), lambda r: r.fulfill(body=ids_apart(page), content_type='text/html'))
    await pg.goto('file://' + os.path.abspath(page)); await pg.wait_for_timeout(800)
    await pg.evaluate("(q) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); }", QUAL)
    for (name, seed, setting, js) in shots:
        try: url = await pg.evaluate(GO, [seed, setting, js])
        except Exception as e: url = None; errs.append(name + ': ' + str(e)[:400])
        if url: out[name] = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB'); out[name].save(files[name])
    await b.close()
    return out, errs
# every scene of one page: those kept from before, and the rest shared out among a few browsers
async def album(p, page, shots):
    keep = os.path.join(ROOT, 'build/same/kept', hashlib.sha1(open(page, 'rb').read() + (STILL + GO).encode()).hexdigest()[:12], QUAL)
    os.makedirs(keep, exist_ok=True)
    out, todo, errs = {}, [], []
    for s in shots:
        f = os.path.join(keep, s[0] + '-' + hashlib.sha1(repr(s).encode()).hexdigest()[:8] + '.png')
        if os.path.exists(f): out[s[0]] = Image.open(f).convert('RGB')
        else: todo.append((s, f))
    jobs = min(len(todo), int(os.environ.get('JOBS', os.cpu_count() or 2)))
    for got, e in await asyncio.gather(*(shoot(p, page, [s for s, _ in todo[i::jobs]], {s[0]: f for s, f in todo}) for i in range(jobs))):
        out.update(got); errs += e
    return out, errs
async def main():
    os.makedirs(OUT, exist_ok=True)
    shots = [s for s in look.SHOTS if not ONLY or s[0] in ONLY]
    async with async_playwright() as p:
        a, ea = await album(p, OLD, shots)
        b, eb = await album(p, NEW, shots)
    seen = set()
    for who, errs in (('old', ea), ('new', eb)):
        for e in errs:
            if e not in seen: seen.add(e); print('%s page: %s' % (who, e))
    worst = 0
    for (name, *_ ) in shots:
        if name not in a or name not in b: print('  %-14s %s' % (name, 'not in either' if name not in a and name not in b else 'MISSING in one')); continue
        x, y = np.asarray(a[name], dtype=int), np.asarray(b[name], dtype=int)
        if x.shape != y.shape: print('  %-14s sizes differ' % name, x.shape, y.shape); continue
        d = np.abs(x - y).max(axis=2); mean = np.abs(x - y).mean(); worst = max(worst, mean)
        print('  %-14s mean %5.2f of 255   more than 8 apart: %5.2f%%   brightness %+5.2f' % (name, mean, 100 * (d > 8).mean(), (y - x).mean()))
        both = Image.new('RGB', (W * 3, H)); both.paste(a[name].resize((W, H)), (0, 0)); both.paste(b[name].resize((W, H)), (W, 0))
        both.paste(Image.fromarray(np.clip(np.abs(x - y) * 4, 0, 255).astype('uint8')).resize((W, H)), (W * 2, 0)); both.save(os.path.join(OUT, name + '.png'))
    print('the furthest apart: mean %.2f of 255' % worst)
asyncio.run(main())
