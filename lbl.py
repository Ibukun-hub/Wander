import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':360,'height':700},has_touch=True,reduced_motion='reduce');pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/*',lambda r:r.fulfill(path='/home/claude/wander/dist/index.html',content_type='text/html'))
        await pg.goto('http://wander.test/');await pg.wait_for_selector('.say',timeout=240000)
        await pg.keyboard.press('Enter');W=lambda e:pg.wait_for_function(e,timeout=200000,polling=400)
        await W("window.__wander.world.name=='crossroads' && !document.querySelector('.say.quiet')")
        total=0
        for cid in await pg.evaluate("Object.keys(window.__atlas.COUNTRIES)"):
            await pg.evaluate(f"window.__wander.travel('{cid}')");await W("!document.querySelector('.arrival') && !document.querySelector('.marker.hide')");await pg.wait_for_timeout(900)
            bad=await pg.evaluate("""()=>{const r=[...document.querySelectorAll('.marker span')].map(e=>[e.textContent,e.getBoundingClientRect()]);const o=[];
              r.forEach(([n,a],i)=>{if(a.left<0||a.right>innerWidth||a.top<40)o.push('off '+n+' '+[a.left|0,a.right|0,a.top|0]);r.slice(i+1).forEach(([m,q])=>{if(Math.min(a.right,q.right)-Math.max(a.left,q.left)>4&&Math.min(a.bottom,q.bottom)-Math.max(a.top,q.top)>4)o.push('overlap '+n+'/'+m)})});return o}""")
            if bad:total+=len(bad);print(cid,bad,flush=True)
        print('label problems',total,'errors',errs)
        await pg.set_viewport_size({'width':780,'height':390});await pg.wait_for_timeout(1500)
        await pg.locator('[data-place]').first.dispatch_event('click');await pg.wait_for_selector('.sheet',timeout=200000);await pg.wait_for_timeout(3000);await pg.screenshot(path='/tmp/land.png')
        await b.close()
asyncio.run(main())
