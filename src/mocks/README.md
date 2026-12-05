# mocks（仮のバックエンド）

バックエンド（Java）ができるまで、[MSW（Mock Service Worker）](https://mswjs.io/docs) で仮のバックエンドの代わりをするフォルダです。
`src/api/` では本物と同じように `fetch` で通信し、その通信を MSW がブラウザの中で受け止めて、仮の返事を返します。

## ファイル

| ファイル                      | 役割                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `handlers.ts`                 | 「この URL にこう聞かれたら、こう返す」の一覧。本物の API もこの形に合わせる |
| `scheduleHandlers.ts`         | スケホの返事（`handlers.ts` は担当の返事）                                   |
| `scheduleData.ts`             | スケホの仮のデータ（見るだけなので、ローカルストレージには保存しない）       |
| `db.ts`                       | 仮のデータベース。ローカルストレージに保存するので、読み込み直しても残る     |
| `browser.ts`                  | ブラウザで MSW を動かす準備（`main.tsx` から起動する）                       |
| `public/mockServiceWorker.js` | MSW が使うファイル（`npx msw init public` で作られる。手で編集しない）       |

今ある API の一覧は、ルートの [README](../../README.md#今ある-api) にあります。

## API を追加するとき

1. `src/api/` に、`fetch` で通信する関数を書きます。
2. `handlers.ts` に、その URL への返事を追加します。
3. 保存しておきたいデータがあれば、`db.ts` の `MockDb` と `initialDb` に追加します。
4. ルートの README の「今ある API」に1行追加します。

## 試すときのコツ

- 仮のデータを最初の状態に戻すときは、ブラウザのコンソールで `localStorage.removeItem("dormapp-mock-db")` を実行して、読み込み直します。
- `db.ts` の最初のデータを変えたときも、上の方法で最初の状態に戻すと反映されます。
- 自分が担当のときの表示を試すときは、`db.ts` の最初のデータで、担当者の名前を `myName` と同じにします。
- 担当表を「誰も編集していない（編集ボタンを押せる）」状態で試すときは、`db.ts` の `scheduleEditors.meal` を `null` にします。

## 動かし方について

- スマホから IP アドレス（http）で開いたときは Service Worker が使えないため、MSW は自動で fallback mode（`fetch` を直接受け止める方法）で動きます。
- 本物のバックエンドにつなぐときは、`.env` に `VITE_USE_MOCK_API=false` と書きます。MSW は読み込まれなくなります。
