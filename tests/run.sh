#!/usr/bin/env bash
# Prepara e roda os testes do app num navegador sem tela (Playwright + Chromium).
# Uso: tests/run.sh sec/relink.py      (qualquer script desta pasta)
#      tests/run.sh todos              (roda a bateria principal)
set -e
T="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$T")"
# Os scripts usam caminhos fixos da primeira sessão: /home/claude/controle-financeiro (o app) e /home/claude/test2 (os testes).
mkdir -p /home/claude
[ -e /home/claude/controle-financeiro ] || ln -s "$R" /home/claude/controle-financeiro
[ -e /home/claude/test2 ] || ln -s "$T" /home/claude/test2
python3 -c "import playwright" 2>/dev/null || pip install --break-system-packages -q playwright
python3 -m playwright install chromium >/dev/null 2>&1 || true
cd "$T"
if [ "$1" = todos ]; then
  for f in sec/xss.py sec/sri.py sec/eff.py sec/relink.py; do echo "== $f"; python3 "$f"; done
  for f in split2.py toast.py fixa.py rotina.py semanal.py csv.py csv_corte.py csv_saldo.py semanas_ajuste.py reserva.py duplicados.py duplicados2.py orfao.py salario_util.py; do echo "== $f"; python3 sec/run.py "$f"; done
else
  case "$1" in sec/*) python3 "$@";; *) python3 sec/run.py "$@";; esac
fi
