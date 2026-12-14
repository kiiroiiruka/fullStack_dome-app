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
│   ├── api/            # バックエンドとの通信（client.ts：fetch の共通部分、auth.ts：アカウント作成・ログイン・ホーム作成、duty.ts：担当、schedule.ts：スケホ、goingOut.ts・stock.ts・publicSchedule.ts：スケホのメニューの先の画面）
│   ├── assets/         # 画像などの素材
│   ├── components/     # 部品単位のコンポーネント
│   │   ├── auth/       # ログインしている自分を配る（SessionProvider）と、アカウント作成の部品（進み具合の線・5けたの番号の欄・アイコンを選ぶ・ID が使えるかの一言）
│   │   ├── avatar/     # メンバーの丸いアイコン（MemberAvatar）
│   │   ├── button/     # ボタン
│   │   ├── calendar/   # 1か月のカレンダー（MonthCalendar。担当表・公的な予定表で使い回す）
│   │   ├── card/       # カード（SectionCard：見出し付きのカード、FoldSection：開いたり閉じたりできる枠）
│   │   ├── duty/       # 担当ページの部品（中身の案内は duty/README.md）
│   │   │   ├── common/ # 2つ以上の担当で使う部品
│   │   │   │   ├── card/ # 担当カードの中で使う部品（黄色い枠・担当者・担当変更を求むボタンなど）と共通のレイアウト
│   │   │   │   └── page/ # 担当ページから開く画面で使う部品（画面の枠・担当表のカレンダー）
│   │   │   ├── meal/   # 食当（カード・料理完成の報告）
│   │   │   ├── host/   # 司会
│   │   │   └── tea/    # 米茶ポレ
│   │   ├── edit/       # 同時に1人しか編集できないものの、今編集している人と編集ボタン（EditLock）
│   │   ├── form/       # 入力欄（MessageForm：1行の入力欄と送信ボタン、DateRangeInputs：いつから・いつまで、EmojiPicker：絵文字を選ぶ）
│   │   ├── layout/     # 画面の枠（PageLayout：ヘッダー＋本文、MainTabs：画面下のタブ）
│   │   ├── modal/      # 下から出てくるシート（BottomSheet、QuickReplySheet：一言や絵文字を書いて送る）
│   │   ├── schedule/   # スケホの部品（中身の案内は schedule/README.md）
│   │   │   ├── common/ # 2つ以上の画面で使う部品（時間の帯・1日のスケジュール・夕飯の有り／無し・新着の印・連絡のカードと履歴）
│   │   │   ├── top/    # スケホのトップ画面だけで使う部品（上のメニュー4つ・みんなの予定の1人分のカード・連絡に返答するシート）
│   │   │   ├── mine/   # 自分のスケホの画面だけで使う部品（今日／明日の箱・予定を入れる一覧）
│   │   │   ├── goingOut/ # 行ってきます・ただいまの人の画面の部品
│   │   │   ├── stock/  # 残りの在庫・材料の画面の部品
│   │   │   └── public/ # 公的な予定表の画面の部品
│   │   ├── status/     # 読み込み中・読み込み失敗の表示（LoadStatus）
│   │   └── text/       # 文字の部品（Phrases：かたまりごとに改行する文字）
│   ├── mocks/          # 仮のバックエンド（handlers/：画面ごとの MSW の返事、db.ts：ローカルストレージの仮のデータベース。使い方は mocks/README.md）
│   ├── hooks/          # 自分で作った React のフック（useNow：今の時刻、useMarkSeen：「新着」を見たことにする、useLoad：画面を開くたびに読み込む、useSession：ログインしている自分、useIdCheck：ユーザー ID・ホーム ID が使えるか）
│   ├── pages/          # ページ単位のコンポーネント（1 ファイル = 1 画面）。タブごとにフォルダを分ける
│   │   ├── auth/       # ホームに入る前の画面（スタート・ログイン・アカウント作成の4画面・ホーム作成）
│   │   ├── duty/       # 担当タブと、そこから開く画面（食当の日・訓読会と祈祷会・米茶ポレの作業内容）
│   │   ├── schedule/   # スケホタブと、そこから開く画面（1人分の予定・全体の連絡履歴・自分のスケホと、その編集・行ってきます・在庫・公的な予定表）
│   │   └── settings/   # 設定タブと、初期設定
│   ├── utils/          # 計算などの関数（time.ts：時刻と日付の計算、schedule.ts：予定の終わる時刻の計算、mockApi.ts：仮のバックエンドを使っているか、signupDraft.ts：アカウント作成の途中で次の画面に渡すもの）
│   ├── App.tsx         # アプリのルートコンポーネント（URL とページの対応表と、ログインの状態ごとに開ける URL）
│   ├── main.tsx        # エントリーポイント（Ionic の CSS 読み込みと初期設定、MSW の起動）
│   └── index.css       # アプリ独自のテーマ（Ionic の色の上書き）
├── biome.json          # Biome の設定
├── lefthook.yml        # Git フックの設定
└── vite.config.ts      # Vite の設定
```

`src/` 配下のファイルは、`@/` から始まるパスで import できます。

```ts
import InitialSettings from "@/pages/settings/InitialSettings";
```

## 仮のバックエンド（MSW）

バックエンドができるまでは、[MSW（Mock Service Worker）](https://mswjs.io/docs) が仮のバックエンドの代わりをします。
`src/api/` では本物と同じように `fetch` で通信し、その通信を MSW がブラウザの中で受け止めて、仮の返事を返します。

ファイルの役割・API の追加方法・試すときのコツは、[src/mocks/README.md](src/mocks/README.md) にまとめています。

### 今ある API

| メソッド | URL                                         | 内容                                                                                                                                                                                                                                                     |
| -------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET      | `/api/duties/today`                         | 今日の担当（担当者の名前・自分が担当かどうか・料理状況・今日夕飯を食べる人数 `dinnerCount`）                                                                                                                                                             |
| POST     | `/api/duties/today/{kind}/take-over`        | 担当を自分に変える（`kind`：`meal` / `host` / `tea`）                                                                                                                                                                                                    |
| POST     | `/api/duties/today/{kind}/change-request`   | 担当変更を求める（代わりの人を募集する。自分が担当のときだけ）                                                                                                                                                                                           |
| DELETE   | `/api/duties/today/{kind}/change-request`   | 担当変更の依頼を取り消す（募集をやめて、自分でやる）                                                                                                                                                                                                     |
| PUT      | `/api/duties/today/meal/status`             | 料理状況を更新する（`{ "status": "done", "dishName": "カレー" }`。料理名なしは `null`、取り消しは `"notStarted"`）                                                                                                                                       |
| PUT      | `/api/duties/today/tea/status`              | 米茶ポレの作業状況を更新する（`{ "status": "done" }` で完了、`"notStarted"` で取り消し。誰でもできる）                                                                                                                                                   |
| GET      | `/api/meals/recent-dishes`                  | 最近つくった料理名（報告シートの候補に使う）                                                                                                                                                                                                             |
| GET      | `/api/duties/{kind}/schedule?month=2026-12` | その月の担当表（1日ごとの担当者の名前・自分が担当かどうか）                                                                                                                                                                                              |
| GET      | `/api/duties/{kind}/schedule/editor`        | 担当表を今編集している人の名前（誰もいなければ `null`）                                                                                                                                                                                                  |
| GET      | `/api/duties/tea/work-guide`                | 米茶ポレの作業内容の画像（`{ "images": [{ "url": "…", "caption": "…" }] }`。今は `src/assets/duty/tea/` の仮の画像）                                                                                                                                     |
| GET      | `/api/schedules/menu-badges`                | スケホの上のメニュー4つの、右上の印（自分のスケホを今日と明日の両方入力したか・ほかの3つは新着の件数）                                                                                                                                                   |
| GET      | `/api/schedules/today`                      | 今日のみんなの予定（名前・夕飯の有り／無し・新着の印・予定の一覧。予定は始まる時刻・名前と、任意で終わる時刻）                                                                                                                                           |
| POST     | `/api/schedules/seen`                       | 予定を見たことにする（`{ "memberIds": ["neko"] }`。その人の予定に「新着」の印が付かなくなる。人ごとに覚える）                                                                                                                                            |
| GET      | `/api/notices/today`                        | 今日の追加の連絡（全員への連絡と、その返答。自分が読んだかどうか `isRead` 付き。まだなら「新着」の印）                                                                                                                                                   |
| POST     | `/api/notices/read`                         | 連絡を読んだことにする（`{ "noticeIds": ["n6", "n7"] }`。読んだかどうかは人ごとに覚える）                                                                                                                                                                |
| POST     | `/api/notices/{noticeId}/replies`           | ほかの人の連絡に返答する（`{ "message": "了解です👍" }`。1〜15文字（絵文字は1つで1文字）。自分の連絡には 400。1つの連絡に1人1回で、2回目は 409。返答を足した連絡を返す）                                                                                 |
| DELETE   | `/api/notices/{noticeId}/replies/{replyId}` | 自分の返答を消す（自分の返答でなければ 404。返答を消した連絡を返す）                                                                                                                                                                                     |
| GET      | `/api/members/{memberId}/schedule/today`    | 1人分の今日の予定（知らない ID なら 404）                                                                                                                                                                                                                |
| GET      | `/api/members/{memberId}/notices`           | 1人分の、これまでの追加の連絡（古い順。`isRead` 付き）                                                                                                                                                                                                   |
| POST     | `/api/notices`                              | 全員に追加の連絡を送る（`{ "message": "…" }`。1〜200文字。送った連絡を返す）                                                                                                                                                                             |
| DELETE   | `/api/notices/{noticeId}`                   | 自分が送った連絡を消す（自分の連絡でなければ 404）                                                                                                                                                                                                       |
| GET      | `/api/me/schedule/{today\|tomorrow}`        | 自分の今日／明日のスケホ（日付・入力したか `isEntered`・夕飯の有り／無し・予定）                                                                                                                                                                         |
| PUT      | `/api/me/schedule/{today\|tomorrow}`        | 自分の今日／明日のスケホを保存する（`{ "events": [{ "start": "06:30", "title": "訓読会" }] }`。予定名が空・同じ時刻は 400）                                                                                                                              |
| GET      | `/api/me/schedule/title-suggestions`        | よく使う予定名（`{ "titles": ["大学", "バイト", …] }`。入力するときにタップで入れられる候補）                                                                                                                                                            |
| GET      | `/api/me/notices`                           | 自分がこれまでに送った追加の連絡（古い順）                                                                                                                                                                                                               |
| GET      | `/api/me`                                   | 自分（ログインしている人）の名前とアイコン（`{ "memberId": "me", "name": "あなた", "iconUrl": null }`）                                                                                                                                                  |
| GET      | `/api/going-out`                            | 行ってきます・おかえりなさいの一覧（終わりの日を過ぎていないものだけ。期間・一言・書いた人・自分のものか `isMine`・新着 `isNew`。いつからの早い順）                                                                                                      |
| POST     | `/api/going-out`                            | 行ってきます・おかえりなさいを書く（`{ "kind": "leaving", "startDate": "2026-12-01", "endDate": "2027-01-04", "message": "…" }`）                                                                                                                        |
| DELETE   | `/api/going-out/{id}`                       | 自分が書いた行ってきます・おかえりなさいを消す（ほかの人のものは 403）                                                                                                                                                                                   |
| POST     | `/api/going-out/seen`                       | 行ってきます・おかえりなさいを見たことにする（`{ "ids": ["g1"] }`）                                                                                                                                                                                      |
| GET      | `/api/stock`                                | 足りないものの一覧（書いた人・担当の人 `assignee`・自分が担当か `isMine`・新着 `isNew`。新しい順）                                                                                                                                                       |
| POST     | `/api/stock`                                | 足りないものを書く（`{ "message": "醤油がなくなりそう" }`。1〜50文字）                                                                                                                                                                                   |
| POST     | `/api/stock/{id}/assignee`                  | 自分が買ってくる担当になり、書いた人に一言を送る（`{ "message": "明日買ってきます👍" }`。1〜15文字。ほかの人が担当していたら 409）                                                                                                                       |
| DELETE   | `/api/stock/{id}/assignee`                  | 担当をやめる（自分が担当のときだけ）                                                                                                                                                                                                                     |
| POST     | `/api/stock/{id}/done`                      | 補充した（一覧から消える。自分が担当のときだけ）                                                                                                                                                                                                         |
| POST     | `/api/stock/seen`                           | 足りないものを見たことにする（`{ "ids": ["s1"] }`）                                                                                                                                                                                                      |
| GET      | `/api/public-schedule?month=2026-12`        | その月にかかる公的な予定（名前・いつから・いつまで・終日か `allDay`・時刻 `startTime`/`endTime`・新着 `isNew`）                                                                                                                                          |
| GET      | `/api/public-schedule/editor`               | 公的な予定表を今編集している人（`{ "editorName": null, "isMine": false }`）                                                                                                                                                                              |
| POST     | `/api/public-schedule/editor`               | 公的な予定表の編集を始める（ほかの人が編集中なら 409）                                                                                                                                                                                                   |
| DELETE   | `/api/public-schedule/editor`               | 公的な予定表の編集を終える                                                                                                                                                                                                                               |
| POST     | `/api/public-schedule/events`               | 公的な予定を入れる（`{ "title": "会議", "startDate": "…", "endDate": "…", "allDay": false, "startTime": "20:00", "endTime": "21:30" }`。終わりが始まりより前は 400、時刻のある予定と時間が重なるときは 409。自分が編集中のときだけ。そうでなければ 409） |
| DELETE   | `/api/public-schedule/events/{id}`          | 公的な予定を消す（自分が編集中のときだけ）                                                                                                                                                                                                               |
| POST     | `/api/public-schedule/seen`                 | 公的な予定を見たことにする（`{ "ids": ["p1"] }`）                                                                                                                                                                                                        |
| GET      | `/api/auth/me`                              | ログインしている自分（`{ "userId": "anata", "name": "あなた", "iconUrl": null, "profileDone": true, "homeName": "大宮ホーム" }`。`homeName` はホームに入っていなければ `null`。ログインしていなければ 401）                                              |
| POST     | `/api/auth/email-code`                      | メールアドレスに5けたの確認番号を送る（`{ "email": "…" }`。送り直しは30秒後から（それより早いと 429）。もうアカウントのあるアドレスは 409。仮のバックエンドだけ、返事に番号 `devCode` を入れる）                                                         |
| POST     | `/api/auth/email-code/verify`               | 確認番号を確かめる（`{ "email": "…", "code": "12345" }`。合っていれば `{ "signupToken": "…" }`、違えば 400）                                                                                                                                             |
| GET      | `/api/auth/user-ids/{userId}`               | ユーザー ID がまだ使われていないか（`{ "available": true }`。英数字・-・_ の3〜20文字でなければ 400）                                                                                                                                                    |
| POST     | `/api/auth/signup`                          | アカウントを作る（`{ "signupToken": "…", "password": "…", "userId": "…" }`。パスワードは8文字以上。使われている ID なら 409。作ったらログインした状態になり、自分を返す）                                                                                |
| PUT      | `/api/auth/profile`                         | アカウント作成の個人情報（`{ "name": "", "gender": "男性", "birthday": "2000-04-01", "iconUrl": null }`。性別は必須。名前が空ならユーザー ID を名前にする）                                                                                              |
| POST     | `/api/auth/login`                           | ログインする（`{ "loginId": "メールアドレスかユーザー ID", "password": "…" }`。違えば 401）                                                                                                                                                              |
| POST     | `/api/auth/logout`                          | ログアウトする                                                                                                                                                                                                                                           |
| GET      | `/api/homes/ids/{homeId}`                   | ホーム ID がまだ使われていないか（`{ "available": true }`）                                                                                                                                                                                              |
| POST     | `/api/homes`                                | 新しくホームを作る（`{ "name": "〇〇ホーム", "homeId": "…", "iconUrl": null, "memberUserIds": ["neko"] }`。作った人が代表者になり、`memberUserIds` の人を招待する。いない人の ID なら 400）                                                              |
| POST     | `/api/dev/invite`                           | （仮のバックエンドだけ）ほかの人にホームへ招待されたことにする                                                                                                                                                                                           |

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
// src/components/duty/common/card/Assignee.tsx
import styles from "./Assignee.module.css";

<div className={styles.assignee}>…</div>;
```

