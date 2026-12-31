# Kinds of town, and what stands between the houses (commission 17): one picture for each asked.
# Usage: python3 tools/corners.py <asked,comma> [quality] [out.jpg]     asked: sort:people[:view[:hour[:land]]]
#   sort: quay river court garden wall landing (or - for a town of no kind); view: over, high, or what to stand before: bench, statue, fountain, stele, wall, arch, onbridge, bed, water, walk (along a street)
#   e.g. python3 tools/corners.py quay:burghers:over,court:curves:bench:17
# Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session. CELL=WxH, COLS=n, SEED=n.
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASK = sys.argv[1].split(','); QUAL = sys.argv[2] if len(sys.argv) > 2 else 'high'
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'build', 'corners.jpg')
W, H = map(int, os.environ.get('CELL', '640x460').split('x')); SEED = int(os.environ.get('SEED', 3))
JS = """async ([seed, sort, folk, view, hour, land, q]) => { const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms)); g.setQuality(q); g.autoQuality(false);
  const set = { folk, wander: 1 }; if (sort !== '-') set.sort = sort; if (land) set.land = land;
  let S, t, c; for (let i = 0; i < 6 && !c; i++) { g.newWorld(seed + i, set); S = g.S; Rules.setTheme(S, null); g.refresh(); Rules.setGodMode(S, true);
    t = Rules.places(S).filter((p) => p.group === 'Towns').find((p) => { const id = p.id.replace(/^town:/, ''), k = Rules.cornersOf(S, S.areas[id] ? id : p.id); return k && (sort === '-' || k.sort === sort) && (['over', 'high', 'walk', 'water'].includes(view) || k.things.some((x) => x.kind === view)); }); if (t) { Rules.jumpTo(S, t.id); c = Rules.cornersOf(S, S.area); } }
  if (!c) return 'none';
  S.creatures.length = 0; S.weather.storm = false; S.weather.fog = 0; S.weather.changeAt = 1e9; S.time = Math.floor(S.time / 1440) * 1440 + ((hour + 18) % 24) * 60; S.moment = null; g.refresh(); g.buildStatic(); g.refresh();
  const ts = g.V.ts || 140 / 36, at = (x, y) => [(x + 0.5) * ts - 18 * ts, (y + 0.5) * ts - 18 * ts];
  const look = (x, z, tx, tz, p, up) => { g.P.x = x; g.P.z = z; g.P.yaw = Math.atan2(-(tx - x), -(tz - z)); g.P.pitch = p; if (up) { g.P.fixY = g.P.y = up; } };
  const free = (x, y) => Rules.passable ? S.terrain[y * 36 + x] === 7 : true;
  if (view === 'over') { const q = c.water[0] || { x0: 18, x1: 18, y0: 18, y1: 18 }, s = c.side || 1; const [a, b] = at(18 - (sort === 'quay' ? s * 5 : 0), c.hi + 3), [d, e] = at((q.x0 + q.x1) / 2, 17); look(a, b, d, e, -0.42, 24); }
  else if (view === 'high') { const [a, b] = at(18, c.hi + 1); look(a, b, a, 0, -0.85, 58); }
  else if (view === 'walk') look(...at(18, c.hi - 4), ...at(18, 18), 0.02);
  else if (view === 'water') { const q = c.water[0], s = c.side || 0; if (sort === 'river') look(...at(18.4, q.y1 + 4.5), ...at(16.5, q.y0), 0.05); else look(...at(s > 0 ? q.x0 - 2 : q.x1 + 2, q.y1 + 1), ...at((q.x0 + q.x1) / 2, q.y0), 0.02); }
  else { const all = c.things.filter((x) => x.kind === view), t = all.find((x) => x.read) || all[Math.floor(all.length / 2)], [x, z] = at(t.x, t.y), far = { bench: 5, statue: 7, fountain: 7, stele: 5, wall: 9, arch: 11, onbridge: 9, bed: 8, light: 8 }[view] || 7, a = t.ry + 0.45; look(x + Math.sin(a) * far, z + Math.cos(a) * far, x, z, view === 'statue' ? 0.03 : -0.05); }
  document.body.classList.add('bare'); document.querySelectorAll('.feline, #feline, #reel').forEach((e) => e.remove()); await wait(1200); let nan = ''; g.scene.traverse((o) => { const p = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (!p) return; const a = p.array; for (let i = 0; i < a.length; i++) if (a[i] !== a[i]) { let k = i; while (k > 0 && a[k] !== a[k]) k--; let e = i; while (e < a.length && a[e] !== a[e]) e++; nan += ' NaN after ' + [...a.slice(Math.max(0, k - 5), k + 1)].map((v) => v.toFixed(2)).join() + ' at ' + i + '-' + e + ' of ' + a.length + '|' + p.count + ' ' + o.type + ' ' + o.name + ' ' + (o.material.name || o.material.type) + ' ' + JSON.stringify(Object.keys(o.geometry.attributes)) + JSON.stringify(Object.keys(o.userData)) + ' idx ' + (o.geometry.index ? o.geometry.index.count : 0) + ' '; break; } }); return nan + S.area + ' ' + c.sort + ' ' + JSON.stringify(g.renderer ? g.renderer.info.render.calls : 0); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text else None); await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(800)
        await pg.add_style_tag(content='body > *:not(canvas):not(#view){visibility:hidden!important} canvas{visibility:visible!important}')
        cells = []
        for a in ASK:
            q = a.split(':') + [''] * 5; got = await pg.evaluate(JS, [SEED, q[0], q[1], q[2] or 'over', float(q[3] or 14), q[4], QUAL])
            if got == 'none': print('no', a); continue
            cells.append(Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB')); print(a, got, *errs[:1]); errs.clear()
        c = min(int(os.environ.get('COLS', 3)), len(cells)); sheet = Image.new('RGB', (c * W, (len(cells) + c - 1) // c * H))
        for i, im in enumerate(cells): sheet.paste(im, (i % c * W, i // c * H))
        sheet.save(OUT, quality=88); print(len(cells), 'pictures:', OUT, *errs[:3]); await b.close()
asyncio.run(main())
