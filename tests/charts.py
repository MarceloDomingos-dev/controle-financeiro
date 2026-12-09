import asyncio
exec(open('of2.py').read().replace('8766','8782').split("async def main():")[0])
import json as J
D0={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário do estágio","type":"salario","amount":800,"day":5,"bd":True,"received":False},{"id":"ext","name":"Saldo que veio de novembro","type":"extra","amount":1743.12,"received":True},{"id":"inter-1201-mesada","name":"Mesada","type":"mesada","amount":260,"day":1,"received":True}],
 "bills":[{"id":"b2","name":"Spotify","amount":31.9,"day":3,"track":True,"parts":1,"paidN":1},{"id":"b6","name":"Barbearia","amount":160,"track":True,"parts":4,"paidN":1},{"id":"b7","name":"Cartão XP","amount":812.53,"day":5,"bd":True,"track":True,"parts":1,"paidN":1,"man":1,"card":True}],
 "expenses":[{"id":"inter-1201-formatura","amount":520,"cat":"lazer","date":"2026-12-01","desc":"Ingresso da formatura","t":1},{"id":"inter-1201-uber","amount":15,"cat":"transp","date":"2026-12-01","desc":"Uber – culto ecumênico","t":2},{"id":"inter-1202-mkt","amount":100.32,"cat":"presente","date":"2026-12-02","desc":"Presente pro irmão da Sofia","t":3},{"id":"inter-1203-uber","amount":10,"cat":"sofia","date":"2026-12-03","desc":"Taxa de entrega – celular da Sofia","t":4}],
 "seen":[]}
R0={"v":1,"list":[{"key":"in:druidas claudio marinho","kind":"income","income":"Mesada","type":"mesada"},{"key":"out:ebanx instituicao de pagamentos ltda","kind":"bill","bill":"Spotify"},{"key":"out:luiz claudio lomasso junior","kind":"bill","bill":"Barbearia"},{"key":"hist:aplicacao","kind":"ignore"},{"key":"hist:resgate","kind":"ignore"},
 {"key":"out:monica regina rodrigues dos santos","kind":"expense","cat":"outros","desc":"Pix para a mãe"},{"key":"in:larissa maria de oliveira moura","kind":"income","income":"Salário do estágio","type":"salario"},
 {"key":"out:compra no debito - uber uber *trip help.usao paulo bra","kind":"expense","cat":"sofia"},{"key":"in:estorno - compra cartao","kind":"ignore"}]}
U="Compra no débito - Uber Uber *trip Help.usao Paulo    Bra"
TXS=[("e1","2026-12-04",11.62,"Entrada","Estorno - Compra cartão"),("u1","2026-12-04",-12.8,"Saída",U),("e2","2026-12-04",20.71,"Entrada","Estorno - Compra cartão"),("u2","2026-12-04",-11.62,"Saída",U),("u3","2026-12-04",-20.71,"Saída",U),("e3","2026-12-04",4.98,"Entrada","Estorno - Compra cartão"),("u4","2026-12-04",-4.98,"Saída",U),("u5","2026-12-04",-20.34,"Saída",U),
 ("m1","2026-12-04",-812.53,"Pix enviado","Helena Prado Costa"),("s1","2026-12-04",800,"Pix recebido","69.667.809 LARISSA MARIA DE OLIVEIRA MOURA")]
TXB={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-04T22:37:58.746Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":1240.19},],"cards":[],"investments":[],
 "transactions":[{"h":h,"date":d,"v":v,"hist":hi,"name":n} for h,d,v,hi,n in TXS]+[{"h":"old"+str(i),"date":d,"v":v,"hist":"Pix enviado" if v<0 else "Pix recebido","name":n} for i,(d,v,n) in enumerate([("2026-12-03",-40,"Rafael Teixeira Lima"),("2026-12-03",-10,"67.547.584 NAYARA ROMAGNOLI LUNARDI SERIO"),("2026-12-03",-31.9,"EBANX INSTITUICAO DE PAGAMENTOS LTDA"),("2026-12-03",-0.04,"Clara Souza Ribeiro"),("2026-12-02",-100.32,"MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA"),("2026-12-01",-520,"Otavio Augustus Moura Oliveira"),("2026-12-01",-15,"Bruno Alves Pereira"),("2026-12-01",260,"Druidas Claudio Marinho"),("2026-11-27",-143.65,"MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA")])]}
# os lançamentos antigos já estavam no app
OLDSEEN=["old"+str(i) for i in range(9)]
D0['seen']=OLDSEEN
D0['expenses'].append({"id":"x4c","amount":0.04,"cat":"sofia","date":"2026-12-03","desc":"Pix para a Sofia","t":5,"bk":"old3"})
NOV={"v":1,"investPct":30,"incomes":[{"id":"s","name":"Salário","type":"salario","amount":800,"received":True},{"id":"m","name":"Mesada","type":"mesada","amount":260,"received":True},{"id":"c","name":"Saldo que veio de outubro","type":"extra","amount":1500,"received":True}],
 "bills":[{"id":"b","name":"Spotify","amount":31.9,"track":True,"parts":1,"paidN":1}],"expenses":[{"id":"n1","amount":300,"cat":"alim","date":"2026-11-10","desc":"Mercado","t":1},{"id":"n2","amount":900,"cat":"compras","date":"2026-11-20","desc":"Tênis","t":2}],"seen":[]}
