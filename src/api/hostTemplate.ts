//司会テンプレ（訓読会・祈祷会・自分で作った会）の API（バックエンドとの通信）
//
// テンプレは「担当順序（誰がいつ司会をするか）」と「原稿（会の進め方）」でできている。
// 訓読会・祈祷会は最初からあるテンプレで、名前は変えられない（isBuiltIn が true）。
// 変えられるのは代表者だけ（ほかの人が保存しようとすると 403 が返る）。
import { getJson, sendJson } from "./client";
import type { Member } from "./member";

// 担当の決め方
// weekday：曜日ごとに担当を決める / rotation：人の順番で回す / calendar：カレンダーで日にちごとに決める
export type AssignmentMode = "weekday" | "rotation" | "calendar";

// 担当順序（決め方を切り替えても、ほかの決め方の中身は消さずに持っておく）
export type AssignmentRule = {
	mode: AssignmentMode;
	weekdays: string[][]; // 曜日ごとの担当のメンバー ID（0：月 〜 6：日。1日に何人でもいい）
	rotation: string[]; // 順番で回すときのメンバー ID の並び
};

// 原稿の項目1つ分（黙祷・家庭盟誓など）
export type ManuscriptSection = {
	id: string;
	title: string; // 項目の名前
	body: string; // 司会が読む文
};

// 司会テンプレ1つ分
export type HostTemplate = {
	id: string;
	title: string; // テンプレの名前（訓読会・祈祷会・自分で付けた名前）
	isBuiltIn: boolean; // 最初からあるテンプレか（名前を変えられない・削除できない）
	rule: AssignmentRule;
	sections: ManuscriptSection[];
	shareManuscript: boolean; // 会の最中に通信を申し込んだメンバーにも、原稿を見せるか
};

// 保存するときに送るもの
export type HostTemplateChanges = Pick<
	HostTemplate,
	"title" | "rule" | "sections" | "shareManuscript"
>;

// 原稿の項目の名前・文の最大の長さ
export const MAX_SECTION_TITLE_LENGTH = 20;
export const MAX_SECTION_BODY_LENGTH = 1000;
export const MAX_TEMPLATE_TITLE_LENGTH = 15;

/**
 * 司会テンプレ1つ分と、担当にできるホームのメンバーを取得する
 * GET /api/settings/host-templates/{id}
 * canEdit は、自分がこのテンプレを変えられるか（代表者なら true）
 */
export const fetchHostTemplate = async (
	id: string,
): Promise<{ template: HostTemplate; members: Member[]; canEdit: boolean }> =>
	getJson(
		`/api/settings/host-templates/${encodeURIComponent(id)}`,
		"テンプレの読み込みに失敗しました",
	);

/**
 * 司会テンプレを保存する（代表者だけ）
 * PUT /api/settings/host-templates/{id}
 */
export const saveHostTemplate = async (
	id: string,
	changes: HostTemplateChanges,
): Promise<HostTemplate> =>
	sendJson(
		"PUT",
		`/api/settings/host-templates/${encodeURIComponent(id)}`,
		changes,
		"テンプレの保存に失敗しました",
	);

/**
 * 司会テンプレを新しく作る（代表者だけ。「その他の司会テンプレを作る」）
 * POST /api/settings/host-templates
 * 同じ名前のテンプレがもうあるときは 409 が返る
 */
export const createHostTemplate = async (
	changes: HostTemplateChanges,
): Promise<HostTemplate> =>
	sendJson(
		"POST",
		"/api/settings/host-templates",
		changes,
		"テンプレの作成に失敗しました",
	);
