//1か月のカレンダー（前の月・次の月に切り替えられる。担当表・公的な予定表で使い回す）
// それぞれの日のマスに何を出すか・何色にするかは、使う側が renderDay で決める
// 今日のマスは、いつも枠で囲む
// onSelectDay を渡すと、マスを押して日を選べる（選んだ日は selectedDate。黒い枠で囲む）
import { IonButton, IonIcon, IonSpinner } from "@ionic/react";
import { chevronBack, chevronForward } from "ionicons/icons";
import type { ReactNode } from "react";
import { toDateKey } from "@/utils/time"; //日付を「2026-12-05」にする
import styles from "./MonthCalendar.module.css";

// 曜日の見出し（日曜はじまり）
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

// 1日分のマスの見た目
export type CalendarDay = {
	className?: string; // マスに付けるクラス（色を付けるなど）
	content?: ReactNode; // 日付の下に出すもの（担当者の名前など）
};

// 色の説明1つ分
export type CalendarLegend = {
	label: string; // 説明の文字（「あなたの担当日」など）
	className: string; // 色見本に付けるクラス（マスと同じ色にする）
};

//型
type Props = {
	year: number; // 表示する年
	month: number; // 表示する月（1〜12）
	isLoading: boolean; // その月のデータを読み込んでいる途中かどうか（年月の横にくるくるを出す）
	onChangeMonth: (year: number, month: number) => void; // 前の月・次の月に切り替える
	renderDay: (dateKey: string) => CalendarDay; // その日（「2026-12-05」）のマスの見た目
	legends?: CalendarLegend[]; // 色の説明（「今日」の説明は、いつも最後に付く）
	selectedDate?: string; // 選んでいる日（「2026-12-05」）
	onSelectDay?: (dateKey: string) => void; // マスを押したとき（渡さなければ押せない）
};

//関数
const MonthCalendar = ({
	year,
	month,
	isLoading,
	onChangeMonth,
	renderDay,
	legends = [],
	selectedDate,
	onSelectDay,
}: Props) => {
	// カレンダーのマス目：月の初日の曜日まで空きマスを入れてから、1日〜月末を並べる
	const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0：日曜
	const daysInMonth = new Date(year, month, 0).getDate();
	const cells: (number | null)[] = [
		...Array<null>(firstWeekday).fill(null),
		...Array.from({ length: daysInMonth }, (_, index) => index + 1),
	];
	const todayKey = toDateKey(new Date()); // 今日（枠で囲む）

	// 前の月・次の月へ（12月の次は翌年の1月）
	const moveMonth = (diff: number) => {
		const moved = new Date(year, month - 1 + diff, 1);
		onChangeMonth(moved.getFullYear(), moved.getMonth() + 1);
	};

	// 日曜は赤、土曜は青
	const weekdayClass = (weekday: number) =>
		weekday === 0 ? styles.sunday : weekday === 6 ? styles.saturday : "";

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

			<div className={styles.grid}>
				{/* 曜日の見出し */}
				{WEEKDAYS.map((weekday, index) => (
					<div
						key={weekday}
						className={`${styles.weekday} ${weekdayClass(index)}`}
					>
						{weekday}
					</div>
				))}

				{/* 日付のマス目（日付と、使う側が決めた中身） */}
				{cells.map((day, index) => {
					if (day === null) {
						// biome-ignore lint/suspicious/noArrayIndexKey: 空きマスは位置だけが意味を持つため
						return <div key={`empty-${index}`} />;
					}
					const dateKey = toDateKey(new Date(year, month - 1, day));
					const { className = "", content } = renderDay(dateKey);
					const cellClass = [
						styles.day,
						className,
						dateKey === todayKey ? styles.today : "",
						dateKey === selectedDate ? styles.selected : "",
					].join(" ");
					const inner = (
						<>
							<span
								className={`${styles.dayNumber} ${weekdayClass(index % 7)}`}
							>
								{day}
							</span>
							{content}
						</>
					);
					// 日を選べるときは、マスをボタンにする
					return onSelectDay ? (
						<button
							key={dateKey}
							type="button"
							className={`${cellClass} ${styles.button}`}
							aria-pressed={dateKey === selectedDate}
							aria-label={`${month}月${day}日`}
							onClick={() => onSelectDay(dateKey)}
						>
							{inner}
						</button>
					) : (
						<div key={dateKey} className={cellClass}>
							{inner}
						</div>
					);
				})}
			</div>

			{/* 色の説明 */}
			<div className={styles.legend}>
				{legends.map((legend) => (
					<span key={legend.label} className={styles.legendItem}>
						<span
							className={`${styles.swatch} ${legend.className}`}
							aria-hidden="true"
						/>
						{legend.label}
					</span>
				))}
				<span className={styles.legendItem}>
					<span
						className={`${styles.swatch} ${styles.todaySwatch}`}
						aria-hidden="true"
					/>
					今日
				</span>
			</div>
		</div>
	);
};

export default MonthCalendar;
