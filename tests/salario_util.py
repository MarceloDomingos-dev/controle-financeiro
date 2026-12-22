import asyncio
exec(open('of2.py').read().replace('8766','8798').split("async def main():")[0])
import json as J, datetime
D0={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário","type":"salario","amount":1000,"received":False},{"id":"ext","name":"Bico","type":"extra","amount":50,"day":10,"received":False}],
 "bills":[],"expenses":[],"seen":[]}
D1={"v":1,"investPct":0,"incomes":[{"id":"sal","name":"Salário","type":"salario","amount":1000,"received":True}],"bills":[],"expenses":[],"seen":[]}
TXB={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-04T22:37:58.746Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":900}],"cards":[],"investments":[],"transactions":[]}
# Salário sem dia definido cai no 5º dia útil (segunda a sexta, sem feriados nacionais). Dados fictícios.
# Dez/2026: 1,2,3,4 e 7 -> dia 7 (sábado dia 5 não conta). Nov/2026: dia 2 é feriado -> 3,4,5,6 e 9 -> dia 9.
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0,'users/u1/fin/2026-11':D1})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TXB), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8798/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        t=(await pg.evaluate("document.querySelector('#renda').textContent")).replace('\xa0',' ')
        t2=(await pg.evaluate("document.querySelector('#resumo').textContent")).replace('\xa0',' ')
        print(t[:300]); print(t2[:300])
        assert 'dia 7 (5º dia útil)' in t and 'dia 10' in t
        assert 'Salário · dia 7 (5º dia útil)' in t2
        d=(await pg.evaluate("firebase.__store"))
        print("OK; ERRS",errs)
        assert not errs
        await b.close()
asyncio.run(main()); srv.shutdown()
