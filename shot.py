import asyncio,sys,time
from playwright.async_api import async_playwright
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'desk'
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1280,'height':760} if mode=='desk' else {'width':390,'height':780},has_touch=mode!='desk',reduced_motion='reduce')
        errs=[];pg.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') else None);pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/wander/dist/index.html')
        t=time.time();await pg.wait_for_selector('.say',timeout=240000);print('loaded',round(time.time()-t,1))
        async def snap(n):
            await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/tmp/{mode}-{n}.png',timeout=120000);print(n,flush=True)
        await snap('1door')
        await pg.get_by_role('button',name='Open the door').last.click(timeout=60000)
        await pg.wait_for_selector('nav[aria-label=Directions]',state='attached',timeout=240000);await snap('2cross')
        for d in ['West','North','South','East']:
            if mode!='desk' and d!='East':continue
            await pg.evaluate(f"window.__wander.face('{d.lower()}')");await snap('2cross-'+d)
        await pg.evaluate("window.__wander.travel('east')");await snap('3east')
        await pg.evaluate("window.__wander.travel('japan')");await snap('4japan')
        for k in ['Fushimi','Higashiyama','Kinkaku','Mount Fuji']:
            if mode!='desk' and k!='Kinkaku':continue
            await pg.locator('button.place',has_text=k).dispatch_event('click')
            await pg.wait_for_selector('.sheet',timeout=120000);await snap('5-'+k.split()[0])
            await pg.get_by_role('button',name='Save to My Journey').click(timeout=60000)
            await pg.get_by_role('button',name='Close and step back').click(timeout=60000);await pg.wait_for_timeout(1500)
        await pg.get_by_role('button',name='My Journey,').click(timeout=60000);await snap('6journal')
        print('\n'.join(errs[:20]));await b.close()
asyncio.run(main())
