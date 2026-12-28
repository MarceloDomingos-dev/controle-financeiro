{
const $=s=>document.querySelector(s);
const BRL=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const money=v=>BRL.format(Math.round((+v||0)*100)/100);
const pct=v=>Number.isFinite(v)?Math.round(v*100)+'%':'—';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const MS=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const todayStr=()=>{const d=new Date();return keyOf(d)+'-'+pad(d.getDate())};
const ym=k=>k.split('-').map(Number);
const dimOf=k=>{const[y,m]=ym(k);return new Date(y,m,0).getDate()};
const addMonth=(k,n)=>{const[y,m]=ym(k);return keyOf(new Date(y,m-1+n,1))};
const label=k=>{const[y,m]=ym(k);return MES[m-1]+' '+y};
const isKey=k=>/^\d{4}-\d{2}$/.test(k);
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5);
const num=s=>{s=String(s??'').trim().replace(/[R$\s ]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');const v=Number(s);return s&&Number.isFinite(v)?Math.round(v*100)/100:NaN};
const short=v=>v>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':String(Math.round(v));
const nice=v=>{if(v<=0)return 1;const p=10**Math.floor(Math.log10(v)),n=v/p;return(n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10)*p};
const TYPES={salario:'Salário',mesada:'Mesada',extra:'Extra',outro:'Outro'};
const CATS=[
 ['alim','Alimentação','#ff9f0a','<path d="M5 9h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.3 2.3 0 0 1 0 4.6H16M8.5 3.5V6M12 3.5V6"/>'],
 ['transp','Transporte','#0a84ff','<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14M8 20.5v-3M16 20.5v-3"/><circle cx="8.5" cy="14.2" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="14.2" r="1" fill="currentColor" stroke="none"/>'],
 ['lazer','Lazer','#bf5af2','<path d="m12 3.5 2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.4l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/>'],
 ['compras','Compras','#30b0c7','<path d="M5.5 8h13l-1 12h-11zM9 8V6.5a3 3 0 0 1 6 0V8"/>'],
 ['presente','Presentes','#ac8e68','<path d="M4 9h16v3.5H4zM5.5 12.5h13V20h-13zM12 9v11M12 9C10.6 5.6 7 5.2 7 7.6 7 8.8 8.6 9 12 9zM12 9c1.4-3.4 5-3.8 5-1.4 0 1.2-1.6 1.4-5 1.4z"/>'],
 ['saude','Saúde','#34c759','<path d="M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/>'],
 ['educ','Educação','#5e5ce6','<path d="M4.5 5.5a2 2 0 0 1 2-2h12.5v15H6.5a2 2 0 0 0-2 2zM4.5 20.5v-15M8.5 8h7"/>'],
 ['outros','Outros','#8e8e93','<circle cx="6" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none"/>']
].map(([id,n,c,d])=>({id,n,c,d}));
const CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
// A categoria "Com a Sofia" saiu do app: o que estava nela vai para Transporte (Uber, 99…) ou Outros
const catFix=(c,txt)=>CAT[c]?c:c==='sofia'&&/\b(uber|99|taxi|táxi|ônibus|onibus|metr[oô]|patinete)\b/i.test(txt||'')?'transp':'outros';
const catOf=id=>CAT[id]||CAT.outros;
const ico=c=>`<span class="ico" style="background:${c.c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${c.d}</svg></span>`;
const CHEV='<svg class="chev" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l6 6-6 6"/></svg>';
const PLUS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 7.5v9M7.5 12h9" stroke="var(--card)" stroke-width="2.2" stroke-linecap="round"/></svg>';
const LIST={expense:'expenses',income:'incomes',bill:'bills'};

const S={docs:{},month:keyOf(new Date()),tab:'home',q:'',cat:'',loaded:false,store:'',ro:false};
try{let t=localStorage.getItem('fin:tab');if(t==='renda'||t==='contas')t='mes';if(['home','gastos','graf','mes','rotina'].includes(t))S.tab=t}catch(e){}
let DB=null,loadT=0,CUR=null;

function norm(d,k){
  d=d&&typeof d==='object'?d:{};const A=x=>Array.isArray(x)?x.filter(o=>o&&typeof o==='object'):[];
  return regroup({v:1,investPct:Number.isFinite(+d.investPct)?Math.max(0,Math.min(100,+d.investPct)):30,
    incomes:A(d.incomes).map((i,n)=>({id:String(i.id||'i'+n),name:String(i.name||'Renda'),type:TYPES[i.type]?i.type:'outro',amount:+i.amount||0,...(i.type==='salario'&&!+i.day?{day:5,bd:true}:{day:+i.day||null,bd:!!i.bd}),received:!!i.received,...(typeof i.bk==='string'&&i.bk?{bk:i.bk}:{}),...((i.carry==null?i.type==='extra'&&/^saldo que veio de/i.test(String(i.name||'')):i.carry)?{carry:true}:{})})),
    bills:A(d.bills).map((b,n)=>{const wk=normWk(b.wk),parts=wk&&k?wkCount(k,wk.dow):Math.max(1,Math.min(31,Math.round(+b.parts)||1)),pn=b.paidN!=null&&Number.isFinite(+b.paidN)?Math.round(+b.paidN):(b.paid?parts:0),paidN=Math.max(0,Math.min(parts,pn));
      return{id:String(b.id||'b'+n),name:String(b.name||'Conta'),amount:wk&&k?r2(wk.price*parts):+b.amount||0,...(wk?{wk}:{}),day:+b.day||null,bd:!!b.bd,outside:!!b.outside,track:b.track==null?!b.outside:!!b.track,parts,paidN,paid:paidN>=parts,man:Math.max(0,Math.min(paidN,Math.round(+b.man)||0)),card:b.card==null?/cart[aã]o|fatura/i.test(String(b.name||'')):!!b.card}}),
    reserves:A(d.reserves).map((r,n)=>({id:String(r.id||'r'+n),name:String(r.name||'Reserva').slice(0,60),amount:Math.max(0,r2(+r.amount||0)),date:/^\d{4}-\d{2}-\d{2}$/.test(r.date)?r.date:''})).filter(r=>r.amount>0),
    seen:Array.isArray(d.seen)?d.seen.filter(x=>typeof x==='string').slice(-4000):[],
    expenses:A(d.expenses).map((e,n)=>({id:String(e.id||'e'+n),date:/^\d{4}-\d{2}-\d{2}$/.test(e.date)?e.date:'',desc:String(e.desc||''),cat:catFix(e.cat,e.desc),amount:+e.amount||0,t:+e.t||0,...(e.fx?{fx:1}:{}),...(typeof e.bk==='string'&&e.bk?{bk:e.bk}:{}),...(typeof e.bn==='string'&&e.bn?{bn:e.bn.slice(0,80)}:{}),...(/^\d{2}:\d{2}$/.test(e.time)?{time:e.time}:{}),...normSplit(e)})),
    groups:A(d.groups).map((g,n)=>({id:String(g.id||'g'+n),name:String(g.name||'').slice(0,60),shares:normShares(g.shares)}))});
}
// Divisão: um grupo junta um ou mais gastos (ex.: churrasco = mercado + açougue + sorveteria) e guarda as partes dos outros.
// Cada gasto do grupo tem total (o que saiu da conta) e amount (a minha parte, proporcional). Só amount conta como gasto.
function normShares(L){return(Array.isArray(L)?L:[]).filter(o=>o&&typeof o==='object').map((x,j)=>({id:String(x.id||'s'+j),who:String(x.who||'').slice(0,40),v:Math.round((+x.v||0)*100)/100,got:!!x.got,...(typeof x.bk==='string'&&x.bk?{bk:x.bk}:{})})).filter(x=>x.v>0)}
const r2=v=>Math.round(v*100)/100;
// Conta que se repete toda semana (ex.: corte de cabelo toda quinta): wk={dow:0..6 (0=domingo),price}. Vezes e valor do mês saem da contagem desse dia da semana no mês.
function normWk(w){const dow=Math.round(+w?.dow),price=r2(+w?.price);return w&&typeof w==='object'&&dow>=0&&dow<=6&&price>0?{dow,price}:null}
function wkCount(k,dow){const[y,m]=ym(k);let n=0;for(let d=1,N=dimOf(k);d<=N;d++)if(new Date(y,m-1,d).getDay()===dow)n++;return n}
const WKD3=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function regroup(d){
  for(const e of d.expenses)if(e._split){const id='g'+e.id;if(!d.groups.some(g=>g.id===id))d.groups.push({id,name:e.desc,shares:e._split});e.grp=id;delete e._split} // formato antigo (divisão num gasto só)
  const ids=new Set(d.groups.map(g=>g.id));for(const e of d.expenses)if(e.grp&&!ids.has(e.grp))delete e.grp;
  d.groups=d.groups.filter(g=>d.expenses.some(e=>e.grp===g.id));
  for(const e of d.expenses)if(!e.grp&&e.total){e.amount=e.total;delete e.total}
  for(const g of d.groups){const its=d.expenses.filter(e=>e.grp===g.id);for(const e of its)if(!(e.total>0))e.total=e.amount;
    const T=its.reduce((a,e)=>a+e.total,0),O=g.shares.reduce((a,x)=>a+x.v,0),mine=r2(Math.max(T-O,0));let acc=0;
    its.forEach(e=>{e.amount=T>0?r2(e.total*mine/T):0;acc+=e.amount});if(its.length){const big=its.reduce((a,b)=>b.total>a.total?b:a);big.amount=r2(big.amount+mine-acc)}}
  return d}
const grpOf=(d,e)=>e&&e.grp&&d?d.groups.find(g=>g.id===e.grp):null;
const grpTotal=(d,g)=>d.expenses.filter(e=>e.grp===g.id).reduce((a,e)=>a+(e.total||e.amount),0);
const grpDate=(d,g)=>d.expenses.filter(e=>e.grp===g.id).map(e=>e.date).sort()[0]||'';
const owedG=g=>g.shares.filter(x=>!x.got).reduce((a,x)=>a+x.v,0);
const EMPTY=norm({});
// Gasto dividido: amount = a minha parte (é o que conta como gasto); total = o que saiu da conta; split = partes dos outros.
function normSplit(e){const L=normShares(e.split),X=Array.isArray(e.xbk)?e.xbk.filter(x=>typeof x==='string'&&x).slice(0,20):[];
  return{...(+e.total>0?{total:r2(+e.total)}:{}),...(typeof e.grp==='string'&&e.grp?{grp:e.grp}:{}),...(L.length?{_split:L}:{}),...(X.length?{xbk:X}:{})}}
const paidOf=e=>e.total||e.amount; // o que saiu (ou vai sair) da conta
function calc(k){
  const d=S.docs[k]||EMPTY,inc=d.incomes,bills=d.bills,ex=d.expenses;
  const sm=a=>a.reduce((s,x)=>s+x.amount,0);
  const prev=sm(inc),rec=sm(inc.filter(i=>i.received)),sal=sm(inc.filter(i=>i.type==='salario'));
  const fix=sm(bills.filter(b=>!b.outside&&!b.card)),card=sm(bills.filter(b=>!b.outside&&b.card)),fora=sm(bills.filter(b=>b.outside));
  const ip=d.investPct,inv=sal*ip/100,sobra=prev-fix-card-inv,owed=d.groups.reduce((t,g)=>t+owedG(g),0),gasto=sm(ex.filter(x=>!x.fx))+owed,res=sm(d.reserves),disp=sobra-gasto,avail=disp-res; // reserva continua no orçamento do mês (Disponível); só não conta como livre para as semanas e dias // parte de alguém que ainda não pagou conta como gasto meu até o Pix chegar (ou eu marcar como recebida)
  const dim=dimOf(k),tk=keyOf(new Date()),phase=k<tk?'past':k>tk?'future':'now';
  const day=phase==='now'?new Date().getDate():phase==='past'?dim:0;
  const left=phase==='now'?dim-day+1:phase==='future'?dim:0;
  const lim=sobra-res,free=Math.max(lim,0),resDue=d.reserves.reduce((t,r)=>t+(r.date&&r.date.slice(0,7)===k&&+r.date.slice(8)<=day?r.amount:0),0),exp=free*day/dim+resDue,plannedWeek=free/dim*7;
  const perWeek=phase==='now'?Math.max(avail,0)/left*Math.min(7,left):phase==='future'?plannedWeek:gasto/dim*7;
  const perDay=phase==='now'?Math.max(avail,0)/left:phase==='future'?free/dim:gasto/dim;
  return{k,d,inc,bills,ex,prev,rec,sal,fix,card,fora,ip,inv,sobra,gasto,owed,res,lim,avail,disp,dim,phase,day,left,exp,plannedWeek,perWeek,perDay,
    incRec:inc.filter(i=>i.received).length,billPaid:bills.filter(b=>b.track&&b.paid).length,billN:bills.filter(b=>b.track).length};
}
function status(c){
  const ofInc=c.prev>0?` · ${pct(c.gasto/c.prev)} da sua renda`:'';
  if(c.prev<=0)return{k:'good',t:'Falta a renda',s:'Adicione sua renda e suas contas fixas para eu calcular quanto você pode gastar.'};
  if(c.phase==='future')return{k:'good',t:'Mês planejado',s:`Você vai ter ${money(c.lim)} livres: uns ${money(c.plannedWeek)} por semana.`};
  if(c.sobra<=0)return{k:'bad',t:'Sem sobra no mês',s:'As contas fixas e o investimento já usam toda a renda prevista.'};
  if(c.disp<0)return{k:'bad',t:c.phase==='past'?'Mês fechou no vermelho':'Passou do limite',s:`Os gastos passaram ${money(-c.disp)} do que sobrava no mês.`};
  if(c.phase==='past')return{k:'good',t:'Mês fechado',s:`Você gastou ${money(c.gasto)} no dia a dia${ofInc}.`};
  const r=c.exp>0?c.gasto/c.exp:0,diff=c.gasto-c.exp;
  if(r>1.25)return{k:'bad',t:'Gastando muito',s:`${money(diff)} acima do ritmo até hoje${ofInc}. Segure os gastos nos próximos dias.`};
  if(r>1.05)return{k:'warn',t:'Um pouco acima',s:`${money(diff)} acima do ritmo até hoje. Dá para compensar gastando menos esta semana.`};
  if(r>=.7)return{k:'good',t:'No ritmo',s:`Você gastou ${money(c.gasto)} de ${money(c.exp)} esperados até hoje.`};
  return{k:'good',t:'Gastando pouco',s:`Gastou ${money(c.gasto)} até hoje e o ritmo permitia ${money(c.exp)}. Está sobrando ${money(-diff)}.`};
}
// Orçamento de cada semana. Mês atual: semanas passadas mantêm o planejado (dias × sobra/dias do mês); da semana atual em diante divide o que sobrava no começo dela pelos dias que faltam, então estourar uma semana encolhe as próximas.
// A reserva pesa só no dia (e na semana) em que será gasta: ali o orçamento ganha o valor reservado.
function resOn(c,d){return c.d.reserves.reduce((t,r)=>t+(r.date&&r.date.slice(0,7)===c.k&&+r.date.slice(8)===d?r.amount:0),0)}
function weekBudget(c,da){const free=Math.max(c.lim,0),rIn=w=>{let t=0;for(let d=w.a;d<=w.b;d++)t+=resOn(c,d);return t},plan=w=>free/c.dim*(w.b-w.a+1)+rIn(w);
  if(c.phase!=='now')return plan;
  const W=weeksOf(c.k),cw=W.find(w=>c.day>=w.a&&c.day<=w.b);let before=0;for(let d=1;d<cw.a;d++)before+=da[d];
  const rate=Math.max(free-before,0)/(c.dim-cw.a+1);
  return w=>w.a<cw.a?plan(w):rate*(w.b-w.a+1)+rIn(w)}
function weeksOf(k){const[y,m]=ym(k),dim=dimOf(k),out=[];let a=1;while(a<=dim){const dow=(new Date(y,m-1,a).getDay()+6)%7,b=Math.min(dim,a+6-dow);out.push({a,b});a=b+1}return out}
function daily(c){const a=new Array(c.dim+1).fill(0);for(const e of c.ex)if(!e.fx&&e.date.slice(0,7)===c.k){const d=+e.date.slice(8);if(d>=1&&d<=c.dim)a[d]+=e.amount}for(const g of c.d.groups){const o=owedG(g);if(o<=0)continue;const gd=grpDate(c.d,g),d=gd&&gd.slice(0,7)===c.k?+gd.slice(8):1;if(d>=1&&d<=c.dim)a[d]+=o}return a}
function catTotals(c){const m={};for(const e of c.ex)if(!e.fx)m[e.cat]=(m[e.cat]||0)+e.amount;return CATS.filter(x=>m[x.id]>0).map(x=>({...x,v:m[x.id]})).sort((a,b)=>b.v-a.v)}
const keys=()=>Object.keys(S.docs).filter(isKey).sort();
const prevKey=k=>keys().filter(x=>x<k).pop();
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
const HOL={};
function holidays(y){if(HOL[y])return HOL[y];const gf=easter(y);gf.setDate(gf.getDate()-2);return HOL[y]=new Set(['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'].map(x=>y+'-'+x).concat(keyOf(gf)+'-'+pad(gf.getDate())))}
function bizDay(k,n,mf){const[y,m]=ym(k),H=holidays(y),dim=dimOf(k);let c=0;for(let d=1;d<=dim;d++){const w=new Date(y,m-1,d).getDay();if(w===0||(mf&&w===6)||H.has(k+'-'+pad(d)))continue;if(++c===n)return d}return dim}
const effDay=(x,k)=>x.day?(x.bd?bizDay(k,x.day,x.type==='salario'):x.day):null;
const dayTxt=(x,k,pre)=>x.day?(x.bd?`${pre} ${effDay(x,k)} (${x.day}º dia útil)`:`${pre} ${x.day}`):'';
function ensure(k,how='copy'){
  if(S.docs[k])return S.docs[k];
  const p=prevKey(k),src=p&&S.docs[p],d=norm({investPct:src?src.investPct:30});
  if(src&&how==='copy'){d.incomes=src.incomes.filter(i=>i.type!=='extra').map(({bk,...i})=>({...i,id:uid(),received:false}));d.bills=norm({bills:src.bills.filter(b=>!b.card).map(b=>({...b,id:uid(),paidN:0,paid:false,man:0}))},k).bills}
  S.docs[k]=d;return d;
}
function dayName(ds){
  if(!ds)return'Sem data';const[y,m,d]=ds.split('-').map(Number),dt=new Date(y,m-1,d),t=new Date();t.setHours(0,0,0,0);
  const diff=Math.round((t-dt)/864e5);if(diff===0)return'Hoje';if(diff===1)return'Ontem';
  const s=dt.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1);
}
const shortDate=ds=>{if(!ds)return'';const[,m,d]=ds.split('-').map(Number);return d+' '+MS[m-1]};
const exItem=(e,withDate)=>{const c=catOf(e.cat);return`<button class="it" data-edit="expense" data-id="${esc(e.id)}">${ico(c)}<span class="t"><b data-ut>${esc(e.desc||c.n)}</b><small>${esc(c.n)}${withDate&&e.date?' · '+esc(shortDate(e.date)):''}${e.time?' · '+e.time:''}${e.fx?' · já descontado na conta fixa':''}${e.grp?(()=>{const dd=S.docs[e.date.slice(0,7)],g=grpOf(dd,e);return g?` · <span data-ut>${esc(g.name||'dividido')}</span> (dividido), total ${money(e.total)}`:''})():''}</small></span><span class="a${e.fx?' mu':''}">− ${money(e.amount)}</span></button>`};
const sortEx=a=>a.slice().sort((x,y)=>y.date.localeCompare(x.date)||(y.time||'').localeCompare(x.time||'')||y.t-x.t);

function render(){
  document.body.dataset.tab=S.tab;
  for(const b of document.querySelectorAll('.tabs button'))b.setAttribute('aria-current',b.dataset.tab===S.tab?'page':'false');
  const[y,m]=ym(S.month);$('#mtitle').innerHTML=S.tab==='rotina'&&matchMedia('(max-width:999px)').matches?'Rotina':`${MES[m-1]} <small>${y}</small>`;
  const c=CUR=calc(S.month);
  renderHome(c);renderGastos(c);renderGraf(c);renderRenda(c);renderContas(c);renderRotina();drawAll();
}

// O valor do anel ocupa no máximo ~64% da largura do círculo; valores compridos diminuem a fonte.
// Etiqueta "ritmo ideal" encostada na bolinha, sempre por fora do anel
let MKA=null;
function placeMk(){const L=$('#mkL'),R=L&&L.closest('.ring'),H=R&&R.closest('.hero');if(!R||MKA==null||L.hidden)return;
  const W=R.clientWidth,k=W/220,ux=Math.cos(MKA),uy=Math.sin(MKA),rr=R.getBoundingClientRect(),hr=H.getBoundingClientRect();
  // nas laterais a etiqueta quebra em duas linhas para caber entre o anel e a borda do cartão
  L.classList.toggle('two',Math.abs(ux)>.45);const w=L.offsetWidth,h=L.offsetHeight,ext=Math.abs(ux)*w/2+Math.abs(uy)*h/2;
  const r=(92+9)*k+5+ext;let x=W/2+ux*r,y=W/2+uy*r;
  const pad=parseFloat(getComputedStyle(H).paddingLeft)||20,minX=hr.left-rr.left+pad+w/2,maxX=hr.right-rr.left-pad-w/2;x=Math.min(Math.max(x,minX),maxX); // mesma sobra do conteúdo do cartão: nunca encosta na borda
  L.style.left=x.toFixed(1)+'px';L.style.top=y.toFixed(1)+'px';
  R.style.marginBottom=Math.max(0,Math.ceil(y+h/2-W+4))+'px';R.style.marginTop=Math.max(0,Math.ceil(h/2-y-6))+'px'} // sempre por fora do anel: abre espaço embaixo/em cima quando precisa
function fitRing(){placeMk();setTimeout(placeMk,300);const b=$('#hV'),r=b&&b.closest('.ring');if(!r||!r.clientWidth)return;b.style.fontSize='';
  const max=r.clientWidth*.64;let fs=parseFloat(getComputedStyle(b).fontSize)||24;let n=0;while(b.scrollWidth>max&&fs>13&&n++<30){fs-=.5;b.style.fontSize=fs+'px'}}
addEventListener('resize',()=>fitRing());if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitRing());
function renderHome(c){
  const doc=S.docs[S.month],setup=$('#setup'),showSetup=S.loaded&&!doc;
  $('#hero').hidden=showSetup;setup.hidden=!showSetup;$('#homeBody').hidden=!S.loaded||showSetup;
  if(showSetup){const p=prevKey(S.month);
    setup.innerHTML=`<h2>${label(S.month)} ainda está vazio</h2><p class="mute">${p?`Posso montar o mês com a renda fixa e as contas de ${label(p)}. Os extras não entram, e tudo começa como não recebido e não pago.`:'Comece adicionando sua renda e suas contas fixas.'}</p><div class="acts">${p?`<button class="btn" data-act="copy">Copiar de ${label(p)}</button>`:''}<button class="btn alt" data-act="blank">Começar do zero</button></div>`;return}
  if(!S.loaded)return;
  renderBankCard(c);renderRes(c);renderWish(c);
  const pd=$('#pend');pd.hidden=!PEND.length;if(PEND.length)pd.textContent=`${PEND.length} ${PEND.length===1?'lançamento novo do banco espera':'lançamentos novos do banco esperam'} você classificar`;
  const st=status(c),C=2*Math.PI*92,hero=$('#hero');hero.dataset.k=st.k;
  const f=c.sobra>0?Math.min(Math.max(c.gasto/c.sobra,0),1):(c.prev>0?1:0),prg=$('#prg');
  prg.setAttribute('stroke-dasharray',`${(f*C).toFixed(1)} ${C.toFixed(1)}`);prg.style.opacity=f>.003?1:0;
  const mk=$('#mk'),showMk=c.phase==='now'&&c.sobra>0;mk.style.display=showMk?'':'none';$('#mkL').hidden=!showMk;const mf=showMk?Math.min(c.exp/c.sobra,1):0;MKA=showMk?(mf*360-90)*Math.PI/180:null; // o ponto do ritmo usa o mesmo valor do texto (esperado até hoje ÷ sobra), inclusive reservas que vencem
  if(showMk){const a=(mf*360-90)*Math.PI/180;mk.setAttribute('cx',(110+92*Math.cos(a)).toFixed(1));mk.setAttribute('cy',(110+92*Math.sin(a)).toFixed(1))}
  $('#hL').textContent=c.phase==='past'?(c.disp>=0?'Sobrou':'Faltou'):'Disponível';
  const v=money(c.phase==='past'?Math.abs(c.disp):c.avail),hv=$('#hV');hv.textContent=v;fitRing();
  $('#hS').textContent=c.phase==='future'?'para gastar no mês':`de ${money(c.prev)} do mês`;$('#hT').textContent=st.t;$('#hP').textContent=st.s;
  const[,m]=ym(S.month),da=daily(c);let wt;
  if(c.phase==='now'){const w=weeksOf(S.month).find(w=>c.day>=w.a&&c.day<=w.b);let g=0;for(let d=w.a;d<=w.b;d++)g+=da[d];
    wt={l:`Esta semana · ${w.a===w.b?w.a:w.a+'–'+w.b} ${MS[m-1]}`,g,o:weekBudget(c,da)(w)}}
  else wt={l:c.phase==='past'?'Gasto no mês':'Gasto até agora',g:c.gasto,o:Math.max(c.sobra,0)};
  const r=wt.o>0?wt.g/wt.o:(wt.g>0?2:0);
  $('#tiles').innerHTML=`<div class="tile"><span>${c.phase==='past'?'Média por semana':'Por semana'}</span><b>${money(c.perWeek)}</b><small>${c.phase==='now'?(c.disp>0?`faltam ${c.left} dias`:'limite atingido'):c.phase==='future'?'planejado':`planejado: ${short(c.plannedWeek)}`}</small></div>
  <div class="tile"><span>${c.phase==='past'?'Média por dia':'Por dia'}</span><b>${money(c.perDay)}</b><small>${c.phase==='now'?`até o dia ${c.dim}`:c.phase==='future'?'planejado':`em ${c.dim} dias`}</small></div>
  <div class="tile wk"><div class="wkh"><span>${wt.l}</span><b>${money(wt.g)} <small>de ${money(wt.o)}</small></b></div><div class="bar"><i class="${r>1?'bad':r>.9?'warn':''}" style="width:${(Math.min(r,1)*100).toFixed(1)}%"></i></div></div>`;
  const row=(l,v,o={})=>{const tag=o.tab?'button':'div';return`<${tag} class="row${o.t?' tot':''}"${o.tab?` data-tab="${o.tab}"`:''}><span class="l">${l}${o.sub?`<small>${o.sub}</small>`:''}</span><span class="v ${o.v||''}">${v}</span>${o.tab?CHEV:''}</${tag}>`};
  const salP=c.inc.find(i=>i.type==='salario'&&!i.received&&i.day);
  $('#resumo').innerHTML=row('Entradas previstas',money(c.prev),salP?{sub:[TYPES.salario,dayTxt(salP,S.month,'dia')].join(' · ')}:{})
    +row('Já caiu na conta',money(c.rec),{tab:'renda',sub:`${c.incRec} de ${c.inc.length} ${c.inc.length===1?'fonte':'fontes'} de renda`,v:'pos'})
    +row('Contas fixas do seu bolso','− '+money(c.fix),{tab:'contas',sub:`${c.billPaid} de ${c.billN} contas pagas`})
    +(c.card>0||c.bills.some(b=>b.card)?row('Fatura do cartão','− '+money(c.card),{tab:'contas',sub:c.bills.filter(b=>b.card&&!b.outside).every(b=>b.paid)?'paga':'a pagar'}):'')
    +row('Investimento','− '+money(c.inv),{sub:`${c.ip}% do salário`})
    +row('Sobra do mês',money(c.sobra),{t:1,sub:'antes dos gastos do dia a dia'})
    +row('Gastos do dia a dia','− '+money(c.gasto),{tab:'gastos',sub:c.prev>0?`${pct(c.gasto/c.prev)} da renda do mês`:''})
    +(c.res>0?row('Dinheiro reservado','− '+money(c.res),{sub:'continua no orçamento do mês, só não está disponível'}):'')
    +row(c.avail<0?'Passou do limite':'Disponível agora',money(c.avail),{t:1,v:c.avail<0?'neg':'pos',sub:'o que ainda pode gastar'})
    +row('Pago por fora',money(c.fora),{sub:'só registro, não sai do salário',v:'mu'});
  const rec=sortEx(c.ex).slice(0,5);
  $('#recent').innerHTML=rec.length?rec.map(e=>exItem(e,true)).join(''):`<p class="empty">Nenhum gasto neste mês ainda.<br>Toque no + para anotar o primeiro.</p>`;
}

