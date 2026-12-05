//スケホの仮のバックエンドの返事（MSW のハンドラー）
// 担当の返事は handlers.ts にある。どちらも browser.ts でまとめて使う
import { delay, HttpResponse, http } from "msw";
import type { MemberSchedule } from "@/api/schedule";
import { toDateKey } from "@/utils/time";
import { readDb, writeDb } from "./db";
import { buildNotices, memberSchedules } from "./scheduleData";

// 自分がもう見た人の予定には、「新着」の印を付けない
const withSeen = (
	member: MemberSchedule,
	seenIds: string[],
): MemberSchedule => ({
	...member,
	isNew: member.isNew && !seenIds.includes(member.memberId),
});

export const scheduleHandlers = [
	// スケホの上のメニューの、右上の印（仮。自分のスケホはまだ入力していないことにする）
	http.get("/api/schedules/menu-badges", async () => {
		await delay(200);
		return HttpResponse.json({
			hasEnteredMySchedule: false,
			goingOut: 2,
			stock: 1,
			publicSchedule: 1,
		});
	}),

	// 今日のみんなの予定
	http.get("/api/schedules/today", async () => {
		await delay(300);
		const { seenScheduleMemberIds } = readDb();
		return HttpResponse.json({
			members: memberSchedules.map((m) => withSeen(m, seenScheduleMemberIds)),
		});
	}),

	// 今日の追加の連絡
	http.get("/api/notices/today", async () => {
		await delay(300);
		const now = new Date();
		const notices = buildNotices(now, readDb().readNoticeIds).filter(
			(notice) => toDateKey(new Date(notice.postedAt)) === toDateKey(now),
		);
		return HttpResponse.json({ notices });
	}),

	// 1人分の今日の予定（知らない ID なら 404）
	http.get("/api/members/:memberId/schedule/today", async ({ params }) => {
		await delay(300);
		const member = memberSchedules.find((m) => m.memberId === params.memberId);
		if (!member) {
			return HttpResponse.json(
				{ message: "メンバーが見つかりません" },
				{ status: 404 },
			);
		}
		return HttpResponse.json(withSeen(member, readDb().seenScheduleMemberIds));
	}),

	// 1人分の、これまでの追加の連絡
	http.get("/api/members/:memberId/notices", async ({ params }) => {
		await delay(300);
		const notices = buildNotices(new Date(), readDb().readNoticeIds).filter(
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
];
