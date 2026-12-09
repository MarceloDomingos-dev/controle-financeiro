# Controle Financeiro

App pessoal de finanças (branco e verde, estilo Apple) para celular e computador.

- **Gastos do dia a dia**, renda, contas fixas (inclusive pagas em partes, como cortes de barbearia) e "pago por fora".
- **Sobra do mês**, quanto dá para gastar por semana e por dia, e alerta de ritmo (gastando pouco / no ritmo / gastando muito).
- **Gráficos**: para onde vai a renda, por categoria, acumulado × ritmo ideal, por dia, semanas, entradas × saídas por mês.
- **Extrato do banco**: busca automática pelo Open Finance (Meu Pluggy, só leitura) e, de plano B, importação do CSV do Inter. O app reconhece o que já conhece e pergunta o resto.
- Instalável no iPhone (Compartilhar → Adicionar à Tela de Início).

## Arquitetura

```
iPhone / PC ──► GitHub Pages (index.html, app.js, boot.js, config.js, sw.js, fonte, ícones)
                  │ login Google + dados
                  ├──► Firebase (Auth + Firestore em São Paulo; regras: só o dono)
                  │ "Atualizar pelo banco"
                  └──► Cloudflare Worker (worker/) ──► Pluggy API (Meu Pluggy → Inter, Open Finance)
```

- `config.js` só tem configuração pública. O acesso aos dados é protegido pelo login e por `firestore.rules`.
- O `PLUGGY_CLIENT_SECRET` fica **apenas** como secret no Cloudflare Worker. Nunca no repositório.

## Worker (Cloudflare)

Variáveis: `FIREBASE_PROJECT_ID`, `ALLOWED_EMAIL`, `ALLOWED_ORIGIN`, `PLUGGY_CLIENT_ID`, `PLUGGY_ITEM_ID`.
Secret: `PLUGGY_CLIENT_SECRET`.

Endpoint: `GET /sync?from=AAAA-MM-DD` com `Authorization: Bearer <token do Firebase>`.

## Open Finance (Meu Pluggy)

- O Meu Pluggy busca no banco **uma vez a cada 24 horas** e não aceita atualização manual. Um Pix aparece no app no dia seguinte.
- O cartão **Open Finance** no início mostra o saldo da conta, as caixinhas e se o saldo do banco bate com o "disponível" do app. Tocando nele, abre o extrato do banco com cada lançamento marcado como *No app*, *Novo*, *Caixinha* ou *Fora do app*.
- Gasto, conta ou renda anotados à mão antes de o banco trazer não contam em dobro: quando o lançamento chega, o app liga os dois (mesmo valor e data próxima).
- A autorização do Meu Pluggy vale **1 ano**. Para renovar: painel da Pluggy → Aplicações → Demo → Conectar conta → MeuPluggy. Se o item ID mudar, troque `PLUGGY_ITEM_ID` no `wrangler.toml`.

## Idiomas

- O app segue o idioma do aparelho: **português**, **inglês** ou **espanhol** (qualquer outro idioma usa inglês). O nome também muda: Finanças / Finances / Finanzas.
- O código gera os textos em português e o `i18n.js` troca cada frase pela tradução, mantendo valores, números e datas no lugar. Dados que você digitou (nomes de gastos e contas) não são traduzidos.
- Para mudar ou acrescentar uma tradução, edite `tools/i18n-samples.js` e rode `node tools/build-i18n.js`, que gera o `i18n-dict.js`.
- Com o aparelho em inglês ou espanhol, as descrições e nomes que você digita em português também aparecem traduzidos. A tradução é feita pelo Workers AI no Worker (`POST /translate`, só com login) e fica guardada no aparelho. O texto salvo continua sendo o original em português.

## Virada do mês

- No primeiro acesso do mês novo, o app cria o mês sozinho com as rendas e contas fixas do mês anterior (tudo como não recebido e não pago; fatura de cartão e extras não são copiados).
- O saldo que sobrou entra como "Saldo que veio de …", calculado pelo Open Finance (saldo atual − movimentações do mês), e se corrige sozinho a cada busca no banco. Se você editar esse valor à mão, ele para de se atualizar.

## Testes e contexto

- `tests/`: testes automáticos (Playwright, Firebase e Worker falsos). Rode `tests/run.sh todos`. Detalhes em `tests/README.md`.
- `docs/CONTEXTO.md`: resumo de arquitetura, decisões, segurança e histórico de versões.
- `CLAUDE.md`: instruções para o Claude trabalhar neste repositório.
