# What the page keeps in memory from one world to the next (commission 16): a walk through a few places in several
# worlds, the browser made to tidy up after each, and what is left weighed: the page's own heap, and the models it holds.
# Usage: python3 tools/memory.py [quality] [worlds]     PAGE=/path/to/another/index.html for an older version
# `who`: also says which stores hold the models (only pages that have window.__g.stores)
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))
args = [a for a in sys.argv[1:] if a != 'who']
QUAL = next((a for a in args if not a.isdigit()), 'high')
WORLDS = int(next((a for a in args if a.isdigit()), 4))
SEEDS = [11, 222, 3333, 40, 72, 5150][:WORLDS]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 206, 'height': 420}, device_scale_factor=0.5)  # small: only what is kept matters
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + PAGE); await pg.wait_for_timeout(1200)
        cdp = await pg.context.new_cdp_session(pg)
        async def weigh(label):
            for _ in range(2): await cdp.send('HeapProfiler.collectGarbage')
            h = await cdp.send('Runtime.getHeapUsage')
            # every geometry still alive anywhere, whoever holds it
            proto = await cdp.send('Runtime.evaluate', {'expression': "(()=>{let g;window.__g.scene.traverse(o=>{if(!g&&o.geometry)g=o.geometry});while(Object.getPrototypeOf(g)!==Object.prototype&&!Object.hasOwn(g,'setAttribute'))g=Object.getPrototypeOf(g);return g})()", 'objectGroup': 'w'})
            q = await cdp.send('Runtime.queryObjects', {'prototypeObjectId': proto['result']['objectId'], 'objectGroup': 'w'})
            r = await cdp.send('Runtime.callFunctionOn', {'objectId': q['objects']['objectId'], 'returnByValue': True, 'functionDeclaration': """function(){
              const seen=new Set();let n=0;for(const g of this){if(!g.attributes)continue;for(const k in g.attributes){const a=g.attributes[k].array;if(a&&!seen.has(a.buffer)){seen.add(a.buffer);n+=a.buffer.byteLength}}
              if(g.index&&!seen.has(g.index.array.buffer)){seen.add(g.index.array.buffer);n+=g.index.array.byteLength}}
              return {n:this.length,mb:n/1e6,gpu:window.__g.renderer.info.memory.geometries,tex:window.__g.renderer.info.memory.textures,prog:window.__g.renderer.info.programs.length,stores:window.__g.stores?window.__g.stores():null}}"""})
            await cdp.send('Runtime.releaseObjectGroup', {'objectGroup': 'w'})
            v = r['result']['value']
            print('%-22s heap %5.0f MB  buffers %5.0f MB | geometries %6d, %5.0f MB, sent %5d, textures %4d, programs %3d' % (label, h['usedSize'] / 1e6, h.get('backingStorageSize', 0) / 1e6, v['n'], v['mb'], v['gpu'], v['tex'], v['prog']), flush=True)
            if 'who' in sys.argv and v['stores']:
                print('    ' + ', '.join('%s %d (%.0f MB)' % (k, n, mb) for k, n, mb in v['stores'][:14]), flush=True)
            return h['usedSize'] / 1e6 + h.get('backingStorageSize', 0) / 1e6
        await pg.evaluate("(q)=>{const g=window.__g;g.autoQuality(false);g.setQuality(q)}", QUAL)
        kept = []
        for seed in SEEDS:
            for place in ['land', 'town']:
                await pg.evaluate("""async ([seed, place]) => {
                  const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                  if (place === 'land') g.newWorld(seed);
                  document.querySelectorAll('#modal-close').forEach((b) => b.click());
                  const S = g.S; S.time = 6 * 60; S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
                  if (place === 'town') { Rules.jumpTo(S, 'town:town'); S.player.x = 18; S.player.y = 21; g.buildStatic(); g.refresh(); }
                  await wait(400);
                  for (let i = 0; i < 4; i++) { g.P.yaw += 1.57; g.drawOnce(); await wait(30); }
                }""", [seed, place])
                kept.append(await weigh('world %d, %s' % (seed, place)))
        print('kept: %.0f MB on average, %.0f at most; last world %.0f MB more than the first' % (sum(kept) / len(kept), max(kept), (sum(kept[-2:]) - sum(kept[:2])) / 2))
        if errs: print('page errors:', errs[:3]); sys.exit(1)
        await b.close()
asyncio.run(main())
