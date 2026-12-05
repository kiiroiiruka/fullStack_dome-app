//「公的な予定表」の仮のバックエンドの返事（MSW のハンドラー）
// 同時に1人しか編集できない。編集を始めた人（publicScheduleEditor）だけが、予定を入れたり消したりできる
import { delay, HttpResponse, http } from "msw";
import type { PublicEvent } from "@/api/publicSchedule";
import { type MockDb, readDb, writeDb } from "../db";
import { errorJson, isDateKey, readBody, readIds } from "../utils";

// 「10:30」の形の時刻かどうか
const isTime = (value: unknown): value is string =>
	typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

const MAX_TITLE_LENGTH = 20; // 予定の名前の最大の長さ

// 保存しているものを、返事の形にする
const toEvent = (
	db: MockDb,
	record: MockDb["publicEvents"][number],
): PublicEvent => ({
	...record,
	// 時刻を入れられるようにする前に保存した予定には、allDay などがないので、終日の予定にする
	allDay: record.allDay ?? true,
	startTime: record.startTime ?? null,
	endTime: record.endTime ?? null,
	isNew: !db.seenIds.publicSchedule.includes(record.id),
});

// メニューの件数：まだ見ていないもの
export const countNewPublicEvents = (db: MockDb): number =>
	db.publicEvents.filter((record) => toEvent(db, record).isNew).length;

// 自分が編集中でなければ、409 の返事を返す（編集中なら null）
const unlessEditing = (db: MockDb) =>
	db.publicScheduleEditor === db.myName
		? null
		: errorJson("「編集する」を押してから変えてください", 409);

export const publicScheduleHandlers = [
	// 1か月分（?month=2026-12。その月に1日でもかかる予定）
	http.get("/api/public-schedule", async ({ request }) => {
		await delay(300);
		const month = new URL(request.url).searchParams.get("month") ?? "";
		if (!/^\d{4}-\d{2}$/.test(month)) {
			return errorJson("month は「2026-12」の形で指定してください", 400);
		}
		const db = readDb();
		const first = `${month}-01`;
		const last = `${month}-31`; // 日付の文字の比べ方なので、31日がない月でも大丈夫
		const events = db.publicEvents
			.filter((e) => e.startDate <= last && e.endDate >= first)
			.sort((a, b) =>
				`${a.startDate} ${a.startTime ?? ""}`.localeCompare(
					`${b.startDate} ${b.startTime ?? ""}`,
				),
			)
			.map((record) => toEvent(db, record));
		return HttpResponse.json({ events });
	}),

	// 今編集している人
	http.get("/api/public-schedule/editor", async () => {
		await delay(200);
		const db = readDb();
		return HttpResponse.json({
			editorName: db.publicScheduleEditor,
			isMine: db.publicScheduleEditor === db.myName,
		});
	}),

	// 編集を始める（ほかの人が編集中なら 409）
	http.post("/api/public-schedule/editor", async () => {
		await delay(300);
		const db = readDb();
		const editor = db.publicScheduleEditor;
		if (editor !== null && editor !== db.myName) {
			return errorJson(`${editor}が編集中です`, 409);
		}
		db.publicScheduleEditor = db.myName;
		writeDb(db);
		return HttpResponse.json({ editorName: db.myName, isMine: true });
	}),

	// 編集を終える
	http.delete("/api/public-schedule/editor", async () => {
		await delay(300);
		const db = readDb();
		if (db.publicScheduleEditor === db.myName) {
			db.publicScheduleEditor = null;
			writeDb(db);
		}
		return new HttpResponse(null, { status: 204 });
	}),

	// 予定を入れる（本文：{ title, startDate, endDate }）
	http.post("/api/public-schedule/events", async ({ request }) => {
		await delay(400);
		const db = readDb();
		const locked = unlessEditing(db);
		if (locked) return locked;
		const body = await readBody<{
			title: unknown;
			startDate: unknown;
			endDate: unknown;
			allDay: unknown;
			startTime: unknown;
			endTime: unknown;
		}>(request);
		const title = typeof body.title === "string" ? body.title.trim() : "";
		if (title === "" || title.length > MAX_TITLE_LENGTH) {
			return errorJson(
				`予定の名前は1〜${MAX_TITLE_LENGTH}文字で書いてください`,
				400,
			);
		}
		if (!isDateKey(body.startDate) || !isDateKey(body.endDate)) {
			return errorJson("日付を選んでください", 400);
		}
		if (body.endDate < body.startDate) {
			return errorJson("「いつまで」は「いつから」より後にしてください", 400);
		}
		if (typeof body.allDay !== "boolean") {
			return errorJson("終日かどうか（allDay）が必要です", 400);
		}
		if (!body.allDay) {
			if (!isTime(body.startTime) || !isTime(body.endTime)) {
				return errorJson("始まる時刻と終わる時刻を選んでください", 400);
			}
			// 日付と時刻をつないだ文字（「2026-12-09 10:00」）で比べる
			if (
				`${body.endDate} ${body.endTime}` <=
				`${body.startDate} ${body.startTime}`
			) {
				return errorJson("終わる時刻は、始まる時刻より後にしてください", 400);
			}
			// 同じ時間帯には入れられない（終日の予定は、時間が重ならないとみなす）
			const start = `${body.startDate} ${body.startTime}`;
			const end = `${body.endDate} ${body.endTime}`;
			const overlap = db.publicEvents.find(
				(e) =>
					!(e.allDay ?? true) &&
					e.startTime &&
					e.endTime &&
					start < `${e.endDate} ${e.endTime}` &&
					`${e.startDate} ${e.startTime}` < end,
			);
			if (overlap) {
				return errorJson(
					`「${overlap.title}」と時間が重なっているため、入れられません`,
					409,
				);
			}
		}
		const record = {
			id: `p-${Date.now()}`,
			title,
			startDate: body.startDate,
			endDate: body.endDate,
			allDay: body.allDay,
			startTime: body.allDay ? null : (body.startTime as string),
			endTime: body.allDay ? null : (body.endTime as string),
		};
		db.publicEvents.push(record);
		// 自分で入れた予定は、自分にとって新着ではない
		db.seenIds.publicSchedule.push(record.id);
		writeDb(db);
		return HttpResponse.json(toEvent(db, record), { status: 201 });
	}),

	// 見たことを覚える（本文：{ ids: ["p1"] }）
	http.post("/api/public-schedule/seen", async ({ request }) => {
		await delay(200);
		const ids = await readIds(request);
		if (!ids) return errorJson("ids（ID の一覧）が必要です", 400);
		const db = readDb();
		db.seenIds.publicSchedule = [
			...new Set([...db.seenIds.publicSchedule, ...ids]),
		];
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// 予定を消す
	http.delete("/api/public-schedule/events/:id", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const locked = unlessEditing(db);
		if (locked) return locked;
		if (!db.publicEvents.some((e) => e.id === params.id)) {
			return errorJson("見つかりません", 404);
		}
		db.publicEvents = db.publicEvents.filter((e) => e.id !== params.id);
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),
];
