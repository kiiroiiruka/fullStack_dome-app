//「残りの在庫・材料」に関する API（バックエンドとの通信）
//
// 足りないもの（トイレットペーパー・醤油など）を誰かが書き、買ってくる人が「担当する」を押す。
// 買って補充したら、担当した人が「補充した」を押す（一覧から消える）。
import { getJson, sendJson } from "./client";
import type { Member } from "./member";

// 足りないもの1件分
export type StockItem = {
	id: string;
	reporter: Member; // 書いた人
	message: string; // 何が足りないか（「塩の残り少ない」など）
	reportedAt: string; // 書いた日時（ISO 形式）
	assignee: Member | null; // 買ってくる担当の人（まだいなければ null）
	assigneeMessage: string | null; // 担当した人が、書いた人に送った一言（担当がいなければ null）
	isMine: boolean; // 自分が担当しているか
	isNew: boolean; // まだ見ていないか（「新着」の印）
};

/**
 * 足りないものの一覧を取得する（新しい順）
 * GET /api/stock
 */
export const fetchStockItems = async (): Promise<StockItem[]> => {
	const { items } = await getJson<{ items: StockItem[] }>(
		"/api/stock",
		"在庫・材料の読み込みに失敗しました",
	);
	return items;
};

/**
 * 足りないものを書く
 * POST /api/stock　本文：{ message: "醤油がなくなりそう" }
 */
export const postStockItem = async (message: string): Promise<StockItem> =>
	sendJson("POST", "/api/stock", { message }, "追加に失敗しました");

/**
 * 自分が買ってくる担当になり、書いた人に一言を送る（ほかの人がもう担当していたら 409 が返る）
 * POST /api/stock/{id}/assignee　本文：{ message: "明日買ってきます👍" }
 * 一言は1〜15文字（絵文字は1つで1文字）
 */
export const takeStockItem = async (
	id: string,
	message: string,
): Promise<StockItem> =>
	sendJson(
		"POST",
		`/api/stock/${encodeURIComponent(id)}/assignee`,
		{ message },
		"担当にできませんでした",
	);

/**
 * 担当を解除する（自分が担当のときだけ）
 * DELETE /api/stock/{id}/assignee
 */
export const releaseStockItem = async (id: string): Promise<StockItem> =>
	sendJson(
		"DELETE",
		`/api/stock/${encodeURIComponent(id)}/assignee`,
		undefined,
		"担当を解除できませんでした",
	);

/**
 * 補充した（一覧から消える。自分が担当のときだけ）
 * POST /api/stock/{id}/done
 */
export const completeStockItem = async (id: string): Promise<void> =>
	sendJson(
		"POST",
		`/api/stock/${encodeURIComponent(id)}/done`,
		undefined,
		"補充したことにできませんでした",
	);

/**
 * 見たことをバックエンドに知らせる（次からは「新着」の印が付かなくなる）
 * POST /api/stock/seen　本文：{ ids: ["s1"] }
 */
export const markStockSeen = async (ids: string[]): Promise<void> =>
	sendJson("POST", "/api/stock/seen", { ids }, "既読にできませんでした");
