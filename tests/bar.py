import asyncio,sys
exec(open('of2.py').read().replace('8766','8776').split("async def main():")[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for loc in ['pt-BR','en-US']:
            ctx=await b.new_context(viewport={"width":375,"height":667},device_scale_factor=2,locale=loc)
            SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
            def mk(js):
                async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
                return gst
            await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
            await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps({'translations':{}} if r.request.url.endswith('/translate') else TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
            await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
            await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});localStorage.setItem('fin:lastSync',String(Date.now()));")
            pg=await ctx.new_page(); await pg.goto("http://127.0.0.1:8776/index.html"); await pg.wait_for_timeout(700)
            await pg.click("[data-signin]"); await pg.wait_for_timeout(1500); await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
            row=pg.locator("#clist .it", has_text="Barb"); print(loc,'|',(await row.inner_text()).replace('\n',' | '))
            await row.scroll_into_view_if_needed(); await row.screenshot(path=f"bar_{loc}.png"); await ctx.close()
        await b.close()
asyncio.run(main()); srv.shutdown()
