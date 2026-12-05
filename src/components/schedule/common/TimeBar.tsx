//時間の帯（予定を横に並べて、今の時刻に点を出す）
// スケホのカードでは前後2時間、その人の画面では1日分を表示する
// 終わる時刻を書いていない予定は次の予定まで続く。予定のない時間（最初の予定より前・終わる時刻を書いた予定のあと）は斜線にする
// 予定名は、全部入りきるなら全部、入りきらなければ「食事買…」のように「…」で省略する
// 2文字も入らない短い予定は名前を出さない（途中で欠けた文字を出さないため）
// 予定は並び順で色分けする。onSelect を渡すと予定を押せるようになり、選んだ予定は少し大きくなって光る
import { useEffect, useRef, useState } from "react";
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import { isOngoing, toScheduleRanges } from "@/utils/schedule"; //予定の終わる時刻の計算
import { formatMinutes } from "@/utils/time"; //時刻の計算
import { eventColorOf } from "./eventColors"; //予定の色
import styles from "./TimeBar.module.css";

//型
type Props = {
	events: ScheduleEvent[]; // 予定
	from: number; // 帯の左端の時刻（0時からの分）
	to: number; // 帯の右端の時刻（0時からの分）
	tickStep: number; // 目盛りの間隔（分）
	now: number; // 今の時刻（0時からの分）
	selectedStart?: string | null; // 選んでいる予定の始まる時刻（選んでいなければ null）
	selectCount?: number; // 選ぶたびに増える数（同じ予定を選び直しても、もう一度大きくなるようにする）
	onSelect?: (start: string) => void; // 予定を押したとき（渡さなければ押せない）
};

// 予定名を出すのに最低限いる幅（px）のめやす（文字の大きさ 10px で1文字 10px ＋ 左右の余白 2px ずつ ＋ 枠線）
// 2文字以下ならその文字数ぶん、3文字以上なら「最初の2文字＋…」のぶん
const minTitleWidth = (title: string) =>
	(title.length <= 2 ? title.length * 10 : 2 * 10 + 10) + 6;

//関数
const TimeBar = ({
	events,
	from,
	to,
	tickStep,
	now,
	selectedStart = null,
	selectCount = 0,
	onSelect,
}: Props) => {
	// 帯の横幅（px）。予定名が入りきるかどうかを決めるのに使う。画面の幅が変わったら測り直す
	const trackRef = useRef<HTMLDivElement>(null);
	const [trackWidth, setTrackWidth] = useState(0);
	useEffect(() => {
		const track = trackRef.current;
		if (!track) return;
		const observer = new ResizeObserver(([entry]) =>
			setTrackWidth(entry.contentRect.width),
		);
		observer.observe(track);
		return () => observer.disconnect();
	}, []);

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
	const shownEvents = toScheduleRanges(events)
		.map((range) => ({
			...range,
			left: Math.max(range.startMinutes, from),
			right: Math.min(range.endMinutes, to),
			isNow: isOngoing(range, now),
		}))
		.filter((event) => event.left < event.right);

	// 予定のない時間（1日の最初の予定より前と、終わる時刻を書いた予定のあと）
	const freeTimes: { left: number; right: number }[] = [];
	let cursor = from;
	for (const event of shownEvents) {
		if (cursor < event.left)
			freeTimes.push({ left: cursor, right: event.left });
		cursor = Math.max(cursor, event.right);
	}
	if (cursor < to) freeTimes.push({ left: cursor, right: to });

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

			{/* 下：予定の帯（押せるときは、予定の1つ1つがボタンになる。押せないときは、帯全体を1つの画像として読み上げる） */}
			<div
				ref={trackRef}
				className={styles.track}
				{...(onSelect ? {} : { role: "img", "aria-label": description })}
			>
				{ticks.map((minutes) => (
					<span
						key={minutes}
						className={styles.tickLine}
						style={{ left: `${toPercent(minutes)}%` }}
					/>
				))}
				{/* 予定のない時間（斜線） */}
				{freeTimes.map((free) => (
					<span
						key={free.left}
						className={styles.free}
						style={{
							left: `${toPercent(free.left)}%`,
							width: `${toPercent(free.right) - toPercent(free.left)}%`,
						}}
					/>
				))}
				{shownEvents.map((event) => {
					const widthPercent = toPercent(event.right) - toPercent(event.left);
					// 最低限の幅があるときだけ、予定名を出す（入りきらない分は CSS で「…」にする）
					const showsTitle =
						(trackWidth * widthPercent) / 100 >= minTitleWidth(event.title);
					const isSelected = event.start === selectedStart;
					const color = eventColorOf(event.index);
					const className = [
						styles.event,
						event.isNow ? styles.current : "",
						isSelected ? styles.selected : "",
					].join(" ");
					const style = {
						left: `${toPercent(event.left)}%`,
						width: `${widthPercent}%`,
						background: color.background,
						borderColor: event.isNow ? undefined : color.border,
					};
					const title = showsTitle && (
						<span className={styles.eventTitle}>{event.title}</span>
					);
					// 選んだ予定は key を変えて作り直し、大きくなる動きを最初からもう一度動かす
					const key = `${event.start}-${isSelected ? selectCount : "off"}`;
					return onSelect ? (
						<button
							key={key}
							type="button"
							className={`${className} ${styles.button}`}
							style={style}
							aria-label={`${event.start}〜${event.end} ${event.title}`}
							aria-pressed={isSelected}
							onClick={() => onSelect(event.start)}
						>
							{title}
						</button>
					) : (
						<div key={key} className={className} style={style}>
							{title}
						</div>
					);
				})}
				{/* 今の時刻の点 */}
				{from <= now && now <= to && (
					<span className={styles.now} style={{ left: `${toPercent(now)}%` }} />
				)}
			</div>
		</div>
	);
};

export default TimeBar;
