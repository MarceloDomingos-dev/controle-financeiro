// Tradução da interface pelo idioma do aparelho (português, inglês, espanhol).
// O app gera os textos em português; aqui cada frase vira um modelo
// ("Faltam {0} dias") e é trocada pela versão do idioma, mantendo valores,
// números e datas no lugar. Nomes que você digitou ficam como estão.
(function () {
  const devLang = (navigator.languages && navigator.languages[0]) || navigator.language || 'pt-BR';
  // No iPhone, o app da tela inicial não recebe o idioma do Safari. Por isso o Safari deixa o idioma
  // no endereço (?lang=) e no manifest (start_url): o ícone abre sempre no idioma de quando foi adicionado.
  const qs = new URLSearchParams(location.search), qLang = (qs.get('lang') || '').toLowerCase();
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  let stored = null, pref = 'auto';
  try { stored = localStorage.getItem('fin:lang-app'); pref = localStorage.getItem('fin:lang') || 'auto'; } catch (e) {}
  if (!/^(auto|pt|en|es)$/.test(pref)) pref = 'auto';
  window.FIN_LANGPREF = pref;
  let src = devLang;
  if (pref !== 'auto') src = pref; // escolhido no seletor da aba Mês
  else if (standalone) {
    if (/^(pt|en|es)$/.test(qLang)) { src = qLang; try { localStorage.setItem('fin:lang-app', qLang); } catch (e) {} }
    else if (stored) src = stored;
  }
  window.FIN_DEVLANG = devLang + (src !== devLang ? ' · app: ' + src : '');
  const code = String(src).toLowerCase();
  const LANG = code.startsWith('pt') ? 'pt' : code.startsWith('es') ? 'es' : 'en';
  window.FIN_LANG = LANG;

  const PT_MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const PT_MS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const PT_WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const loc = { en: 'en-US', es: 'es-ES' }[LANG];
  const L = loc ? {
    months: PT_MONTHS.map((_, i) => new Date(2026, i, 1).toLocaleDateString(loc, { month: 'long' })),
    ms: PT_MS.map((_, i) => new Date(2026, i, 1).toLocaleDateString(loc, { month: 'short' }).replace('.', '')),
    wd: PT_WD.map((_, i) => new Date(2026, 0, 4 + i).toLocaleDateString(loc, { weekday: 'long' })),
  } : null;
  const cap = (src, out) => src && src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase() ? out.charAt(0).toUpperCase() + out.slice(1) : out;
  function mapWord(w) { // nome de mês/dia em português -> idioma do aparelho
    if (!L) return w;
    const od = w.match(/^(\d+)º$/);
    if (od) { const n = +od[1]; return LANG === 'en' ? n + ([, 'st', 'nd', 'rd'][(n % 100 >> 3 ^ 1) && n % 10] || 'th') : n + '.º'; }
    const lw = w.toLowerCase().replace(/\.$/, '');
    let i = PT_MONTHS.indexOf(lw); if (i >= 0) return cap(w, L.months[i]);
    i = PT_MS.indexOf(lw); if (i >= 0) return cap(w, L.ms[i]);
    i = PT_WD.indexOf(lw); if (i >= 0) return cap(w, L.wd[i]);
    return w;
  }
  const DATEW = new RegExp('(^|[^\\p{L}])(' + [...PT_WD, ...PT_MONTHS, ...PT_MS.map(m => m + '\\.?')].join('|') + ')(?![\\p{L}])', 'giu');
  const TOKEN = /R\$\s?[−-]?[\d.]+,\d{2}|[+−-]?[^\s()]*\d[^\s()]*/g;
  // Frase -> modelo com marcadores {0}, {1}…
  function tpl(s) {
    const toks = [];
    let out = s.replace(TOKEN, m => {
      if (/^R\$/.test(m)) { toks.push(m); return '{' + (toks.length - 1) + '}'; }
      const tail = (m.match(/[.,:;?!…]+$/) || [''])[0], core = tail ? m.slice(0, -tail.length) : m;
      toks.push(core); return '{' + (toks.length - 1) + '}' + tail;
    });
    out = out.replace(DATEW, (all, pre, w) => { toks.push(w); return pre + '{' + (toks.length - 1) + '}'; });
    return { out, toks };
  }
  window.__finTpl = tpl;
  if (!standalone) { // no navegador: guarda o idioma no endereço, para o ícone da tela inicial herdar
    try { if (qs.get('lang') !== LANG) { qs.set('lang', LANG); history.replaceState(history.state, '', location.pathname + '?' + qs.toString() + location.hash); } } catch (e) {}
  }
  if (LANG === 'pt') return;

  const D = (window.FIN_I18N && window.FIN_I18N[LANG]) || {};
  const RULES = (D.__rules || []).map(([p, r]) => [new RegExp(p), r]);
  // Textos que você digita (descrições, nomes de contas e rendas): traduzidos pelo servidor e guardados neste aparelho.
  const UTK = 'fin:ut3:' + LANG; try { localStorage.removeItem('fin:ut:' + LANG); localStorage.removeItem('fin:ut2:' + LANG); } catch (e) {} // ut3: nomes de lojas e pessoas não se traduzem let UT = {};
  try { UT = JSON.parse(localStorage.getItem(UTK) || '{}') || {}; } catch (e) { UT = {}; }
  const OUTV = new Set(Object.values(UT)), pend = new Set(), tried = new Set(), utNodes = new Set();
  let utT = 0, waits = 0;
  function utQueue(t) { if (UT[t] != null || tried.has(t) || OUTV.has(t)) return; pend.add(t); clearTimeout(utT); utT = setTimeout(utFlush, 700); }
  async function utFlush() {
    if (!pend.size) return;
    if (typeof window.FIN_TRANSLATE !== 'function') { if (waits++ < 40) utT = setTimeout(utFlush, 3000); return; }
    const batch = [...pend].slice(0, 40); batch.forEach(t => pend.delete(t));
    let res;
    try { res = await window.FIN_TRANSLATE(batch, LANG); } catch (e) { batch.forEach(t => tried.add(t)); return; }
    if (res == null) { batch.forEach(t => pend.add(t)); if (waits++ < 40) utT = setTimeout(utFlush, 3000); return; } // ainda sem login
    let got = 0;
    for (const t of batch) { if (res[t]) { UT[t] = res[t]; OUTV.add(res[t]); got++; } else tried.add(t); }
    if (got) {
      try { localStorage.setItem(UTK, JSON.stringify(UT)); } catch (e) {}
      for (const n of [...utNodes]) {
        if (!n.isConnected) { utNodes.delete(n); continue; }
        const core = n.nodeValue.trim();
        if (UT[core] != null) { n.nodeValue = n.nodeValue.replace(core, UT[core]); done.set(n, n.nodeValue); utNodes.delete(n); }
      }
    }
    if (pend.size) utT = setTimeout(utFlush, 200);
  }
  const mapTokens = s => { const { out, toks } = tpl(s); return out.replace(/\{(\d+)\}/g, (_, i) => mapWord(toks[+i] ?? '')); };
  function one(core) {
    if (D[core] != null) return D[core];
    if (UT[core] != null) return UT[core];
    for (const [re, r] of RULES) {
      const m = core.match(re);
      if (m) return r.replace(/\$(\d)/g, (_, i) => { const v = m[+i] ?? ''; const t = v ? one(v) : null; return t != null ? t : mapTokens(v); });
    }
    const { out, toks } = tpl(core), t = D[out];
    return t != null ? t.replace(/\{(\d+)\}/g, (_, i) => mapWord(toks[+i] ?? '')) : null;
  }
  function tr(s) {
    if (!s || !/\p{L}/u.test(s)) return null;
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], core = s.trim();
    let r = one(core);
    if (r == null && core.includes(' · ')) {
      const parts = core.split(' · '), ts = parts.map(one);
      if (ts.some(x => x != null)) r = parts.map((p, i) => ts[i] ?? mapTokens(p)).join(' · ');
    }
    if (r == null) { r = mapTokens(core); if (r === core) return null; }
    return lead + r + trail;
  }
  window.__finTr = tr;
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  const done = new WeakMap();
  function doText(n) {
    if (done.get(n) === n.nodeValue) return;
    const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return;
    if (p.closest && p.closest('[data-ut]')) { // texto digitado por você
      const core = n.nodeValue.trim();
      if (core && /\p{L}/u.test(core) && !OUTV.has(core)) {
        const t = D[core] ?? UT[core];
        if (t != null) n.nodeValue = n.nodeValue.replace(core, t); else { utQueue(core); utNodes.add(n); }
      }
      done.set(n, n.nodeValue); return;
    }
    const t = tr(n.nodeValue);
    if (t != null && t !== n.nodeValue) n.nodeValue = t;
    done.set(n, n.nodeValue);
  }
  function doEl(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && el['__i18n_' + a] !== v) { const t = tr(v); if (t != null) el.setAttribute(a, t); el['__i18n_' + a] = el.getAttribute(a); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
  }
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doEl(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  function start() {
    document.documentElement.lang = loc;
    const name = D.__appName || 'Finances';
    document.title = name;
    const meta = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (meta) meta.setAttribute('content', name);
    const man = document.querySelector('link[rel="manifest"]'); if (man) man.setAttribute('href', 'manifest.' + LANG + '.webmanifest');
    walk(document.body);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
