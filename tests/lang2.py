import asyncio
exec(open('of2.py').read().replace('8766','8774').split("async def main():")[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2,locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        def mk(js):
            async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps({'translations':{}} if r.request.url.endswith('/translate') else TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        async def state(lbl):
            try: await pg.click("[data-signin]",timeout=1500)
            except Exception: pass
            await pg.wait_for_timeout(1500); await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
            print(lbl,"| lang:",await pg.evaluate("window.FIN_LANG"),"| aba:",await pg.inner_text(".tabs [data-tab=mes]"),"|",(await pg.inner_text("#acct")).replace('\n',' | ')[-110:])
        await pg.goto("http://127.0.0.1:8774/index.html"); await pg.wait_for_timeout(800); await state("início")
        for v in ['en','es','auto']:
            await pg.select_option("#langSel",v); await pg.wait_for_timeout(1200); await state("escolhi "+v)
        await pg.select_option("#langSel","en"); await pg.wait_for_timeout(1200); await state("en de novo")
        await pg.locator("#acct").scroll_into_view_if_needed(); await pg.screenshot(path="lang2.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
