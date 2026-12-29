# The benchmark in the game (commission 14), hurried, in a real browser: every scene is found, the report comes, and the
# player's run, place and save are untouched. Usage: python3 tests/benchmark.py
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 390, 'height': 780})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto('file://' + os.path.join(ROOT, 'dist/index.html')); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{const g=window.__g;g.autoQuality(false);g.setQuality('fallback');g.newWorld(77,{});g.SET.benchSecs=0.15;document.querySelector('#modal-close').click();window.__was=[Rules.serialize(g.S),g.P.x,g.P.z,g.P.yaw,localStorage['farbeacon.run']]}")
        await pg.click('#btn-menu'); await pg.locator('#modal-body button', has_text='Run the benchmark').click()
        await pg.locator('#bench-report').wait_for(timeout=240000)
        rep = await pg.evaluate("()=>document.getElementById('bench-report').value")
        assert 'WebGPU:' in rep and 'A dungeon' in rep and 'First scene again' in rep and 'Not found' not in rep and 'NaN' not in rep, 'the benchmark report: ' + rep
        same = await pg.evaluate("()=>{const g=window.__g,w=window.__was;return [Rules.serialize(g.S)===w[0],g.P.x===w[1]&&g.P.z===w[2]&&g.P.yaw===w[3],!!w[4]&&localStorage['farbeacon.run']===w[4],!g.V.bench]}")
        assert same == [True] * 4, 'the benchmark changed the run (state, place, save, over): %r' % same
        await b.close()
        if errs: print('PAGE ERRORS:', errs); sys.exit(1)
        print('benchmark ok')
asyncio.run(main())
