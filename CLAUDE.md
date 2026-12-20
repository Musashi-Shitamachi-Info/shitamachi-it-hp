# CLAUDE.md

@AGENTS.md

## プロジェクト概要

武蔵下町情報舎（多摩地域の中小企業・個人事業主向け IT サポート）の公式サイト。公開ドメインは `shitamachi-it.work`。

- Next.js（App Router）+ React 19 + TypeScript + Tailwind CSS 4
- `output: "standalone"` でビルドし、OpenNext（`@opennextjs/cloudflare`）で Cloudflare Workers にデプロイする
- セットアップ、コマンド一覧、デプロイ手順は README.md を参照

## コマンド

- パッケージ管理は pnpm を使う（npm は使わない）。Node.js と pnpm のバージョンは `mise.toml` で揃える
- 変更後の確認: `pnpm typecheck` と `pnpm lint`（ESLint + markuplint）。必要に応じて `pnpm build`
- `pnpm run deploy` は本番に反映されるため、ユーザーに頼まれたときだけ実行する（`pnpm deploy` は pnpm 自体の別コマンドなので `run` を付ける）

## 構成

- `src/app/layout.tsx`: ルートレイアウト（Noto Sans JP、Google Tag Manager、フッター）
- `src/app/(main)/`: ヘッダー付きのページ群
  - `page.tsx`: トップ（ランディングページ）
  - `work/`: 実績、`privacy/`: プライバシーポリシー
  - `games/tama-map-quiz/`: 多摩地区の地図クイズ（`/games` 自体は一覧ページを作るまで 404）
- `src/app/links/`: ヘッダーなしのリンク集ページ
- `src/app/sitemap.ts`: サイトマップ。ページを追加したらここにも足す
- `src/components/`: コンポーネント
- `src/constants/`: `BASE_URL` などの定数
- `src/data/tama.json`: 地図クイズ用の TopoJSON。`scripts/build-tama-map.sh` で国土数値情報から生成する

## 実装の決まり

- 独自の色（`pearl-bush` / `tasman` / `mischka`）は `src/app/globals.css` の `@theme` で定義している
- 日本語の文章が狭い画面で不自然に折り返さないよう、意味のまとまりごとに `<span className="inline-block">` で囲む
- markuplint は JSX の式の中（`.map` など）に書いた SVG 要素を誤検出することがある。要素の配列を JSX の外で作ってから埋め込むと回避できる。visx などのコンポーネントは `.markuplintrc` の `pretenders` で HTML/SVG 要素として扱わせる
- 地図データの出典は、国土数値情報の利用規約の記載例に従って表示する（クイズページを参照）
