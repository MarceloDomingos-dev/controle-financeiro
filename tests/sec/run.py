import sys, re
f=sys.argv[1]; s=open(f).read()
# testes que se baseiam no of2.py: injeta o prep (CSP com worker falso + SRI desligado)
s=s.replace("exec(open('of2.py').read()", "exec(open('/home/claude/test2/sec/prep.py').read());exec(open('of2.py').read()",1)
s=s.replace("ctx.route(\"https://fake-worker.test/**\", wk)","ctx.route(\"https://fake-worker.test/**\", wk); await prep(ctx)")
if "prep(ctx)" in s and "exec(open('/home/claude/test2/sec/prep.py')" not in s: s="exec(open('/home/claude/test2/sec/prep.py').read())\n"+s
n=s.count("await ctx.add_init_script(\"Object.defineProperty(window,'FIN_CONFIG'")
s=s.replace("await ctx.add_init_script(\"Object.defineProperty(window,'FIN_CONFIG'","await prep(ctx); await ctx.add_init_script(\"Object.defineProperty(window,'FIN_CONFIG'")
s=s.replace('print("ERRS",errs)','print("ERRS",errs, "CSP:", await pg.evaluate("window.__V||[]"))')
sys.argv=[f]+sys.argv[2:]
print('[prep injetado em', n, 'contexto(s)]')
exec(compile(s,f,'exec'))
