//時間の帯（予定を横に並べて、今の時刻に点を出す）
// スケホのカードでは前後1時間、その人の画面では1日分を表示する
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import { formatMinutes, toMinutes } from "@/utils/time"; //時刻の計算
import styles from "./TimeBar.module.css";

//型
type Props = {
	events: ScheduleEvent[]; // 予定
	from: number; // 帯の左端の時刻（0時からの分）
	to: number; // 帯の右端の時刻（0時からの分）
	tickStep: number; // 目盛りの間隔（分）
	now: number; // 今の時刻（0時からの分）
};

//関数
const TimeBar = ({ events, from, to, tickStep, now }: Props) => {
	// 時刻 → 帯の左端からの位置（%）
	const toPercent = (minutes: number) => ((minutes - from) / (to - from)) * 100;

	// 目盛り：帯の中の、tickStep ちょうどの時刻（tickStep が60なら 11:00・12:00 …）
	const ticks: number[] = [];
	for (
		let minutes = Math.ceil(from / tickStep) * tickStep;
		minutes <= to;
		minutes += tickStep
	) {
		ticks.push(minutes);
	}

	// 目盛りの時刻の文字は、目盛りの真ん中に置く。ただし帯の端の近くでは、帯からはみ出さないように寄せる
	const tickLabelShift = (percent: number) =>
		percent < 8 ? "0%" : percent > 92 ? "-100%" : "-50%";

	// 帯の中に入る予定だけを、帯からはみ出す分を切って並べる
	const shownEvents = events
		.map((event) => ({
			...event,
			left: Math.max(toMinutes(event.start), from),
			right: Math.min(toMinutes(event.end), to),
			isNow: toMinutes(event.start) <= now && now < toMinutes(event.end),
		}))
		.filter((event) => event.left < event.right);

	// 読み上げ用の説明（例：「11:00〜12:00 食事買い出し、…」）
	const description =
		shownEvents.length > 0
			? shownEvents
					.map((event) => `${event.start}〜${event.end} ${event.title}`)
					.join("、")
			: "予定なし";

	return (
		<div className={styles.timeBar}>
			{/* 上：目盛りの時刻 */}
			<div className={styles.ticks} aria-hidden="true">
				{ticks.map((minutes) => (
					<span
						key={minutes}
						className={styles.tick}
						style={{
							left: `${toPercent(minutes)}%`,
							transform: `translateX(${tickLabelShift(toPercent(minutes))})`,
						}}
					>
						{formatMinutes(minutes)}
					</span>
				))}
			</div>

			{/* 下：予定の帯 */}
			<div className={styles.track} role="img" aria-label={description}>
				{ticks.map((minutes) => (
					<span
						key={minutes}
						className={styles.tickLine}
						style={{ left: `${toPercent(minutes)}%` }}
					/>
				))}
				{shownEvents.map((event) => (
					<div
						key={`${event.start}-${event.title}`}
						className={`${styles.event} ${event.isNow ? styles.current : ""}`}
						style={{
							left: `${toPercent(event.left)}%`,
							width: `${toPercent(event.right) - toPercent(event.left)}%`,
						}}
					>
						<span className={styles.eventTitle}>{event.title}</span>
					</div>
				))}
				{/* 今の時刻の点 */}
				{from <= now && now <= to && (
					<span className={styles.now} style={{ left: `${toPercent(now)}%` }} />
				)}
			</div>
		</div>
	);
};

export default TimeBar;
