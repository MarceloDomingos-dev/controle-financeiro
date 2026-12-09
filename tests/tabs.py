import asyncio,re
exec(open('of2.py').read().split("async def main():")[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2)
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="tabs.png",clip={"x":0,"y":740,"width":393,"height":112})
        print("resumo:", (await pg.inner_text("#resumo")).replace('\n',' | ')[:400])
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
        await pg.locator("#cardlist").scroll_into_view_if_needed(); await pg.screenshot(path="contas.png")
        print("cards:", await pg.inner_text("#cardlist"), "| stats:", (await pg.inner_text("#cStats")).replace('\n',' '))
        await pg.click("[data-add=card]"); await pg.wait_for_timeout(200)
        print("card switch:", await pg.is_checked("#f-card"))
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
