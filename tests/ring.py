import asyncio
exec(open('of2.py').read().replace('8766','8771').split("async def main():")[0])
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); eng='chromium'
        print('engine',eng)
        for label in ['atual','grande','negativo']:
            D=json.loads(json.dumps(DOC))
            if label=='grande': D['incomes'][0]['amount']=12000
            if label=='negativo': D['expenses'].append({"id":"big","amount":3400,"cat":"compras","date":"2026-12-03","desc":"Notebook","t":9})
            for w,h in [(393,852),(375,667)]:
                ctx=await br.new_context(viewport={"width":w,"height":h},device_scale_factor=3,locale='pt-BR')
                SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/rules':RULES})+');'
                def mk(js):
                    async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
                    return gst
                gst=mk(SEEDJS)
                await ctx.route("https://www.gstatic.com/**", gst)
                await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
                await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
                await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
                pg=await ctx.new_page(); await pg.goto("http://127.0.0.1:8771/index.html"); await pg.wait_for_timeout(700)
                await pg.click("[data-signin]"); await pg.wait_for_timeout(1800)
                m=await pg.evaluate("(()=>{const b=document.getElementById('hV'),r=b.closest('.ring');return {txt:b.textContent,font:getComputedStyle(b).fontSize,textW:b.getBoundingClientRect().width,ringW:r.clientWidth}})()")
                print(label,w,m,'| ocupa %.0f%% do anel'%(100*m['textW']/m['ringW']))
                if w==393: await pg.locator('.ring').screenshot(path=f'ring_{label}.png')
                await ctx.close()
        await br.close()
asyncio.run(main()); srv.shutdown()
