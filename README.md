# DormApp（フロントエンド）

教会の寮で共同生活を送る寮生のための、オリジナルの寮生活管理アプリです。

これまでホワイトボードで管理していた食事当番や各自のスケジュールなどをアプリで共有し、寮生どうしの日々のやり取りをスムーズにすることを目的としています。

### 主な機能（予定）

- 食事当番の管理
- 寮生それぞれのスケジュールの共有

バックエンド（Java）は別リポジトリで管理しています。

## 使用技術

| 分類                     | 技術                                   |
| ------------------------ | -------------------------------------- |
| 言語                     | TypeScript                             |
| フレームワーク           | React 19（React Compiler 有効）        |
| ビルドツール             | Vite                                   |
| UI コンポーネント        | Ionic Framework 9（@ionic/react）      |
| アイコン                 | Ionicons                               |
| ルーティング（画面遷移） | @ionic/react-router（React Router v6） |
| リンター・フォーマッター | Biome                                  |
| 仮のバックエンド         | MSW（Mock Service Worker）             |
| Git フック               | Lefthook                               |
| CI                       | GitHub Actions                         |
| ホスティング             | Cloudflare                             |

## 必要な環境

- Node.js 22 以上
- npm
- VS Code（推奨）と拡張機能「Biome」「Ionic」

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
│   ├── api/            # バックエンドとの通信（fetch）
│   ├── assets/         # 画像などの素材
│   ├── components/     # 部品単位のコンポーネント
│   │   ├── button/     # ボタン
│   │   ├── card/       # カード（SectionCard：見出し付きのカード）
│   │   ├── duty/       # 担当ページの部品
│   │   │   ├── common/ # 3つのカードで共通の部品（黄色い枠・担当者・担当変更を求むボタンなど）と共通のレイアウト、
│   │   │   │           # 担当ページから開く画面の部品（DutySubPage：画面の枠、DutyCalendar：担当表のカレンダー、EditLock：今編集している人と編集ボタン、LoadStatus：読み込み中・失敗の表示）
│   │   │   ├── meal/   # 食当（カード・料理完成の報告）
│   │   │   ├── host/   # 司会
│   │   │   └── tea/    # 米茶ポレ
│   │   ├── layout/     # 画面の枠（PageLayout：ヘッダー＋本文、MainTabs：画面下のタブ）
│   │   ├── modal/      # 下から出てくるシート（BottomSheet）
│   │   └── text/       # 文字の部品（Phrases：かたまりごとに改行する文字）
│   ├── mocks/          # 仮のバックエンド（MSW の返事と、ローカルストレージの仮のデータベース）
│   ├── pages/          # ページ単位のコンポーネント（1 ファイル = 1 画面）
│   ├── App.tsx         # アプリのルートコンポーネント（URL とページの対応表）
│   ├── main.tsx        # エントリーポイント（Ionic の CSS 読み込みと初期設定、MSW の起動）
│   └── index.css       # アプリ独自のテーマ（Ionic の色の上書き）
├── biome.json          # Biome の設定
├── lefthook.yml        # Git フックの設定
└── vite.config.ts      # Vite の設定
```

`src/` 配下のファイルは、`@/` から始まるパスで import できます。

```ts
import InitialSettings from "@/pages/InitialSettings.tsx";
```

## 仮のバックエンド（MSW）

バックエンドができるまでは、[MSW（Mock Service Worker）](https://mswjs.io/docs) が仮のバックエンドの代わりをします。
`src/api/` では本物と同じように `fetch` で通信し、その通信を MSW がブラウザの中で受け止めて、仮の返事を返します。

| ファイル                      | 役割                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `src/mocks/handlers.ts`       | 「この URL にこう聞かれたら、こう返す」の一覧。本物の API もこの形に合わせる |
| `src/mocks/db.ts`             | 仮のデータベース。ローカルストレージに保存するので、読み込み直しても残る     |
| `src/mocks/browser.ts`        | ブラウザで MSW を動かす準備（`main.tsx` から起動する）                       |
| `public/mockServiceWorker.js` | MSW が使うファイル（`npx msw init public` で作られる。手で編集しない）       |

- 仮のデータを最初の状態に戻すときは、ブラウザのコンソールで `localStorage.removeItem("dormapp-mock-db")` を実行して、読み込み直します。
- 自分が担当のときの表示を試すときは、`src/mocks/db.ts` の最初のデータで、担当者の名前を `myName` と同じにします。
- 担当表を「誰も編集していない（編集ボタンを押せる）」状態で試すときは、`src/mocks/db.ts` の `scheduleEditors.meal` を `null` にしてから、仮のデータを最初の状態に戻します。
- スマホから IP アドレス（http）で開いたときは Service Worker が使えないため、MSW は自動で fallback mode（`fetch` を直接受け止める方法）で動きます。
- 本物のバックエンドにつなぐときは、`.env` に `VITE_USE_MOCK_API=false` と書きます。MSW は読み込まれなくなります。

### 今ある API

| メソッド | URL                                         | 内容                                                                                                                 |
| -------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| GET      | `/api/duties/today`                         | 今日の担当（担当者の名前・自分が担当かどうか・料理状況）                                                             |
| POST     | `/api/duties/today/{kind}/take-over`        | 担当を自分に変える（`kind`：`meal` / `host` / `tea`）                                                                |
| POST     | `/api/duties/today/{kind}/change-request`   | 担当変更を求める（代わりの人を募集する。自分が担当のときだけ）                                                       |
| DELETE   | `/api/duties/today/{kind}/change-request`   | 担当変更の依頼を取り消す（募集をやめて、自分でやる）                                                                 |
| PUT      | `/api/duties/today/meal/status`             | 料理状況を更新する（`{ "status": "done", "dishName": "カレー" }`。料理名なしは `null`、取り消しは `"notStarted"`）   |
| PUT      | `/api/duties/today/tea/status`              | 米茶ポレの作業状況を更新する（`{ "status": "done" }` で完了、`"notStarted"` で取り消し。誰でもできる）               |
| GET      | `/api/meals/recent-dishes`                  | 最近つくった料理名（報告シートの候補に使う）                                                                         |
| GET      | `/api/duties/{kind}/schedule?month=2026-12` | その月の担当表（1日ごとの担当者の名前・自分が担当かどうか）                                                          |
| GET      | `/api/duties/{kind}/schedule/editor`        | 担当表を今編集している人の名前（誰もいなければ `null`）                                                              |
| GET      | `/api/duties/tea/work-guide`                | 米茶ポレの作業内容の画像（`{ "images": [{ "url": "…", "caption": "…" }] }`。今は `src/assets/duty/tea/` の仮の画像） |

## UI（Ionic）の使い方

画面は [Ionic Framework](https://ionicframework.com/docs/components) のコンポーネントで作ります。
ボタンや入力欄などは、自分で CSS を書く前に、まず Ionic に同じ部品がないか確認してください。

```tsx
import { IonButton } from "@ionic/react";

