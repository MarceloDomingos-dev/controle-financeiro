import asyncio,sys,json as J
exec(open('of2.py').read().replace('8766','8777').split("async def main():")[0])
TRMAP={"Taxa de entrega – celular da Sofia":"Delivery fee – Sofia's phone","Presente pro irmão da Sofia":"Gift for Sofia's brother","Uber – culto ecumênico":"Uber – interfaith service","Ingresso da formatura":"Graduation ticket","Salário do estágio":"Internship salary","Saldo que veio de novembro":"Balance carried from November","Academia":"Gym","Barbearia":"Barbershop","Cartão XP":"XP card","Mesada":"Allowance","Fone Bluetooth":"Bluetooth headphones","Tênis de corrida":"Running shoes"}
D=J.loads(J.dumps(DOC)); D['bills'][3]['card']=True
D['bills']+=[{"id":"b3","name":"Academia","amount":138.22,"outside":True,"paidN":0,"parts":1,"track":False},{"id":"b4","name":"Wifi","amount":110,"outside":True,"paidN":0,"parts":1,"track":False}]
WISH={"v":1,"items":[{"id":"w1","name":"Fone Bluetooth","price":200,"url":"https://www.loja-exemplo.com.br/a","t":1},{"id":"w2","name":"Tênis de corrida","price":450,"url":"","t":2,"top":True},{"id":"w3","name":"Notebook","price":1500,"url":"https://www.loja-exemplo.com.br/b","t":3}]}
JAN={"v":1,"investPct":30,"incomes":[{"id":"s","name":"Salário do estágio","type":"salario","amount":1600,"day":5,"bd":True}],"bills":[{"id":"a","name":"Spotify","amount":31.9,"track":True,"parts":1}],"expenses":[],"seen":[]}
CHECK=r"""()=>{
 const W=innerWidth,res={hscroll:document.documentElement.scrollWidth>W+1,tap:[],contrast:[],small:[]};
 const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return false;for(let p=e;p;p=p.parentElement){if(p.hidden)return false}return r.bottom>0&&r.top<innerHeight*20};
 const lab=e=>((e.getAttribute('aria-label')||e.innerText||e.value||e.id||e.className||e.tagName)+'').trim().replace(/\s+/g,' ').slice(0,38);
 for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,[role=button],label.cat,.tg')){if(!vis(e)||e.closest('#scrim[hidden]'))continue;const r=e.getBoundingClientRect();if(r.width<44-0.5||r.height<44-0.5){res.tap.push(lab(e)+` (${Math.round(r.width)}×${Math.round(r.height)})`)}}
 const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(',').map(x=>parseFloat(x));return{r:a[0],g:a[1],b:a[2],a:a[3]==null?1:a[3]}};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 const bgOf=e=>{let col={r:255,g:255,b:255,a:1};const stack=[];for(let p=e;p;p=p.parentElement){const c=parse(getComputedStyle(p).backgroundColor);if(c&&c.a>0){stack.push(c);if(c.a>=1)break}}let out={r:255,g:255,b:255};for(let i=stack.length-1;i>=0;i--){const c=stack[i];out={r:c.r*c.a+out.r*(1-c.a),g:c.g*c.a+out.g*(1-c.a),b:c.b*c.a+out.b*(1-c.a)}}return out};
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const seen=new Set();
 while((n=tw.nextNode())){const t=n.nodeValue.trim();if(!t||!/\p{L}|\d/u.test(t))continue;const e=n.parentElement;if(!e||!vis(e)||e.closest('svg,script,style'))continue;
  const cs=getComputedStyle(e),fg=parse(cs.color);if(!fg)continue;const bg=bgOf(e);const f={r:fg.r*fg.a+bg.r*(1-fg.a),g:fg.g*fg.a+bg.g*(1-fg.a),b:fg.b*fg.a+bg.b*(1-fg.a)};
  const L1=lum(f),L2=lum(bg),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05),fs=parseFloat(cs.fontSize),bold=+cs.fontWeight>=600,large=fs>=24||(fs>=18.66&&bold);
  const key=t.slice(0,30)+'|'+cs.color;if(seen.has(key))continue;seen.add(key);
  if(ratio<(large?3:4.5))res.contrast.push(`${t.slice(0,34)} — ${ratio.toFixed(2)}:1 (${fs}px ${cs.color})`);
  if(fs<12)res.small.push(`${t.slice(0,30)} (${fs}px)`)}
 res.tap=[...new Set(res.tap)];res.contrast=res.contrast.slice(0,40);res.small=[...new Set(res.small)].slice(0,20);return res}"""
