import asyncio,sys
exec(open('of2.py').read().split("async def main():")[0])
LOC=sys.argv[1]; P=LOC[:2]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2,locale=LOC)
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(3000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f"{P}_login.png")
        print("title:", await pg.title(), "| meta:", await pg.get_attribute('meta[name="apple-mobile-web-app-title"]','content'), "| manifest:", await pg.get_attribute('link[rel=manifest]','href'))
        await pg.click("[data-signin]"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f"{P}_home.png")
        await pg.evaluate("window.scrollTo(0,700)"); await pg.wait_for_timeout(300); await pg.screenshot(path=f"{P}_home2.png")
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(400); await pg.evaluate("window.scrollTo(0,900)"); await pg.wait_for_timeout(300); await pg.screenshot(path=f"{P}_mes.png")
        await pg.click(".tabs [data-tab=home]"); await pg.wait_for_timeout(300)
        await pg.click("#bank"); await pg.wait_for_timeout(800); await pg.screenshot(path=f"{P}_bank.png")
        await pg.click("[data-close]"); await pg.evaluate("document.getElementById('fab').click()"); await pg.wait_for_timeout(300); await pg.screenshot(path=f"{P}_form.png")
        await pg.click("[data-close]"); await pg.click(".tabs [data-tab=graf]"); await pg.wait_for_timeout(500); await pg.screenshot(path=f"{P}_graf.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
