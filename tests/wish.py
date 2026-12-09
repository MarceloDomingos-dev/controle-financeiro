import asyncio,datetime,sys
exec(open('of2.py').read().replace('8766','8773').split("async def main():")[0])
LOC=sys.argv[1] if len(sys.argv)>1 else 'pt-BR'
JAN={"v":1,"investPct":30,"incomes":[{"id":"s","name":"Salário do estágio","type":"salario","amount":1600,"day":5,"bd":True,"received":False},{"id":"m","name":"Mesada","type":"mesada","amount":260,"day":1,"received":False}],
 "bills":[{"id":"a","name":"Spotify","amount":31.9,"day":3,"track":True,"parts":1,"paidN":0},{"id":"b","name":"Barbearia","amount":160,"track":True,"parts":4,"paidN":0},{"id":"c","name":"Claude","amount":110,"outside":True,"track":False,"parts":1,"paidN":0}],"expenses":[],"seen":[]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2,locale=LOC)
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/2027-01':JAN,'users/u1/fin/rules':RULES})+');'
        def mk(js):
            async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps({'translations':{}} if r.request.url.endswith('/translate') else TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.route("https://www.loja-exemplo.com.br/**", lambda r: r.fulfill(body='<h1>carrinho</h1>',content_type='text/html'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,4,10,0,0))
        await pg.goto("http://127.0.0.1:8773/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(2000)
        for name,val,url in [("Fone Bluetooth","200","https://www.loja-exemplo.com.br/carrinho?id=1"),("Tênis de corrida","450",""),("Notebook","1500","loja-exemplo.com.br/notebook")]:
            await pg.click("[data-add=wish]"); await pg.wait_for_timeout(200)
            await pg.fill("#w-name",name); await pg.fill("input[name=amount]",val); await pg.fill("#w-url",url)
            await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(250)
        print("SUM:", await pg.inner_text("#wSum"))
        print("LIST:\n ", (await pg.inner_text("#wlist")).replace('\n','\n  '))
        hrefs=await pg.eval_on_selector_all("#wlist a.wn","els=>els.map(a=>[a.textContent,a.getAttribute('href'),a.target,a.rel])"); print("links:",hrefs)
        async with ctx.expect_page() as np_:
            await pg.click("#wlist a.wn >> nth=0")
        newp=await np_.value; await newp.wait_for_load_state(); print("abriu:", newp.url); await newp.close()
        # link perigoso
        await pg.click("[data-add=wish]"); await pg.fill("#w-name","Teste"); await pg.fill("input[name=amount]","10"); await pg.fill("#w-url","javascript:alert(1)")
        await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(200); print("erro link:", await pg.inner_text("#ferr")); await pg.click("[data-close]")
        await pg.locator("#wHead").scroll_into_view_if_needed(); await pg.wait_for_timeout(200); await pg.screenshot(path=f"wish_{LOC}.png")
        # comprei
        await pg.click("#wlist [data-edit=wish] >> nth=0"); await pg.wait_for_timeout(250)
        await pg.screenshot(path=f"wish_form_{LOC}.png")
        await pg.click("[data-wbought]"); await pg.wait_for_timeout(300)
        st=await pg.evaluate("firebase.__store")
        print("toast:", await pg.inner_text("#toastT"), "| gasto:", [(e['desc'],e['amount'],e['cat'],e['date']) for e in st['users/u1/fin/2026-12']['expenses'] if e['desc']=='Fone Bluetooth'], "| itens:", [i['name'] for i in st['users/u1/fin/wish']['items']])
        await pg.click("#toastB"); await pg.wait_for_timeout(300); st=await pg.evaluate("firebase.__store")
        print("desfazer -> itens:", [i['name'] for i in st['users/u1/fin/wish']['items']], "| gasto some:", not any(e['desc']=='Fone Bluetooth' for e in st['users/u1/fin/2026-12']['expenses']))
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
