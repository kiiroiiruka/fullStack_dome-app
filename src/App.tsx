import { IonApp, IonRouterOutlet } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { useEffect, useState } from "react";
import { Navigate, Route } from "react-router-dom";
import InitialSettings from "@/pages/InitialSettings.tsx"; //初期設定ページ

function App() {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	useEffect(() => {
		// ここでAPIリクエストを送信し、レスポンスからログイン状態を取得する
		const token = true; //ここでレスポンスを受け取ってわかったログイン状態を入れる。
		setIsLoggedIn(token !== null); // ログインしている状態なのかそうじゃないのかをチェックしてその値をisLoggedInに入れる
	}, []); // 画面を開いたときに1回だけ実行する

	return (
		// IonApp：Ionic アプリ全体の一番外側に必ず置く
		<IonApp>
			{/* IonReactRouter：URL とページを結びつける（中身は React Router v6） */}
			<IonReactRouter>
				{/* IonRouterOutlet：URL に合ったページを表示する場所。切り替え時にアニメーションが付く */}
				<IonRouterOutlet>
					{/* ページを増やすときは、ここに <Route> を1行追加する */}
					<Route
						path="/initial-settings"
						element={<InitialSettings isLoggedIn={isLoggedIn} />}
					/>

					{/* トップ（/）を開いたら初期設定ページへ移動する */}
					<Route
						path="/"
						element={<Navigate to="/initial-settings" replace />}
					/>
				</IonRouterOutlet>
			</IonReactRouter>
		</IonApp>
	);
}

export default App;
