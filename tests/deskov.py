import asyncio
exec(open('of2.py').read().replace('8766','8778').split("async def main():")[0])
import json as J
_dz=open('dz.py').read(); exec(_dz[_dz.index('TRMAP='):_dz.index('CHECK=')])
import json as J
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={"width":1568,"height":772},device_scale_factor=1,locale='en-US')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/2027-01':JAN,'users/u1/fin/rules':RULES,'users/u1/fin/wish':WISH})+');'
        def mk(js):
            async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
            return gst
        await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}} if r.request.url.endswith('/translate') else TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        pg=await ctx.new_page(); await pg.goto("http://127.0.0.1:8778/index.html"); await pg.wait_for_timeout(700)
        await pg.click("[data-signin]"); await pg.wait_for_timeout(2000)
        for i,y in enumerate([0.5,0.8,1.0]):
            await pg.evaluate(f"window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*{y})"); await pg.wait_for_timeout(300)
            ov=await pg.evaluate("(()=>{const a=document.getElementById('gastos').getBoundingClientRect(),h=document.getElementById('histSec').getBoundingClientRect();return {c3:[Math.round(a.top),Math.round(a.bottom)],hist:[Math.round(h.top),Math.round(h.bottom)],overlap:a.bottom>h.top+1&&a.top<h.bottom}})()")
            print(y,ov); await pg.screenshot(path=f"dz/deskov_{i}.png")
        await b.close()
asyncio.run(main()); srv.shutdown()
