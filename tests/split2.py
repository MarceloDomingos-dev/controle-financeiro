import asyncio
exec(open('of2.py').read().replace('8766','8786').split("async def main():")[0])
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
D0['expenses']+=[{'id':'v1','amount':480,'cat':'lazer','date':'2026-12-04','desc':'Verdemar','t':11,'bk':'pV1','time':'13:02'},{'id':'v2','amount':51.73,'cat':'lazer','date':'2026-12-04','desc':'Supermercado','t':12,'bk':'pV2','time':'13:14'},{'id':'v3','amount':44,'cat':'lazer','date':'2026-12-04','desc':'Sorveteria','t':13,'bk':'pV3','time':'13:23'}]
D0['expenses'].append({"id":"x4c","amount":0.04,"cat":"sofia","date":"2026-12-03","desc":"Pix para a Sofia","t":5,"bk":"old3"})

import copy
STAGE=[TXB]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0,'users/u1/fin/rules':R0})+');'
        BOX=[SEEDJS]
        def mk():
            async def gst(route): await route.fulfill(body=BOX[0] if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk())
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else STAGE[0]), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        import datetime; await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8786/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        bank=lambda: pg.inner_text("#bank")
        print("ANTES banco:", (await bank()).replace('\n',' | ')[-60:])
        hero0=(await pg.inner_text("#hero")).replace('\n',' | ')[:70]; print("ANTES anel:",hero0)
        await pg.click(".tabs [data-tab=gastos]"); await pg.wait_for_timeout(300)
        await pg.locator("[data-edit=expense][data-id=v1]:visible").first.click(); await pg.wait_for_timeout(300)
        await pg.click("label[for=f-split]"); await pg.wait_for_timeout(150)
        await pg.fill("#f-gname","Churrasco")
        print("CHIPS:", await pg.inner_text("#gxList"))
        await pg.click("[data-gx=v2]"); await pg.click("[data-gx=v3]")
        r=pg.locator("#sRows .srow").nth(0); await r.locator("[name=sw]").fill("Diego"); await r.locator("[name=sv]").fill("250"); await r.locator("[name=sg]").check()
        await pg.click("#sAdd"); r=pg.locator("#sRows .srow").nth(1); await r.locator("[name=sw]").fill("Laura"); await r.locator("[name=sv]").fill("40"); await r.locator("[name=sg]").check()
        await pg.click("#sAdd"); r=pg.locator("#sRows .srow").nth(2); await r.locator("[name=sw]").fill("Paula Nunes"); await r.locator("[name=sv]").fill("95")
        print("RESUMO:", await pg.inner_text("#sSum"))
        await pg.screenshot(path="/home/claude/test2/split2_form.png",full_page=False)
        await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(500)
        st=await pg.evaluate("firebase.__store"); d=st['users/u1/fin/2026-12']
        print("ITENS:", [(e['desc'],e['amount'],e.get('total'),e.get('grp','')[:5]) for e in d['expenses'] if e['id'] in ('v1','v2','v3')])
        print("GRUPOS:", [(g['name'],[(x['who'],x['v'],x['got']) for x in g['shares']]) for g in d['groups']])
        print("LISTA:", (await pg.inner_text("#elist") if await pg.is_visible("#elist") else (await pg.inner_text("#gastos")))[:400].replace(chr(10),' | '))
        await pg.screenshot(path="/home/claude/test2/split2_list.png")
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(300)
        print("DIVISOES:", (await pg.inner_text("#arWrap")).replace(chr(10),' | '))
        await pg.locator("#arWrap").scroll_into_view_if_needed(); await pg.screenshot(path="/home/claude/test2/div_mes.png")
        await pg.click("#arList .dvh"); await pg.wait_for_timeout(300); print("ABRIU:", (await pg.inner_text("#sheet h3")), await pg.input_value("#f-desc"))
        await pg.click("#sheet [data-close]"); await pg.wait_for_timeout(200)
        await pg.click(".tabs [data-tab=gastos]"); await pg.wait_for_timeout(300)
        # editar o sorvete e tirar da divisão
        await pg.locator("[data-edit=expense][data-id=v3]:visible").first.click(); await pg.wait_for_timeout(300)
        print("EDIT V3 split on?", await pg.is_checked("#f-split"), "| resumo:", await pg.inner_text("#sSum"))
        await pg.click("label[for=f-split]"); await pg.click("#sheet button[type=submit]"); await pg.wait_for_timeout(400)
        st=await pg.evaluate("firebase.__store"); d=st['users/u1/fin/2026-12']
        print("APOS TIRAR V3:", [(e['desc'],e['amount'],e.get('total'),bool(e.get('grp'))) for e in d['expenses'] if e['id'] in ('v1','v2','v3')])
        print("ERRS",errs); await b.close(); return
        # banco traz os três lançamentos
        T2=copy.deepcopy(TXB); T2['accounts'][0]['balance']=round(TXB['accounts'][0]['balance']-575.73+290+95,2)
        T2['transactions']+= [{"h":"pCHU","date":"2026-12-04","time":"19:10","v":-575.73,"hist":"Compra no débito","name":"Compra no débito - Supermercado X","raw":"Compra no débito - Supermercado X"},
                              {"h":"pGUI","date":"2026-12-04","time":"19:40","v":290,"hist":"Pix recebido","name":"GUILHERME COUTO REIS","doc":"CPF"},
                              {"h":"pSOF","date":"2026-12-05","time":"09:00","v":95,"hist":"Pix recebido","name":"SOFIA OUTRA SILVA","doc":"CPF"}]
        T2['item']['lastUpdatedAt']="2026-12-05T12:00:00.000Z"; STAGE[0]=T2
        await pg.clock.fast_forward("05:00:00"); await pg.evaluate("localStorage.setItem('fin:lastSync','0')")
        st=await pg.evaluate("firebase.__store"); BOX[0]=FAKE+';Object.assign(window.firebase.__store,'+J.dumps(st)+');'
        await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.is_visible("[data-signin]"): await pg.click("[data-signin]")
        await pg.wait_for_timeout(4500)
        st=await pg.evaluate("firebase.__store"); d=st['users/u1/fin/2026-12']
        ch=[e for e in d['expenses'] if e['desc']=='Churrasco'][0]; print('APOS BANCO:', ch['amount'], ch.get('bk'), d.get('groups'))
        print("rendas:", [(i['name'],i['amount']) for i in d['incomes']])
        print("gastos novos?", [e['desc'] for e in d['expenses'] if e.get('bk') in ('pCHU',)])
        await pg.click(".tabs [data-tab=home]") if await pg.is_visible(".tabs [data-tab=home]") else None
        print("APOS banco card:", (await bank()).replace('\n',' | ')[-70:])
        print("pendentes:", await pg.inner_text("#pend") if await pg.is_visible("#pend") else None)
        if await pg.is_visible("#pend"):
            await pg.click("#pend"); await pg.wait_for_timeout(300); print("FILA:", (await pg.inner_text("#sheet")).replace(chr(10),' | ')[:300]); await pg.screenshot(path="/home/claude/test2/split_q.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