function renderGastos(c){
  const q=S.q.trim().toLowerCase();
  const list=sortEx(c.ex.filter(e=>(!S.cat||e.cat===S.cat)&&(!q||e.desc.toLowerCase().includes(q)||catOf(e.cat).n.toLowerCase().includes(q))));
  const tot=list.reduce((s,e)=>s+(e.fx?0:e.amount),0);
  $('#gSum').textContent=list.length?`${money(tot)} · ${list.length} ${list.length===1?'gasto':'gastos'}`:'';
  $('#chips').innerHTML=`<button class="chip" data-chip="" aria-pressed="${!S.cat}">Todas</button>`+CATS.map(x=>`<button class="chip" data-chip="${x.id}" aria-pressed="${S.cat===x.id}">${x.n}</button>`).join('');
  if(!S.loaded){$('#glist').innerHTML='<p class="empty">Carregando…</p>';return}
  if(!list.length){$('#glist').innerHTML=`<p class="empty">${c.ex.length?'Nenhum gasto encontrado com esse filtro.':'Nenhum gasto neste mês ainda.'}</p><button class="addrow" data-add="expense">${PLUS}Adicionar gasto</button>`;return}
  let h='',cur=null;
  for(const e of list){if(e.date!==cur){cur=e.date;const dt=list.filter(x=>x.date===cur).reduce((s,x)=>s+(x.fx?0:x.amount),0);h+=`<div class="dayh"><span>${esc(dayName(cur))}</span><span class="nw">${money(dt)}</span></div>`}h+=exItem(e,false)}
  $('#glist').innerHTML=h;
}

function renderGraf(c){
  const[y,m]=ym(S.month);$('#gTitle').textContent=`Gráficos de ${MES[m-1].toLowerCase()}`;
  const parts=[{n:'Contas fixas',v:c.fix,c:'#0a84ff'},...(c.card>0?[{n:'Fatura do cartão',v:c.card,c:'#ff375f'}]:[]),{n:'Investimento',v:c.inv,c:'#5e5ce6'},{n:'Gastos do dia a dia',v:c.gasto,c:'#ff9f0a'}];
  if(c.disp>0)parts.push({n:'Ainda livre',v:c.disp,c:'var(--g)'});
  const base=Math.max(c.prev,c.fix+c.card+c.inv+c.gasto);
  $('#distSub').textContent=c.prev>0?`de ${money(c.prev)} previstos`:'';
  if(SEL.dist&&!parts.some(p=>p.n===SEL.dist&&p.v>0))SEL.dist=null;const dOn=p=>SEL.dist===p.n?' on':'';
  $('#distBar').classList.toggle('has',!!SEL.dist);$('#distRows').classList.toggle('has',!!SEL.dist);
  $('#distBar').innerHTML=base>0?parts.filter(p=>p.v>0).map(p=>`<i class="${dOn(p)}" data-di="${p.n}" style="width:${(p.v/base*100).toFixed(2)}%;background:${p.c}" title="${p.n}"></i>`).join(''):'';
  $('#distRows').innerHTML=(base>0?parts:[]).map(p=>`<div class="drow${dOn(p)}" data-di="${p.n}"><i style="background:${p.c}"></i><span>${p.n}</span><span class="p">${c.prev>0?pct(p.v/c.prev):''}</span><span class="v">${money(p.v)}</span></div>`).join('')
    +(c.disp<0?`<div class="drow"><i style="background:#ff3b30"></i><span>Faltou</span><span class="p"></span><span class="v" style="color:var(--r)">${money(-c.disp)}</span></div>`:'')
    +(base>0?'':'<p class="empty">Adicione sua renda para ver a divisão.</p>');
  const cats=catTotals(c),tot=c.gasto-c.owed,R=78,CC=2*Math.PI*R;let off=0,segs='';const gap=cats.length>1?2.2:0;
  const sc=cats.find(x=>x.id===SEL.cat)||null;if(!sc)SEL.cat=null;
  for(const x of cats){const L=x.v/tot*CC;segs+=`<circle class="seg${sc===x?' on':''}" data-ci="${x.id}" cx="100" cy="100" r="${R}" fill="none" stroke="${x.c}" stroke-width="${sc===x?32:26}" stroke-dasharray="${Math.max(L-gap,.6).toFixed(2)} ${CC.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 100 100)"/>`;off+=L}
  $('#donut').classList.toggle('has',!!sc);
  $('#donut').innerHTML=`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--fill)" stroke-width="26"/>${segs}</svg><div class="dnc">${sc?`<span>${sc.n}</span><b>${money(sc.v)}</b><span>${pct(sc.v/tot)}</span>`:`<span>${tot>0?'Total':'Sem gastos'}</span><b>${money(tot)}</b>`}</div>`;
  $('#catRows').innerHTML=cats.length?cats.map(x=>`<button class="crow" data-catf="${x.id}">${ico(x)}<span class="cn">${x.n} <span class="mute">${pct(x.v/tot)}</span></span><span class="cv">${money(x.v)}</span><span class="cp"><i style="width:${(x.v/cats[0].v*100).toFixed(1)}%;background:${x.c}"></i></span></button>`).join(''):'<p class="mute" style="margin:0;font-size:15px">Os gastos que você anotar aparecem aqui divididos por categoria.</p>';
  const top=c.ex.filter(e=>!e.fx).slice().sort((a,b)=>b.amount-a.amount).slice(0,5);
  $('#topList').innerHTML=top.length?top.map(e=>exItem(e,true)).join(''):'<p class="empty">Nada por aqui ainda.</p>';
  const da=daily(c),wb=weekBudget(c,da);
  $('#weeks').innerHTML=weeksOf(S.month).map(w=>{let g=0;for(let d=w.a;d<=w.b;d++)g+=da[d];const o=wb(w),r=o>0?g/o:(g>0?2:0);
    const cur=c.phase==='now'&&c.day>=w.a&&c.day<=w.b,fut=c.phase==='future'||(c.phase==='now'&&w.a>c.day);
    return`<div class="wrow${cur?' cur':''}${fut?' fut':''}"><span class="wl">${w.a===w.b?w.a:w.a+'–'+w.b} ${MS[m-1]}${cur?'<span class="nowb">agora</span>':''}</span><span class="wv">${money(g)} / ${money(o)}</span><div class="bar"><i class="${r>1?'bad':r>.9?'warn':''}" style="width:${(Math.min(r,1)*100).toFixed(1)}%"></i></div></div>`}).join('');
  const ks=keys();let cum=0,rows='',T={p:0,f:0,c:0,i:0,g:0,d:0};
  for(const k of ks){const x=calc(k);cum+=x.inv;T.p+=x.prev;T.f+=x.fix;T.c+=x.card;T.i+=x.inv;T.g+=x.gasto;T.d+=x.disp;
    rows+=`<tr class="${k===S.month?'on':''}"><td><button class="link" data-month="${k}">${label(k)}</button></td><td>${money(x.prev)}</td><td>${money(x.fix)}</td><td>${money(x.card)}</td><td>${money(x.inv)}</td><td>${money(x.gasto)}</td><td class="${x.disp<0?'neg':'pos'}">${money(x.disp)}</td><td>${money(cum)}</td></tr>`}
  $('#hist').innerHTML=ks.length?`<thead><tr><th>Mês</th><th>Entradas</th><th>Contas fixas</th><th>Cartão</th><th>Investido</th><th>Gastos</th><th>Sobrou</th><th>Investido acumulado</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>Total</td><td>${money(T.p)}</td><td>${money(T.f)}</td><td>${money(T.c)}</td><td>${money(T.i)}</td><td>${money(T.g)}</td><td class="${T.d<0?'neg':'pos'}">${money(T.d)}</td><td>${money(cum)}</td></tr></tfoot>`:'';
  if(0)$('#mLine').textContent=S.docs[S.month]?`${MES[m-1]}: entrou ${money(c.prev)}, saiu ${money(c.fix+c.card+c.gasto)}, investiu ${money(c.inv)} e ${c.disp>=0?'sobrou':'faltou'} ${money(Math.abs(c.disp))}.`:'';
}

function renderRenda(c){
  $('#rSum').textContent=c.inc.length?`${money(c.rec)} de ${money(c.prev)} já caiu`:'';
  const rows=c.inc.map(i=>`<div class="it"><button class="tg" data-tg="income" data-id="${esc(i.id)}" aria-pressed="${i.received}" aria-label="${i.received?'Marcar como não recebido':'Marcar como recebido'}: ${esc(i.name)}"><i></i></button><button class="itm" data-edit="income" data-id="${esc(i.id)}"><span class="t"><b data-ut>${esc(i.name)}</b><small>${[TYPES[i.type],i.received?'já caiu':'a receber',dayTxt(i,S.month,'dia')].filter(Boolean).join(' · ')}</small></span><span class="a${i.received?'':' mu'}">${money(i.amount)}</span></button></div>`).join('');
  $('#rlist').innerHTML=(S.loaded?rows||'<p class="empty">Nenhuma fonte de renda neste mês.</p>':'<p class="empty">Carregando…</p>')+`<button class="addrow" data-add="income">${PLUS}Adicionar fonte de renda</button>`;
  renderShares();
  $('#invBox').innerHTML=`<div class="ch"><h2>Investimento</h2><b class="nw">${money(c.inv)}</b></div><div class="inv-r"><div class="step"><button data-inv="-5" aria-label="Diminuir 5%">−</button><input id="invIn" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="0" value="${c.ip||''}" aria-label="Porcentagem do salário para investir"><span class="pc">%</span><button data-inv="5" aria-label="Aumentar 5%">+</button></div><span>do salário</span></div><p class="mute" style="margin:0;font-size:14px">Sai da conta antes da sobra. Só conta a renda do tipo Salário (${money(c.sal)} este mês).</p>`;
}

function renderAcct(){const a=$('#acct');if(!a)return;a.hidden=!S.user;if(!S.user)return;
  a.innerHTML=`<div class="group"><div class="arow"><span>Conta</span><span class="em">${esc(S.user.email||'')}</span></div><div class="arow langr"><label for="langSel">Idioma</label><select id="langSel">${[['auto','Automático'],['pt','Português'],['en','English'],['es','Español']].map(([v,n])=>`<option value="${v}"${(window.FIN_LANGPREF||'auto')===v?' selected':''}>${n}</option>`).join('')}</select></div><button type="button" class="arow out" data-signout>Sair</button></div><small class="vl">Idioma do aparelho: ${esc(window.FIN_DEVLANG||'')}</small><small class="vl">Versão do app: ${APPV} · status: ${esc($('#sync').title||'')}</small>`}
const APPV='94';
function renderContas(c){renderAcct();
  $('#cSum').textContent=c.billN?`${c.billPaid} de ${c.billN} pagas`:'';
  const toPay=c.bills.filter(b=>b.track).reduce((s,b)=>s+b.amount*(1-b.paidN/b.parts),0);
  const hasCard=c.card>0||c.bills.some(b=>b.card&&!b.outside); // sem fatura no mês, sem o quadro do cartão
  $('#cStats').style.gridTemplateColumns=hasCard?'':'repeat(2,minmax(0,1fr))';
  $('#cStats').innerHTML=`<div><span>Contas fixas</span><b>${money(c.fix)}</b></div>${hasCard?`<div><span>Cartão</span><b>${money(c.card)}</b></div>`:''}<div><span>Falta pagar</span><b>${money(toPay)}</b></div>`;
  const bl=c.bills.slice().sort((a,b)=>(effDay(a,S.month)||99)-(effDay(b,S.month)||99));
  const rows=bl.map(b=>{const part=b.parts>1&&b.paidN>0&&!b.paid;
    const lead=b.track?`<button class="tg${part?' part':''}" style="--p:${(b.paidN/b.parts).toFixed(3)}" data-tg="bill" data-id="${esc(b.id)}" aria-pressed="${b.paid}" aria-label="${b.parts>1?(b.paid?'Zerar pagamentos':'Marcar mais um pagamento'):(b.paid?'Marcar como não paga':'Marcar como paga')}: ${esc(b.name)}"><i></i></button>`:`<span class="reg" title="Só registro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="3.5" width="13" height="17" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h3"/></svg></span>`;
    const st=!b.track?'só registro':b.parts>1?`${b.paidN} de ${b.parts} pagos · ${money(b.amount/b.parts)} cada${b.paidN<b.parts?` · faltam ${money(b.amount*(b.parts-b.paidN)/b.parts)}`:''}`:(b.paid?'paga':'a pagar');
    return{card:b.card,h:`<div class="it">${lead}<button class="itm" data-edit="bill" data-id="${esc(b.id)}"><span class="t"><b data-ut>${esc(b.name)}${b.outside?'<span class="badge">por fora</span>':''}</b><small>${[st,dayTxt(b,S.month,'vence dia')].filter(Boolean).join(' · ')}</small></span><span class="a${b.outside?' mu':''}">${money(b.amount)}</span></button></div>`}});
  const fixRows=rows.filter(x=>!x.card).map(x=>x.h).join(''),cardRows=rows.filter(x=>x.card).map(x=>x.h).join('');
  $('#clist').innerHTML=(S.loaded?fixRows||'<p class="empty">Nenhuma conta fixa neste mês.</p>':'<p class="empty">Carregando…</p>')+`<button class="addrow" data-add="bill">${PLUS}Adicionar conta fixa</button>`;
  $('#cardlist').innerHTML=(S.loaded?cardRows||'<p class="empty">Nenhuma fatura neste mês.</p>':'')+`<button class="addrow" data-add="card">${PLUS}Adicionar fatura de cartão</button>`;
}

function axisY(W,H,pl,pt,pb,ymax,step){let s='';for(let v=0;v<=ymax+1e-6;v+=step){const yy=pt+(H-pt-pb)*(1-v/ymax);s+=`<line class="gl" x1="${pl}" x2="${W}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}"/><text class="ax" x="${pl-8}" y="${(yy+4).toFixed(1)}" text-anchor="end">${short(v)}</text>`}return s}
function xTicks(dim,W){return W<520?[1,8,15,22,dim]:[1,5,10,15,20,25,dim]}
// Gráficos interativos: tocar ou arrastar escolhe um dia (ou um mês) e o quadro acima do gráfico mostra os valores.
const SEL={k:null,cum:null,days:null,mons:null,cat:null,dist:null};
function selOf(id){if(SEL.k!==S.month){SEL.k=S.month;SEL.cum=SEL.days=SEL.mons=null}return SEL[id]}
const dStr=(c,d)=>c.k+'-'+pad(d);
function cumOf(c,da){const a=[0];let r=0;for(let d=1;d<=c.dim;d++){r+=da[d];a.push(r)}return a}
// Quanto dava para gastar em cada dia: o que restava no começo do dia dividido pelos dias que faltavam (dias que ainda vão chegar: o "por dia" de hoje).
function allowOf(c,da,cum){const free=Math.max(c.lim,0),a=new Array(c.dim+1).fill(0);
  for(let d=1;d<=c.dim;d++){const fut=c.phase==='future'||(c.phase==='now'&&d>c.day);
    a[d]=(fut?(c.phase==='future'?free/c.dim:c.perDay):Math.max(free-cum[d-1],0)/(c.dim-d+1))+resOn(c,d)}return a}
