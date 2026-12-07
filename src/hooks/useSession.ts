//ログインしている自分（アプリ全体で1つ。SessionProvider が用意する）
//
// me：undefined → まだ確かめている / null → ログインしていない / Me → ログインしている
// setMe：ログイン・アカウント作成・ホーム作成・ログアウトの API の返事を入れる。
//        入れると、App.tsx がその状態に合った画面（スタート・個人情報入力・完了・担当）に切り替える
//
// 使い方：const { me, setMe } = useSession();
import { createContext, useContext } from "react";
import type { Me } from "@/api/auth";

export type Session = {
	me: Me | null | undefined;
	setMe: (me: Me | null) => void;
};

export const SessionContext = createContext<Session | null>(null);

export const useSession = (): Session => {
	const session = useContext(SessionContext);
	if (!session) {
		throw new Error("useSession は SessionProvider の中で使ってください");
	}
	return session;
};

// 今の状態（どの画面のまとまりを出すか）
// guest：ログインしていない / profile：個人情報入力がまだ / waiting：ホームに入るのを待っている / home：ホームに入っている
export type SessionPlace = "guest" | "profile" | "waiting" | "home";

export const placeOf = (me: Me | null): SessionPlace => {
	if (me === null) return "guest";
	if (!me.profileDone) return "profile";
	if (me.homeName === null) return "waiting";
	return "home";
};
