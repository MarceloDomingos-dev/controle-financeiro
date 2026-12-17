# Importação de extrato em CSV: formatos variados e regra já aprendida (dados fictícios).
import asyncio,sys,json as J,os,tempfile
exec(open('of2.py').read().replace('8766','8813').split("async def main():")[0])
exec(open('/home/claude/test2/sec/prep.py').read())
INTER="""\ufeff Extrato Conta Corrente 
Conta ;000000000
Período ;01/12/2026 a 10/12/2026
Saldo ;1.234,56

Data Lançamento;Histórico;Descrição;Valor;Saldo
 02/12/2026;Pix enviado;Loja   Exemplo   Ltda;-47,20;2.345,67
03/12/2026;Pix recebido;Fulano de Tal;1.300,00;3.645,67
"""
VIRG='Data,Descrição,Valor\n"05/12/2026","Padaria, Esquina","-12,50"\n06/12/2026,Mercado Teste,"-1.234,56"\n'
ISO='data;historico;valor\n2026-12-07;Compra teste;-9.90\n'
BAD='Nome;Idade\nAna;30\n'
DATAS='Data;Valor\nontem;-5,00\n'
FILES=[('inter.csv',INTER.encode('utf-8'),'2 lançamentos'),('inter-latin1.csv',INTER.replace('\ufeff','').encode('cp1252'),'2 lançamentos'),
 ('inter-utf16.csv',INTER.encode('utf-16'),'2 lançamentos'),('virgula.csv',VIRG.encode(),'2 lançamentos'),('iso.csv',ISO.encode(),'1 lançamentos'),
 ('ruim.csv',BAD.encode(),'cabeçalho'),('datas.csv',DATAS.encode(),'datas')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROMIUM']} if os.environ.get('CHROMIUM') else {})); errs=[]; ok=True
        ctx=await b.new_context(viewport={"width":393,"height":852},locale='pt-BR')
        D={"v":1,"investPct":0,"incomes":[],"bills":[],"expenses":[{"id":"m1","amount":47.2,"cat":"outros","date":"2026-12-02","desc":"Gasto fictício anotado à mão","t":1}],"seen":["f:2026-12-02|4720|o|pix"]}
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D})+');'
        await prep(ctx)
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8813/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
        fp=os.path.join(tempfile.mkdtemp(),'a.csv'); open(fp,'wb').write(INTER.encode())
        await pg.evaluate("document.querySelector('[data-import]').click()"); await pg.wait_for_timeout(250)
        # folha: altura velha/errada some ao voltar o foco (iPhone)
        await pg.evaluate("document.querySelector('#scrim').style.height='300px';document.dispatchEvent(new Event('visibilitychange'))")
        h=await pg.evaluate("document.querySelector('#scrim').style.height"); print('altura da folha corrigida:',h=='' ); ok&=(h=='')
        await pg.set_input_files('#csvIn',fp); await pg.wait_for_timeout(400)
        t=await pg.inner_text('#sheet'); c1=('1 lançamentos' in t) and ('depois de 2 dez' in t); print('só depois da última conferência:',c1); ok&=c1
        bk=await pg.evaluate("(firebase.__store['users/u1/fin/2026-12'].expenses.find(e=>e.id==='m1')||{}).bk||''"); c4=bool(bk); print('gasto à mão ligado ao extrato:',c4); ok&=c4
        cb0=await pg.evaluate("localStorage.getItem('fin:csvBal')"); c0=bool(cb0); print('saldo guardado ao escolher o arquivo:',c0); ok&=c0
        await pg.click('[data-imp=older]'); await pg.wait_for_timeout(300)
        t=await pg.inner_text('#sheet'); c2='2 lançamentos' in t; print('incluir todos:',c2); ok&=c2
        await pg.click('[data-imp=go]'); await pg.wait_for_timeout(300)
        cb=await pg.evaluate("localStorage.getItem('fin:csvBal')"); c3=bool(cb) and abs(J.loads(cb)['v']-1234.56)<0.001; print('saldo do CSV guardado:',cb,c3); ok&=c3
        print('ERRS',errs); print('TUDO OK' if ok and not errs else 'FALHA'); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
