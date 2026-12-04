import { useEffect, useState } from "react";
import InitialSettings from "@/pages/InitialSettings.tsx"; //ログインページ

function App() {
	const [isLoggedIn, setIsLoggedIn] = useState(false);
	useEffect(() => {
		// ここでAPIリクエストを送信し、レスポンスからログイン状態を取得する
		const token = true; //ここでレスポンスを受け取ってわかったログイン状態を入れる。
		setIsLoggedIn(token !== null); // ログインしている状態なのかそうじゃないのかをチェックしてその値をisLoggedInに入れる
	}, []); // 画面を開いたときに1回だけ実行する

	return (
		<div>
			<InitialSettings />

			{isLoggedIn ? <p>ログインしています</p> : <p>ログインしていません</p>}
		</div>
	);
}

export default App;
