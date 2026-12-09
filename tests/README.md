# Testes do app

Testes automáticos feitos durante o desenvolvimento. Cada um abre o app num Chromium sem tela (Playwright), com um **Firebase falso** (`fake-real.js`) e um **Worker falso** (Open Finance com lançamentos inventados), e com o relógio fixo em dezembro de 2026. Nenhum teste toca nos dados reais.

Os nomes de pessoas nos dados de teste são fictícios.

## Como rodar

```bash
tests/run.sh todos            # bateria principal (segurança, divisões, avisos)
tests/run.sh sec/relink.py    # um teste só
tests/run.sh charts.py        # qualquer script desta pasta
```

O `run.sh` instala o Playwright e o Chromium se faltarem. Os scripts usam os caminhos fixos da primeira sessão (`/home/claude/controle-financeiro` para o app e `/home/claude/test2` para esta pasta), e o `run.sh` cria esses atalhos sozinho. Os prints que os testes tiram ficam nesta pasta e não vão para o Git.

## O que cada um testa

| Arquivo | O que confere |
|---|---|
| `sec/xss.py` | Textos com HTML ou script digitados em todos os campos não executam nada em nenhuma aba |
| `sec/sri.py` | O Firebase original carrega; um arquivo adulterado é bloqueado pelo SRI |
| `sec/eff.py` | A CSP bloqueia script inline, script externo, fetch externo e frame |
| `sec/relink.py` | Parte de divisão recebida sem Pix ligado volta a se ligar sozinha (o caso dos R$ 250) |
| `sec/prep.py` / `sec/run.py` | Ajuda: aplica a CSP com o Worker falso nos testes mais antigos |
| `of2.py` | Base dos testes: Firebase e Worker falsos, mês de dezembro, regras e lançamentos |
| `split.py`, `split2.py` | Divisões de gasto: partes, minha parte proporcional, tirar um gasto da divisão |
| `toast.py` | Avisos embaixo, perto do dedo, e o botão Desfazer |
| `charts.py` | Gráficos interativos em português, inglês e no computador |
| `audit.py`, `audit_es.py` | Auditoria de responsividade em vários aparelhos (SE, 15 Pro, Pro Max, iPad, computador) |
| `dz.py`, `deskov.py` | Auditoria de design e telas no computador |
| `lang.py`, `lang2.py`, `loc.py`, `extract.js`, `check.js`, `templates*.json`, `all.json`, `extra.json` | Tradução: extrai as frases e confere que nada ficou sem traduzir |
| `lg.py`, `ring.py`, `roll.py`, `today*.py` | Anel do disponível, etiqueta do ritmo ideal, virada do mês, "esta semana" |
| `lp.py` | Segurar o dedo num valor para copiar |
| `wish.py` | Lista Quero comprar |
| `bar.py`, `tabs.py`, `sa.py`, `saf.py`, `ut.py` | Barra de abas, links no Safari, utilidades |
| `of.py`, `of2c.py` | Versões antigas (o `of2c.py` não acompanha mais a tela atual) |
