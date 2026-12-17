import asyncio,datetime,sys
exec(open('of2.py').read().replace('8766','8777').split("async def main():")[0])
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
        await pg.goto("http://127.0.0.1:8777/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(2000)
        print("antes:", await pg.inner_text("#hV"), "|", (await pg.inner_text("#tiles")).replace("\n"," "))
        await pg.click("[data-add=res]"); await pg.wait_for_timeout(200)
        await pg.fill("input[name=amount]","500"); await pg.fill("#r-name","Conta do dia 29"); await pg.fill("#r-date","2026-12-29")
        await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(300)
        print("depois:", await pg.inner_text("#hV"), "|", (await pg.inner_text("#tiles")).replace("\n"," ")); print("LISTA:", (await pg.inner_text("#reslist")).replace('\n',' | '))
        st=await pg.evaluate("firebase.__store"); print("doc:", st['users/u1/fin/2026-12']['reserves'])
        await pg.click("[data-tab=graf]"); await pg.wait_for_timeout(400); print("graf:", (lambda t:t[t.find("Semanas"):][:700])((await pg.inner_text("#graf")).replace("\n"," "))); await pg.click("[data-tab=home]"); await pg.wait_for_timeout(300)
        await pg.click("#reslist [data-edit=res]"); await pg.wait_for_timeout(250)
        await pg.fill("input[name=amount]","300"); await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(300)
        print("editado:", await pg.inner_text("#hV"))
        await pg.click("#reslist [data-edit=res]"); await pg.click("[data-rrel]"); await pg.wait_for_timeout(300)
        print("liberado:", await pg.inner_text("#hV"), "| lista:", (await pg.inner_text("#reslist")).replace('\n',' | '))
        await pg.click("#toastB"); await pg.wait_for_timeout(300); print("desfeito:", await pg.inner_text("#hV"))
        await pg.screenshot(path="reserva.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
