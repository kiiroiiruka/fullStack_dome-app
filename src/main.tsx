import { setupIonicReact } from "@ionic/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

/* Ionic のコンポーネントを正しく表示するために必須の CSS */
import "@ionic/react/css/core.css";
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Ionic の便利クラス（className="ion-padding" など）を使うための CSS */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/* OS の設定に合わせてダークモードに切り替える */
import "@ionic/react/css/palettes/dark.system.css";

/* アプリ独自のテーマ（色など）。Ionic の CSS より後に読み込んで上書きする */
import "./index.css";
import App from "./App.tsx";
import { hasSafariSwipe } from "./utils/safariSwipe";
// シートやダイアログを開いたときに、画面の上の帯も暗くする
import "./utils/themeColor";

// Ionic の初期設定（アプリ起動時に1回だけ呼ぶ）
// iPhone / iPad では iOS 自身のスワイプと重なるので、Ionic のスワイプで戻るは止める（utils/safariSwipe.ts）
setupIonicReact({ swipeBackEnabled: !hasSafariSwipe });

// 仮のバックエンド（MSW）を動かす
// バックエンドができるまでは、開発中も公開したサイトでも動かす。
// 本物のバックエンドにつなぐときは、.env に VITE_USE_MOCK_API=false と書く（MSW が読み込まれなくなる）
const enableMocking = async () => {
	if (import.meta.env.VITE_USE_MOCK_API === "false") return;
	const { worker } = await import("./mocks/browser");
	await worker.start({
		// 仮の返事を決めていない通信（画像や JS ファイルなど）は、そのまま本物に通す
		onUnhandledFrame: "bypass",
	});
};

//htmlのid="root"の要素を取得する
const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error('index.html に id="root" の要素が見つかりません');
}
//仮のバックエンドの準備ができてから、htmlのid="root"の要素の下にreactのAppコンポーネントを入れて画面を描画させる。
//（先に描画すると、準備前の通信が本物のサーバーに行って失敗するため）
enableMocking().then(() => {
	createRoot(rootElement).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
});
