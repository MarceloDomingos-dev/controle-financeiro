// Gera i18n-dict.js a partir de tools/i18n-samples.js.
// Uso: node tools/build-i18n.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = {};
Object.defineProperty(globalThis, 'navigator', { value: { language: 'pt-BR' }, configurable: true });
global.location = { search: '', pathname: '/', hash: '' }; global.history = { state: null, replaceState() {} };
global.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
eval(fs.readFileSync(path.join(root, 'i18n.js'), 'utf8'));
const tpl = window.__finTpl;
const S = require('./i18n-samples.js');
const out = { en: { __appName: S.appName[1] }, es: { __appName: S.appName[2] } };
out.en.__rules = S.rules.map(r => [r[0], r[1]]);
out.es.__rules = S.rules.map(r => [r[0], r[2]]);
let problems = 0;
for (const [pt, en, es] of S.phrases) {
  const { out: key, toks } = tpl(pt);
  const order = toks.map((t, i) => [t, i]).sort((a, b) => b[0].length - a[0].length);
  for (const [lang, txt] of [['en', en], ['es', es]]) {
    let v = txt;
    for (const [t, i] of order) v = v.split(t).join('\u0001' + String.fromCharCode(0xE000 + i) + '\u0002');
    v = v.replace(/\u0001(.)\u0002/g, (_, c) => '{' + (c.charCodeAt(0) - 0xE000) + '}');
    const missing = toks.filter((_, i) => !v.includes('{' + i + '}'));
    if (missing.length) { problems++; console.warn(`[${lang}] faltou ${missing.join(', ')} em: ${pt}`); }
    if (out[lang][key] != null && out[lang][key] !== v) console.warn(`[${lang}] repetida com outra tradução: ${key}`);
    out[lang][key] = v;
  }
}
const js = '// Gerado por tools/build-i18n.js a partir de tools/i18n-samples.js. Não edite à mão.\nwindow.FIN_I18N=' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(root, 'i18n-dict.js'), js);
console.log(`ok: ${Object.keys(out.en).length - 2} frases${problems ? `, ${problems} avisos` : ''}`);
