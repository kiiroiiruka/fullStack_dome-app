//司会テンプレの仮のバックエンドの返事（MSW のハンドラー）
//
// 保存は代表者だけができる（ほかの人は 403）。
// 訓読会・祈祷会（最初からあるテンプレ）は、名前を変えられない。
import { delay, HttpResponse, http } from "msw";
import {
	type AssignmentRule,
	type HostTemplate,
	type HostTemplateChanges,
	MAX_SECTION_BODY_LENGTH,
	MAX_SECTION_TITLE_LENGTH,
	MAX_TEMPLATE_TITLE_LENGTH,
} from "@/api/hostTemplate";
import type { Member } from "@/api/member";
import { readDb, writeDb } from "../db";
import { errorJson, readBody } from "../utils";
import { forbidUnlessRepresentative, isRepresentative } from "./settings";

const MODES: AssignmentRule["mode"][] = ["weekday", "rotation", "calendar"];

// 送られてきた担当順序が正しいか（メンバー ID はホームのメンバーだけ）
const isRule = (
	value: unknown,
	memberIds: string[],
): value is AssignmentRule => {
	if (typeof value !== "object" || value === null) return false;
	const rule = value as Partial<AssignmentRule>;
	const isIds = (ids: unknown) =>
		Array.isArray(ids) && ids.every((id) => memberIds.includes(id));
	return (
		MODES.includes(rule.mode as AssignmentRule["mode"]) &&
		Array.isArray(rule.weekdays) &&
		rule.weekdays.length === 7 &&
		rule.weekdays.every(isIds) &&
		isIds(rule.rotation)
	);
};

// 送られてきた原稿の項目が正しいか
const isSections = (value: unknown): value is HostTemplate["sections"] =>
	Array.isArray(value) &&
	value.every(
		(section) =>
			typeof section?.id === "string" &&
			typeof section.title === "string" &&
			section.title.trim() !== "" &&
			section.title.length <= MAX_SECTION_TITLE_LENGTH &&
			typeof section.body === "string" &&
			section.body.length <= MAX_SECTION_BODY_LENGTH,
	);

export const hostTemplateHandlers = [
	// 司会テンプレ1つ分と、担当にできるメンバー
	http.get("/api/settings/host-templates/:id", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const template = db.hostTemplateDetails[String(params.id)];
		if (!template) return errorJson("テンプレが見つかりません", 404);
		const members: Member[] = db.settings.members.map(
			({ memberId, name, iconUrl }) => ({ memberId, name, iconUrl }),
		);
		return HttpResponse.json({
			template,
			members,
			canEdit: isRepresentative(db),
		});
	}),

	// 司会テンプレを保存する
	http.put("/api/settings/host-templates/:id", async ({ params, request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const id = String(params.id);
		const template = db.hostTemplateDetails[id];
		if (!template) return errorJson("テンプレが見つかりません", 404);
		const body = await readBody<HostTemplateChanges>(request);
		const memberIds = db.settings.members.map((m) => m.memberId);
		if (!isRule(body.rule, memberIds)) {
			return errorJson("担当順序が正しくありません", 400);
		}
		if (!isSections(body.sections)) {
			return errorJson(
				`原稿の項目は、名前を1〜${MAX_SECTION_TITLE_LENGTH}文字、文を${MAX_SECTION_BODY_LENGTH}文字までにしてください`,
				400,
			);
		}
		if (typeof body.shareManuscript !== "boolean") {
			return errorJson("原稿の共有は true か false にしてください", 400);
		}
		// 自分で作ったテンプレだけ、名前を変えられる
		if (!template.isBuiltIn) {
			const title = typeof body.title === "string" ? body.title.trim() : "";
			if (title === "" || title.length > MAX_TEMPLATE_TITLE_LENGTH) {
				return errorJson(
					`テンプレの名前は1〜${MAX_TEMPLATE_TITLE_LENGTH}文字にしてください`,
					400,
				);
			}
			template.title = title;
			// 設定ページの一覧の名前もそろえる
			const summary = db.settings.hostTemplates.find((t) => t.id === id);
			if (summary) summary.title = title;
		}
		template.rule = body.rule;
		template.sections = body.sections.map(({ id, title, body }) => ({
			id,
			title: title.trim(),
			body,
		}));
		template.shareManuscript = body.shareManuscript;
		writeDb(db);
		return HttpResponse.json<HostTemplate>(template);
	}),
];
