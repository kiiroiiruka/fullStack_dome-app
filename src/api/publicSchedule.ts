//「公的な予定表」に関する API（バックエンドとの通信）
//
// ホーム全体の予定（修練会・大掃除など）を、カレンダーで見る。何日も続く予定もある。
// カレンダーアプリと同じく、「終日」の予定と、始まる時刻・終わる時刻のある予定がある。
// 担当表と同じく、同時に1人しか編集できない。編集を始めると、ほかの人は終わるまで編集できない。
import { getJson, sendJson } from "./client";

// 予定1つ分
export type PublicEvent = {
	id: string;
	title: string; // 予定の名前
	startDate: string; // いつから（「2026-12-09」）
	endDate: string; // いつまで（1日だけなら startDate と同じ）
	allDay: boolean; // 終日の予定か（true なら時刻はない）
	startTime: string | null; // 始まる時刻（「10:00」。終日なら null）
	endTime: string | null; // 終わる時刻（「17:00」。終日なら null）
	isNew: boolean; // まだ見ていないか（「新着」の印）
};

// 新しく入れるときの中身
export type PublicEventInput = Omit<PublicEvent, "id" | "isNew">;

/**
 * 1か月分の予定を取得する（その月に1日でもかかる予定。いつからの早い順）
 * GET /api/public-schedule?month=2026-12
 */
export const fetchPublicEvents = async (
	year: number,
	month: number, // 1〜12
): Promise<PublicEvent[]> => {
	const monthParam = `${year}-${String(month).padStart(2, "0")}`;
	const { events } = await getJson<{ events: PublicEvent[] }>(
		`/api/public-schedule?month=${monthParam}`,
		"予定表の読み込みに失敗しました",
	);
	return events;
};

// 今編集している人
export type PublicScheduleEditor = {
	editorName: string | null; // 編集している人の名前（誰もいなければ null）
	isMine: boolean; // 自分が編集しているか
};

/**
 * 予定表を今編集している人を取得する
 * GET /api/public-schedule/editor
 */
export const fetchPublicScheduleEditor =
	async (): Promise<PublicScheduleEditor> =>
		getJson(
			"/api/public-schedule/editor",
			"編集している人の確認に失敗しました",
		);

/**
 * 編集を始める（ほかの人が編集中なら 409 が返る）
 * POST /api/public-schedule/editor
 * 返事は、今編集している人（自分）
 */
export const startPublicScheduleEdit =
	async (): Promise<PublicScheduleEditor> =>
		sendJson(
			"POST",
			"/api/public-schedule/editor",
			undefined,
			"編集を始められませんでした",
		);

/**
 * 編集を終える（ほかの人が編集できるようになる）
 * DELETE /api/public-schedule/editor
 */
export const finishPublicScheduleEdit = async (): Promise<void> =>
	sendJson(
		"DELETE",
		"/api/public-schedule/editor",
		undefined,
		"編集を終えられませんでした",
	);

/**
 * 予定を入れる（自分が編集中のときだけ。そうでなければ 409）
 * POST /api/public-schedule/events
 *   終日：{ title: "修練会", startDate: "2026-12-09", endDate: "2026-12-13", allDay: true, startTime: null, endTime: null }
 *   時刻あり：{ title: "ホーム会議", startDate: "2026-12-09", endDate: "2026-12-09", allDay: false, startTime: "20:00", endTime: "21:30" }
 * 終わりが始まりより前などのときは 400
 */
export const addPublicEvent = async (
	input: PublicEventInput,
): Promise<PublicEvent> =>
	sendJson(
		"POST",
		"/api/public-schedule/events",
		input,
		"予定を入れられませんでした",
	);

/**
 * 予定を消す（自分が編集中のときだけ。そうでなければ 409）
 * DELETE /api/public-schedule/events/{id}
 */
export const deletePublicEvent = async (id: string): Promise<void> =>
	sendJson(
		"DELETE",
		`/api/public-schedule/events/${encodeURIComponent(id)}`,
		undefined,
		"予定を消せませんでした",
	);

/**
 * 見たことをバックエンドに知らせる（次からは「新着」の印が付かなくなる）
 * POST /api/public-schedule/seen　本文：{ ids: ["p1"] }
 */
export const markPublicEventsSeen = async (ids: string[]): Promise<void> =>
	sendJson(
		"POST",
		"/api/public-schedule/seen",
		{ ids },
		"既読にできませんでした",
	);
