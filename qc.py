import asyncio,sys,json
from playwright.async_api import async_playwright
async def run(region,vw,vh):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=await b.new_context(viewport={'width':vw,'height':vh},has_touch=vw<600,reduced_motion='reduce')
        pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
        await pg.route('**/*',lambda r:r.fulfill(path='/home/claude/wander/dist/index.html',content_type='text/html'))
        await pg.goto('http://wander.test/');await pg.wait_for_selector('.say',timeout=240000)
        W=lambda e:pg.wait_for_function(e,timeout=240000,polling=400)
        async def at(n):await W(f"window.__wander.world.name=='{n}'");await W("!document.querySelector('.say.quiet') && !document.querySelector('.marker.hide')");await pg.wait_for_timeout(900)
        click=lambda s:pg.locator(s).first.dispatch_event('click')
        # labels fully on screen and not covering each other
        async def labels(tag):
            bad=await pg.evaluate("""()=>{const r=[...document.querySelectorAll('.marker span')].map(e=>[e.textContent,e.getBoundingClientRect()]);const out=[];
              r.forEach(([n,a],i)=>{if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight)out.push('off '+n);
              r.slice(i+1).forEach(([m,b])=>{const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>4&&y>4)out.push('overlap '+n+' / '+m)})});return out}""")
            if bad:print('  LABELS',tag,bad,flush=True)
        await pg.keyboard.press('Enter');await at('crossroads')
        key={'north':'ArrowUp','east':'ArrowRight','south':'ArrowDown','west':'ArrowLeft'}[region]
        await pg.keyboard.press(key);await pg.wait_for_timeout(1500);await pg.keyboard.press('Enter');await at(region);await labels(region)
        ids=await pg.eval_on_selector_all('[data-country]','e=>e.map(x=>x.dataset.country)')
        assert len(ids)==4,ids
        n=0
        for cid in ids:
            await click(f'[data-country={cid}]');await at(cid)
            await W("!document.querySelector('.arrival')");await labels(cid)
            places=await pg.eval_on_selector_all('[data-place]','e=>e.map(x=>x.dataset.place)')
            for i,pl in enumerate(places):
                await click(f'[data-place="{pl}"]');await pg.wait_for_selector('.sheet figure img',timeout=240000)
                info=await pg.evaluate("[document.querySelector('.sheet h2').textContent,document.querySelectorAll('.sheet li').length,document.querySelectorAll('.sheet dt').length,document.querySelector('.sheet img').naturalWidth]")
                assert info[1]>=3 and info[2]>=3 and info[3]>0,(pl,info)
                await click('.sheet .primary')
                await W("document.querySelector('.sheet .primary').getAttribute('aria-pressed')=='true'")
                if i==2:
                    await click('.sheet .primary');await W("document.querySelector('.sheet .primary').getAttribute('aria-pressed')=='false'")
                else:n+=1
                await pg.keyboard.press('Escape');await pg.wait_for_selector('.sheet',state='detached',timeout=240000);await W("!document.querySelector('.marker.hide')")
            print(' ok',cid,len(places),flush=True)
            await pg.keyboard.press('Escape');await at(region)
        await pg.keyboard.press('j');await pg.wait_for_selector('.journal')
        c1=await pg.locator('.found li').count()
        await pg.locator('.found li').first.get_by_role('button',name='Remove').dispatch_event('click');await pg.wait_for_timeout(800)
        print(' saved',c1,'expected',n,'after remove',await pg.locator('.found li').count())
        await pg.keyboard.press('Escape');await pg.wait_for_selector('.journal',state='detached')
        await pg.keyboard.press('Escape');await at('crossroads');await labels('crossroads');await pg.keyboard.press('Escape');await W("window.__wander.world.name=='entrance'")
        print(region,vw,'ERRORS',errs,flush=True);await b.close()
asyncio.run(run(sys.argv[1],int(sys.argv[2]),int(sys.argv[3])))
