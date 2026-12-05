//担当に関する API

// 担当の種類（食当・司会・米茶ポレ）
export type DutyKind = "meal" | "host" | "tea";

// 今日、自分がそれぞれの担当かどうか（true なら自分が担当）
export type MyAssignments = Record<DutyKind, boolean>;

// 料理状況（notStarted：未着手 → done：完成）
export type MealStatus = "notStarted" | "done";

// 指定したミリ秒だけ待つ（通信にかかる時間の代わり）
const wait = (ms: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, ms);
	});

/**
 * 今日、自分が食当・司会・米茶ポレの担当かどうかを確認する
 *
 * TODO: バックエンドができたら、仮のデータの代わりに API を呼ぶ
 *   例）const response = await fetch("/api/duties/today/me");
 *       if (!response.ok) throw new Error("担当の確認に失敗しました");
 *       return (await response.json()) as MyAssignments;
 */
export const fetchMyAssignments = async (): Promise<MyAssignments> => {
	await wait(500); // 通信している感じを出すために少し待つ

	// 仮のデータ。true / false を変えると、担当ページの表示が切り替わる
	return {
		meal: false, // 食当の担当
		host: false, // 司会の担当
		tea: false, // 米茶ポレの担当
	};
};

/**
 * 今日の食当の料理状況を取得する（完成していれば、担当ではない人には「料理完成済み」を出す）
 *
 * TODO: バックエンドができたら、仮のデータの代わりに API を呼ぶ
 *   例）const response = await fetch("/api/duties/today/meal/status");
 *       if (!response.ok) throw new Error("料理状況の取得に失敗しました");
 *       return ((await response.json()) as { status: MealStatus }).status;
 */
export const fetchMealStatus = async (): Promise<MealStatus> => {
	await wait(500); // 通信している感じを出すために少し待つ

	// 仮のデータ。"notStarted"（未着手）/ "done"（完成）を変えると、食当カードの表示が切り替わる
	return "notStarted";
};

/**
 * 今日の食当の料理状況を更新する（「料理完成を報告」を押したときに呼ぶ）
 *
 * TODO: バックエンドができたら、仮の処理の代わりに API を呼ぶ
 *   例）const response = await fetch("/api/duties/today/meal/status", {
 *         method: "PUT",
 *         headers: { "Content-Type": "application/json" },
 *         body: JSON.stringify({ status }),
 *       });
 *       if (!response.ok) throw new Error("料理状況の更新に失敗しました");
 */
export const updateMealStatus = async (status: MealStatus): Promise<void> => {
	await wait(300); // 通信している感じを出すために少し待つ
	console.info(`料理状況を「${status}」に更新しました（仮）`);
};
