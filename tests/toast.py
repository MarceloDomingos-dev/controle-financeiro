import asyncio
exec(open('of2.py').read().replace('8766','8787').split("async def main():")[0])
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
 "transactions":[{"h":h,"date":d,"v":v,"hist":hi,"name":n,"time":"15:%02d"%i} for i,_ in [(0,0)] for h,d,v,hi,n in []]+[{"h":h,"date":d,"v":v,"hist":hi,"name":n,"time":"15:32"} for h,d,v,hi,n in TXS]+[{"h":"old"+str(i),"date":d,"v":v,"hist":"Pix enviado" if v<0 else "Pix recebido","name":n} for i,(d,v,n) in enumerate([("2026-12-03",-40,"Rafael Teixeira Lima"),("2026-12-03",-10,"67.547.584 NAYARA ROMAGNOLI LUNARDI SERIO"),("2026-12-03",-31.9,"EBANX INSTITUICAO DE PAGAMENTOS LTDA"),("2026-12-03",-0.04,"Clara Souza Ribeiro"),("2026-12-02",-100.32,"MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA"),("2026-12-01",-520,"Otavio Augustus Moura Oliveira"),("2026-12-01",-15,"Bruno Alves Pereira"),("2026-12-01",260,"Druidas Claudio Marinho"),("2026-11-27",-143.65,"MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA")])]}
# os lançamentos antigos já estavam no app
OLDSEEN=["old"+str(i) for i in range(9)]
D0['seen']=OLDSEEN+['pTAXA']
D0['expenses'].append({'id':'mtx','amount':10,'cat':'sofia','date':'2026-12-03','desc':'Taxa de entrega teste','t':5})
TXB['transactions'].append({'h':'pTAXA','date':'2026-12-03','time':'20:15','v':-10,'hist':'Pix enviado','name':'LOJA X LTDA','doc':'CNPJ'})
D0['expenses'].append({"id":"x4c","amount":0.04,"cat":"sofia","date":"2026-12-03","desc":"Pix para a Sofia","t":5,"bk":"old3"})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D0,'users/u1/fin/rules':R0})+');'
        def mk(js):
            async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TXB), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)));pg.on("console",lambda m: print("CON",m.text) if "SYNCERR" in m.text else None)
        import datetime; await pg.clock.install(time=datetime.datetime(2026,12,4,20,0,0))
        await pg.goto("http://127.0.0.1:8787/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(3500)
        st=await pg.evaluate("firebase.__store"); d=st['users/u1/fin/2026-12']
        await pg.evaluate("document.querySelector('[data-tab=gastos]')&&0")
        print("gastos:", [(e['desc'][:20],e['amount'],e.get('time')) for e in d['expenses']]); print('LIST', (await pg.inner_text('#recent')).replace(chr(10),' | ')[:300])
        await pg.click("#bank"); await pg.wait_for_timeout(400)
        await pg.click("#sheet button:has-text('Atualizar')"); await pg.wait_for_timeout(1500)
        print("TOAST1:", await pg.inner_text("#toast"), await pg.get_attribute("#toast","data-k"))
        await pg.screenshot(path="/home/claude/test2/toast1.png",clip={"x":0,"y":592,"width":393,"height":260})
        await pg.wait_for_timeout(3800); await pg.click("#sheet button:has-text('Fechar')"); await pg.wait_for_timeout(300)
        await pg.locator("[data-edit=expense]:visible").first.click(); await pg.wait_for_timeout(300)
        await pg.click("#sheet .del, #sheet [data-del], #sheet button:has-text('Apagar')"); await pg.wait_for_timeout(500)
        print("TOAST2:", await pg.inner_text("#toast"), await pg.get_attribute("#toast","data-k"))
        await pg.screenshot(path="/home/claude/test2/toast2.png",clip={"x":0,"y":592,"width":393,"height":260})
        print("contas:", [(x['name'],f"{x['paidN']}/{x['parts']}",x.get('man')) for x in d['bills']])
        print("rendas:", [(i['name'],i['amount'],i['received']) for i in d['incomes']])
        print("anel:", (await pg.inner_text("#hero")).replace('\n',' | ')[:60], "| banco:", (await pg.inner_text("#bank")).replace('\n',' | ')[-40:])
        print("pendentes:", await pg.inner_text("#pend") if await pg.is_visible("#pend") else None)
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
