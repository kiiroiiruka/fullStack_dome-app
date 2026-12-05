//「残りの在庫・材料」の仮のバックエンドの返事（MSW のハンドラー）
import { delay, HttpResponse, http } from "msw";
import type { StockItem } from "@/api/stock";
import { type MockDb, readDb, writeDb } from "../db";
import { errorJson, MY_ID, memberOf, readBody, readIds } from "../utils";

const MAX_MESSAGE_LENGTH = 50; // 足りないものの最大の長さ

// 保存しているものを、返事の形にする（自分が書いたものは、自分にとって新着ではない）
const toItem = (
	db: MockDb,
	record: MockDb["stockItems"][number],
): StockItem => ({
	id: record.id,
	reporter: memberOf(db, record.reporterId),
	message: record.message,
	reportedAt: record.reportedAt,
	assignee: record.assigneeId ? memberOf(db, record.assigneeId) : null,
	isMine: record.assigneeId === MY_ID,
	isNew: record.reporterId !== MY_ID && !db.seenIds.stock.includes(record.id),
});

// メニューの件数：まだ見ていないもの
export const countNewStock = (db: MockDb): number =>
	db.stockItems.filter((record) => toItem(db, record).isNew).length;

// ID のものを探して、見つからなければ 404 を返す
const findItem = (db: MockDb, id: unknown) =>
	db.stockItems.find((record) => record.id === id) ?? null;

export const stockHandlers = [
	// 一覧（新しい順）
	http.get("/api/stock", async () => {
		await delay(300);
		const db = readDb();
		const items = db.stockItems
			.map((record) => toItem(db, record))
			.sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
		return HttpResponse.json({ items });
	}),

	// 足りないものを書く（本文：{ message: "…" }）
	http.post("/api/stock", async ({ request }) => {
		await delay(400);
		const body = await readBody<{ message: unknown }>(request);
		const message = typeof body.message === "string" ? body.message.trim() : "";
		if (message === "" || message.length > MAX_MESSAGE_LENGTH) {
			return errorJson(`1〜${MAX_MESSAGE_LENGTH}文字で書いてください`, 400);
		}
		const db = readDb();
		const record = {
			id: `s-${Date.now()}`,
			reporterId: MY_ID,
			message,
			reportedAt: new Date().toISOString(),
			assigneeId: null,
		};
		db.stockItems.push(record);
		writeDb(db);
		return HttpResponse.json(toItem(db, record), { status: 201 });
	}),

	// 見たことを覚える（本文：{ ids: ["s1"] }）
	http.post("/api/stock/seen", async ({ request }) => {
		await delay(200);
		const ids = await readIds(request);
		if (!ids) return errorJson("ids（ID の一覧）が必要です", 400);
		const db = readDb();
		db.seenIds.stock = [...new Set([...db.seenIds.stock, ...ids])];
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),

	// 自分が担当になる（ほかの人が担当していたら 409）
	http.post("/api/stock/:id/assignee", async ({ params }) => {
		await delay(400);
		const db = readDb();
		const record = findItem(db, params.id);
		if (!record) return errorJson("見つかりません", 404);
		if (record.assigneeId && record.assigneeId !== MY_ID) {
			const name = memberOf(db, record.assigneeId).name;
			return errorJson(`${name}がもう担当しています`, 409);
		}
		record.assigneeId = MY_ID;
		writeDb(db);
		return HttpResponse.json(toItem(db, record));
	}),

	// 担当をやめる（自分が担当のときだけ）
	http.delete("/api/stock/:id/assignee", async ({ params }) => {
		await delay(400);
		const db = readDb();
		const record = findItem(db, params.id);
		if (!record) return errorJson("見つかりません", 404);
		if (record.assigneeId !== MY_ID) {
			return errorJson("自分が担当のときだけやめられます", 403);
		}
		record.assigneeId = null;
		writeDb(db);
		return HttpResponse.json(toItem(db, record));
	}),

	// 補充した（一覧から消す。自分が担当のときだけ）
	http.post("/api/stock/:id/done", async ({ params }) => {
		await delay(400);
		const db = readDb();
		const record = findItem(db, params.id);
		if (!record) return errorJson("見つかりません", 404);
		if (record.assigneeId !== MY_ID) {
			return errorJson("担当している人だけが補充したにできます", 403);
		}
		db.stockItems = db.stockItems.filter((r) => r.id !== record.id);
		writeDb(db);
		return new HttpResponse(null, { status: 204 });
	}),
];
