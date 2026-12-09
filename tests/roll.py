import asyncio,datetime
exec(open('of2.py').read().split("async def main():")[0])
TXJ=json.loads(json.dumps(TX)); TXJ['accounts'][0]['balance']=1500.0
TXJ['transactions']+= [{"h":"pjan1","date":"2027-01-02","v":-50,"hist":"Pix enviado","name":"PADARIA PAO QUENTE"}]
DOC2=json.loads(json.dumps(DOC)); DOC2['bills'].append({"id":"b9","name":"Cartão XP","amount":812.53,"track":True,"parts":1,"paidN":0,"card":True})
DOC2['bills']=[b for b in DOC2['bills'] if not (b['id']=='b7')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC2,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TXJ), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(3000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2027,1,2,10,0,0))
        await pg.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(800)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(4000)
        st=await pg.evaluate("firebase.__store"); j=st.get('users/u1/fin/2027-01')
        print("jan exists:", bool(j))
        if j:
            print("incomes:", [(i['name'],i['amount'],i['received'],i.get('carry')) for i in j['incomes']])
            print("bills:", [(x['name'],x['amount'],x['paidN']) for x in j['bills']], "| expenses:", [(e['desc'],e['amount']) for e in j['expenses']], "| invest:", j['investPct'])
        print("title:", await pg.inner_text("#mtitle"), "| hero:", (await pg.inner_text("#hero")).replace('\n',' | ')[:120])
        print("pend:", await pg.inner_text("#pend") if await pg.is_visible("#pend") else None)
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
