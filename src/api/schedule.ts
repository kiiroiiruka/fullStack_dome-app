//スケホに関する API（バックエンドとの通信）
//
// 担当の API（duty.ts）と同じく、本物のバックエンドと同じように fetch で通信する。
// バックエンドができるまでは、MSW（src/mocks/）が仮の返事を返している。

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
	hasDinner: boolean; // 寮で夕飯を食べるかどうか（食当が人数を把握するのに使う）
	isNew: boolean; // 今日の予定が新しく登録・変更されて、自分がまだ見ていないかどうか（「新着」の印。見たかどうかは人ごとにバックエンドが覚える）
	isEdited: boolean; // 今日の予定が当日に一部変更されたかどうか（「※一部編集」の印）
	events: ScheduleEvent[]; // 今日の予定（時刻の早い順）
};

// 連絡への返答1つ分
export type NoticeReply = {
	memberName: string; // 返答した人の名前
};

// 全員への追加の連絡1つ分
export type Notice = {
	id: string;
	memberId: string; // 連絡した人の ID
	memberName: string; // 連絡した人の名前
	iconUrl: string | null; // 連絡した人のアイコン画像の URL
	postedAt: string; // 連絡した日時（ISO 形式。例：2026-12-05T10:30:00.000Z）
	message: string; // 連絡の内容
	replies: NoticeReply[]; // この連絡への返答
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
export const fetchScheduleMenuBadges =
	async (): Promise<ScheduleMenuBadges> => {
		const response = await fetch("/api/schedules/menu-badges");
		if (!response.ok) throw new Error("新着の件数の取得に失敗しました");
		return (await response.json()) as ScheduleMenuBadges;
	};

/**
 * 今日のみんなの予定を取得する
 * GET /api/schedules/today
 */
export const fetchTodaySchedules = async (): Promise<MemberSchedule[]> => {
	const response = await fetch("/api/schedules/today");
	if (!response.ok) throw new Error("今日の予定の取得に失敗しました");
	return ((await response.json()) as { members: MemberSchedule[] }).members;
};

/**
 * 今日の追加の連絡（全員への連絡）を取得する
 * GET /api/notices/today
 */
export const fetchTodayNotices = async (): Promise<Notice[]> => {
	const response = await fetch("/api/notices/today");
	if (!response.ok) throw new Error("連絡の取得に失敗しました");
	return ((await response.json()) as { notices: Notice[] }).notices;
};

/**
 * 1人分の今日の予定を取得する（その人の画面で使う）
 * GET /api/members/{memberId}/schedule/today
 */
export const fetchMemberSchedule = async (
	memberId: string,
): Promise<MemberSchedule> => {
	const response = await fetch(
		`/api/members/${encodeURIComponent(memberId)}/schedule/today`,
	);
	if (!response.ok) throw new Error("予定の取得に失敗しました");
	return (await response.json()) as MemberSchedule;
};

/**
 * 1人分の、これまでの追加の連絡を取得する（その人の画面の「追加の連絡履歴」）
 * GET /api/members/{memberId}/notices
 */
export const fetchMemberNotices = async (
	memberId: string,
): Promise<Notice[]> => {
	const response = await fetch(
		`/api/members/${encodeURIComponent(memberId)}/notices`,
	);
	if (!response.ok) throw new Error("連絡の取得に失敗しました");
	return ((await response.json()) as { notices: Notice[] }).notices;
};

/**
 * 連絡を読んだことをバックエンドに知らせる（次からは「新着」の印が付かなくなる）
 * POST /api/notices/read　本文：{ noticeIds: ["n5", "n6"] }
 */
export const markNoticesRead = async (noticeIds: string[]): Promise<void> => {
	const response = await fetch("/api/notices/read", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ noticeIds }),
	});
	if (!response.ok) throw new Error("既読にできませんでした");
};

/**
 * 予定を見たことをバックエンドに知らせる（その人の今日の予定に、次からは「新着」の印が付かなくなる）
 * POST /api/schedules/seen　本文：{ memberIds: ["neko"] }
 * 本物のバックエンドでは、その予定がまた登録・変更されたら、もう一度「新着」にする
 */
export const markSchedulesSeen = async (memberIds: string[]): Promise<void> => {
	const response = await fetch("/api/schedules/seen", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ memberIds }),
	});
	if (!response.ok) throw new Error("予定を見たことにできませんでした");
};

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
): Promise<MyDaySchedule> => {
	const response = await fetch(`/api/me/schedule/${day}`);
	if (!response.ok) throw new Error("自分のスケホの取得に失敗しました");
	return (await response.json()) as MyDaySchedule;
};

/**
 * 自分の今日／明日のスケホを保存する（その日の予定と夕飯の有り／無しを、まるごと置き換える）
 * PUT /api/me/schedule/{today|tomorrow}　本文：{ hasDinner: true, events: [{ start: "06:30", title: "訓読会" }, …] }
 * 予定名が空・同じ時刻の予定が2つある などのときは 400 が返る
 */
export const saveMySchedule = async (
	day: ScheduleDay,
	events: ScheduleEvent[],
	hasDinner: boolean,
): Promise<MyDaySchedule> => {
	const response = await fetch(`/api/me/schedule/${day}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ hasDinner, events }),
	});
	if (!response.ok) {
		const body = (await response.json().catch(() => null)) as {
			message?: string;
		} | null;
		throw new Error(body?.message ?? "保存に失敗しました");
	}
	return (await response.json()) as MyDaySchedule;
};

/**
 * よく使う予定名（入力するときに、タップで入れられる候補）を取得する
 * GET /api/me/schedule/title-suggestions
 */
export const fetchTitleSuggestions = async (): Promise<string[]> => {
	const response = await fetch("/api/me/schedule/title-suggestions");
	if (!response.ok) throw new Error("予定名の候補の取得に失敗しました");
	return ((await response.json()) as { titles: string[] }).titles;
};

/**
 * 自分がこれまでに送った追加の連絡を取得する（古い順）
 * GET /api/me/notices
 */
export const fetchMyNotices = async (): Promise<Notice[]> => {
	const response = await fetch("/api/me/notices");
	if (!response.ok) throw new Error("連絡の取得に失敗しました");
	return ((await response.json()) as { notices: Notice[] }).notices;
};

/**
 * 全員に追加の連絡を送る（「今日の追加の連絡集」に出る）
 * POST /api/notices　本文：{ message: "今日は夕飯いりません！" }
 */
export const postNotice = async (message: string): Promise<Notice> => {
	const response = await fetch("/api/notices", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ message }),
	});
	if (!response.ok) {
		const body = (await response.json().catch(() => null)) as {
			message?: string;
		} | null;
		throw new Error(body?.message ?? "送信に失敗しました");
	}
	return (await response.json()) as Notice;
};
