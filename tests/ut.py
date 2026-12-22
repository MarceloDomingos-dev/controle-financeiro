import asyncio,sys
exec(open('of2.py').read().split("async def main():")[0])
SENT=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2,locale='en-US')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        async def wk(route):
            r=route.request
            if r.method=='OPTIONS': return await route.fulfill(status=204, headers={'access-control-allow-origin':'*','access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, OPTIONS'})
            if r.url.endswith('/translate'):
                body=json.loads(r.post_data); SENT.extend(body['texts'])
                tr={t:'EN('+t+')' for t in body['texts']}
                return await route.fulfill(status=200, body=json.dumps({'translations':tr}), content_type='application/json', headers={'access-control-allow-origin':'*'})
            await route.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'})
        await ctx.route("https://fake-worker.test/**", wk)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(3000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(3000)
        print("recent:", (await pg.inner_text("#recent")).replace('\n',' | ')[:300])
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(1500)
        print("bills:", (await pg.inner_text("#clist")).replace('\n',' | ')[:250])
        print("incomes:", (await pg.inner_text("#rlist")).replace('\n',' | ')[:250])
        # novo gasto digitado em português
        await pg.evaluate("document.getElementById('fab').click()"); await pg.fill("input[name=amount]","18"); await pg.fill("#f-desc","Pastel na feira"); await pg.click("label.cat:has(input[value=alim])"); await pg.click("button[type=submit]")
        await pg.wait_for_timeout(1800); await pg.click(".tabs [data-tab=gastos]"); await pg.wait_for_timeout(300)
        print("gastos:", (await pg.inner_text("#glist")).replace('\n',' | ')[:200])
        st=await pg.evaluate("firebase.__store"); print("saved desc:", [e['desc'] for e in st['users/u1/fin/2026-12']['expenses'] if e['amount']==18])
        await pg.click("#glist [data-edit]"); await pg.wait_for_timeout(300); print("form value:", await pg.input_value("#f-desc"))
        await pg.click("[data-close]")
        await pg.click(".tabs [data-tab=home]"); await pg.click("#bank"); await pg.wait_for_timeout(500)
        print("bank names untouched:", 'Lanchonete Bom Sabor Ltda' in await pg.inner_text("#sheet"))
        print("SENT:", sorted(set(SENT)))
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
