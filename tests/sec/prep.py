# Ajustes de teste: CSP aponta para o worker falso, SRI desligado (o Firebase aqui é falso) e registro de violações de CSP.
import re as _re
_ROOT='/home/claude/controle-financeiro/'
async def prep(ctx):
    async def idx(route):
        s=open(_ROOT+'index.html').read().replace('https://controle-financeiro.mmarcelodomingoss.workers.dev','https://fake-worker.test')
        await route.fulfill(body=s, content_type='text/html; charset=utf-8')
    async def app(route):
        s=open(_ROOT+'app.js').read(); s=_re.sub(r"const SRI=\{[^}]*\};","const SRI={};",s)
        await route.fulfill(body=s, content_type='application/javascript')
    await ctx.route(_re.compile(r".*/index\.html(\?.*)?$"), idx)
    await ctx.route(_re.compile(r".*/app\.js(\?.*)?$"), app)
    await ctx.add_init_script("window.__V=[];document.addEventListener('securitypolicyviolation',e=>window.__V.push(e.violatedDirective+' '+e.blockedURI))")
