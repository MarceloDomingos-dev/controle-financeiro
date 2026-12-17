# Importação de extrato em CSV: formatos variados e regra já aprendida (dados fictícios).
import asyncio,sys,json as J,os,tempfile
exec(open('of2.py').read().replace('8766','8812').split("async def main():")[0])
exec(open('/home/claude/test2/sec/prep.py').read())
INTER="""\ufeff Extrato Conta Corrente 
Conta ;000000000
Período ;01/12/2026 a 10/12/2026
Saldo ;1.234,56

Data Lançamento;Histórico;Descrição;Valor;Saldo
 02/12/2026;Pix enviado;Loja   Exemplo   Ltda;-60,34;1.012,15
03/12/2026;Pix recebido;Fulano de Tal;1.500,00;2.512,15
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
        # regra aprendida para "Pix enviado" => cai no caminho "reconhecidos sozinhos"
        R={"v":1,"list":[{"key":"hist:pix enviado","kind":"expense","cat":"alim"}]}
        D={"v":1,"investPct":0,"incomes":[],"bills":[],"expenses":[],"seen":[]}
        SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/rules':R})+');'
        await prep(ctx)
        async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
        await ctx.route("https://www.gstatic.com/**", gst)
        await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
        pg=await ctx.new_page(); pg.set_default_timeout(4000); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto("http://127.0.0.1:8812/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(1500)
        d=tempfile.mkdtemp()
        for name,data,want in FILES:
            await pg.evaluate("document.querySelector('[data-import]').click()"); await pg.wait_for_timeout(250)
            fp=os.path.join(d,name); open(fp,'wb').write(data)
            await pg.set_input_files('#csvIn',fp); await pg.wait_for_timeout(400)
            t=await pg.inner_text('#sheet'); good=('lançamentos no arquivo' in t) if name not in('ruim.csv','datas.csv') else (want in t and 'Não reconheci' in t)
            if good and name not in('ruim.csv','datas.csv') and name!='iso.csv': good=('2 lançamentos' in t)
            print(('OK  ' if good else 'FALHOU '),name); ok&=good
            if name=='inter.csv': print('  reconhecidos sozinhos:', 'vou lançar sozinho' in t.lower()); ok&=('vou lançar sozinho' in t.lower())
            await pg.evaluate("document.querySelector('[data-close]').click()"); await pg.wait_for_timeout(250)
        print('ERRS',errs); print('TUDO OK' if ok and not errs else 'FALHA'); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
