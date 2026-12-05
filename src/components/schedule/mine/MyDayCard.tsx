//自分の今日／明日のスケホの箱（自分のスケホの画面で使う）
// 見出し（「今日の予定」と日付）と「編集する」ボタン、その下に1日の帯。まだ入力していなければ、その案内を出す
import { IonButton } from "@ionic/react";
import type { MyDaySchedule, ScheduleDay } from "@/api/schedule"; //自分のスケホの型
import DaySchedule from "@/components/schedule/common/DaySchedule"; //1日のスケジュール
import styles from "./MyDayCard.module.css";

// 見出しの文字
const LABELS: Record<ScheduleDay, string> = {
	today: "今日の予定",
	tomorrow: "明日の予定",
};

//型
type Props = {
	day: ScheduleDay; // 今日か明日か
	schedule: MyDaySchedule; // その日の自分のスケホ
	now: Date; // 今の時刻（今日の帯にだけ、今の位置の印を出す）
};

// 「2026-12-06」→「12月6日（日）」
const formatDate = (dateKey: string) => {
	const date = new Date(`${dateKey}T00:00`);
	const weekday = "日月火水木金土"[date.getDay()];
	return `${date.getMonth() + 1}月${date.getDate()}日（${weekday}）`;
};

//関数
const MyDayCard = ({ day, schedule, now }: Props) => {
	return (
		<section className={styles.card}>
			<div className={styles.header}>
				<h2 className={styles.title}>
					{LABELS[day]}
					<span className={styles.date}>{formatDate(schedule.date)}</span>
				</h2>
				<IonButton
					size="small"
					className={styles.edit}
					routerLink={`/tabs/schedule/mine/${day}`}
				>
					{schedule.isEntered ? "編集する" : "入力する"}
				</IonButton>
			</div>
			{schedule.isEntered ? (
				<DaySchedule
					events={schedule.events}
					hasDinner={schedule.hasDinner}
					now={day === "today" ? now : null}
					showList={false}
				/>
			) : (
				// まだ入力していないとき
				<p className={styles.empty}>
					<span className={styles.mark}>未</span>
					まだ入力していません
				</p>
			)}
		</section>
	);
};

export default MyDayCard;
