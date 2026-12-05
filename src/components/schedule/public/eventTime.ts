//公的な予定の、時刻の出し方（終日・時刻あり・何日も続く予定）と、空いている時間・重なりの確認
import type { PublicEvent } from "@/api/publicSchedule"; //予定1つ分の型
import { formatMinutes, formatShortDate, toMinutes } from "@/utils/time"; //時刻の計算・「12/9」の形にする

/**
 * その日の欄に出す時刻
 * 終日：「終日」、1日だけ：「20:00〜21:30」
 * 何日も続く予定：最初の日「13:00〜」、最後の日「〜15:00」、間の日「終日」
 */
export const timeLabelOn = (event: PublicEvent, dateKey: string): string => {
	if (event.allDay) return "終日";
	const isStart = dateKey === event.startDate;
	const isEnd = dateKey === event.endDate;
	if (isStart && isEnd) return `${event.startTime}〜${event.endTime}`;
	if (isStart) return `${event.startTime}〜`;
	if (isEnd) return `〜${event.endTime}`;
	return "終日";
};

/**
 * 予定の期間（いつから・いつまで）
 * 終日：「12/9」「12/9〜12/13」、時刻あり：「12/9 20:00〜21:30」「12/9 13:00〜12/13 15:00」
 */
export const formatEventPeriod = (event: PublicEvent): string => {
	const start = formatShortDate(event.startDate);
	const end = formatShortDate(event.endDate);
	if (event.allDay) return start === end ? start : `${start}〜${end}`;
	return event.startDate === event.endDate
		? `${start} ${event.startTime}〜${event.endTime}`
		: `${start} ${event.startTime}〜${end} ${event.endTime}`;
};

/** その日の予定を、カレンダーアプリと同じ順に並べる（終日の予定が先、そのあと始まる時刻の早い順） */
export const sortForDay = (
	events: PublicEvent[],
	dateKey: string,
): PublicEvent[] =>
	events
		.filter((e) => e.startDate <= dateKey && dateKey <= e.endDate)
		.sort((a, b) => {
			// その日のうちに始まる時刻（終日・前の日から続く予定は、一番上）
			const startOn = (e: PublicEvent) =>
				e.allDay || e.startDate < dateKey ? "" : (e.startTime ?? "");
			return startOn(a).localeCompare(startOn(b));
		});

// 日付と時刻をつないだ文字（「2026-12-09 10:00」）。この形なら、文字のまま前後を比べられる
const at = (date: string, time: string) => `${date} ${time}`;

/**
 * 入れようとしている時間と重なる、時刻のある予定（終日の予定は、時間が重なるとは考えない）
 * 同じ時間帯には予定を入れられないので、重なる予定があれば、その名前を出して入れられないようにする
 */
export const findOverlaps = (
	events: PublicEvent[],
	range: {
		startDate: string;
		endDate: string;
		startTime: string;
		endTime: string;
	},
): PublicEvent[] =>
	events.filter(
		(e) =>
			!e.allDay &&
			e.startTime !== null &&
			e.endTime !== null &&
			at(range.startDate, range.startTime) < at(e.endDate, e.endTime) &&
			at(e.startDate, e.startTime) < at(range.endDate, range.endTime),
	);

/**
 * その日の、まだ予定が入っていない時間（length 分）を探す
 * 9:00 から探し、空いていなければ、予定が終わる時刻（30分単位に切り上げ）を順に試す
 * 見つからなければ 10:00〜11:00
 */
export const findFreeSlot = (
	events: PublicEvent[],
	dateKey: string,
	length = 60,
): { startTime: string; endTime: string } => {
	const DAY_START = 9 * 60; // 9:00 から探す
	const LAST = 23 * 60 + 59; // 23:59 まで
	const endsOnDay = events
		.filter((e) => !e.allDay && e.endDate === dateKey && e.endTime)
		.map((e) => Math.ceil(toMinutes(e.endTime as string) / 30) * 30);
	const candidates = [...new Set([DAY_START, ...endsOnDay])]
		.filter((start) => start >= DAY_START && start + length <= LAST)
		.sort((a, b) => a - b);
	for (const start of candidates) {
		const slot = {
			startTime: formatMinutes(start),
			endTime: formatMinutes(start + length),
		};
		if (
			findOverlaps(events, { startDate: dateKey, endDate: dateKey, ...slot })
				.length === 0
		) {
			return slot;
		}
	}
	return { startTime: "10:00", endTime: "11:00" };
};
