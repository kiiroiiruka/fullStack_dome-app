//担当テンプレ（米茶ポレなど「その他の担当」）の API（バックエンドとの通信）
//
// 担当テンプレは「名前」「担当順序（誰がいつ担当か）」「作業内容の画像」「共有の有無」でできている。
// 共有の有無が ON のものだけ、担当ページにカードとして出る。
// 米茶ポレは最初から入っている担当テンプレ（削除もできる）。
// 変えられるのは代表者だけ（ほかの人が保存しようとすると 403 が返る）。
import { getJson, sendJson } from "./client";
import type { WorkImage } from "./duty";
import type { AssignmentRule } from "./hostTemplate";
import type { Member } from "./member";

// 担当テンプレ1つ分
export type DutyTemplate = {
	id: string;
	title: string; // 担当の名前（例：米茶ポレ）
	rule: AssignmentRule; // 担当順序
	workImages: WorkImage[]; // 作業内容の画像（「作業内容を見る」で上から順に出す）
	shared: boolean; // 担当ページに出すかどうか（共有の有無）
};

// 保存するときに送るもの
export type DutyTemplateChanges = Omit<DutyTemplate, "id">;

// 名前・画像の説明の最大の長さと、画像の最大の枚数
export const MAX_DUTY_TITLE_LENGTH = 10;
export const MAX_CAPTION_LENGTH = 40;
export const MAX_WORK_IMAGES = 10;

/**
 * 担当テンプレ1つ分と、担当にできるホームのメンバーを取得する
 * GET /api/settings/duty-templates/{id}
 * canEdit は、自分がこのテンプレを変えられるか（代表者なら true）
 */
export const fetchDutyTemplate = async (
	id: string,
): Promise<{ template: DutyTemplate; members: Member[]; canEdit: boolean }> =>
	getJson(
		`/api/settings/duty-templates/${encodeURIComponent(id)}`,
		"担当テンプレの読み込みに失敗しました",
	);

/**
 * 担当テンプレを新しく作る（代表者だけ。「その他の担当を作る」）
 * POST /api/settings/duty-templates
 * 同じ名前の担当テンプレがもうあるときは 409 が返る
 */
export const createDutyTemplate = async (
	changes: DutyTemplateChanges,
): Promise<DutyTemplate> =>
	sendJson(
		"POST",
		"/api/settings/duty-templates",
		changes,
		"担当テンプレの作成に失敗しました",
	);

/**
 * 担当テンプレを保存する（代表者だけ）
 * PUT /api/settings/duty-templates/{id}
 */
export const saveDutyTemplate = async (
	id: string,
	changes: DutyTemplateChanges,
): Promise<DutyTemplate> =>
	sendJson(
		"PUT",
		`/api/settings/duty-templates/${encodeURIComponent(id)}`,
		changes,
		"担当テンプレの保存に失敗しました",
	);
