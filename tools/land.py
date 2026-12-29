# Photographs the land (commission 15) as one sheet: a row for each land and hour, a column for each view.
# Usage: python3 tools/land.py <lands> <hours> <views> [quality] [out.jpg]
#   lands: temperate, wet, cold, hot, steppe, ashen (a whole world of that climate), or temperate@12 (that seed), or name=<part of a region's name>; hours: day, dawn, evening, night, storm;
#   views: near (at one's feet), open, wood, edge (of a wood), water, rise (toward high ground), special, road, far, fall (from below one), river (stones in it); several joined by commas
#   e.g. python3 tools/land.py temperate day,evening,storm near,open,wood,water,rise high build/land.jpg
#   SEED=11, CELL=360x640, OFF=land (look switches off), PAGE=another build, FRAMES=6 (the first view, six frames in a row: for shimmer),
#   STEP=0.3 (metres walked between those frames), SKIP=n (the nth best place of each view), LABELS=0 (nothing written on it: for the naming test)
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[1:] + [''] * 5
LANDS, HOURS, VIEWS = (A[0] or 'temperate').split(','), (A[1] or 'day').split(','), (A[2] or 'near,open,wood,water,rise').split(',')
QUAL, OUT = A[3] or 'high', A[4] or os.path.join(ROOT, 'build', 'land.jpg')
E = os.environ.get
W, H = map(int, E('CELL', '360x640').split('x'))
CLOCK = {'dawn': 6.8, 'morning': 9, 'day': 14, 'evening': 18.7, 'night': 23, 'storm': 14}
# where to stand is asked of the rules' tiles and never of the drawn heights, so that two versions are seen from one place
GO = """
const W = 36, HF = 504, TS = 28, m = Rules.mapOf(S, S.area), ter = m.terrain, el = m.elev, get = (a, x, y, no) => (x < 0 || y < 0 || x >= W || y >= W ? no : a[y * W + x]);
const mid = (t) => (t + 0.5) * TS - HF, clear = (x, y) => !m.sites[y * W + x] && ![4, 9, 2].includes(get(ter, x, y, 4)) && Math.max(Math.abs(x - S.town.x), Math.abs(y - S.town.y)) > 5;
const line = (x, y, a, n, f) => { let v = 0; for (let d = 1; d <= n; d++) { const px = Math.round(x - Math.sin(a) * d), py = Math.round(y - Math.cos(a) * d); v += px < 0 || py < 0 || px >= W || py >= W ? -0.5 : f(ter[py * W + px], el[py * W + px], d, py * W + px); } return v; };
const near = (x, y, t) => { let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (get(ter, x + i, y + j) === t) n++; return n; };
const V = {
  open: (x, y, a) => (ter[y * W + x] === 0 ? 0 : -50) + line(x, y, a, 9, (t, e, d) => (t === 3 ? (d > 3 ? 0.6 : -3) : t === 2 ? 0.8 : t === 4 ? -0.5 : 0.5) - (d < 5 ? Math.max(0, e - el[y * W + x]) * 4 : 0)),
  wood: (x, y, a) => (ter[y * W + x] === 3 ? near(x, y, 3) * 3 : -90) + line(x, y, a, 4, (t) => (t === 3 ? 1 : 0)),
  edge: (x, y, a) => (ter[y * W + x] === 0 ? 0 : -90) + line(x, y, a, 4, (t, e, d) => (d === 1 ? (t === 0 ? 1 : -2) : t === 3 ? 2 : 0)),
  water: (x, y, a) => (ter[y * W + x] !== 4 ? 0 : -90) + line(x, y, a, 4, (t, e, d) => ((t === 4 || t === 9) ? (d === 1 ? 6 : 2) : 0)),
  rise: (x, y, a) => (ter[y * W + x] === 0 && el[y * W + x] < 0.9 ? 0 : -60) + line(x, y, a, 7, (t, e, d) => (d > 1 ? (e - el[y * W + x]) * 3 : t === 0 ? 1 : -3)),
  special: (x, y, a) => (ter[y * W + x] === 5 ? near(x, y, 5) * 2 : -90) + line(x, y, a, 4, (t) => (t === 5 ? 1 : 0)),
};
V.near = V.far = V.open; V.road = (x, y, a) => (m.road[y * W + x] ? 0 : -90) + line(x, y, a, 3, (t, e, d, i) => (m.road[i] ? 5 : 0));
if (VIEW === 'fall' || VIEW === 'river') { // (needs the drawn land: streams.js)
  g.buildStatic(); g.refresh(); const T0 = g.V.base, st = T0.water.streams; if (!st) return false;
  const inside = (p) => Math.abs(p.x) < 460 && Math.abs(p.z) < 460, L = (VIEW === 'fall' ? st.falls : st.wakes).filter(inside).sort((a, b) => (VIEW === 'fall' ? b.up - b.dn - a.up + a.dn : b.w - a.w)), f = L[SKIP]; if (!f) return false;
  const [dx, dz] = VIEW === 'fall' ? [f.dx, f.dz] : [Math.sin(f.turn), Math.cos(f.turn)], far = VIEW === 'fall' ? 19 : 7, side = VIEW === 'fall' ? 7 : 2.5, x = f.x + dx * far + dz * side, z = f.z + dz * far - dx * side;
  S.player.x = Math.max(0, Math.min(W - 1, Math.floor((x + HF) / TS))); S.player.y = Math.max(0, Math.min(W - 1, Math.floor((z + HF) / TS))); g.refresh(); g.buildStatic(); g.refresh();
  g.P.x = x; g.P.z = z; g.P.y = Math.max(T0.height(x, z), T0.waterAt(x, z)) + 1.7; g.P.yaw = Math.atan2(x - f.x, z - f.z); g.P.pitch = VIEW === 'fall' ? -0.05 : -0.3; return true; }
let L = [];
for (let y = 4; y < 32; y++) for (let x = 4; x < 32; x++) if (clear(x, y)) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; L.push({ x, y, a, v: V[VIEW](x, y, a) }); }
L.sort((p, q) => q.v - p.v); const c = L[SKIP * 11]; if (!c || c.v < -40) return false;
S.player.x = c.x; S.player.y = c.y; g.refresh(); g.buildStatic(); g.refresh();
const T = g.V.terrain, wat = g.V.base.waterAt, wet = (x, z) => wat && wat(x, z) > T.height(x, z) - 0.1; let px = mid(c.x), pz = mid(c.y);
if (VIEW === 'water') for (let d = 0; d < 40 && !wet(px - Math.sin(c.a) * 3.5, pz - Math.cos(c.a) * 3.5); d++) { px -= Math.sin(c.a); pz -= Math.cos(c.a); }
if (VIEW !== 'water') { let best = null; for (let q = 0; q < 12; q++) { const x = mid(c.x) + Math.cos(q * 2.4) * q, z = mid(c.y) + Math.sin(q * 2.4) * q; let ok = !wet(x, z); const v = (ok ? 0 : -9) - q * 0.1; if (!best || v > best.v) best = { v, x, z }; } px = best.x; pz = best.z; }
g.P.x = px; g.P.z = pz; g.P.y = T.height(px, pz) + 1.75; g.P.yaw = c.a + (VIEW === 'water' ? 0.35 : 0); g.P.pitch = { near: -0.62, wood: 0.0, water: -0.22, rise: 0.05, far: 0.0 }[VIEW] ?? -0.08;
"""
async def main():
    rows = [(l, h) for l in LANDS for h in HOURS]
    n = int(E('FRAMES', '1'))
    cols = VIEWS if n == 1 else [VIEWS[0]] * n
    sheet = Image.new('RGB', (W * len(cols), H * len(rows)))
    errs, jobs, info = [], asyncio.Semaphore(int(E('JOBS', '3'))), {}
    async with async_playwright() as p:
        async def one(i, land, hour, js, view):
            async with jobs:
                # (a browser for each picture: pages of one share its drawing, and wait for each other)
                b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': E('CHROME')} if E('CHROME') else {}))
                pg = await b.new_page(viewport={'width': W, 'height': H})
                await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('console', lambda m: errs.append(m.text[:1800]) if m.type == 'error' and 'ERR_' not in m.text else None)
                await pg.add_init_script("localStorage.setItem('farbeacon.settings', JSON.stringify({ quality: '%s', qv: 2, meter: false, off: %s }))" % (QUAL, '{' + ','.join("'%s': 1" % o for o in E('OFF', '').split(',') if o) + '}'))
                await pg.goto('file://' + E('PAGE', os.path.join(ROOT, 'dist/index.html')), wait_until='commit', timeout=60000); await pg.wait_for_function('window.__g && window.Rules', timeout=60000); await pg.wait_for_timeout(300)
                ok = await pg.evaluate("""async ([seed, land, hour, js, view, storm, skip]) => {
                  const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms)); g.autoQuality(false);
                  g.newWorld(seed, land.startsWith('name=') ? {} : { land }); document.querySelectorAll('#modal-close').forEach((b) => b.click());
                  const S = g.S; Rules.setTheme(S, null); g.refresh(); for (const c of document.querySelectorAll('#catsplash')) c.remove();
                  S.weather.storm = storm; S.weather.changeAt = 1e9; Rules.setGodMode(S, true); S.creatures.forEach((c) => (c.cool = 999)); S.time = hour * 60 - 360;
                  if (land.startsWith('name=')) { const p = Rules.places(S).find((p) => p.group === 'Regions' && p.label.includes(land.slice(5))); if (!p) return false; Rules.jumpTo(S, p.id); }
                  const r = await (new Function('g', 'S', 'VIEW', 'SKIP', 'return (async () => {' + js + '})()'))(g, S, view, skip); if (r === false) return false;
                  document.getElementById('modal').hidden = true; for (const e of document.body.children) if (!e.querySelector('canvas') && e.tagName !== 'CANVAS') e.style.cssText = 'visibility:hidden;opacity:0';
                  await wait(200); return true; }""", [int(land.split('@')[1] if '@' in land else E('SEED', '11')), land.split('@')[0], CLOCK[hour], js, view, hour == 'storm', int(E('SKIP', '0'))])
                if not ok: print('  skipped', land, hour, view); return await b.close()
                await pg.wait_for_timeout(int(E('WAIT', '1500')))
                for j in range(n):
                    if n > 1 and j: await pg.evaluate("(d) => { const P = window.__g.P; P.x -= Math.sin(P.yaw) * d; P.z -= Math.cos(P.yaw) * d; }", float(E('STEP', '0.3'))); await pg.wait_for_timeout(300)
                    im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB')
                    t = await pg.evaluate("() => { const i = window.__g.renderer.info.render; return [i.calls, i.triangles]; }")
                    if E('LABELS', '1') == '1': ImageDraw.Draw(im).text((6, 5), '%s %s %s  %d calls %.2fM' % (land, hour, view, t[0], t[1] / 1e6), fill=(255, 255, 255), stroke_width=1, stroke_fill=(0, 0, 0))
                    sheet.paste(im, ((j if n > 1 else VIEWS.index(view)) * W, i * H)); info[(land, hour, view)] = t
                await b.close()
        await asyncio.gather(*(one(i, l, h, GO, v) for i, (l, h) in enumerate(rows) for v in (VIEWS if n == 1 else VIEWS[:1])))
    os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
    sheet.save(OUT, quality=88)
    for k, t in info.items(): print('%-34s calls %4d  triangles %8d' % (' '.join(k), *t))
    print('x'.join(map(str, sheet.size)), OUT)
    for e in list(dict.fromkeys(errs))[:4]: print('page error:', e)
asyncio.run(main())
