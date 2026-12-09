// Servidorzinho do Controle Financeiro (Cloudflare Worker).
// 1) Confere se quem chama é você: verifica o token de login do Firebase (assinatura do Google).
// 2) Pede à Pluggy as transações da sua conta do Inter (conexão Meu Pluggy, só leitura).
// O client_secret da Pluggy fica só aqui, como "secret" nas configurações do Worker.
//
// Variáveis (wrangler.toml na raiz): FIREBASE_PROJECT_ID, ALLOWED_EMAIL, ALLOWED_ORIGIN,
//   PLUGGY_CLIENT_ID, PLUGGY_ITEM_ID. Secret: PLUGGY_CLIENT_SECRET.

const PLUGGY = 'https://api.pluggy.ai';
const GOOGLE_KEYS = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let keyCache = { keys: null, exp: 0 };
let apiKeyCache = { key: null, exp: 0 };
// Erro com mensagem pensada para aparecer no app. Qualquer outro erro vira uma mensagem genérica
// (o detalhe técnico fica só no log da Cloudflare, nunca na resposta).
class AppError extends Error {}
function safeMsg(e) {
  if (e instanceof AppError) return e.message;
  console.error('erro interno:', e && e.stack || e);
  return 'erro no servidor, tente de novo em instantes';
}

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
// Cabeçalhos de segurança em toda resposta: só JSON, nada de cache, nada de virar página ou ser embutido.
const SEC = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'cross-origin',
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
};
function json(body, status, env, extra) {
  return new Response(JSON.stringify(body), { status, headers: { ...SEC, ...cors(env), ...(extra || {}) } });
}
// Limite de pedidos (contra força bruta e abuso): usa o limitador da Cloudflare se estiver configurado.
async function limited(env, binding, key) {
  try { const r = env[binding] && await env[binding].limit({ key }); return !!(r && r.success === false); } catch (e) { return false; }
}
// Lê o corpo com teto de tamanho (o app manda no máximo ~40 textos curtos).
async function readJson(req, max) {
  const len = +req.headers.get('content-length') || 0;
  if (len > max) throw new Error('too-big');
  const txt = await req.text();
  if (txt.length > max) throw new Error('too-big');
  return JSON.parse(txt || '{}');
}
function b64u(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
async function googleKeys() {
  if (keyCache.keys && Date.now() < keyCache.exp) return keyCache.keys;
  const r = await fetch(GOOGLE_KEYS);
  if (!r.ok) throw new Error('keys');
  const m = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
  keyCache = { keys: (await r.json()).keys, exp: Date.now() + (m ? +m[1] : 3600) * 1000 };
  return keyCache.keys;
}
async function verifyFirebaseToken(token, env) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('token');
  const dec = s => JSON.parse(new TextDecoder().decode(b64u(s)));
  const header = dec(parts[0]), p = dec(parts[1]);
  if (header.alg !== 'RS256') throw new Error('alg');
  const jwk = (await googleKeys()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!ok) throw new Error('signature');
  const now = Math.floor(Date.now() / 1000), proj = env.FIREBASE_PROJECT_ID;
  if (p.aud !== proj || p.iss !== 'https://securetoken.google.com/' + proj) throw new Error('project');
  if (!(p.exp > now) || p.iat > now + 300 || !p.sub) throw new Error('expired');
  if (env.ALLOWED_EMAIL && (p.email !== env.ALLOWED_EMAIL || p.email_verified !== true)) throw new Error('email');
  if (!p.firebase || p.firebase.sign_in_provider !== 'google.com') throw new Error('provider'); // só login Google
  return p;
}
async function pluggyApiKey(env) {
  if (apiKeyCache.key && Date.now() < apiKeyCache.exp) return apiKeyCache.key;
  const r = await fetch(PLUGGY + '/auth', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ clientId: env.PLUGGY_CLIENT_ID, clientSecret: env.PLUGGY_CLIENT_SECRET }),
  });
  if (!r.ok) throw new AppError('Pluggy recusou as credenciais (' + r.status + ')');
  apiKeyCache = { key: (await r.json()).apiKey, exp: Date.now() + 90 * 60 * 1000 };
  return apiKeyCache.key;
}
async function pj(path, key) {
  const r = await fetch(PLUGGY + path, { headers: { 'X-API-KEY': key, 'content-type': 'application/json' } });
  if (!r.ok) throw new AppError('Pluggy respondeu ' + r.status);
  return r.json();
}
function localDate(iso) {
  const s = String(iso || '');
  if (/T00:00:00(\.000)?Z$/.test(s) || /^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return isNaN(d) ? s.slice(0, 10) : d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}
function localTime(iso) {
  const s = String(iso || '');
  if (!/T\d{2}:\d{2}/.test(s) || /T00:00:00(\.000)?Z$/.test(s)) return '';
  const d = new Date(s);
  if (isNaN(d)) return '';
  const hm = d.toLocaleTimeString('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
  return hm === '00:00' ? '' : hm; // meia-noite = banco mandou só a data
}
function normalize(t) {
  const out = t.type ? t.type === 'DEBIT' : +t.amount < 0;
  const amt = Math.abs(+t.amount || 0);
  const pd = t.paymentData || {};
  const who = (out ? pd.receiver : pd.payer) || {};
  const party = who.name;
  const dn = who.documentNumber || {};
  const digits = String(dn.value || '').replace(/\D/g, '');
  const doc = dn.type === 'CPF' || dn.type === 'CNPJ' ? dn.type : digits.length === 11 ? 'CPF' : digits.length === 14 ? 'CNPJ' : '';
  const m = t.merchant || {};
  const merchant = String(m.name || m.businessName || '').trim();
  const raw = String(t.descriptionRaw || t.description || '').trim();
  let hist = /aplica/i.test(raw) ? 'Aplicação' : /resgate/i.test(raw) ? 'Resgate' : /pix/i.test(raw) ? (out ? 'Pix enviado' : 'Pix recebido') : (out ? 'Saída' : 'Entrada');
  let name = party || raw.replace(/^(pix\s+(enviado|recebido|transf\w*)|transfer[eê]ncia\s+(enviada|recebida)|pagamento\s+(de|efetuado))\s*[-:–]?\s*/i, '').trim() || raw;
  return { h: 'p' + t.id, date: localDate(t.date), time: localTime(t.date), hist, name, v: out ? -amt : amt, raw, doc, merchant, pcat: String(t.category || '') };
}
const numOrNull = x => (x === null || x === undefined || x === '' || !Number.isFinite(+x)) ? null : +x;
async function sync(url, env) {
  const from = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('from') || '') ? url.searchParams.get('from') : null;
  const key = await pluggyApiKey(env);
  const item = await pj('/items/' + env.PLUGGY_ITEM_ID, key);
  const accs = (await pj('/accounts?itemId=' + env.PLUGGY_ITEM_ID, key)).results || [];
  let bank = accs.filter(a => a.type === 'BANK' && a.subtype === 'CHECKING_ACCOUNT');
  if (!bank.length) bank = accs.filter(a => a.type === 'BANK');
  const credit = accs.filter(a => a.type === 'CREDIT');
  // Caixinhas e outros investimentos: se a autorização não incluir investimentos, segue sem eles.
  let investments = null;
  try {
    const inv = await pj('/investments?itemId=' + env.PLUGGY_ITEM_ID, key);
    investments = (inv.results || []).filter(i => i.status !== 'TOTAL_WITHDRAWAL' && +i.balance > 0)
      .map(i => ({ name: String(i.name || 'Investimento'), type: i.type || null, subtype: i.subtype || null, balance: +i.balance }));
  } catch (e) { investments = null; }
  const txs = [];
  for (const a of bank) {
    let next = '?accountId=' + a.id + (from ? '&dateFrom=' + from : ''), pages = 0;
    while (next && pages++ < 20) {
      const page = await pj('/v2/transactions' + next, key);
      for (const t of page.results || []) if (t.status !== 'PENDING') txs.push(normalize(t));
      next = page.next || null;
    }
  }
  const c = item.connector || null;
  return {
    item: {
      status: item.status || null,
      executionStatus: item.executionStatus || null,
      lastUpdatedAt: item.lastUpdatedAt || item.updatedAt || null,
      nextAutoSyncAt: item.nextAutoSyncAt || null,
      consentExpiresAt: item.consentExpiresAt || null,
      error: item.error ? String(item.error.message || item.error.code || 'erro') : null,
      connector: c ? { name: c.name || null, imageUrl: c.imageUrl || null, primaryColor: c.primaryColor || null } : null,
    },
    accounts: bank.map(a => ({ name: a.name, subtype: a.subtype, balance: numOrNull(a.balance) })),
    cards: credit.map(a => {
      const cd = a.creditData || {};
      return { name: a.name, balance: numOrNull(a.balance), limit: numOrNull(cd.creditLimit), available: numOrNull(cd.availableCreditLimit), due: cd.balanceDueDate || null };
    }),
    investments,
    transactions: txs,
  };
}
// Tradução das descrições que o usuário digita (português -> idioma do aparelho), com o Workers AI.
// Primeiro um modelo de linguagem com contexto de app de finanças (mantém marcas e nomes);
// se a resposta não vier num formato válido, cai para o modelo de tradução direta.
const LLM = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const MT = '@cf/meta/m2m100-1.2b';
const LANG_NAME = { pt: 'portuguese', en: 'english', es: 'spanish' };
const TARGET_LABEL = { en: 'English', es: 'Spanish (Spain/Latin America neutral)' };
function promptFor(target) {
  return `You translate short labels typed by a Brazilian user in a personal budgeting app from Brazilian Portuguese to ${TARGET_LABEL[target]}.
The labels are expense descriptions, fixed bill names and income names.
Rules:
- Translate naturally and concisely, as a label (no articles at the start unless natural, no extra words, no explanations).
- Keep brand, company, product and people names unchanged (Spotify, Claude, Uber, Inter, XP, Sofia, Pix, 5G, Wifi...).
- Keep numbers, money values, dashes and punctuation.
- If a label is only a proper name, return it unchanged.
- A type of shop followed by its name is a business name, not a description: return it exactly as written. Examples that must stay unchanged: "Sorveteria Adriana", "Supermercados BH", "Rango do Rei", "Padaria Real", "Lifebox Burger", "Verdemar", "Mercado Pago", "Patinete Jet", "Drogaria Araujo".
- Only translate the descriptive words around names: "Pix para João Silva" -> "Pix to João Silva"; "Uber ida churrasco" -> "Uber to the barbecue"; "Compra online (Pagar.me)" -> "Online purchase (Pagar.me)".
Examples to English: "Ingresso da formatura" -> "Graduation ticket"; "Salário do estágio" -> "Internship salary"; "Academia" -> "Gym"; "Barbearia" -> "Barbershop"; "Cartão XP" -> "XP card"; "Mesada" -> "Allowance"; "Uber – culto ecumênico" -> "Uber – interfaith service"; "Taxa de entrega – celular da Sofia" -> "Delivery fee – Sofia's phone"; "Saldo que veio de novembro" -> "Balance carried from November"; "Presente pro irmão da Sofia" -> "Gift for Sofia's brother".
Answer ONLY with a JSON array of strings: the translations in the same order and the same length as the input array.`;
}
function parseArray(r, n) {
  let txt = r && (typeof r.response === 'string' ? r.response : r.response != null ? JSON.stringify(r.response) : '');
  if (Array.isArray(r && r.response)) return r.response.length === n ? r.response.map(String) : null;
  const m = String(txt || '').match(/\[[\s\S]*\]/);
  if (!m) return null;
  try { const a = JSON.parse(m[0]); return Array.isArray(a) && a.length === n && a.every(x => typeof x === 'string') ? a : null; } catch (e) { return null; }
}
async function translate(req, env) {
  if (!env.AI) throw new AppError('tradução não configurada no servidor');
  const body = await readJson(req, 16384).catch(e => { if (e.message === 'too-big') throw e; return {}; });
  const target = ['en', 'es'].includes(body.target) ? body.target : null;
  if (!target) return { error: 'idioma inválido' };
  const texts = [...new Set((Array.isArray(body.texts) ? body.texts : []).filter(t => typeof t === 'string' && t.trim()))].slice(0, 40).map(t => t.slice(0, 200));
  const out = {};
  if (!texts.length) return { translations: out };
  try {
    const r = await env.AI.run(LLM, { messages: [{ role: 'system', content: promptFor(target) }, { role: 'user', content: JSON.stringify(texts) }], max_tokens: 1500, temperature: 0.1 });
    const arr = parseArray(r, texts.length);
    if (arr) texts.forEach((t, i) => { const v = String(arr[i] || '').trim(); if (v) out[t] = v; });
  } catch (e) { /* cai para o tradutor direto */ }
  const left = texts.filter(t => out[t] == null);
  await Promise.all(left.map(async t => {
    try {
      let r = await env.AI.run(MT, { text: t, source_lang: 'pt', target_lang: target });
      let v = r && r.translated_text;
      if (!v) { r = await env.AI.run(MT, { text: t, source_lang: LANG_NAME.pt, target_lang: LANG_NAME[target] }); v = r && r.translated_text; }
      if (v && String(v).trim()) out[t] = String(v).trim();
    } catch (e) { /* segue sem essa */ }
  }));
  return { translations: out };
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
    if (url.pathname === '/' ) return json({ ok: true, service: 'financas-pluggy' }, 200, env);
    const route = url.pathname === '/sync' && req.method === 'GET' ? 'sync' : url.pathname === '/translate' && req.method === 'POST' ? 'translate' : null;
    if (!route) return json({ error: 'não encontrado' }, 404, env);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    if (await limited(env, 'IP_LIMIT', ip)) return json({ error: 'muitas tentativas, espere um minuto' }, 429, env, { 'retry-after': '60' });
    const auth = req.headers.get('Authorization') || '';
    if (!auth.startsWith('Bearer ') || auth.length > 4096) return json({ error: 'faça login no app' }, 401, env);
    try { await verifyFirebaseToken(auth.slice(7), env); }
    catch (e) { return json({ error: 'login inválido' }, 401, env); }
    if (await limited(env, 'USER_LIMIT', route)) return json({ error: 'muitos pedidos seguidos, espere um minuto' }, 429, env, { 'retry-after': '60' });
    if (route === 'translate') {
      try { return json(await translate(req, env), 200, env); }
      catch (e) { return e.message === 'too-big' ? json({ error: 'pedido grande demais' }, 413, env) : json({ error: safeMsg(e) }, 502, env); }
    }
    if (!env.PLUGGY_CLIENT_SECRET) return json({ error: 'o client_secret ainda não foi configurado no servidor' }, 500, env);
    try { return json(await sync(url, env), 200, env); }
    catch (e) { return json({ error: safeMsg(e) }, 502, env); }
  },
};
