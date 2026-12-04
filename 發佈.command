#!/bin/zsh
# 之後每次改版：重新併檔、提交、推上 main，輪詢到 Pages 回 200。
set -e
cd "$(dirname "$0")"
./build.sh
git add -A
git commit -q -m "${1:-更新模型}

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || { echo "沒有改動"; exit 0; }
git push -q origin main
sha=$(shasum -a 256 index.html | cut -c1-12)
echo "已推送，本機 index.html sha256 開頭 $sha，等待 Pages 更新…"
for i in {1..40}; do
  live=$(curl -s https://bbshen1995-hash.github.io/rack-v2-3d/index.html | shasum -a 256 | cut -c1-12)
  [ "$live" = "$sha" ] && { echo "線上版已更新（sha256 相同）"; exit 0; }
  sleep 6
done
echo "四分鐘內線上版未更新，去 repo 的 Actions 頁看 pages build"
