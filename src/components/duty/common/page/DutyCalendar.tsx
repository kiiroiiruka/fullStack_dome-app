//担当表のカレンダー（1日ごとに担当者の名前を出す。食当・司会などで使い回す）
// カレンダーそのもの（マス目・月の切り替え）は、公的な予定表と同じ MonthCalendar を使う
import type { DutyScheduleDay } from "@/api/duty"; //担当表の1日分の型
import MonthCalendar from "@/components/calendar/MonthCalendar"; //1か月のカレンダー
import styles from "./DutyCalendar.module.css";

//型
type Props = {
	year: number; // 表示する年
	month: number; // 表示する月（1〜12）
	days: DutyScheduleDay[]; // その月の担当表
	isLoading: boolean; // 担当表を読み込んでいる途中かどうか
	onChangeMonth: (year: number, month: number) => void; // 前の月・次の月に切り替える
};

//関数
const DutyCalendar = ({ days, ...calendarProps }: Props) => {
	// 日付から担当表を探せるようにしておく
	const dayByDate = new Map(days.map((day) => [day.date, day]));

	return (
		<MonthCalendar
			{...calendarProps}
			// その日の担当者の名前を出す。自分が担当の日は黄色にする
			renderDay={(dateKey) => {
				const schedule = dayByDate.get(dateKey);
				return {
					className: schedule?.isMine ? styles.mine : undefined,
					content: (
						<span className={styles.assignee}>
							{schedule?.assigneeName ?? ""}
						</span>
					),
				};
			}}
			legends={[{ label: "あなたの担当日", className: styles.mine }]}
		/>
	);
};

export default DutyCalendar;
