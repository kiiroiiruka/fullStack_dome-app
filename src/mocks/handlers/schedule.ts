//スケホの仮のバックエンドの返事（MSW のハンドラー）
// 担当の返事は duty.ts にある。どれも index.ts でまとめて使う
import { delay, HttpResponse, http } from "msw";
import type {
	MemberSchedule,
	MyDaySchedule,
	Notice,
	ScheduleEvent,
} from "@/api/schedule";
import { countChars } from "@/utils/text";
import { toDateKey } from "@/utils/time";
import { type MockDb, readDb, writeDb } from "../db";
import { buildNotices, memberSchedules } from "../scheduleData";
import { genderOf, MY_ID, memberOf } from "../utils";
import { countNewGoingOut } from "./goingOut";
import { countNewPublicEvents } from "./publicSchedule";
import { countNewStock } from "./stock";

// 予定名・連絡の最大の長さ
const MAX_TITLE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 200;
const MAX_REPLY_LENGTH = 15; // 連絡への返答の最大の長さ（絵文字は1つで1文字）

// 自分がもう見た人の予定には、「新着」の印を付けない
const withSeen = (
	member: MemberSchedule,
	seenIds: string[],
): MemberSchedule => ({
	...member,
	isNew: member.isNew && !seenIds.includes(member.memberId),
});

// 「today」「tomorrow」→ その日の日付（「2026-12-05」）。それ以外は null
const dateKeyOf = (day: unknown): string | null => {
	const date = new Date();
	if (day === "tomorrow") date.setDate(date.getDate() + 1);
	else if (day !== "today") return null;
	return toDateKey(date);
};

// 自分の1日分のスケホ（入力していなければ、空の予定）
const myDaySchedule = (db: MockDb, dateKey: string): MyDaySchedule => {
	const saved = db.mySchedules[dateKey];
	return {
		date: dateKey,
		isEntered: saved !== undefined,
		hasDinner: saved?.hasDinner ?? true,
		events: saved?.events ?? [],
	};
};

// みんなの今日の予定（今日のスケホを入力していれば、自分も入る）
const todayMembers = (db: MockDb): MemberSchedule[] => {
	const members = memberSchedules.map((m) =>
		withSeen(m, db.seenScheduleMemberIds),
	);
	const mine = db.mySchedules[toDateKey(new Date())];
	if (!mine) return members;
	return [
		...members,
		{
			memberId: MY_ID,
			name: db.myName,
			iconUrl: db.settings.profile.iconUrl, // 設定ページで選んだ自分のアイコン
			gender: genderOf(db, MY_ID),
			hasDinner: mine.hasDinner,
			isNew: false, // 自分の予定は、自分にとって新着ではない
			events: mine.events,
		},
	];
};

// 今日寮で夕飯を食べる人数（担当の返事 duty.ts で使う）
// ホームの全員から、今日のスケホで「夕飯を食べない」にした人を引いた数。スケホを入力していない人は、食べる扱いにする
export const countDinner = (db: MockDb): number => {
	const others = memberSchedules.filter((m) => m.hasDinner).length;
	const me = db.mySchedules[toDateKey(new Date())]?.hasDinner ?? true;
	return others + (me ? 1 : 0);
};

// 自分が送った連絡を、返事の形にする（自分の連絡は、自分にとっては読んだもの）
const myNoticesOf = (db: MockDb): Notice[] =>
	db.myNotices.map((notice) => ({
		...notice,
		memberId: MY_ID,
		memberName: db.myName,
		iconUrl: db.settings.profile.iconUrl, // 設定ページで選んだ自分のアイコン
		gender: genderOf(db, MY_ID),
		replies: [],
		isRead: true,
		isMine: true,
	}));

// 連絡に、自分がした返答を足す
const withMyReplies = (db: MockDb, notice: Notice): Notice => ({
	...notice,
	replies: [
		...notice.replies,
		...db.myReplies
			.filter((reply) => reply.noticeId === notice.id)
			.map((reply) => ({
				id: reply.id,
				memberName: db.myName,
				message: reply.message,
				isMine: true,
			})),
	],
});

// みんなの連絡と自分の連絡を合わせて、古い順に並べる
const allNotices = (db: MockDb): Notice[] =>
	[...buildNotices(new Date(), db.readNoticeIds), ...myNoticesOf(db)]
		.map((notice) => withMyReplies(db, notice))
		.sort((a, b) => a.postedAt.localeCompare(b.postedAt));