const roHead=(t,extra='')=>`<div class="rh"><small>${t}</small>${extra}</div>`;
const roV=(l,v)=>`<span>${l}<b>${money(v)}</b></span>`;
function drawCum(){
  const s=$('#cum'),box=$('#cumBox'),W=s.clientWidth,H=s.clientHeight,c=CUR;if(!W||!H||!c)return;
  const da=daily(c),upto=c.day,pl=54,pt=12,pb=26,cum=cumOf(c,da);
  const top=Math.max(c.sobra,cum[upto]||0,1),step=nice(top/3),ymax=Math.ceil(top*1.05/step)*step;
  const x=i=>pl+(W-pl-10)*i/c.dim,y=v=>pt+(H-pt-pb)*(1-v/ymax);
  let h=axisY(W,H,pl,pt,pb,ymax,step);
  for(const t of xTicks(c.dim,W))h+=`<text class="ax" x="${x(t-.5).toFixed(1)}" y="${H-6}" text-anchor="middle">${t}</text>`;
  if(c.sobra>0)h+=`<line class="idl" x1="${x(0)}" y1="${y(0)}" x2="${x(c.dim)}" y2="${y(c.sobra)}"/>`;
  if(upto>0){const pts=[];for(let d=0;d<=upto;d++)pts.push(`${x(d).toFixed(1)},${y(cum[d]).toFixed(1)}`);
    const hot=c.sobra>0&&cum[upto]>c.sobra*upto/c.dim*1.05?' style="stroke:#ff9f0a"':'';
    h+=`<polygon class="ar" points="${x(0)},${y(0)} ${pts.join(' ')} ${x(upto).toFixed(1)},${y(0)}"/><polyline class="ln"${hot} points="${pts.join(' ')}"/>`;
    if(c.phase==='now')h+=`<line class="tm" x1="${x(upto)}" x2="${x(upto)}" y1="${pt}" y2="${H-pb}"/>`;
    h+=`<circle class="dt"${hot} r="4.5" cx="${x(upto).toFixed(1)}" cy="${y(cum[upto]).toFixed(1)}"/>`}
  const sel=selOf('cum'),d=sel||Math.max(upto,c.phase==='future'?c.dim:1),ideal=Math.max(c.sobra,0)*d/c.dim,fut=c.phase==='future'||(c.phase==='now'&&d>upto);
  if(sel){h+=`<line class="sl" x1="${x(d).toFixed(1)}" x2="${x(d).toFixed(1)}" y1="${pt}" y2="${H-pb}"/>`;
    if(c.sobra>0)h+=`<circle class="sd" r="4" cx="${x(d).toFixed(1)}" cy="${y(ideal).toFixed(1)}"/>`;
    if(!fut)h+=`<circle class="dt" r="5.5"${cum[d]>ideal*1.05&&c.sobra>0?' style="stroke:#ff9f0a"':''} cx="${x(d).toFixed(1)}" cy="${y(cum[d]).toFixed(1)}"/>`}
  s.innerHTML=h;
  box._at=cx=>{const r=s.getBoundingClientRect();return Math.min(c.dim,Math.max(1,Math.round((cx-r.left-pl)/(W-pl-10)*c.dim)))};
  let ro=roHead(dayName(dStr(c,d)));
  if(fut)ro+=`<div class="rv">${roV('Planejado até aqui',ideal)}</div><div class="rs">Esse dia ainda não chegou</div>`;
  else{const g=cum[d],df=g-ideal;ro+=`<div class="rv">${roV('Gastou até aqui',g)}${c.sobra>0?roV('Ritmo ideal',ideal):''}</div>`;
    if(c.sobra>0)ro+=Math.abs(df)<.5?'<div class="rs ok">No ritmo</div>':df>0?`<div class="rs hi">${money(df)} acima do ritmo</div>`:`<div class="rs ok">${money(-df)} abaixo do ritmo</div>`}
  if(!sel)ro+='<div class="rn">Toque ou arraste no gráfico para ver cada dia</div>';
  $('#cumRo').innerHTML=ro;
}
function drawDays(){
  const s=$('#days'),box=$('#dayBox'),W=s.clientWidth,H=s.clientHeight,c=CUR;if(!W||!H||!c)return;
  const da=daily(c),cum=cumOf(c,da),al=allowOf(c,da,cum),pl=54,pt=10,pb=26,sel=selOf('days');
  const mx=Math.max(...da.slice(1),...al.slice(1),1),step=nice(mx/3),ymax=Math.ceil(mx*1.08/step)*step;
  const bw=(W-pl-10)/c.dim,y=v=>pt+(H-pt-pb)*(1-v/ymax);let h=axisY(W,H,pl,pt,pb,ymax,step);
  for(let d=1;d<=c.dim;d++){const x0=pl+bw*(d-1)+bw*.18,w=Math.max(bw*.64,1.5),fut=c.phase==='future'||(c.phase==='now'&&d>c.day),on=sel===d?' on':'';
    if(da[d]>0){const yy=y(da[d]);h+=`<rect class="${da[d]>al[d]+.004?'bo':'bw'}${on}" x="${x0.toFixed(1)}" y="${yy.toFixed(1)}" width="${w.toFixed(1)}" height="${(H-pb-yy).toFixed(1)}" rx="${Math.min(3,w/2).toFixed(1)}"/>`}
    else if(!fut)h+=`<rect class="bf" x="${x0.toFixed(1)}" y="${(H-pb-3).toFixed(1)}" width="${w.toFixed(1)}" height="3" rx="1.5"/>`}
  for(const t of xTicks(c.dim,W))h+=`<text class="ax" x="${(pl+bw*(t-.5)).toFixed(1)}" y="${H-6}" text-anchor="middle">${t}</text>`;
  if(c.sobra>0){const pts=[];for(let d=1;d<=c.dim;d++){const yy=y(al[d]).toFixed(1);pts.push(`${(pl+bw*(d-1)).toFixed(1)},${yy}`,`${(pl+bw*d).toFixed(1)},${yy}`)}h+=`<polyline class="idl" points="${pts.join(' ')}"/>`}
  if(c.phase==='now'){const xx=pl+bw*(c.day-.5);h+=`<line class="tm" x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${pt}" y2="${H-pb}"/>`}
  if(sel){const xx=pl+bw*(sel-.5);h=`<rect class="hl" x="${(pl+bw*(sel-1)).toFixed(1)}" y="${pt}" width="${bw.toFixed(1)}" height="${(H-pt-pb).toFixed(1)}" rx="4"/>`+h+`<line class="sl" x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${pt}" y2="${pt+6}"/>`}
  s.classList.toggle('hs-on',!!sel);s.innerHTML=h;
  box._at=cx=>{const r=s.getBoundingClientRect();return Math.min(c.dim,Math.max(1,Math.floor((cx-r.left-pl)/bw)+1))};
  let ro;
  if(sel){const fut=c.phase==='future'||(c.phase==='now'&&sel>c.day),g=da[sel],a=al[sel];ro=roHead(dayName(dStr(c,sel)));
    if(fut)ro+=`<div class="rv">${roV('Podia gastar',a)}</div><div class="rs">Esse dia ainda não chegou</div>`;
    else{ro+=`<div class="rv">${roV('Gastou',g)}${roV('Podia gastar',a)}</div>`+(g>a+.004?`<div class="rs hi">${money(g-a)} acima do limite do dia</div>`:g>0?`<div class="rs ok">Sobrou ${money(a-g)} do limite do dia</div>`:'<div class="rs ok">Nenhum gasto neste dia</div>');
      const its=sortEx(c.ex.filter(e=>e.date===dStr(c,sel)));if(its.length)ro+=`<div class="rn">${its.slice(0,4).map(e=>`<span data-ut>${esc(e.desc||catOf(e.cat).n)}</span>`).join(', ')}${its.length>4?` +${its.length-4}`:''}</div>`}}
  else if(c.phase==='now')ro=roHead('Hoje')+`<div class="rv">${roV('Gastou',da[c.day])}${roV('Podia gastar',al[c.day])}</div><div class="rn">Toque ou arraste no gráfico para ver cada dia</div>`;
  else if(c.phase==='past')ro=roHead('Média por dia')+`<div class="rv">${roV('Gastou',c.gasto/c.dim)}${roV('Podia gastar',Math.max(c.sobra,0)/c.dim)}</div><div class="rn">Toque ou arraste no gráfico para ver cada dia</div>`;
  else ro=roHead('Planejado')+`<div class="rv">${roV('Podia gastar',c.perDay)}</div><div class="rn">Toque ou arraste no gráfico para ver cada dia</div>`;
  $('#dayRo').innerHTML=ro;
}
function drawMons(){
  const s=$('#mons'),ax=$('#monsAx'),sc=$('#monSc'),box=$('#monBox'),W=sc.clientWidth,H=sc.clientHeight;if(!W||!H)return;
  const ks=keys().filter(k=>k<=S.month);
  if(!ks.length){ax.innerHTML='';s.setAttribute('width',W);s.innerHTML=`<text class="ax" x="${W/2-27}" y="${H/2}" text-anchor="middle">Os meses aparecem aqui conforme você usa</text>`;$('#monRo').innerHTML='';return}
  const data=ks.map(k=>{const x=calc(k);return{k,x,g:x.gasto,p:Math.max(x.sobra,0)}});
  const mx=Math.max(1,...data.map(d=>Math.max(d.g,d.p))),step=nice(mx/3),ymax=Math.ceil(mx*1.08/step)*step,pt=10,pb=26;
  const gw=Math.max(W/Math.min(ks.length,W<520?4:7),56),Wi=Math.max(W,gw*ks.length),y=v=>pt+(H-pt-pb)*(1-v/ymax);
  let h='',a='';for(let v=0;v<=ymax+1e-6;v+=step){const yy=(pt+(H-pt-pb)*(1-v/ymax)).toFixed(1);h+=`<line class="gl" x1="0" x2="${Wi}" y1="${yy}" y2="${yy}"/>`;a+=`<text class="ax" x="46" y="${(+yy+4).toFixed(1)}" text-anchor="end">${short(v)}</text>`}
  let sel=selOf('mons');if(!sel||!ks.includes(sel))sel=null;const cur=sel||S.month;
  data.forEach((d,i)=>{const gx=gw*i,cx=gx+gw/2,bw=Math.min(gw*.46,40),on=d.k===cur;
    if(sel&&on)h+=`<rect class="hl" x="${(gx+3).toFixed(1)}" y="${pt}" width="${(gw-6).toFixed(1)}" height="${(H-pt-pb).toFixed(1)}" rx="8"/>`;
    if(d.p>0){const yy=y(d.p);h+=`<rect class="pg" x="${(cx-bw/2).toFixed(1)}" y="${yy.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(H-pb-yy,0).toFixed(1)}" rx="5"/>`}
    if(d.g>0){const yy=y(d.g),w2=bw*.62;h+=`<rect class="${d.g>d.p+.004?'bo':'bw'}${on?' on':''}" x="${(cx-w2/2).toFixed(1)}" y="${yy.toFixed(1)}" width="${w2.toFixed(1)}" height="${Math.max(H-pb-yy,0).toFixed(1)}" rx="4"/>`}
    const[yy,mm]=ym(d.k);h+=`<text class="ax" x="${cx.toFixed(1)}" y="${H-6}" text-anchor="middle"${on?' style="fill:var(--ink);font-weight:600"':''}>${MS[mm-1]}${mm===1||i===0?' '+String(yy).slice(2):''}</text>`});
  s.setAttribute('width',Wi.toFixed(0));s.style.width=Wi.toFixed(0)+'px';s.classList.toggle('hs-on',!!sel);s.innerHTML=h;ax.innerHTML=a;
  if(box._k!==S.month||box._w!==W){box._k=S.month;box._w=W;const i=ks.indexOf(S.month);sc.scrollLeft=Math.max(0,(i+1)*gw-W+4)}
  box._at=cx=>{const r=s.getBoundingClientRect(),i=Math.floor((cx-r.left)/gw);return i>=0&&i<ks.length?ks[i]:null};
  const d=data[ks.indexOf(cur)],x=d.x,left=d.p-d.g;
  $('#monRo').innerHTML=roHead(label(d.k),d.k!==S.month?`<button class="link" data-month="${d.k}">Abrir mês</button>`:'')
    +`<div class="rv">${roV('Gastou',d.g)}${roV('Podia gastar',d.p)}</div>`
    +(left>=-.004?`<div class="rs ok">Sobrou ${money(left)}</div>`:`<div class="rs hi">Passou ${money(-left)} do que podia</div>`)
    +`<div class="rn w">Entrou ${money(x.prev)} · contas ${money(x.fix+x.card)} · investiu ${money(x.inv)}</div>`;
}
function drawAll(){drawCum();drawDays();drawMons()}
const figRO=new ResizeObserver(()=>drawAll());for(const id of['#cumBox','#dayBox','#monBox'])figRO.observe($(id));
// Arrastar o dedo (ou passar o mouse) muda o dia escolhido; no gráfico de meses, que rola para os lados, basta tocar.
function bindScrub(boxId,id,draw,tap){const box=$(boxId);let down=false;
  const set=v=>{if(v==null||v===selOf(id))return;SEL[id]=v;draw()};
  if(!tap)box.addEventListener('pointerdown',e=>{if(e.button>0)return;down=true;try{box.setPointerCapture(e.pointerId)}catch(_){}set(box._at&&box._at(e.clientX))});
  box.addEventListener('pointermove',e=>{if(down||e.pointerType==='mouse')set(box._at&&box._at(e.clientX))});
  const up=()=>{down=false};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!down&&selOf(id)!=null){SEL[id]=null;draw()}});
  if(tap)box.addEventListener('click',e=>set(box._at&&box._at(e.clientX)));
}
bindScrub('#cumBox','cum',drawCum);bindScrub('#dayBox','days',drawDays);bindScrub('#monBox','mons',drawMons,true);
$('#donut').addEventListener('click',e=>{const g=e.target.closest('[data-ci]');SEL.cat=g&&SEL.cat!==g.dataset.ci?g.dataset.ci:null;if(CUR)renderGraf(CUR)});
for(const id of['#distBar','#distRows'])$(id).addEventListener('click',e=>{const g=e.target.closest('[data-di]');SEL.dist=g&&SEL.dist!==g.dataset.di?g.dataset.di:null;if(CUR)renderGraf(CUR)});


// ===== Rotina do dia a dia (documento fin/rotina; nada de dinheiro aqui) =====
// Os blocos do dia ficam no código; o documento guarda só o que foi feito: done[dia]=[blocos], clean[dia]=cômodo, cyc=cômodos da rodada atual, order=ordem do rodízio.
const ROT_BLOCKS=[
 {id:'acordar',t:'06:30',n:'Acordar com calma',s:'Sem pressa: levante, beba água e comece o dia devagar.'},
 {id:'academia',t:'07:00',n:'Academia',s:'Treino da manhã.'},
 {id:'banho',t:'08:00',n:'Banho',s:'Chegou da academia: banho antes de começar a trabalhar.'},
 {id:'cafe',t:'08:30',n:'Café da manhã',s:'Comer sem pressa antes de abrir o computador.'},
 {id:'trab1',t:'09:00',n:'Trabalho: manhã',s:'Home office, das 9h até o almoço.',wd:1},
 {id:'almoco',t:'12:30',n:'Almoço',s:'Saia do quarto, sente à mesa, ligue algo na TV e descanse uns 15 minutos.',wd:1},
 {id:'trab2',t:'13:30',n:'Voltar ao trabalho',s:'Tarde de trabalho até as 17h.',wd:1},
 {id:'pausa',t:'15:00',n:'Pausa de 10 minutos',s:'Vá até a cozinha, coma algo e respire.',wd:1},
 {id:'fim',t:'17:00',n:'Fim do trabalho',s:'Feche o computador: o expediente acabou.',wd:1},
 {id:'limpeza',t:'17:15',n:'Limpeza do dia',clean:1},
 {id:'noite',t:'18:00',n:'Noite livre',s:'O resto do dia é seu.',free:1}
];
const ROT_ROOMS=[
 {id:'quarto1',n:'Quarto 1',s:'Pó nas mesas e estantes, cama e chão'},
 {id:'quarto2',n:'Quarto 2',s:'Pó nas mesas e estantes, cama e chão'},
 {id:'banheiro',n:'Banheiro',s:'Pia, vaso, box e chão'},
 {id:'sala',n:'Sala',s:'Pó nas mesas e estantes, sofá e chão'},
 {id:'cozinha',n:'Cozinha',s:'Pó nas estantes, pia, fogão, bancadas e chão'}
];
const ROOM=Object.fromEntries(ROT_ROOMS.map(r=>[r.id,r]));
const ROT_GOOD=.75; // um dia conta como cumprido quando 75% dos blocos foram feitos (a rotina não precisa ser igual todo dia)
const isDay=k=>/^\d{4}-\d{2}-\d{2}$/.test(k);
const rotIso=d=>keyOf(d)+'-'+pad(d.getDate());
const rotMin=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
function normRot(d){
  d=d&&typeof d==='object'?d:{};const ids=ROT_ROOMS.map(r=>r.id),bids=ROT_BLOCKS.map(b=>b.id);
  const order=[...new Set((Array.isArray(d.order)?d.order:[]).filter(x=>ids.includes(x)))];for(const i of ids)if(!order.includes(i))order.push(i);
  const done={},clean={},O=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
  for(const k of Object.keys(O(d.done)).filter(isDay).sort().slice(-120)){const a=d.done[k];if(Array.isArray(a))done[k]=[...new Set(a.filter(x=>bids.includes(x)))]}
  for(const k of Object.keys(O(d.clean)).filter(isDay).sort().slice(-120))if(ids.includes(d.clean[k]))clean[k]=d.clean[k];
  const cyc=[...new Set((Array.isArray(d.cyc)?d.cyc:[]).filter(x=>ids.includes(x)))];
  const pk=d.pick,pick=pk&&isDay(pk.d)&&ids.includes(pk.r)?{d:pk.d,r:pk.r}:null;
  return{v:1,order,done,clean,cyc,pick};
}
const rotR=()=>S.docs.rotina||normRot({});
const rotW=()=>S.docs.rotina||(S.docs.rotina=normRot({}));
// Blocos que valem naquele dia (fim de semana não tem trabalho); "noite livre" não se marca
function rotBlocks(ds){const[y,m,d]=ds.split('-').map(Number),wk=new Date(y,m-1,d).getDay();return ROT_BLOCKS.filter(b=>!(b.wd&&(wk===0||wk===6)))}
const rotIsDone=(R,ds,b)=>b.clean?!!R.clean[ds]:(R.done[ds]||[]).includes(b.id);
function rotStat(R,ds){const L=rotBlocks(ds).filter(b=>!b.free);return{n:L.length,k:L.filter(b=>rotIsDone(R,ds,b)).length}}
// Cômodo do dia: o escolhido por você, senão o primeiro da ordem que ainda não foi feito nesta rodada (pular um dia não gasta cômodo)
function rotRoom(R,ds){
  if(R.clean[ds])return{id:R.clean[ds],done:true};
  if(R.pick&&R.pick.d===ds)return{id:R.pick.r,done:false};
  return{id:R.order.find(id=>!R.cyc.includes(id))||R.order[0],done:false};
}
function rotStreak(R){
  let n=0,first=true;const d=new Date();d.setHours(12,0,0,0);
  for(let i=0;i<400;i++){const ds=rotIso(d),st=rotStat(R,ds),wk=d.getDay()===0||d.getDay()===6;
    if(st.n&&st.k/st.n>=ROT_GOOD)n++;else if(!first&&!(wk&&st.k===0))break; // hoje ainda aberto e fim de semana em branco não quebram a sequência
    first=false;d.setDate(d.getDate()-1)}
  return n;
}
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const HOUSE=ico({c:'#30b0c7',d:'<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/>'});
let ROEDIT=false;
function renderRotina(){
  const L=$('#roList');if(!L)return;
  const R=rotR(),now=new Date(),td=rotIso(now),B=rotBlocks(td),mn=now.getHours()*60+now.getMinutes();
  const room=rotRoom(R,td),st=rotStat(R,td),streak=rotStreak(R);
  const cur=B.filter(b=>rotMin(b.t)<=mn).pop(),nxt=B.find(b=>rotMin(b.t)>mn);
  const ds=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});$('#roDate').textContent=ds.charAt(0).toUpperCase()+ds.slice(1);
  const pct=st.n?Math.round(st.k/st.n*100):0;
  const agora=cur?`${esc(cur.n)} <small>desde ${cur.t}</small>`:nxt?`${esc(nxt.n)} <small>às ${nxt.t}</small>`:'Dia livre';
  $('#roTiles').innerHTML=`<div class="tile"><span>Hoje</span><b>${st.k} de ${st.n}</b><small>blocos feitos</small></div>
  <div class="tile"><span>Sequência</span><b>${streak} ${streak===1?'dia':'dias'}</b><small>dia bom: ${Math.round(ROT_GOOD*100)}% dos blocos</small></div>
  <div class="tile wk"><div class="wkh"><span>${cur?'Agora':'Começa'}</span><b>${agora}</b></div><div class="bar"><i style="width:${pct}%"></i></div></div>`;
  L.innerHTML=B.map(b=>{
    if(b.free)return`<div class="it rtn free${cur&&cur.id===b.id?' now':''}"><span class="rtm">${b.t}</span><span class="t"><b>${esc(b.n)}</b><small>${esc(b.s)}</small></span></div>`;
    const dn=rotIsDone(R,td,b),isNow=cur&&cur.id===b.id,sub=b.clean?`Hoje: ${esc(ROOM[room.id].n)} · ${esc(ROOM[room.id].s)}`:esc(b.s);
    return`<button type="button" class="it rtn${dn?' dn':''}${isNow?' now':''}" data-ro="${b.id}" aria-pressed="${dn}" aria-label="${esc(b.n)}, ${b.t}${dn?', feito':''}"><span class="rtm">${b.t}</span><span class="t"><b>${esc(b.n)}${isNow?'<span class="rnow">agora</span>':''}</b><small>${sub}</small></span><span class="rck">${CHK}</span></button>`}).join('');
  // rodízio da limpeza
  const full=R.cyc.length>=R.order.length,cy=full?[]:R.cyc,nextId=R.order.find(id=>!cy.includes(id)&&id!==room.id)||R.order[0];
  const canPick=!room.done&&!ROEDIT;
  $('#roRooms').innerHTML=R.order.map((id,i)=>{
    const r=ROOM[id],isToday=id===room.id,fin=room.done&&isToday;
    const tag=fin?'Feito hoje':isToday?'Hoje':cy.includes(id)?'Feito':(room.done&&id===nextId?'Amanhã':'Na fila');
    const body=`${HOUSE}<span class="t"><b>${esc(r.n)}</b><small>${esc(r.s)}</small></span>`;
    if(ROEDIT)return`<div class="it rm">${body}<span class="rmv"><button type="button" data-romv="${id}" data-rodir="-1" aria-label="Subir ${esc(r.n)}"${i===0?' disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg></button><button type="button" data-romv="${id}" data-rodir="1" aria-label="Descer ${esc(r.n)}"${i===R.order.length-1?' disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10l6 6 6-6"/></svg></button></span></div>`;
    const bd=`<span class="rbd${isToday||fin?' on':''}">${tag}</span>`;
    return canPick&&!isToday?`<button type="button" class="it rm" data-ropick="${id}">${body}${bd}</button>`:`<div class="it rm${isToday?' today':''}">${body}${bd}</div>`}).join('');
  const eb=$('#roEdit');eb.textContent=ROEDIT?'Pronto':'Mudar a ordem';
  const left=R.order.filter(id=>!cy.includes(id)).length;
  $('#roNote').textContent=ROEDIT?'Use as setas para mudar a ordem do rodízio.':`Um cômodo por dia, com pó nas mesas e estantes. Se você pular um dia, o rodízio continua do próximo que ainda não foi feito. Toque num cômodo para limpar ele hoje. Faltam ${left} ${left===1?'cômodo':'cômodos'} nesta rodada.`;
  // últimos 7 dias
  const W=[],d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-6);
  for(let i=0;i<7;i++){const ds2=rotIso(d),s2=rotStat(R,ds2),good=s2.n&&s2.k/s2.n>=ROT_GOOD,today=ds2===td;
    W.push(`<div class="${good?'g':s2.k?'p':''}${today?' h':''}" role="img" aria-label="${esc(d.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric'}))}: ${s2.k} de ${s2.n} blocos"><i>${good?CHK:s2.k?s2.k:''}</i><b style="font-weight:${today?700:500}">${'DSTQQSS'[d.getDay()]}</b></div>`);d.setDate(d.getDate()+1)}
  $('#roWeek').innerHTML=W.join('');
}
function rotClick(ds){
  if(!S.loaded){toast('Carregando seus dados…');return}
  if('roedit' in ds){ROEDIT=!ROEDIT;renderRotina();return}
  if(S.ro){toast('Somente leitura.');return}
  const td=rotIso(new Date());let R;
  if(ds.ro!==undefined){const b=ROT_BLOCKS.find(x=>x.id===ds.ro);if(!b||b.free)return;R=rotW();
    if(b.clean){
      if(R.clean[td]){const rm=R.clean[td];delete R.clean[td];R.cyc=R.cyc.filter(x=>x!==rm)}
      else{const rm=rotRoom(R,td).id;if(R.cyc.length>=R.order.length)R.cyc=[];R.clean[td]=rm;if(!R.cyc.includes(rm))R.cyc.push(rm);R.pick=null;toast(ROOM[rm].n+' limpo. Amanhã segue o rodízio.')}
    }else{const a=new Set(R.done[td]||[]);if(a.has(b.id))a.delete(b.id);else a.add(b.id);R.done[td]=[...a]}
    for(const k of Object.keys(R.done).filter(isDay).sort().slice(0,-120))delete R.done[k];
    for(const k of Object.keys(R.clean).filter(isDay).sort().slice(0,-120))delete R.clean[k];
  }else if(ds.ropick!==undefined){if(!ROOM[ds.ropick])return;R=rotW();if(R.clean[td])return;R.pick={d:td,r:ds.ropick};toast('Hoje vai ser: '+ROOM[ds.ropick].n)}
  else if(ds.romv!==undefined){R=rotW();const i=R.order.indexOf(ds.romv),j=i+(+ds.rodir<0?-1:1);if(i<0||j<0||j>=R.order.length)return;[R.order[i],R.order[j]]=[R.order[j],R.order[i]]}
  save('rotina');render();
}
setInterval(()=>{if(!document.hidden)renderRotina()},60000);
matchMedia('(max-width:999px)').addEventListener('change',()=>render());

const SYNC={loading:'Carregando…',ok:'Sincronizado',saving:'Salvando…',local:'Salvo só neste aparelho',err:'Sem conexão',ro:'Somente leitura'};
function setSync(st,t){const el=$('#sync');el.dataset.s=st;el.lastElementChild.textContent=t||SYNC[st];el.title=t||SYNC[st];renderAcct()}
const TM={},DIRTY={},SAVING={};
const busy=id=>!!(TM[id]||DIRTY[id]||SAVING[id]);
function save(id){
  if(S.ro){toast('Somente leitura: não foi possível salvar.');return}
  if(S.store==='local'){try{localStorage.setItem('fin:docs',JSON.stringify(S.docs))}catch(e){toast('Não consegui salvar neste aparelho.')}return}
  DIRTY[id]=true;if(S.store!=='db')return;
  clearTimeout(TM[id]);TM[id]=setTimeout(()=>{TM[id]=0;flush(id)},300);
}
async function flush(id){
  if(SAVING[id])return;SAVING[id]=true;setSync('saving');let tries=0,failed=false;
  while(DIRTY[id]){DIRTY[id]=false;const body=S.docs[id]?JSON.parse(JSON.stringify(S.docs[id])):null;
    try{if(body)await DB.doc('fin/'+id).set(body);else await DB.doc('fin/'+id).delete()}
    catch(e){const code=e&&e.code;
      if(code==='invalid_argument'||code==='revoked'||code==='not_granted'||code==='permission-denied'||code==='unauthenticated'){S.ro=true;setSync('ro');toast('Sem permissão para salvar aqui.');failed=true;break}
      if(code==='quota_exceeded'){toast('O espaço de armazenamento acabou.');failed=true;break}
      if(tries<3){tries++;DIRTY[id]=true;await new Promise(r=>setTimeout(r,700+Math.random()*1300));continue}
      toast('Não consegui salvar. Confira a conexão.');setSync('err');DIRTY[id]=true;failed=true;break}}
  SAVING[id]=false;
  if(!failed&&!Object.keys(SAVING).some(k=>SAVING[k])&&!Object.keys(DIRTY).some(k=>DIRTY[k]))setSync('ok');
}
let offT=0;
function onSnap(snap){
  const next={};
  for(const d of snap.docs)if(isKey(d.id)||d.id==='rules'||d.id==='wish'||d.id==='rotina')next[d.id]=busy(d.id)&&S.docs[d.id]?S.docs[d.id]:(d.id==='rules'?normRules(d.data()):d.id==='wish'?normWish(d.data()):d.id==='rotina'?normRot(d.data()):norm(d.data(),d.id));
  for(const id in S.docs)if(busy(id)&&!next[id])next[id]=S.docs[id];
  S.docs=next;
  clearTimeout(offT);
  if(!snap.metadata.fromCache){S.loaded=true;clearTimeout(loadT);if(!S.ro&&!Object.keys(SAVING).some(k=>SAVING[k]))setSync('ok')}
  else if(snap.docs.length){S.loaded=true;setSync('loading','Atualizando…');offT=setTimeout(()=>setSync('local','Sem internet'),12000)}
  render();
}

