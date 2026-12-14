//スケホに関する API（バックエンドとの通信）
//
// 担当の API（duty.ts）と同じく、本物のバックエンドと同じように fetch で通信する。
// バックエンドができるまでは、MSW（src/mocks/）が仮の返事を返している。
// fetch と失敗したときのメッセージの取り出しは、client.ts にまとめてある。
import type { Gender } from "./auth";
import { getJson, sendJson } from "./client";

// 予定1つ分（時刻は「06:30」の形）
// 終わる時刻は任意。入力の手間を減らすため、書かなければ次の予定が始まるまで続く（最後の予定は 24:00 まで）
// 書いたときはそこで終わり、次の予定までは空き時間になる
export type ScheduleEvent = {
	start: string; // 始まる時刻
	end?: string; // 終わる時刻（任意）
	title: string; // 予定の名前（大学・料理など）
};

// 1人分の今日の予定
export type MemberSchedule = {
	memberId: string; // メンバーの ID（その人の画面の URL に使う）
	name: string; // 名前
	iconUrl: string | null; // アイコン画像の URL（なければ null。仮のアイコンを出す）
	gender: Gender | null; // 性別（アイコンの枠の色に使う）
	hasDinner: boolean; // 寮で夕飯を食べるかどうか（食当が人数を把握するのに使う）
	isNew: boolean; // 今日の予定が新しく登録・変更されて、自分がまだ見ていないかどうか（「新着」の印。見たかどうかは人ごとにバックエンドが覚える）
	events: ScheduleEvent[]; // 今日の予定（時刻の早い順）
};

// 連絡への返答1つ分
export type NoticeReply = {
	id: string;
	memberName: string; // 返答した人の名前
	message: string; // 返答の中身（一言や絵文字）
	isMine: boolean; // 自分の返答かどうか
};

// 全員への追加の連絡1つ分
export type Notice = {
	id: string;
	memberId: string; // 連絡した人の ID
	memberName: string; // 連絡した人の名前
	iconUrl: string | null; // 連絡した人のアイコン画像の URL
	gender: Gender | null; // 連絡した人の性別（アイコンの枠の色に使う）
	postedAt: string; // 連絡した日時（ISO 形式。例：2026-12-05T10:30:00.000Z）
	message: string; // 連絡の内容
	replies: NoticeReply[]; // この連絡への返答（古い順）
	isMine: boolean; // 自分が送った連絡かどうか（自分の連絡には返答できない）
	isRead: boolean; // 自分がもう読んだかどうか（まだなら「新着」の印。読んだかどうかは人ごとにバックエンドが覚える）
};

// スケホの上のメニュー4つの、右上の印
export type ScheduleMenuBadges = {
	hasEnteredMySchedule: boolean; // 自分の明日／今日のスケホを入力したかどうか（まだなら「未」の印）
	goingOut: number; // 行ってきます・ただいまの人（新着の件数）
	stock: number; // 残りの在庫・材料（新着の件数）
	publicSchedule: number; // 公的な予定表（新着の件数）
};

/**
 * スケホの上のメニューの、右上の印（自分のスケホを入力したか・新着の件数）を取得する
 * GET /api/schedules/menu-badges
 */
export const fetchScheduleMenuBadges = async (): Promise<ScheduleMenuBadges> =>
	getJson("/api/schedules/menu-badges", "新着の件数の取得に失敗しました");

/**
 * 今日のみんなの予定を取得する
 * GET /api/schedules/today
 */
export const fetchTodaySchedules = async (): Promise<MemberSchedule[]> => {
	const { members } = await getJson<{ members: MemberSchedule[] }>(
		"/api/schedules/today",
		"今日の予定の取得に失敗しました",
	);
	return members;
};

/**
 * 今日の追加の連絡（全員への連絡）を取得する
 * GET /api/notices/today
 */
export const fetchTodayNotices = async (): Promise<Notice[]> => {
	const { notices } = await getJson<{ notices: Notice[] }>(
		"/api/notices/today",
		"連絡の取得に失敗しました",
	);
	return notices;
};

/**
 * 1人分の今日の予定を取得する（その人の画面で使う）
 * GET /api/members/{memberId}/schedule/today
 */
export const fetchMemberSchedule = async (
	memberId: string,
): Promise<MemberSchedule> =>
	getJson(
		`/api/members/${encodeURIComponent(memberId)}/schedule/today`,
		"予定の取得に失敗しました",
	);

/**
 * 1人分の、これまでの追加の連絡を取得する（その人の画面の「全体に送った連絡の履歴」）
 * GET /api/members/{memberId}/notices
 */
export const fetchMemberNotices = async (
	memberId: string,
): Promise<Notice[]> => {
	const { notices } = await getJson<{ notices: Notice[] }>(
		`/api/members/${encodeURIComponent(memberId)}/notices`,
		"連絡の取得に失敗しました",
	);
	return notices;
};

/**
 * 自分が全員に送った連絡を消す（その連絡への返答も一緒に消える）
 * DELETE /api/notices/{noticeId}
 * 自分の連絡でなければ 404
 */
