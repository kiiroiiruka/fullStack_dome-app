//担当表のカレンダー（1日ごとに担当者の名前を出す。食当・司会などで使い回す）
import { IonButton, IonIcon, IonSpinner } from "@ionic/react";
import { chevronBack, chevronForward } from "ionicons/icons";
import type { DutyScheduleDay } from "@/api/duty"; //担当表の1日分の型
import styles from "./DutyCalendar.module.css";

// 曜日の見出し（日曜はじまり）
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

// 日付を「2026-12-05」の形にする（担当表の date と同じ形）
const toDateKey = (year: number, month: number, day: number) =>
	`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

//型
type Props = {
	year: number; // 表示する年
	month: number; // 表示する月（1〜12）
	days: DutyScheduleDay[]; // その月の担当表
	isLoading: boolean; // 担当表を読み込んでいる途中かどうか
	onChangeMonth: (year: number, month: number) => void; // 前の月・次の月に切り替える
};

//関数
const DutyCalendar = ({
	year,
	month,
	days,
	isLoading,
	onChangeMonth,
}: Props) => {
	// 日付から担当表を探せるようにしておく
	const dayByDate = new Map(days.map((day) => [day.date, day]));

	// カレンダーのマス目：月の初日の曜日まで空きマスを入れてから、1日〜月末を並べる
	const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0：日曜
	const daysInMonth = new Date(year, month, 0).getDate();
	const cells: (number | null)[] = [
		...Array<null>(firstWeekday).fill(null),
		...Array.from({ length: daysInMonth }, (_, index) => index + 1),
	];

	// 今日（枠で囲む）
	const now = new Date();
	const todayKey = toDateKey(
		now.getFullYear(),
		now.getMonth() + 1,
		now.getDate(),
	);

	// 前の月・次の月へ（12月の次は翌年の1月）
	const moveMonth = (diff: number) => {
		const moved = new Date(year, month - 1 + diff, 1);
		onChangeMonth(moved.getFullYear(), moved.getMonth() + 1);
	};

	return (
		<div className={styles.calendar}>
			{/* 上：前の月・年月・次の月 */}
			<div className={styles.header}>
				<IonButton
					fill="clear"
					size="small"
					aria-label="前の月"
					onClick={() => moveMonth(-1)}
				>
					<IonIcon slot="icon-only" icon={chevronBack} />
				</IonButton>
				<span className={styles.monthLabel}>
					{year}年{month}月
					{isLoading && <IonSpinner name="dots" className={styles.spinner} />}
				</span>
				<IonButton
					fill="clear"
					size="small"
					aria-label="次の月"
					onClick={() => moveMonth(1)}
				>
					<IonIcon slot="icon-only" icon={chevronForward} />
				</IonButton>
			</div>

			{/* 曜日の見出し */}
			<div className={styles.grid}>
				{WEEKDAYS.map((weekday, index) => (
					<div
						key={weekday}
						className={`${styles.weekday} ${index === 0 ? styles.sunday : ""} ${index === 6 ? styles.saturday : ""}`}
					>
						{weekday}
					</div>
				))}

				{/* 日付のマス目（日付と、その日の担当者の名前） */}
				{cells.map((day, index) => {
					if (day === null) {
						// biome-ignore lint/suspicious/noArrayIndexKey: 空きマスは位置だけが意味を持つため
						return <div key={`empty-${index}`} />;
					}
					const dateKey = toDateKey(year, month, day);
					const schedule = dayByDate.get(dateKey);
					const weekday = index % 7;
					return (
						<div
							key={dateKey}
							className={[
								styles.day,
								schedule?.isMine ? styles.mine : "",
								dateKey === todayKey ? styles.today : "",
							].join(" ")}
						>
							<span
								className={`${styles.dayNumber} ${weekday === 0 ? styles.sunday : ""} ${weekday === 6 ? styles.saturday : ""}`}
							>
								{day}
							</span>
							<span className={styles.assignee}>
								{schedule?.assigneeName ?? ""}
							</span>
						</div>
					);
				})}
			</div>

			{/* 色の説明 */}
			<div className={styles.legend}>
				<span className={styles.legendMine} aria-hidden="true" />
				あなたの担当日
				<span className={styles.legendToday} aria-hidden="true" />
				今日
			</div>
		</div>
	);
};

export default DutyCalendar;
