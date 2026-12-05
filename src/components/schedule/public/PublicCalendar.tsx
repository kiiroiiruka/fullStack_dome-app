//公的な予定表のカレンダー（予定がある日を青くする。何日も続く予定は、最初と最後の日を濃い青にする）
// まだ見ていない予定は、始まる日のマスの右上に赤い点を出す
// マスを押すと、その日を選べる（選んだ日の予定は、カレンダーの下に時刻つきで出す）
import type { PublicEvent } from "@/api/publicSchedule"; //予定1つ分の型
import MonthCalendar from "@/components/calendar/MonthCalendar"; //1か月のカレンダー
import styles from "./PublicCalendar.module.css";

//型
type Props = {
	year: number; // 表示する年
	month: number; // 表示する月（1〜12）
	events: PublicEvent[]; // その月にかかる予定
	isLoading: boolean; // 予定を読み込んでいる途中かどうか
	onChangeMonth: (year: number, month: number) => void; // 前の月・次の月に切り替える
	selectedDate: string; // 選んでいる日（「2026-12-05」）
	onSelectDay: (dateKey: string) => void; // マスを押したとき
};

//関数
const PublicCalendar = ({ events, ...calendarProps }: Props) => {
	return (
		<MonthCalendar
			{...calendarProps}
			renderDay={(dateKey) => {
				// その日にかかる予定（日付は「2026-12-05」の形なので、文字のまま比べられる）
				const dayEvents = events.filter(
					(e) => e.startDate <= dateKey && dateKey <= e.endDate,
				);
				if (dayEvents.length === 0) return {};
				const isEdge = dayEvents.some(
					(e) => e.startDate === dateKey || e.endDate === dateKey,
				);
				const hasNew = dayEvents.some(
					(e) => e.isNew && e.startDate === dateKey,
				);
				return {
					className: isEdge ? styles.edge : styles.inRange,
					content: (
						<>
							{/* その日の予定の名前（入りきらない分は「…」にする） */}
							<span className={styles.title}>{dayEvents[0].title}</span>
							{hasNew && (
								<span className={styles.newDot}>
									<span className={styles.visuallyHidden}>新着</span>
								</span>
							)}
						</>
					),
				};
			}}
			legends={[{ label: "予定がある日", className: styles.edge }]}
		/>
	);
};

export default PublicCalendar;
