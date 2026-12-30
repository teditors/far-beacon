# Who is sunk into a bed, a chair or the floor? Goes into houses of every people at night, at supper, in the evening and at work, measures everybody
# drawn there against the floor and the furniture (src/view/rest.js, sunk), and prints whoever is wrong. Exits 1 if anybody is.
# Usage: python3 tools/sinking.py [peoples, or all] [quality] [seed] [pictures.jpg]     the last also photographs sleepers, two to a house
# Set CHROME=/opt/pw-browsers/chromium in a cloud session; PAGE=other.html for another build; HOURS=2,19 HOUSES=6 FELINE=1.
import asyncio, base64, io, os, sys
from collections import Counter
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[1:] + [''] * 4
QUAL, SEED, PICS = A[1] or 'medium', int(A[2] or 11), A[3]
HOURS = [int(h) for h in os.environ.get('HOURS', '2,19,21,11').split(',')]
FLOOR, DEEP, STUCK = 6, 6, 25  # centimetres under the floor (soles, a robe's hem), in the furniture, and standing in it: more is wrong
W, H = map(int, os.environ.get('CELL', '360x300').split('x'))
JS = """async ([seed, folk, hours, houses, pics, cat]) => {
  const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = [], shots = [];
  g.newWorld(seed, { folk, land: 'temperate', palette: 'earth' }); document.querySelectorAll('#modal-close').forEach((b) => b.click());
  const S = g.S; Rules.setTheme(S, cat ? 'feline' : null); for (const c of document.querySelectorAll('#catsplash')) c.remove();
  S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
  const town = Rules.places(S).filter((p) => p.group === 'Towns')[0]; Rules.jumpTo(S, town.id); const T = S.area;
  const bs = Rules.buildingsOf(S, T);
  let looked = 0;
  for (const h of hours) {
    S.time = 1440 * 2 + ((h - 6 + 24) % 24) * 60;
    const full = bs.filter((b) => Rules.peopleIn(S, b.id).length).sort((a, b) => Rules.peopleIn(S, b.id).length - Rules.peopleIn(S, a.id).length).slice(0, houses);
    for (const b of full) {
      S.time = 1440 * 2 + 360; Rules.jumpTo(S, town.id); S.player.x = b.door.ox; S.player.y = b.door.oy;
      Rules.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy); if (S.area !== b.id) continue;
      S.time = 1440 * 2 + ((h - 6 + 24) % 24) * 60;
      g.refresh(); g.drawOnce(false); await wait(30); g.drawOnce(false);
      const seen = g.sunk(); for (const m of seen) { looked++; out.push(Object.assign(m, { h, house: b.kind })); }
      const wrong = new Set(out.slice(-seen.length).filter((m) => !m.beast && (m.floor > 6 || (m.in > 6 && m.share > 3) || m.stuck > 25)).map((m) => m.key));
      if (pics && (wrong.size || (h === hours[0] && shots.length < pics))) {
        const ppl = Rules.peopleIn(S, b.id).filter((e) => (wrong.size ? wrong.has('p:' + e.p.town + ':' + e.p.id) : e.w.pose === 'lie')), ts = 5 * 28 / 36 / 3;
        for (const e of ppl.slice(0, 2)) {
          const x = (e.w.x + 0.5 + e.w.px) * ts - 18 * ts, z = (e.w.y + 0.5 + e.w.pz) * ts - 18 * ts;
          let a = null; g.scene.traverse((o) => { if (o.userData.key === 'p:' + e.p.town + ':' + e.p.id) a = o; }); if (!a) continue;
          const c = a.parent.position, L = Rules.houseOf(S, b.id); let best = null;
          for (let k = 0; k < 24; k++) { const q = k * 0.2618; let r = 0; while (r < 1.9 && L.cells[Math.floor((z + Math.cos(q) * (r + 0.3)) / ts + 18) * 36 + Math.floor((x + Math.sin(q) * (r + 0.3)) / ts + 18)] >= 0) r += 0.1;
            const side = Math.abs(Math.sin(q - e.w.ry)); const v = r + side * 0.8 + 0.2 * Math.cos(q - e.w.ry); if (!best || v > best.v) best = { v, q, r }; }
          g.P.x = c.x + Math.sin(best.q) * best.r; g.P.z = c.z + Math.cos(best.q) * best.r; g.P.y = c.y + 1.7; if (g.P.fixY !== undefined) g.P.fixY = c.y + 1.75;
          g.P.yaw = Math.atan2(-(c.x - g.P.x), -(c.z - g.P.z)); g.P.pitch = -Math.atan2(1.25, best.r); await wait(250); g.drawOnce(false);
          shots.push([folk + ' ' + (wrong.size ? 'WRONG ' : '') + e.w.pose + ' ' + (e.w.pallet ? 'pallet' : e.w.on ? e.w.on.k + (e.w.on.g || '') : '') + ' ' + e.p.age, document.getElementById('c').toDataURL('image/jpeg', 0.9)]);
        }
      }
    }
  }
  return [looked, out, shots];
}"""
async def main():
    bad, looked, shots = [], 0, []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H} if PICS else {'width': 96, 'height': 72})
        pg.on('pageerror', lambda e: print('page error:', str(e)[:400]))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.add_init_script("localStorage.setItem('farbeacon.settings', JSON.stringify({ quality: '%s', qv: 2 }))" % QUAL)
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html')), wait_until='commit')
        await pg.wait_for_function('window.__g && window.Rules')
        await pg.evaluate("(q) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); }", QUAL)
        who = (await pg.evaluate("Rules.C.folk.cultures.map((p) => p.id)")) if A[0] in ('', 'all') else A[0].split(',')
        for f in who:
            n, out, s = await pg.evaluate(JS, [SEED, f, HOURS, int(os.environ.get('HOUSES', 5)), 4 if PICS else 0, bool(os.environ.get('FELINE'))])
            looked += n; shots += s
            for m in out:
                if 'beast' in m:
                    if abs(m['low']) > 8: bad.append((f, m['h'], m['house'], 'asleep', m['key'], '%d cm off the ground' % m['low'], ''))
                    continue
                why = [w for w, on in (('%d cm under the floor' % m['floor'], m['floor'] > FLOOR), ('%d cm into furniture (%d%%)' % (m['in'], m['share']), m['in'] > DEEP and m['share'] > 3), ('stands in something %d cm high' % m['stuck'], m['stuck'] > STUCK)) if on]
                if why: bad.append((f, m['h'], m['house'], m['pose'], m['key'], ', '.join(why), m['spot'] or ''))
        await b.close()
    for x in bad[:60]: print(*x)
    print('%d looked at, %d wrong' % (looked, len(bad)), dict(Counter((x[3], x[5].split(' cm')[-1][:22]) for x in bad)))
    if PICS and shots:
        cols = 4; sheet = Image.new('RGB', (W * cols, H * ((len(shots) + cols - 1) // cols)))
        for i, (n, d) in enumerate(shots):
            im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W, H))
            ImageDraw.Draw(im).text((8, 6), n, fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0)); sheet.paste(im, (i % cols * W, i // cols * H))
        sheet.save(PICS, quality=88)
    sys.exit(1 if bad else 0)
asyncio.run(main())
