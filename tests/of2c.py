import datetime
import json, asyncio, threading, http.server, functools
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory='/home/claude/controle-financeiro')
class Q(H.func):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory='/home/claude/controle-financeiro')); threading.Thread(target=srv.serve_forever,daemon=True).start()
FAKE=open('/home/claude/test2/fake-real.js').read()
DEC=[("p204e23a5-5ba6-4584-b3e7-c2defbc9a5dc","2026-12-03",-40,"Pix enviado","Rafael Teixeira Lima"),
 ("p2e861d03-c86c-44a6-839f-a29a899c23cd","2026-12-03",-10,"Pix enviado","67.547.584 NAYARA ROMAGNOLI LUNARDI SERIO"),
 ("p7ceb1415-018c-4f00-ae53-f8ac2e33a7b4","2026-12-03",-31.9,"Pix enviado","EBANX INSTITUICAO DE PAGAMENTOS LTDA"),
 ("p4090fe87-093d-4d19-add1-a9b44e4bd82a","2026-12-02",-100.32,"Pix enviado","MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA"),
 ("p1924a8df-3634-4b34-a527-a4b11f8667d0","2026-12-01",-520,"Pix enviado","Otavio Augustus Moura Oliveira"),
 ("p1edfe15d-f84b-45a3-a679-586520ac0332","2026-12-01",-15,"Pix enviado","Bruno Alves Pereira"),
 ("pdbeec5fd-33f0-41c6-94dd-130836d60a3b","2026-12-01",260,"Pix recebido","Druidas Claudio Marinho"),
 ("pnew-lanche","2026-12-03",-25,"Pix enviado","LANCHONETE BOM SABOR LTDA"),
 ("pnew-barb","2026-12-02",-40,"Pix enviado","Rafael Teixeira Lima"),
 ("pnov1","2026-11-27",1343.33,"Resgate","Resgate - Cdb Porquinho Banco Inter S A"),
 ("pnov2","2026-11-27",-143.65,"Pix enviado","MERCADO PAGO INSTITUICAO DE PAGAMENTO LTDA")]
TX={"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-03T22:37:30.313Z","consentExpiresAt":"2027-12-03T19:00:00.000Z","nextAutoSyncAt":None,"connector":{"name":"MeuPluggy"}},
 "accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":1220.90}],"cards":[],
 "investments":[{"name":"CDB PORQUINHO","balance":120.4},{"name":"CDB PORQ OBJ","balance":160}],
 "transactions":[{"h":h,"date":d,"v":v,"hist":hi,"name":n} for h,d,v,hi,n in DEC]}
SEEN=["1tsbkwf","2ddda","iamfjk","1uk4183","o4fgtc","69rj11","mwb5be","f:2026-12-01|52000|o|otavio","f:2026-12-01|1500|o|arthur","f:2026-12-01|26000|i|druidas","f:2026-12-02|10032|o|pix","f:2026-12-03|4000|o|luiz","f:2026-12-03|1000|o|nayara","f:2026-12-03|3190|o|ebanx"]+[x[0] for x in DEC[:7]]+["f:2026-12-02|10032|o|mercado"]
DOC={"v":1,"investPct":0,
 "incomes":[{"id":"sal","name":"Salário do estágio","type":"salario","amount":800,"day":5,"bd":True,"received":False},{"id":"ext","name":"Saldo que veio de novembro","type":"extra","amount":1743.12,"day":None,"received":True},{"id":"inter-1201-mesada","name":"Mesada","type":"mesada","amount":260,"day":1,"received":True}],
 "bills":[{"id":"b1","name":"Claude","amount":110,"day":None,"outside":True,"paid":False,"paidN":0,"parts":1,"track":False},{"id":"b2","name":"Spotify","amount":31.9,"day":3,"outside":False,"paid":True,"paidN":1,"parts":1,"track":True},{"id":"b6","name":"Barbearia","amount":160,"day":None,"outside":False,"paid":False,"paidN":1,"parts":4,"track":True},{"id":"b7","name":"Cartão XP","amount":812.53,"bd":True,"day":5,"outside":False,"paid":False,"paidN":0,"parts":1,"track":True}],
 "expenses":[{"id":"inter-1201-formatura","amount":520,"cat":"lazer","date":"2026-12-01","desc":"Ingresso da formatura","t":1},{"id":"inter-1201-uber","amount":15,"cat":"transp","date":"2026-12-01","desc":"Uber – culto ecumênico","t":2},{"id":"inter-1202-mkt","amount":100.32,"cat":"presente","date":"2026-12-02","desc":"Presente pro irmão da Sofia","t":3},{"id":"inter-1203-uber","amount":10,"cat":"sofia","date":"2026-12-03","desc":"Taxa de entrega – celular da Sofia","t":4}],
 "seen":SEEN}
