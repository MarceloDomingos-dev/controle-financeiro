import asyncio, datetime, copy
exec(open('/home/claude/test2/of2.py').read().replace('8766','8794').split("async def main():")[0])
import json as J
exec(open('/home/claude/test2/sec/prep.py').read())
D=copy.deepcopy(DOC); D['incomes']=[{"id":"i1","name":"Salário","amount":800,"type":"salario","received":True}]; D['bills']=[]
D['expenses']=[{"id":"e1","amount":190.73,"total":575.73,"cat":"lazer","date":"2026-12-08","desc":"Churrasco","t":1,"grp":"G1","bk":"hv"}]
D['groups']=[{"id":"G1","name":"Churrasco","shares":[{"id":"s1","who":"Diego","v":250,"got":True},{"id":"s2","who":"Laura","v":40,"got":True,"bk":"ha"},{"id":"s3","who":"Paula Nunes","v":95,"got":False}]}]
D['seen']=["hv","ha","hg","hm"]
BK=copy.deepcopy(TX); BK['transactions']=[
 {"h":"hv","date":"2026-12-08","time":"13:02","v":-575.73,"hist":"Pix enviado","name":"Verdemar"},
 {"h":"hm","date":"2026-12-08","time":"12:00","v":250,"hist":"Pix recebido","name":"Helena Mãe"},
 {"h":"hg","date":"2026-12-08","time":"13:15","v":250,"hist":"Pix recebido","name":"Diego Martins"},
 {"h":"ha","date":"2026-12-08","time":"13:18","v":40,"hist":"Pix recebido","name":"Laura Mendes"}]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEED=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D})+');'
        async def gst(route): await route.fulfill(body=SEED if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps(BK), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await prep(ctx)
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:200]))
        await pg.clock.install(time=datetime.datetime(2026,12,9,14,0,0))
        await pg.goto("http://127.0.0.1:8794/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        sh=await pg.evaluate("window.firebase.__store['users/u1/fin/2026-12'].groups[0].shares.map(s=>s.who+':'+(s.bk||'-')+':'+s.got)")
        await pg.click("#bank"); await pg.wait_for_timeout(800)
        t=await pg.evaluate("document.getElementById('sheet').innerText")
        import re; print('partes:',sh); print('conferencia:', ' | '.join(l for l in t.split('\n') if re.search(r'Saldo do banco|A receber|Entra ainda|mais do que|menos do que|Bate|Disponível no app|Sobra pelo banco',l))[:400]); print('erros:',errs)
        await b.close()
asyncio.run(main()); srv.shutdown()
