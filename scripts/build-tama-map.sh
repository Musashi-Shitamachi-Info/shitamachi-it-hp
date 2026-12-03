#!/usr/bin/env bash
# 多摩地区クイズ用の地図データ (src/data/tama.json) を生成する
#
# 元データ: 国土数値情報 行政区域データ (N03) 東京都
#   https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html
#
# 使い方:
#   1. 上記から東京都 (13) の zip をダウンロードして展開
#   2. ./scripts/build-tama-map.sh path/to/N03-20260101_13.geojson
set -euo pipefail

INPUT="${1:?N03 の geojson ファイルを指定してください}"
OUTPUT="$(dirname "$0")/../src/data/tama.json"

# 132xx: 多摩地区の26市 / 1330x: 西多摩郡（出題対象外として背景表示）
pnpm dlx mapshaper@0.6 "$INPUT" \
  -filter 'N03_007 != null && (N03_007.startsWith("132") || N03_007.startsWith("1330"))' \
  -dissolve N03_007 copy-fields=N03_004 \
  -rename-fields code=N03_007,name=N03_004 \
  -each 'quiz = code.startsWith("132")' \
  -simplify 4% keep-shapes \
  -clean \
  -rename-layers tama \
  -o format=topojson quantization=1e5 "$OUTPUT"
