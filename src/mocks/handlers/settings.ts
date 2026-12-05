//設定ページの仮のバックエンドの返事（MSW のハンドラー）
//
// ホームの設定を変えるもの（PUT /api/settings/home など）は、代表者だけができる（ほかの人は 403）。
// 招待・代表者の交代・ホームを抜ける・ホームの削除は、今は確かめるだけで何も変えない（仮）。
import { delay, HttpResponse, http } from "msw";
import type {
	DutyTemplateSummary,
	HomeAuthority,
	HomeChanges,
	HomeMember,
	NotificationSettings,
	Settings,
} from "@/api/settings";
import { type MockDb, readDb, writeDb } from "../db";
import { errorJson, isDateKey, MY_ID, readBody } from "../utils";

const MAX_HOME_NAME_LENGTH = 20; // ホーム名の最大の長さ

const AUTHORITIES: HomeAuthority[] = [
	"representativeOnly",
	"membersAll",
	"temporaryAll",
];

// 自分が代表者かどうか
export const isRepresentative = (db: MockDb) =>
	db.settings.representativeId === MY_ID;

// メンバー1人分を返事の形にする（代表者はいつも公的予定を編集できる）
const toMember = (
	db: MockDb,
	member: MockDb["settings"]["members"][number],
): HomeMember => {
	const representative = member.memberId === db.settings.representativeId;
	return {
		...member,
		isRepresentative: representative,
		canEditPublic: representative || member.canEditPublic,
	};
};

// 保存しているものを、返事の形にする
const toSettings = (db: MockDb): Settings => {
	const { representativeId: _, members, ...rest } = db.settings;
	return {
		...rest,
		canEditHome: isRepresentative(db),
		isRepresentative: isRepresentative(db),
		// 代表者をいちばん前にする
		members: members
			.map((member) => toMember(db, member))
			.sort((a, b) => Number(b.isRepresentative) - Number(a.isRepresentative)),
	};
};

// 代表者でなければ 403 を返す（代表者なら null）
export const forbidUnlessRepresentative = (db: MockDb) =>
	isRepresentative(db)
		? null
		: errorJson("ホームの設定は代表者だけが変更できます", 403);

// ユーザー ID として正しいか（英数字・ハイフン・下線の 3〜20 文字）
const isUserId = (value: unknown): value is string =>
	typeof value === "string" && /^[A-Za-z0-9_-]{3,20}$/.test(value);

// テンプレを削除する（見つからなければ 404）
const deleteTemplate = async (
	key: "hostTemplates" | "dutyTemplates",
	id: unknown,
) => {
	await delay(300);
	const db = readDb();
	const forbidden = forbidUnlessRepresentative(db);
	if (forbidden) return forbidden;
	if (!db.settings[key].some((t) => t.id === id)) {
		return errorJson("テンプレが見つかりません", 404);
	}
	if (key === "hostTemplates") {
		db.settings.hostTemplates = db.settings.hostTemplates.filter(
			(t) => t.id !== id,
		);
		delete db.hostTemplateDetails[String(id)]; // テンプレの中身も消す
	} else {
		db.settings.dutyTemplates = db.settings.dutyTemplates.filter(
			(t) => t.id !== id,
		);
	}
	writeDb(db);
	return new HttpResponse(null, { status: 204 });
};

