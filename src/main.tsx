import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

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
