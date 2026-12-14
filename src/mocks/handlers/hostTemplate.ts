//司会テンプレの仮のバックエンドの返事（MSW のハンドラー）
//
// 保存は代表者だけができる（ほかの人は 403）。
// 訓読会・祈祷会（最初からあるテンプレ）は、名前を変えられない。
import { delay, HttpResponse, http } from "msw";
import type { AssignmentRule } from "@/api/assignment";
import {
	type HostTemplate,
	type HostTemplateChanges,
	MAX_TEMPLATE_TITLE_LENGTH,
} from "@/api/hostTemplate";
import {
	MAX_IMAGE_URL_LENGTH,
	MAX_SECTION_BODY_LENGTH,
	MAX_SECTION_TIMERS,
	MAX_SECTION_TITLE_LENGTH,
	MAX_TIMER_MINUTES,
	type ManuscriptSection,
} from "@/api/manuscript";
import { type MockDb, readDb } from "../db";
import {
	errorJson,
	forbidUnlessRepresentative,
	homeMemberOf,
	isRepresentative,
	readBody,
	saveOrFail,
} from "../utils";

const MODES: AssignmentRule["mode"][] = ["weekday", "rotation", "calendar"];

// 送られてきた担当順序が正しいか（メンバー ID はホームのメンバーだけ）
export const isRule = (
	value: unknown,
	memberIds: string[],
): value is AssignmentRule => {
	if (typeof value !== "object" || value === null) return false;
	const rule = value as Partial<AssignmentRule>;
	const isIds = (ids: unknown) =>
		Array.isArray(ids) && ids.every((id) => memberIds.includes(id));
	// カレンダーの日にちごとの担当（なくてもいい。日付は「2026-12-05」の形）
	const isCalendarDays = (days: unknown) =>
		days === undefined ||
		(typeof days === "object" &&
			days !== null &&
			!Array.isArray(days) &&
			Object.entries(days).every(
				([date, ids]) => /^\d{4}-\d{2}-\d{2}$/.test(date) && isIds(ids),
			));
	return (
		MODES.includes(rule.mode as AssignmentRule["mode"]) &&
		Array.isArray(rule.weekdays) &&
		rule.weekdays.length === 7 &&
		rule.weekdays.every(isIds) &&
		isIds(rule.rotation) &&
		(rule.calendarBy === undefined ||
			rule.calendarBy === "self" ||
			rule.calendarBy === "settings") &&
		isCalendarDays(rule.calendarDays)
	);
};

// 送られてきた原稿の項目が正しいか（司会の原稿と、担当テンプレの作業内容で使う）
export const isSections = (value: unknown): value is ManuscriptSection[] =>
	Array.isArray(value) &&
	value.every(
		(section) =>
			typeof section?.id === "string" &&
			typeof section.title === "string" &&
			section.title.trim() !== "" &&
			section.title.length <= MAX_SECTION_TITLE_LENGTH &&
			typeof section.body === "string" &&
			section.body.length <= MAX_SECTION_BODY_LENGTH &&
			isImageUrl(section.imageUrl) &&
			isTimers(section.timers),
	);

// 送られてきた画像が正しいか（なくてもいい。あるときは大きすぎないこと）
const isImageUrl = (value: unknown) =>
	value === undefined ||
	value === null ||
	(typeof value === "string" &&
		value !== "" &&
		value.length <= MAX_IMAGE_URL_LENGTH);

// 送られてきた原稿の項目を整える（名前の前後の空白を消し、画像・タイマーがなければ空にする）
export const toSections = (
	sections: ManuscriptSection[],
): ManuscriptSection[] =>
	sections.map(({ id, title, body, imageUrl, timers }) => ({
		id,
		title: title.trim(),
		body,
		imageUrl: imageUrl ?? null,
		timers: timers ?? [],
	}));

// 原稿の項目が正しくないときのメッセージ
export const SECTIONS_ERROR = `項目は、名前を1〜${MAX_SECTION_TITLE_LENGTH}文字、文を${MAX_SECTION_BODY_LENGTH}文字、画像を1枚、タイマーを1〜${MAX_TIMER_MINUTES}分で${MAX_SECTION_TIMERS}つまでにしてください`;