async def main():
    sizes=[("se",375,667),("15pro",393,852),("desk",1440,900)]
    async with async_playwright() as p:
        b=await p.chromium.launch(); out={}
        for name,w,h in sizes:
            ctx=await b.new_context(viewport={"width":w,"height":h},device_scale_factor=2,locale='en-US')
            SEEDJS=FAKE+';Object.assign(window.firebase.__store,'+J.dumps({'users/u1/fin/2026-12':D,'users/u1/fin/2027-01':JAN,'users/u1/fin/rules':RULES,'users/u1/fin/wish':WISH})+');'
            def mk(js):
                async def gst(route): await route.fulfill(body=js if 'app-compat' in route.request.url else '', content_type='application/javascript')
                return gst
            await ctx.route("https://www.gstatic.com/**", mk(SEEDJS))
            async def wk(route):
                r=route.request
                if r.method=='OPTIONS': return await route.fulfill(status=204, headers={'access-control-allow-origin':'*','access-control-allow-headers':'Authorization, Content-Type','access-control-allow-methods':'GET, POST, OPTIONS'})
                if r.url.endswith('/translate'):
                    t=J.loads(r.post_data)['texts']; return await route.fulfill(status=200, body=J.dumps({'translations':{x:TRMAP.get(x,x) for x in t}}), content_type='application/json', headers={'access-control-allow-origin':'*'})
                await route.fulfill(status=200, body=J.dumps(TX), content_type='application/json', headers={'access-control-allow-origin':'*'})
            await ctx.route("https://fake-worker.test/**", wk)
            await ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(body='',content_type='text/css'))
            await ctx.add_init_script("Object.defineProperty(window,'FIN_CONFIG',{configurable:true,get(){return this.__c},set(v){v.worker='https://fake-worker.test';this.__c=v}});")
            pg=await ctx.new_page(); pg.set_default_timeout(4000)
            await pg.goto("http://127.0.0.1:8777/index.html"); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f"dz/{name}_login.png")
            await pg.click("[data-signin]"); await pg.wait_for_timeout(2500)
            hide="()=>{const t=document.getElementById('toast');if(t)t.hidden=true}"
            R={}
            if w<1000:
                for tab in ['home','gastos','graf','mes']:
                    await pg.click(f".tabs [data-tab={tab}]"); await pg.wait_for_timeout(400); await pg.evaluate(hide)
                    await pg.screenshot(path=f"dz/{name}_{tab}.png",full_page=True); R[tab]=await pg.evaluate(CHECK)
                await pg.click(".tabs [data-tab=home]")
            else:
                await pg.evaluate(hide); await pg.screenshot(path=f"dz/{name}_desk.png",full_page=True); R['desk']=await pg.evaluate(CHECK)
            for tag,op in [('bank',"document.getElementById('bank').click()"),('expense',"document.getElementById(innerWidth<1000?'fab':'addTop').click()"),('wish',"document.querySelector('[data-edit=wish]').click()")]:
                await pg.evaluate(op); await pg.wait_for_timeout(500); await pg.evaluate(hide); await pg.screenshot(path=f"dz/{name}_{tag}.png"); R[tag]=await pg.evaluate(CHECK)
                await pg.evaluate("()=>{const b=document.querySelector('[data-close]');if(b)b.click()}"); await pg.wait_for_timeout(250)
            out[name]=R; await ctx.close()
        await b.close()
    J.dump(out,open('dz/report.json','w'),ensure_ascii=False,indent=1)
    for n,R in out.items():
        print('=====',n)
        for tag,v in R.items():
            print(' --',tag,'hscroll' if v['hscroll'] else '')
            if v['tap']: print('   TOQUE<44:',v['tap'][:14])
            if v['contrast']: print('   CONTRASTE:',v['contrast'][:12])
            if v['small']: print('   FONTE<12:',v['small'][:8])
asyncio.run(main()); srv.shutdown()