let toastT=0,undoFn=null;
// Aviso no estilo do iOS: cartão de vidro embaixo (perto do dedo), com ícone pelo tipo de mensagem e botão de ação quando dá para desfazer
const TICON={ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>',warn:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',err:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'};
const toastKind=m=>/não consegui|não foi possível|sem permissão|acabou|erro|falhou/i.test(m)?'err':/somente leitura|carregando|nada novo|sem internet|aguarde/i.test(m)?'info':/vence|atenção|passou/i.test(m)?'warn':'ok';
function hideToast(){const t=$('#toast');t.classList.remove('on');undoFn=null;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},260)}
function toast(msg,undo,lab,kind){const t=$('#toast'),k=kind||toastKind(String(msg));t.dataset.k=k;$('#toastI').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${TICON[k]}</svg>`;
  $('#toastT').textContent=msg;undoFn=undo||null;$('#toastB').hidden=!undo;$('#toastB').textContent=lab||'Desfazer';clearTimeout(toastT);t.hidden=false;void t.offsetWidth;t.classList.add('on');
  toastT=setTimeout(hideToast,undo?6000:3400)}


const normS=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const titleCase=x=>x.toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E)\b/g,w=>w.toLowerCase());
const niceName=x=>{let n=String(x||'').replace(/^[\d.\/-]+\s+/,'').trim()||String(x||'').trim();if(n&&n===n.toUpperCase()&&/[A-Z]/.test(n))n=titleCase(n);return n};
const fpOf=t=>'f:'+t.date+'|'+Math.round(Math.abs(t.v)*100)+'|'+(t.v<0?'o':'i')+'|'+normS(t.name).split(' ')[0];
function fnv(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)}return(h>>>0).toString(36)}
function normRules(d){const L=Array.isArray(d?.list)?d.list:[];return{v:1,list:L.filter(r=>r&&typeof r.key==='string'&&['expense','income','bill','ignore'].includes(r.kind)).map(r=>{const o={key:r.key,kind:r.kind};if(r.cat)o.cat=catFix(r.cat,(r.desc||'')+' '+r.key);for(const f of['desc','bill','income'])if(typeof r[f]==='string')o[f]=r[f];if(TYPES[r.type])o.type=r.type;return o})}}
const rulesList=()=>S.docs.rules?.list||[];
// Compra no cartão: a regra vale pela loja ("uber"), não pelo texto inteiro, que muda a cada compra ("Help.u Sao Paulo", "Help.usao Paulo"…)
const rawKey=t=>(t.v<0?'out:':'in:')+normS(t.name);
const txKey=t=>{const n=normS(t.name),m=/^compra no (debito|credito) - /.exec(n);return m?(t.v<0?'out:':'in:')+m[0]+normS(cleanBankName(t.name)):rawKey(t)};
const GENERIC=/^(pix( enviado| recebido)?|transferencia( enviada| recebida)?|saida|entrada|pagamento|ted|doc)$/;
const isGeneric=t=>GENERIC.test(normS(t.name));
function ruleFor(t){const L=rulesList();return L.find(r=>r.key==='hist:'+normS(t.hist))||(isGeneric(t)?null:L.find(r=>r.key===txKey(t))||L.find(r=>r.key===rawKey(t)))}
// Estorno/devolução: dinheiro que volta abate o gasto de mesmo valor (até 45 dias antes).
const REFUND=/^(estorno|devolu[cç][aã]o|devolvido|reembolso|cancelamento|chargeback)\b/i;
function refundTargets(t){if(t.v<=0)return[];const amt=t.v,k=t.date.slice(0,7),out=[];
  for(const mk of [k,addMonth(k,-1)]){const d=S.docs[mk];if(!d)continue;for(const e of d.expenses){if(e.fx||Math.abs(paidOf(e)-amt)>.004||!e.date)continue;const dd=dDiff(t.date,e.date);if(dd<0||dd>45)continue;out.push({k:mk,e,dd})}}
  return out.sort((a,b)=>a.dd-b.dd||(b.e.bk?1:0)-(a.e.bk?1:0))}
// Estorno parcial de app de transporte (Uber, 99): a corrida cancelada devolve só uma parte e o resto é a taxa de cancelamento.
// Abate a corrida mais recente da mesma marca (até 3 dias antes) e o que sobra fica como gasto, a taxa.
const isRefundTx=t=>t.v>0&&(REFUND.test(String(t.name||'').trim())||/devolvid|estorno|reembolso|chargeback|cancelamento/.test(normS([t.raw,t.name,t.hist].join(' '))));
const rideBrand=x=>{const s=normS(x);return/\buber\b/.test(s)?'uber':/\b99\b/.test(s)?'99':''};
// Estorno por Pix devolve a cobrança feita por Pix (a corrida cancelada); o débito no cartão é outra corrida
const viaPix=(e,t)=>{const o=e.bk&&BANK?.txs?.find(x=>x.h===e.bk);return o?(/pix/i.test(o.pay||o.hist||'')===/pix/i.test(t.pay||t.hist||'')?0:1):1};
function partialRefundTargets(t){if(!isRefundTx(t))return[];const br=rideBrand([t.merchant,t.name,t.raw].join(' '));if(!br)return[];const amt=t.v,k=t.date.slice(0,7),out=[];
  for(const mk of [k,addMonth(k,-1)]){const d=S.docs[mk];if(!d)continue;for(const e of d.expenses){if(e.fx||!e.date||rideBrand(e.desc)!==br||paidOf(e)<=amt+.004)continue;const dd=dDiff(t.date,e.date);if(dd<0||dd>3)continue;out.push({k:mk,e,dd,part:1,px:viaPix(e,t)})}}
  return out.sort((a,b)=>a.px-b.px||a.dd-b.dd||paidOf(a.e)-paidOf(b.e))}
const allRefundTargets=t=>{const x=refundTargets(t);return x.length?x:partialRefundTargets(t)};
// Pagamento de conta: saída com o valor exato de uma conta de parcela única ainda não paga (ou marcada à mão).
function billTarget(t){if(t.v>=0)return null;const d=S.docs[t.date.slice(0,7)];if(!d)return null;const amt=-t.v;
  return d.bills.find(b=>b.track&&!b.outside&&b.parts===1&&b.amount>=20&&Math.abs(b.amount-amt)<.005&&(!b.paid||b.man>0))||null}
// Nome limpo de compra no cartão: tira "Compra no débito -", a cidade, o código depois do * e palavras repetidas.
function cleanBankName(n){let x=String(n||'').replace(/^compra no (d[ée]bito|cr[ée]dito)\s*-\s*/i,'').replace(/\s{2,}.*$/,'').split('*')[0].trim();
  x=x.split(/\s+/).filter((w,i,a)=>i===0||w.toLowerCase()!==a[i-1].toLowerCase()).join(' ');return niceName(x)||String(n||'')}
// Nome amigável para o gasto que veio do banco: marca conhecida ("Uber", "Shopee"), "Pix para João Silva" para pessoas
// e razão social sem "Ltda", "S.A.", CNPJ etc. O usuário pode trocar o nome a qualquer momento.
const BRANDS=[[/uber \*?one\b/,'Uber One'],[/\buber\b/,'Uber'],[/\b99 ?food\b/,'99Food'],[/\b99 ?(app|pop|tecnologia|taxi)\b/,'99'],[/ifood/,'iFood'],[/jetshr|\bjet (sharing|patinete)/,'Patinete Jet'],[/whoosh/,'Patinete Whoosh'],
  [/\bshpp\b|shopee/,'Shopee'],[/mercado ?pago/,'Mercado Pago'],[/mercado ?livre|\bmeli\b/,'Mercado Livre'],[/amazon/,'Amazon'],[/aliexpress|alibaba/,'AliExpress'],[/\bshein\b/,'Shein'],[/\btemu\b|whaleco/,'Temu'],
  [/lojas renner|\brenner\b/,'Renner'],[/riachuelo|guararapes/,'Riachuelo'],[/\bc ?& ?a modas|\bc e a modas/,'C&A'],[/\bzara\b/,'Zara'],[/\bfisia\b/,'Nike'],[/centauro|grupo sbf/,'Centauro'],[/decathlon/,'Decathlon'],[/netshoes/,'Netshoes'],
  [/magazine luiza|magalu/,'Magalu'],[/americanas/,'Americanas'],[/casas bahia|via varejo/,'Casas Bahia'],[/kabum/,'KaBuM!'],
  [/spotify/,'Spotify'],[/netflix/,'Netflix'],[/disney/,'Disney+'],[/\bhbo\b/,'Max'],[/deezer/,'Deezer'],[/youtube/,'YouTube'],[/\bgoogle\b/,'Google'],[/\bapple\b/,'Apple'],[/microsoft|\bxbox\b/,'Microsoft'],[/playstation|\bsony\b/,'PlayStation'],[/\bsteam\b|\bvalve\b/,'Steam'],[/anthropic|claude\.ai/,'Claude'],[/openai|chatgpt/,'ChatGPT'],[/\bcanva\b/,'Canva'],
  [/raia drogasil|drogasil|droga raia/,'Drogasil'],[/drogaria araujo/,'Drogaria Araujo'],[/pague menos/,'Pague Menos'],
  [/outback/,'Outback'],[/arcos dourados|mc ?donald/,"McDonald's"],[/burger king|bk brasil/,'Burger King'],[/subway/,'Subway'],[/starbucks/,'Starbucks'],[/coco bambu/,'Coco Bambu'],[/\bmadero\b/,'Madero'],
  [/cinemark/,'Cinemark'],[/ingresso\.?com/,'Ingresso.com'],[/sympla/,'Sympla'],[/eventim/,'Eventim'],
  [/super ?nosso/,'Supernosso'],[/verdemar/,'Verdemar'],[/carrefour/,'Carrefour'],[/\bassai\b/,'Assaí'],[/atacadao/,'Atacadão'],
  [/telefonica|\bvivo\b/,'Vivo'],[/\bclaro s/,'Claro'],[/\btim s\.?a/,'TIM'],[/cemig/,'Cemig'],[/copasa/,'Copasa'],
  [/ebanx/,'Compra online (Ebanx)'],[/pagar\.?me/,'Compra online (Pagar.me)'],[/pay2all/,'Compra online (Pay2all)'],[/tuna pagamentos/,'Compra online (Tuna)'],[/yapay/,'Compra online (Yapay)'],[/pagseguro|pagbank/,'PagBank'],[/picpay/,'PicPay'],
  [/instituto nacional de estudos e pesquisas educacionais|\binep\b/,'Inep'],[/estado de minas gerais/,'Governo de Minas'],[/parada facil/,'Estacionamento Parada Fácil'],
  [/\blatam\b/,'Latam'],[/gol linhas/,'Gol'],[/azul linhas/,'Azul'],[/\bbuser\b/,'Buser'],[/ipiranga/,'Posto Ipiranga'],[/\bshell\b|raizen/,'Posto Shell']];
const CO=/\b(ltda|eireli|epp|s\/?a|s\.a|me|instituicao|comercio|servicos|industria|participacoes|restaurantes?|lanchonete|tecnologia|pagamentos?|holding)\b|ltda\.?$/;
const coName=x=>{let n=String(x||'').replace(/^\s*[\d.\/-]{6,}\s*/,'').replace(/\s+\d{6,}\s*$/,'').replace(/(\w)\?(s)\b/gi,"$1'$2").trim(),p;
  do{p=n;n=n.replace(/[\s,.-]+(ltda|ltd|eireli|epp|me|mei|cia|s\.?\s?\/?a\.?|s\.a\.?)\.?\s*$/i,'').replace(/ltda\.?$/i,'').replace(/\s+(do brasil|brasil|bh|belo horizonte|nova lima|sao paulo|sp|mg)\s*$/i,'').trim()}while(n!==p&&n);
  {const cut=n.replace(/\s+(institui[cç][aã]o de pagamentos?|servi[cç]os de|com[eé]rcio de|agencia de|tecnologia|sociedade|materiais|produtos|intermedia[cç][aã]o|comercial)\b.*$/i,'').trim();if(cut.length>=5)n=cut}
  n=titleCase(n||String(x||''));const w=n.split(' ');if(w.length>1&&/^[A-Za-z]{2,3}$/.test(w[0])&&!/^(de|da|do|os|as|um|uma|bar|rei|sol|lua|mar|pao|dom|ana|ze)$/i.test(w[0]))w[0]=w[0].toUpperCase();return w.join(' ')};
const personName=x=>{const w=titleCase(String(x||'').replace(/^\s*[\d.\/-]{6,}\s*/,'').replace(/\s*\d{6,}\s*$/,'').trim()).split(' ').filter(Boolean);
  const out=[w[0]];for(const p of w.slice(1)){if(/^(de|da|do|dos|das|e|d')$/i.test(p))continue;out.push(p);break}return out.filter(Boolean).join(' ')};
// Como o dinheiro saiu ou entrou: Débito, Crédito, Pix, Boleto… (no lugar do genérico "Saída"/"Entrada")
function payLabel(t){const x=normS([t.raw,t.name,t.hist].join(' ')),out=t.v<0;
  if(/aplica/.test(x))return'Aplicação';if(/resgate/.test(x))return'Resgate';
  if(/estorno|chargeback/.test(x))return'Estorno';if(/pix devolvid|devolucao pix|pix .*devolvid/.test(x))return out?'Pix devolvido por você':'Pix devolvido';
  if(/compra no debito|debito (visa|master|elo)|cartao de debito/.test(x))return'Débito';if(/compra no credito|cartao de credito|credito (visa|master|elo)/.test(x))return'Crédito';
  if(/debito automatico/.test(x))return'Débito automático';if(/pagamento (de )?fatura|fatura do cartao/.test(x))return'Fatura do cartão';
  if(/boleto|pagamento de titulo|pagamento de conta/.test(x))return'Boleto';if(/\bpix\b/.test(x))return out?'Pix enviado':'Pix recebido';
  if(/\bted\b|\bdoc\b|transferencia/.test(x))return out?'Transferência enviada':'Transferência recebida';
  if(/saque/.test(x))return'Saque';if(/tarifa|anuidade/.test(x))return'Tarifa';if(/cashback/.test(x))return'Cashback';if(/salario|folha/.test(x))return'Salário';if(/rendimento|juros/.test(x))return'Rendimento';
  return t.hist||(out?'Saída':'Entrada')}
function friendlyName(t){
  const name=String(t.name||''),m=String(t.merchant||''),raw=String(t.raw||''),all=normS([m,name,raw].join(' ')),out=t.v<0;
  const dev=/devolvid|devolu/i.test(raw)||/^devolvido\s*-\s*/i.test(name);const who=name.replace(/^devolvido\s*-\s*/i,'');
  const mei=/^\s*\d{2}\.?\d{3}\.?\d{3}\s+\D/.test(m||name)||/\D\s+\d{11}\s*$/.test(m||name);
  const person=t.doc==='CPF'||(mei&&!CO.test(normS(who)))||(!t.doc&&!m&&/pix/i.test(t.hist||raw)&&!CO.test(normS(who))&&/^[\p{L}' ]+$/u.test(who.trim())&&who.trim().split(/\s+/).length>=2);
  if(person&&who.trim()){const pn=personName(who);return out?(dev?'Pix devolvido para ':'Pix para ')+pn:(dev?'Pix devolvido por ':'Pix de ')+pn}
  if(t.doc!=='CPF')for(const[re,b]of BRANDS)if(re.test(all))return b;
  if(m)return coName(m);
  const c=cleanBankName(who);return c&&t.doc==='CNPJ'?coName(c):c||name}
const refundLast=L=>[...L].sort((a,b)=>(a.v>0&&REFUND.test(String(a.name||'').trim()))-(b.v>0&&REFUND.test(String(b.name||'').trim())));
// Entrada com o valor exato de uma parte que alguém me deve (gasto dividido nos 60 dias anteriores)
function shareTargets(t){if(t.v<=0)return[];const out=[],k=t.date.slice(0,7);
  for(const mk of [k,addMonth(k,-1),addMonth(k,-2)]){const d=S.docs[mk];if(!d)continue;for(const g of d.groups){const gd=grpDate(d,g);if(!gd)continue;for(const p of g.shares){if(p.bk||Math.abs(p.v-t.v)>.004)continue;const dd=dDiff(t.date,gd);if(dd<-1||dd>60)continue;out.push({k:mk,g,p,dd})}}}
  return out.sort((a,b)=>(a.p.got?1:0)-(b.p.got?1:0)||a.dd-b.dd)}
function autoRule(t){const L=rulesList(),h=L.find(r=>r.key==='hist:'+normS(t.hist));if(h)return h;
  if(t.v>0){const sh=shareTargets(t);if(sh.length===1||(sh.length>1&&sh[0].dd!==sh[1].dd))return{kind:'share',k:sh[0].k,gid:sh[0].g.id,sid:sh[0].p.id,desc:sh[0].p.who}}
  if(isRefundTx(t)){const c=allRefundTargets(t)[0];if(c&&(c.part||REFUND.test(String(t.name||'').trim())))return{kind:'refund',k:c.k,id:c.e.id,desc:c.e.desc}}
  const r=isGeneric(t)?null:L.find(x=>x.key===txKey(t))||L.find(x=>x.key===rawKey(t));
  if(t.v<0&&(!r||r.kind==='expense')){const b=billTarget(t);if(b)return{kind:'bill',bill:b.name}}
  return r||null}
function learn(t,a){if(isGeneric(t))return;if(!S.docs.rules)S.docs.rules={v:1,list:[]};const L=S.docs.rules.list,key=txKey(t),r={key,kind:a.kind};
  if(a.kind==='expense'){r.cat=a.cat;if(a.desc&&a.desc!==t.name&&a.desc!==t.fn)r.desc=a.desc}if(a.kind==='bill')r.bill=a.bill;if(a.kind==='income'){r.income=a.income;r.type=a.type}
  const i=L.findIndex(x=>x.key===key);if(i>=0)L[i]=r;else L.push(r);save('rules')}
async function readText(file){const buf=await file.arrayBuffer(),u=new Uint8Array(buf);
  if(u[0]===0xFF&&u[1]===0xFE)return new TextDecoder('utf-16le').decode(buf);if(u[0]===0xFE&&u[1]===0xFF)return new TextDecoder('utf-16be').decode(buf);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1252').decode(buf)}}
// Divide uma linha de CSV respeitando aspas ("a;b" fica numa célula só)
function csvSplit(l,sep){const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'){if(l[i+1]==='"'){c+='"';i++}else q=false}else c+=ch}else if(ch==='"')q=true;else if(ch===sep){o.push(c.trim());c=''}else c+=ch}o.push(c.trim());return o}
// Lê o CSV de extrato. Tolera: separador ; , ou tab, linhas de título antes do cabeçalho, aspas, datas dd/mm/aaaa, dd-mm-aa ou aaaa-mm-dd, e valor em formato brasileiro ou americano.
// Devolve a lista; quando não dá, a lista vem com .why explicando o que não bateu.
function parseCSV(text){
  const none=why=>{const r=[];r.why=why;return r};
  const lines=String(text).replace(/^[\uFEFF\u200B]/,'').replace(/\r\n?/g,'\n').split('\n');
  const isHead=l=>{const x=normS(l);return /data/.test(x)&&/valor/.test(x)};
  const hi=lines.findIndex(isHead);if(hi<0)return none('não achei a linha de cabeçalho com "Data" e "Valor"');
  const hl=lines[hi],pre=lines.slice(0,hi).map(l=>/^\s*saldo\s*[;,\t]\s*(-?[\d.]*\d,\d{2})\s*$/i.exec(l)).find(Boolean),bal=pre?num(pre[1]):NaN,sep=[';','\t',','].map(c=>[c,hl.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const head=csvSplit(hl,sep).map(h=>normS(h)),ix=re=>head.findIndex(h=>re.test(h));
  const iD=ix(/^data/),iH=ix(/hist|tipo/),iDe=ix(/descri|estabelec|lancamento$|detalhe/),iV=ix(/^valor/),iS=ix(/^saldo/);
  if(iD<0||iV<0)return none('o cabeçalho não tem as colunas Data e Valor ('+head.join(' | ').slice(0,80)+')');
  const out=[];let rows=0,badDate=0,badVal=0;
  for(const l of lines.slice(hi+1)){if(!l.trim())continue;const c=csvSplit(l,sep);if(c.length<2)continue;rows++;
    const ds=(c[iD]||'').trim(),m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})/.exec(ds),n=/^(\d{4})-(\d{2})-(\d{2})/.exec(ds);
    let date;if(m){const y=m[3].length===2?'20'+m[3]:m[3];date=`${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}else if(n)date=`${n[1]}-${n[2]}-${n[3]}`;else{badDate++;continue}
    let vs=String(c[iV]||'').trim();if(/^\(.*\)$/.test(vs))vs='-'+vs.slice(1,-1);if(/^\d+\.\d{1,2}$/.test(vs.replace(/[R$\s\u00a0-]/g,'')))vs=vs.replace('.',',');
    const v=num(vs);if(!Number.isFinite(v)){badVal++;continue}if(v===0)continue;
    const hist=iH>=0?c[iH]||'':'',desc=(iDe>=0?c[iDe]:'')||hist;
    out.push({h:fnv([date,normS(hist),normS(desc),c[iV],iS>=0?c[iS]:''].join('|')),date,hist,name:niceName(desc.replace(/\s+/g,' ')),v})}
  if(!out.length)return none(rows?(badDate?`as datas não estão como dd/mm/aaaa (${badDate} linhas)`:badVal?`não entendi os valores (${badVal} linhas)`:'não há lançamentos com valor'):'o arquivo tem o cabeçalho mas nenhum lançamento');
  const r=out.reverse();if(Number.isFinite(bal))r.bal=bal;return r;
}
const actLabel=a=>a.kind==='share'?`parte de ${a.desc||'alguém'}`:a.kind==='refund'?`estorno de ${a.desc||'gasto'}`:a.kind==='ignore'?'ignorar':a.kind==='bill'?`conta ${a.bill}`:a.kind==='income'?`renda ${a.income||'nova'}`:catOf(a.cat).n;
// Já veio do banco (ou do CSV antigo)? Os lançamentos anotados à mão não têm esse vínculo.
const linked=x=>!!x.bk||String(x.id).startsWith('inter-');
const csvBk=x=>/^[0-9a-z]{1,12}$/.test(x.bk||''); // vínculo curto (sem hífen) vem do extrato CSV, com ou sem o p na frente; o do Pluggy é p + código longo com hífens
const partsFor=(b,t)=>b.parts>1&&b.amount>0?Math.max(1,Math.round(Math.abs(t.v)/(b.amount/b.parts))):1; // um Pix de R$ 80 numa conta de R$ 40 por parte paga duas partes
// Nome original do banco (como o Pluggy mandou) fica em `bn`, separado do nome que eu escolho em `desc`: o nome de exibição pode mudar à vontade e o casamento continua pelo id do banco (`bk`).
const bindTx=(e,t)=>{e.bk=t.h;if(t.name)e.bn=String(t.name).slice(0,80);if(t.time)e.time=t.time};
const GENW=new Set(['pix','compra','debito','credito','pagamento','transferencia','enviado','recebido','para','de','da','do','no','na','em','ltda','sa','me','eireli','cartao','app']);
const wordsOf=x=>normS(x).split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!GENW.has(w));
// 1 quando o nome digitado (ou o nome do banco já guardado) divide uma palavra com o lançamento do banco, ex.: "Uber a caminho" × "Uber *Trip"
function descSim(e,t){const a=new Set(wordsOf([e.desc,e.bn].join(' '))),b=wordsOf([t.name,t.fn,t.merchant].join(' '));return b.some(w=>a.has(w))?1:0}
const dDiff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
// Gastos anotados à mão que podem ser este lançamento do banco: mesmo valor, data até 2 dias antes ou 3 depois.
function manualMatches(t,cat){
  if(t.v>=0)return[];const amt=Math.abs(t.v),k=t.date.slice(0,7),out=[];
  for(const mk of [k,addMonth(k,-1)]){const d=S.docs[mk];if(!d)continue;
    for(const e of d.expenses){if((linked(e)&&!csvBk(e))||Math.abs(paidOf(e)-amt)>.004||!e.date)continue;const dd=dDiff(t.date,e.date);if(dd<-2||dd>3)continue;if(cat&&e.cat!==cat)continue;out.push({k:mk,e,dd})}} // gasto ligado só pelo CSV também vira par do lançamento do Pluggy (evita contar duas vezes)
  return out.sort((a,b)=>descSim(b.e,t)-descSim(a.e,t)||Math.abs(a.dd)-Math.abs(b.dd));
}
function fillTimes(txs){const tm={};for(const t of txs)if(t.time)tm[t.h]=t.time;const ch=new Set();
  for(const k in S.docs){const d=S.docs[k];if(!d||!/^\d{4}-\d{2}$/.test(k))continue;for(const e of d.expenses)if(e.bk&&tm[e.bk]&&e.time!==tm[e.bk]){e.time=tm[e.bk];ch.add(k)}}for(const k of ch)save(k);return ch.size}
