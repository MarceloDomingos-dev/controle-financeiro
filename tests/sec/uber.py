# Corrida de Uber cancelada: cobrança no débito, outra cobrança por Pix e devolução parcial por Pix.
# Esperado: a devolução abate a corrida (não vira renda) e o que sobra é o que de fato saiu. Dados fictícios.
import asyncio, datetime, copy
exec(open('/home/claude/test2/of2.py').read().replace('8766','8795').split("async def main():")[0])
import json as J
exec(open('/home/claude/test2/sec/prep.py').read())
D=copy.deepcopy(DOC); D['incomes']=[{"id":"i1","name":"Salário","amount":800,"type":"salario","received":True}]; D['bills']=[]; D['expenses']=[]; D['groups']=[]; D['seen']=[]
RULES={"v":1,"list":[{"key":"out:compra no debito - uber","kind":"expense","cat":"transp","desc":"Uber"},{"key":"out:uber do brasil tecnologia ltda","kind":"expense","cat":"transp","desc":"Uber"}]}
BK=copy.deepcopy(TX); BK['transactions']=[
 {"h":"u1","date":"2026-12-10","time":"15:00","v":-21.97,"hist":"Saída","name":"Compra no débito - Uber Uber *trip Help.usao Paulo    Bra","raw":"Compra no débito - Uber Uber *trip Help.usao Paulo    Bra"},
 {"h":"u2","date":"2026-12-10","time":"15:20","v":-25.77,"hist":"Pix enviado","name":"Uber Do Brasil Tecnologia Ltda","doc":"CNPJ"},
 {"h":"u3","date":"2026-12-10","time":"15:30","v":21.31,"hist":"Pix enviado devolvido","name":"Uber Do Brasil Tecnologia Ltda","doc":"CNPJ"}]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEED=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEED if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps(BK), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await prep(ctx)
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:200]))
        await pg.clock.install(time=datetime.datetime(2026,12,11,14,0,0))
        await pg.goto("http://127.0.0.1:8795/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        d=await pg.evaluate("window.firebase.__store['users/u1/fin/2026-12']")
        ex=[(e['desc'],round(e['amount'],2)) for e in d['expenses']]; inc=[i['name'] for i in d['incomes']]
        tot=round(sum(a for _,a in ex),2)
        print('gastos:',ex,'total:',tot,'rendas:',inc,'erros:',errs)
        assert tot==26.43, tot
        assert sorted(a for _,a in ex)==[4.46,21.97], ex
        assert inc==['Salário'], inc
        print('OK uber')
        await b.close()
asyncio.run(main()); srv.shutdown()