- 1 つのコンポーネントには、同じ名前の CSS を 1 つ置きます（`Assignee.tsx` のスタイルは `Assignee.module.css`）。
- いくつかのコンポーネントで共通のスタイルだけは、共通の CSS にまとめます。例：担当カード 3 つで共通のレイアウトは `duty/common/card/DutyCard.module.css` にあり、`cardStyles` という名前で読み込んでいます。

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

ページは、どのタブから開く画面かで、`duty/`・`schedule/`・`settings/` のフォルダに分けて置きます。

```tsx
// src/pages/schedule/Stock.tsx（スケホから開く画面なので schedule/ に置く）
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

| 種類           | 例                                                                                                                                                                         | 追加する場所                         | URL          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------ |
| タブの中の画面 | 担当・スケホ・設定と、そこから開くサブ画面（食当の日 `/tabs/duty/meal-schedule`・1人分の予定 `/tabs/schedule/member/{memberId}` など。サブ画面ではタブバーが自動で隠れる） | `src/components/layout/MainTabs.tsx` | `/tabs/〇〇` |
| タブの外の画面 | アカウント作成・初期設定など、タブとは関係のない画面                                                                                                                       | `src/App.tsx`                        | `/〇〇`      |

**タブの中に追加する場合**（`MainTabs.tsx`）：`path` は `/tabs/` より後ろだけを書きます。サブ画面は、タブ名から始めて並べて書きます。

タブから開くサブ画面は、タブの外（`App.tsx`）ではなく、ここに書きます。タブの外に書くと、サブ画面を開いている間に元のタブの画面が消えてしまい、スワイプで戻る途中が真っ白になったり、戻ったときに読み込み直しになったりするためです。サブ画面（`/tabs/タブ名/〇〇` のように、タブ名の後ろに続きがある URL）では、タブバーは自動で下に隠れます。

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
</IonRouterOutlet>;
```

