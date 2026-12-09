import asyncio, functools, threading, http.server, sys
from playwright.async_api import async_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory='/home/claude/controle-financeiro')
class Q(H.func):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8792),functools.partial(Q,directory='/home/claude/controle-financeiro')); threading.Thread(target=srv.serve_forever,daemon=True).start()
PK='/tmp/fbpkg/package/'
async def run(tamper):
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        async def gst(route):
            f=route.request.url.rsplit('/',1)[1]; body=open(PK+f,'rb').read()
            if tamper and 'auth' in f: body=body.replace(b'firebase',b'firebasE',1)
            await route.fulfill(body=body, content_type='application/javascript', headers={'access-control-allow-origin':'*'})
        await ctx.route("https://www.gstatic.com/firebasejs/**", gst)
        await ctx.route("https://*.googleapis.com/**", lambda r: r.abort())
        await ctx.route("https://apis.google.com/**", lambda r: r.abort())
        await ctx.add_init_script("window.__V=[];document.addEventListener('securitypolicyviolation',e=>window.__V.push(e.violatedDirective+' '+e.blockedURI))")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:150])); cons=[]; pg.on("console",lambda m: cons.append(m.text[:160]) if m.type=='error' else None)
        await pg.goto("http://127.0.0.1:8792/index.html"); await pg.wait_for_timeout(3000)
        r=await pg.evaluate("({sdk: window.firebase&&firebase.SDK_VERSION, apps: window.firebase&&firebase.apps&&firebase.apps.length, login: !document.getElementById('login').hidden, sync: document.getElementById('sync')&&document.getElementById('sync').title, V: window.__V, font: document.fonts.check('16px Inter')})")
        print('ADULTERADO' if tamper else 'ORIGINAL ', r, '| erros:', errs[:3], '| console:', [c for c in cons if 'integrity' in c.lower() or 'Content Security' in c][:2])
        await b.close()
async def main():
    await run(False); await run(True)
asyncio.run(main()); srv.shutdown()
