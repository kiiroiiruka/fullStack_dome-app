import { IonApp, IonRouterOutlet } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Navigate, Route, useLocation } from "react-router-dom";
import SessionProvider from "@/components/auth/SessionProvider"; //ログインしている自分を配る
import MainTabs from "@/components/layout/MainTabs"; //画面下のタブ
import { placeOf, type SessionPlace, useSession } from "@/hooks/useSession"; //ログインしている自分
import HomeCreate from "@/pages/auth/HomeCreate"; //新しくホームを作るページ
import Login from "@/pages/auth/Login"; //ログインページ
import SignupAccount from "@/pages/auth/SignupAccount"; //アカウント作成 2：パスワード・ユーザー ID
import SignupDone from "@/pages/auth/SignupDone"; //アカウント作成 4：完了（招待を待つ）
import SignupEmail from "@/pages/auth/SignupEmail"; //アカウント作成 1：メールアドレス
import SignupProfile from "@/pages/auth/SignupProfile"; //アカウント作成 3：個人情報入力
import Start from "@/pages/auth/Start"; //スタート画面
import InitialSettings from "@/pages/settings/InitialSettings"; //初期設定ページ

// 状態ごとに開ける URL（ここにない URL を開いたら、いちばん上の URL に移す）
// guest：ログインしていない / profile：個人情報入力がまだ / waiting：ホームに入るのを待っている / home：ホームに入っている
const PLACE_PATHS: Record<SessionPlace, string[]> = {
	guest: ["/start", "/login", "/signup/email", "/signup/account"],
	profile: ["/signup/profile"],
	waiting: ["/signup/done", "/home/new"],
	home: ["/tabs/duty", "/tabs", "/initial-settings"],
};

// その URL を、今の状態で開けるか（/tabs は、その下の URL もすべて開ける）
const canOpen = (place: SessionPlace, pathname: string) =>
	PLACE_PATHS[place].some(
		(path) =>
			pathname === path || (path === "/tabs" && pathname.startsWith("/tabs/")),
	);

// URL に合ったページを出す（ログインの状態に合わない URL なら、合う画面に移す）
const AppRoutes = () => {
	const { me } = useSession();
	const { pathname } = useLocation();
	// SessionProvider が確かめ終わってから描くので、me は undefined にならない
	const place = placeOf(me ?? null);

	// 例：ログインしたら担当の画面へ、ホームに招待されたら完了画面から担当の画面へ、ログアウトしたらスタート画面へ
	if (!canOpen(place, pathname)) {
		return <Navigate to={PLACE_PATHS[place][0]} replace />;
	}

	return (
		// IonRouterOutlet：URL に合ったページを表示する場所。切り替え時にアニメーションが付く
		// key：状態が変わったら、前の状態の画面の履歴を捨てる（ログインしたあとに「戻る」でスタート画面に戻らないように）
		<IonRouterOutlet key={place}>
			{/* タブのある画面（担当・スケホ・設定）。/tabs/ から始まる URL はすべて MainTabs に任せる */}
			<Route path="/tabs/*" element={<MainTabs />} />

			{/* ログインしていないときの画面（スタート・ログイン・アカウント作成の 1・2） */}
			<Route path="/start" element={<Start />} />
			<Route path="/login" element={<Login />} />
			<Route path="/signup/email" element={<SignupEmail />} />
			<Route path="/signup/account" element={<SignupAccount />} />
			{/* アカウントを作ったあとの画面（個人情報入力・完了・ホーム作成） */}
			<Route path="/signup/profile" element={<SignupProfile />} />
			<Route path="/signup/done" element={<SignupDone />} />
			<Route path="/home/new" element={<HomeCreate />} />

			<Route
				path="/initial-settings"
				element={<InitialSettings isLoggedIn={me != null} />}
			/>
		</IonRouterOutlet>
	);
};

function App() {
	return (
		// IonApp：Ionic アプリ全体の一番外側に必ず置く
		<IonApp>
			{/* SessionProvider：ログインしている自分を確かめて、アプリ全体に配る */}
			<SessionProvider>
				{/* IonReactRouter：URL とページを結びつける（中身は React Router v6） */}
				<IonReactRouter>
					<AppRoutes />
				</IonReactRouter>
			</SessionProvider>
		</IonApp>
	);
}

export default App;
