# Conferência usa o saldo do CSV importado enquanto ele for mais novo que a busca do banco (dados fictícios).
import asyncio,sys,json as J,time
exec(open('of2.py').read().replace('8766','8815').rsplit("async def main():",1)[0])
exec(open('/home/claude/test2/sec/prep.py').read())
async def main():
    async with async_playwright() as p:
        import os
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {})); errs=[]; ok=True
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':DOC,'users/u1/fin/rules':RULES})+');'
        await prep(ctx)
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'}))
        await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
        for label,at,want in [('CSV mais novo',int(time.time()*1000)+60000,True),('banco mais novo',1000,False)]:
            pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.add_init_script("localStorage.setItem('fin:csvBal',JSON.stringify({v:777.77,at:%d}))"%at)
            await pg.goto("http://127.0.0.1:8815/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
            await pg.evaluate("document.querySelector('[data-bank]').click()"); await pg.wait_for_timeout(500)
            t=await pg.inner_text('#sheet'); got=('777,77' in t) and ('extrato csv' in t.lower())
            print(label,'->',got,'(esperado',want,')'); ok&=(got==want); await pg.close()
        print('ERRS',errs); print('TUDO OK' if ok and not errs else 'FALHA'); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
