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

// Ionic の初期設定（アプリ起動時に1回だけ呼ぶ）
setupIonicReact();

//htmlのid="root"の要素を取得する
const rootElement = document.getElementById("root");
if (!rootElement) {
	throw new Error('index.html に id="root" の要素が見つかりません');
}
//htmlのid="root"の要素の下にreactのAppコンポーネントを入れて画面を描画させる。
createRoot(rootElement).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
