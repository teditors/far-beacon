# Goes into every great building and every special one of all 36 peoples and mixtures of two, and reports whatever breaks (commission 17). About eight minutes.
# Usage: python3 tools/mixes.py        Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session.
import asyncio, os, sys
from playwright.async_api import async_playwright
W="burghers daykeepers afronauts domes curves finders".split()
JS="""async ([a,b,q]) => { const g=window.__g, wait=(ms)=>new Promise(r=>setTimeout(r,ms)), bad=[]; g.setQuality(q); g.autoQuality(false);
 const kinds=[null].concat(Object.keys(Rules.C.works).filter(k=>(Rules.C.works[k].of||'')===a));
 for (const k of kinds) { try { const set={folk:a+'*'+b, wander:1}; if(k) set.work=k; g.newWorld(5,set); const S=g.S; Rules.setTheme(S,null); Rules.setGodMode(S,true); Rules.jumpTo(S,'town:town'); g.refresh(); g.buildStatic(); g.refresh();
   for (const E of Rules.buildingsOf(S,'town').filter(x=>x.great && (k?x.great===k:x.kind==='elder'))) { S.player.x=E.door.ox; S.player.y=E.door.oy; g.refresh(); Rules.move(S,E.door.x-E.door.ox,E.door.y-E.door.oy); g.refresh(); g.settle&&g.settle(); await wait(120); }
 } catch(e) { bad.push(a+'*'+b+' '+k+': '+e.message+' '+(e.stack||'').split('\\n').slice(1,3).join(' ').slice(0,200)); } }
 return [kinds.length,bad]; }"""
async def main():
    async with async_playwright() as p:
        jobs=asyncio.Semaphore(3); n=[0]
        async def one(a,b):
            async with jobs:
                br=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],**({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
                pg=await br.new_page(viewport={'width':200,'height':150}); errs=[]
                pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and 'ERR_' not in m.text else None)
                await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort()); await pg.goto('file://'+os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist/index.html')); await pg.wait_for_timeout(500)
                k,bad=await pg.evaluate(JS,[a,b,'medium']); n[0]+=k; print(a,b,k,'ok' if not bad and not errs else (bad,errs[:2]),flush=True); await br.close()
        await asyncio.gather(*[one(a,b) for a in W for b in W]); print('done',n[0])
asyncio.run(main())
