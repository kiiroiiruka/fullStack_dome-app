//「行ってきます・ただいまの人」の仮のバックエンドの返事（MSW のハンドラー）
import { delay, HttpResponse, http } from "msw";
import type { GoingOutEntry } from "@/api/goingOut";
import { type MockDb, readDb, writeDb } from "../db";
import {
	dateKeyFromToday,
	errorJson,
	isDateKey,
	MY_ID,
	memberOf,
	readBody,
	readIds,
} from "../utils";

const MAX_MESSAGE_LENGTH = 50; // 一言の最大の長さ

// 保存しているものを、返事の形にする（自分が書いたものは、自分にとって新着ではない）
const toEntry = (
	db: MockDb,
	record: MockDb["goingOut"][number],
): GoingOutEntry => ({
	...record,
	member: memberOf(db, record.memberId),
	isMine: record.memberId === MY_ID,
	isNew: record.memberId !== MY_ID && !db.seenIds.goingOut.includes(record.id),
});

// メニューの件数：まだ見ていないもののうち、まだ終わっていないもの
export const countNewGoingOut = (db: MockDb): number => {
	const today = dateKeyFromToday(0);
	return db.goingOut
		.map((record) => toEntry(db, record))
		.filter((entry) => entry.isNew && entry.endDate >= today).length;
};

export const goingOutHandlers = [
	// 一覧（終わりの日を過ぎていないものだけ。いつからの早い順）
	http.get("/api/going-out", async () => {
		await delay(300);
		const db = readDb();
		const today = dateKeyFromToday(0);
		const entries = db.goingOut
			.filter((record) => record.endDate >= today)
			.map((record) => toEntry(db, record))
			.sort((a, b) => a.startDate.localeCompare(b.startDate));
		return HttpResponse.json({ entries });
	}),

	// 書く（本文：{ kind, startDate, endDate, message }）
	http.post("/api/going-out", async ({ request }) => {
		await delay(400);
		const body = await readBody<{
			kind: unknown;
			startDate: unknown;
			endDate: unknown;
			message: unknown;
		}>(request);
		if (body.kind !== "leaving" && body.kind !== "arriving") {
			return errorJson("kind は leaving か arriving にしてください", 400);
		}
		if (!isDateKey(body.startDate) || !isDateKey(body.endDate)) {
			return errorJson("日付を選んでください", 400);
		}
		if (body.endDate < body.startDate) {
			return errorJson("「いつまで」は「いつから」より後にしてください", 400);
		}
		const message = typeof body.message === "string" ? body.message.trim() : "";
		if (message === "" || message.length > MAX_MESSAGE_LENGTH) {
			return errorJson(
				`一言は1〜${MAX_MESSAGE_LENGTH}文字で書いてください`,
				400,
			);
		}
		const db = readDb();
		const record: MockDb["goingOut"][number] = {
			id: `g-${Date.now()}`,
			kind: body.kind,
			memberId: MY_ID,
			startDate: body.startDate,
			endDate: body.endDate,
			message,
		};
		db.goingOut.push(record);
		writeDb(db);
		return HttpResponse.json(toEntry(db, record), { status: 201 });
	}),

	// 見たことを覚える（本文：{ ids: ["g1"] }）
	// ※「/api/going-out/:id」より前に書く（seen を ID と間違えないように）
	http.post("/api/going-out/seen", async ({ request }) => {
		await delay(200);
		const ids = await readIds(request);
		if (!ids) return errorJson("ids（ID の一覧）が必要です", 400);
		const db = readDb();
		db.seenIds.goingOut = [...new Set([...db.seenIds.goingOut, ...ids])];
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// 消す（自分が書いたものだけ）
	http.delete("/api/going-out/:id", async ({ params }) => {
		await delay(300);
		const db = readDb();
		const record = db.goingOut.find((r) => r.id === params.id);
		if (!record) return errorJson("見つかりません", 404);
		if (record.memberId !== MY_ID) {
			return errorJson("自分が書いたものだけ消せます", 403);
		}
		db.goingOut = db.goingOut.filter((r) => r.id !== params.id);
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),
];