export const deleteNotice = async (noticeId: string): Promise<void> =>
	sendJson(
		"DELETE",
		`/api/notices/${encodeURIComponent(noticeId)}`,
		undefined,
		"連絡を削除できませんでした",
	);

/**
 * ほかの人の連絡に返答する（一言や絵文字）。返答を足したあとの連絡を返す
 * POST /api/notices/{noticeId}/replies　本文：{ message: "了解です👍" }
 * 1〜15文字（絵文字は1つで1文字）。自分の連絡には返答できない（400）。返答は1つの連絡に1人1回（2回目は 409）
 */
export const replyToNotice = async (
	noticeId: string,
	message: string,
): Promise<Notice> =>
	sendJson(
		"POST",
		`/api/notices/${encodeURIComponent(noticeId)}/replies`,
		{ message },
		"返答を送れませんでした",
	);

/**
 * 自分の返答を消す。返答を消したあとの連絡を返す
 * DELETE /api/notices/{noticeId}/replies/{replyId}
 * 自分の返答でなければ 404
 */
export const deleteNoticeReply = async (
	noticeId: string,
	replyId: string,
): Promise<Notice> =>
	sendJson(
		"DELETE",
		`/api/notices/${encodeURIComponent(noticeId)}/replies/${encodeURIComponent(replyId)}`,
		undefined,
		"返答を消せませんでした",
	);

/**
 * 連絡を読んだことをバックエンドに知らせる（次からは「新着」の印が付かなくなる）
 * POST /api/notices/read　本文：{ noticeIds: ["n5", "n6"] }
 */
export const markNoticesRead = async (noticeIds: string[]): Promise<void> =>
	sendJson(
		"POST",
		"/api/notices/read",
		{ noticeIds },
		"既読にできませんでした",
	);

/**
 * 予定を見たことをバックエンドに知らせる（その人の今日の予定に、次からは「新着」の印が付かなくなる）
 * POST /api/schedules/seen　本文：{ memberIds: ["neko"] }
 * 本物のバックエンドでは、その予定がまた登録・変更されたら、もう一度「新着」にする
 */
export const markSchedulesSeen = async (memberIds: string[]): Promise<void> =>
	sendJson(
		"POST",
		"/api/schedules/seen",
		{ memberIds },
		"予定を見たことにできませんでした",
	);

// ---------------- 自分のスケホ ----------------

// どの日のスケホか（今日・明日）
export type ScheduleDay = "today" | "tomorrow";

// 自分の1日分のスケホ
export type MyDaySchedule = {
	date: string; // その日の日付（「2026-12-05」）
	isEntered: boolean; // もう入力したかどうか（まだなら「未」の印）
	hasDinner: boolean; // 寮で夕飯を食べるかどうか
	events: ScheduleEvent[]; // 予定（時刻の早い順）
};

/**
 * 自分の今日／明日のスケホを取得する
 * GET /api/me/schedule/{today|tomorrow}
 */
export const fetchMySchedule = async (
	day: ScheduleDay,
): Promise<MyDaySchedule> =>
	getJson(`/api/me/schedule/${day}`, "自分のスケホの取得に失敗しました");

/**
 * 自分の今日／明日のスケホを保存する（その日の予定と夕飯の有り／無しを、まるごと置き換える）
 * PUT /api/me/schedule/{today|tomorrow}　本文：{ hasDinner: true, events: [{ start: "06:30", title: "訓読会" }, …] }
 * 予定名が空・同じ時刻の予定が2つある などのときは 400 が返る
 */
export const saveMySchedule = async (
	day: ScheduleDay,
	events: ScheduleEvent[],
	hasDinner: boolean,
): Promise<MyDaySchedule> =>
	sendJson(
		"PUT",
		`/api/me/schedule/${day}`,
		{ hasDinner, events },
		"保存に失敗しました",
	);

/**
 * よく使う予定名（入力するときに、タップで入れられる候補）を取得する
 * GET /api/me/schedule/title-suggestions
 */
export const fetchTitleSuggestions = async (): Promise<string[]> => {
	const { titles } = await getJson<{ titles: string[] }>(
		"/api/me/schedule/title-suggestions",
		"予定名の候補の取得に失敗しました",
	);
	return titles;
};

/**
 * 自分がこれまでに送った追加の連絡を取得する（古い順）
 * GET /api/me/notices
 */
export const fetchMyNotices = async (): Promise<Notice[]> => {
	const { notices } = await getJson<{ notices: Notice[] }>(
		"/api/me/notices",
		"連絡の取得に失敗しました",
	);
	return notices;
};

/**
 * 全員に追加の連絡を送る（「今日のみんなの予定変更連絡」に出る）
 * POST /api/notices　本文：{ message: "今日は夕飯いりません！" }
 */
export const postNotice = async (message: string): Promise<Notice> =>
	sendJson("POST", "/api/notices", { message }, "送信に失敗しました");
