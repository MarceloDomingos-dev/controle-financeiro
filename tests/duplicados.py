import asyncio
exec(open('of2.py').read().replace('8766','8798').split("async def main():")[0])
import json as J, datetime
# Pagamento de conta fixa pelo banco: baixa a parcela e aparece em Gastos só como registro (fx), sem contar de novo. Dados fictícios.
D0={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário","type":"salario","amount":1000,"day":5,"bd":True,"received":True},
            {"id":"man1","name":"Retirada teste","type":"extra","amount":213,"day":17,"received":True}],
 "bills":[{"id":"b6","name":"Barbearia","amount":200,"track":True,"parts":5,"paidN":2}],
 "expenses":[{"id":"e1","amount":30,"cat":"outros","date":"2026-12-17","desc":"Lanche","t":1},
             {"id":"xpcsv1","amount":60.34,"cat":"transp","date":"2026-12-17","desc":"Corrida do cinema","t":1,"bk":"pabc12"}],"seen":["px0"]}
R0={"v":1,"list":[{"key":"out:fulano barbeiro teste","kind":"bill","bill":"Barbearia"},
 {"key":"in:fulano pagador teste","kind":"income","income":"Pagamento teste","type":"outro"},
 {"key":"out:uber","kind":"expense","cat":"transp","desc":"Uber"}]}
TXB={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-17T22:37:58.746Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":900}],"cards":[],"investments":[],
 "transactions":[{"h":"px0","date":"2026-12-03","time":"10:00","v":-40,"hist":"Pix enviado","name":"Fulano Barbeiro Teste"},
  {"h":"pb-80","date":"2026-12-17","time":"18:33","v":-80,"hist":"Pix enviado","name":"Fulano Barbeiro Teste"},
  {"h":"pb-213","date":"2026-12-17","time":"17:19","v":213,"hist":"Pix recebido","name":"Fulano Pagador Teste"},
  {"h":"pb-uber","date":"2026-12-17","time":"00:02","v":-60.34,"hist":"Debito","name":"Uber"}]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0,'users/u1/fin/rules':R0})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TXB), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,17,20,0,0))
        await pg.goto("http://127.0.0.1:8798/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        await pg.click("#bank"); await pg.wait_for_timeout(400)
        await pg.click("#sheet button:has-text('Atualizar')"); await pg.wait_for_timeout(1500)
        d=(await pg.evaluate("firebase.__store"))['users/u1/fin/2026-12']
        print("parcelas:", d['bills'][0]['paidN'], "(esperado 4: Pix de 80 paga duas partes de 40)")
        assert d['bills'][0]['paidN']==4
        inc=[i for i in d['incomes'] if i['amount']==213]
        print("entradas de 213:", [(i['name'],i.get('bk')) for i in inc])
        assert len(inc)==1 and inc[0]['bk']=='pb-213'
        ub=[e for e in d['expenses'] if abs(e['amount']-60.34)<.001]
        print("gastos de 60,34:", [(e['desc'],e.get('bk')) for e in ub])
        assert len(ub)==1 and ub[0]['bk']=='pb-uber'
        print("OK; ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
