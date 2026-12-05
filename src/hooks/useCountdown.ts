//カウントダウン（今日の司会カードの「原稿を共有してもらう」で、5分間を数えるのに使う）
//
// start() を呼ぶと数え始め、残りの秒数が 1 秒ごとに減る。0 になるか、stop() を呼ぶと止まる
// 終わる時刻を覚えておき、そこから残りを計算する（画面がしばらく止まっていても、ずれない）
//
// 0 まで数え終わったときだけ isFinished が true になる（stop() で止めたときはならない）。もう一度 start() すると false に戻る
//
// 使い方：const { secondsLeft, isRunning, isFinished, start, stop } = useCountdown(5 * 60);
import { useCallback, useEffect, useState } from "react";

export const useCountdown = (durationSeconds: number) => {
	const [endAt, setEndAt] = useState<number | null>(null); // 終わる時刻（数えていないときは null）
	const [now, setNow] = useState(() => Date.now());
	const [isFinished, setIsFinished] = useState(false); // 0 まで数え終わったか

	// 数えている間だけ、1 秒ごとに今の時刻を更新する
	useEffect(() => {
		if (endAt === null) return;
		const timer = setInterval(() => {
			const current = Date.now();
			setNow(current);
			// 0 になったら止める
			if (current >= endAt) {
				setEndAt(null);
				setIsFinished(true);
			}
		}, 1000);
		return () => clearInterval(timer);
	}, [endAt]);

	const start = useCallback(() => {
		const current = Date.now();
		setNow(current);
		setEndAt(current + durationSeconds * 1000);
		setIsFinished(false);
	}, [durationSeconds]);

	const stop = useCallback(() => setEndAt(null), []);

	const secondsLeft =
		endAt === null ? 0 : Math.max(0, Math.ceil((endAt - now) / 1000));

	return { secondsLeft, isRunning: endAt !== null, isFinished, start, stop };
};

/** 秒数を「04:59」の形にする */
export const formatCountdown = (seconds: number) =>
	`${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
