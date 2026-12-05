//公的な予定表に予定を入れる欄（自分が編集しているときだけ出す）
// カレンダーで選んでいる日に、予定の名前・「終日」かどうか・何時から何時までを入れる（日付は入れない）
// 時刻は、その日のまだ予定が入っていない時間（1時間）を最初から入れておく
// 同じ時間帯には予定を入れられない（いつも注意書きを出しておき、重なったらその予定の名前を出してボタンを押せなくする）
// 終日の予定は時間が重ならないとみなす（その日に終日の予定があることは知らせる）
// ボタンを押せないときは、その理由をボタンの上に出す
import { IonButton, IonIcon, IonInput, IonToggle } from "@ionic/react";
import { add } from "ionicons/icons";
import { useEffect, useRef, useState } from "react";
import type { PublicEvent, PublicEventInput } from "@/api/publicSchedule"; //予定・入れる中身の型
import { formatMinutes, toMinutes } from "@/utils/time"; //時刻の計算
import { findFreeSlot, findOverlaps, formatEventPeriod } from "./eventTime"; //空いている時間・重なり
import styles from "./PublicEventForm.module.css";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

// 「2026-12-07」→「12月7日（月）」
const formatDayLabel = (dateKey: string): string => {
	const date = new Date(`${dateKey}T00:00:00`);
	return `${date.getMonth() + 1}月${date.getDate()}日（${WEEKDAYS[date.getDay()]}）`;
};

const MAX_LENGTH = 20; // 予定の名前の最大の長さ（バックエンドと同じ）

//型
type Props = {
	dateKey: string; // 予定を入れる日（カレンダーで選んでいる日「2026-12-05」）
	events: PublicEvent[]; // もう入っている予定（空いている時間を探す・重なりを確かめるのに使う）
	onAdd: (input: PublicEventInput) => Promise<boolean>; // 入れる（できたら true。true なら名前を空にする）
};

//関数
const PublicEventForm = ({ dateKey, events, onAdd }: Props) => {
	const [title, setTitle] = useState("");
	const [allDay, setAllDay] = useState(false);
	const [startTime, setStartTime] = useState("10:00");
	const [endTime, setEndTime] = useState("11:00");
	const [isSaving, setIsSaving] = useState(false);

	// カレンダーで日を選んだら（予定を入れたあとも）、その日の空いている時間に合わせる
	// events は読み込むたびに新しい配列になるので、中身（ID と時刻）が変わったときだけ動かす
	const eventsKey = events
		.map((e) => `${e.id}:${e.startDate}${e.startTime}-${e.endDate}${e.endTime}`)
		.join(",");
	const eventsRef = useRef(events);
	eventsRef.current = events;
	// biome-ignore lint/correctness/useExhaustiveDependencies: eventsKey は events の中身が変わったことを知らせるためのもの
	useEffect(() => {
		const slot = findFreeSlot(eventsRef.current, dateKey);
		setStartTime(slot.startTime);
		setEndTime(slot.endTime);
	}, [dateKey, eventsKey]);

	// 入れようとしている時間と重なる予定（時刻があるときだけ確かめる）
	const overlaps =
		allDay || !startTime || !endTime
			? []
			: findOverlaps(events, {
					startDate: dateKey,
					endDate: dateKey,
					startTime,
					endTime,
				});

	// その日の終日の予定（入れることはできるが、あることを知らせる）
	const allDayEvents = events.filter(
		(e) => e.allDay && e.startDate <= dateKey && dateKey <= e.endDate,
	);

	// ボタンを押せない理由（押せるときは null）。上から順に確かめる
	// error：赤字で出す（直さないと入れられないもの）、hint：灰色で出す（まだ入れていないだけのもの）
	const blocker: { kind: "error" | "hint"; text: string } | null =
		title.trim() === ""
			? { kind: "hint", text: "予定の名前を入れてください" }
			: !allDay && (startTime === "" || endTime === "")
				? { kind: "hint", text: "何時から何時までかを選んでください" }
				: !allDay && endTime <= startTime
					? {
							kind: "error",
							text: "終わる時刻は、始まる時刻より後にしてください",
						}
					: overlaps.length > 0
						? {
								kind: "error",
								text: `${overlaps
									.map((e) => `「${e.title}」（${formatEventPeriod(e)}）`)
									.join("、")}と時間が重なっているため、入れられません`,
							}
						: null;
	const canAdd = !isSaving && blocker === null;

	const submit = async () => {
		if (!canAdd) return;
		setIsSaving(true);
		const ok = await onAdd({
			title: title.trim(),
			startDate: dateKey,
			endDate: dateKey,
			allDay,
			startTime: allDay ? null : startTime,
			endTime: allDay ? null : endTime,
		});
		setIsSaving(false);
		if (ok) setTitle("");
	};

	// 始まる時刻を変えたら、終わる時刻が前にならないよう、1時間後にずらす（23:59 まで）
	const changeTimes = (start: string, end: string) => {
		setStartTime(start);
		const isStartChanged = start !== startTime;
		if (isStartChanged && start && end <= start) {
			setEndTime(formatMinutes(Math.min(toMinutes(start) + 60, 23 * 60 + 59)));
			return;
		}
		setEndTime(end);
	};

	return (
		<form
			className={styles.form}
			onSubmit={(event) => {
				event.preventDefault(); // ページを読み込み直さない
				submit();
			}}
		>
			<h2 className={styles.title}>{formatDayLabel(dateKey)}に予定を入れる</h2>
			<IonInput
				className={styles.input}
				placeholder="予定の名前（例：ホーム会議）"
				aria-label="予定の名前"
				maxlength={MAX_LENGTH}
				value={title}
				onIonInput={(event) => setTitle(event.detail.value ?? "")}
			/>
			<IonToggle
				className={styles.allDay}
				checked={allDay}
				justify="space-between"
				onIonChange={(event) => setAllDay(event.detail.checked)}
			>
				終日
			</IonToggle>
			{/* 何時から何時まで（終日のときは出さない） */}
			{!allDay && (
				<div className={styles.times}>
					<IonInput
						className={`${styles.input} ${styles.time}`}
						type="time"
						label="何時から"
						labelPlacement="stacked"
						value={startTime}
						onIonInput={(event) =>
							changeTimes(event.detail.value ?? "", endTime)
						}
					/>
					<span className={styles.tilde} aria-hidden="true">
						〜
					</span>
					<IonInput
						className={`${styles.input} ${styles.time}`}
						type="time"
						label="何時まで"
						labelPlacement="stacked"
						value={endTime}
						onIonInput={(event) =>
							changeTimes(startTime, event.detail.value ?? "")
						}
					/>
				</div>
			)}
			{/* いつも出しておく決まり */}
			{!allDay && (
				<p className={styles.note}>※同じ時間帯には予定を入れられません</p>
			)}
			{/* その日に終日の予定があることを知らせる（入れることはできる） */}
			{allDayEvents.length > 0 && (
				<p className={styles.info}>
					この日は終日の予定
					{allDayEvents.map((e) => `「${e.title}」`).join("、")}
					があります
				</p>
			)}
			{/* ボタンを押せない理由 */}
			{blocker && (
				<p className={blocker.kind === "error" ? styles.error : styles.hint}>
					{blocker.text}
				</p>
			)}
			<IonButton type="submit" className={styles.add} disabled={!canAdd}>
				<IonIcon slot="start" icon={add} aria-hidden="true" />
				{isSaving ? "入れています…" : "この予定を入れる"}
			</IonButton>
		</form>
	);
};

export default PublicEventForm;
