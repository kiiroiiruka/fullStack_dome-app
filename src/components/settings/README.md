# settings（設定ページの部品）

設定ページ（`src/pages/settings/Settings.tsx`）と、そこから開くテンプレの編集ページで使う部品を置くフォルダです。

| 場所        | 中身                                                                        |
| ----------- | --------------------------------------------------------------------------- |
| すぐ下      | 設定ページの3つのまとまりと、設定ページのどこでも使う行の部品               |
| `home/`     | ホームの設定の中身（線で区切ったまとまりごとに1ファイル）                   |
| `template/` | テンプレ（司会テンプレ・担当テンプレ）の編集ページの枠と、その中の部品      |
| `types.ts`  | 共通の型（`RunTask`：API を呼んでメッセージを出す関数、`HomeSectionProps`） |

## 新しい部品をどこに置くか

- ホームの設定に項目を足すときは、`home/` の近いまとまりに足します。大きくなったら、まとまりを分けて `HomeSettings.tsx` に並べます。
- テンプレの編集ページだけで使う部品は `template/` に置きます。
- `.tsx` と同じ名前の `.module.css` は、同じフォルダに並べて置きます。設定ページの部品は `Settings.module.css`、テンプレの部品は `template/Template.module.css` をまとめて使っています。

## すぐ下の部品

| 部品                   | 役割                                                   |
| ---------------------- | ------------------------------------------------------ |
| `ProfileCard`          | 個人アカウント設定（「編集する」で編集ページを開く）   |
| `HomeSettings`         | ホームの設定（`home/` のまとまりを線で区切って並べる） |
| `NotificationSettings` | 通知設定                                               |
| `SettingGroup`         | 小見出しと中身のまとまり（中身は少し右から始める）     |
| `TextFieldRow`         | 名前・入力欄・「変更」ボタンの行                       |
| `ToggleRow`            | 名前と ON/OFF のスイッチの行                           |
| `TemplateRow`          | テンプレ1つ分の行（編集・削除のボタン）                |

個人アカウントの編集ページは `src/pages/settings/ProfileEdit.tsx`（URL：`/tabs/settings/profile`）です。アイコン・名前・性別・生年月日・自己紹介を変えて、`PUT /api/settings/profile` で保存します。アイコンを選ぶ部品（`components/auth/IconPicker`）は、アカウント作成の個人情報入力と同じものを使います。

## home/：ホームの設定のまとまり

上から順に並びます。どれも `HomeSectionProps` を受け取ります。

| 部品                | 中身                                       |
| ------------------- | ------------------------------------------ |
| `MembersSection`    | ホームの情報・メンバー・招待・一時メンバー |
| `DutySection`       | 担当の共有・司会テンプレ・その他の担当     |
| `PublicEditSection` | 公的予定の編集権限                         |
| `AuthoritySection`  | 代表権限                                   |
| `DangerSection`     | 代表者の移行・ホームを抜ける・ホームの削除 |

## template/：テンプレの編集ページ

司会テンプレ（`pages/settings/HostTemplateEdit.tsx`）と担当テンプレ（`pages/settings/DutyTemplateEdit.tsx`）は、同じ仕組みで作っています。

- 読み込み・保存・変えたかどうかは `hooks/useTemplateEditor.ts` にまとめています（URL の ID が `new` なら新しく作る）。
- 画面の枠（読み込み中の表示・代表者ではないときの注意・下の「作成する」「確定する」）は `TemplateEditPage` です。

| 部品                   | 役割                                                   | 使っている場所             |
| ---------------------- | ------------------------------------------------------ | -------------------------- |
| `TemplateEditPage`     | 編集ページの枠                                         | 司会テンプレ・担当テンプレ |
| `TemplateSection`      | 見出し付きのまとまり（右にスイッチ、下に説明も出せる） | 司会テンプレ・担当テンプレ |
| `AssignmentRuleEditor` | 担当順序（曜日・順番・カレンダー）                     | 司会テンプレ・担当テンプレ |
| `MemberPickSheet`      | メンバーを選ぶシート                                   | 担当順序                   |
| `ManuscriptEditor`     | 原稿の項目の一覧（追加・編集・削除・並べ替え）         | 司会テンプレ・担当テンプレ |
| `SectionEditSheet`     | 原稿の項目を編集するシート（名前・文・画像・タイマー） | 原稿                       |
