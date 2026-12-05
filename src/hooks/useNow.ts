//今の時刻（1分ごとに更新する）
// スケホの時間の帯の「今」の点を、画面を開いたままでも動かすために使う
import { useEffect, useState } from "react";

export const useNow = (intervalMs = 60_000): Date => {
	const [now, setNow] = useState(() => new Date());

	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), intervalMs);
		return () => clearInterval(timer); // 画面を閉じたら止める
	}, [intervalMs]);

	return now;
};
