import asyncio
exec(open('of2.py').read().replace('8766','8805').split("async def main():")[0])
import json as J, datetime
# Conta que se repete toda semana (ex.: corte de cabelo toda quinta, R$ 40 cada). Dados fictícios.
# Dez/2026 tem 5 quintas (R$ 200); jan/2027 tem 4 (R$ 160).
D0={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário","type":"salario","amount":1000,"day":5,"bd":True,"received":True}],
 "bills":[{"id":"b1","name":"Corte de teste","amount":999,"wk":{"dow":4,"price":40},"track":True,"parts":1,"paidN":2},
          {"id":"b2","name":"Internet teste","amount":100,"track":True,"parts":1,"paidN":0}],
 "expenses":[],"seen":[]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else {"item":{"status":"UPDATED"},"accounts":[],"cards":[],"investments":[],"transactions":[]}), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8805/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        # 1) dezembro: 5 quintas -> R$ 200, 2 de 5 pagos, internet intacta
        await pg.click("[data-tab=mes]"); await pg.wait_for_timeout(500)
        lista=(await pg.inner_text('#clist')).replace('\xa0',' ').replace('\n',' | '); print("LISTA:",lista)
        assert 'Corte de teste' in lista and 'R$ 200,00' in lista and '2 de 5 pagos · R$ 40,00 cada' in lista and 'R$ 100,00' in lista, lista
        d=(await pg.evaluate("firebase.__store"))['users/u1/fin/2026-12']
        # 2) editor: cria conta semanal nova pelo formulário
        await pg.click("[data-add=bill]"); await pg.wait_for_timeout(300)
        await pg.fill("#f-name","Corte novo"); await pg.fill("input[name=amount]","40"); await pg.select_option("#f-wk","4"); await pg.wait_for_timeout(200)
        txt=await pg.inner_text("#amth"); print("rótulo:",txt); assert '5 no mês' in txt
        await pg.evaluate("document.querySelector('#sheet').requestSubmit()"); await pg.wait_for_timeout(800)
        d=(await pg.evaluate("firebase.__store"))['users/u1/fin/2026-12']
        n=[x for x in d['bills'] if x['name']=='Corte novo'][0]; print("novo:",n)
        assert n['amount']==200 and n['parts']==5 and n['wk']=={'dow':4,'price':40}
        # 3) virada: em janeiro/2027 (4 quintas) a conta copiada vale R$ 160 e nada vem pago
        pg2=await ctx.new_page(); pg2.set_default_timeout(4000); pg2.on("pageerror",lambda e: errs.append(str(e)))
        await pg2.clock.install(time=datetime.datetime(2027,1,2,20,0,0))
        await pg2.goto("http://127.0.0.1:8805/index.html"); await pg2.wait_for_timeout(800); await pg2.click("[data-signin]"); await pg2.wait_for_timeout(3500)
        await pg2.click("[data-tab=mes]"); await pg2.wait_for_timeout(500)
        lista=(await pg2.inner_text('#clist')).replace('\xa0',' ').replace('\n',' | '); print("JAN:",lista)
        assert 'Corte de teste' in lista and 'R$ 160,00' in lista and '0 de 4 pagos · R$ 40,00 cada' in lista, lista
        print("OK; ERRS",errs, "CSP:", await pg.evaluate("window.__V||[]")); assert not errs; await b.close()
asyncio.run(main()); srv.shutdown()
