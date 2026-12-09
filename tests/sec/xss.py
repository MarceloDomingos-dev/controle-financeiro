import asyncio, sys, copy, datetime
exec(open('/home/claude/test2/of2.py').read().replace('8766','8791').split("async def main():")[0])
import json as J
exec(open('/home/claude/test2/sec/prep.py').read())
LOC = sys.argv[1] if len(sys.argv)>1 else 'pt-BR'
P = lambda tag: f'{tag}"\'><img src=x onerror="window.__X=(window.__X||[]).concat(\'{tag}\')"><svg onload="window.__X=(window.__X||[]).concat(\'{tag}s\')"></svg>'
D=copy.deepcopy(DOC)
for i,x in enumerate(D['incomes']): x['name']=P('inc'+str(i)); 
D['incomes'][0]['type']=P('inctype')
for i,x in enumerate(D['bills']): x['name']=P('bill'+str(i))
D['expenses']=[{"id":P('eid'),"amount":12.5,"cat":"lazer","date":"2026-12-03","desc":P('edesc'),"t":1,"time":P('etime')},
 {"id":"e2","amount":30,"cat":P('ecat'),"date":"2026-12-02","desc":"normal","t":2,"bk":P('ebk')},
 {"id":"g1","amount":10,"total":30,"cat":"lazer","date":"2026-12-03","desc":P('gdesc'),"t":3,"grp":"G1"}]
D['groups']=[{"id":"G1","name":P('gname'),"shares":[{"id":"s1","who":P('gwho'),"v":20,"got":False}]}]
D['seen']=[]
R={"v":1,"list":[{"key":P('rkey'),"kind":"expense","cat":"lazer","desc":P('rdesc')}]}
BK=copy.deepcopy(TX)
BK['item']['connector']={"name":P('conn'),"imageUrl":'x" onerror="window.__X=(window.__X||[]).concat(\'img\')',"primaryColor":'red;background:url(javascript:alert(1))'}
BK['item']['error']=P('ierr')
BK['accounts'][0]['name']=P('acc'); BK['accounts'][0]['subtype']=P('accsub')
BK['cards']=[{"name":P('card'),"balance":10,"limit":100,"available":90,"due":P('due')}]
BK['investments']=[{"name":P('inv'),"type":P('invt'),"balance":5}]
BK['transactions']=[{"h":P('th'),"date":"2026-12-03","time":"10:00","v":-7.5,"hist":P('thist'),"name":P('tname'),"raw":P('traw'),"merchant":P('tmer'),"doc":P('tdoc'),"pcat":P('tpcat')},
 {"h":"t2","date":"2026-12-03","time":P('ttime'),"v":3,"hist":"Pix recebido","name":P('tname2'),"raw":P('traw2')}]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale=LOC)
        SEED=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/rules':R})+');'
        async def gst(route): await route.fulfill(body=SEED if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        def wk(r):
            if r.request.url.endswith('/translate'):
                body=json.loads(r.request.post_data or '{}'); tr={t:P('tr') for t in body.get('texts',[])}
                return r.fulfill(status=200, body=J.dumps({'translations':tr}), content_type='application/json', headers={'access-control-allow-origin':'*'})
            return r.fulfill(status=200, body=J.dumps(BK), content_type='application/json', headers={'access-control-allow-origin':'*'})
        await ctx.route("https://fake-worker.test/**", wk)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await prep(ctx)
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(3000); pg.on("pageerror",lambda e: errs.append(str(e)[:200]))
        await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8791/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(4000)
        async def probe(where):
            await pg.wait_for_timeout(250)
            x=await pg.evaluate("[window.__X||[], document.querySelectorAll('[onerror],[onload]').length, document.querySelectorAll('img[src=x]').length]")
            t=await pg.evaluate("document.body.innerText"); import re as _r; tags=sorted(set(_r.findall(r"([a-z0-9]+)\"'><img", t)))
            print(f"{where:28s} visiveis={tags} executou={sorted(set(x[0]))} atributos_injetados={x[1]} img_x={x[2]}")
        async def tryclick(sel):
            try:
                loc=pg.locator(sel+":visible").first
                if await loc.count(): await loc.click(); return True
            except Exception as e: print('  (falhou clicar', sel, str(e)[:80],')')
            return False
        async def close():
            for s in ["#sheet [data-close]", "[data-close]"]:
                if await tryclick(s): await pg.wait_for_timeout(200); return
        await probe('inicio')
        if await tryclick('#bank'): await probe('folha do banco'); await close()
        if await tryclick('#pend'): await probe('fila de importacao')
        for k in range(3):
            if await tryclick('#sheet .chip, #sheet .cat'): await probe('fila escolha '+str(k))
        await close()
        for tab in ['gastos','mes','graf','home']:
            if await tryclick(f".tabs [data-tab={tab}]"): await probe('aba '+tab)
            if tab=='gastos':
                if await tryclick("[data-edit=expense]"): await probe('editar gasto'); await close()
                if await tryclick("[data-edit=expense][data-id=g1]"): await probe('editar gasto dividido'); await close()
            if tab=='mes':
                if await tryclick("#arList .dvh"): await probe('divisao aberta'); await close()
                for s in ["[data-edit=income]","[data-edit=bill]"]:
                    if await tryclick(s): await probe('editar '+s); await close()
        print("ERROS JS:", errs[:5]); print("VIOLACOES CSP:", await pg.evaluate("window.__V"))
        await b.close()
asyncio.run(main()); srv.shutdown()