// Gasto anotado à mão que ficou sem par: liga ao lançamento do banco de mesmo valor e data próxima que ninguém usou (traz o horário)
function linkManual(txs){const live=new Set(txs.map(t=>t.h)),orphan=x=>!!x.bk&&x.bk.includes('-')&&!live.has(x.bk),used=new Set();for(const k in S.docs){const d=S.docs[k];if(!d||!/^\d{4}-\d{2}$/.test(k))continue;for(const x of [...d.expenses,...d.incomes])if(x.bk)used.add(x.bk);for(const e of d.expenses)for(const h of e.xbk||[])used.add(h);for(const g of d.groups)for(const p of g.shares)if(p.bk)used.add(p.bk)}
  const ch=new Set(),done=new Set(),seen0=new Set(keys().flatMap(k=>S.docs[k].seen));
  for(const t of txs){if(t.v<=0||used.has(t.h)||seen0.has(t.h))continue;const r=autoRule(t);if(r&&r.kind!=='income')continue; // Pix recebido: renda anotada à mão com o mesmo valor, no mesmo mês e até 3 dias de diferença
    const k0=t.date.slice(0,7),d=S.docs[k0];if(!d)continue;const td0=+t.date.slice(8),c=d.incomes.filter(i=>Math.abs(i.amount-t.v)<.004&&(i.bk?(csvBk(i)||orphan(i))&&i.day===td0:!i.day||Math.abs(i.day-td0)<=3));
    if(!c.length)continue;const sc=i=>descSim({desc:i.name},t)*10-Math.abs((i.day||td0)-td0)-(i.bk?20:0);c.sort((a,b)=>sc(b)-sc(a));if(c.length>1&&sc(c[0])===sc(c[1]))continue;
    const i=c[0];i.bk=t.h;i.received=true;used.add(t.h);const fp=fpOf(t);if(!d.seen.includes(t.h))d.seen.push(t.h);if(!d.seen.includes(fp))d.seen.push(fp);ch.add(k0);done.add(t.h)}
  for(const t of txs){if(t.v>=0||used.has(t.h))continue;const r=autoRule(t);if(r&&r.kind!=='expense')continue;
    const amt=Math.abs(t.v),k0=t.date.slice(0,7);let m=null; // vale também para os que vieram do extrato do Inter (id inter-…), que não tinham vínculo
    for(const mk of [k0,addMonth(k0,-1)]){const d=S.docs[mk];if(!d)continue;for(const e of d.expenses){if(Math.abs(paidOf(e)-amt)>.004||!e.date)continue;const dd=dDiff(t.date,e.date);if(dd<-2||dd>3)continue;
      if(e.bk){if(!((csvBk(e)||orphan(e))&&dd===0))continue} // gasto ligado só pelo CSV passa para o id do Pluggy quando é o mesmo lançamento (mesmo valor, mesmo dia): CSV e Pluggy dão ids e nomes diferentes ao mesmo lançamento; cada lançamento do banco usa um gasto só
      const c={k:mk,e,dd,sim:descSim(e,t),lk:e.bk?1:0};if(!m||c.lk<m.lk||(c.lk===m.lk&&(c.sim>m.sim||(c.sim===m.sim&&Math.abs(dd)<Math.abs(m.dd)))))m=c}}
    if(!m)continue;bindTx(m.e,t);used.add(t.h);ch.add(m.k);
    const tk=t.date.slice(0,7),td=ensure(tk),fp=fpOf(t);if(!td.seen.includes(t.h))td.seen.push(t.h);if(!td.seen.includes(fp))td.seen.push(fp);ch.add(tk);done.add(t.h)} // já resolvido: sai da fila
  for(const k of ch)save(k);if(done.size)PEND=PEND.filter(x=>!done.has(x.h));return ch.size}
// Pagamento de conta fixa feito pelo banco: aparece em Gastos só como registro (fx), sem contar de novo (o valor já saiu pela conta fixa).
function addFx(d,t,name){if(d.expenses.some(x=>x.bk===t.h))return false;
  d.expenses.push({id:'f'+t.h,date:t.date,desc:String(name||'Conta fixa').slice(0,80),cat:'outros',amount:Math.abs(t.v),t:Date.now(),fx:1,bk:t.h,...(t.time?{time:t.time}:{})});return true}
// Pagamentos de conta fixa que o app já reconheceu antes dessa regra existir: ganham a linha de registro em Gastos (uma vez só).
function backfillFx(){if(!BANK||S.ro||!S.loaded)return 0;const ch=new Set(),have=new Set();
  for(const k in S.docs){const d=S.docs[k];if(d&&isKey(k))for(const e of d.expenses)if(e.bk)have.add(e.bk)}
  for(const t of BANK.txs||[]){if(t.v>=0||have.has(t.h))continue;const k=t.date.slice(0,7),d=S.docs[k];if(!d||!isKey(k)||!(d.seen.includes(t.h)||d.seen.includes(fpOf(t))))continue;
    const r=ruleFor(t);if(!r||r.kind!=='bill')continue;const b=d.bills.find(x=>normS(x.name)===normS(r.bill));if(addFx(d,t,b?b.name:r.bill)){have.add(t.h);ch.add(k)}}
  for(const k of ch)save(k);return ch.size}
function applyTx(t,a){
  const k=t.date.slice(0,7),d=ensure(k),amt=Math.abs(t.v),day=+t.date.slice(8),fp=fpOf(t);if(!d.seen.includes(t.h))d.seen.push(t.h);if(!d.seen.includes(fp))d.seen.push(fp);
  if(a.kind==='link'){const e=S.docs[a.k]?.expenses.find(x=>x.id===a.id);if(e){bindTx(e,t);if(a.k!==k)save(a.k)}}
  else if(a.kind==='refund'){const dd=S.docs[a.k],e=dd?.expenses.find(x=>x.id===a.id);if(e){if(paidOf(e)<=amt+.004)dd.expenses=dd.expenses.filter(x=>x!==e);else if(e.grp)e.total=r2(e.total-amt);else e.amount=r2(e.amount-amt);regroup(dd);if(a.k!==k)save(a.k)}}
  else if(a.kind==='expense'){const m=manualMatches(t).sort((x,y)=>(x.e.cat===a.cat?0:1)-(y.e.cat===a.cat?0:1)||Math.abs(x.dd)-Math.abs(y.dd))[0]; // mesmo valor e data próxima, qualquer categoria
    if(m){bindTx(m.e,t);if(m.k!==k)save(m.k)}
    else d.expenses.push({id:'x'+t.h,date:t.date,desc:(a.desc||t.fn||cleanBankName(t.name)).slice(0,80),cat:CAT[a.cat]?a.cat:'outros',amount:amt,t:Date.now(),bk:t.h,...(t.name?{bn:String(t.name).slice(0,80)}:{}),...(t.time?{time:t.time}:{})})}
  else if(a.kind==='bill'){const b=d.bills.find(x=>normS(x.name)===normS(a.bill));
    if(b){let n=partsFor(b,t);const u=Math.min(b.man||0,n);b.man=(b.man||0)-u;n-=u;if(n>0){b.paidN=Math.min(b.parts,b.paidN+n);b.paid=b.paidN>=b.parts}}
    else d.bills.push({id:uid(),name:a.bill,amount:amt,day,bd:false,outside:false,track:true,parts:1,paidN:1,paid:true,man:0});
    addFx(d,t,b?b.name:a.bill)}
  else if(a.kind==='share'){const g=S.docs[a.k]?.groups.find(x=>x.id===a.gid),p=g&&g.shares.find(x=>x.id===a.sid);if(p){p.got=true;p.bk=t.h;if(a.k!==k)save(a.k)}}
  else if(a.kind==='income'){const nm=x=>normS(x.name)===normS(a.income),i=d.incomes.find(x=>nm(x)&&!x.received)||d.incomes.find(x=>nm(x)&&x.received&&!linked(x))||d.incomes.find(x=>!linked(x)&&Math.abs(x.amount-amt)<.004&&(x.day==null||Math.abs(x.day-day)<=3)); // entrada anotada à mão com o mesmo valor e dia próximo é a mesma do Pix
    if(i){i.received=true;i.amount=amt;i.bk=t.h}else d.incomes.push({id:uid(),name:(a.income||t.name).slice(0,60),type:TYPES[a.type]?a.type:'outro',amount:amt,day,bd:false,received:true,bk:t.h})}
  return k;
}
let IMP=null,PEND=[],BSYNC=false,BANK=null;
try{const b=JSON.parse(localStorage.getItem('fin:bank')||'null');if(b&&typeof b==='object'&&Array.isArray(b.txs))BANK=b}catch(e){}
function openPending(){if(!PEND.length)return;SH={mode:'import'};IMP={stage:'q',source:'bank',queue:PEND.slice(),i:0,auto:0,done:0,skip:0,sel:null};PEND=[];renderImport();$('#scrim').hidden=false;lockBody();fitScrim()}
async function autoSync(force){
  if(!hasBank()||S.ro||BSYNC)return;const ls=+(localStorage.getItem('fin:lastSync')||0);if(!force&&BANK&&Date.now()-ls<4*3600e3&&localStorage.getItem('fin:times2'))return;
  BSYNC=true;if(SH?.mode==='bank')renderBankSheet();
  try{const{all}=await fetchBank(),imp=buildImport(all,'bank'),touched=new Set(),q=[];let n=0;
    for(const t of refundLast(imp.fresh)){if(!imp.months[t.date.slice(0,7)].on)continue;const r=autoRule(t);if(r){touched.add(applyTx(t,r));n++}else q.push(t)}
    touched.forEach(k=>save(k));PEND=q;fillTimes(all);linkManual(all);
    if(!localStorage.getItem('fin:times2')){const ks=keys().filter(k=>k<addMonth(keyOf(new Date()),-1));if(ks.length){try{const r=await fetchBank(ks[0]);fillTimes(r.all);linkManual(r.all)}catch(_){}}localStorage.setItem('fin:times2','1')}if(n)toast(`${n} ${n===1?'lançamento do banco entrou':'lançamentos do banco entraram'} sozinhos`);
    else if(force)toast(PEND.length?`${PEND.length} ${PEND.length===1?'lançamento novo':'lançamentos novos'} para classificar`:'Nada novo no banco desde a última busca do Pluggy');
  }catch(e){if(force)toast('Não consegui falar com o banco agora')}
  finally{BSYNC=false;carryUpdate();reconcileMan();render();if(SH?.mode==='bank')renderBankSheet()}
}
// ---- Open Finance: cartão no início e folha com saldo, extrato e conexão ----
const BANKI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5 12 4l9 5.5"/><path d="M5.5 10.5v7M10 10.5v7M14 10.5v7M18.5 10.5v7"/><path d="M3.5 20h17"/></svg>';
const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function whenTxt(iso){const d=new Date(iso);if(!iso||isNaN(d))return'';const t=new Date();t.setHours(0,0,0,0);const x=new Date(d);x.setHours(0,0,0,0);
  const diff=Math.round((t-x)/864e5),hm=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  return diff===0?`hoje, ${hm}`:diff===1?`ontem, ${hm}`:diff===-1?`amanhã, ${hm}`:`${d.getDate()} ${MS[d.getMonth()]}, ${hm}`}
const bankName=()=>{const a=(BANK?.accounts||[])[0];return a&&a.name?niceName(a.name):'Seu banco'};
const bankBal=()=>(BANK?.accounts||[]).reduce((s,a)=>s+(+a.balance||0),0);
// Saldo do extrato CSV importado: vale enquanto for mais novo que a última busca do Pluggy no banco
let CSVBAL=null;try{const o=JSON.parse(localStorage.getItem('fin:csvBal')||'null');if(o&&Number.isFinite(o.v)&&Number.isFinite(o.at))CSVBAL=o}catch(e){}
const csvNewer=()=>!!CSVBAL&&!(BANK?.item?.lastUpdatedAt&&Date.parse(BANK.item.lastUpdatedAt)>=CSVBAL.at);
const curBal=()=>csvNewer()?CSVBAL.v:bankBal();
const bankInv=()=>(BANK?.investments||[]).reduce((s,i)=>s+(+i.balance||0),0);
function bankState(){
  const it=BANK?.item||{},st=it.status,cx=it.consentExpiresAt?Date.parse(it.consentExpiresAt):NaN,days=Number.isFinite(cx)?Math.ceil((cx-Date.now())/864e5):null;
  if(st==='LOGIN_ERROR')return{k:'bad',t:'A autorização do banco expirou',d:'Renove no painel da Pluggy (Aplicações → Demo → Conectar conta → MeuPluggy) para voltar a puxar o extrato.'};
  if(st==='WAITING_USER_INPUT')return{k:'warn',t:'O Meu Pluggy pede uma ação sua',d:'Abra o Meu Pluggy e conclua o que ele pedir.'};
  if(st==='OUTDATED')return{k:'warn',t:'O banco não respondeu na última busca',d:'O Pluggy tenta de novo sozinho. O saldo pode estar desatualizado.'};
  if(days!=null&&days<=30)return{k:'warn',t:days<=0?'A autorização vence hoje':`A autorização vence em ${days} ${days===1?'dia':'dias'}`,d:'Renove no painel da Pluggy (Aplicações → Demo → Conectar conta → MeuPluggy) para não parar de puxar o extrato.'};
  if(it.executionStatus==='PARTIAL_SUCCESS')return{k:'warn',t:'O banco devolveu só parte dos dados',d:'Na última busca o Pluggy não conseguiu ler tudo do banco. O saldo e os gastos mais recentes podem faltar até a próxima busca.'};
  const last=(BANK?.txs||[]).reduce((m,t)=>t.date>m?t.date:m,''),gap=last?Math.floor((Date.now()-Date.parse(last+'T12:00:00'))/864e5):0; // Pluggy diz "atualizado" mesmo sem trazer lançamentos novos: se o último lançamento tem 3 dias ou mais, avisa de leve
  if(last&&gap>=3&&it.lastUpdatedAt&&Date.now()-Date.parse(it.lastUpdatedAt)<2*864e5)return{k:'warn',t:'Sem lançamentos novos do banco há '+gap+' dias',d:'O último lançamento que o Pluggy trouxe é de '+shortDate(last)+'; se você gastou depois disso, ele ainda não trouxe. Confira no app do banco ou importe o extrato em CSV.'};
  if(st==='UPDATING')return{k:'ok',t:'Atualizando no banco agora',d:''};
  return{k:'ok',t:'Conectado',d:''};
}
function nextBankTxt(){const it=BANK?.item||{},n=it.nextAutoSyncAt?Date.parse(it.nextAutoSyncAt):it.lastUpdatedAt?Date.parse(it.lastUpdatedAt)+864e5:NaN;
  if(!Number.isFinite(n))return'';return n<Date.now()?'a qualquer momento':'por volta de '+whenTxt(new Date(n).toISOString())}
// Confere o saldo do banco com o "disponível" do app (só no mês atual).
function bankCheck(c){
  if(!BANK||!(BANK.accounts||[]).length||c.phase!=='now'||!S.docs[c.k])return null;
  const bal=curBal(),pInc=c.inc.filter(i=>!i.received).reduce((s,i)=>s+i.amount,0);
  const pBill=c.bills.filter(b=>!b.outside).reduce((s,b)=>s+b.amount*(b.track?1-b.paidN/b.parts:1),0);
  const pShare=c.d.groups.reduce((s,g)=>s+g.shares.filter(x=>!x.bk&&x.got).reduce((a,x)=>a+x.v,0),0); // parte ainda não paga já está descontada do Disponível
  const man=c.ex.filter(e=>!linked(e)).reduce((s,e)=>s+paidOf(e),0)+c.bills.filter(b=>!b.outside&&b.track&&b.man>0).reduce((s,b)=>s+b.amount*b.man/b.parts,0);
  const byBank=bal+pInc+pShare-pBill-c.inv-man,diff=byBank-c.disp;
  return{bal,pInc:pInc+pShare,pBill,inv:c.inv,man,byBank,diff,ok:Math.abs(diff)<0.5};
}
const diffMsg=ck=>ck.diff<0
  ?`O banco tem ${money(-ck.diff)} a menos do que o app espera. Pode ser um gasto que falta lançar${PEND.length?` (há ${PEND.length} do banco esperando você classificar)`:''} ou dinheiro que foi para uma caixinha.`
  :`O banco tem ${money(ck.diff)} a mais do que o app espera. Pode ser uma entrada que falta lançar ou uma conta marcada como paga que ainda não saiu do banco.`;
