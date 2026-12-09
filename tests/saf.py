import asyncio
exec(open('of2.py').read().replace('8766','8779').split("async def main():")[0])
import json as J
_w=open('wish.py').read(); exec(_w[_w.index('JAN='):_w.index('\nasync def main')])
WISH={"v":1,"items":[{"id":"w1","name":"Fone Bluetooth","price":200,"url":"https://www.loja-exemplo.com.br/carrinho?id=1","t":1}]}
async def run(p,standalone):
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
    SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/2027-01':JAN,'users/u1/fin/rules':RULES,'users/u1/fin/wish':WISH})+');'
    def mk(js):
        async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
        return gst
    await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
    await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
    await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
    await ctx.route("https://www.loja-exemplo.com.br/**", lambda r: r.fulfill(body='<h1>carrinho</h1>',content_type='text/html'))
    await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});localStorage.setItem('fin:lastSync',String(Date.now()));"+("Object.defineProperty(navigator,'standalone',{get:()=>true});" if standalone else ""))
    pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    await pg.goto("http://127.0.0.1:8779/index.html"); await pg.wait_for_timeout(700); await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
    if not standalone:
        async with ctx.expect_page() as np_: await pg.click("#wlist a.wn")
        n=await np_.value; await n.wait_for_load_state(); print("navegador: abriu aba ->", n.url)
    else:
        await pg.click("#wlist a.wn"); await pg.wait_for_timeout(2000)
        print("app: continua no app:", pg.url.endswith('index.html') or '8779' in pg.url, "| aviso:", await pg.inner_text("#toastT") if await pg.is_visible("#toast") else None, "| botão:", await pg.inner_text("#toastB") if await pg.is_visible("#toastB") else None)
        async with ctx.expect_page() as np_: await pg.click("#toastB")
        n=await np_.value; await n.wait_for_load_state(); print("app: plano B abriu ->", n.url)
    print("ERRS",errs); await b.close()
async def main():
    async with async_playwright() as p:
        await run(p,False); await run(p,True)
asyncio.run(main()); srv.shutdown()
