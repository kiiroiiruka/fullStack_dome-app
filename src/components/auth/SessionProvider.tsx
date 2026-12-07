//ログインしている自分を、アプリ全体に配る（App.tsx でいちばん外側に置く）
//
// ・開いたときに、サーバーに「ログインしている？」と聞く（GET /api/auth/me）
// ・ホームに入るのを待っている間（アカウントを作ったけれど、まだどのホームにも入っていない）は、
//   3 秒ごとに聞き直す。招待されたり、ホームができたりしたら me が変わり、App.tsx が担当の画面に切り替える
//   （本物のサーバーで SSE や WebSocket を使うようになったら、ここだけ差し替える）
import { IonButton, IonSpinner, IonText } from "@ionic/react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { fetchMe, type Me } from "@/api/auth"; //アカウントの API
import { placeOf, SessionContext } from "@/hooks/useSession"; //ログインしている自分

const POLL_INTERVAL_MS = 3000; // ホームに入るのを待っている間、聞き直す間隔

//型
type Props = {
	children: ReactNode;
};

//関数
const SessionProvider = ({ children }: Props) => {
	const [me, setMe] = useState<Me | null | undefined>(undefined);
	const [error, setError] = useState<string | null>(null);

	// サーバーに「ログインしている？」と聞く
	const load = useCallback(async () => {
		setError(null);
		try {
			setMe(await fetchMe());
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "ログイン状態の確認に失敗しました",
			);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	// ホームに入るのを待っている間だけ、数秒ごとに聞き直す（失敗しても、次にまた聞く）
	const isWaiting = me != null && placeOf(me) === "waiting";
	useEffect(() => {
		if (!isWaiting) return;
		const id = setInterval(async () => {
			const latest = await fetchMe().catch(() => undefined);
			// ホームに入った・ログアウトされたときだけ入れ直す（同じなら、画面を描き直さない）
			if (latest !== undefined && (latest === null || latest.homeName)) {
				setMe(latest);
			}
		}, POLL_INTERVAL_MS);
		return () => clearInterval(id);
	}, [isWaiting]);

	// 確かめ終わるまでは、画面を出さない
	if (me === undefined) {
		return (
			<div className="ion-text-center ion-padding">
				{error ? (
					<>
						<IonText color="danger">
							<p>{error}</p>
						</IonText>
						<IonButton onClick={load}>もう一度読み込む</IonButton>
					</>
				) : (
					<IonSpinner name="crescent" />
				)}
			</div>
		);
	}

	return (
		<SessionContext.Provider value={{ me, setMe }}>
			{children}
		</SessionContext.Provider>
	);
};

export default SessionProvider;
