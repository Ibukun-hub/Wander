import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':800,'height':500})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('file:///home/claude/wander/dist/index.html');await pg.wait_for_selector('.say',timeout=240000)
        await pg.evaluate("(()=>{const w=window.__wander;w.renderer.setAnimationLoop(null);w.gsap.ticker.lagSmoothing(0);w.gsap.globalTimeline.pause();window.__g=w.gsap.globalTimeline.time();})()")
        await pg.get_by_role('button',name='Open the door').last.dispatch_event('click')
        step="(async()=>{const w=window.__wander;for(let i=0;i<%d;i++){window.__g+=.1;w.gsap.globalTimeline.time(window.__g);await new Promise(r=>setTimeout(r,0));}w.frame();})()"
        T=0
        for i,target in enumerate([1.5,3.6,4.8,6.0,7.0,7.8,8.4,12]):
            await pg.evaluate(step%round((target-T)*10));T=target
            await pg.screenshot(path=f'/tmp/door{i}.png',timeout=120000)
            print(i,T,await pg.evaluate("window.__wander.world.name+' '+window.__wander.camera.position.z.toFixed(1)"),flush=True)
        print(errs);await b.close()
asyncio.run(main())
