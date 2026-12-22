import asyncio
exec(open('of2.py').read().replace('8766','8798').split("async def main():")[0])
import json as J, datetime
# Aba Rotina: blocos do dia, limpeza em rodízio (pular um dia não gasta cômodo), ordem, fim de semana e sequência. Dados fictícios.
ROT={"v":1,"order":["quarto1","quarto2","banheiro","sala","cozinha"],"cyc":["quarto1","quarto2"],
 "clean":{"2026-12-09":"quarto1","2026-12-10":"quarto2"},
 "done":{d:["acordar","academia","banho","cafe","trab1","almoco","trab2","pausa","fim"] for d in ["2026-12-08","2026-12-09","2026-12-10"]}}
DOCM={"v":1,"investPct":0,"incomes":[],"bills":[],"expenses":[],"seen":[]}
async def abre(b,hora,rot=ROT,w=393,h=852):
    ctx=await b.new_context(viewport={"width":w,"height":h},locale='pt-BR',device_scale_factor=2)
    seed={'users/u1/fin/2026-12':DOCM}
    if rot is not None: seed['users/u1/fin/rotina']=rot
    SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps(seed)+');'
    async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
    await ctx.route("https://www.gstatic.com/**", gst)
    await ctx.route("https://fake-worker.test/**", lambda r: r.fulfill(status=200, body=J.dumps({'translations':{}}), content_type='application/json', headers={'access-control-allow-origin':'*'}))
    await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
    await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
    pg=await ctx.new_page(); pg.set_default_timeout(4000); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    await pg.clock.install(time=hora)
    await pg.goto("http://127.0.0.1:8798/index.html"); await pg.wait_for_timeout(800); await pg.click("[data-signin]"); await pg.wait_for_timeout(2500)
    return ctx,pg,errs
