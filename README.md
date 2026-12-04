# DormApp（フロントエンド）

教会の寮で共同生活を送る寮生のための、オリジナルの寮生活管理アプリです。

これまでホワイトボードで管理していた食事当番や各自のスケジュールなどをアプリで共有し、寮生どうしの日々のやり取りをスムーズにすることを目的としています。

### 主な機能（予定）

- 食事当番の管理
- 寮生それぞれのスケジュールの共有

バックエンド（Java）は別リポジトリで管理しています。

## 使用技術

| 分類                     | 技術                            |
| ------------------------ | ------------------------------- |
| 言語                     | TypeScript                      |
| フレームワーク           | React 19（React Compiler 有効） |
| ビルドツール             | Vite                            |
| スタイル                 | Tailwind CSS v4                 |
| リンター・フォーマッター | Biome                           |
| Git フック               | Lefthook                        |
| CI                       | GitHub Actions                  |
| ホスティング             | Cloudflare                      |

## 必要な環境

- Node.js 22 以上
- npm
- VS Code（推奨）と拡張機能「Biome」

## セットアップ

```bash
git clone https://github.com/DoryokuShika/DormApp.git
cd DormApp
npm install
npm run dev
```

ブラウザで <http://localhost:5173> を開くと、アプリが表示されます。

`npm install` を実行すると、Lefthook の Git フックも自動で登録されます。

## npm スクリプト

| コマンド            | 内容                                                       |
| ------------------- | ---------------------------------------------------------- |
| `npm run dev`       | 開発サーバーを起動する                                     |
| `npm run build`     | 型チェックをしてから本番用にビルドする（出力先：`dist/`）  |
| `npm run preview`   | ビルドした結果をローカルで確認する                         |
| `npm run typecheck` | 型チェックだけを行う                                       |
| `npm run check`     | Biome でリンターとフォーマットのチェックを行う（表示のみ） |
| `npm run fix`       | Biome で直せる違反を自動で修正する                         |

## ディレクトリ構成

```
.
├── .github/workflows/  # CI の設定（GitHub Actions）
├── public/             # そのまま配信される静的ファイル（favicon など）
├── src/
│   ├── assets/         # 画像などの素材
│   ├── pages/          # ページ単位のコンポーネント
│   ├── App.tsx         # アプリのルートコンポーネント
│   ├── main.tsx        # エントリーポイント
│   └── index.css       # 全体のスタイル（Tailwind の読み込み）
├── biome.json          # Biome の設定
├── lefthook.yml        # Git フックの設定
└── vite.config.ts      # Vite の設定
```

`src/` 配下のファイルは、`@/` から始まるパスで import できます。

```ts
import InitialSettings from "@/pages/InitialSettings.tsx";
```

## 開発ルール

### コードの整形・チェック

- VS Code で保存すると、Biome が自動で整形します（`.vscode/settings.json` で設定済み）。
- コミットするときに、Lefthook がステージしたファイルを Biome でチェック・自動修正します。
- push する前に、Lefthook が Biome と型チェックを実行します。エラーがあると push は中止されるので、直してからもう一度 push してください。

### CI

push と Pull Request のたびに、GitHub Actions で次の内容をチェックします。

1. Biome によるリンターとフォーマットのチェック（`npx biome ci .`）
2. 型チェックとビルド（`npm run build`）

CI が失敗した場合は、次の手順で直してください（自動では直りません）。

1. ローカルで `npm run check` と `npm run build` を実行して、エラーの内容を確認する
2. フォーマット違反などは `npm run fix` で自動修正する（自動で直らないものは手で直す）
3. 修正をコミットして、もう一度 push する

### デプロイ

本番ブランチに push すると、Cloudflare が自動でビルドしてデプロイします。
