#!/bin/zsh
# 建立獨立公開 repo bbshen1995-hash/rack-v2-3d，推上目前版本並開 GitHub Pages。只需跑一次。
set -e
cd "$(dirname "$0")"

printf '.DS_Store\n' > .gitignore
cat > README.md <<'EOF'
# Rack V2 3D

SKB 3i-2424M146U 機架箱的寫實 3D 模型：Behringer WING Rack、Midas DN4816-I／DN4816-O、MIPRO MI-909T ×2、Furman PL-PLUS C，含內部走線與供電。

- 線上版：https://bbshen1995-hash.github.io/rack-v2-3d/
- `index.html` 為單檔成品（內嵌 three.js r128），雙擊即開、不連網路。
- 原始碼在 `src/`，改完跑 `./build.sh` 重新併檔，再跑 `發佈.command`。
- 外觀依據在 `research/`，每條標來源層級（①原廠 ②經銷商與媒體 ③社群 ④推論）。
EOF

[ -d .git ] || git init -q -b main
git add -A
git commit -q -m "Rack V2 3D 模型初版

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || true

gh repo create rack-v2-3d --public --source=. --remote=origin --push
gh api -X POST repos/bbshen1995-hash/rack-v2-3d/pages -f "source[branch]=main" -f "source[path]=/" --jq .html_url

echo "等待 Pages 上線…"
for i in {1..30}; do
  code=$(curl -s -o /dev/null -w "%{http_code}" https://bbshen1995-hash.github.io/rack-v2-3d/)
  [ "$code" = "200" ] && { echo "上線：https://bbshen1995-hash.github.io/rack-v2-3d/ （HTTP 200）"; break; }
  sleep 6
done
