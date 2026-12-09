import asyncio
exec(open('of2.py').read().split("async def main():")[0])
STAND="""(()=>{const mm=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}:mm(q)})();"""
async def run(p,loc,url,standalone,label,ctx=None):
    own=ctx is None
    if own:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":393,"height":852},locale=loc); ctx.__b=b
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});"+(STAND if standalone else ''))
    pg=await ctx.new_page(); await pg.goto(url); await pg.wait_for_timeout(900)
    print(label,"| url:",pg.url.split('8766')[1],"| lang:",await pg.evaluate("window.FIN_LANG"),"| dev:",await pg.evaluate("window.FIN_DEVLANG"),"| login:",(await pg.inner_text("#login button")).strip(),"| manifest:",await pg.get_attribute('link[rel=manifest]','href'))
    await pg.close(); return ctx
async def main():
    async with async_playwright() as p:
        c=await run(p,'en-US',"http://127.0.0.1:8766/index.html",False,"Safari em inglês")
        await c.__b.close()
        c=await run(p,'pt-BR',"http://127.0.0.1:8766/?lang=en",True,"Ícone (sistema pt) 1ª vez")
        await run(p,'pt-BR',"http://127.0.0.1:8766/",True,"Ícone reaberto sem ?lang",c)
        await c.__b.close()
        c=await run(p,'pt-BR',"http://127.0.0.1:8766/",True,"Ícone antigo (sem idioma salvo)")
        await c.__b.close()
asyncio.run(main()); srv.shutdown()
