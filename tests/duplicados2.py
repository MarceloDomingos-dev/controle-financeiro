import asyncio
exec(open('of2.py').read().replace('8766','8797').split("async def main():")[0])
import json as J, datetime
# Gasto digitado à mão é ligado ao lançamento do banco (id, hora e nome original), sem criar gasto novo. Dados fictícios.
D0={"v":1,"investPct":0,"incomes":[{"id":"i1","name":"Pix da Maria","type":"extra","amount":30,"day":17,"received":True}],"bills":[],
 "expenses":[{"id":"m1","amount":25.9,"cat":"transp","date":"2026-12-17","desc":"Uber a caminho","t":1},
             {"id":"m2","amount":30,"cat":"outros","date":"2026-12-17","desc":"Padaria","t":1},
             {"id":"m3","amount":30,"cat":"transp","date":"2026-12-16","desc":"Uber volta","t":1},
             {"id":"m4","amount":5,"cat":"outros","date":"2026-12-17","desc":"Pix Paulo","t":1}],"seen":["px0"]}
R0={"v":1,"list":[]}
TXB={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-17T22:37:58.746Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":900}],"cards":[],"investments":[],
 "transactions":[{"h":"px0","date":"2026-12-03","time":"10:00","v":-40,"hist":"Debito","name":"Loja Antiga"},
  {"h":"pb-u1","date":"2026-12-17","time":"18:33","v":-25.9,"hist":"Debito","name":"Uber *Trip"},
  {"h":"pb-u2","date":"2026-12-17","time":"09:10","v":-30,"hist":"Debito","name":"Uber *Trip"},
  {"h":"pb-s","date":"2026-12-18","time":"12:40","v":30,"hist":"Pix recebido","name":"Maria Teste"},
  {"h":"pb-d","date":"2026-12-17","time":"11:29","v":-5,"hist":"Pix enviado","name":"Paulo Teste"}]}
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
        await pg.goto("http://127.0.0.1:8797/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        await pg.click("#bank"); await pg.wait_for_timeout(400)
        await pg.click("#sheet button:has-text('Atualizar')"); await pg.wait_for_timeout(1500)
        d=(await pg.evaluate("firebase.__store"))['users/u1/fin/2026-12']
        E={e['id']:e for e in d['expenses']}
        print({k:(v.get('desc'),v.get('bk'),v.get('bn'),v.get('time')) for k,v in E.items()}, len(d['expenses']))
        assert len(d['expenses'])==4, "não pode criar gasto novo"
        assert E['m1']['bk']=='pb-u1' and E['m1']['time']=='18:33' and E['m1']['desc']=='Uber a caminho' and E['m1']['bn']=='Uber *Trip'
        assert E['m3']['bk']=='pb-u2' and E['m3']['time']=='09:10', "o de 30 liga ao Uber (nome parecido), não à Padaria"
        assert 'bk' not in E['m2'], "Padaria fica sem ligação"
        assert E['m4']['bk']=='pb-d' and E['m4']['time']=='11:29'
        assert len(d['incomes'])==1 and d['incomes'][0]['bk']=='pb-s' and d['incomes'][0]['name']=='Pix da Maria'
        print("OK; ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
