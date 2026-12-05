//予定の計算（終わる時刻は任意なので、書いていない予定の終わる時刻をここで決める）
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import { formatMinutes, toMinutes } from "@/utils/time"; //時刻の計算

const DAY_END = 24 * 60; // 1日の終わり（24:00）

// 終わる時刻まで決めた予定
export type ScheduleRange = ScheduleEvent & {
	end: string; // 終わる時刻（書いていなければ、次の予定が始まる時刻。最後の予定は「24:00」）
	startMinutes: number; // 始まる時刻（0時からの分）
	endMinutes: number; // 終わる時刻（0時からの分）
	index: number; // その日の何番目の予定か（0から。色を決めるのに使う）
};

// 予定を始まる時刻の順に並べて、終わる時刻を決める
// 終わる時刻を書いていない予定は、次の予定が始まるまで続く。書いた予定もそこまでで、次の予定とは重ならないようにする
export const toScheduleRanges = (events: ScheduleEvent[]): ScheduleRange[] => {
	const sorted = [...events].sort(
		(a, b) => toMinutes(a.start) - toMinutes(b.start),
	);
	return sorted.map((event, index) => {
		const next = sorted[index + 1];
		const limit = next ? toMinutes(next.start) : DAY_END; // 次の予定が始まる時刻（最後なら 24:00）
		const endMinutes = event.end
			? Math.min(Math.max(toMinutes(event.end), toMinutes(event.start)), limit)
			: limit;
		return {
			...event,
			end: formatMinutes(endMinutes),
			startMinutes: toMinutes(event.start),
			endMinutes,
			index,
		};
	});
};

// 今やっている予定かどうか
export const isOngoing = (range: ScheduleRange, now: number): boolean =>
	range.startMinutes <= now && now < range.endMinutes;
