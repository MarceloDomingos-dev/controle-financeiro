import asyncio
exec(open('of2.py').read().split("async def main():")[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(3000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});window.__fakeSignin=1;")
        await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
        print("antes:", (await pg.inner_text("#acct")).replace('\n',' | '))
        await pg.select_option("#langSel","en"); await pg.wait_for_timeout(1500)
        try: await pg.click("[data-signin]", timeout=1500)
        except Exception: pass
        await pg.wait_for_timeout(1500)
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
        print("depois:", (await pg.inner_text("#acct")).replace('\n',' | '), "| titulo:", await pg.title())
        await pg.locator("#acct").scroll_into_view_if_needed(); await pg.screenshot(path="lang.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
