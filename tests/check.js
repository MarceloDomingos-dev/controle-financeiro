const fs=require('fs');
for(const lang of ['en-US','es-ES']){
  global.window={};Object.defineProperty(globalThis,'navigator',{value:{language:lang},configurable:true});global.location={search:'',pathname:'/',hash:''};global.history={replaceState(){}};global.localStorage={getItem(){return null},setItem(){},removeItem(){}};
  global.document={body:null,addEventListener(){}};global.MutationObserver=class{observe(){}};global.NodeFilter={};
  eval(fs.readFileSync('/home/claude/controle-financeiro/i18n-dict.js','utf8'));
  eval(fs.readFileSync('/home/claude/controle-financeiro/i18n.js','utf8'));
  const raw=JSON.parse(fs.readFileSync('raw_pt-BR.json','utf8'));
  const miss=raw.filter(s=>window.__finTr(s)==null);
  console.log('==',lang,'untranslated',miss.length);console.log(miss.join('\n'));
  if(lang==='en-US'){const sample=['Esta semana · 1–6 dez','Terça-feira, 1 de dezembro','Dezembro 2026','Mesada · já caiu · dia 1','Salário · a receber · dia 5 (5º dia útil)','R$ 471,25 acima do ritmo até hoje · 23% da sua renda. Segure os gastos nos próximos dias.','Marcar como paga: Cartão XP','1 nov a 3 dez · 41 lançamentos no banco · o Pluggy buscou no banco hoje, 19:37','Versão do app: 12 · status: Sincronizado'];for(const s of sample)console.log('  >',window.__finTr(s))}
}
