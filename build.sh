#!/bin/zsh
# 把 src/ 併成單一 index.html：內嵌 three.js（r128，取自 skb-rack-planner）與設計 tokens，雙擊即開、不連網路。
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import io
def r(p): return io.open(p, encoding='utf-8').read()
html = r('src/app.html')
html = html.replace('/*TOKENS*/', r('src/tokens.css').replace('Bernard Design System', 'Design System'))
html = html.replace('/*THREE*/', r('lib/three.min.js'))
js = '\n'.join(r('src/%s.js' % n) for n in ['core', 'parts', 'dev-wing', 'dev-1u', 'case', 'wiring', 'app'])
html = html.replace('/*APP*/', '"use strict";\n' + js)
io.open('index.html', 'w', encoding='utf-8').write(html)
print('已產生 index.html', len(html), '字元')
PY
