# usage: python3 snap.py <region> [country|lookout ...]
# Builds nothing; loads dist/<region>.html and writes /tmp/wander/<region>/*.png
import asyncio,sys,os,base64,json
from playwright.async_api import async_playwright
async def main():
    region=sys.argv[1];only=sys.argv[2:]
    out=f'/tmp/wander/{region}';os.makedirs(out,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':1100,'height':680},reduced_motion='reduce');pg.set_default_timeout(400000)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await pg.goto(f'file:///home/claude/wander/dist/{region}.html');await pg.wait_for_selector('.say',timeout=400000)
        E=lambda js:pg.evaluate(js)
        async def shot(n):
            await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{out}/{n}.png',timeout=300000);print(n,flush=True)
        ids=await E(f"window.__atlas.REGIONS['{region}'].countries.map(c=>c.id)")
        if not only or 'lookout' in only:
            await E(f"window.__wander.travel('{region}')");await shot('lookout')
        for cid in ids:
            if only and cid not in only: continue
            await E(f"window.__wander.travel('{cid}')");await shot(f'{cid}-0home')
            places=await E(f"Object.keys(window.__atlas.COUNTRIES['{cid}'].places)")
            for k,pid in enumerate(places):
                await pg.locator(f'button[data-place="{pid}"]').dispatch_event('click')
                await pg.wait_for_selector('.sheet');await pg.wait_for_timeout(1500);await shot(f'{cid}-{k+1}-{pid}')
                await pg.get_by_role('button',name='Close and step back').dispatch_event('click');await pg.wait_for_selector('.sheet',state='detached');await pg.wait_for_timeout(700)
        print('ERRORS',errs[:10]);await b.close()
asyncio.run(main())