// 保存する予定の中身を確かめる（だめなら、その理由を返す）
const isTime = (value: unknown): value is string =>
	typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const checkEvents = (
	events: unknown,
): { events: ScheduleEvent[] } | { error: string } => {
	if (!Array.isArray(events) || events.length === 0) {
		return { error: "予定を1つ以上入れてください" };
	}
	const result: ScheduleEvent[] = [];
	for (const event of events as Record<string, unknown>[]) {
		const title = typeof event?.title === "string" ? event.title.trim() : "";
		if (!isTime(event?.start)) return { error: "時刻が正しくありません" };
		if (title === "") return { error: "予定名が空の予定があります" };
		if (title.length > MAX_TITLE_LENGTH) {
			return { error: `予定名は${MAX_TITLE_LENGTH}文字までです` };
		}
		if (event.end !== undefined && !isTime(event.end)) {
			return { error: "終わる時刻が正しくありません" };
		}
		result.push({
			start: event.start,
			...(event.end ? { end: event.end as string } : {}),
			title,
		});
	}
	const starts = result.map((e) => e.start);
	if (new Set(starts).size !== starts.length) {
		return { error: "同じ時刻の予定が2つあります" };
	}
	return { events: result.sort((a, b) => a.start.localeCompare(b.start)) };
};

