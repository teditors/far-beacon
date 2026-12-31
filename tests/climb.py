# Walks every great building with the game's own walking (commission 17): in at the door, up every stair to the roof, down again and out; then a while
# anywhere at all, bumping into things. The eye must be as high as the floor, the view and the rules on the same tile, and nobody ever wedged or stuck.
# Usage: python3 tests/climb.py [people ...]      (CHROME=... in a cloud session)
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WALK = """([who]) => {
  const g = window.__g, R = Rules, T = 35 / 27, H = 18 * T;
  const own = R.C.works[who]; // (one of the other kinds of building: content/works)
  g.newWorld(11, { folk: own ? own.of : who, work: own ? who : '', how: '', land: 'temperate', palette: 'earth' });
  const S = g.S;
  document.querySelectorAll('#modal-close').forEach((b) => b.click());
  R.setGodMode(S, true); R.jumpTo(S, 'town:town'); R.setGodMode(S, false); S.creatures.length = 0;
  const b = R.buildingsOf(S, S.area).find((b) => b.great === who);
  if (!b) return { none: S.area };
  S.player.x = b.door.ox; S.player.y = b.door.oy; g.refresh();
  R.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy); g.refresh();
  const warn = [], w0 = console.warn; console.warn = (...a) => warn.push(a.join(' '));
  const floors = R.floorsOf(S, S.areas[S.area].town, b), L0 = floors[0], key = (n, x, y) => n + ',' + x + ',' + y;
  // the way from the door to everywhere, over all floors
  const from = new Map([[key(0, L0.entry.x, L0.entry.y), null]]), q = [[0, L0.entry.x, L0.entry.y]];
  for (let i = 0; i < q.length; i++) {
    const [n, x, y] = q[i];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const M = R.stepOn(floors[n], x, y, x + dx, y + dy);
      if (M && !from.has(key(M.n, x + dx, y + dy))) from.set(key(M.n, x + dx, y + dy), q[i]), q.push([M.n, x + dx, y + dy]);
    }
  }
  const last = q[q.length - 1], way = [];
  for (let k = last; k; k = from.get(key(...k))) way.unshift(k);
  let far = 0, wrong = [], strides = 0;
  const nOf = () => S.areas[S.area].floor || 0, ground = 0;
  const look = () => {
    const tx = Math.floor((g.P.x + H) / T), ty = Math.floor((g.P.z + H) / T);
    if (tx !== S.player.x || ty !== S.player.y) wrong.push('view ' + tx + ',' + ty + ' rules ' + S.player.x + ',' + S.player.y);
    if (S.combat || S.moment) S.combat = S.moment = null;
    S.time = 600; S.over = false;
  };
  const go = (path) => {
    for (const [n, x, y] of path) {
      let i = 0;
      for (; i < 120; i++) {
        const dx = (x + 0.5) * T - H - g.P.x, dz = (y + 0.5) * T - H - g.P.z;
        if (Math.hypot(dx, dz) < 0.25) break;
        g.P.yaw = Math.atan2(-dx, -dz); g.input.fy = 1; g.V.blockedUntil = 0; g.stride(0.03); strides++; look();
      }
      if (i === 120 || nOf() !== n) return 'stuck on the way to ' + [n, x, y] + ' at ' + [nOf(), S.player.x, S.player.y];
    }
    return null;
  };
  const up = go(way), top = nOf();
  g.settle(); const eye = g.P.y - 0, want = R.floorAt(floors[top], (g.P.x + H) / T, (g.P.z + H) / T);
  const down = up ? null : go(way.slice().reverse());
  // anywhere at all
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, seen = new Set(); let turn = 0;
  if (!up && !down) for (let i = 0; i < 2600; i++) {
    if (S.areas[S.area].kind !== 'house') { S.player.x = b.door.ox; S.player.y = b.door.oy; R.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy); g.refresh(); }
    if (i % 25 === 0) turn = (rnd() - 0.5) * 0.25, g.P.yaw += (rnd() - 0.5) * 2.5;
    g.P.yaw += turn; g.input.fy = 1; g.V.blockedUntil = 0; g.stride(0.05); if (S.areas[S.area].kind === 'house') look(), seen.add(key(nOf(), S.player.x, S.player.y));
  }
  g.input.fy = 0; console.warn = w0;
  return { up, down, top, floors: Object.keys(floors).length, eye, want, tiles: q.length, seen: seen.size, strides, wrong: wrong.slice(0, 5), warn: warn.slice(0, 5) };
}"""
async def main():
    who = sys.argv[1:] # (all of them, if none are named)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        bad = []
        three = asyncio.Semaphore(3)
        async def halls():
            pg = await b.new_page(); await pg.goto('file://' + os.path.join(ROOT, 'dist/index.html')); await pg.wait_for_timeout(500)
            l = await pg.evaluate('()=>Object.keys(Rules.C.halls).concat(Object.keys(Rules.C.works))'); await pg.close(); return l
        async def one(w):
          async with three:
            pg = await b.new_page(viewport={'width': 120, 'height': 160})
            pg.on('pageerror', lambda e: bad.append(w + ': ' + str(e)))
            await pg.goto('file://' + os.path.join(ROOT, 'dist/index.html')); await pg.wait_for_timeout(800)
            await pg.evaluate("()=>{window.__g.autoQuality(false);window.__g.setQuality('low')}")
            r = await pg.evaluate(WALK, [w])
            ok = not r.get('none') and not r.get('up') and not r.get('down') and not r.get('wrong') and not r.get('warn') and abs(r['eye'] - r['want'] - 1.7) < 0.35
            print(('ok   ' if ok else 'FAIL ') + w, r)
            if not ok: bad.append(w)
            await pg.close()
        await asyncio.gather(*[one(w) for w in who or await halls()])
        await b.close()
        if bad: print('\n'.join(bad)); sys.exit(1)
asyncio.run(main())
