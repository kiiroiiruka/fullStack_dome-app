//「行ってきます・ただいまの人」に関する API（バックエンドとの通信）
//
// 行ってきます：寮をしばらく離れる人（帰省・旅行など）。自分のことを書く
// おかえりなさい：ホームの外から、ホームに来る人（メンバーの家族・友達などのお客さん）。誰が書いたかを出す
//   ホームのメンバーが帰ってくることではない。来る人にも、ホームを自分の家のように思ってもらえるよう、
//   あえて「いらっしゃい」ではなく「おかえりなさい」と呼んでいる
import { getJson, sendJson } from "./client";
import type { Member } from "./member";

// 行ってきます（leaving）か、おかえりなさい（arriving）か
export type GoingOutKind = "leaving" | "arriving";

// 1件分
export type GoingOutEntry = {
	id: string;
	kind: GoingOutKind;
	member: Member; // 書いた人
	startDate: string; // いつから（「2026-12-01」）
	endDate: string; // いつまで（「2027-01-04」。1日だけなら startDate と同じ）
	message: string; // 一言
	isMine: boolean; // 自分が書いたものか（自分のものだけ消せる）
	isNew: boolean; // まだ見ていないか（「新着」の印）
};

// 新しく書くときの中身
export type GoingOutInput = {
	kind: GoingOutKind;
	startDate: string;
	endDate: string;
	message: string;
};

/**
 * 行ってきます・おかえりなさいの一覧を取得する（終わりの日を過ぎていないものだけ。いつからの早い順）
 * GET /api/going-out
 */
export const fetchGoingOut = async (): Promise<GoingOutEntry[]> => {
	const { entries } = await getJson<{ entries: GoingOutEntry[] }>(
		"/api/going-out",
		"行ってきます・ただいまの読み込みに失敗しました",
	);
	return entries;
};

/**
 * 行ってきます・おかえりなさいを書く
 * POST /api/going-out　本文：{ kind: "leaving", startDate: "2026-12-01", endDate: "2027-01-04", message: "いってきます！" }
 * 日付が正しくない・一言が空 などのときは 400 が返る
 */
export const postGoingOut = async (
	input: GoingOutInput,
): Promise<GoingOutEntry> =>
	sendJson("POST", "/api/going-out", input, "追加に失敗しました");

/**
 * 自分が書いたものを消す
 * DELETE /api/going-out/{id}
 */
export const deleteGoingOut = async (id: string): Promise<void> =>
	sendJson(
		"DELETE",
		`/api/going-out/${encodeURIComponent(id)}`,
		undefined,
		"削除に失敗しました",
	);

/**
 * 見たことをバックエンドに知らせる（次からは「新着」の印が付かなくなる）
 * POST /api/going-out/seen　本文：{ ids: ["g1"] }
 */
export const markGoingOutSeen = async (ids: string[]): Promise<void> =>
	sendJson("POST", "/api/going-out/seen", { ids }, "既読にできませんでした");