export const scheduleHandlers = [
	// 自分（ログインしている人）の名前とアイコン
	http.get("/api/me", async () => {
		await delay(200);
		return HttpResponse.json(memberOf(readDb(), MY_ID));
	}),

	// スケホの上のメニューの、右上の印
	// 自分のスケホは、今日と明日の両方を入力していなければ「未」。ほかは、まだ見ていないものの件数
	http.get("/api/schedules/menu-badges", async () => {
		await delay(200);
		const db = readDb();
		const today = dateKeyOf("today") ?? "";
		const tomorrow = dateKeyOf("tomorrow") ?? "";
		return HttpResponse.json({
			hasEnteredMySchedule:
				db.mySchedules[today] !== undefined &&
				db.mySchedules[tomorrow] !== undefined,
			goingOut: countNewGoingOut(db),
			stock: countNewStock(db),
			publicSchedule: countNewPublicEvents(db),
		});
	}),

	// 今日のみんなの予定
	http.get("/api/schedules/today", async () => {
		await delay(300);
		return HttpResponse.json({ members: todayMembers(readDb()) });
	}),

	// 今日の追加の連絡
	http.get("/api/notices/today", async () => {
		await delay(300);
		const today = toDateKey(new Date());
		const notices = allNotices(readDb()).filter(
			(notice) => toDateKey(new Date(notice.postedAt)) === today,
		);
		return HttpResponse.json({ notices });
	}),

	// 1人分の今日の予定（知らない ID なら 404）
	http.get("/api/members/:memberId/schedule/today", async ({ params }) => {
		await delay(300);
		const member = todayMembers(readDb()).find(
			(m) => m.memberId === params.memberId,
		);
		if (!member) {
			return HttpResponse.json(
				{ message: "メンバーが見つかりません" },
				{ status: 404 },
			);
		}
		return HttpResponse.json(member);
	}),

	// 1人分の、これまでの追加の連絡
	http.get("/api/members/:memberId/notices", async ({ params }) => {
		await delay(300);
		const notices = allNotices(readDb()).filter(
			(notice) => notice.memberId === params.memberId,
		);
		return HttpResponse.json({ notices });
	}),

	// 連絡を読んだことを覚える（本文：{ noticeIds: ["n5"] }）
	http.post("/api/notices/read", async ({ request }) => {
		await delay(200);
		const body = (await request.json().catch(() => null)) as {
			noticeIds?: unknown;
		} | null;
		const ids = body?.noticeIds;
		if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
			return HttpResponse.json(
				{ message: "noticeIds（連絡の ID の一覧）が必要です" },
				{ status: 400 },
			);
		}
		const db = readDb();
		db.readNoticeIds = [...new Set([...db.readNoticeIds, ...ids])];
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// ほかの人の連絡に返答する（本文：{ message: "了解です👍" }）。返答を足したあとの連絡を返す
	http.post("/api/notices/:noticeId/replies", async ({ params, request }) => {
		await delay(300);
		const db = readDb();
		const notice = allNotices(db).find((n) => n.id === params.noticeId);
		if (!notice) {
			return HttpResponse.json(
				{ message: "連絡が見つかりません" },
				{ status: 404 },
			);
		}
		if (notice.isMine) {
			return HttpResponse.json(
				{ message: "自分の連絡には返答できません" },
				{ status: 400 },
			);
		}
		// 返答は1つの連絡に1人1回（消してからなら、もう一度できる）
		if (notice.replies.some((reply) => reply.isMine)) {
			return HttpResponse.json(
				{ message: "この連絡には、もう反応しています" },
				{ status: 409 },
			);
		}
		const body = (await request.json().catch(() => null)) as {
			message?: unknown;
		} | null;
		const message =
			typeof body?.message === "string" ? body.message.trim() : "";
		if (message === "" || countChars(message) > MAX_REPLY_LENGTH) {
			return HttpResponse.json(
				{ message: `返答は1〜${MAX_REPLY_LENGTH}文字で書いてください` },
				{ status: 400 },
			);
		}
		db.myReplies.push({
			id: `my-reply-${Date.now()}`,
			noticeId: notice.id,
			message,
			repliedAt: new Date().toISOString(),
		});
		writeDb(db);
		// 足した返答も入った形で返す
		return HttpResponse.json(
			allNotices(db).find((n) => n.id === notice.id),
			{ status: 201 },
		);
	}),

	// 自分の返答を消す。返答を消したあとの連絡を返す
	http.delete("/api/notices/:noticeId/replies/:replyId", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const index = db.myReplies.findIndex(
			(reply) =>
				reply.id === params.replyId && reply.noticeId === params.noticeId,
		);
		if (index === -1) {
			return HttpResponse.json(
				{ message: "自分の返答が見つかりません" },
				{ status: 404 },
			);
		}
		db.myReplies.splice(index, 1);
		writeDb(db);
		return HttpResponse.json(
			allNotices(db).find((n) => n.id === params.noticeId),
		);
	}),

	// 予定を見たことを覚える（本文：{ memberIds: ["neko"] }）
	http.post("/api/schedules/seen", async ({ request }) => {
		await delay(200);
		const body = (await request.json().catch(() => null)) as {
			memberIds?: unknown;
		} | null;
		const ids = body?.memberIds;
		if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
			return HttpResponse.json(
				{ message: "memberIds（メンバーの ID の一覧）が必要です" },
				{ status: 400 },
			);
		}
		const db = readDb();
		db.seenScheduleMemberIds = [
			...new Set([...db.seenScheduleMemberIds, ...ids]),
		];
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// 自分が送った連絡を消す（自分の連絡でなければ 404）
	http.delete("/api/notices/:noticeId", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const index = db.myNotices.findIndex((n) => n.id === params.noticeId);
		if (index === -1) {
			return HttpResponse.json(
				{ message: "自分の連絡が見つかりません" },
				{ status: 404 },
			);
		}
		db.myNotices.splice(index, 1);
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// 全員に追加の連絡を送る（本文：{ message: "…" }）
	http.post("/api/notices", async ({ request }) => {
		await delay(400);
		const body = (await request.json().catch(() => null)) as {
			message?: unknown;
		} | null;
		const message =
			typeof body?.message === "string" ? body.message.trim() : "";
		if (message === "" || message.length > MAX_MESSAGE_LENGTH) {
			return HttpResponse.json(
				{ message: `連絡は1〜${MAX_MESSAGE_LENGTH}文字で書いてください` },
				{ status: 400 },
			);
		}
		const db = readDb();
		const notice = {
			id: `my-${Date.now()}`,
			postedAt: new Date().toISOString(),
			message,
		};
		db.myNotices.push(notice);
		writeDb(db);
		console.info(`[仮のバックエンド] 全員に連絡を送りました：${message}`);
		return HttpResponse.json(
			myNoticesOf(db).find((n) => n.id === notice.id),
			{ status: 201 },
		);
	}),

	// 自分がこれまでに送った連絡（古い順）
	http.get("/api/me/notices", async () => {
		await delay(300);
		return HttpResponse.json({ notices: myNoticesOf(readDb()) });
	}),

	// よく使う予定名（みんなと自分の予定に多く出てくる順に10個）
	http.get("/api/me/schedule/title-suggestions", async () => {
		await delay(200);
		const db = readDb();
		const counts = new Map<string, number>();
		const allEvents = [
			...memberSchedules.flatMap((m) => m.events),
			...Object.values(db.mySchedules).flatMap((d) => d.events),
		];
		for (const { title } of allEvents) {
			counts.set(title, (counts.get(title) ?? 0) + 1);
		}
		const titles = [...counts.entries()]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 10)
			.map(([title]) => title);
		return HttpResponse.json({ titles });
	}),

	// 自分の今日／明日のスケホ
	http.get("/api/me/schedule/:day", async ({ params }) => {
		await delay(300);
		const dateKey = dateKeyOf(params.day);
		if (!dateKey) {
			return HttpResponse.json(
				{ message: "today か tomorrow を指定してください" },
				{ status: 404 },
			);
		}
		return HttpResponse.json(myDaySchedule(readDb(), dateKey));
	}),

	// 自分の今日／明日のスケホを保存する（本文：{ hasDinner: true, events: [...] }）
	http.put("/api/me/schedule/:day", async ({ params, request }) => {
		await delay(500);
		const dateKey = dateKeyOf(params.day);
		if (!dateKey) {
			return HttpResponse.json(
				{ message: "today か tomorrow を指定してください" },
				{ status: 404 },
			);
		}
		const body = (await request.json().catch(() => null)) as {
			hasDinner?: unknown;
			events?: unknown;
		} | null;
		if (typeof body?.hasDinner !== "boolean") {
			return HttpResponse.json(
				{ message: "夕飯の有り／無し（hasDinner）が必要です" },
				{ status: 400 },
			);
		}
		const checked = checkEvents(body?.events);
		if ("error" in checked) {
			return HttpResponse.json({ message: checked.error }, { status: 400 });
		}
		const db = readDb();
		db.mySchedules[dateKey] = {
			hasDinner: body.hasDinner,
			events: checked.events,
		};
		writeDb(db);
		return HttpResponse.json(myDaySchedule(db, dateKey));
	}),
];