OCT={"v":1,"investPct":30,"incomes":[{"id":"s","name":"Salário","type":"salario","amount":800,"received":True}],"bills":[{"id":"b","name":"Spotify","amount":31.9,"track":True,"parts":1,"paidN":1}],
 "expenses":[{"id":"o1","amount":700,"cat":"lazer","date":"2026-10-12","desc":"Show","t":1}],"seen":[]}
async def run(p,loc,W,H,tag):
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":W,"height":H},locale=loc,has_touch=W<600,is_mobile=W<600)
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0,'users/u1/fin/2026-11':NOV,'users/u1/fin/2026-10':OCT,'users/u1/fin/rules':R0})+');'
        def mk(js):
            async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TXB), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        import datetime; await pg.clock.install(time=datetime.datetime(2026,12,6,2,0,0))
        await pg.goto("http://127.0.0.1:8782/index.html"+("?lang=en" if loc.startswith('en') else "")); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        st=await pg.evaluate("firebase.__store"); d=st['users/u1/fin/2026-12']
        print(tag,"gastos:", [(e['desc'][:30],e['amount'],e['cat']) for e in d['expenses']])
        if W<1000: await pg.click(".tabs [data-tab=graf]"); await pg.wait_for_timeout(300)
        ro=lambda i: pg.inner_text(i)
        print(tag,"DEFAULT day:", (await ro('#dayRo')).replace('\n',' | '))
        print(tag,"DEFAULT cum:", (await ro('#cumRo')).replace('\n',' | '))
        print(tag,"DEFAULT mon:", (await ro('#monRo')).replace('\n',' | '))
        bx=await pg.locator('#dayBox').bounding_box()
        await pg.locator('#dayBox').scroll_into_view_if_needed()
        bx=await pg.locator('#dayBox').bounding_box()
        # arrasta do dia 1 até o dia 4 (eventos de ponteiro)
        x0=bx['x']+54+ (bx['width']-64)*(0.5/31); y=bx['y']+bx['height']/2
        await pg.mouse.move(x0,y); await pg.mouse.down(); 
        for d in [1,2,3,4]:
            await pg.mouse.move(bx['x']+54+(bx['width']-64)*((d-.5)/31),y); await pg.wait_for_timeout(60)
            print(tag," drag day",d,":", (await ro('#dayRo')).replace('\n',' | '))
        await pg.mouse.up()
        await pg.screenshot(path=f"/home/claude/test2/ch_{tag}_days.png",clip={"x":0,"y":max(bx['y']-140,0),"width":W,"height":bx['height']+160})
        await pg.mouse.move(bx['x']+54+(bx['width']-64)*((20-.5)/31),y); await pg.mouse.down(); await pg.mouse.up()
        print(tag," future day 20:", (await ro('#dayRo')).replace('\n',' | '))
        cb=await pg.locator('#cumBox').bounding_box()
        await pg.locator('#cumBox').scroll_into_view_if_needed(); cb=await pg.locator('#cumBox').bounding_box()
        await pg.mouse.move(cb['x']+54+(cb['width']-64)*(2/31),cb['y']+cb['height']/2); await pg.mouse.down(); await pg.mouse.up()
        print(tag," cum day2:", (await ro('#cumRo')).replace('\n',' | '))
        await pg.screenshot(path=f"/home/claude/test2/ch_{tag}_cum.png",clip={"x":0,"y":max(cb['y']-140,0),"width":W,"height":cb['height']+160})
        await pg.locator('#monBox').scroll_into_view_if_needed(); mb=await pg.locator('#monSc').bounding_box()
        sl=await pg.evaluate("document.getElementById('monSc').scrollLeft"); sw=await pg.evaluate("[document.getElementById('monSc').scrollWidth,document.getElementById('monSc').clientWidth]")
        print(tag," mons scroll", sl, sw)
        await pg.mouse.click(mb['x']+mb['width']-sw[1]+10+ (sw[1]/ (4 if W<520 else 7))*0.5 if False else mb['x']+20, mb['y']+mb['height']/2)
        await pg.wait_for_timeout(100)
        print(tag," mon tap:", (await ro('#monRo')).replace('\n',' | '))
        await pg.screenshot(path=f"/home/claude/test2/ch_{tag}_mons.png",clip={"x":0,"y":max(mb['y']-150,0),"width":W,"height":mb['height']+170})
        await pg.locator('#donut').scroll_into_view_if_needed(); db=await pg.locator('#donut').bounding_box()
        await pg.mouse.click(db['x']+db['width']*0.5, db['y']+db['height']*0.06); await pg.wait_for_timeout(100)
        print(tag," donut:", (await ro('#donut')).replace('\n',' | '))
        await pg.screenshot(path=f"/home/claude/test2/ch_{tag}_donut.png",clip={"x":0,"y":max(db['y']-80,0),"width":W,"height":db['height']+120})
        await pg.click('#distBar i >> nth=0'); await pg.wait_for_timeout(100)
        print(tag," dist on:", await pg.evaluate("[...document.querySelectorAll('#distRows .drow.on')].map(x=>x.innerText.replace(/\\n/g,' '))"))
        print(tag,"ERRS",errs); await b.close()
async def main():
    async with async_playwright() as p:
        await run(p,'pt-BR',393,852,'pt')
        await run(p,'en-US',393,852,'en')
        await run(p,'pt-BR',1280,900,'desk')

asyncio.run(main())