<IonButton color="primary">保存する</IonButton>
<IonButton color="danger" fill="outline">削除する</IonButton>
```

### 画面の基本の形

ページは、共通の枠 `PageLayout`（`src/components/layout/PageLayout.tsx`）で囲んで作ります。
`PageLayout` の中身は Ionic の `IonPage`・`IonHeader`・`IonContent` なので、ヘッダーの見た目や余白はここを直せば全ページに反映されます。

```tsx
<PageLayout title="画面のタイトル">{/* 画面の中身 */}</PageLayout>;

{
	/* backHref を付けると、ヘッダーの左に戻るボタンが出る */
}
<PageLayout title="残りの在庫・材料" backHref="/tabs/schedule">
	{/* 画面の中身 */}
</PageLayout>;
```

- アプリ全体は `App.tsx` で `<IonApp>` に囲まれています。外さないでください。
- 余白や文字の配置は、Ionic の便利クラス（`ion-padding`・`ion-text-center` など）を使えます。

### 自分で CSS を書くとき（CSS Modules）

Ionic の部品だけでは足りない見た目は、コンポーネントと同じフォルダに `〇〇.module.css` を作って書きます。
クラス名はそのファイルの中だけで使われるので、ほかのコンポーネントの CSS とぶつかりません。

```tsx
// src/components/duty/common/Assignee.tsx
import styles from "./Assignee.module.css";

<div className={styles.assignee}>…</div>;
```

- 1 つのコンポーネントには、同じ名前の CSS を 1 つ置きます（`Assignee.tsx` のスタイルは `Assignee.module.css`）。
- いくつかのコンポーネントで共通のスタイルだけは、共通の CSS にまとめます。例：担当カード 3 つで共通のレイアウトは `duty/common/DutyCard.module.css` にあり、`cardStyles` という名前で読み込んでいます。

- 全体で使う色は `src/index.css` に `--app-〇〇` という名前でまとめてあります（ヘッダーの黄色など）。CSS からは `var(--app-header-background)` のように使えます。
- 見出し付きのカードが欲しいときは、`SectionCard`（`src/components/card/SectionCard.tsx`）を使い回してください。

```tsx
<SectionCard
	title="今日の食当"
	icon={restaurant}
	headerAction={<IonButton size="small">設定する</IonButton>}
