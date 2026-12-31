# Browser smoke test: loads the built page, plays through the main screens, and fails on any page error.
# Usage: python3 tests/smoke.py [--shots]   (screenshots go to build/shots/)
import re, asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = '--shots' in sys.argv
async def main():
    os.makedirs(os.path.join(ROOT, 'build/shots'), exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': 390, 'height': 780})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        steps = []
        async def shot(name):
            if SHOTS: await pg.screenshot(path=os.path.join(ROOT, 'build/shots', name + '.png'))
        await pg.goto('file://' + os.path.join(ROOT, 'dist/index.html')); await pg.wait_for_timeout(1500)
        # one world in twelve has a town of tents, with no door to walk in at: begin again until there are houses
        for _ in range(8):
            if await pg.evaluate("()=>Rules.interiorsOn(window.__g.S,'town')"): break
            await pg.evaluate("()=>localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(1500)
        assert await pg.evaluate("()=>Rules.interiorsOn(window.__g.S,'town')"), 'every new world has a town of tents'
        await pg.evaluate("()=>window.__g.autoQuality(false)")  # software drawing is slow: no stepping down
        # a world rolled feline (1 in 50) has cat words on every button: this walk is of the plain game (C9 has its own below)
        await pg.evaluate("()=>{const g=window.__g;Rules.setTheme(g.S,null);g.refresh();const c=document.getElementById('catsplash');if(c)c.remove()}")
        await pg.wait_for_timeout(200)
        await shot('1-create')
        await pg.locator('#modal-body button', has_text='Roll again').click()
        await pg.locator('#modal-body button', has_text='Begin').click(); await pg.wait_for_timeout(300); steps.append('create')
        # sound starts with the first tap (Begin), never before
        snd = await pg.evaluate("()=>window.__g.sound()")
        assert snd['running'] and snd['mood'], 'sound did not start after the first tap: %r' % snd
        steps.append('sound (' + snd['mood'] + ')')
        await pg.evaluate("()=>{window.__g.VIEW.speed=16}")
        await pg.keyboard.down('w'); await pg.wait_for_timeout(2500); await pg.keyboard.up('w'); steps.append('walk')
        await shot('2-walk')
        for b_ in ['#btn-pack', '#btn-map', '#btn-menu']:
            await pg.click(b_); await pg.wait_for_timeout(150); await pg.click('#modal-close'); steps.append(b_[5:])
        # the performance meter, turned on from Menu, and the low quality setting
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.locator('#modal-body button', has_text='Low').click(); await pg.wait_for_timeout(300)
        await pg.check('#perf-meter'); await pg.click('#modal-close'); await pg.wait_for_timeout(1200)
        meter = await pg.evaluate("()=>{const e=document.getElementById('perf');return e&&!e.hidden?e.textContent:''}")
        assert 'fps' in meter and 'draws' in meter and 'low' in meter, 'performance meter not shown: %r' % meter
        steps.append('meter: ' + meter.split('\n')[1])
        # too slow: the game steps down from Low to the hidden Fallback by itself, and says so
        got = await pg.evaluate("()=>{window.__g.stepDown();const n=document.getElementById('quality-note');return [window.__g.Q.label,n?n.textContent:'']}")
        assert got[0] == 'Fallback' and 'slowly' in got[1], 'no step down to Fallback: %r' % got
        # the note stays until it is answered, and one can go back and stay there (C14)
        await pg.wait_for_timeout(300); await pg.locator('#quality-note button', has_text='Keep Low').click(); await pg.wait_for_timeout(300)
        got = await pg.evaluate("()=>{const g=window.__g;g.stepDown();return [g.Q.label,!!document.getElementById('quality-note')]}")
        assert got == ['Low', False], 'Low was not kept: %r' % got
        steps.append('step down')
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.locator('#modal-body button', has_text='Medium').click(); await pg.wait_for_timeout(300)
        await pg.uncheck('#perf-meter'); await pg.click('#modal-close')
        # the town, walked into
        async def goto(kind, area_check=None):
            await pg.evaluate("k=>{const g=window.__g,S=g.S,f=Rules.findHere(S,k);S.player.x=f.x;S.player.y=f.y;g.refresh();}", kind)
            await pg.wait_for_timeout(150)
        async def press(text):
            try: await pg.locator('#actions button', has_text=text).first.click()
            except Exception:  # (the first world is a new one every time: say which it was, and what stood in the way)
                raise AssertionError('no button "%s": ' % text + await pg.evaluate("()=>{const S=window.__g.S;return JSON.stringify({seed:S.seed,area:S.area,at:[S.player.x,S.player.y],over:S.over,combat:!!S.combat,moment:S.moment&&S.moment.id,buttons:[...document.querySelectorAll('#actions button')].map(b=>b.textContent),window:document.getElementById('modal').hidden?null:document.getElementById('modal-title').textContent,log:S.log.slice(-4).map(l=>l.msg)})}")) from None
            await pg.wait_for_timeout(200)
        # this walk is about the town: the road is kept quiet for it (its troubles have a step of their own below, C12), and the
        # traveller left where they were: a refresh alone puts them down at the tile's usual spot
        await pg.evaluate("""()=>{window.__quiet=setInterval(()=>{const g=window.__g,S=g.S;if(!S)return;S.plan=null;S.way={doubt:0};
          if(S.moment){const {x,z,yaw}=g.P;S.moment=null;g.refresh();Object.assign(g.P,{x,z,yaw});}},40)}""")
        # stand below the gate, look at the town from outside, then walk north through the gateway
        await pg.evaluate("()=>{const g=window.__g,S=g.S,d=Rules.townDoor(S);Rules.travelTo(S,Rules.townArea(S),d.x,d.y);S.creatures.forEach(c=>{c.cool=999;if(Math.abs(c.x-d.x)+Math.abs(c.y-d.y)<8){c.x=1;c.y=1}});S.player.x=d.x;S.player.y=d.y;S.player.coin=60;S.player.stamina=100;g.refresh();const t=g.V.townAt;g.P.x=t.x+1.9;g.P.z=t.z+92;g.P.yaw=0;g.P.pitch=0.1;}")
        await pg.wait_for_timeout(400); await shot('3-town-outside')
        # the wall is solid: walking at it away from the gate gets nowhere
        if await pg.evaluate("()=>!!window.__g.S.town.walled"):
            # a walled town's wall is solid away from its gates
            await pg.evaluate("()=>{const g=window.__g;g.P.x=g.V.townAt.x+30;}")
            await pg.keyboard.down('w'); await pg.wait_for_timeout(2500); await pg.keyboard.up('w')
            assert await pg.evaluate("()=>{const g=window.__g;return g.S.area!=='town'&&g.P.z>g.V.townAt.z+70}"), 'walked through the town wall'
        await pg.evaluate("()=>{const g=window.__g,t=g.V.townAt;g.P.x=t.x+1.9;g.P.z=t.z+80;g.P.yaw=0;}")
        await pg.keyboard.down('w')
        for _ in range(80):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("()=>window.__g.S.area") == 'town': break
        await pg.wait_for_timeout(1500); await pg.keyboard.up('w'); steps.append('walk into town')
        assert await pg.evaluate("()=>window.__g.S.area") == 'town', 'did not walk in through the gate: ' + await pg.evaluate("()=>{const g=window.__g,S=g.S;return JSON.stringify({seed:S.seed,moment:S.moment,combat:!!S.combat,over:S.over,at:[g.P.x,g.P.z],town:[g.V.townAt.x,g.V.townAt.z],log:S.log.slice(-4).map(l=>l.msg)})}")
        for _ in range(20):  # the eye eases down to the town's ground over a few frames
            if await pg.evaluate("()=>window.__g.P.y<4"): break
            await pg.wait_for_timeout(200)
        st = await pg.evaluate("()=>{const g=window.__g;return {x:g.S.player.x,y:g.S.player.y,px:g.P.x,pz:g.P.z,py:g.P.y}}")
        assert st['x'] == 18 and 28 <= st['y'] <= 35 and abs(st['px'] - 1.9) < 2 and 40 < st['pz'] < 70 and st['py'] < 4, 'not standing in the gateway after walking in: %r' % st
        await shot('3-town')
        await pg.keyboard.down('w'); await pg.wait_for_timeout(1200); await pg.keyboard.up('w'); steps.append('walk in town')
        # the people of the town walk where their day takes them (C11): in the middle of the morning somebody is about, and
        # none jumps between frames while the player walks (one may go in at a door); a slow frame gives them time to walk further, at 3 m/s
        # (the hour of the day when most are out: a village can have a quiet one)
        await pg.evaluate("""()=>{const g=window.__g,S=g.S,d0=Math.floor(S.time/1440)*1440+1440;let best=[-1,0];S.weather.storm=false;
          for(let m=3*60;m<13*60;m+=15){S.time=d0+m;const n=Rules.peopleIn(S,S.area).filter(e=>e.w.awake&&!e.w.walking&&e.p.age!=='child').length;if(n>best[0])best=[n,S.time]}
          S.time=best[1];S.weather.changeAt=S.time+600;g.refresh()}"""); await pg.wait_for_timeout(300)
        jump = await pg.evaluate("""async()=>{const g=window.__g,S=g.S,wait=(ms)=>new Promise(r=>setTimeout(r,ms));let prev=null,worst=0,was=0,counts=new Set();
          const look=()=>{const now={};g.scene.traverse(o=>{if(o.userData&&o.userData.actor&&o.userData.actor.kind==='person'&&o.userData.key){const w=new THREE.Vector3();o.parent.getWorldPosition(w);now[o.userData.key]=w}});return now};
          for(let step=0;step<12;step++){Rules.move(S,step%6<3?1:-1,0);g.refresh();for(let f=0;f<3;f++){await wait(100);const now=look(),t=performance.now(),slow=Math.max(0,(t-was)/1000-0.2)*3;was=t;counts.add(Object.keys(now).length);
            if(prev)for(const k in now)if(prev[k]){const d=now[k].distanceTo(prev[k])-slow;if(d>worst){worst=d;window.__jw=[k,step,f,+slow.toFixed(2),S.area,prev[k].toArray().map(v=>+v.toFixed(1)),now[k].toArray().map(v=>+v.toFixed(1))]}}prev=now}}
          return [worst,[...counts],window.__jw]}""")
        assert jump[0] < 1.5 and min(jump[1]) > 0, 'townsfolk jumped or vanished: %r' % jump
        steps.append('townsfolk walk (%d, at most %.2f m a frame)' % (jump[1][0], jump[0]))
        await pg.evaluate("()=>{const S=window.__g.S;S.time=Math.floor(S.time/1440)*1440+1440+4.5*60}")  # every door is open at half past ten
        await goto('elder'); await press('Ask the elder'); await shot('4-elder'); await pg.click('#modal-close'); steps.append('elder')
        await goto('shop'); await press('Buy and sell'); await pg.locator('#modal-body button', has_text='Buy').first.click(); await pg.click('#modal-close'); steps.append('shop')
        await goto('inn'); await press('Ask for a bed'); await pg.locator('#modal-body button', has_text='A bed').click(); await pg.wait_for_timeout(150); await pg.click('#modal-close'); steps.append('inn')
        # somebody to talk to (C11): walk up to whoever is out of doors, say hello, ask for news
        who = await pg.evaluate("""()=>{const g=window.__g,S=g.S,d0=Math.floor(S.time/1440)*1440+1440;let best=[-1,0];S.weather.storm=false;
          for(let m=3*60;m<13*60;m+=15){S.time=d0+m;const n=Rules.peopleIn(S,S.area).filter(e=>e.w.awake&&!e.w.walking&&e.p.age!=='child').length;if(n>best[0])best=[n,S.time]}
          S.time=best[1];S.weather.changeAt=S.time+600;const e=Rules.peopleIn(S,S.area).find(e=>e.w.awake&&!e.w.walking&&e.p.age!=='child');if(!e)return null;S.player.x=e.w.x;S.player.y=e.w.y;g.refresh();return e.p.name}""")
        assert who, 'nobody is ever out of doors'
        await press('Talk to ' + who); await pg.locator('#modal-body button', has_text='Ask').first.click(); await pg.wait_for_timeout(150)
        await shot('4-talk'); await pg.click('#modal-close'); steps.append('talk to ' + who)
        # into a house on foot (C7.4): in the street before a building's door, facing it, walk in; take something; walk out
        hid = await pg.evaluate("""()=>{const g=window.__g,S=g.S,bs=Rules.buildingsOf(S,S.area),b=bs.find(x=>x.kind==='house')||bs[0];if(!b)return null;
          S.player.items=S.player.items.filter(i=>i.eq);S.player.water=Math.min(4,Rules.waterCap(S));S.player.x=b.door.ox;S.player.y=b.door.oy;g.refresh();const ts=5*28/36,h=18*ts,dx=b.door.ox-b.door.x,dy=b.door.oy-b.door.y;
          g.P.x=(b.door.x+0.5)*ts-h+dx*ts*0.9;g.P.z=(b.door.y+0.5)*ts-h+dy*ts*0.9;g.P.yaw=Math.atan2(dx,dy);g.P.pitch=0;window.__door=b;return b.id}""")
        assert hid, 'the town has no building to walk into'
        await pg.keyboard.down('w')
        for _ in range(60):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("()=>window.__g.S.area") == hid: break
        await pg.wait_for_timeout(600); await pg.keyboard.up('w')
        assert await pg.evaluate("()=>window.__g.S.area") == hid, 'did not walk in through the door: %r' % await pg.evaluate("()=>[window.__g.S.area,window.__g.S.player,window.__g.P.x,window.__g.P.z]")
        await shot('3-house'); steps.append('walk into a house')
        # stand by something that can be carried, and take it with its button
        took = await pg.evaluate("""()=>{const g=window.__g,S=g.S,L=Rules.houseOf(S,S.area);
          for(const t of Rules.thingsLeft(S,S.area)){if(Rules.thingKind(t.k).fixed)continue;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=t.x+i,y=t.y+j;
            if(Rules.passable(S,x,y)){S.player.x=x;S.player.y=y;g.refresh();return [S.player.items.length,t.id]}}}return null}""")
        assert took, 'nothing in the house to take'
        await press(re.compile('(Take|Steal) the')); await pg.wait_for_timeout(300)
        if await pg.evaluate("()=>!document.getElementById('modal').hidden"): await pg.click('#modal-close')
        n = await pg.evaluate("()=>window.__g.S.player.items.length")
        if n == took[0]:  # seen and made to put it back (the theft piece): it can be taken where no one lives
            assert await pg.evaluate("id=>Rules.thingsLeft(window.__g.S,window.__g.S.area).some(t=>t.id===id)", took[1]), 'a thing put back is gone'
            steps.append('caught taking')
        else:
            assert n == took[0] + 1, 'could not pick a thing up in a house'
            steps.append('took ' + await pg.evaluate("()=>{const S=window.__g.S;return Rules.itemName(S.player.items[S.player.items.length-1])}"))
        # and out of the door again
        await pg.evaluate("""()=>{const g=window.__g,S=g.S,L=Rules.houseOf(S,S.area),e=L.exit,ex=e%36,ey=Math.floor(e/36),dx=ex-L.entry.x,dy=ey-L.entry.y;
          S.player.x=L.entry.x-dx;S.player.y=L.entry.y-dy;g.refresh();g.P.yaw=Math.atan2(-dx,-dy);g.P.pitch=0}""")
        await pg.keyboard.down('w')
        for _ in range(60):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("()=>window.__g.S.area") == 'town': break
        await pg.wait_for_timeout(400); await pg.keyboard.up('w')
        assert await pg.evaluate("()=>window.__g.S.area") == 'town', 'did not walk out of the house'
        steps.append('walk out of the house')
        # and out again on foot: from just inside the gate, south through the gateway
        await pg.evaluate("()=>{const g=window.__g,S=g.S;S.player.x=18;S.player.y=34;g.refresh();g.P.x=1.9;g.P.z=62;g.P.yaw=Math.PI;g.P.pitch=0;}")
        await pg.keyboard.down('w')
        for _ in range(80):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("()=>window.__g.S.area") != 'town': break
        await pg.wait_for_timeout(800); await pg.keyboard.up('w'); steps.append('walk out of town')
        assert await pg.evaluate("()=>Rules.inOverworld(window.__g.S)"), 'did not walk out through the gate'
        st = await pg.evaluate("()=>{const g=window.__g,S=g.S,d=Rules.townDoor(S),t=g.V.townAt;return {ok:S.player.x===d.x&&S.player.y>=d.y, dz:g.P.z-t.z, dx:g.P.x-t.x}}")
        assert st['ok'] and 70 < st['dz'] < 110 and abs(st['dx'] - 1.9) < 2, 'not standing below the gate after walking out: %r' % st
        await shot('3-town-left')
        # the locked place: key and light by hand, then in, down a level, and the map
        await pg.evaluate("()=>{const g=window.__g,S=g.S,v=Rules.findSite(S,'vault');if(!Rules.hasItem(S,'key'))S.player.items.push({id:9001,base:'key',known:true,label:'Key'});S.player.items.forEach(i=>{if(i.eq==='tool')delete i.eq});S.player.items.push({id:9002,base:'lantern',known:true,eq:'tool'});S.player.fuel=5;Rules.travelTo(S,v.area,v.x,v.y);g.refresh();}")
        await press('Unlock'); await press('Go into'); steps.append('enter vault')
        assert (await pg.evaluate("()=>window.__g.S.area")).startswith('vault'), 'did not enter the vault'
        await pg.wait_for_timeout(300); await shot('5-vault')
        await pg.keyboard.down('w'); await pg.wait_for_timeout(1500); await pg.keyboard.up('w')
        await pg.evaluate("()=>{const S=window.__g.S;S.combat=null;S.creatures.length=0;}")  # (something may have come up on that walk)
        await goto('stairsDown'); await press('Go down'); steps.append('down a level')
        assert await pg.evaluate("()=>window.__g.S.area") == 'vault2', 'did not go down'
        await pg.click('#btn-map'); await pg.wait_for_timeout(150); await shot('6-vault-map'); await pg.click('#modal-close')
        await goto('stairsUp'); await press('Go up')
        await goto('exit'); await press('Climb out'); steps.append('climb out')
        assert await pg.evaluate("()=>Rules.inOverworld(window.__g.S)"), 'did not climb out'
        # a creature that keeps a lair, put on the next tile east and walked into; then the old fight, as an old save has it
        await pg.evaluate("()=>{const g=window.__g,S=g.S;const old=S.creatures.find(c=>S.species[c.sp].rare!=='docile'&&!c.bound&&!Rules.livesWild(S,c));const c=old||S.creatures.find(c=>S.species[c.sp].rare!=='docile'&&!c.bound);if(!c)return;if(!old)c.lair=true;S.player.x=Math.min(34,Math.max(1,S.player.x));c.x=S.player.x+1;c.y=S.player.y;c.cool=0;S.player.hp=S.player.hpMax=200;g.P.x=(S.player.x+0.5)*28-504;g.P.z=(S.player.y+0.5)*28-504;g.P.yaw=-Math.PI/2;}")
        await pg.keyboard.down('w')
        for _ in range(60):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("()=>!!window.__g.S.combat"): break
        await pg.keyboard.up('w'); await pg.wait_for_timeout(200)
        print('  after walk:', await pg.evaluate("()=>{const S=window.__g.S,P=window.__g.P;return JSON.stringify({combat:!!S.combat,p:[S.player.x,S.player.y],P:[P.x|0,P.z|0],w:Rules.weight(S),cap:Rules.carryCap(S),st:S.player.stamina|0,modal:!document.getElementById('modal').hidden,log:S.log.slice(-2).map(l=>l.msg)})}"))
        assert await pg.evaluate("()=>!!window.__g.S.combat"), 'walked into a creature and nothing began'
        await pg.evaluate("()=>{const g=window.__g,S=g.S;S.combat={cid:S.combat.cid,lines:[],round:0};g.refresh()}")
        fought = 0
        for i in range(40):
            if not await pg.evaluate("()=>!!window.__g.S.combat"): break
            await pg.locator('#actions button', has_text='Attack').click(); fought += 1; await pg.wait_for_timeout(40)
        steps.append('fight(%d turns)' % fought)
        await shot('4-after-fight')
        # meetings (C12), if this land has the creature for it: the panel and four large buttons, all on the screen and none
        # over another. The great one is made here: some creature is given a lair to keep.
        await pg.evaluate("()=>{const S=window.__g.S,c=S.creatures.filter(c=>!c.bound&&!c.plot&&S.species[c.sp].rare!=='docile')[1];if(c)c.lair=1}")
        for sort in ['wild', 'great']:
            met = await pg.evaluate("""(sort)=>{const g=window.__g,S=g.S;if(S.over||S.combat)return 'not free';const c=S.creatures.find(c=>sort==='wild'?Rules.livesWild(S,c):Rules.sortOf(S,c)==='great');if(!c)return 'none here';
              S.player.x=c.x;S.player.y=c.y;S.player.hp=S.player.hpMax=200;S.player.water=Rules.waterCap(S);S.player.warmth=100;Rules.startMeeting(S,c);g.refresh();return ''}""", sort)
            if met: steps.append(sort + ' meeting (' + met + ')')
            else:
                await pg.wait_for_timeout(300)
                box = await pg.evaluate("""()=>{const r=(e)=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]},f=r(document.getElementById('fight')),b=[...document.querySelectorAll('#actions .act:not(.wide)')].map(r);
                  return {f,b,tell:document.getElementById('foe-tell').textContent,h:innerHeight,w:innerWidth}}""")
                assert box['tell'] and 2 <= len(box['b']) <= 4, 'the meeting panel is not right: %r' % box
                assert all(x[3] - x[1] >= 56 and x[0] >= 0 and x[2] <= box['w'] and x[3] <= box['h'] and x[1] >= box['f'][3] for x in box['b']), 'the buttons of a meeting do not fit: %r' % box
                await shot('4-meeting-' + sort)
                await pg.click('#actions .act.wide'); await pg.wait_for_timeout(60); await pg.click('#actions .act.wide')
                for i in range(40):
                    if not await pg.evaluate("()=>!!window.__g.S.combat"): break
                    await pg.locator('#actions .act').first.click(); await pg.wait_for_timeout(40)
                assert not await pg.evaluate("()=>!!window.__g.S.combat||document.body.classList.contains('meeting')&&!window.__g.S.over"), 'a meeting did not end'
                steps.append(sort + ' meeting (%d turns)' % i)
        # walk east off the edge of the home region into the next one, then look at the world map
        # (a meeting above may have ended the run, of a wound or of thirst: the dead do not walk, so the traveller is given back)
        await pg.evaluate("()=>{const g=window.__g,S=g.S;S.over=null;Rules.travelTo(S,'overworld',18,18);g.refresh();S.combat=null;S.creatures.length=0;S.player.stamina=100;S.player.items=S.player.items.filter(i=>i.eq);S.player.water=Math.min(4,Rules.waterCap(S));document.getElementById('modal').hidden=true;}")
        crossed = False
        for y in range(4, 32, 3):
            ok = await pg.evaluate("y=>{const g=window.__g,S=g.S;if(S.area!=='overworld')return true;S.moment=null;S.player.water=Math.min(4,Rules.waterCap(S));if(!Rules.passable(S,35,y))return false;S.player.x=35;S.player.y=y;g.refresh();g.P.x=35.5*28-504+9;g.P.z=(y+0.5)*28-504;g.P.yaw=-Math.PI/2;return true}", y)
            if not ok: continue
            await pg.keyboard.down('w')
            for _ in range(60):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("()=>window.__g.S.area") != 'overworld': crossed = True; break
            await pg.keyboard.up('w'); await pg.wait_for_timeout(200)
            if crossed: break
        assert crossed, 'could not walk into the next region: %r' % await pg.evaluate("()=>{const g=window.__g,S=g.S;return {area:S.area,p:[S.player.x,S.player.y],P:[g.P.x|0,g.P.z|0],over:S.over,modal:!document.getElementById('modal').hidden,st:S.player.stamina,w:Rules.weight(S),cap:Rules.carryCap(S),log:S.log.slice(-3).map(l=>l.msg),fps:g.PF&&g.PF.fps}}")
        st = await pg.evaluate("()=>{const g=window.__g,S=g.S;return {x:S.player.x,px:g.P.x,area:S.area,biome:S.biome}}")
        assert st['x'] < 8 and st['px'] < -280, 'did not arrive on the west edge of the next region: %r' % st
        # the new land is built over the next frames, a few milliseconds each, while the old one stands in; then swapped
        for waited in range(900):  # software drawing: a few frames a second, and less with other checks running, so this can take a while
            if await pg.evaluate("()=>{const v=window.__g.V;return v.shift&&v.shift.x===0&&v.shift.z===0}"): break
            await pg.wait_for_timeout(100)
        # (not the same as being built in one go, below: until it is done, PF.parts are those of the build before)
        assert waited < 899, 'the new land was still being built after %d looks' % waited
        sp = await pg.evaluate("()=>window.__g.PF.parts")
        # the land comes in slices of a few milliseconds; a town or a ruin seen for the first time is still built in one
        # step (cached after), which on this software renderer at Medium (the old High) can take 150 ms
        assert 'spread' in sp and sp['frames'] > 3 and sp['longest'] < 250, 'the new land was not built over several frames: %r' % sp
        await shot('7-next-region'); steps.append('cross a border (' + st['area'] + ', ' + st['biome'] + ', built over %d frames, at most %d ms each)' % (sp['frames'], sp['longest']))
        # another town: walk in from the south, talk to its elder
        tid = await pg.evaluate("()=>{const g=window.__g,S=g.S,t=S.towns[0],d=Rules.townDoor(S,t);Rules.travelTo(S,t.area,d.x,d.y);S.creatures.length=0;S.combat=null;S.player.stamina=100;g.refresh();const a=g.V.townAt;g.P.x=a.x+1.9;g.P.z=a.z+80;g.P.yaw=0;g.P.pitch=0;return g.V.townId===t.id?t.id:'wrong town in view: '+g.V.townId}")
        assert tid.startswith('t_'), tid
        await pg.keyboard.down('w')
        for _ in range(80):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("()=>window.__g.S.area") == tid: break
        await pg.wait_for_timeout(600); await pg.keyboard.up('w')
        assert await pg.evaluate("()=>window.__g.S.area") == tid, 'did not walk into the other town'
        await shot('7b-other-town')
        await pg.evaluate("()=>{const S=window.__g.S;S.time=Math.floor(S.time/1440)*1440+1440+4.5*60}")  # by day: the elder is up
        await goto('elder'); await press('Ask the elder')
        title = await pg.evaluate("()=>document.getElementById('modal-title').textContent")
        tname = await pg.evaluate("()=>window.__g.S.towns[0].name")
        assert tname in title, 'the other town\'s elder is not of that town: %r' % title
        await pg.click('#modal-close'); steps.append('another town (' + tname + ')')
        # step out over the south edge from any open tile on it (towns are laid out differently every world)
        left = await pg.evaluate("()=>{const g=window.__g,S=g.S;for(let x=0;x<Rules.W;x++){if(!Rules.passable(S,x,Rules.H-1))continue;S.player.x=x;S.player.y=Rules.H-1;S.combat=null;S.player.stamina=100;if(Rules.move(S,0,1)){g.refresh();return x}}return -1}")
        assert left >= 0, 'no open tile on the south edge of the other town: %r' % await pg.evaluate("()=>{const S=window.__g.S;return [S.area,S.over,S.player.water,Rules.weight(S),Rules.carryCap(S),S.log.slice(-3).map(l=>l.msg)]}")
        assert await pg.evaluate("()=>Rules.inOverworld(window.__g.S)"), 'could not leave the other town'
        # a wayfarer at a fire: the first choice answers in the window (C8.1: "Yes" used to do nothing)
        wf = await pg.evaluate("""()=>{const g=window.__g,S=g.S;for(let cy=0;cy<S.world.rows;cy++)for(let cx=0;cx<S.world.cols;cx++)Rules.ensureRegion(S,cx,cy);
          for(const id in S.areas){const m=Rules.mapOf(S,id);if(!m||!m.sites||S.areas[id].kind!=='region')continue;for(const k in m.sites){const st=m.sites[k];if(st.kind!=='wayfarer'||st.gone)continue;
          Rules.travelTo(S,id,(+k)%36,Math.floor(+k/36));S.creatures.length=0;S.combat=null;S.player.coin=100;S.player.water=Rules.waterCap(S);g.refresh();return st.name}}return null}""")
        if wf:
            await press('Talk to')
            await pg.locator('#modal-body ul.items button').first.click(); await pg.wait_for_timeout(200)
            said = await pg.evaluate("()=>!document.getElementById('modal').hidden&&document.querySelectorAll('#modal-body p.said').length")
            assert said, 'a wayfarer\'s choice did nothing in the window'
            await pg.click('#modal-close'); steps.append('a wayfarer (' + wf + ')')
        await pg.click('#btn-map'); await pg.wait_for_timeout(200); await shot('8-world-map')
        assert await pg.evaluate("()=>document.getElementById('worldcv').width>0"), 'no world map'
        await pg.click('#modal-close'); steps.append('world map')
        # god mode from the Tinker panel, a jump from the list, and a tap on the map
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.check('#god-mode'); await pg.wait_for_timeout(200)
        n = await pg.evaluate("()=>document.querySelectorAll('#jump-to option').length")
        assert n > 5, 'the jump list is nearly empty: %d' % n
        await pg.select_option('#jump-to', index=1)
        await pg.locator('#modal-body button', has_text='Go there').click(); await pg.wait_for_timeout(400)
        await shot('9-god-jump'); steps.append('god mode jump (%d places)' % n)
        await pg.click('#btn-map'); await pg.wait_for_timeout(200)
        box = await pg.locator('#worldcv').bounding_box()
        await pg.mouse.click(box['x'] + box['width'] * 0.2, box['y'] + box['height'] * 0.2); await pg.wait_for_timeout(400)
        assert await pg.evaluate("()=>document.getElementById('modal').hidden && Rules.inOverworld(window.__g.S)"), 'a tap on the map did not jump'
        steps.append('map tap jump')
        # the look of commission 5, close up: a ruin, a creature, the town and a camp at night (see build/shots with --shots)
        for name, js in [
            ('12-ruin', "let f=null;for(const k in S.sites){if(S.sites[k].kind==='ruin'){f={x:k%36,y:Math.floor(k/36)};break}}if(!f)return;S.player.x=f.x;S.player.y=Math.min(35,f.y+1);g.refresh();const cx=(f.x+0.5)*28-504,cz=(f.y+0.5)*28-504;g.P.x=cx+8;g.P.z=cz+20;g.P.yaw=Math.atan2(-(cx-g.P.x),-(cz-g.P.z));g.P.pitch=-0.1;"),
            ('13-creature', "const c=S.creatures.find(c=>!c.bound);if(!c)return;c.cool=999;S.player.x=c.x;S.player.y=Math.min(35,c.y+1);g.refresh();const cx=(c.x+0.5)*28-504-4,cz=(c.y+0.5)*28-504-5;g.P.x=cx+1.5;g.P.z=cz+6;g.P.yaw=Math.atan2(-(cx-g.P.x),-(cz-g.P.z));g.P.pitch=-0.2;"),
            ('14-camp-night', "S.time+=(24-((S.time/60+6)%24)+22)*60;S.camp={area:S.area,i:S.player.y*36+S.player.x};g.refresh();g.P.z+=14;g.P.x-=2;g.P.yaw=0.3;g.P.pitch=-0.15;"),
        ]:
            await pg.evaluate("()=>{const g=window.__g,S=g.S;Rules.travelTo(S,'overworld',18,18);S.combat=null;S.weather.storm=false;g.refresh();" + js + "}")
            await pg.wait_for_timeout(700); await shot(name)
        steps.append('the new look')
        # every new kind of place, in a world that has them all, reached by god mode and drawn without an error
        await pg.evaluate("()=>clearInterval(window.__quiet)")
        # C12: the troubles of the journey: dark ice drawn where it is, somebody who follows you, and buttons that end it
        for kind in ('ice', 'fire', 'follower', 'mired'):
            ok = await pg.evaluate("""(kind) => {
              const g = window.__g, W = Rules.W, bad = kind === 'ice' || kind === 'fire';
              for (const seed of [3, 5, 8, 11, 14, 17]) {
                g.newWorld(seed); const S = g.S; Rules.setTheme(S, null);
                document.querySelectorAll('#modal-close').forEach((b) => b.click()); const cs = document.getElementById('catsplash'); if (cs) cs.remove();
                Object.assign(S.player, { water: 5, fuel: 3, stamina: 90, coin: 30 });
                for (let day = 2; day < 12; day++) { S.time = day * 1440 - 360 + 14 * 60;
                  for (let i = 4 * W; i < W * (W - 4); i++) { const x = i % W; if (x < 4 || x > W - 4 || S.sites[i] || S.sites[i - W] || !Rules.passable(S, x, (i / W) | 0)) continue;
                    const h = Rules.hazardAt(S, 'overworld', i - W, S.time); if (bad && !(h && h.kind === kind)) continue;
                    S.player.x = x; S.player.y = (i / W) | 0; S.combat = null; g.refresh(); g.buildStatic(); g.P.yaw = 0;
                    if (kind === 'mired') S.plan = { id: 'need', t: S.time, on: 1, case: 'mired', at: ['overworld', x, S.player.y - 1], by: S.time + 300 };
                    if (!Rules.startMoment(S, kind, {})) return false; g.refresh(); return true; } } }
              return false; }""", kind)
            assert ok, 'nowhere to begin: ' + kind
            await pg.wait_for_timeout(500); await shot('17-trouble-' + kind)
            assert await pg.evaluate("()=>!document.getElementById('fight').hidden&&document.getElementById('foe-tell').textContent.length>20"), 'no panel: ' + kind
            presses = 0
            while presses < 15 and await pg.evaluate("()=>!!window.__g.S.moment&&!window.__g.S.over"):
                await pg.locator('#actions button').first.click(); await pg.wait_for_timeout(120); presses += 1
            assert await pg.evaluate("()=>!window.__g.S.moment&&document.getElementById('foe-tell').hidden"), 'it does not end: ' + kind
            steps.append(f'{kind} ({presses} answers)')
        await pg.evaluate("()=>{const g=window.__g;g.newWorld(34,{sky:1,sea:1,doors:1,size:'5x5'});document.querySelectorAll('#modal-close').forEach(b=>b.click());Rules.setGodMode(g.S,true);}")
        for group in ['Below', 'Above', 'Water', 'Other worlds']:
            got = await pg.evaluate("(gr)=>{const g=window.__g,S=g.S,p=Rules.places(S).find(p=>p.group===gr);if(!p)return null;Rules.jumpTo(S,p.id);g.refresh();g.buildStatic();g.refresh();return p.label}", group)
            assert got, 'no %s place in a world made to have them all' % group
            await pg.wait_for_timeout(500); await shot('11-' + group.replace(' ', '-').lower())
            steps.append(group.lower() + ': ' + got)
        await pg.evaluate("()=>{const S=window.__g.S;Rules.setGodMode(S,false);}")
        # the new world screen, with its settings opened
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.locator('#modal-body button', has_text='New world').first.click(); await pg.wait_for_timeout(150)
        await pg.fill('#nw-seed', '77')  # a seed not rolled feline
        await pg.click('#nw-more summary'); await pg.select_option('#nw-size', '3x3'); await pg.select_option('#nw-towns', '0')
        await shot('10-new-world')
        await pg.locator('#modal-body button', has_text='Make this world').click(); await pg.wait_for_timeout(600)
        await pg.locator('#modal-body button', has_text='Begin').click(); await pg.wait_for_timeout(300)
        w = await pg.evaluate("()=>{const S=window.__g.S;return [S.world.cols,S.world.rows,(S.towns||[]).filter(t=>!t.realm&&!t.hamlet).length,!!S.cheated]}")
        assert w == [3, 3, 0, False], 'the new world did not follow its settings: %r' % w
        steps.append('new world with settings')  # (a door's other world may hold a town of its own: not counted)
        await pg.reload(); await pg.wait_for_timeout(1200); steps.append('reload')
        # Quiet (C17.8): the eye shows only to a wanderer; what it puts away comes back at a touch, and is never away in a new world
        seen = lambda: pg.evaluate("()=>['btn-menu','btn-quiet'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return r.width>=36&&r.height>=36&&r.left>=0&&r.right<=innerWidth})")
        async def world(set):
            await pg.evaluate("(set)=>{window.__g.newWorld(4,set);document.querySelectorAll('#modal-close').forEach(b=>b.click());document.getElementById('modal').hidden=true}", set); await pg.wait_for_timeout(300)
        await world({}); assert await seen() == [True, False], 'the eye shows in an ordinary journey: %r' % await seen()
        await pg.evaluate("document.getElementById('btn-quiet').click()")
        await world({'wander': 1, 'tour': 1}); assert await seen() == [True, True], 'a Grand Tour begins without its buttons: %r' % await seen()
        await pg.click('#btn-quiet'); assert await seen() == [False, True] and 'Show buttons' in await pg.inner_text('#btn-quiet'), 'no way back from the quiet: %r' % await seen()
        await pg.click('#btn-quiet'); assert await seen() == [True, True], 'the buttons do not come back: %r' % await seen()
        await pg.click('#btn-quiet'); await world({'wander': 1, 'tour': 1}); assert await seen() == [True, True], 'the quiet went along into a new world: %r' % await seen()
        steps.append('quiet')
        # a home and company (C13): in a quiet world, made with its own buttons; its walls are solid; somebody walks along
        spot = await pg.evaluate("""()=>{const g=window.__g;g.newWorld(7);document.querySelectorAll('#modal-close').forEach(b=>b.click());const S=g.S,p=S.player;Rules.setTheme(S,null);const c=document.getElementById('catsplash');if(c)c.remove();Rules.setGodMode(S,true);
          S.weather.storm=false;S.weather.changeAt=1e9;S.time=1440+4*60;S.creatures.length=0;let at=null;
          for(let y=8;y<28&&!at;y++)for(let x=8;x<28&&!at;x++){let ok=true;for(let q=-2;q<4;q++){const i=(y+q)*36+x;if(S.sites[i]||S.road[i]||S.terrain[i]!==0)ok=false}if(ok)at=[x,y]}
          p.x=at[0];p.y=at[1];p.fuel=9;p.mats={hide:4};p.goods={timber:1,cloth:1};g.refresh();return at}""")
        await press('Survey'); await press('Make a home here')
        for done in ['hearth', 'roof', 'bed']:
            await pg.locator('#modal-body button', has_text='Make' if done == 'bed' else 'Build').first.click(); await pg.wait_for_timeout(300)
            assert await pg.evaluate("k=>!!window.__g.S.homes[0].parts[k]", done), 'the %s was not built' % done
        # and one thing more: a well, dug from the page that offers what could be added; then it is drunk from
        await pg.evaluate("()=>{const p=window.__g.S.player;p.mats={salvage:5,hide:2};p.goods={};p.water=1}")
        await pg.click('#modal-close'); await pg.wait_for_timeout(200); await press('Home')
        await pg.locator('#modal-body button', has_text='Look').last.click(); await pg.wait_for_timeout(200)
        await pg.locator('#modal-body button', has_text='Dig').click(); await pg.wait_for_timeout(300)
        assert await pg.evaluate("()=>!!window.__g.S.homes[0].parts.well"), 'no well was dug'
        await pg.click('#modal-close'); await pg.wait_for_timeout(200); await press('Fill water')
        assert await pg.evaluate("()=>window.__g.S.player.water>2"), 'the well is dry'
        # from ten metres off, walking at its back wall gets nowhere near its middle
        near = await pg.evaluate("""async()=>{const g=window.__g,S=g.S,wait=ms=>new Promise(r=>setTimeout(r,ms)),cx=(S.player.x+.5)*28-504-4,cz=(S.player.y+.5)*28-504-5;
          g.P.x=cx+8.5;g.P.z=cz-8.5;g.P.yaw=Math.atan2(8.5,-8.5);let d=99;g.input.fy=1;for(let i=0;i<12;i++){await wait(200);d=Math.min(d,Math.hypot(g.P.x-cx,g.P.z-cz))}g.input.fy=0;return d}""")
        assert near > 1.5, 'walked through the walls of a home: %r' % near
        steps.append('make a home')
        far = await pg.evaluate("""async(at)=>{const g=window.__g,S=g.S,wait=ms=>new Promise(r=>setTimeout(r,ms)),w=Rules.peopleOf(S,'town').find(x=>x.age==='grown'&&!x.keeper);
          S.company=[{town:'town',id:w.id,name:w.name,role:w.role,seed:w.seed,climate:'temperate',call:'way',since:S.time,until:S.time+4000,wish:'shrine',said:{},told:[],lands:[],last:S.time}];
          S.player.x=at[0];S.player.y=at[1]+2;g.refresh();g.P.yaw=Math.PI;g.input.fy=1;let d=0;for(let i=0;i<12;i++){await wait(250);d=Math.max(d,Math.hypot(g.MATE.x-g.P.x,g.MATE.z-g.P.z))}g.input.fy=0;return g.MATE.a?d:-1}""", spot)
        assert 0 < far < 15, 'company did not walk along: %r' % far
        await pg.evaluate("()=>{const g=window.__g,S=g.S;S.combat=null;S.moment=null;S.creatures.length=0;g.refresh();}")
        await press('Survey'); await press('Talk to'); assert await pg.locator('#modal-body button', has_text='Part').count() == 1, 'company has no window'
        await pg.locator('#modal-body button', has_text='Part').click(); await pg.wait_for_timeout(300)
        assert await pg.evaluate("()=>!window.__g.S.company.length"), 'company did not go home when asked'
        if await pg.evaluate("()=>!document.getElementById('modal').hidden"): await pg.click('#modal-close')
        # a mule with a cart keeps behind you, neither lost nor on top of you; somebody who lives at the home is seen there
        far = await pg.evaluate("""async(at)=>{const g=window.__g,S=g.S,wait=ms=>new Promise(r=>setTimeout(r,ms)),w=Rules.peopleOf(S,'town').find(x=>x.age==='grown'&&!x.keeper&&x.job);
          S.player.items.push({id:7e5,base:'mule',known:true},{id:7e5+1,base:'cart',known:true});S.mule={it:7e5,name:'Plum',drank:S.time,said:{}};
          S.homes[0].folk=[{town:'town',id:w.id,name:w.name,role:w.role,seed:w.seed,climate:'temperate',call:'way',day:1}];S.time=1440*2+6*60;
          S.player.x=at[0];S.player.y=at[1];g.refresh();await wait(300);let folk=0;g.scene.traverse(o=>{if((o.userData.key||'').startsWith('p:home:'))folk++});S.player.y=at[1]+2;g.refresh();await wait(300);g.P.yaw=Math.PI;g.input.fy=1;for(let i=0;i<14;i++)await wait(250);g.input.fy=0;await wait(800);
          const F=g.following,d=q=>q&&q.g.parent?Math.hypot(q.g.position.x-g.P.x,q.g.position.z-g.P.z):-1;
          const out=[d(F.mule),d(F.ride),folk];S.player.items=S.player.items.filter(i=>i.id<7e5);delete S.mule;g.refresh();return out}""", spot)
        assert 1 < far[0] < 14 and 1.5 < far[1] < 16 and far[2] == 1, 'the mule, the cart, or who lives at home: %r' % far
        steps.append('a mule and a cart')
        await pg.reload(); await pg.wait_for_timeout(1200)
        assert await pg.evaluate("()=>Object.keys(window.__g.S.homes[0].parts).length") >= 4, 'the home was gone after a reload'
        steps.append('company on the road')
        # reasons to stay (C13): somebody at the door is drawn and answered; three cottages stand clear of each other; and when
        # the world has ended well its last page is shown, it can be stayed in, and the save outlives the ending
        near = await pg.evaluate("""async()=>{const g=window.__g;g.setQuality('low');const S=g.S,wait=ms=>new Promise(r=>setTimeout(r,ms)),h=S.homes[0];S.player.x=h.i%36;S.player.y=Math.floor(h.i/36);h.trips=5;S.time=1440*4+5*60;S.weather.storm=false;S.homes[0].left=undefined;delete h.left;
          h.near=['smith','baker','weaver'].map((id,i)=>({id,name:'Una',seed:50+i,climate:'temperate',day:2}));S.caller={id:'pilgrim',t:S.time,name:'Corm',seed:9,climate:'temperate',used:[]};g.refresh();g.buildStatic();g.refresh();await wait(400);
          let n=0,c=0;g.scene.traverse(o=>{const k=o.userData.key||'';if(k.startsWith('p:near:'))n++;if(k.startsWith('p:caller:'))c++});return [n,c]}""")
        assert near == [3, 1], 'the neighbours, or who is at the door: %r' % near
        await press('Corm is at your door'); await pg.locator('#modal-body button', has_text='Give').first.click(); await pg.wait_for_timeout(300)
        assert await pg.evaluate("()=>!window.__g.S.caller"), 'whoever was at the door did not go'
        await pg.evaluate("()=>{const g=window.__g,S=g.S,m=Rules.mainPlot(S);if(m)m.done=m.known=true;Rules.survey(S);S.over={won:true};g.showEnd()}")
        assert await pg.locator('#modal-body .page p').count() > 5, 'no last page'
        await shot('14-last-page')
        await pg.locator('#modal-body button', has_text='Copy this page').click(); await pg.wait_for_timeout(200)
        await pg.locator('#modal-body button', has_text='Stay in this world').click(); await pg.wait_for_timeout(300)
        assert await pg.evaluate("()=>!window.__g.S.over&&!!window.__g.S.after&&document.getElementById('modal').hidden"), 'could not stay after the ending'
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.locator('#modal-body button', has_text='Follow').first.click(); await pg.wait_for_timeout(200)
        await pg.click('#modal-close'); await pg.reload(); await pg.wait_for_timeout(1200)
        assert await pg.evaluate("()=>!!window.__g.S.after&&!!window.__g.S.aim"), 'the world was gone after its ending'
        steps.append('staying after the end')
        # Super Feline Mode (C9): chosen on the new world screen, a splash, cat words everywhere; off again in Settings
        await pg.click('#btn-menu'); await pg.wait_for_timeout(150)
        await pg.locator('#modal-body button', has_text='New world').first.click(); await pg.wait_for_timeout(150)
        await pg.fill('#nw-seed', '77'); await pg.check('#nw-feline')
        await pg.locator('#modal-body button', has_text='Make this world').click(); await pg.wait_for_timeout(1500)
        assert await pg.evaluate("()=>!!document.getElementById('catsplash')"), 'no splash for Super Feline Mode'
        await shot('15-feline-splash')
        await pg.click('#catsplash'); await pg.wait_for_timeout(600)
        assert not await pg.evaluate("()=>!!document.getElementById('catsplash')"), 'the splash did not go on a tap'
        await pg.locator('#modal-body button', has_text='Pounce!').click(); await pg.wait_for_timeout(400)
        hud = await pg.evaluate("()=>document.getElementById('hud').innerText+' '+document.getElementById('btn-menu').textContent+' '+document.title")
        for w_ in ['Kibble', 'Purr', 'Meownu', 'Red Dot']:
            assert w_ in hud, 'Super Feline Mode: %r not on the screen: %r' % (w_, hud[:400])
        for w_ in ['Water', 'Warmth', 'Menu ']:
            assert w_ not in hud, 'Super Feline Mode: %r still on the screen: %r' % (w_, hud[:400])
        await pg.keyboard.down('w'); await pg.wait_for_timeout(1200); await pg.keyboard.up('w')
        await shot('16-feline-walk')
        # every room of the town with its cats: nothing may stand at no height at all (a cat once lay in the gap between two boards)
        lost = await pg.evaluate('''async () => { const g = window.__g, S = g.S, at = S.area, bad = [], had = !!S.godMode; Rules.setGodMode(S, true);
          for (const h of Rules.places(S).filter((p) => p.group === 'Houses').slice(0, 6)) { Rules.jumpTo(S, h.id); g.refresh(); g.buildStatic(); await new Promise((r) => setTimeout(r, 200));
            g.scene.traverse((o) => { const a = o.isMesh && o.geometry.attributes.position; if (a && a.array.some((v) => !Number.isFinite(v))) bad.push(h.id); }); }
          Rules.jumpTo(S, 'region:' + at); Rules.setGodMode(S, had); g.refresh(); g.buildStatic(); return bad; }''')
        assert not lost, 'Super Feline Mode: models with no place in %r' % lost
        pov = await pg.evaluate("()=>{const c=document.getElementById('catpov');return !!c&&getComputedStyle(c).display!=='none'&&!!c.querySelector('.paw')}")
        assert pov, 'no cat\'s-eye view (the paw) in the mode: %r' % pov
        await pg.click('#btn-menu'); await pg.wait_for_timeout(200)
        await shot('17-feline-menu')
        # Andrew's cat songs: offered in the mode; from a page on the disk there are none to fetch, and it says so
        await pg.check('#cat-songs'); await pg.wait_for_timeout(1200)
        note = await pg.evaluate("()=>document.getElementById('cat-songs-note').textContent")
        assert 'No songs' in note, 'the cat songs did not say there were none: %r' % note
        await pg.uncheck('#cat-songs')
        await pg.uncheck('#feline'); await pg.wait_for_timeout(300); await pg.click('#modal-close'); await pg.wait_for_timeout(200)
        hud = await pg.evaluate("()=>document.getElementById('hud').innerText+' '+document.getElementById('btn-menu').textContent+' '+document.title")
        for w_ in ['Water', 'Warmth', 'Menu', 'Far Beacon']:
            assert w_ in hud, 'Super Feline Mode off: %r did not come back: %r' % (w_, hud[:400])
        assert 'Kibble' not in hud and 'Meownu' not in hud, 'Super Feline Mode off: cat words left: %r' % hud[:400]
        assert await pg.evaluate("()=>{const c=document.getElementById('catpov');return !c||getComputedStyle(c).display==='none'}"), 'the cat\'s-eye view stayed after the mode was turned off'
        steps.append('super feline mode on and off')
        # commission 14: the shapes of any people stand under the surface of any other, in every palette, and nothing comes out as no number
        bad = await pg.evaluate("""()=>{const g=window.__g,F=['burghers','afronauts','daykeepers','domes','curves','finders'],bad=[];let k=0;
          for(const a of F)for(const b of F)for(const pal of ['earth','chalk','sunset','neon'])for(const h of ['','-elder']){
            if(k++%2&&a===b)continue;const n='folk-'+a+(a===b?'':'*'+b)+'-temperate-'+pal+h+'~1';
            try{let v=0,nan=0;g.gallery.make(n).traverse(o=>{const p=o.geometry&&o.geometry.attributes.position;if(!p)return;v+=p.count;for(let i=0;i<p.array.length;i++)if(p.array[i]!==p.array[i])nan++});
              if(v<300||nan)bad.push(n+' '+v+' points, '+nan+' not a number')}catch(e){bad.push(n+' '+e.message)}}
          return bad}""")
        assert not bad, 'peoples mixed: %d, of each pair one: %r' % (len(bad), list({x.split('-')[1]: x for x in bad}.values()))
        steps.append('every people under every surface')
        await b.close()
        print('smoke steps:', ', '.join(steps))
        if errs:
            print('PAGE ERRORS:', errs); sys.exit(1)
        if fought == 0: print('warning: no fight happened')
        print('smoke ok')
asyncio.run(main())