function renderBankCard(c){
  const el=$('#bank');if(!el)return;const on=hasBank()&&S.loaded;el.hidden=!on;if(!on)return;
  if(!BANK){el.innerHTML=`<span class="bank-h"><span class="bico">${BANKI}</span><span class="t"><b>Open Finance</b><small>${BSYNC?'Buscando no banco…':'Toque para ver o saldo do banco'}</small></span>${CHEV}</span>`;return}
  const st=bankState(),it=BANK.item||{},ck=bankCheck(c),inv=bankInv();
  el.innerHTML=`<span class="bank-h"><span class="bico">${BANKI}</span><span class="t"><b>${esc(bankName())}<span class="ofb">Open Finance</span></b><small><i class="dot ${st.k}"></i>${st.k==='ok'&&st.t==='Conectado'?(it.lastUpdatedAt?'Banco atualizado '+esc(whenTxt(it.lastUpdatedAt)):'Conectado'):esc(st.t)}</small></span>${CHEV}</span>
  <span class="bank-b"><span><span>Saldo em conta</span><b>${money(curBal())}</b></span>${inv>0?`<span><span>Caixinhas</span><b>${money(inv)}</b></span>`:''}</span>
  ${ck?`<span class="bank-c ${ck.ok?'ok':'warn'}">${ck.ok?CHECK+'Bate com o app':`Diferença de ${money(Math.abs(ck.diff))} com o app`}</span>`:''}`;
}
function renderBankSheet(){
  const f=$('#sheet');if(!f||SH?.mode!=='bank')return;
  const top=impTop('Open Finance',`<button type="button" class="link b" data-bref${BSYNC?' disabled':''}>${BSYNC?'Buscando…':'Atualizar'}</button>`);
  if(!BANK){f.innerHTML=top+`<div class="card imp"><h2>${BSYNC?'Buscando no banco…':'Ainda não busquei no banco'}</h2><p class="mute">${BSYNC?'Isso leva alguns segundos.':'Toque em Atualizar.'}</p></div>`;return}
  const it=BANK.item||{},st=bankState(),tk=keyOf(new Date()),c=calc(tk),ck=bankCheck(c),inv=BANK.investments,cards=(BANK.cards||[]).filter(cd=>(+cd.limit||0)>0||Math.abs(+cd.balance||0)>.004);
  const seen=new Set(keys().flatMap(k=>S.docs[k].seen));
  let h=top+`<div class="bsum"><span class="bico">${BANKI}</span><small>${esc(bankName())} · saldo em conta${csvNewer()?' (do extrato CSV importado)':''}</small><b>${money(curBal())}</b><span class="mute small"><i class="dot ${st.k}"></i>${esc(st.t)}${it.lastUpdatedAt?' · banco atualizado '+esc(whenTxt(it.lastUpdatedAt)):''}</span></div>`;
  if(st.d)h+=`<p class="bnote ${st.k}">${esc(st.d)}</p>`;
  const rows=[];
  for(const a of BANK.accounts||[])rows.push([a.subtype==='SAVINGS_ACCOUNT'?'Poupança':'Conta corrente',money(+a.balance||0)]);
  for(const i of inv||[])rows.push([niceName(i.name||'Investimento'),money(+i.balance||0)]);
  for(const cd of cards){rows.push([`Cartão ${niceName(cd.name||'')}: fatura atual`,money(Math.abs(+cd.balance||0))]);if(cd.available!=null)rows.push(['Limite disponível',money(+cd.available)])}
  h+=`<p class="qlab">No banco agora</p><div class="fg">${rows.map(r=>`<div class="arow"><span>${esc(r[0])}</span><span>${r[1]}</span></div>`).join('')}${inv===null?'<div class="arow"><span>Caixinhas</span><span>o banco não compartilhou</span></div>':''}</div>`;
  if(ck){const L=[[csvNewer()?'Saldo do extrato CSV':'Saldo no banco',money(ck.bal)],['+ Rendas que ainda vão cair',money(ck.pInc)],['− Contas que faltam pagar',money(ck.pBill)]];
    if(ck.inv>0)L.push(['− Investimento do mês',money(ck.inv)]);
    if(ck.man>.004)L.push(['− Anotados à mão, sem par no banco',money(ck.man)]);
    L.push(['= Sobra pelo banco',money(ck.byBank)],['Disponível no app',money(c.disp)]);
    h+=`<p class="qlab">Conferência com o app</p><div class="fg">${L.map((r,i)=>`<div class="arow${i>=L.length-2?' tot':''}"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}</div><p class="bnote ${ck.ok?'ok':'warn'}">${ck.ok?'Bate certinho: o que está no banco e o que está no app contam a mesma história.':esc(diffMsg(ck))}</p>`}
  const txs=(BANK.txs||[]).slice().reverse().filter(t=>t.date>=addMonth(tk,-1)+'-01').sort((a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||'')).slice(0,60); // mais recentes primeiro, também dentro do dia
  if(txs.length){let last='';h+=`<p class="qlab">Extrato do banco</p><div class="fg">`;
    for(const t of txs){if(t.date!==last){last=t.date;h+=`<div class="bday">${esc(dayName(t.date))}</div>`}
      const isIn=t.v>0,caix=/aplica|resgate/i.test(t.hist),isSeen=seen.has(t.h)||seen.has(fpOf(t)),tracked=!!S.docs[t.date.slice(0,7)],nw=!isSeen&&tracked;
      const tag=isSeen?(caix?'<span class="tag mu">Caixinha</span>':'<span class="tag ok">No app</span>'):tracked?'<span class="tag new">Novo</span>':'<span class="tag mu">Fora do app</span>';
      h+=`<${nw?'button type="button"':'div'} class="btx"${nw?` data-bnew="${esc(t.h)}"`:''}><span class="t"><b>${esc(t.fn||t.name)}</b><small>${esc(t.pay||payLabel(t))}${t.time?' · '+t.time:''}</small></span><span class="bx"><span class="a${isIn?' in':''}">${isIn?'+':'−'} ${money(Math.abs(t.v))}</span>${tag}</span></${nw?'button':'div'}>`}
    h+=`</div>`}
  const cx=it.consentExpiresAt?new Date(it.consentExpiresAt):null;
  const C=[['Situação',st.t],['O Pluggy buscou no banco',it.lastUpdatedAt?whenTxt(it.lastUpdatedAt):'—'],['Próxima busca',nextBankTxt()||'—'],['Autorização vale até',cx&&!isNaN(cx)?`${cx.getDate()} ${MS[cx.getMonth()]} ${cx.getFullYear()}`:'—'],['O site conferiu o Pluggy',whenTxt(new Date(BANK.at).toISOString())]];
  h+=`<p class="qlab">Conexão</p><div class="fg">${C.map(r=>`<div class="arow"><span>${esc(r[0])}</span><span>${esc(r[1])}</span></div>`).join('')}</div>
  <p class="mute small" style="margin:0 4px 14px">Só leitura: pelo Open Finance o app vê o saldo e o extrato, mas não consegue mover dinheiro. O Meu Pluggy busca no banco uma vez por dia, então um Pix aparece aqui no dia seguinte. Se quiser ver antes, anote à mão: quando o banco trouxer, o app junta os dois e não conta em dobro.</p>
  <a class="btn alt wide" href="https://meu.pluggy.ai" target="_blank" rel="noopener">Abrir o Meu Pluggy</a>`;
  f.innerHTML=h;
}
function openBank(){if(!S.loaded){toast('Carregando seus dados…');return}SH={mode:'bank'};IMP=null;renderBankSheet();$('#scrim').hidden=false;lockBody();fitScrim();$('#sheet').scrollTop=0;if(!BANK&&!BSYNC)autoSync(true)}
function openBankNew(h){
  if(S.ro){toast('Somente leitura.');return}const seen=new Set(keys().flatMap(k=>S.docs[k].seen));
  let list=(BANK?.txs||[]).filter(t=>!(seen.has(t.h)||seen.has(fpOf(t)))&&S.docs[t.date.slice(0,7)]);if(!list.length)return;
  const i=Math.max(0,list.findIndex(t=>t.h===h));list=[list[i],...list.filter((_,j)=>j!==i)];PEND=[];
  SH={mode:'import'};IMP={stage:'q',source:'bank',queue:list,i:0,auto:0,done:0,skip:0,sel:null};renderImport();$('#sheet').scrollTop=0;
}
// ---- Virada do mês automática ----
// No mês novo, o app monta o mês sozinho (rendas e contas fixas do mês anterior) e lança
// o saldo que sobrou na conta, calculado pelo Open Finance: saldo de hoje − movimentações deste mês.
// Quantos pagamentos desta conta o banco já mostrou neste mês (lançamentos reconhecidos pela regra da conta).
function bankPaidCount(k,b){
  if(!BANK||!S.docs[k])return 0;const seen=new Set(S.docs[k].seen);
  return (BANK.txs||[]).filter(t=>t.date.slice(0,7)===k&&t.v<0&&(seen.has(t.h)||seen.has(fpOf(t)))).filter(t=>{const r=ruleFor(t);return (r&&r.kind==='bill'&&normS(r.bill)===normS(b.name))||(b.parts===1&&Math.abs(Math.abs(t.v)-b.amount)<.005)}).reduce((s,t)=>s+partsFor(b,t),0);
}
// Marcação à mão que o banco já confirmou não fica esperando confirmação.
// Parte de divisão marcada como recebida, mas sem o Pix ligado (ex.: desmarcou e marcou de novo, ou o celular salvou uma cópia velha):
// liga ao Pix de entrada com o mesmo valor que ainda não está ligado a nada. Sem isso a conferência com o banco conta o valor duas vezes.
function relinkShares(){
  if(!BANK||S.ro||!S.loaded)return 0;const txs=(BANK.txs||[]).filter(t=>t.v>0);if(!txs.length)return 0;
  const used=new Set(),own=[];
  for(const k in S.docs){const d=S.docs[k];if(!d||!isKey(k))continue;
    for(const x of [...d.expenses,...d.incomes,...d.bills]){if(x.bk)used.add(x.bk);for(const h of x.xbk||[])used.add(h)}
    for(const g of d.groups)for(const p of g.shares){if(p.bk)used.add(p.bk);else if(p.got)own.push({k,d,g,p})}}
  const ch=new Set();
  for(const o of own){const gd=grpDate(o.d,o.g);if(!gd)continue;
    let c=txs.filter(t=>!used.has(t.h)&&Math.abs(t.v-o.p.v)<.005&&dDiff(t.date,gd)>=-1&&dDiff(t.date,gd)<=60);
    if(c.length>1){const w=normS(o.p.who).split(' ')[0];const byName=w?c.filter(t=>normS([t.name,t.raw,t.hist].join(' ')).includes(w)):[];if(byName.length===1)c=byName}
    if(c.length!==1)continue;o.p.bk=c[0].h;used.add(c[0].h);ch.add(o.k)}
  for(const k of ch)save(k);return ch.size}
function reconcileMan(){
  let lm=0;try{if(BANK&&!S.ro)lm=linkManual(BANK.txs||[])+fillTimes(BANK.txs||[])}catch(e){} // o extrato guardado também liga o que foi anotado à mão, sem esperar nova busca
  if(relinkShares()|backfillFx()|lm)render();
  const tk=keyOf(new Date()),d=S.docs[tk];if(!d||S.ro||!BANK)return;let ch=false;
  for(const b of d.bills){if(!(b.man>0))continue;const m=Math.max(0,Math.min(b.man,b.paidN-bankPaidCount(tk,b)));if(m!==b.man){b.man=m;ch=true}}
  if(ch){save(tk);render()}
}
function autoMonth(){
  if(!S.loaded||S.ro)return;const tk=keyOf(new Date());
  if(!S.docs[tk]&&prevKey(tk)){ensure(tk,'copy');save(tk);toast(`${label(tk)} começou: rendas e contas fixas já estão no mês`)}
  carryUpdate();reconcileMan();
}
function carryUpdate(){
  const tk=keyOf(new Date()),d=S.docs[tk];if(!d||S.ro||!BANK||!(BANK.accounts||[]).length)return;
  const from=addMonth(tk,-1)+'-01';if(!(BANK.txs||[]).some(t=>t.date<tk+'-01')&&BANK.txs.length)return; // snapshot antigo, sem o começo do mês
  const moved=(BANK.txs||[]).filter(t=>t.date>=tk+'-01').reduce((a,t)=>a+t.v,0),start=Math.round((bankBal()-moved)*100)/100;
  const pm=ym(addMonth(tk,-1))[1],name='Saldo que veio de '+MES[pm-1].toLowerCase();
  let i=d.incomes.find(x=>x.carry);
  if(!i){if(d.incomes.some(x=>x.type==='extra'&&/^saldo que veio de/i.test(x.name)))return;
    d.incomes.unshift({id:uid(),name,type:'extra',amount:start,day:1,bd:false,received:true,carry:true});save(tk);render();return}
  if(Math.abs(i.amount-start)>=.01){i.amount=start;i.received=true;save(tk);render()}
}
// ---- Quero comprar: lista de desejos com sugestão de quando comprar ----
const BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>';
const safeUrl=u=>{try{const x=new URL(String(u||'').trim());return /^https?:$/.test(x.protocol)?x.href:''}catch(e){return''}};
function normWish(d){const A=x=>Array.isArray(x)?x:[];return{v:1,items:A(d&&d.items).filter(i=>i&&typeof i==='object').map((i,n)=>({id:String(i.id||'w'+n),name:String(i.name||'Item').slice(0,80),price:Math.max(0,+i.price||0),url:safeUrl(i.url),top:!!i.top,t:+i.t||0}))}}
const wishItems=()=>(S.docs.wish?.items||[]).slice().sort((a,b)=>(b.top-a.top)||(a.t-b.t));
// Plano do mês que vem: renda fixa − contas fixas − investimento (antes dos gastos do dia a dia).
function nextPlan(tk){
  const nk=addMonth(tk,1);
  if(S.docs[nk]){const c2=calc(nk),sal=c2.inc.find(i=>i.type==='salario');return{k:nk,free:c2.sobra,dim:c2.dim,salDay:sal&&sal.day?effDay(sal,nk):null}}
  const c=calc(tk),inc=c.inc.filter(i=>i.type!=='extra'),fix=c.bills.filter(b=>!b.outside&&!b.card).reduce((a,b)=>a+b.amount,0);
  const sal=inc.filter(i=>i.type==='salario').reduce((a,i)=>a+i.amount,0),s1=inc.find(i=>i.type==='salario');
  return{k:nk,free:inc.reduce((a,i)=>a+i.amount,0)-fix-sal*c.ip/100,dim:dimOf(nk),salDay:s1&&s1.day?effDay(s1,nk):null};
}
// Sugestão para cada item, na ordem da lista (os de cima têm preferência).
function wishPlan(){
  const tk=keyOf(new Date()),c=calc(tk),items=wishItems(),out={};
  if(!S.docs[tk])return out;
  const left=Math.max(1,c.left),perDay=Math.max(c.avail,0)/left,np=nextPlan(tk),save=Math.max(50,Math.round(np.free*.25/10)*10);
  let usedNow=0,usedNext=0,planned=0;
  for(const it of items){
    const P=it.price;
    if(!(P>0)){out[it.id]={k:'mu',t:'Coloque o valor para eu sugerir quando comprar.'};continue}
    const after=(c.avail-usedNow-P)/left;
    if(c.avail>0&&after>=perDay*.75){usedNow+=P;out[it.id]={k:'ok',t:`Pode comprar agora: depois sobram ${money(after)} por dia até o dia ${c.dim}.`};continue}
    if(c.avail>0&&after>=perDay*.45){usedNow+=P;out[it.id]={k:'warn',t:`Dá para comprar agora, mas aperta: sobram ${money(after)} por dia (hoje são ${money(perDay)}).`};continue}
    const nPer=np.free/np.dim,nAfter=(np.free-usedNext-P)/np.dim,mName=MES[ym(np.k)[1]-1].toLowerCase();
    if(np.free>0&&nAfter>=nPer*.7){usedNext+=P;out[it.id]={k:'plan',t:np.salDay?`Melhor esperar o salário: em ${mName}, a partir do dia ${np.salDay}, dá para comprar e ainda sobram ${money(nAfter)} por dia.`:`Melhor esperar ${mName}: dá para comprar e ainda sobram ${money(nAfter)} por dia.`};continue}
    if(np.free>0&&nAfter>=nPer*.45){usedNext+=P;out[it.id]={k:'warn',t:np.salDay?`Em ${mName}, depois do salário (dia ${np.salDay}), dá para comprar, mas aperta: sobram ${money(nAfter)} por dia.`:`Em ${mName} dá para comprar, mas aperta: sobram ${money(nAfter)} por dia.`};continue}
    if(np.free<=0){out[it.id]={k:'bad',t:'Com a renda e as contas de hoje não sobra para isso.'};continue}
    planned+=P;const months=Math.max(1,Math.ceil(planned/save)),bk=addMonth(tk,months),[by,bm]=ym(bk);
    out[it.id]={k:'plan',t:`Planeje: separando ${money(save)} por mês, dá para comprar em ${MES[bm-1].toLowerCase()} de ${by}.`};
  }
  return out;
}
// ---- Reservas: dinheiro separado para algo, com nome e data. Sai do "Disponível" do mês da data até ser liberado. ----
const SAFE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 018 0V10"/></svg>';
const dmy=ds=>ds?`${ds.slice(8)}/${ds.slice(5,7)}`:'';
function renderRes(c){
  const H=$('#rHead'),L=$('#reslist');if(!H||!L)return;const on=S.loaded;H.hidden=!on;L.hidden=!on;if(!on)return;
  const items=c.d.reserves.slice().sort((a,b)=>(a.date||'9').localeCompare(b.date||'9'));
  $('#resSum').textContent=items.length?`${money(c.res)} guardados`:'';
  L.innerHTML=(items.length?items.map(r=>`<div class="it wi"><span class="ico wico">${SAFE}</span><span class="t"><b data-ut>${esc(r.name)}</b><small>${r.date?'Para o dia '+dmy(r.date):'Sem data'}</small></span><button type="button" class="wv" data-edit="res" data-id="${esc(r.id)}" aria-label="Editar reserva"><span class="a">${money(r.amount)}</span>${CHEV}</button></div>`).join('')
    :'<p class="empty">Nada reservado. Separe um dinheiro para gastar em um dia do mês: as outras semanas não contam com ele.</p>')+`<button class="addrow" data-add="res">${PLUS}Reservar dinheiro</button>`;
}
function openRes(id){
  if(!S.loaded){toast('Carregando seus dados…');return}if(S.ro){toast('Somente leitura.');return}
  const k=S.month,it=id?(S.docs[k]?.reserves||[]).find(x=>x.id===id):null;if(id&&!it)return;
  SH={mode:'res',id:id||null,k};
  const f=$('#sheet');
  f.innerHTML=`<div class="grab"></div><div class="sh-top"><button type="button" class="link" data-close>Cancelar</button><h3>${it?'Editar reserva':'Nova reserva'}</h3><button class="link b" type="submit">Salvar</button></div>
  <label class="amt"><span>R$</span><input name="amount" inputmode="decimal" placeholder="0,00" aria-label="Valor"></label>
  <div class="fg">${field('r-name','Para quê','<input id="r-name" name="name" type="text" maxlength="60" placeholder="Ex.: Conta do dia 29" autocomplete="off">')}${field('r-date','Para o dia','<input id="r-date" name="date" type="date">')}</div>
  <p class="err" id="ferr" aria-live="polite"></p>${it?`<button type="button" class="btn wbuy" data-rrel>Liberar o dinheiro</button>`:''}`;
  const E=f.elements;E.amount.value=it?String(it.amount.toFixed(2)).replace('.',','):'';E.name.value=it?.name||'';E.date.value=it?.date||`${k}-${pad(Math.min(29,dimOf(k)))}`;
  const fit=()=>{E.amount.style.width=Math.max(4,E.amount.value.length)+.6+'ch'};E.amount.addEventListener('input',fit);fit();
  $('#scrim').hidden=false;lockBody();fitScrim();if(!it)setTimeout(()=>E.name.focus(),80);
}
function saveRes(){
  const E=$('#sheet').elements,err=$('#ferr'),name=E.name.value.trim(),amount=num(E.amount.value),date=/^\d{4}-\d{2}-\d{2}$/.test(E.date.value)?E.date.value:'';
  if(!(amount>0)){err.textContent='Digite um valor maior que zero.';E.amount.focus();return}
  if(!name){err.textContent='Diga para que é a reserva.';E.name.focus();return}
  const k=SH.k,d=S.docs[k]||ensure(k),old=SH.id?d.reserves.find(x=>x.id===SH.id):null,nk=date?date.slice(0,7):k;
  const item={id:old?.id||uid(),name:name.slice(0,60),amount:r2(amount),date};
  if(old)d.reserves.splice(d.reserves.indexOf(old),1);
  const td=nk===k?d:(S.docs[nk]||ensure(nk));td.reserves.push(item);save(k);if(nk!==k)save(nk);closeSheet(true);render();
}
function relRes(){
  const d=S.docs[SH?.k],i=d?d.reserves.findIndex(x=>x.id===SH.id):-1;if(i<0)return;const[it]=d.reserves.splice(i,1),k=SH.k;save(k);closeSheet(true);render();
  toast('Dinheiro liberado',()=>{const dd=S.docs[k]||ensure(k);dd.reserves.push(it);save(k);render()})}
function renderWish(c){
  const L=$('#wlist');if(!L)return;const on=S.loaded;$('#wHead').hidden=!on;L.hidden=!on;if(!on)return;
  const items=wishItems(),plan=wishPlan(),tot=items.reduce((a,i)=>a+i.price,0);
  $('#wSum').textContent=items.length?`${money(tot)} em ${items.length} ${items.length===1?'item':'itens'}`:'';
  L.innerHTML=(items.length?items.map(it=>{const sg=plan[it.id];
    const nm=it.url?`<a class="wn" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer" title="Abrir o link"><b data-ut>${esc(it.name)}</b></a>`:`<b data-ut>${esc(it.name)}</b>`;
    return`<div class="it wi"><span class="ico wico">${BAG}</span><span class="t">${nm}${it.top?'<small class="wtop">Prioridade</small>':''}${sg?`<small class="wsg ${sg.k}">${esc(sg.t)}</small>`:''}</span><button type="button" class="wv" data-edit="wish" data-id="${esc(it.id)}" aria-label="Editar item"><span class="a">${it.price>0?money(it.price):'—'}</span>${CHEV}</button></div>`}).join('')
    :'<p class="empty">Nada na lista ainda. Adicione o que você quer comprar e eu sugiro quando.</p>')+`<button class="addrow" data-add="wish">${PLUS}Adicionar item</button>`;
}
function openWish(id){
  if(!S.loaded){toast('Carregando seus dados…');return}if(S.ro){toast('Somente leitura.');return}
  const it=id?(S.docs.wish?.items||[]).find(x=>x.id===id):null;if(id&&!it)return;
  SH={mode:'wish',id:id||null};
  const f=$('#sheet');
  f.innerHTML=`<div class="grab"></div><div class="sh-top"><button type="button" class="link" data-close>Cancelar</button><h3>${it?'Editar item':'Novo item'}</h3><button class="link b" type="submit">Salvar</button></div>
  <label class="amt"><span>R$</span><input name="amount" inputmode="decimal" placeholder="0,00" aria-label="Valor"></label>
  <div class="fg">${field('w-name','Nome','<input id="w-name" name="name" type="text" maxlength="80" placeholder="Ex.: Fone Bluetooth" autocomplete="off">')}${field('w-url','Link','<input id="w-url" name="url" type="url" inputmode="url" placeholder="Cole o link aqui" autocomplete="off" autocapitalize="off" spellcheck="false">')}${swField('w-top','Prioridade','Aparece primeiro e tem preferência no planejamento','top')}</div>
  <p class="err" id="ferr" aria-live="polite"></p>${it?`<button type="button" class="btn wbuy" data-wbought>Comprei</button><button type="button" class="btn del" data-wdel>Apagar</button>`:''}`;
  const E=f.elements;E.amount.value=it&&it.price?String(it.price.toFixed(2)).replace('.',','):'';E.name.value=it?.name||'';E.url.value=it?.url||'';E.top.checked=!!it?.top;
  const fit=()=>{E.amount.style.width=Math.max(4,E.amount.value.length)+.6+'ch'};E.amount.addEventListener('input',fit);fit();
  $('#scrim').hidden=false;lockBody();fitScrim();if(!it)setTimeout(()=>E.name.focus(),80);
}
function saveWish(){
  const E=$('#sheet').elements,err=$('#ferr'),name=E.name.value.trim(),rawUrl=E.url.value.trim(),url=rawUrl?safeUrl(/^https?:\/\//i.test(rawUrl)?rawUrl:'https://'+rawUrl):'';
  const price=num(E.amount.value);
  if(!name){err.textContent='Dê um nome.';E.name.focus();return}
  if(rawUrl&&!url){err.textContent='Link inválido: use um endereço que comece com https://';E.url.focus();return}
  if(E.amount.value.trim()&&!(price>0)){err.textContent='Digite um valor maior que zero.';return}
  if(!S.docs.wish)S.docs.wish={v:1,items:[]};const L=S.docs.wish.items,old=SH.id?L.find(x=>x.id===SH.id):null;
  const item={id:old?.id||uid(),name:name.slice(0,80),price:price>0?price:0,url,top:E.top.checked,t:old?.t||Date.now()};
  if(old)L[L.indexOf(old)]=item;else L.push(item);save('wish');closeSheet(true);render();
}
function delWish(){const L=S.docs.wish?.items;if(!L||!SH)return;const i=L.findIndex(x=>x.id===SH.id);if(i<0)return;const[it]=L.splice(i,1);save('wish');closeSheet(true);render();
  toast('Item apagado',()=>{if(!S.docs.wish)S.docs.wish={v:1,items:[]};S.docs.wish.items.push(it);save('wish');render()})}
// Comprei: vira um gasto em Compras (hoje) e sai da lista. Quando o banco trouxer, o app junta os dois.
function boughtWish(){const L=S.docs.wish?.items;if(!L||!SH)return;const i=L.findIndex(x=>x.id===SH.id);if(i<0)return;const it=L[i];
  if(!(it.price>0)){$('#ferr').textContent='Coloque o valor antes de marcar como comprado.';return}
  const tk=keyOf(new Date()),d=ensure(tk),e={id:uid(),date:todayStr(),desc:it.name,cat:'compras',amount:it.price,t:Date.now()};
  d.expenses.push(e);L.splice(i,1);save(tk);save('wish');closeSheet(true);render();
  toast('Compra lançada em Gastos',()=>{const dd=S.docs[tk];if(dd){dd.expenses=dd.expenses.filter(x=>x.id!==e.id);save(tk)}if(!S.docs.wish)S.docs.wish={v:1,items:[]};S.docs.wish.items.push(it);save('wish');render()})}
function openImport(){if(!S.loaded){toast('Carregando seus dados…');return}if(S.ro){toast('Somente leitura.');return}
  SH={mode:'import'};IMP=null;renderImport();$('#scrim').hidden=false;lockBody();fitScrim()}
function impTop(title,right){return`<div class="grab"></div><div class="sh-top"><button type="button" class="link" data-close>Fechar</button><h3>${title}</h3>${right||'<span style="width:64px"></span>'}</div>`}
function renderImport(){
  const f=$('#sheet');if(!f||!SH||SH.mode!=='import')return;
  if(!IMP&&hasBank()){const ls=+(localStorage.getItem('fin:lastSync')||0);
    f.innerHTML=impTop('Importar')+`<div class="card imp"><p><b>Puxar do banco</b><br><span class="mute small">Inter via Open Finance (Meu Pluggy), só leitura${BANK?.item?.lastUpdatedAt?` · o Pluggy buscou no banco ${esc(whenTxt(BANK.item.lastUpdatedAt))} e busca de novo a cada 24 h`:''}</span></p><button type="button" class="btn wide" data-imp="bank">Atualizar pelo banco</button></div><div class="card imp"><p><b>Ou importar arquivo</b><br><span class="mute small">Use se o banco estiver fora do ar</span></p><label class="btn alt wide" for="csvIn">Escolher arquivo CSV</label><input type="file" id="csvIn" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden></div><p class="err" id="ferr" aria-live="polite"></p>`;return}
  if(IMP&&IMP.stage==='loading'){f.innerHTML=impTop('Importar')+`<div class="card imp"><h2>Buscando no banco…</h2><p class="mute">Isso leva alguns segundos.</p></div>`;return}
  if(IMP&&IMP.stage==='bankerr'){f.innerHTML=impTop('Importar')+`<div class="card imp"><h2>Não consegui falar com o banco</h2><p class="mute">Motivo: ${esc(IMP.msg)}. Você pode importar o extrato em CSV agora, e eu tento o banco de novo depois.</p><label class="btn wide" for="csvIn">Importar arquivo CSV</label><input type="file" id="csvIn" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden><button type="button" class="btn alt wide" data-imp="bank">Tentar o banco de novo</button></div><p class="err" id="ferr" aria-live="polite"></p>`;return}
  if(!IMP){f.innerHTML=impTop('Importar extrato')+`<div class="card imp"><p>No app do Inter: <b>Extrato → escolha o período → Exportar → CSV</b>. Depois escolha o arquivo aqui.</p><label class="btn wide" for="csvIn">Escolher arquivo CSV</label><input type="file" id="csvIn" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden><p class="mute small">O arquivo é lido só neste aparelho. O app não acessa sua conta do banco.</p></div><p class="err" id="ferr" aria-live="polite"></p>`;return}
  if(IMP.stage==='sum'){
    const on=t=>IMP.months[t.date.slice(0,7)].on,sel=IMP.fresh.filter(on),auto=sel.filter(t=>autoRule(t)),ask=sel.length-auto.length;
    const mk=Object.keys(IMP.months).sort().reverse().map(k=>{const m=IMP.months[k];return`<label class="mrow"><span><b>${label(k)}</b><small>${m.n} ${m.n===1?'novo':'novos'}${m.dup?` · ${m.dup} já importados`:''}${S.docs[k]?'':' · mês ainda não existe no app'}</small></span><input class="sw" type="checkbox" data-mk="${k}"${m.on?' checked':''}${m.n?'':' disabled'}></label>`}).join('');
    if(!IMP.all.length){f.innerHTML=impTop('Importar')+`<div class="card imp"><h2>Nada novo</h2><p class="mute">${IMP.old?`Todos os ${IMP.old} lançamentos do arquivo são de ${shortDate(IMP.cut)} ou antes, que o app já conferiu com o banco.`:'O banco não trouxe lançamentos no período.'}</p>${IMP.old?'<button type="button" class="btn alt wide" data-imp="older">Importar mesmo assim</button>':''}<button type="button" class="btn wide" data-close>Fechar</button></div>`;return}
    f.innerHTML=impTop(IMP.source==='bank'?'Do banco':'Importar extrato')+`<p class="mute small" style="text-align:center;margin:0 0 12px">${shortDate(IMP.from)} a ${shortDate(IMP.to)} · ${IMP.all.length} lançamentos ${IMP.source==='bank'?'no banco':'no arquivo'}${IMP.item&&IMP.item.lastUpdatedAt?` · o Pluggy buscou no banco ${esc(whenTxt(IMP.item.lastUpdatedAt))}`:''}</p>
    <div class="fg">${mk}</div>
    ${IMP.old?`<p class="mute small" style="text-align:center;margin:0 0 12px">Só lançamentos depois de ${shortDate(IMP.cut)}, a última conferência com o banco. ${IMP.old} mais antigos ficaram de fora. <button type="button" class="link" data-imp="older">Incluir todos</button></p>`:''}
    <div class="kpis"><div><b>${auto.length}</b><span>reconhecidos</span></div><div><b>${ask}</b><span>para perguntar</span></div><div><b>${IMP.dup}</b><span>repetidos</span></div></div>
    ${auto.length?`<p class="qlab">Vou lançar sozinho</p><div class="fg">${auto.slice(0,8).map(t=>`<div class="arow"><span>${t.v<0?'−':'+'} ${money(Math.abs(t.v))} · ${esc(t.fn||t.name)}</span><span>${esc(actLabel(autoRule(t)))}</span></div>`).join('')}${auto.length>8?`<div class="arow"><span>e mais ${auto.length-8}</span><span></span></div>`:''}</div>`:''}
    <p class="err" id="ferr"></p><button type="button" class="btn wide" data-imp="go"${sel.length?'':' disabled'}>${sel.length?(ask?`Continuar e classificar ${ask}`:'Importar'):'Nada novo para importar'}</button>`;return}
  if(IMP.stage==='q'){
    const t=IMP.queue[IMP.i];if(!t){IMP.stage='done';return renderImport()}
    const out=t.v<0,k=t.date.slice(0,7),d=S.docs[k]||EMPTY,sel=IMP.sel||{};
    let h=impTop(`${IMP.i+1} de ${IMP.queue.length}`,'<button class="link b" type="submit">Salvar</button>')+`<div class="qhead"><span class="qv ${out?'out':'in'}">${out?'−':'+'} ${money(Math.abs(t.v))}</span><b>${esc(t.fn||t.name)}</b><small>${t.fn&&t.fn!==t.name?esc(t.name)+'<br>':''}${esc(t.pay||payLabel(t))} · ${esc(dayName(t.date))}${t.time?' · '+t.time:''}</small></div>
    <div class="fg">${field('q-desc','Descrição','<input id="q-desc" name="desc" type="text" maxlength="80">')}</div>`;
    if(out){const bl=d.bills.filter(b=>b.track&&(!b.paid||b.man>0)),mm=manualMatches(t).slice(0,3);
      if(mm.length)h+=`<p class="qlab">Você já anotou esse gasto?</p><div class="qchips">${mm.map(m=>{const v=m.k+'|'+m.e.id;return`<button type="button" class="chip" data-qk="link" data-qv="${esc(v)}" aria-pressed="${sel.kind==='link'&&sel.link===v}">É este: ${esc(m.e.desc||catOf(m.e.cat).n)} · ${esc(shortDate(m.e.date))}</button>`}).join('')}</div>`;
      h+=`<p class="qlab">${mm.length?'Ou é um gasto novo do dia a dia?':'É um gasto do dia a dia?'}</p><div class="cats">${CATS.map(x=>`<button type="button" class="cat${sel.kind==='expense'&&sel.cat===x.id?' on':''}" data-qk="expense" data-qv="${x.id}">${ico(x)}<span>${x.n}</span></button>`).join('')}</div>`;
      if(bl.length)h+=`<p class="qlab">Ou é o pagamento de uma conta fixa?</p><div class="qchips">${bl.map(b=>`<button type="button" class="chip" data-qk="bill" data-qv="${esc(b.name)}" aria-pressed="${sel.kind==='bill'&&sel.bill===b.name}"><span data-ut>${esc(b.name)}</span>${b.parts>1?` · ${b.paidN}/${b.parts}`:''}${b.man>0?' · marcada à mão':''}</button>`).join('')}</div>`}
    else{const il=d.incomes.filter(i=>!i.received||!linked(i)),rf=allRefundTargets(t).slice(0,3),shs=shareTargets(t).slice(0,3);
      if(shs.length)h+=`<p class="qlab">É a parte de alguém num gasto dividido?</p><div class="qchips">${shs.map(m=>{const v=m.k+'|'+m.g.id+'|'+m.p.id;return`<button type="button" class="chip" data-qk="share" data-qv="${esc(v)}" aria-pressed="${sel.kind==='share'&&sel.share===v}">${esc(m.p.who||'Alguém')} · ${esc(m.g.name||'gasto dividido')}</button>`}).join('')}</div>`;
      if(rf.length)h+=`<p class="qlab">É estorno de um gasto?</p><div class="qchips">${rf.map(m=>{const v=m.k+'|'+m.e.id;return`<button type="button" class="chip" data-qk="refund" data-qv="${esc(v)}" aria-pressed="${sel.kind==='refund'&&sel.ref===v}">Estorno de: ${esc(m.e.desc||catOf(m.e.cat).n)} · ${esc(shortDate(m.e.date))}</button>`}).join('')}</div>`;
      h+=`<p class="qlab">Que renda é essa?</p><div class="qchips">${il.map(i=>`<button type="button" class="chip" data-qk="income" data-qv="${esc(i.name)}" aria-pressed="${sel.kind==='income'&&sel.income===i.name}">${esc(i.name)} · ${i.received?'já marcada':money(i.amount)}</button>`).join('')}<button type="button" class="chip" data-qk="newincome" aria-pressed="${sel.kind==='newincome'}">Nova renda</button></div>`;
      if(sel.kind==='newincome')h+=`<div class="seg">${Object.entries(TYPES).map(([v,n])=>`<label><input type="radio" name="qtype" value="${v}"${(sel.type||'extra')===v?' checked':''}>${n}</label>`).join('')}</div>`}
    h+=`<div class="qchips"><button type="button" class="chip" data-qk="ignore" aria-pressed="${sel.kind==='ignore'}">Ignorar: movimentação entre minhas contas</button></div>
    ${sel.kind==='link'||sel.kind==='refund'||sel.kind==='share'?'':isGeneric(t)?'<p class="mute small" style="margin:0 4px 14px">O banco não informou para quem foi, então não dá para lembrar esse.</p>':`<div class="fg">${swField('q-rem','Lembrar da próxima vez',`Quando aparecer "${esc(t.name)}" de novo`,'remember')}</div>`}
    <p class="err" id="ferr" aria-live="polite"></p><button type="button" class="btn alt wide" data-imp="skip">Pular por agora</button>`;
    f.innerHTML=h;const E=f.elements;E.desc.value=IMP.desc??(t.fn||t.name);if(E.remember)E.remember.checked=IMP.rem??true;else if(isGeneric(t))IMP.rem=false;return}
  const n=IMP.auto+IMP.done;
  f.innerHTML=impTop('Pronto')+`<div class="card imp"><h2>${n} ${n===1?'lançamento importado':'lançamentos importados'}</h2><p class="mute">${IMP.auto} reconhecidos sozinhos e ${IMP.done} classificados por você.${IMP.skip?` ${IMP.skip} ${IMP.skip===1?'ficou':'ficaram'} para depois: na próxima importação eu pergunto de novo.`:''}</p><button type="button" class="btn wide" data-close>Ver meus gastos</button></div>`;
}
// Última data que o app já conferiu com o banco: a mais recente entre os lançamentos já importados (guardados em `seen`).
function lastChecked(){let m='';for(const k of keys())for(const h of S.docs[k].seen){const x=/^f:(\d{4}-\d{2}-\d{2})\|/.exec(h);if(x&&x[1]>m)m=x[1]}return m}
function buildImport(all,source,all0){const orig=all;
  const seen=new Set(keys().flatMap(k=>S.docs[k].seen)),isDup=t=>seen.has(t.h)||seen.has(fpOf(t)),months={},tk=keyOf(new Date());
  // Arquivo CSV: só entra o que é depois da última conferência com o banco (o resto o app já tem ou já decidiu)
  const cut=source==='csv'&&!all0?lastChecked():'',old=cut?all.filter(t=>t.date<=cut).length:0;
  if(cut)all=all.filter(t=>t.date>cut);
  const fresh=all.filter(t=>!isDup(t));
  for(const t of all){const k=t.date.slice(0,7);months[k]=months[k]||{n:0,dup:0,on:false};isDup(t)?months[k].dup++:months[k].n++}
  for(const k in months)months[k].on=months[k].n>0&&(!!S.docs[k]||k===tk);
  return{stage:'sum',source,all,fresh,months,from:all[0]?.date,to:all[all.length-1]?.date,dup:all.length-fresh.length,auto:0,done:0,skip:0,cut,old,raw:all0||orig,bal:orig.bal};
}
async function handleFile(file){
  const err=$('#ferr');
  let step='abrir o arquivo';
  try{const txt=await readText(file);step='entender as colunas';const all=parseCSV(txt);
    if(!all.length){err.textContent='Não reconheci esse arquivo: '+(all.why||'formato diferente do esperado')+'. Exporte o extrato do Inter em CSV.';return}
    if(Number.isFinite(all.bal)){CSVBAL={v:all.bal,at:Date.now()};try{localStorage.setItem('fin:csvBal',JSON.stringify(CSVBAL))}catch(e){}} // o saldo do extrato vale mesmo quando não há nada novo para importar
    step='ligar gastos anotados à mão';try{linkManual(all)}catch(e){} // gasto anotado à mão com o mesmo valor e data próxima passa a ter par no extrato
    step='montar a lista';IMP=buildImport(all,'csv');renderImport();
  }catch(e){IMP=null;const f2=$('#ferr');if(f2)f2.textContent='Não consegui ler esse arquivo (falhou ao '+step+'). Tente de novo; se repetir, me mande esta mensagem.'}
}
const hasBank=()=>!!(window.FIN_CONFIG&&window.FIN_CONFIG.worker&&S.user);
async function fetchBank(fromM){
  const cfg=window.FIN_CONFIG,tk=keyOf(new Date()),from=(fromM||addMonth(tk,-1))+'-01',tok=await S.user.getIdToken();
  const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),25000);
  try{const r=await fetch(cfg.worker.replace(/\/$/,'')+'/sync?from='+from,{headers:{Authorization:'Bearer '+tok},signal:ctl.signal});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));
    const all=(Array.isArray(j.transactions)?j.transactions:[]).filter(t=>t&&typeof t.h==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(t.date)&&Number.isFinite(+t.v)&&+t.v!==0)
      .map(t=>{const x={h:String(t.h),date:t.date,hist:String(t.hist||''),name:niceName(t.name),v:Math.round(+t.v*100)/100,...(/^\d{2}:\d{2}$/.test(t.time)?{time:t.time}:{})};x.fn=friendlyName({...x,name:String(t.name||''),raw:String(t.raw||''),doc:String(t.doc||''),merchant:String(t.merchant||'')}).slice(0,80);x.pay=payLabel({...x,raw:String(t.raw||'')});return x}).sort((a,b)=>a.date.localeCompare(b.date));
    try{localStorage.setItem('fin:lastSync',String(Date.now()))}catch(e){}
    const A=x=>Array.isArray(x)?x.filter(o=>o&&typeof o==='object'):[];
    BANK={at:Date.now(),item:j.item&&typeof j.item==='object'?j.item:null,accounts:A(j.accounts),cards:A(j.cards),investments:Array.isArray(j.investments)?A(j.investments):null,txs:all.filter((t,i)=>i>=all.length-160||t.date>=keyOf(new Date())+'-01')};
    try{localStorage.setItem('fin:bank',JSON.stringify(BANK))}catch(e){}
    return{all,item:j.item||null};
  }finally{clearTimeout(tm)}
}
async function importFromBank(){
  IMP={stage:'loading'};renderImport();
  try{const{all,item}=await fetchBank();IMP=buildImport(all,'bank');IMP.item=item;renderImport()}
  catch(e){IMP={stage:'bankerr',msg:e.name==='AbortError'?'o banco demorou demais para responder':String(e.message||e)};renderImport()}
}
function impGo(){
  const sel=IMP.fresh.filter(t=>IMP.months[t.date.slice(0,7)].on),touched=new Set();IMP.queue=[];
  for(const t of refundLast(sel)){const r=autoRule(t);if(r){touched.add(applyTx(t,r));IMP.auto++}else IMP.queue.push(t)}
  touched.forEach(k=>save(k));IMP.stage='q';IMP.i=0;IMP.sel=null;IMP.desc=null;IMP.rem=null;render();renderImport();
}
function qKeep(){const E=$('#sheet').elements;if(E.desc)IMP.desc=E.desc.value;if(E.remember)IMP.rem=E.remember.checked;const ty=E.qtype?.value;if(ty&&IMP.sel)IMP.sel.type=ty}
function qPick(kind,v){qKeep();const s={kind};if(kind==='expense')s.cat=v;if(kind==='bill')s.bill=v;if(kind==='link')s.link=v;if(kind==='refund')s.ref=v;if(kind==='share')s.share=v;if(kind==='income')s.income=v;if(kind==='newincome')s.type=IMP.sel?.type||'extra';IMP.sel=s;renderImport()}
function qNext(skipped){if(skipped)IMP.skip++;else IMP.done++;IMP.i++;IMP.sel=null;IMP.desc=null;IMP.rem=null;renderImport();$('#sheet').scrollTop=0}
function qSave(){
  qKeep();const t=IMP.queue[IMP.i],s=IMP.sel;if(!t)return;if(!s){$('#ferr').textContent='Escolha o que é esse lançamento.';return}
  const desc=(IMP.desc||'').trim()||t.fn||t.name;let a;
  if(s.kind==='expense')a={kind:'expense',cat:s.cat,desc};else if(s.kind==='bill')a={kind:'bill',bill:s.bill};else if(s.kind==='income')a={kind:'income',income:s.income};
  else if(s.kind==='newincome')a={kind:'income',income:desc,type:s.type||'extra'};else if(s.kind==='refund'){const[rk,...ri]=String(s.ref).split('|');const e0=S.docs[rk]?.expenses.find(x=>x.id===ri.join('|'));a={kind:'refund',k:rk,id:ri.join('|'),desc:e0?.desc}}else if(s.kind==='link'){const[lk,...li]=String(s.link).split('|');a={kind:'link',k:lk,id:li.join('|')}}else if(s.kind==='share'){const[sk,sg,ss]=String(s.share).split('|');a={kind:'share',k:sk,gid:sg,sid:ss}}else a={kind:'ignore'};
  save(applyTx(t,a));if(IMP.rem!==false&&a.kind!=='link'&&a.kind!=='refund'&&a.kind!=='share')learn(t,a);render();qNext(false);
}

