import asyncio,sys,os
exec(open('of2.py').read().split("async def main():")[0])
TRMAP={"Taxa de entrega – celular da Sofia":"Delivery fee – Sofia's phone","Presente pro irmão da Sofia":"Gift for Sofia's brother","Uber – culto ecumênico":"Uber – interfaith service","Ingresso da formatura":"Graduation ticket","Salário do estágio":"Internship salary","Saldo que veio de novembro":"Balance carried from November","Spotify":"Spotify","Claude":"Claude","Academia":"Gym","Wifi":"Wifi","5G":"5G","Barbearia":"Barbershop","Cartão XP":"XP card","Mesada":"Allowance","Lanche":"Snack"}
DOCA=json.loads(json.dumps(DOC))
DOCA['bills'][3]['card']=True
DOCA['bills']+= [{"id":"b3","name":"Academia","amount":138.22,"day":None,"outside":True,"paid":False,"paidN":0,"parts":1,"track":False},{"id":"b4","name":"Wifi","amount":110,"outside":True,"paidN":0,"parts":1,"track":False},{"id":"b5","name":"5G","amount":110,"outside":True,"paidN":0,"parts":1,"track":False}]
CHECK="""()=>{const W=innerWidth,out={hscroll:document.documentElement.scrollWidth>W+1,overflow:[],clipped:[]};
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.display!=='none'&&e.offsetParent!==null||cs.position==='fixed'};
for(const e of document.querySelectorAll('body *')){if(!vis(e)||e.closest('svg'))continue;const r=e.getBoundingClientRect();
 if(r.right>W+1&&!e.closest('.chips,.scroll,.qchips'))out.overflow.push((e.id?'#'+e.id:e.className||e.tagName)+' → '+(e.innerText||'').slice(0,40).replace(/\\n/g,' '));
 const cs=getComputedStyle(e);if(e.children.length===0&&(e.scrollWidth>e.clientWidth+1)&&(cs.overflow==='hidden'||cs.textOverflow==='ellipsis'))out.clipped.push((e.innerText||'').slice(0,50));
 const p=e.parentElement;if(p&&e.children.length===0&&e.innerText&&e.innerText.trim()){const pr=p.getBoundingClientRect();if(r.right>pr.right+2&&getComputedStyle(p).overflow==='visible'&&!e.closest('.chips,.scroll,.qchips,table'))out.overflow.push('fora do pai: '+(e.innerText||'').slice(0,40))}}
out.overflow=[...new Set(out.overflow)].slice(0,15);out.clipped=[...new Set(out.clipped)].slice(0,20);return out}"""
async def main():
    sizes=[("se",375,667),("15pro",393,852),("promax",430,932),("ipad",768,1024),("brk",1000,800),("desk",1440,900)]
    async with async_playwright() as p:
        b=await p.chromium.launch(); report={}
        for name,w,h in sizes:
            ctx=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=2,locale='es-ES')
            SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+json.dumps({'users/u1/fin/2026-12':DOCA,'users/u1/fin/rules':RULES})+');'
            async def gst(route): await route.fulfill(body=SEEDJS if 'app-compat' in route.request.url else '', content_type='application/javascript')
            await ctx.route("https://www.gstatic.com/**", gst)
            async def wk(route):
                r=route.request
                if r.method=='OPTIONS': return await route.fulfill(status=204, headers={'access-control-allow-origin':'*','access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, OPTIONS'})
                if r.url.endswith('/translate'):
                    t=json.loads(r.post_data)['texts']; return await route.fulfill(status=200, body=json.dumps({'translations':{x:TRMAP.get(x,x) for x in t}}), content_type='application/json', headers={'access-control-allow-origin':'*'})
                await route.fulfill(status=200, body=json.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'})
            await ctx.route("https://fake-worker.test/**", wk)
            await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
            await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
            pg=await ctx.new_page(); pg.set_default_timeout(3000); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto("http://127.0.0.1:8766/index.html"); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f"audit/es_{name}_0login.png")
            await pg.click("[data-signin]"); await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{const t=document.getElementById('toast');if(t)t.hidden=true}")
            mobile=w<1000; R={}
            async def shot(tag,full=True):
                await pg.evaluate("()=>{const t=document.getElementById('toast');if(t)t.hidden=true}")
                await pg.screenshot(path=f"audit/es_{name}_{tag}.png",full_page=full); R[tag]=await pg.evaluate(CHECK)
            if mobile:
                for tab in ['home','gastos','graf','mes']:
                    await pg.click(f".tabs [data-tab={tab}]"); await pg.wait_for_timeout(400); await shot(tab)
                await pg.click(".tabs [data-tab=home]")
            else:
                await shot('desk')
            async def sheet(tag,opener):
                await pg.evaluate(opener); await pg.wait_for_timeout(500); await shot(tag,False)
                await pg.evaluate("document.getElementById('sheet').scrollTop=99999"); await pg.wait_for_timeout(150); await pg.screenshot(path=f"audit/es_{name}_{tag}_b.png")
                await pg.evaluate("()=>{const b=document.querySelector('[data-close]');if(b)b.click()}"); await pg.wait_for_timeout(250)
            await sheet('bank',"document.getElementById('bank').click()")
            await sheet('expense',"document.getElementById(innerWidth<1000?'fab':'addTop').click()")
            await sheet('bill',"document.querySelector('[data-add=bill]').click()")
            await sheet('income',"document.querySelector('[data-add=income]').click()")
            await pg.evaluate("document.querySelector('[data-import]').click()"); await pg.wait_for_timeout(300); await shot('import',False)
            await pg.evaluate("document.querySelector('[data-imp=bank]').click()"); await pg.wait_for_timeout(800); await shot('importsum',False)
            await pg.evaluate("()=>{const b=document.querySelector('[data-imp=go]');if(b&&!b.disabled)b.click()}"); await pg.wait_for_timeout(400); await shot('queue',False)
            report[name]={'errs':errs,**R}; await ctx.close()
        await b.close()
    for n,R in report.items():
        print('=====',n,'errs:',R.pop('errs'))
        for tag,v in R.items():
            if v['hscroll'] or v['overflow'] or v['clipped']: print(' ',tag,'| hscroll' if v['hscroll'] else '','| overflow:',v['overflow'],'| clipped:',v['clipped'])
asyncio.run(main()); srv.shutdown()
