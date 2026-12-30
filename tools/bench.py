# Measures what the phone budget cares about, in a real (software-rendered) browser: how long it takes to build the
# land around the player, how many draw calls and triangles a frame takes, and the frame time looking across the land.
# Usage: python3 tools/bench.py [quality ...]   e.g. python3 tools/bench.py low medium high medium-plain
# `only` leaves the general part out, for one of the others alone: python3 tools/bench.py low medium herd only
# `crowd`: a feast in the square and a full inn, with and without the people: python3 tools/bench.py low medium high crowd only
# (a quality ending in -plain is that quality without the sky, the ground's grain and the weather)
# Set PAGE=/path/to/another/index.html to measure an older version (up to v0.25 it needs three.min.js, r128, lying beside it).
# Set CHROME=/path/to/chrome to use a particular browser. Numbers on a software renderer are slow but comparable.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))
SEEDS = [11, 222, 3333]
QUALS = [a for a in sys.argv[1:] if not a.startswith('-') and a not in ('places', 'rooms', 'streets', 'herd', 'home', 'crowd', 'only')] or ['default']
# `places`: also measure the new kinds of place (commission 4), each reached by god mode on Medium:
# a dungeon level, a floating castle, the open sea, a place under it, and another world
PLACES = [
    ('dungeon level', 31, {}, "S.deeps[0] && 'deep:' + S.deeps[0].id + ':1'"),
    ('sky castle', 32, {'sky': 1, 'trouble': 'tyrant'}, "'sky:' + S.skies.find(k => k.kind === 'castle').id + ':1'"),
    ('open sea', 34, {'sea': 1, 'size': '5x5'}, "'region:' + Rules.places(S).find(p => p.group === 'Water').label && 'region:' + S.seaPlaces[0].area"),
    ('under the sea', 34, {'sea': 1, 'size': '5x5'}, "Rules.places(S).find(p => p.group === 'Water').id"),
    ('other world', 35, {'doors': 1}, "'realm:' + S.doors[0].realm + ':' + S.doors[0].back.area.split(':r')[1]"),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 412, 'height': 915}, device_scale_factor=1)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/three.min.js', lambda r: r.fulfill(path=os.path.join(os.path.dirname(PAGE), 'three.min.js')))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + PAGE); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>window.__g.autoQuality(false)")  # software drawing is slow: no stepping down
        out = {}
        for q in [] if 'only' in sys.argv else QUALS:
            rows = []
            for seed in SEEDS:
                r = await pg.evaluate("""async ([seed, q]) => {
                  const g = window.__g;
                  if (q !== 'default' && g.setQuality) g.setQuality(q.replace('-plain', ''));
                  if (q.endsWith('-plain')) Object.assign(g.Q, { sky: false, grain: false, weather: 0 }); // without the light and weather
                  g.newWorld(seed);
                  const S = g.S, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                  document.querySelectorAll('#modal-close').forEach((b) => b.click());
                  await wait(300);
                  // build the land three times and keep the middle time
                  const tb = [];
                  for (let i = 0; i < 3; i++) { const t0 = performance.now(); g.buildStatic(); g.refresh(); tb.push(performance.now() - t0); }
                  tb.sort((a, b) => a - b);
                  // a view across the land, by day
                  S.time = 6 * 60; g.P.pitch = -0.05;
                  await wait(500);
                  const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                  // frame times over two seconds, turning slowly
                  const dts = []; let last = performance.now();
                  await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw += 0.01; if (dts.length < 90) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                  dts.shift(); dts.sort((a, b) => a - b);
                  const save = Rules.serialize(S).length;
                  return { seed, build: Math.round(tb[1]), calls, tris, frame: +(dts.reduce((a, b) => a + b, 0) / dts.length).toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1), save, world: S.world.cols + 'x' + S.world.rows };
                }""", [seed, q])
                rows.append(r)
            out[q] = rows
            avg = lambda k: round(sum(r[k] for r in rows) / len(rows), 1)
            print('%-8s build %6.0f ms  calls %5.0f  triangles %8.0f  frame %6.1f ms (p95 %6.1f)  save %6.0f KB' % (q, avg('build'), avg('calls'), avg('tris'), avg('frame'), avg('p95'), avg('save') / 1024))
        if 'places' in sys.argv:
            for (label, seed, setting, where) in PLACES:
                r = await pg.evaluate("""async ([seed, set, where]) => {
                  const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                  g.setQuality('medium'); g.newWorld(seed, set);
                  document.querySelectorAll('#modal-close').forEach((b) => b.click());
                  const S = g.S; S.time = 6 * 60; S.weather.storm = false; S.weather.changeAt = 1e9;
                  Rules.setGodMode(S, true); const id = eval(where); Rules.jumpTo(S, id);
                  const t0 = performance.now(); g.buildStatic(); g.refresh(); const build = performance.now() - t0;
                  g.P.pitch = -0.05; await wait(500);
                  const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                  const dts = []; let last = performance.now();
                  await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw += 0.01; if (dts.length < 90) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                  dts.shift(); dts.sort((a, b) => a - b);
                  return { area: S.area, build: Math.round(build), calls, tris, frame: +(dts.reduce((a, b) => a + b, 0) / dts.length).toFixed(1), save: Rules.serialize(S).length };
                }""", [seed, setting, where])
                print('%-14s %-14s build %4d ms  calls %4d  triangles %7d  frame %6.1f ms  save %4.0f KB' % (label, r['area'][:14], r['build'], r['calls'], r['tris'], r['frame'], r['save'] / 1024))
        # `rooms` (commission 7): inside the elder's hall and a house of seed 11's town, on each quality: the whole frame,
        # and the room's own share (its walls, floor, ceiling and things, outlines included)
        if 'rooms' in sys.argv:
            for q in QUALS:
                for n, label in [(0, 'hall'), (2, 'house')]:
                    r = await pg.evaluate("""async ([q, n]) => {
                      const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                      if (q !== 'default') g.setQuality(q); g.newWorld(11);
                      document.querySelectorAll('#modal-close').forEach((b) => b.click());
                      const S = g.S; S.time = 6 * 60; S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
                      Rules.jumpTo(S, Rules.places(S).filter((p) => p.group === 'Houses')[n].id);
                      const t0 = performance.now(); g.buildStatic(); g.refresh(); const build = performance.now() - t0;
                      g.P.pitch = -0.15; await wait(500);
                      const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                      let own = 0, ownTris = 0, things = 0;
                      g.scene.traverse((o) => { if (!(o.userData.room === S.area || o.userData.things === S.area)) return;
                        o.traverse((m) => { if (!m.isMesh) return; own++; const pc = m.geometry.attributes.position.count; ownTris += m.geometry.index ? m.geometry.index.count / 3 : pc / 3; }); });
                      things = Rules.thingsLeft(S, S.area).length;
                      const dts = []; let last = performance.now();
                      await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw += 0.02; if (dts.length < 60) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                      dts.shift();
                      return { build: Math.round(build), calls, tris, own, ownTris: Math.round(ownTris), things, frame: +(dts.reduce((a, b) => a + b, 0) / dts.length).toFixed(1) };
                    }""", [q, n])
                    print('%-8s %-6s frame: calls %4d  triangles %7d  %6.1f ms | the room: %3d things, %2d draw calls, %6d triangles' % (q, label, r['calls'], r['tris'], r['frame'], r['things'], r['own'], r['ownTris']))
        # `crowd` (commission 16): a feast in the square and a full inn of an evening, then each with nobody there: what a crowd costs
        if 'crowd' in sys.argv:
            for q in QUALS:
                for label, folk in [('feast', 'afronauts'), ('inn', 'burghers')]:
                    r = await pg.evaluate("""async ([q, label, folk]) => {
                      const g = window.__g, R = Rules, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                      if (q !== 'default') g.setQuality(q); g.newWorld(11, { folk, cond: 'none', hid: 'none' });
                      document.querySelectorAll('#modal-close').forEach((b) => b.click());
                      const S = g.S; S.weather.storm = false; S.weather.changeAt = 1e9; R.setGodMode(S, true);
                      if (label === 'feast') {
                        R.jumpTo(S, 'town:town'); let d = 1; while (d < 60 && !R.feastDay(S, S.town, d)) d++;
                        S.time = d * 1440 - 360 + 20.5 * 60;
                        for (const [x, y] of [[18, 21], [19, 21], [17, 21], [18, 22]]) if (R.passable(S, x, y)) { S.player.x = x; S.player.y = y; break; }
                      } else {
                        R.jumpTo(S, R.places(S).find((p) => p.group === 'Houses' && /inn/i.test(p.label)).id);
                        let best = [-1, 0]; for (let d = 1; d < 12; d++) { S.time = d * 1440 - 360 + 20 * 60; const c = R.crowdIn(S, S.area); if (c && c.folk.length > best[0]) best = [c.folk.length, S.time]; }
                        S.time = best[1];
                      }
                      const run = async () => {
                        g.buildStatic(); g.refresh(); const yaw = label === 'feast' ? 0 : g.P.yaw; g.P.pitch = -0.05; await wait(600);
                        const info = g.renderer.info.render, calls = info.calls, tris = info.triangles, dts = []; let last = performance.now(), k = 0;
                        await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw = yaw + 0.3 * Math.sin(k++ * 0.15); if (dts.length < 24) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                        dts.shift(); dts.sort((a, b) => a - b); g.P.yaw = yaw; return { calls, tris, frame: dts[dts.length >> 1] };
                      };
                      const n = (R.crowdIn(S, S.area) || { folk: [] }).folk.length, on = await run();
                      S.off = Object.assign({}, S.off, { customs: true }); const off = await run(); delete S.off.customs;
                      return { n, on, off };
                    }""", [q, label, folk])
                    print('%-8s %-5s %2d people: frame %6.1f ms, without %6.1f ms (%+.1f%%)  calls %4d, without %4d  triangles %7d, without %7d' % (q, label, r['n'], r['on']['frame'], r['off']['frame'], 100 * (r['on']['frame'] / r['off']['frame'] - 1), r['on']['calls'], r['off']['calls'], r['on']['tris'], r['off']['tris']))
        # `home` (commission 13): a finished home with a full shelf, and somebody who walks with you, in sight; then the same without
        if 'home' in sys.argv:
            for q in QUALS:
                rows = []
                for seed in [7, 22]:
                    rows.append(await pg.evaluate("""async ([q, seed]) => {
                      const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = {};
                      if (q !== 'default') g.setQuality(q); g.newWorld(seed);
                      document.querySelectorAll('#modal-close').forEach((b) => b.click());
                      const S = g.S, p = S.player; S.time = 6 * 60; S.weather.storm = false; S.weather.changeAt = 1e9;
                      let i = 0; const x0 = p.x, y0 = p.y;
                      for (let k = 0; k < 1296 && !i; k++) { p.x = k % 36; p.y = k / 36 | 0; if (p.y > 5 && p.y < 28 && p.x > 5 && p.x < 30 && !S.sites[k] && Rules.canSettle(S)) i = k; }
                      p.x = i % 36; p.y = (i / 36 | 0) + 1;
                      const shelf = Rules.C.things.kinds.filter((t) => Rules.C.bases.some((b) => b.id === 'th_' + t.id)).slice(0, 8).map((t, n) => ({ item: { id: 9e5 + n, base: 'th_' + t.id, known: true, thing: { k: t.id } }, day: 1, from: 'x' }));
                      S.homes = [{ id: 'h', area: S.area, i, name: 'x', high: 0, site: '', since: 1, by: 'x', owner: 1, parts: Object.fromEntries(['hearth', 'roof', 'bed', 'store', 'well', 'garden', 'bench', 'tower', 'shrine', 'stable'].map((k) => [k, { t: 0, mat: {} }])), laid: {}, shelf, been: {}, trips: 4, left: 0, graves: [{ name: 'x', day: 1, how: '' }], near: ['smith', 'weaver', 'baker'].map((id, n) => ({ id, name: 'x', seed: 50 + n, climate: 'temperate', day: 1 })) }];
                      const who = Rules.peopleOf(S, 'town').find((x) => x.age === 'grown' && !x.keeper);
                      S.company = [{ town: 'town', id: who.id, name: who.name, role: who.role, seed: who.seed, climate: 'temperate', call: 'way', since: 0, until: 1e6, wish: 'shrine', said: {}, told: [], lands: [], last: 0 }];
                      S.homes[0].folk = Rules.peopleOf(S, 'town').filter((x) => x.age === 'grown' && !x.keeper && x.job && x.id !== who.id).slice(0, 2).map((x) => ({ town: 'town', id: x.id, name: x.name, role: x.role, seed: x.seed, climate: 'temperate', call: 'water', day: 1 }));
                      p.items.push({ id: 7e5, base: 'mule', known: true }, { id: 7e5 + 1, base: 'cart', known: true }); S.mule = { it: 7e5, name: 'x', drank: S.time, said: {} };
                      const run = async () => {
                        g.buildStatic(); g.refresh(); g.P.yaw = 0; g.P.pitch = -0.08; await wait(500);
                        const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                        const dts = []; let last = performance.now(), k = 0;
                        await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw = 0.25 * Math.sin(k++ * 0.1); if (dts.length < 26) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                        dts.shift(); dts.sort((a, b) => a - b);
                        return { calls, tris, frame: dts[dts.length >> 1] };
                      };
                      const h = S.homes[0], near = h.near, homes = S.homes, mates = S.company, items = p.items;
                      out.on = await run(); h.near = []; out.alone = await run(); h.near = near;
                      S.homes = []; S.company = []; p.items = items.filter((i) => !['mule', 'cart'].includes(i.base)); out.off = await run();
                      S.homes = homes; S.company = mates; p.items = items; out.on2 = await run();
                      return out;
                    }""", [q, seed]))
                avg = lambda f: sum(f(r) for r in rows) / len(rows)
                on, off = avg(lambda r: (r['on']['frame'] + r['on2']['frame']) / 2), avg(lambda r: r['off']['frame'])
                print('%-8s home and company: frame %6.1f ms, without %6.1f ms (%+.1f%%)  calls %4.0f, without %4.0f  triangles %7.0f, without %7.0f' % (q, on, off, 100 * (on / off - 1), avg(lambda r: r['on']['calls']), avg(lambda r: r['off']['calls']), avg(lambda r: r['on']['tris']), avg(lambda r: r['off']['tris'])))
                print('%-8s   without its neighbours: frame %6.1f ms  calls %4.0f  triangles %7.0f' % (q, *(avg(lambda r: r['alone'][k]) for k in ('frame', 'calls', 'tris'))))
        # `herd` (commission 12): three worlds with a herd of six (or a pack) a tile away in broad day, looked at, turning a little
        if 'herd' in sys.argv:
            for q in QUALS:
                rows = []
                for seed in [2, 10, 22]:
                    rows.append(await pg.evaluate("""async ([q, seed]) => {
                      const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                      if (q !== 'default') g.setQuality(q); g.newWorld(seed);
                      document.querySelectorAll('#modal-close').forEach((b) => b.click());
                      const S = g.S; S.time = 6 * 60; S.weather.storm = false; S.weather.changeAt = 1e9;
                      const herd = ((S.areas.overworld || {}).game || []).find((c) => c.sp.includes('|grazer|')); // six grazers, if the land has them
                      const c = herd || S.creatures.find((c) => S.species[c.sp].form === 'hound' && !c.key);
                      for (let d = 0; d < 36; d++) { const x = S.player.x + (d % 6) - 3, y = S.player.y + Math.floor(d / 6) - 3;
                        if ((x !== S.player.x || y !== S.player.y) && Rules.passable(S, x, y)) { c.x = x; c.y = y; if (Math.abs(x - S.player.x) <= 1 && Math.abs(y - S.player.y) <= 1) break; } }
                      c.n = herd ? 6 : 3; c.on = { m: 'wary', t: S.time }; c.den = [c.x, c.y]; c.ep = [{ tr: [[S.time, c.x, c.y]] }]; // ignored before v0.23
                      const t0 = performance.now(); g.refresh(); const build = performance.now() - t0;
                      const yaw = Math.atan2(-(c.x - S.player.x), -(c.y - S.player.y)); g.P.yaw = yaw; g.P.pitch = -0.08; await wait(400);
                      const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                      const dts = []; let last = performance.now(), k = 0;
                      await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw = yaw + 0.3 * Math.sin(k++ * 0.1); if (dts.length < 64) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                      dts.shift(); dts.sort((a, b) => a - b);
                      return { build, calls, tris, frame: dts[dts.length >> 1] };
                    }""", [q, seed]))
                avg = lambda k: sum(r[k] for r in rows) / len(rows)
                print('%-8s a herd: refresh %5.1f ms  calls %4.0f  triangles %7.0f  frame %6.1f ms (the middle one)' % (q, avg('build'), avg('calls'), avg('tris'), avg('frame')))
        # `streets` (commission 11): the middle of three towns with their people about, in the morning, turning slowly
        if 'streets' in sys.argv:
            for q in QUALS:
                rows = []
                for seed in [11, 40, 72]:
                    rows.append(await pg.evaluate("""async ([q, seed]) => {
                      const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                      if (q !== 'default') g.setQuality(q); g.newWorld(seed);
                      document.querySelectorAll('#modal-close').forEach((b) => b.click());
                      const S = g.S; S.time = 4.5 * 60; S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
                      Rules.jumpTo(S, 'town:town'); S.player.x = 18; S.player.y = 21; g.refresh();
                      g.P.pitch = -0.05; await wait(1200);
                      const info = g.renderer.info.render, calls = info.calls, tris = info.triangles;
                      const dts = []; let last = performance.now();
                      await new Promise((res) => { const f = (now) => { dts.push(now - last); last = now; g.P.yaw += 0.07; if (dts.length < 91) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
                      dts.shift();
                      return { calls, tris, frame: dts.reduce((a, b) => a + b, 0) / dts.length };
                    }""", [q, seed]))
                m = lambda k: sum(r[k] for r in rows) / len(rows)
                print('%-8s street frame: calls %4d  triangles %7d  %6.1f ms' % (q, m('calls'), m('tris'), m('frame')))
        if '--json' in sys.argv: print(json.dumps(out))
        if errs: print('page errors:', errs[:3]); sys.exit(1)
        await b.close()
asyncio.run(main())
