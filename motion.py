import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        async def page(vw,vh,reduced):
            c=await b.new_context(viewport={'width':vw,'height':vh},has_touch=vw<600,reduced_motion='reduce' if reduced else 'no-preference')
            pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.route('**/*',lambda r:r.fulfill(path='/home/claude/wander/dist/index.html',content_type='text/html'))
            await pg.goto('http://wander.test/');await pg.wait_for_selector('.say',timeout=240000);return pg,errs,c
        # phone: every country's arrival view, labels inside the screen and apart
        pg,errs,c=await page(360,700,True)
        await pg.keyboard.press('Enter');await pg.wait_for_function("window.__wander.world.name=='crossroads' && !document.querySelector('.say.quiet')",timeout=200000,polling=400)
        ids=await pg.evaluate("Object.keys(window.__atlas.COUNTRIES)")
        print('countries',len(ids),'places',await pg.evaluate("Object.keys(window.__atlas.PLACES).length"),flush=True)
        for cid in ids:
            await pg.evaluate(f"window.__wander.travel('{cid}')");await pg.wait_for_function("!document.querySelector('.arrival') && !document.querySelector('.marker.hide')",timeout=200000,polling=400);await pg.wait_for_timeout(900)
            bad=await pg.evaluate("""()=>{const r=[...document.querySelectorAll('.marker span')].map(e=>[e.textContent,e.getBoundingClientRect()]);const o=[];
              r.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<40)o.push('off/high '+n+' '+[a.left|0,a.right|0,a.top|0]);r.slice(i+1).forEach(([m,q])=>{if(Math.min(a.right,q.right)-Math.max(a.left,q.left)>4&&Math.min(a.bottom,q.bottom)-Math.max(a.top,q.top)>4)o.push('overlap '+n+'/'+m)})});return o}""")
            if bad:print(cid,bad,flush=True)
        print('phone labels done',errs,flush=True);await c.close()
        # full motion: door, road, country entrance, with the traveller tracked frame by frame
        pg,errs,c=await page(960,600,False)
        await pg.evaluate("""()=>{window.__log=[];let last=null,lw=null;const f=()=>{const e=window.__wander,w=e.world;if(w&&w.traveller){const p=w.traveller.position;
          if(last&&lw===w.name){const d=Math.hypot(p.x-last[0],p.z-last[1]);if(d>2.5&&+getComputedStyle(document.querySelector('.veil')).opacity<.9)window.__log.push([w.name,+d.toFixed(1)]);}last=[p.x,p.z];lw=w.name;}requestAnimationFrame(f)};f()}""")
        W=lambda e:pg.wait_for_function(e,timeout=240000,polling=200)
        await pg.keyboard.press('Enter');await W("window.__wander.world.name=='crossroads' && !document.querySelector('.say.quiet')");await pg.screenshot(path='/tmp/m-0.png')
        await pg.keyboard.press('ArrowUp');await pg.wait_for_timeout(3000);await pg.keyboard.press('Enter');await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/m-1.png')
        await W("window.__wander.world.name=='north' && !document.querySelector('.marker.hide')");await pg.screenshot(path='/tmp/m-2.png')
        await pg.locator('[data-country=iceland]').dispatch_event('click');await pg.wait_for_timeout(2500);await pg.screenshot(path='/tmp/m-3.png')
        await W("window.__wander.world.name=='iceland'");await pg.wait_for_timeout(3000);await pg.screenshot(path='/tmp/m-4.png')
        await W("!document.querySelector('.marker.hide')");await pg.screenshot(path='/tmp/m-5.png')
        await pg.locator('[data-place=iceland-reynisfjara]').dispatch_event('click');await pg.wait_for_timeout(3500);await pg.screenshot(path='/tmp/m-6.png')
        await pg.wait_for_selector('.sheet',timeout=240000);await pg.wait_for_timeout(4000);await pg.screenshot(path='/tmp/m-7.png')
        print('traveller jumps while visible',await pg.evaluate("window.__log"),'errors',errs);await b.close()
asyncio.run(main())
