//「新着」を見たことをバックエンドに知らせる仕組み（スケホと、メンバーの画面で使う）
//
// ・まだ見ていないもの（新着の印が付いているもの）が画面に出たら、すぐにバックエンドへ「見た」と知らせる
// ・ただし印そのものは、その画面を見ている間は残しておく（見た瞬間に消えると、どれが新しかったかわからない）
//   印を消すのは、画面を離れるとき（各ページの useIonViewWillLeave で行う）
//   消すのは、知らせたもの（＝本当に見たもの）だけ。返す Set に入っている ID がそれ
// ・閉じた見出しの中のものはまだ見ていないので、渡さない（開いたときに渡す）
//
// 使い方：useMarkSeen(まだ見ていないものの ID の一覧, 知らせる API)
//   例）useMarkSeen(notices.filter((n) => !n.isRead).map((n) => n.id), markNoticesRead)
import { useEffect, useRef } from "react";

export const useMarkSeen = (
	unseenIds: string[], // まだ見ていないもので、いま画面に出ているものの ID（読み込み中・閉じているときは空）
	send: (ids: string[]) => Promise<void>, // バックエンドに「見た」と知らせる API
): Set<string> => {
	// もう知らせた ID（同じものを何度も知らせないため）
	const sentIds = useRef(new Set<string>());
	// 一覧の中身が変わったときだけ動かすため、ID をつないだ文字にして比べる
	const key = unseenIds.join(",");
	// send はページから毎回同じ API 関数が渡るが、念のため最新を覚えておく
	const sendRef = useRef(send);
	sendRef.current = send;

	useEffect(() => {
		const ids = key
			.split(",")
			.filter((id) => id !== "" && !sentIds.current.has(id));
		if (ids.length === 0) return;
		for (const id of ids) sentIds.current.add(id);
		// 失敗しても画面の使い方は変わらないので、そのままにする（次に開いたとき、また新着として出る）
		sendRef.current(ids).catch(() => {
			for (const id of ids) sentIds.current.delete(id);
		});
	}, [key]);

	return sentIds.current;
};
