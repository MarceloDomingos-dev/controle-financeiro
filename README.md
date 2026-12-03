# Controle Financeiro

App pessoal de finanças (branco e verde, estilo Apple) para celular e computador.

- **Gastos do dia a dia**, renda, contas fixas (inclusive pagas em partes, como cortes de barbearia) e "pago por fora".
- **Sobra do mês**, quanto dá para gastar por semana e por dia, e alerta de ritmo (gastando pouco / no ritmo / gastando muito).
- **Gráficos**: para onde vai a renda, por categoria, acumulado × ritmo ideal, por dia, semanas, entradas × saídas por mês.
- **Extrato do banco**: busca automática pelo Open Finance (Meu Pluggy, só leitura) e, de plano B, importação do CSV do Inter. O app reconhece o que já conhece e pergunta o resto.
- Instalável no iPhone (Compartilhar → Adicionar à Tela de Início).

## Arquitetura

```
iPhone / PC ──► GitHub Pages (index.html, config.js, sw.js, ícones)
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
