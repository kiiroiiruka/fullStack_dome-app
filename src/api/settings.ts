//設定ページに関する API（バックエンドとの通信）
//
// 設定ページは「個人アカウント設定」「ホームの設定」「通知設定」の3つに分かれる。
// ホームの設定は、代表者だけが変更できる（canEditHome が false の人には、見るだけにする）。
import { getJson, sendJson } from "./client";

// 代表権限（ホームの設定を誰が変えられるか）
// representativeOnly：代表者だけ全部 / membersAll：メンバーの設定だけ全員 / temporaryAll：一時メンバーの設定だけ全員
export type HomeAuthority =
	| "representativeOnly"
	| "membersAll"
	| "temporaryAll";

// 通知のタイミング（fixedTime：毎日同じ時刻 / beforeMinutes：担当の何分前）
export type NotificationTiming = "fixedTime" | "beforeMinutes";

// 自分のアカウント
export type Profile = {
	name: string; // 名前
	userId: string; // ユーザー ID（招待するときに使う）
	iconUrl: string | null; // アイコン画像の URL（なければ null）
	role: string; // 役職（例：大宮ホーム（代表））
	gender: string; // 性別
	age: number | null; // 年齢（入れていなければ null）
	bio: string; // 自己紹介
};

// ホームのメンバー1人分
export type HomeMember = {
	memberId: string;
	name: string;
	iconUrl: string | null;
	isRepresentative: boolean; // 代表者かどうか
	isTemporary: boolean; // 一時メンバーかどうか
	canEditPublic: boolean; // 公的予定を編集できるかどうか（代表者はいつも true）
};

// 自分で作った司会テンプレ（「その他の司会テンプレ」）1つ分
export type HostTemplateSummary = { id: string; title: string };

// 担当テンプレ（米茶ポレなど、担当ページに出すカード）1つ分
export type DutyTemplateSummary = {
	id: string;
	title: string;
	shared: boolean; // 担当ページに出すかどうか（共有の有無）
};

// 通知設定
export type NotificationSettings = {
	enabled: boolean; // 通知の ON/OFF
	perDuty: boolean; // 食当や司会の日は、個別に通知が来るようにする
	timing: NotificationTiming;
	time: string; // 毎日同じ時刻に通知するときの時刻（例：07:00）
	minutesBefore: number; // 何分前に通知するか
};

// 設定ページの中身（GET /api/settings の返事）
export type Settings = {
	profile: Profile;
	canEditHome: boolean; // 自分がホームの設定を変えられるか（代表者なら true）
	isRepresentative: boolean; // 自分が代表者かどうか
	home: {
		name: string; // ホーム名
		homeId: string; // ホーム ID
		contactEmail: string; // 代表者のアカウント紛失時の連絡先
		shareMeal: boolean; // 食当担当の共有
		shareHost: boolean; // 司会担当の共有
		authority: HomeAuthority; // 代表権限
	};
	members: HomeMember[];
	hostTemplates: HostTemplateSummary[];
	dutyTemplates: DutyTemplateSummary[];
	notification: NotificationSettings;
};

// ホームの設定のうち、まとめて変えられるもの
export type HomeChanges = Partial<
	Pick<
		Settings["home"],
		"name" | "homeId" | "shareMeal" | "shareHost" | "authority"
	>
>;

/**
 * 設定ページの中身を取得する
 * GET /api/settings
 */
export const fetchSettings = async (): Promise<Settings> =>
	getJson("/api/settings", "設定の読み込みに失敗しました");

/**
 * ホームの設定を変える（代表者だけ。送ったものだけ変わる）
 * PUT /api/settings/home　本文：{ shareMeal: false } など
 */
export const updateHome = async (
	changes: HomeChanges,
): Promise<Settings["home"]> =>
	sendJson("PUT", "/api/settings/home", changes, "設定の変更に失敗しました");

/**
 * メンバーが公的予定を編集できるかを変える（代表者だけ。代表者自身は OFF にできない）
 * PUT /api/settings/members/{memberId}　本文：{ canEditPublic: true }
 */
export const updateMemberPublicEdit = async (
	memberId: string,
	canEditPublic: boolean,
): Promise<HomeMember> =>
	sendJson(
		"PUT",
		`/api/settings/members/${encodeURIComponent(memberId)}`,
		{ canEditPublic },
		"編集権限の変更に失敗しました",
	);

/**
 * メンバーを招待する（一時メンバーのときは、滞在期間も送る）
 * POST /api/settings/invitations　本文：{ userId, startDate?, endDate? }
 */
export const inviteMember = async (
	userId: string,
	stay?: { startDate: string; endDate: string },
): Promise<void> =>
	sendJson(
		"POST",
		"/api/settings/invitations",
		{ userId, ...stay },
		"招待に失敗しました",
	);

/**
 * 担当テンプレの「共有の有無」を変える
 * PUT /api/settings/duty-templates/{id}　本文：{ shared: true }
 */
export const updateDutyTemplateShared = async (
	id: string,
	shared: boolean,
): Promise<DutyTemplateSummary> =>
	sendJson(
		"PUT",
		`/api/settings/duty-templates/${encodeURIComponent(id)}`,
		{ shared },
		"共有の変更に失敗しました",
	);

/**
 * テンプレを削除する（kind：host は司会テンプレ、duty は担当テンプレ）
 * DELETE /api/settings/{host|duty}-templates/{id}
 */
export const deleteTemplate = async (
	kind: "host" | "duty",
	id: string,
): Promise<void> =>
	sendJson(
		"DELETE",
		`/api/settings/${kind}-templates/${encodeURIComponent(id)}`,
		undefined,
		"テンプレの削除に失敗しました",
	);

/**
 * 代表者を交代する（交代する人は、先にホームのメンバーになっている必要がある）
 * POST /api/settings/representative　本文：{ userId }
 */
export const transferRepresentative = async (userId: string): Promise<void> =>
	sendJson(
		"POST",
		"/api/settings/representative",
		{ userId },
		"代表者の交代に失敗しました",
	);

/**
 * ホームを抜ける（代表者は抜けられない）
 * POST /api/settings/leave
 */
export const leaveHome = async (): Promise<void> =>
	sendJson(
		"POST",
		"/api/settings/leave",
		undefined,
		"ホームを抜けられませんでした",
	);

/**
 * ホームを削除する（代表者だけ。メンバーはホームに所属していない状態に戻る）
 * DELETE /api/settings/home
 */
export const deleteHome = async (): Promise<void> =>
	sendJson(
		"DELETE",
		"/api/settings/home",
		undefined,
		"ホームの削除に失敗しました",
	);

/**
 * 通知設定を変える（送ったものだけ変わる）
 * PUT /api/settings/notification
 */
export const updateNotification = async (
	changes: Partial<NotificationSettings>,
): Promise<NotificationSettings> =>
	sendJson(
		"PUT",
		"/api/settings/notification",
		changes,
		"通知設定の変更に失敗しました",
	);