>
	{/* カードの中身 */}
</SectionCard>;
```

### 色（テーマ）

- 色は `color="primary"` のように名前で指定します（`primary`・`secondary`・`success`・`warning`・`danger`・`medium` など）。
- アプリのメインカラー（`primary`：ボタンの緑）と危険な操作の色（`danger`：赤）は `src/index.css` で上書きしています。
- 色を変えるときは、Ionic の [Color Generator](https://ionicframework.com/docs/theming/color-generator) で値をまとめて作り、`src/index.css` に貼り付けてください。
- ダークモードは OS の設定に合わせて自動で切り替わります。

### アイコン

アイコンは Ionicons を使います。使えるアイコンは [Ionicons の一覧](https://ionic.io/ionicons) で探せます。

```tsx
import { IonIcon } from "@ionic/react";
import { trashOutline } from "ionicons/icons";

<IonIcon icon={trashOutline} />;
```

## ページの追加方法（ルーティング）

画面の切り替えには `@ionic/react-router` を使います。中身は React Router v6 で、そこに Ionic のページ切り替えアニメーションと「戻る」の履歴管理が付いたものです。

> **注意：** Ionic 9 が対応しているのは React Router **v6** だけです。React Router の最新版（v7）にはアップデートしないでください。

### 1. `src/pages/` にページを作る

```tsx
// src/pages/Stock.tsx
import PageLayout from "@/components/layout/PageLayout";

const Stock = () => {
	return (
		<PageLayout title="残りの在庫・材料" backHref="/tabs/schedule">
			<p>足りないものの一覧</p>
		</PageLayout>
	);
};

export default Stock;
```

### 2. `<Route>` を追加する

画面には「タブの中の画面」と「タブの外の画面」の2種類があり、追加する場所が違います。

| 種類           | 例                                                                                                                                                                                     | 追加する場所                         | URL          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------ |
| タブの中の画面 | 担当・スケホ・設定と、そこから開くサブ画面                                                                                                                                             | `src/components/layout/MainTabs.tsx` | `/tabs/〇〇` |
| タブの外の画面 | アカウント作成・食当の日（`/duty/meal-schedule`）・訓読会と祈祷会（`/duty/host/kundoku`・`/duty/host/prayer`）・米茶ポレの作業内容（`/duty/tea-work`）など、下のタブを出したくない画面 | `src/App.tsx`                        | `/〇〇`      |

**タブの中に追加する場合**（`MainTabs.tsx`）：`path` は `/tabs/` より後ろだけを書きます。サブ画面は、タブ名から始めて並べて書きます。

```tsx
<IonRouterOutlet>
	<Route path="duty" element={<Duty />} />
	<Route path="schedule" element={<Schedule />} />
	<Route path="schedule/stock" element={<Stock />} />{" "}
	{/* ← スケホから開くサブ画面（/tabs/schedule/stock） */}
	<Route path="settings" element={<Settings />} />
	<Route index element={<Navigate to="duty" replace />} />
</IonRouterOutlet>;
```

**タブの外に追加する場合**（`App.tsx`）：`path` は `/` から書きます。

```tsx
<IonRouterOutlet>
	<Route path="/tabs/*" element={<MainTabs />} />
	<Route
		path="/initial-settings"
		element={<InitialSettings isLoggedIn={isLoggedIn} />}
	/>
	<Route path="/sign-up" element={<SignUp />} /> {/* ← 追加 */}
	<Route path="/" element={<Navigate to="/tabs" replace />} />
</IonRouterOutlet>;
```

- タブを増やすときは、`MainTabs.tsx` の `<IonTabBar>` に `<IonTabButton>` も追加してください。
- タブの切り替えは、ユーザーが下のタブを押したときだけにしてください（Ionic のルール）。コードから別のタブの画面へ移動させると、戻るボタンの履歴がおかしくなります。

### 3. 別のページへ移動する

```tsx
// ボタンやリストに routerLink を付ける（一番かんたん）
<IonButton routerLink="/tabs/schedule/stock">在庫を見る</IonButton>;

// 処理のあとに移動したいときは useIonRouter を使う
import { useIonRouter } from "@ionic/react";

const router = useIonRouter();
router.push("/tabs/schedule/stock"); // 進む（右からスライド）
router.goBack(); // 戻る
```

- 画面の移動には、`<a href>` や React Router の `<Link>`・`useNavigate` ではなく、Ionic の `routerLink`・`useIonRouter` を使ってください。Ionic のアニメーションと履歴管理が正しく動きます。
- ページは必ず `PageLayout`（＝ `IonPage`）で囲んでください。囲まないとページ切り替えが正しく表示されません。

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
