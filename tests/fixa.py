import asyncio
exec(open('of2.py').read().replace('8766','8797').split("async def main():")[0])
import json as J, datetime
# Pagamento de conta fixa pelo banco: baixa a parcela e aparece em Gastos só como registro (fx), sem contar de novo. Dados fictícios.
D0={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário","type":"salario","amount":1000,"day":5,"bd":True,"received":True}],
 "bills":[{"id":"b6","name":"Barbearia","amount":160,"track":True,"parts":4,"paidN":1}],
 "expenses":[{"id":"e1","amount":30,"cat":"outros","date":"2026-12-02","desc":"Lanche","t":1}],"seen":["px0"]}
R0={"v":1,"list":[{"key":"out:fulano barbeiro teste","kind":"bill","bill":"Barbearia"}]}
TXB={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-04T22:37:58.746Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":900}],"cards":[],"investments":[],
 "transactions":[{"h":"px0","date":"2026-12-03","time":"10:00","v":-40,"hist":"Pix enviado","name":"Fulano Barbeiro Teste"},{"h":"px1","date":"2026-12-04","time":"15:32","v":-40,"hist":"Pix enviado","name":"Fulano Barbeiro Teste"}]}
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
        await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8797/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        await pg.click("#bank"); await pg.wait_for_timeout(400)
        await pg.click("#sheet button:has-text('Atualizar')"); await pg.wait_for_timeout(1500)
        d=(await pg.evaluate("firebase.__store"))['users/u1/fin/2026-12']
        fx=[e for e in d['expenses'] if e.get('fx')]
        print("parcelas:", d['bills'][0]['paidN'], "(esperado 2)")
        print("fx:", [(e['desc'],e['amount'],e['bk']) for e in fx])
        assert d['bills'][0]['paidN']==2 and sorted(e['bk'] for e in fx)==['px0','px1'] and all(e['amount']==40 for e in fx)
        await pg.click("#sheet button:has-text('Fechar')"); await pg.wait_for_timeout(300)
        await pg.click("[data-tab=gastos], nav [data-tab=gastos]"); await pg.wait_for_timeout(500)
        lista=(await pg.inner_text('#glist')).replace('\n',' | '); resumo=await pg.inner_text('#gSum')
        print("LISTA:", lista[:300]); print("RESUMO:", resumo)
        assert 'Barbearia' in lista and 'já descontado na conta fixa' in lista and 'R$ 30,00 · 3 gastos' in resumo.replace('\xa0',' ')
        print("OK; ERRS",errs, "CSP:", await pg.evaluate("window.__V||[]")); await b.close()
asyncio.run(main()); srv.shutdown()
