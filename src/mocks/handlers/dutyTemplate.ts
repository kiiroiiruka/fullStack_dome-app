//担当テンプレ（米茶ポレなど「その他の担当」）の仮のバックエンドの返事（MSW のハンドラー）
//
// 保存は代表者だけができる（ほかの人は 403）。
// 今の担当者は、担当順序から決める（currentAssigneeIds）。担当ページの返事でも使う。
import { delay, HttpResponse, http } from "msw";
import type { AssignmentRule } from "@/api/assignment";
import {
	type DutyTemplate,
	type DutyTemplateChanges,
	MAX_DUTY_TITLE_LENGTH,
} from "@/api/dutyTemplate";
import { toDateKey } from "@/utils/time";
import { type MockDb, readDb } from "../db";
import {
	errorJson,
	forbidUnlessRepresentative,
	homeMemberOf,
	isRepresentative,
	readBody,
	saveOrFail,
} from "../utils";
import { isRule, isSections, SECTIONS_ERROR, toSections } from "./hostTemplate";

// 今の担当者のメンバー ID（担当順序から決める。誰もいなければ空）
// - 曜日：今日の曜日に選ばれている人（日付が変わると、自動で変わる）
// - カレンダー：今日の日付に入っている人（日付が変わると、自動で変わる）
// - 順番：今の担当の人（rotationHolders。日付では進まず、担当が終わったときに次の人を選んで渡す。まだ誰にも渡していなければ並びの最初の人）
// key は rotationHolders の名前（"host"：司会、ほかは担当テンプレの ID）
export const currentAssigneeIds = (
	db: MockDb,
	key: string,
	rule: AssignmentRule,
	today = new Date(),
): string[] => {
	if (rule.mode === "weekday") {
		const index = (today.getDay() + 6) % 7; // getDay は 0：日 〜 6：土。並びは 0：月 〜 6：日
		return rule.weekdays[index] ?? [];
	}
	if (rule.mode === "rotation") {
		const holder = db.rotationHolders[key] ?? rule.rotation[0];
		return holder ? [holder] : [];
	}
	if (rule.mode === "calendar") {
		return rule.calendarDays?.[toDateKey(today)] ?? [];
	}
	return [];
};

// メンバー ID → 名前（ホームにいない人は出さない）
export const memberNames = (db: MockDb, ids: string[]): string[] =>
	ids.flatMap((id) => {
		const member = db.settings.members.find((m) => m.memberId === id);
		return member ? [member.name] : [];
	});

// 送られてきた中身を確かめる（正しくなければ 400・409 の返事、正しければ整えた中身）
const checkChanges = (
	db: MockDb,
	body: Partial<DutyTemplateChanges>,
	id: string | null,
) => {
	const title = typeof body.title === "string" ? body.title.trim() : "";
	if (title === "" || title.length > MAX_DUTY_TITLE_LENGTH) {
		return errorJson(
			`担当の名前は1〜${MAX_DUTY_TITLE_LENGTH}文字にしてください`,
			400,
		);
	}
	const sameName = Object.values(db.dutyTemplateDetails).some(
		(t) => t.title === title && t.id !== id,
	);
	if (sameName || title === "食当" || title === "司会") {
		return errorJson(`「${title}」という名前の担当はもうあります`, 409);
	}
	const memberIds = db.settings.members.map((m) => m.memberId);
	if (!isRule(body.rule, memberIds)) {
		return errorJson("担当順序が正しくありません", 400);
	}
	if (!isSections(body.sections)) {
		return errorJson(SECTIONS_ERROR, 400);
	}
	if (typeof body.shared !== "boolean") {
		return errorJson("共有の有無は true か false にしてください", 400);
	}
	return {
		title,
		rule: body.rule,
		sections: toSections(body.sections),
		shared: body.shared,
	};
};

export const dutyTemplateHandlers = [
	// 担当テンプレ1つ分と、担当にできるメンバー
	http.get("/api/settings/duty-templates/:id", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const template = db.dutyTemplateDetails[String(params.id)];
		if (!template) return errorJson("担当テンプレが見つかりません", 404);
		return HttpResponse.json({
			template,
			members: db.settings.members.map((member) => homeMemberOf(db, member)),
			canEdit: isRepresentative(db),
		});
	}),

	// 担当テンプレを新しく作る
	http.post("/api/settings/duty-templates", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const checked = checkChanges(
			db,
			await readBody<DutyTemplateChanges>(request),
			null,
		);
		if (checked instanceof Response) return checked;
		const template: DutyTemplate = { id: `dt-${Date.now()}`, ...checked };
		db.dutyTemplateDetails[template.id] = template;
		const failed = saveOrFail(db);
		if (failed) return failed;
		return HttpResponse.json<DutyTemplate>(template, { status: 201 });
	}),

	// 担当テンプレを保存する
	http.put("/api/settings/duty-templates/:id", async ({ params, request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const id = String(params.id);
		if (!db.dutyTemplateDetails[id]) {
			return errorJson("担当テンプレが見つかりません", 404);
		}
		const checked = checkChanges(
			db,
			await readBody<DutyTemplateChanges>(request),
			id,
		);
		if (checked instanceof Response) return checked;
		const template: DutyTemplate = { id, ...checked };
		db.dutyTemplateDetails[id] = template;
		const failed = saveOrFail(db);
		if (failed) return failed;
		return HttpResponse.json<DutyTemplate>(template);
	}),
];