async def store(pg): return (await pg.evaluate("firebase.__store")).get('users/u1/fin/rotina')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        # sexta 11/12, 12:40: almoço é o bloco de agora; o cômodo de hoje é o banheiro
        ctx,pg,errs=await abre(b,datetime.datetime(2026,12,11,12,40,0))
        await pg.click(".tabs [data-tab=rotina]"); await pg.wait_for_timeout(500)
        assert (await pg.inner_text('#mtitle'))=='Rotina'
        lista=await pg.inner_text('#roList'); assert 'Almoço' in lista and 'Acordar com calma' in lista and 'Noite livre' in lista
        assert 'agora' in (await pg.inner_text('#roList .now')), "bloco de agora"
        assert 'Almoço' in (await pg.inner_text('#roList .now'))
        assert 'Hoje: Banheiro' in await pg.inner_text('#roList'), "cômodo do dia"
        tiles=(await pg.inner_text('#roTiles')).replace('\n',' '); print("TILES:",tiles)
        assert '0 de 10' in tiles and '3 dias' in tiles, tiles  # 10 blocos; 3 dias bons (8, 9 e 10) -> sequência
        await pg.screenshot(path="rotina1.png")
        # marcar e desmarcar um bloco
        await pg.click("[data-ro=acordar]"); await pg.wait_for_timeout(500)
        assert 'acordar' in (await store(pg))['done']['2026-12-11']
        assert await pg.get_attribute('[data-ro=acordar]','aria-pressed')=='true'
        await pg.click("[data-ro=acordar]"); await pg.wait_for_timeout(500)
        assert (await store(pg))['done']['2026-12-11']==[]
        # limpeza: marca o cômodo do dia, avança a rodada e desfaz
        await pg.click("[data-ro=limpeza]"); await pg.wait_for_timeout(500)
        r=await store(pg); print("limpeza:",r['clean'].get('2026-12-11'),r['cyc'])
        assert r['clean']['2026-12-11']=='banheiro' and r['cyc']==['quarto1','quarto2','banheiro']
        assert 'Feito hoje' in await pg.inner_text('#roRooms') and 'Amanhã' in await pg.inner_text('#roRooms')
        await pg.click("[data-ro=limpeza]"); await pg.wait_for_timeout(500)
        r=await store(pg); assert '2026-12-11' not in r['clean'] and r['cyc']==['quarto1','quarto2']
        # escolher outro cômodo para hoje (sala); o rodízio não perde o banheiro
        await pg.click("[data-ropick=sala]"); await pg.wait_for_timeout(400)
        assert 'Hoje: Sala' in await pg.inner_text('#roList')
        await pg.click("[data-ro=limpeza]"); await pg.wait_for_timeout(500)
        r=await store(pg); assert r['clean']['2026-12-11']=='sala' and 'banheiro' not in r['cyc'], r
        # amanhã (sábado) o rodízio volta ao banheiro, que ainda não foi feito
        await pg.close(); await ctx.close()
        ctx,pg,errs2=await abre(b,datetime.datetime(2026,12,12,10,0,0),rot=r)
        await pg.click(".tabs [data-tab=rotina]"); await pg.wait_for_timeout(500)
        lista=await pg.inner_text('#roList'); assert 'Hoje: Banheiro' in lista, lista
        assert 'Trabalho' not in lista and 'Almoço' not in lista and 'Voltar ao trabalho' not in lista, "sábado sem trabalho"
        assert 'Quarto 1' in await pg.inner_text('#roRooms')
        # mudar a ordem: sobe a cozinha
        await pg.click("#roEdit"); await pg.wait_for_timeout(300)
        await pg.click("[data-romv=cozinha][data-rodir='-1']"); await pg.wait_for_timeout(500)
        assert (await store(pg))['order']==["quarto1","quarto2","banheiro","cozinha","sala"], await store(pg)
        await pg.click("#roEdit"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="rotina2.png",full_page=True)
        print("ERRS",errs,errs2, "CSP:", await pg.evaluate("window.__V||[]")); assert not errs and not errs2
        await pg.close(); await ctx.close()
        # sem nada salvo ainda: abre com valores padrão, sem erro; a barra de abas fica inteira
        ctx,pg,errs3=await abre(b,datetime.datetime(2026,12,11,7,10,0),rot=None,w=375,h=667)
        await pg.click(".tabs [data-tab=rotina]"); await pg.wait_for_timeout(500)
        tiles=(await pg.inner_text('#roTiles')).replace('\n',' '); print("VAZIO:",tiles)
        assert '0 de 10' in tiles and '0 dias' in tiles and 'Academia' in await pg.inner_text('#roList .now')
        bx=await pg.evaluate("""[...document.querySelectorAll('.tabs button')].map(e=>{const r=e.getBoundingClientRect(),t=document.createRange();t.selectNodeContents(e);const q=t.getBoundingClientRect();return [e.textContent.trim()||'+',Math.round(r.left),Math.round(r.right),Math.round(q.left),Math.round(q.right)]})""")
        print("ABAS:",bx)
        cs=[(x[1]+x[2])/2 for x in bx]; ps=[b-a for a,b in zip(cs,cs[1:])]; assert max(ps)-min(ps)<=2, ("os 5 botões da barra ficam igualmente espaçados", ps)
        for n,l,rr,ql,qr in bx:
            if n!='+': assert ql>=l-0.5 and qr<=rr+0.5, ("texto da aba estoura",n)
        assert len(bx)==5 and not any(x[0]=='+' for x in bx), "sem botão + na barra"
        assert not await pg.is_visible('#fab'), "o + só aparece na aba Gastos"
        await pg.click(".tabs [data-tab=gastos]"); await pg.wait_for_timeout(300)
        assert await pg.is_visible('#fab'), "o + aparece na aba Gastos"
        await pg.click('#fab'); await pg.wait_for_timeout(400); assert await pg.is_visible('input[name=amount]'), "abre o novo gasto"
        await pg.screenshot(path="rotina3.png"); assert not errs3, errs3
        await b.close()
asyncio.run(main()); srv.shutdown()
print("OK rotina")