タブの外の画面を足したときは、`App.tsx` の `PLACE_PATHS` にも URL を足してください（下の「ログインの状態と画面の切り替え」）。足さないと、その URL を開いても別の画面に移されます。

### ログインの状態と画面の切り替え

ログインしているかどうかは `SessionProvider`（`src/components/auth/`）が確かめて、`useSession()` でどの画面からも使えます。
`App.tsx` は、今の状態で開けない URL を開いたら、その状態の最初の画面に移します。

| 状態（`placeOf`） | どんなとき                                   | 開ける URL                                             |
| ----------------- | -------------------------------------------- | ------------------------------------------------------ |
| `guest`           | ログインしていない                           | `/start`・`/login`・`/signup/email`・`/signup/account` |
| `profile`         | アカウントを作ったが、個人情報入力がまだ     | `/signup/profile`                                      |
| `waiting`         | ホームにまだ入っていない（招待を待っている） | `/signup/done`・`/home/new`                            |
| `home`            | ホームに入っている                           | `/tabs/〇〇`・`/initial-settings`                      |

- ログイン・アカウント作成・ホーム作成・ログアウトのあとは、API の返事を `setMe()` に入れるだけで、合った画面に切り替わります（画面ごとに移動先を書かなくてよい）。
- `waiting` の間は、`SessionProvider` が3秒ごとに `GET /api/auth/me` を聞き直します。ほかの人に招待されると `homeName` が入り、自動で担当の画面に切り替わります。本物のバックエンドで SSE や WebSocket を使うようになったら、`SessionProvider` の中だけ差し替えます。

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
