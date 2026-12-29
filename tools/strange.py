# Pictures of the strange countries and of other worlds (src/view/land/strange.js), each made in the home region by force.
# Usage: python3 tools/strange.py out.jpg 'glowing,hollow@hot,strange,Underheaven' [quality] [hour] [WxH] [page]
#   a trait, a made country's rare, an odd ground or another world's name; @climate: in such a land. Two views of each:
#   from the open looking to the nearest of its things, and close to.
import asyncio, io, os, sys, base64
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[1:] + [''] * 6
OUT, WHAT, Q, HOUR, (W, H) = A[0], A[1].split(','), A[2] or 'high', float(A[3] or 14), map(int, (A[4] or '560x420').split('x'))
PAGE = A[5] or os.path.join(ROOT, 'dist/index.html')
JS = """async ([what, hour]) => {
  const g = window.__g, [id, land] = what.split('@'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  g.autoQuality(false);
  const GROUND = { hotsprings: 'cold', glass: 'hot', saltpan: 'steppe', bog: 'wet', meadow: 'temperate', ashfield: 'ashen', lake: 'cold' };
  let S;
  for (let seed = 11; seed < 90; seed++) {
    g.newWorld(seed, { land: land || GROUND[id] || 'temperate' }); S = g.S;
    const b = Rules.biomeOf(S);
    if (!GROUND[id] || (b.parts && b.parts.ground === id)) break;
  }
  document.querySelectorAll('#modal-close').forEach((b) => b.click());
  S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
  const home = Rules.outdoorRec(S).id;
  if (!GROUND[id]) {
    const L = Rules.C.regionRares.list;
    if (!L.some((e) => e.id === id)) L.push({ id, name: id, text: '' });
    S.regionRares = Object.assign({}, S.regionRares, { [home]: id });
  }
  S.time = 8 * 60; g.buildStatic(); g.refresh();
  let W = null; g.scene.traverse((o) => { if (o.userData.wonders) W = o.userData.wonders; });
  if (!W || !W.length) return ['nothing here', []];
  const all = W.flatMap((w) => Array.from({ length: w.list.length / 16 }, (_, i) => ({ n: w.name, x: w.list[i * 16 + 12], y: w.list[i * 16 + 13], z: w.list[i * 16 + 14], s: Math.hypot(w.list[i * 16], w.list[i * 16 + 2]), of: w.of }))).filter((o) => o.of === id);
  const inside = all.filter((o) => Math.hypot(o.x, o.z) < 420).sort((a, b) => b.s - a.s);
  const count = {}; for (const o of all) count[o.n] = (count[o.n] || 0) + 1;
  const pics = [];
  S.time = ((hour - 6 + 24) % 24) * 60;
  const names = [...new Set((inside.length ? inside : all).map((o) => o.n))].slice(0, 2);
  const seen = names.map((n) => (inside.length ? inside : all).find((o) => o.n === n));
  if (seen.length < 2) seen.push(seen[0]);
  const T = g.V.base, size = { colossus: 40, gnomon: 27, skyisle: 26, arch: 7, moonlet: 8, ribs: 5, ring: 6 };
  for (const [i, o] of seen.entries()) {
    const big = (size[o.n] || 6) * o.s, want = i && seen[0] === seen[1] ? 1.15 * big + 3 : 1.9 * big + 9;
    let best = null;
    for (let k = 0; k < 16; k++) { const a = k * 0.3927, x = o.x + Math.sin(a) * want, z = o.z + Math.cos(a) * want; if (T.waterAt && T.waterAt(x, z) > 0.1) continue; const v = -Math.abs(T.height(x, z) - T.height(o.x, o.z)) - (T.level(x, z) > 0.8 ? 5 : 0) + (Math.cos(a) > 0 ? 0.8 : 0); if (!best || v > best.v) best = { v, x, z }; }
    S.player.x = Math.max(0, Math.min(Rules.W - 1, Math.floor((best.x + Rules.W * 14) / 28))); S.player.y = Math.max(0, Math.min(Rules.H - 1, Math.floor((best.z + Rules.H * 14) / 28))); g.refresh(); g.buildStatic(); g.refresh();
    g.P.x = best.x; g.P.z = best.z; g.P.y = T.height(best.x, best.z) + 1.7; g.P.yaw = Math.atan2(-(o.x - best.x), -(o.z - best.z));
    const top = o.n === 'skyisle' ? o.y - T.height(best.x, best.z) : big * 0.42;
    g.P.pitch = Math.min(0.55, Math.atan2(top - 1.7, want) * 0.75);

    await wait(1600);
    g.drawOnce && g.drawOnce(false);
    pics.push([o.n, document.getElementById('c').toDataURL('image/jpeg', 0.92)]);
  }
  return [JSON.stringify(count), pics];
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H})
        pg.on('pageerror', lambda e: print('page error:', str(e)[:300]))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.add_init_script("localStorage.setItem('farbeacon.settings', JSON.stringify({ quality: '%s', qv: 2 }))" % Q)
        await pg.goto('file://' + PAGE, wait_until='commit')
        await pg.wait_for_function('window.__g && window.Rules')
        sheet = Image.new('RGB', (W * 2, H * len(WHAT)))
        for j, w in enumerate(WHAT):
            note, pics = await pg.evaluate(JS, [w, HOUR])
            print(w, note)
            for i, (n, d) in enumerate(pics):
                im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W, H))
                ImageDraw.Draw(im).text((8, 6), w + ': ' + n, fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
                sheet.paste(im, (i * W, j * H))
            sheet.save(OUT, quality=88)
        await b.close()
asyncio.run(main())