export const settingsHandlers = [
	// 設定ページの中身
	http.get("/api/settings", async () => {
		await delay(300);
		return HttpResponse.json<Settings>(toSettings(readDb()));
	}),

	// ホームの設定を変える（送ったものだけ）
	http.put("/api/settings/home", async ({ request }) => {
		await delay(300);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const body = await readBody<HomeChanges>(request);
		const home = db.settings.home;
		if (body.name !== undefined) {
			const name = typeof body.name === "string" ? body.name.trim() : "";
			if (name === "" || name.length > MAX_HOME_NAME_LENGTH) {
				return errorJson(
					`ホーム名は1〜${MAX_HOME_NAME_LENGTH}文字にしてください`,
					400,
				);
			}
			home.name = name;
			db.homeName = name; // 担当ページなどに出すホーム名も変える
		}
		if (body.homeId !== undefined) {
			if (!isUserId(body.homeId)) {
				return errorJson(
					"ホーム ID は英数字・-・_ の3〜20文字にしてください",
					400,
				);
			}
			home.homeId = body.homeId;
		}
		if (typeof body.shareMeal === "boolean") home.shareMeal = body.shareMeal;
		if (typeof body.shareHost === "boolean") home.shareHost = body.shareHost;
		if (body.authority !== undefined) {
			if (!AUTHORITIES.includes(body.authority)) {
				return errorJson("代表権限の指定が正しくありません", 400);
			}
			home.authority = body.authority;
		}
		writeDb(db);
		return HttpResponse.json(home);
	}),

	// メンバーが公的予定を編集できるかを変える
	http.put("/api/settings/members/:memberId", async ({ params, request }) => {
		await delay(300);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const member = db.settings.members.find(
			(m) => m.memberId === params.memberId,
		);
		if (!member) return errorJson("メンバーが見つかりません", 404);
		const { canEditPublic } = await readBody<{ canEditPublic: unknown }>(
			request,
		);
		if (typeof canEditPublic !== "boolean") {
			return errorJson("canEditPublic は true か false にしてください", 400);
		}
		if (member.memberId === db.settings.representativeId && !canEditPublic) {
			return errorJson("代表者は OFF にできません", 400);
		}
		member.canEditPublic = canEditPublic;
		writeDb(db);
		return HttpResponse.json<HomeMember>(toMember(db, member));
	}),

	// メンバーを招待する（仮：招待したことにするだけ）
	http.post("/api/settings/invitations", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const body = await readBody<{
			userId: unknown;
			startDate: unknown;
			endDate: unknown;
		}>(request);
		if (!isUserId(body.userId)) {
			return errorJson("ユーザー ID は英数字・-・_ の3〜20文字です", 400);
		}
		// 一時メンバーのときは、滞在期間が正しいか確かめる
		if (body.startDate !== undefined || body.endDate !== undefined) {
			if (
				!isDateKey(body.startDate) ||
				!isDateKey(body.endDate) ||
				body.endDate < body.startDate
			) {
				return errorJson("滞在期間が正しくありません", 400);
			}
		}
		console.info(`[仮のバックエンド] ${body.userId} を招待しました`);
		return new HttpResponse(null, { status: 204 });
	}),

	// 担当テンプレの共有の有無を変える
	http.put("/api/settings/duty-templates/:id", async ({ params, request }) => {
		await delay(300);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const template = db.settings.dutyTemplates.find((t) => t.id === params.id);
		if (!template) return errorJson("テンプレが見つかりません", 404);
		const { shared } = await readBody<{ shared: unknown }>(request);
		if (typeof shared !== "boolean") {
			return errorJson("shared は true か false にしてください", 400);
		}
		template.shared = shared;
		writeDb(db);
		return HttpResponse.json<DutyTemplateSummary>(template);
	}),

	// テンプレを削除する（司会テンプレ・担当テンプレ）
	http.delete("/api/settings/host-templates/:id", ({ params }) =>
		deleteTemplate("hostTemplates", params.id),
	),
	http.delete("/api/settings/duty-templates/:id", ({ params }) =>
		deleteTemplate("dutyTemplates", params.id),
	),

	// 代表者を交代する（仮：確かめるだけ）
	http.post("/api/settings/representative", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const forbidden = forbidUnlessRepresentative(db);
		if (forbidden) return forbidden;
		const { userId } = await readBody<{ userId: unknown }>(request);
		if (!isUserId(userId)) {
			return errorJson("ユーザー ID は英数字・-・_ の3〜20文字です", 400);
		}
		console.info(
			`[仮のバックエンド] 代表者を ${userId} に交代する依頼を受けました`,
		);
		return new HttpResponse(null, { status: 204 });
	}),

	// ホームを抜ける（代表者は抜けられない。仮：確かめるだけ）
	http.post("/api/settings/leave", async () => {
		await delay(400);
		if (isRepresentative(readDb())) {
			return errorJson("代表者はホームを抜けることはできません", 403);
		}
		console.info("[仮のバックエンド] ホームを抜けました");
		return new HttpResponse(null, { status: 204 });
	}),

	// ホームを削除する（仮：確かめるだけ）
	http.delete("/api/settings/home", async () => {
		await delay(400);
		const forbidden = forbidUnlessRepresentative(readDb());
		if (forbidden) return forbidden;
		console.info("[仮のバックエンド] ホームを削除しました");
		return new HttpResponse(null, { status: 204 });
	}),

	// 通知設定を変える（送ったものだけ）
	http.put("/api/settings/notification", async ({ request }) => {
		await delay(300);
		const db = readDb();
		const body = await readBody<NotificationSettings>(request);
		const notification = db.settings.notification;
		if (typeof body.enabled === "boolean") notification.enabled = body.enabled;
		if (typeof body.perDuty === "boolean") notification.perDuty = body.perDuty;
		if (body.timing === "fixedTime" || body.timing === "beforeMinutes") {
			notification.timing = body.timing;
		}
		if (body.time !== undefined) {
			if (typeof body.time !== "string" || !/^\d{2}:\d{2}$/.test(body.time)) {
				return errorJson("時刻が正しくありません", 400);
			}
			notification.time = body.time;
		}
		if (body.minutesBefore !== undefined) {
			const minutes = body.minutesBefore;
			if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
				return errorJson("何分前は1〜180にしてください", 400);
			}
			notification.minutesBefore = minutes;
		}
		writeDb(db);
		return HttpResponse.json<NotificationSettings>(notification);
	}),
];