RULES={"v":1,"list":[{"key":"in:druidas claudio marinho","kind":"income","income":"Mesada","type":"mesada"},{"key":"out:ebanx instituicao de pagamentos ltda","kind":"bill","bill":"Spotify"},{"key":"out:luiz claudio lomasso junior","kind":"bill","bill":"Barbearia"},{"key":"hist:aplicacao","kind":"ignore"},{"key":"hist:resgate","kind":"ignore"}]}
STALE={"at":1796339000000,"item":{"status":"UPDATED","lastUpdatedAt":"2026-12-02T22:37:30.313Z","consentExpiresAt":"2027-12-03T19:00:00.000Z"},"accounts":[{"name":"BANCO INTER","subtype":"CHECKING_ACCOUNT","balance":1285.90}],"cards":[],"investments":[{"name":"CDB PORQUINHO","balance":120.4},{"name":"CDB PORQ OBJ","balance":160}],
 "txs":[{"h":h,"date":d,"v":v,"hist":hi,"name":n} for h,d,v,hi,n in sorted(DEC[:7],key=lambda x:x[1])]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        ctx=await b.new_context(viewport={"width":393,"height":852},device_scale_factor=2)
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        calls=[0]
        async def wk(route):
            calls[0]+=1; await route.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'})
        await ctx.route("https://fake-worker.test/**", wk)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append('console:'+m.text) if m.type=='error' else None)
        await pg.add_init_script("""Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});localStorage.setItem('fin:lastSync',String(Date.now()));localStorage.setItem('fin:bank',JSON.stringify(STALE));""".replace('STALE',json.dumps(STALE)))
        await pg.clock.set_system_time(datetime.datetime(2026,12,4,10,0));await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(1000)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(1500)
        print("worker calls after login:", calls[0], "| status:", await pg.get_attribute("#sync","data-s"), await pg.get_attribute("#sync","title"))
        # Você anota à mão: lanche R$25 hoje e marca mais um corte de barbearia
        await pg.evaluate("document.getElementById('fab').click()"); await pg.wait_for_timeout(200)
        await pg.fill("input[name=amount]", "25"); await pg.fill("#f-desc","Lanche"); await pg.click("label.cat:has(input[value=alim])")
        await pg.click("button[type=submit]"); await pg.wait_for_timeout(300)
        await pg.click(".tabs [data-tab=mes]"); await pg.wait_for_timeout(200)
        await pg.click("button.tg[data-id=b6]"); await pg.wait_for_timeout(300)
        st=await pg.evaluate("firebase.__store"); dec=st['users/u1/fin/2026-12']
        print("after manual: barb", [(x['paidN'],x.get('man')) for x in dec['bills'] if x['id']=='b6'], "| lanche", [(e['desc'],e.get('bk')) for e in dec['expenses'] if e['desc']=='Lanche'])
        await pg.click(".tabs [data-tab=home]"); await pg.wait_for_timeout(200)
        print("card before:", (await pg.inner_text("#bank")).replace('\n',' | '))
        await pg.locator("#bank").scroll_into_view_if_needed(); await pg.screenshot(path="/home/claude/test2/m_card0.png")
        await pg.click("#bank"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test2/m_sheet0.png")
        await pg.click("[data-bref]"); await pg.wait_for_timeout(1200)
        print("worker calls:", calls[0], "| toast:", await pg.inner_text("#toastT"))
        st=await pg.evaluate("firebase.__store"); dec=st['users/u1/fin/2026-12']
        print("after sync: barb", [(x['paidN'],x.get('man')) for x in dec['bills'] if x['id']=='b6'], "| exp n", len(dec['expenses']))
        txt=await pg.inner_text("#sheet"); print("SHEET:", txt.replace('\n',' | ')[:1500])
        await pg.screenshot(path="/home/claude/test2/m_sheet1.png", full_page=False)
        await pg.evaluate("document.getElementById('sheet').scrollTop=520"); await pg.wait_for_timeout(100); await pg.screenshot(path="/home/claude/test2/m_sheet2.png")
        await pg.evaluate("document.getElementById('sheet').scrollTop=99999"); await pg.wait_for_timeout(100); await pg.screenshot(path="/home/claude/test2/m_sheet3.png")
        # toca no "Novo" (lanchonete)
        await pg.click("[data-bnew='pnew-lanche']"); await pg.wait_for_timeout(300)
        print("Q:", (await pg.inner_text("#sheet")).replace('\n',' | ')[:500])
        await pg.evaluate("document.getElementById('sheet').scrollTop=0"); await pg.screenshot(path="/home/claude/test2/m_q.png")
        await pg.click("[data-qk=link]"); await pg.wait_for_timeout(150)
        print("remember visible on link:", await pg.is_visible("#q-rem"))
        await pg.click("button[type=submit]"); await pg.wait_for_timeout(300)
        print("done:", (await pg.inner_text("#sheet")).replace('\n',' | ')[:200])
        st=await pg.evaluate("firebase.__store"); dec=st['users/u1/fin/2026-12']
        print("lanche:", [(e['desc'],e.get('bk')) for e in dec['expenses'] if e['desc']=='Lanche'], "| exp n", len(dec['expenses']), "| rules", len(st['users/u1/fin/rules']['list']))
        await pg.click("[data-close]"); await pg.wait_for_timeout(300)
        print("card after:", (await pg.inner_text("#bank")).replace('\n',' | '))
        print("hero:", (await pg.inner_text("#hero")).replace('\n',' | ')[:80])
        await pg.locator("#bank").scroll_into_view_if_needed(); await pg.screenshot(path="/home/claude/test2/m_card1.png")
        await pg.click("#bank"); await pg.wait_for_timeout(300)
        t2=await pg.inner_text("#sheet"); i=t2.find('Conferência'); print("CONF:", t2[i:i+400].replace('\n',' | '))
        await pg.click("[data-close]")
        # desktop
        await pg.set_viewport_size({"width":1440,"height":900}); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test2/d_home.png")
        await pg.click("#bank"); await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test2/d_sheet.png")
        print("ERRS",errs); await b.close()
asyncio.run(main()); srv.shutdown()