let SH=null;
function field(id,lab,html,rid){return`<div class="fl"${rid?` id="${rid}"`:''}><label for="${id}">${lab}</label>${html}</div>`}
function swField(id,lab,hint,name,rid){return`<div class="fl"${rid?` id="${rid}"`:''}><span class="h"><label for="${id}">${lab}</label>${hint?`<small>${hint}</small>`:''}</span><input class="sw" type="checkbox" id="${id}" name="${name}"></div>`}
function openSheet(mode,id,kk){
  if(!S.loaded){toast('Carregando seus dados…');return}
  if(S.ro){toast('Somente leitura.');return}
  const k=kk&&S.docs[kk]?kk:S.month,doc=S.docs[k];let it=null;
  if(id){it=(doc?.[LIST[mode]]||[]).find(x=>x.id===id);if(!it)return}
  SH={mode,id:id||null,k};
  const title={expense:['Novo gasto','Editar gasto'],income:['Nova renda','Editar renda'],bill:['Nova conta fixa','Editar conta']}[mode][it?1:0];
  let h=`<div class="grab"></div><div class="sh-top"><button type="button" class="link" data-close>Cancelar</button><h3>${title}</h3><button class="link b" type="submit">Salvar</button></div><label class="amt"><span>R$</span><input name="amount" inputmode="decimal" placeholder="0,00" aria-label="Valor"></label>`;
  if(mode==='expense')h+=`<div class="fg">${field('f-desc','Descrição','<input id="f-desc" name="desc" type="text" maxlength="80" placeholder="Ex.: almoço">')}${field('f-date','Data','<input id="f-date" name="date" type="date">')}</div><div class="cats" role="radiogroup" aria-label="Categoria">${CATS.map(x=>`<label class="cat"><input type="radio" name="cat" value="${x.id}">${ico(x)}<span>${x.n}</span></label>`).join('')}</div><div class="fg">${swField('f-split','Dividir com outras pessoas','Só a sua parte conta como gasto','split')}</div><div id="splitBox" hidden><p class="ssum" id="sSum" aria-live="polite"></p><div class="fg">${field('f-gname','Nome da divisão','<input id="f-gname" name="gname" type="text" maxlength="60" placeholder="Ex.: Churrasco">')}</div><div id="gxWrap"><p class="qlab">Gastos desta divisão (toque para incluir ou tirar)</p><div class="qchips" id="gxList"></div></div><p class="qlab">Quem vai te pagar</p><div class="fg" id="sRows"></div><button type="button" class="addrow" id="sAdd">${PLUS}Adicionar pessoa</button></div>`;
  if(mode==='income')h+=`<div class="fg">${field('f-name','Nome','<input id="f-name" name="name" type="text" maxlength="60" placeholder="Ex.: Salário do estágio">')}${field('f-day','Dia previsto','<input id="f-day" name="day" type="number" inputmode="numeric" min="1" max="31" placeholder="opcional">')}${swField('f-bd','É dia útil','Ex.: 5 = 5º dia útil do mês','bd','r-bd')}</div><div class="seg" role="radiogroup" aria-label="Tipo">${Object.entries(TYPES).map(([v,n])=>`<label><input type="radio" name="type" value="${v}">${n}</label>`).join('')}</div><div class="fg">${swField('f-rec','Já caiu na conta','','received')}</div>`;
  if(mode==='bill')h+=`<p class="amth" id="amth">Valor total no mês</p><div class="fg">${field('f-name','Nome','<input id="f-name" name="name" type="text" maxlength="60" placeholder="Ex.: Internet">')}${field('f-day','Vence dia','<input id="f-day" name="day" type="number" inputmode="numeric" min="1" max="31" placeholder="opcional">')}${swField('f-bd','É dia útil','Ex.: 5 = 5º dia útil do mês','bd','r-bd')}${field('f-wk','Repete toda semana em',`<select id="f-wk" name="wk"><option value="">Não</option>${WKD3.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select>`)}${field('f-parts','Vezes no mês','<input id="f-parts" name="parts" type="number" inputmode="numeric" min="1" max="31">','r-parts')}</div><div class="fg">${swField('f-card','Fatura de cartão de crédito','Não é conta fixa: o valor muda todo mês','card')}${swField('f-out','Pago por fora','Fica anotado, mas não sai do seu salário','outside')}${swField('f-track','Eu faço o pagamento','Acompanhar se já paguei','track','r-track')}${swField('f-paid','Já paguei','','paid','r-paid')}${field('f-paidn','Pagos até agora','<input id="f-paidn" name="paidn" type="number" inputmode="numeric" min="0" max="31">','r-paidn')}</div>`;
  h+=`<p class="err" id="ferr" aria-live="polite"></p>`+(it?`<button type="button" class="btn del" data-del>Apagar</button>`:'');
  const f=$('#sheet');f.innerHTML=h;const E=f.elements;
  E.amount.value=it?String(it.amount.toFixed(2)).replace('.',','):'';
  if(mode==='expense'){E.desc.value=it?.desc||'';const[y,m]=ym(k),tk=keyOf(new Date());E.date.value=it?.date||(k===tk?todayStr():k<tk?`${k}-${pad(dimOf(k))}`:`${k}-01`);E.cat.value=it?.cat||'alim';if(it?.total)E.amount.value=String(it.total.toFixed(2)).replace('.',',');
    const g0=grpOf(doc,it),rowsEl=$('#sRows'),row=p=>`<div class="srow" data-sid="${esc(p?.id||'')}"><input name="sw" type="text" maxlength="40" placeholder="Quem" aria-label="Quem" value="${esc(p?.who||'')}"><label class="samt"><span>R$</span><input name="sv" inputmode="decimal" placeholder="0,00" aria-label="Valor da parte" value="${p?String(p.v.toFixed(2)).replace('.',','):''}"></label><label class="sgot"><input type="checkbox" name="sg"${p?.got?' checked':''}>Já recebi</label><button type="button" class="sdel" aria-label="Remover pessoa">×</button></div>`;
    const gx=new Set(g0?doc.expenses.filter(x=>x.grp===g0.id&&x.id!==it.id).map(x=>x.id):[]);
    const cands=()=>{const dt=E.date.value,dk=dt.slice(0,7),dd=S.docs[dk]||EMPTY;return dd.expenses.filter(x=>x.id!==it?.id&&((g0&&x.grp===g0.id)||(!x.grp&&dt&&Math.abs(dDiff(x.date,dt))<=1))).sort((p,q)=>(gx.has(q.id)?1:0)-(gx.has(p.id)?1:0)||p.date.localeCompare(q.date)||(p.time||'').localeCompare(q.time||''))};
    const drawGx=()=>{const L=cands();$('#gxWrap').hidden=false;$('#gxList').innerHTML=`<span class="chip me" aria-pressed="true">${E.desc.value.trim()?`<span data-ut>${esc(E.desc.value.trim())}</span>`:'Este gasto'} · ${money(num(E.amount.value)||0)} · este</span>`+L.map(x=>`<button type="button" class="chip" data-gx="${esc(x.id)}" aria-pressed="${gx.has(x.id)}"><span data-ut>${esc(x.desc||catOf(x.cat).n)}</span> · ${money(x.total||x.amount)}</button>`).join('')};
    const gTot=()=>(num(E.amount.value)||0)+cands().filter(x=>gx.has(x.id)).reduce((a2,x)=>a2+(x.total||x.amount),0);
    const sum=()=>{const tot=gTot(),R=[...rowsEl.querySelectorAll('.srow')],o=R.reduce((a2,r)=>a2+(num(r.querySelector('[name=sv]').value)||0),0),pend=R.reduce((a2,r)=>a2+(r.querySelector('[name=sg]').checked?0:(num(r.querySelector('[name=sv]').value)||0)),0);
      $('#sSum').innerHTML=o>tot+.004?'<span class="neg">As partes dos outros passam do total.</span>':(gx.size?`Total da divisão: <b>${money(tot)}</b> · `:'')+`Sua parte: <b>${money(Math.max(tot-o,0))}</b>${pend>0?` · falta receber ${money(pend)}`:''}`};
    const showS=()=>{$('#splitBox').hidden=!E.split.checked;if(E.split.checked){if(!rowsEl.children.length)rowsEl.insertAdjacentHTML('beforeend',row());drawGx()}sum()};
    (g0?.shares||[]).forEach(p=>rowsEl.insertAdjacentHTML('beforeend',row(p)));E.split.checked=!!g0;E.gname.value=g0?.name||'';
    E.split.addEventListener('change',showS);$('#sAdd').addEventListener('click',()=>{rowsEl.insertAdjacentHTML('beforeend',row());sum();rowsEl.lastElementChild.querySelector('input').focus()});
    $('#gxList').addEventListener('click',ev=>{const c=ev.target.closest('[data-gx]');if(!c)return;const id2=c.dataset.gx;gx.has(id2)?gx.delete(id2):gx.add(id2);c.setAttribute('aria-pressed',gx.has(id2));sum()});
    E.date.addEventListener('change',()=>{if(E.split.checked)drawGx();sum()});E.desc.addEventListener('change',()=>{if(E.split.checked)drawGx()});E.amount.addEventListener('change',()=>{if(E.split.checked)drawGx()});
    rowsEl.addEventListener('click',ev=>{const b2=ev.target.closest('.sdel');if(b2){b2.closest('.srow').remove();if(!rowsEl.children.length){E.split.checked=false}showS()}});
    rowsEl.addEventListener('input',sum);rowsEl.addEventListener('change',sum);E.amount.addEventListener('input',sum);SH.gx=gx;showS()}
  if(mode!=='expense'){E.bd.checked=!!it?.bd;const sd=()=>{$('#r-bd').hidden=!E.day.value};E.day.addEventListener('input',sd);sd()}
  if(mode==='income'){E.name.value=it?.name||'';E.day.value=it?.day||'';E.type.value=it?.type||'salario';E.received.checked=!!it?.received}
  if(mode==='bill'){E.name.value=it?.name||'';E.day.value=it?.day||'';E.parts.value=it?.parts||1;E.wk.value=it?.wk?String(it.wk.dow):'';if(it?.wk)E.amount.value=String(it.wk.price.toFixed(2)).replace('.',',');E.outside.checked=!!it?.outside;E.card.checked=it?!!it.card:!!SH.card;E.track.checked=it?it.track:true;E.paid.checked=!!it?.paid;E.paidn.value=it?.paidN||0;
    const sync=()=>{const w=E.wk.value!=='',p=w?wkCount(SH.k,+E.wk.value):Math.max(1,Math.round(+E.parts.value)||1),tr=!E.outside.checked||E.track.checked;$('#r-track').hidden=!E.outside.checked;$('#r-parts').hidden=w;$('#amth').textContent=w?`Valor de cada vez (${p} no mês)`:'Valor total no mês';$('#r-paid').hidden=!tr||p>1;$('#r-paidn').hidden=!tr||p<=1};
    E.parts.addEventListener('input',sync);E.wk.addEventListener('change',sync);E.outside.addEventListener('change',sync);E.track.addEventListener('change',sync);sync()}
  const fit=()=>{E.amount.style.width=Math.max(4,E.amount.value.length)+.6+'ch'};E.amount.addEventListener('input',fit);fit();
  $('#scrim').hidden=false;lockBody();fitScrim();
  if(!it)setTimeout(()=>E.amount.focus(),80);
}
function closeSheet(){const sc=$('#scrim');sc.hidden=true;sc.style.top=sc.style.height='';unlockBody();if(SH?.mode==='import'&&IMP&&IMP.stage==='q'&&IMP.i<IMP.queue.length)toast(`${IMP.queue.length-IMP.i} lançamentos ficaram para a próxima importação`);SH=null;IMP=null}
let lockY=0,locked=false;
function lockBody(){if(locked)return;locked=true;lockY=window.scrollY;Object.assign(document.body.style,{position:'fixed',top:-lockY+'px',left:'0',right:'0'})}
function unlockBody(){if(!locked)return;locked=false;Object.assign(document.body.style,{position:'',top:'',left:'',right:''});window.scrollTo(0,lockY)}
const VV=window.visualViewport;
// Só ajusta à área visível quando o teclado está aberto; sem teclado a folha ocupa a tela toda (evita folha cortada e toque errado no iPhone, ex.: durante uma ligação)
function fitScrim(){const sc=$('#scrim');if(!VV||sc.hidden)return;
  if(window.innerHeight-VV.height<120){sc.style.top=sc.style.height='';return}
  sc.style.top=VV.offsetTop+'px';sc.style.height=VV.height+'px'}
window.addEventListener('orientationchange',()=>setTimeout(fitScrim,300));window.addEventListener('pageshow',fitScrim);document.addEventListener('visibilitychange',fitScrim);document.addEventListener('focusout',()=>setTimeout(fitScrim,250));
if(VV){VV.addEventListener('resize',fitScrim);VV.addEventListener('scroll',fitScrim)}
function submitSheet(ev){
  ev.preventDefault();if(!SH||SH.mode==='bank')return;if(SH.mode==='wish'){saveWish();return}if(SH.mode==='res'){saveRes();return}if(SH.mode==='import'){if(IMP?.stage==='q')qSave();return}
  const E=ev.target.elements,err=$('#ferr'),amount=num(E.amount.value);
  if(!(amount>0)){err.textContent='Digite um valor maior que zero.';E.amount.focus();return}
  if(SH.mode==='expense'){
    const date=/^\d{4}-\d{2}-\d{2}$/.test(E.date.value)?E.date.value:todayStr(),tk=date.slice(0,7);
    const old=SH.id?S.docs[SH.k].expenses.find(x=>x.id===SH.id):null;
    const dOld=SH.id?S.docs[SH.k]:null,gOld=grpOf(dOld,old);let split=[],gx=[];
    if(E.split.checked){const prevS=gOld?.shares||[];
      for(const r of $('#sRows').querySelectorAll('.srow')){const v=r2(num(r.querySelector('[name=sv]').value)||0);if(!(v>0))continue;const who=r.querySelector('[name=sw]').value.trim().slice(0,40);
        if(!who){err.textContent='Escreva quem vai te pagar cada parte.';r.querySelector('[name=sw]').focus();return}
        const o=prevS.find(x=>x.id===r.dataset.sid),got=r.querySelector('[name=sg]').checked;split.push({id:o?.id||uid(),who,v,got,...(o?.bk&&got&&Math.abs(o.v-v)<.005?{bk:o.bk}:{})})}
      const dk=S.docs[tk]||EMPTY;gx=[...(SH.gx||[])].filter(id2=>dk.expenses.some(x=>x.id===id2));
      const tot=amount+dk.expenses.filter(x=>gx.includes(x.id)).reduce((a2,x)=>a2+(x.total||x.amount),0);
      if(split.reduce((a2,x)=>a2+x.v,0)>tot+.004){err.textContent='As partes dos outros passam do total.';return}}
    const item={id:SH.id||uid(),date,desc:E.desc.value.trim().slice(0,80),cat:CAT[E.cat.value]?E.cat.value:'outros',amount,t:old?.t||Date.now(),...(old?.fx?{fx:1}:{}),...(old?.bk?{bk:old.bk}:{}),...(old?.bn?{bn:old.bn}:{}),...(old?.xbk?{xbk:old.xbk}:{}),...(old?.time&&old.date===date?{time:old.time}:!old&&date===todayStr()?{time:new Date().toTimeString().slice(0,5)}:{})};
    if(old&&tk!==SH.k){const a2=dOld.expenses;a2.splice(a2.indexOf(old),1);regroup(dOld);save(SH.k)}
    const d=ensure(tk);
    if(split.length){let g=gOld&&tk===SH.k?gOld:null;if(!g){g={id:uid(),name:'',shares:[]};d.groups.push(g)}
      g.name=(E.gname.value.trim()||item.desc||'Gasto dividido').slice(0,60);g.shares=split;item.grp=g.id;item.total=amount;
      for(const e of d.expenses){if(e.id===item.id)continue;const want=gx.includes(e.id);if(want&&e.grp!==g.id){e.grp=g.id;if(!(e.total>0))e.total=e.amount}else if(!want&&e.grp===g.id)delete e.grp}}
    const i=d.expenses.findIndex(x=>x.id===item.id);if(i>=0)d.expenses[i]=item;else d.expenses.push(item);regroup(d);save(tk);
    let dupe=null;if(!old&&!item.grp){dupe=Object.values(S.docs).filter(x=>x&&x.expenses).flatMap(x=>x.expenses).find(x=>x.bk&&x.id!==item.id&&Math.abs(paidOf(x)-amount)<.004&&x.date&&Math.abs(dDiff(x.date,date))<=1&&descSim(item,{name:x.bn||x.desc,fn:x.desc})>0)||null;
      if(!dupe&&BANK?.txs)try{linkManual(BANK.txs)}catch(e){}} // o banco já mostrou este gasto: junta na hora e traz o horário
    if(dupe)toast(`Já existe um gasto igual do banco: ${dupe.desc}. Salvei mesmo assim.`,()=>{const dd=S.docs[tk];if(!dd)return;dd.expenses=dd.expenses.filter(x=>x.id!==item.id);regroup(dd);save(tk);render()},'Desfazer','warn');
    else if(tk!==S.month)toast(`Gasto salvo em ${label(tk)}`);
  }else{
    const name=E.name.value.trim().slice(0,60);if(!name){err.textContent='Dê um nome.';E.name.focus();return}
    const day=Math.round(+E.day.value);const dd=day>=1&&day<=31?day:null,bd=!!dd&&E.bd.checked;
    const d=ensure(SH.k),arr=d[LIST[SH.mode]],prev=SH.id?arr.find(x=>x.id===SH.id):null;
    let item;
    if(SH.mode==='income'){const received=E.received.checked;item={id:SH.id||uid(),name,type:TYPES[E.type.value]?E.type.value:'outro',amount,day:dd,bd,received,...(received&&prev?.bk?{bk:prev.bk}:{})}}
    else{const wk=E.wk.value!==''?normWk({dow:+E.wk.value,price:amount}):null,parts=wk?wkCount(SH.k,wk.dow):Math.max(1,Math.min(31,Math.round(+E.parts.value)||1)),outside=E.outside.checked,track=outside?E.track.checked:true;
      const paidN=parts>1?Math.max(0,Math.min(parts,Math.round(+E.paidn.value)||0)):(E.paid.checked?1:0),pp=prev?prev.paidN:0,pm=prev?.man||0;
      item={id:SH.id||uid(),name,amount:wk?r2(wk.price*parts):amount,...(wk?{wk}:{}),day:dd,bd,outside,track,parts,paidN,paid:paidN>=parts,card:E.card.checked,man:paidN>pp?Math.min(paidN,pm+paidN-pp):Math.min(pm,paidN)}}
    const i=arr.findIndex(x=>x.id===item.id);if(i>=0)arr[i]=item;else arr.push(item);save(SH.k);
  }
  closeSheet();render();
}
function delItem(){
  if(!SH)return;const d=S.docs[SH.k],ln=LIST[SH.mode],idx=d[ln].findIndex(x=>x.id===SH.id);if(idx<0)return;
  const[it]=d[ln].splice(idx,1),u={k:SH.k,ln,it,idx,g:it.grp?JSON.parse(JSON.stringify(grpOf(d,it)||null)):null},noun={expense:'Gasto apagado',income:'Renda apagada',bill:'Conta apagada'}[SH.mode];
  if(SH.mode==='expense')regroup(d);save(SH.k);closeSheet();render();
  toast(noun,()=>{const dd=ensure(u.k);dd[u.ln].splice(Math.min(u.idx,dd[u.ln].length),0,u.it);if(u.g&&!dd.groups.some(g=>g.id===u.g.id))dd.groups.push(u.g);regroup(dd);save(u.k);render()});
}
// Partes de gastos divididos: as deste mês e as que ainda faltam receber de meses anteriores
function renderShares(){
  // Divisões do mês aberto e, de meses anteriores, as que ainda têm alguém para pagar
  const G=[];for(const k of keys().filter(x=>x<=S.month)){const d=S.docs[k];for(const g of d.groups){const its=d.expenses.filter(x=>x.grp===g.id);if(!its.length)continue;if(k===S.month||owedG(g)>0)G.push({k,d,g,its})}}
  $('#arWrap').hidden=!S.loaded;if(!S.loaded)return;const pend=G.reduce((a,x)=>a+owedG(x.g),0);
  $('#arSum').textContent=G.length?(pend>0?`falta receber ${money(pend)}`:'tudo recebido'):'';
  if(!G.length){$('#arList').innerHTML='<p class="empty small" style="margin:0 4px">Para dividir uma conta com alguém, abra o gasto e ligue “Dividir com outras pessoas”. As divisões aparecem aqui.</p>';return}
  $('#arList').innerHTML=G.sort((a,b)=>(owedG(b.g)>0)-(owedG(a.g)>0)||grpDate(b.d,b.g).localeCompare(grpDate(a.d,a.g))).map(({k,d,g,its})=>{const big=its.slice().sort((x,y)=>y.total-x.total)[0],tot=its.reduce((a,e)=>a+e.total,0),mine=its.reduce((a,e)=>a+e.amount,0),ow=owedG(g);
    return`<div class="group dv"><button class="itm dvh" data-edit="expense" data-id="${esc(big.id)}" data-k="${esc(k)}" aria-label="Editar divisão ${esc(g.name||'')}"><span class="t"><b data-ut>${esc(g.name||big.desc||'Divisão')}</b><small>${esc(shortDate(grpDate(d,g)))} · ${its.length} ${its.length===1?'gasto':'gastos'} · total ${money(tot)} · sua parte ${money(mine)}</small></span><span class="a${ow>0?' mu':''}">${ow>0?'falta '+money(ow):'recebido'}</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>${g.shares.map(p=>`<div class="it"><button class="tg" data-tg="share" data-id="${esc(k+'|'+g.id+'|'+p.id)}" aria-pressed="${p.got}" aria-label="${p.got?'Marcar como não recebido':'Marcar como recebido'}: ${esc(p.who)}"><i></i></button><span class="itm"><span class="t"><b data-ut>${esc(p.who)}</b><small>${p.got?(p.bk?'já recebi · veio no banco':'já recebi'):'a receber'}</small></span><span class="a${p.got?'':' mu'}">${money(p.v)}</span></span></div>`).join('')}</div>`}).join('')}
function toggle(kind,id){
  if(kind==='share'){if(!S.loaded||S.ro)return;const[k,gid,sid]=String(id).split('|'),g=S.docs[k]?.groups.find(x=>x.id===gid),p=g&&g.shares.find(x=>x.id===sid);if(!p)return;p.got=!p.got;if(!p.got)delete p.bk;save(k);if(p.got)relinkShares();render();return}
  if(!S.loaded||S.ro)return;const d=S.docs[S.month];if(!d)return;
  const it=d[kind==='income'?'incomes':'bills'].find(x=>x.id===id);if(!it)return;
  if(kind==='income'){it.received=!it.received;save(S.month);render();return}
  if(!it.track)return;const before=it.paidN,manB=it.man||0;
  it.paidN=it.parts>1?(it.paidN<it.parts?it.paidN+1:0):(it.paid?0:1);it.paid=it.paidN>=it.parts;
  // marcado à mão: quando o pagamento aparecer no banco, ele confirma este em vez de contar de novo
  it.man=it.paidN>before?Math.max(0,Math.min(it.paidN,manB+1,it.paidN-bankPaidCount(S.month,it))):Math.min(manB,it.paidN);save(S.month);render();
  if(it.parts>1){const k=S.month;toast(`${it.name}: ${it.paidN} de ${it.parts} pagos`,()=>{const x=S.docs[k]?.bills.find(b=>b.id===id);if(x){x.paidN=before;x.paid=before>=x.parts;x.man=manB;save(k);render()}})}
}
function setInv(v){if(!S.loaded||S.ro)return;v=Math.max(0,Math.min(100,Math.round(+v||0)));const d=ensure(S.month);if(d.investPct===v){render();return}d.investPct=v;save(S.month);render()}
function loadScript(src,sri){return new Promise((res,rej)=>{const s=document.createElement('script');if(sri){s.integrity=sri;s.crossOrigin='anonymous'}s.src=src;s.onload=res;s.onerror=()=>rej(new Error('script'));document.head.appendChild(s)})}
let FB=null,UNSUB=null;
const PROVIDER=()=>new firebase.auth.GoogleAuthProvider();
async function startFirebase(){
  setSync('loading');const V='13.4.0',B=`https://www.gstatic.com/firebasejs/${V}/`;
  // Integridade (SRI): o navegador só roda o arquivo se ele for exatamente este. Ao trocar a versão, recalcule os três hashes.
  const SRI={app:'sha384-vUeQRrZnYEGSJG28QTRheyEPzsOvJZ7eZtcwAXRYwqdXxbds3zzelpA5IkfJst4T',auth:'sha384-8vGoPNF0eSBQDVwYPTtpMBKGLPlwt3i4Fcm0S2n/yBS9Hm/K73f8BEbq5QVm8LGu',firestore:'sha384-rX+cv4PoaSGY6KO8wZfVsz7XHAPPHA2DR1joMSeNnOyo+O9YN4Ed7x9W4A+9rZbM'};
  try{await loadScript(B+'firebase-app-compat.js',SRI.app);await Promise.all([loadScript(B+'firebase-auth-compat.js',SRI.auth),loadScript(B+'firebase-firestore-compat.js',SRI.firestore)])}
  catch(e){setSync('err','Sem internet para entrar');S.loaded=true;render();return}
  firebase.initializeApp(window.FIN_CONFIG.firebase);const auth=firebase.auth(),fs=firebase.firestore();FB={auth,fs};
  try{await fs.enablePersistence({synchronizeTabs:true})}catch(e){}
  try{await auth.getRedirectResult()}catch(e){$('#lerr').textContent=loginMsg(e)}
  auth.onAuthStateChanged(u=>{
    if(UNSUB){UNSUB();UNSUB=null}
    if(!u){S.user=null;$('#login').hidden=false;setSync('loading','Entre para continuar');return}
    const allow=window.FIN_CONFIG.allowedEmail;
    if(allow&&u.email!==allow){$('#lerr').textContent='Essa conta Google não tem acesso a este app.';auth.signOut();return}
    $('#login').hidden=true;S.user=u;const base='users/'+u.uid;
    DB={doc:p=>fs.doc(base+'/'+p),collection:p=>fs.collection(base+'/'+p)};S.store='db';S.loaded=false;S.docs={};setSync('loading');render();
    clearTimeout(loadT);loadT=setTimeout(()=>{if(!S.loaded)setSync('err','Não consegui carregar ainda')},10000);
    let first=true;
    // includeMetadataChanges: avisa também quando o servidor só confirma o que já estava no aparelho
    UNSUB=DB.collection('fin').onSnapshot({includeMetadataChanges:true},s=>{onSnap(s);if(first&&!s.metadata.fromCache){first=false;setTimeout(()=>{autoMonth();autoSync()},800)}},e=>{clearTimeout(loadT);S.loaded=true;if(e&&e.code==='permission-denied'){S.ro=true;setSync('ro','Sem permissão')}else setSync('err');render()});
  });
}
function loginMsg(e){const c=e&&e.code||'';return c==='auth/popup-closed-by-user'?'Login cancelado.':c==='auth/unauthorized-domain'?'Este endereço ainda não foi autorizado no Firebase.':c==='auth/network-request-failed'?'Sem conexão com a internet.':'Não consegui entrar ('+(c||'erro')+').'}
async function signIn(){if(!FB)return;$('#lerr').textContent='';
  try{await FB.auth.signInWithPopup(PROVIDER())}
  catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/cancelled-popup-request','auth/web-storage-unsupported'].includes(e.code)){try{await FB.auth.signInWithRedirect(PROVIDER())}catch(e2){$('#lerr').textContent=loginMsg(e2)}}else $('#lerr').textContent=loginMsg(e)}}
async function signOut(){if(!FB)return;try{for(const k of Object.keys(localStorage))if(/^fin:(lastSync|bank|docs|ut|times|wishPlan|csvBal)/.test(k))localStorage.removeItem(k)}catch(e){}BANK=null;PEND=[];
  try{await FB.auth.signOut()}catch(e){}S.docs={};S.loaded=false;
  try{if(FB.fs.terminate){await FB.fs.terminate();await FB.fs.clearPersistence()}}catch(e){} // a cópia offline dos dados sai do aparelho
  location.reload()}
function setTab(t){const sec=t==='renda'||t==='contas'?t:null;S.tab=sec?'mes':t;try{localStorage.setItem('fin:tab',S.tab)}catch(e){}render();
  if(sec)document.getElementById(sec).scrollIntoView({block:'start'});else window.scrollTo({top:0})}

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const ds=t.dataset;
  if(t.id==='prev'||t.id==='next'){S.month=addMonth(S.month,t.id==='prev'?-1:1);render();return}
  if(t.id==='fab'||t.id==='addTop'){openSheet('expense');return}
  if(t.id==='toastB'){const f=undoFn;hideToast();if(f)f();return}
  if(t.closest&&t.closest('#toast')){hideToast();return}
  if('import' in ds){openImport();return}
  if(ds.qk){qPick(ds.qk,ds.qv);return}
  if(ds.imp==='go'){impGo();return}
  if(ds.imp==='older'){if(IMP&&IMP.raw){IMP=buildImport(IMP.raw,'csv',IMP.raw);renderImport()}return}
  if(ds.imp==='bank'){importFromBank();return}
  if(ds.imp==='pending'){openPending();return}
  if('signin' in ds){signIn();return}
  if('signout' in ds){signOut();return}
  if(ds.imp==='skip'){qNext(true);return}
  if(ds.ro!==undefined||ds.ropick!==undefined||ds.romv!==undefined||'roedit' in ds){rotClick(ds);return}
  if(ds.tab){setTab(ds.tab);return}
  if(ds.add==='card'){openSheet('bill');if(SH){SH.card=true;const E=$('#sheet').elements;if(E.card)E.card.checked=true;if(E.name&&!E.name.value)E.name.placeholder='Ex.: Cartão XP'}return}
  if(ds.add==='wish'){openWish();return}
  if(ds.add==='res'){openRes();return}
  if(ds.add){openSheet(ds.add);return}
  if(ds.edit==='wish'){openWish(ds.id);return}
  if(ds.edit==='res'){openRes(ds.id);return}
  if('rrel' in ds){relRes();return}
  if(ds.edit){openSheet(ds.edit,ds.id,ds.k);return}
  if('wbought' in ds){boughtWish();return}
  if('wdel' in ds){delWish();return}
  if(ds.tg){toggle(ds.tg,ds.id);return}
  if(ds.act){if(!S.loaded||S.ro)return;ensure(S.month,ds.act);save(S.month);render();return}
  if(ds.chip!==undefined){S.cat=ds.chip;render();return}
  if(ds.catf){S.cat=ds.catf;S.q='';$('#q').value='';if(matchMedia('(max-width:999px)').matches)setTab('gastos');else render();return}
  if(ds.month){S.month=ds.month;render();window.scrollTo({top:0,behavior:'smooth'});return}
  if(ds.inv){setInv((CUR?.ip||0)+(+ds.inv));return}
  if('bank' in ds){openBank();return}
  if('bref' in ds){autoSync(true);return}
  if(ds.bnew){openBankNew(ds.bnew);return}
  if('close' in ds){closeSheet();return}
  if('del' in ds){delItem();return}
});
document.addEventListener('focusin',e=>{const t=e.target;if(t.id==='invIn'){if(+t.value===0)t.value='';setTimeout(()=>{try{t.select()}catch(_){}},0)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='invIn'){const v=t.value.replace(/\D/g,'').replace(/^0+(?=\d)/,'').slice(0,3);if(v!==t.value)t.value=v}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='langSel'){try{if(t.value==='auto')localStorage.removeItem('fin:lang');else localStorage.setItem('fin:lang',t.value)}catch(x){}location.reload();return}if(t.id==='invIn')setInv(t.value);
  if(t.id==='csvIn'&&t.files&&t.files[0])handleFile(t.files[0]);
  if(t.dataset&&t.dataset.mk&&IMP){IMP.months[t.dataset.mk].on=t.checked;renderImport()}});
