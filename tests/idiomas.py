import asyncio,re,sys
exec(open('of2.py').read().replace('8766','8801').split("async def main():")[0])
# Varre o app em inglês e espanhol (abas, folhas, avisos, erros de formulário) atrás de texto que ficou em português.
# Dados fictícios. Uso: tests/run.sh idiomas.py
LANGS=['pt','en','es']
# Texto que pode ficar igual nos três idiomas (marcas, siglas, nomes próprios)
OK=re.compile(r"^(Pix|CDB|CSV|OK|Inter|Uber|Spotify|Claude|Wifi|5G|Meu Pluggy|Open Finance|Pluggy|Português|English|Español|Google|Total|Cartão XP|Mesada|Salário do estágio|Claude|Barbearia|Academia|Lanche)$|^[\W\d]*$|@|^Inter via Open Finance|Rafael|Otavio|Bruno|Nayara|Druidas|Luiz|Arthur|Sofia|Cdb Porq|Presente pro|culto|Ingresso|Salário do|Saldo que veio|Taxa de entrega|Cartão XP|Mesada",re.I)
SEEN={}
COLLECT="""()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;
const ok=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
while(n=w.nextNode()){if(n.nodeType===3){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName)||p.closest('[data-ut],script,style,svg')||!p.getClientRects().length)continue;const t=n.nodeValue.trim();if(t&&/\\p{L}/u.test(t))out.push([t,p.id||p.className||p.nodeName])}
 else{for(const a of ['placeholder','aria-label','title','alt']){const v=n.getAttribute&&n.getAttribute(a);if(v&&!n.closest('[data-ut]')&&n.getClientRects().length)out.push([v,a+':'+(n.id||n.className||n.nodeName)])}}}
for(const o of document.querySelectorAll('option'))if(!o.closest('[data-ut]'))out.push([o.textContent.trim(),'option']);
return out}"""
LEAK={}
async def grab(pg,where):
    for t,w in await pg.evaluate(COLLECT):
        SEEN.setdefault(where.split()[0],{}).setdefault(t,where)
async def fechar(pg):
    for sel in ["[data-close]","#scrim:not([hidden])"]:
        try:
            if await pg.locator("#scrim:not([hidden])").count():
                if sel=="[data-close]": await pg.locator(sel).first.click(timeout=500)
                else: await pg.mouse.click(5,5)
        except Exception: pass
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for lang in LANGS:
            ctx=await b.new_context(viewport={"width":393,"height":852},locale={'pt':'pt-BR','en':'en-US','es':'es-ES'}[lang])
            seed=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
            await ctx.route("https://www.gstatic.com/**", (lambda sd: (lambda route: route.fulfill(body=sd if 'app-compat' in route.request.url else '', content_type='application/javascript')))(seed))
            await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
            await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
            await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});localStorage.setItem('fin:lang','"+lang+"');")
            pg=await ctx.new_page(); pg.set_default_timeout(5000)
            async def abre():
                await pg.goto("http://127.0.0.1:8801/index.html"); await pg.wait_for_timeout(700)
                await grab(pg,lang+' login')
                await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
            await abre()
            for tab in ['home','gastos','graf','mes']:
                await pg.click(f".tabs [data-tab={tab}]"); await pg.wait_for_timeout(300)
                await grab(pg,f'{lang} aba {tab}')
                n=await pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).cursor==='pointer'||/^(BUTTON|SUMMARY|LABEL)$/.test(e.tagName)).length")
                for i in range(n):
                    js=f"""()=>{{const l=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).cursor==='pointer'||/^(BUTTON|SUMMARY|LABEL)$/.test(e.tagName));const e=l[{i}];if(!e||e.closest('#sheet,#scrim')||e.hasAttribute('data-signout')||e.hasAttribute('data-signin')||e.tagName==='SELECT')return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;e.scrollIntoView({{block:'center'}});e.click();return true}}"""
                    try: ok=await pg.evaluate(js)
                    except Exception: ok=False
                    if not ok: continue
                    await pg.wait_for_timeout(150)
                    await grab(pg,f'{lang} {tab} #{i}')
                    # envia a folha vazia para provocar mensagens de erro
                    if await pg.locator("#scrim:not([hidden])").count():
                        for sub in ["#sheet button[type=submit]"]:
                            try:
                                await pg.locator(sub).first.click(timeout=400); await pg.wait_for_timeout(150); await grab(pg,f'{lang} {tab} #{i} envio vazio')
                            except Exception: pass
                        # lista de sub-botões da folha
                        m=await pg.evaluate("document.querySelectorAll('#sheet button,#sheet [data-qk],#sheet summary,#sheet label').length")
                        for j in range(m):
                            try:
                                await pg.evaluate(f"()=>{{const e=document.querySelectorAll('#sheet button,#sheet [data-qk],#sheet summary,#sheet label')[{j}];if(e&&!e.hasAttribute('data-close')&&!e.hasAttribute('data-del'))e.click()}}")
                                await pg.wait_for_timeout(80); await grab(pg,f'{lang} {tab} #{i} folha')
                            except Exception: pass
                    await fechar(pg)
                    if not await pg.locator(f".tabs [data-tab={tab}]").count() or await pg.locator("#login:not([hidden])").count(): await abre()
                    await pg.click(f".tabs [data-tab={tab}]"); await pg.wait_for_timeout(100)
            await ctx.close()
        await b.close()
    pt=SEEN['pt']
    for lang in ['en','es']:
        for t,w in sorted(SEEN[lang].items()):
            if t in pt and len(t)>3 and not OK.search(t) and not re.fullmatch(r"[\W\d]*",t): LEAK.setdefault(t,set()).add(w)
    for t in sorted(LEAK): print(repr(t),'<-',sorted(LEAK[t])[:2])
    print(len(LEAK),'textos que ficaram em português em inglês/espanhol')
    sys.exit(1 if LEAK else 0)
asyncio.run(main()); srv.shutdown()
