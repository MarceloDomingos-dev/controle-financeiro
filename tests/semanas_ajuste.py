# Orçamento das semanas se ajusta ao que sobrou (dados fictícios): sobra 2000; gastos 200 (sem 1), 300 (sem 2), 50 (semana atual).
import asyncio,sys,json as J,datetime,os,re
exec(open('of2.py').read().replace('8766','8816').rsplit("async def main():",1)[0])
exec(open('/home/claude/test2/sec/prep.py').read())
D={"v":1,"investPct":0,"incomes":[{"id":"s","name":"Salário teste","type":"salario","amount":2000,"day":5,"bd":True,"received":True}],"bills":[],
 "expenses":[{"id":"e1","amount":200,"cat":"outros","date":"2026-12-02","desc":"a","t":1},{"id":"e2","amount":300,"cat":"outros","date":"2026-12-08","desc":"b","t":2},{"id":"e3","amount":50,"cat":"outros","date":"2026-12-15","desc":"c","t":3}],"seen":[]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {})); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D})+');'
        await prep(ctx)
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,17,10,0,0))
        await pg.goto("http://127.0.0.1:8816/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
        await pg.click(".tabs [data-tab=graf]"); await pg.wait_for_timeout(500)
        rows=await pg.evaluate("[...document.querySelectorAll('#weeks .wrow .wv')].map(e=>e.textContent)")
        print(rows)
        norm=lambda t:re.sub(r'\s+',' ',t).replace('\xa0',' ')
        want=['R$ 200,00 / R$ 387,10','R$ 300,00 / R$ 451,61','R$ 50,00 / R$ 583,33','R$ 0,00 / R$ 583,33','R$ 0,00 / R$ 333,33']
        ok=[norm(a)==w for a,w in zip(rows,want)] and len(rows)==5 and all(norm(a)==w for a,w in zip(rows,want))
        print('semanas ajustadas:',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