$('#q').addEventListener('input',e=>{S.q=e.target.value;renderGastos(CUR)});
$('#sheet').addEventListener('submit',submitSheet);
// No app da tela inicial do iPhone, os links da lista abrem direto no Safari (x-safari-https://).
// Se o Safari não abrir, oferece abrir o link ali mesmo.
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.wn');if(!a||navigator.standalone!==true)return;
  const url=a.href;if(!/^https?:\/\//i.test(url))return;e.preventDefault();let gone=false;const mark=()=>{gone=true};
  document.addEventListener('visibilitychange',mark,{once:true});addEventListener('pagehide',mark,{once:true});addEventListener('blur',mark,{once:true});
  location.href='x-safari-'+url;setTimeout(()=>{if(!gone&&document.visibilityState==='visible')toast('Não consegui abrir no Safari',()=>window.open(url,'_blank','noopener'),'Abrir aqui')},1500)},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoMonth()});
// Tradução dos textos que você digita (Workers AI no servidor). Chamada pelo i18n.js quando o aparelho não está em português.
window.FIN_TRANSLATE=async(texts,target)=>{const cfg=window.FIN_CONFIG;if(!S.user||!cfg||!cfg.worker)return null;
  const tok=await S.user.getIdToken(),r=await fetch(cfg.worker.replace(/\/$/,'')+'/translate',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({texts,target})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||('HTTP '+r.status));return j.translations||{}};
// Segurar o dedo num valor: oferece copiar (para colar no Pix)
let lpT=0,lpFired=false,lpXY=null;
function moneyAt(t,x,y){const el=t&&t.closest&&t.closest('b,.a,.v,.cv,td,.qv,.wv,span');if(!el||el.closest('#toast'))return null;const tx=(el.textContent||'').trim();if(tx.length>28)return null;const m=tx.match(/R\$\s?−?-?[\d.]+,\d{2}/);if(!m)return null;const r=el.getBoundingClientRect();return x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6?m[0]:null}
async function copyTxt(t){try{await navigator.clipboard.writeText(t);toast('Copiado: '+t)}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch(e2){}ta.remove();toast(ok?'Copiado: '+t:'Não consegui copiar')}}
document.addEventListener('pointerdown',e=>{lpFired=false;clearTimeout(lpT);if(e.button>0||e.target.closest('input,textarea,select,#toast'))return;lpXY=[e.clientX,e.clientY];
  const tg=e.target,px=e.clientX,py=e.clientY;lpT=setTimeout(()=>{const v=moneyAt(tg,px,py);if(!v)return;lpFired=true;const num=v.replace(/R\$\s?/,'');try{navigator.vibrate&&navigator.vibrate(10)}catch(x){}toast(`Copiar ${num}?`,()=>copyTxt(num),'Copiar')},650)},{passive:true});
['pointerup','pointercancel','scroll'].forEach(n=>document.addEventListener(n,()=>clearTimeout(lpT),{passive:true,capture:true}));
document.addEventListener('pointermove',e=>{if(lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>10)clearTimeout(lpT)},{passive:true});
document.addEventListener('click',e=>{if(lpFired&&!e.target.closest('#toast')){lpFired=false;e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea'))e.preventDefault()});

$('#sync').addEventListener('click',()=>toast($('#sync').title||''));
$('#scrim').addEventListener('click',e=>{if(e.target.id==='scrim')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH)closeSheet()});

render();
(async()=>{
  let db=null;const cl=window.claude;
  if(cl&&typeof cl.use==='function'){try{db=await cl.use('db')}catch(e){db=null}}
  if(!db&&window.FIN_CONFIG&&window.FIN_CONFIG.firebase){startFirebase();return}
  if(!db){S.store='local';try{const raw=JSON.parse(localStorage.getItem('fin:docs')||'{}');for(const k in raw)if(isKey(k))S.docs[k]=norm(raw[k],k);if(raw.rules)S.docs.rules=normRules(raw.rules);if(raw.wish)S.docs.wish=normWish(raw.wish);if(raw.rotina)S.docs.rotina=normRot(raw.rotina)}catch(e){}S.loaded=true;setSync('local');render();return}
  DB=db;S.store='db';setSync('loading');
  loadT=setTimeout(()=>{if(!S.loaded)setSync('err','Não consegui carregar ainda')},10000);
  db.collection('fin').onSnapshot(onSnap,e=>{clearTimeout(loadT);S.loaded=true;if(e&&e.code==='revoked'){S.ro=true;setSync('ro')}else setSync('err','Sem conexão: recarregue a página');render()});
})();
if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.claude&&window.FIN_CONFIG){navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
