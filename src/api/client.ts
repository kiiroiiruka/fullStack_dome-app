//バックエンドとの通信で、どの API でも同じになる部分（fetch・失敗したときのメッセージ）
//
// 失敗したとき、バックエンドが { message: "…" } を返していれば、そのメッセージで Error を投げる。
// 返していなければ、呼ぶ側が渡したメッセージ（fallback）を使う。

// 失敗したときの返事から、メッセージを取り出す
const errorOf = async (response: Response, fallback: string) => {
	const body = (await response.json().catch(() => null)) as {
		message?: string;
	} | null;
	return new Error(body?.message ?? fallback);
};

/**
 * GET で JSON を取ってくる
 * 例）const { notices } = await getJson<{ notices: Notice[] }>("/api/notices/today", "連絡の取得に失敗しました");
 */
export const getJson = async <T>(url: string, fallback: string): Promise<T> => {
	const response = await fetch(url);
	if (!response.ok) throw await errorOf(response, fallback);
	return (await response.json()) as T;
};

/**
 * POST・PUT・DELETE で送る（body を渡すと JSON にして送る）
 * 返事の中身がない（204）ときは undefined を返す
 */
export const sendJson = async <T = void>(
	method: "POST" | "PUT" | "DELETE",
	url: string,
	body: unknown,
	fallback: string,
): Promise<T> => {
	const response = await fetch(url, {
		method,
		...(body === undefined
			? {}
			: {
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(body),
				}),
	});
	if (!response.ok) throw await errorOf(response, fallback);
	if (response.status === 204) return undefined as T;
	return (await response.json()) as T;
};