// 送られてきたタイマーが正しいか（なくてもいい。1〜60 分の整数を3つまで）
const isTimers = (value: unknown) =>
	value === undefined ||
	(Array.isArray(value) &&
		value.length <= MAX_SECTION_TIMERS &&
		value.every(
			(minutes) =>
				Number.isInteger(minutes) &&
				minutes >= 1 &&
				minutes <= MAX_TIMER_MINUTES,
		));

// 送られてきた中身を確かめる（正しくなければ 400・409 の返事、正しければ整えた中身）
// template は今のテンプレ（新しく作るときは null）。最初からあるテンプレのときは、名前（title）は null にする
const checkChanges = (
	db: MockDb,
	body: Partial<HostTemplateChanges>,
	template: HostTemplate | null,
) => {
	const memberIds = db.settings.members.map((m) => m.memberId);
	if (!isRule(body.rule, memberIds)) {
		return errorJson("担当順序が正しくありません", 400);
	}
	if (!isSections(body.sections)) {
		return errorJson(SECTIONS_ERROR, 400);
	}
	if (typeof body.shareManuscript !== "boolean") {
		return errorJson("原稿の共有は true か false にしてください", 400);
	}
	let title: string | null = null;
	if (!template?.isBuiltIn) {
		title = typeof body.title === "string" ? body.title.trim() : "";
		if (title === "" || title.length > MAX_TEMPLATE_TITLE_LENGTH) {
			return errorJson(
				`テンプレの名前は1〜${MAX_TEMPLATE_TITLE_LENGTH}文字にしてください`,
				400,
			);
		}
		// ほかのテンプレと同じ名前にはできない（今日の司会で見分けがつかなくなるため）
		const sameName = Object.values(db.hostTemplateDetails).some(
			(t) => t.title === title && t.id !== template?.id,
		);
		if (sameName) {
			return errorJson(`「${title}」という名前のテンプレはもうあります`, 409);
		}
	}
	return {
		title,
		rule: body.rule,
		sections: toSections(body.sections),
		shareManuscript: body.shareManuscript,
	};
};

export const hostTemplateHandlers = [
	// 司会テンプレ1つ分と、担当にできるメンバー
	http.get("/api/settings/host-templates/:id", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const template = db.hostTemplateDetails[String(params.id)];
		if (!template) return errorJson("テンプレが見つかりません", 404);
		return HttpResponse.json({
			template,
			members: db.settings.members.map((member) => homeMemberOf(db, member)),
			canEdit: isRepresentative(db),
		});
	}),

	// 司会テンプレを新しく作る（「その他の司会テンプレを作る」）
	http.post("/api/settings/host-templates", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const checked = checkChanges(
			db,
			await readBody<HostTemplateChanges>(request),
			null,
		);
		if (checked instanceof Response) return checked;
		const template: HostTemplate = {
			id: `ht-${Date.now()}`,
			isBuiltIn: false,
			...checked,
			title: checked.title ?? "",
		};
		db.hostTemplateDetails[template.id] = template;
		db.settings.hostTemplates.push({ id: template.id, title: template.title });
		const failed = saveOrFail(db);
		if (failed) return failed;
		return HttpResponse.json<HostTemplate>(template, { status: 201 });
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
		const checked = checkChanges(
			db,
			await readBody<HostTemplateChanges>(request),
			template,
		);
		if (checked instanceof Response) return checked;
		// 自分で作ったテンプレだけ、名前を変えられる（設定ページの一覧の名前もそろえる）
		if (checked.title !== null) {
			template.title = checked.title;
			const summary = db.settings.hostTemplates.find((t) => t.id === id);
			if (summary) summary.title = checked.title;
		}
		template.rule = checked.rule;
		template.sections = checked.sections;
		template.shareManuscript = checked.shareManuscript;
		const failed = saveOrFail(db);
		if (failed) return failed;
		return HttpResponse.json<HostTemplate>(template);
	}),
];
