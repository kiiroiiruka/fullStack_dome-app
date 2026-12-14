//担当に関する API（バックエンドとの通信）
//
// ここでは本物のバックエンドと同じように fetch で通信する。
// バックエンドができるまでは、MSW（src/mocks/）が通信を途中で受け止めて、仮の返事を返している。
// バックエンドができたら MSW を止めるだけで、このファイルはそのまま使える。
import type { Gender } from "./auth";
import type { ManuscriptSection } from "./manuscript";

// 担当の種類（食当・司会）。米茶ポレなどは「その他の担当」（ExtraDuty）
export type DutyKind = "meal" | "host";

// 料理状況（notStarted：未着手 → done：完成）
export type MealStatus = "notStarted" | "done";

// その他の担当（米茶ポレなど）の作業状況（notStarted：未完了 → done：完了）
export type ExtraDutyStatus = "notStarted" | "done";

// 今日のその他の担当1つ分（設定ページの担当テンプレで「共有の有無」が ON のもの）
export type ExtraDuty = {
	id: string; // 担当テンプレの ID（米茶ポレは tea）
	title: string; // 担当の名前（例：米茶ポレ）
	assigneeNames: string[]; // 今日の担当者（担当順序から決まる。1日に何人でもいい。誰もいなければ空 ＝ 未定）
	assigneeIconUrl: string | null; // 担当者のアイコン（担当者が1人のときだけ。2人以上・未定・アイコンなしのときは null）
	assigneeGender: Gender | null; // 担当者の性別（担当者が1人のときだけ。アイコンの枠の色に使う）
	isMine: boolean; // 自分が今日の担当の1人かどうか
	status: ExtraDutyStatus; // 今日の作業状況
	rotation: string[] | null; // 担当順序が「順番」のときの並び（メンバー ID）。完了したら次の人を選ぶ。「曜日」「カレンダー」のときは null（日付で自動で変わる）
};

// 1つの担当の情報
export type DutyAssignment = {
	assigneeName: string | null; // 担当者の名前（まだ誰も担当していない日は null。画面では「未定」と出す）
	assigneeIconUrl: string | null; // 担当者のアイコン（未定・アイコンなしのときは null）
	assigneeGender: Gender | null; // 担当者の性別（未定のときは null。アイコンの枠の色に使う）
	isMine: boolean; // 自分が担当かどうか
	changeRequested: boolean; // 担当の人が「担当変更を求む」で、代わりの人を募集しているかどうか
	rotation: string[] | null; // 担当順序が「順番」のときの並び（メンバー ID）。終わったら次の人を選ぶ。「曜日」「カレンダー」・食当のときは null
};

// 今日の担当の情報（GET /api/duties/today の返事）
export type TodayDuty = {
	homeName: string; // ホーム名
	// 設定ページの「担当の共有」。OFF の担当は、担当ページにカードを出さない
	shareMeal: boolean; // 食当担当の共有
	shareHost: boolean; // 司会担当の共有
	meal: DutyAssignment & {
		status: MealStatus; // 料理状況
		dishName: string | null; // 今日の料理名（完成を報告したときに入れたもの。入れていなければ null）
		dinnerCount: number; // 今日寮で夕飯を食べる人数（ホームの全員から、今日のスケホで「夕飯を食べない」にした人を引いた数。入力していない人は食べる扱い）
	}; // 食当
	host: DutyAssignment; // 司会
	// 司会がする会の一覧（訓読会・祈祷会と、設定ページで作った司会テンプレ。今日の司会のボタンに出す）
	hostMeetings: { id: string; title: string }[];
	extraDuties: ExtraDuty[]; // その他の担当（米茶ポレなど。担当ページで食当・司会の下に並べる）
};

/**
 * 今日の担当（担当者の名前・自分が担当かどうか・料理状況）を取得する
 * GET /api/duties/today
 */
export const fetchTodayDuty = async (): Promise<TodayDuty> => {
	const response = await fetch("/api/duties/today");
	if (!response.ok) throw new Error("担当の確認に失敗しました");
	return (await response.json()) as TodayDuty;
};

/**
 * 今日の担当を、自分が代わりに引き受ける（担当が変わったことは、ホームの全員に報告される）
 * POST /api/duties/today/{kind}/take-over
 * 返事は、変わったあとの担当の情報
 */
export const takeOverDuty = async (kind: DutyKind): Promise<DutyAssignment> => {
	const response = await fetch(`/api/duties/today/${kind}/take-over`, {
		method: "POST",
	});
	if (!response.ok) throw new Error("担当の変更に失敗しました");
	return (await response.json()) as DutyAssignment;
};

/**
 * 担当変更を求める（代わりにやってくれる人を、ホームの全員に募集する）
 * POST /api/duties/today/{kind}/change-request
 * 自分が担当のときだけ使える。誰かが引き受けるまでは、自分が担当のまま
 * 返事は、変わったあとの担当の情報
 */
export const requestDutyChange = async (
	kind: DutyKind,
): Promise<DutyAssignment> => {
	const response = await fetch(`/api/duties/today/${kind}/change-request`, {
		method: "POST",
	});
	if (!response.ok) throw new Error("担当変更の依頼に失敗しました");
	return (await response.json()) as DutyAssignment;
};

