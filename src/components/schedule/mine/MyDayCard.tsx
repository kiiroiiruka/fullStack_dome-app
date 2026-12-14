//自分の今日／明日のスケホの箱（自分のスケホの画面で使う）
// 見出し（「今日の予定」と日付）と「編集する」ボタン、その下に1日の帯
// まだ入力していなければ、点線の箱に案内と大きい「予定を入力する」ボタンを出す（右上の「編集する」は出さない）
import { IonButton, IonIcon } from "@ionic/react";
import { create } from "ionicons/icons";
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
	const editPath = `/tabs/schedule/mine/${day}`; // 入力・編集の画面
	return (
		<section className={styles.card}>
			<div className={styles.header}>
				<h2 className={styles.title}>
					{LABELS[day]}
					<span className={styles.date}>{formatDate(schedule.date)}</span>
				</h2>
				{schedule.isEntered && (
					<IonButton size="small" className={styles.edit} routerLink={editPath}>
						編集する
					</IonButton>
				)}
			</div>
			{schedule.isEntered ? (
				<DaySchedule
					events={schedule.events}
					hasDinner={schedule.hasDinner}
					now={day === "today" ? now : null}
					showList={false}
				/>
			) : (
				// まだ入力していないとき：案内のすぐ下に、押しやすい大きいボタンを出す
				<div className={styles.empty}>
					<p className={styles.emptyText}>
						<span className={styles.mark}>未</span>
						まだ入力していません
					</p>
					<IonButton className={styles.enter} routerLink={editPath}>
						<IonIcon slot="start" icon={create} aria-hidden="true" />
						予定を入力する
					</IonButton>
				</div>
			)}
		</section>
	);
};

export default MyDayCard;
