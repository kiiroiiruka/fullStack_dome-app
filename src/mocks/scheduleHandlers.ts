//スケホの仮のバックエンドの返事（MSW のハンドラー）
// 担当の返事は handlers.ts にある。どちらも browser.ts でまとめて使う
import { delay, HttpResponse, http } from "msw";
import { toDateKey } from "@/utils/time";
import { buildNotices, memberSchedules } from "./scheduleData";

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
		return HttpResponse.json({ members: memberSchedules });
	}),

	// 今日の追加の連絡
	http.get("/api/notices/today", async () => {
		await delay(300);
		const now = new Date();
		const notices = buildNotices(now).filter(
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
		return HttpResponse.json(member);
	}),

	// 1人分の、これまでの追加の連絡
	http.get("/api/members/:memberId/notices", async ({ params }) => {
		await delay(300);
		const notices = buildNotices(new Date()).filter(
			(notice) => notice.memberId === params.memberId,
		);
		return HttpResponse.json({ notices });
	}),
];
