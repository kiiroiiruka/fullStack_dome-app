//ユーザー ID・ホーム ID が使えるかを、入れている途中に確かめる
//
// 入れ終わって少し（0.4 秒）たってから、サーバーに「この ID は空いている？」と聞く（1 文字ごとに聞かないように）
// status：
//   empty：まだ何も入れていない / invalid：形が正しくない（英数字・-・_ の 3〜20 文字ではない）
//   checking：確かめている / available：使える / taken：もう使われている / error：確かめられなかった
//
// 使い方：const status = useIdCheck(userId, checkUserId);
import { useEffect, useState } from "react";

export type IdStatus =
	| "empty"
	| "invalid"
	| "checking"
	| "available"
	| "taken"
	| "error";

const WAIT_MS = 400; // 入れ終わってから聞くまでの時間

// ID として正しい形か（英数字・ハイフン・下線の 3〜20 文字）
export const isIdFormat = (value: string) =>
	/^[A-Za-z0-9_-]{3,20}$/.test(value);

export const useIdCheck = (
	value: string,
	check: (id: string) => Promise<{ available: boolean }>,
): IdStatus => {
	// 確かめ終わった結果（どの ID についての結果かも覚えておく）
	const [result, setResult] = useState<{
		id: string;
		status: "available" | "taken" | "error";
	} | null>(null);

	useEffect(() => {
		if (!isIdFormat(value)) return;
		let cancelled = false; // 次の文字が入ったら、前の結果は使わない
		const timer = setTimeout(async () => {
			try {
				const { available } = await check(value);
				if (!cancelled) {
					setResult({ id: value, status: available ? "available" : "taken" });
				}
			} catch {
				if (!cancelled) setResult({ id: value, status: "error" });
			}
		}, WAIT_MS);
		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [value, check]);

	if (value === "") return "empty";
	if (!isIdFormat(value)) return "invalid";
	return result?.id === value ? result.status : "checking";
};