/**
 * 担当変更の依頼を取り消す（募集をやめて、やっぱり自分でやる）
 * DELETE /api/duties/today/{kind}/change-request
 * 返事は、変わったあとの担当の情報
 */
export const cancelDutyChangeRequest = async (
	kind: DutyKind,
): Promise<DutyAssignment> => {
	const response = await fetch(`/api/duties/today/${kind}/change-request`, {
		method: "DELETE",
	});
	if (!response.ok) throw new Error("担当変更の依頼の取り消しに失敗しました");
	return (await response.json()) as DutyAssignment;
};

/**
 * 司会担当を、指定した人に渡す（会が終わったあとに、次の司会を決める）
 * POST /api/duties/host/hand-over
 * memberId はホームのメンバーの ID。渡したことは、ホームの全員に通知される
 * 返事は、変わったあとの司会の情報
 */
export const handOverHost = async (
	memberId: string,
): Promise<DutyAssignment> => {
	const response = await fetch("/api/duties/host/hand-over", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ memberId }),
	});
	if (!response.ok) throw new Error("司会担当の変更に失敗しました");
	return (await response.json()) as DutyAssignment;
};

/**
 * 今日の食当の料理状況を更新する
 * PUT /api/duties/today/meal/status
 * - 料理完成を報告するとき：status は "done"。dishName は料理名（料理名なしで報告するときは null）
 * - 報告を取り消すとき：status は "notStarted"（料理名も消える）
 */
export const updateMealStatus = async (
	status: MealStatus,
	dishName: string | null = null,
): Promise<void> => {
	const response = await fetch("/api/duties/today/meal/status", {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ status, dishName }),
	});
	if (!response.ok) throw new Error("料理状況の更新に失敗しました");
};

/**
 * 今日のその他の担当（米茶ポレなど）の作業状況を更新する（担当かどうかに関係なく、誰でも完了にできる）
 * PUT /api/duties/today/extra/{id}/status
 * - 完了にするとき：status は "done"
 * - 完了を取り消すとき：status は "notStarted"（担当順序が「順番」なら、渡した担当も完了した人に戻る）
 * - 担当順序が「順番」のときは、完了と一緒に次の担当の人の ID（nextMemberId）を送る
 */
export const updateExtraDutyStatus = async (
	id: string,
	status: ExtraDutyStatus,
	nextMemberId?: string,
): Promise<void> => {
	const response = await fetch(
		`/api/duties/today/extra/${encodeURIComponent(id)}/status`,
		{
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ status, nextMemberId }),
		},
	);
	if (!response.ok) throw new Error("作業状況の更新に失敗しました");
};

/**
 * 最近つくった料理名を取得する（料理完成を報告するときの候補に使う）
 * GET /api/meals/recent-dishes
 * 新しい順に並んでいる
 */
export const fetchRecentDishes = async (): Promise<string[]> => {
	const response = await fetch("/api/meals/recent-dishes");
	if (!response.ok) throw new Error("最近の料理名の取得に失敗しました");
	return ((await response.json()) as { dishes: string[] }).dishes;
};

// 担当表の1日分（カレンダーに表示する）
export type DutyScheduleDay = {
	date: string; // 日付（例：2026-12-05）
	assigneeName: string | null; // その日の担当者の名前（誰も入っていなければ null）
	isMine: boolean; // 自分が担当の日かどうか
};

/**
 * 1か月分の担当表を取得する（カレンダーに表示する）
 * GET /api/duties/{kind}/schedule?month=2026-12
 * month は「年-月」。担当者が決まっていない日は含まれない
 */
export const fetchDutySchedule = async (
	kind: DutyKind,
	year: number,
	month: number, // 1〜12
): Promise<DutyScheduleDay[]> => {
	const monthParam = `${year}-${String(month).padStart(2, "0")}`;
	const response = await fetch(
		`/api/duties/${kind}/schedule?month=${monthParam}`,
	);
	if (!response.ok) throw new Error("担当表の取得に失敗しました");
	return ((await response.json()) as { days: DutyScheduleDay[] }).days;
};

/**
 * 担当表を今編集している人を取得する（同時に編集できないようにするため）
 * GET /api/duties/{kind}/schedule/editor
 * 誰も編集していなければ null
 */
export const fetchDutyScheduleEditor = async (
	kind: DutyKind,
): Promise<string | null> => {
	const response = await fetch(`/api/duties/${kind}/schedule/editor`);
	if (!response.ok) throw new Error("編集している人の確認に失敗しました");
	return ((await response.json()) as { editorName: string | null }).editorName;
};

/**
 * その他の担当の作業内容を取得する（「作業内容を見る」の画面に出す、担当の名前と項目）
 * GET /api/duties/extra/{id}/work-guide
 * 項目の形は、司会の原稿と同じ（名前・文・画像・タイマー）
 */
export const fetchWorkGuide = async (
	id: string,
): Promise<{ title: string; sections: ManuscriptSection[] }> => {
	const response = await fetch(
		`/api/duties/extra/${encodeURIComponent(id)}/work-guide`,
	);
	if (!response.ok) throw new Error("作業内容の取得に失敗しました");
	return (await response.json()) as {
		title: string;
		sections: ManuscriptSection[];
	};
};
