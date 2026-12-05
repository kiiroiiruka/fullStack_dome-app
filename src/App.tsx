import { IonApp, IonRouterOutlet } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { useEffect, useState } from "react";
import { Navigate, Route } from "react-router-dom";
import MainTabs from "@/components/layout/MainTabs"; //画面下のタブ
import HostMeeting from "@/pages/duty/HostMeeting"; //訓読会・祈祷会のページ
import MealSchedule from "@/pages/duty/MealSchedule"; //食当の日のページ
import TeaWork from "@/pages/duty/TeaWork"; //米茶ポレの作業内容のページ
import MemberDetail from "@/pages/schedule/MemberDetail"; //1人分の予定と連絡のページ
import InitialSettings from "@/pages/settings/InitialSettings"; //初期設定ページ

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
					{/* タブのある画面（担当・スケホ・設定）。/tabs/ から始まる URL はすべて MainTabs に任せる */}
					<Route path="/tabs/*" element={<MainTabs />} />

					{/* タブの外に出す画面（アカウント作成など）は、ここに <Route> を1行追加する */}
					<Route
						path="/initial-settings"
						element={<InitialSettings isLoggedIn={isLoggedIn} />}
					/>

					{/* 担当ページから開く画面（画面下のタブを出さないので、タブの外に書く） */}
					<Route path="/duty/meal-schedule" element={<MealSchedule />} />
					<Route path="/duty/host/:meeting" element={<HostMeeting />} />
					<Route path="/duty/tea-work" element={<TeaWork />} />

					{/* スケホから開く画面 */}
					<Route path="/schedule/member/:memberId" element={<MemberDetail />} />

					{/* トップ（/）を開いたらタブの画面へ移動する */}
					<Route path="/" element={<Navigate to="/tabs" replace />} />
				</IonRouterOutlet>
			</IonReactRouter>
		</IonApp>
	);
}

export default App;
