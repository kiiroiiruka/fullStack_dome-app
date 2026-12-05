//カレンダーで選んだ日の予定の一覧（カレンダーアプリのように、時刻と名前を並べる）
// 終日の予定が先、そのあと始まる時刻の早い順。何日も続く予定には、期間も小さく出す
// まだ見ていない予定には「新着」の印。自分が編集しているときは、それぞれに消すボタンを出す
import { IonButton, IonIcon } from "@ionic/react";
import { trashOutline } from "ionicons/icons";
import type { PublicEvent } from "@/api/publicSchedule"; //予定1つ分の型
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import { formatEventPeriod, sortForDay, timeLabelOn } from "./eventTime"; //時刻の出し方
import styles from "./PublicDayEvents.module.css";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

//型
type Props = {
	dateKey: string; // 選んでいる日（「2026-12-09」）
	events: PublicEvent[]; // 表示している月の予定（この中から、その日にかかるものを出す）
	isEditing: boolean; // 自分が編集しているか（消すボタンを出す）
	onDelete: (event: PublicEvent) => void; // 消すボタンを押したとき
};

//関数
const PublicDayEvents = ({ dateKey, events, isEditing, onDelete }: Props) => {
	const date = new Date(`${dateKey}T00:00:00`);
	const dayEvents = sortForDay(events, dateKey);

	return (
		<section className={styles.section}>
			<h2 className={styles.title}>
				{date.getMonth() + 1}月{date.getDate()}日（{WEEKDAYS[date.getDay()]}
				）の予定
			</h2>
			{dayEvents.map((event) => (
				<div key={event.id} className={newBadgeStyles.wrapper}>
					<div
						className={`${styles.event} ${event.isNew ? newBadgeStyles.newCard : ""}`}
					>
						{/* 左：その日の時刻（「終日」「20:00〜21:30」など） */}
						<span className={styles.time}>{timeLabelOn(event, dateKey)}</span>
						{/* 右：名前と、何日も続く予定なら期間 */}
						<div className={styles.body}>
							<span className={styles.name}>{event.title}</span>
							{event.startDate !== event.endDate && (
								<span className={styles.period}>
									{formatEventPeriod(event)}
								</span>
							)}
						</div>
						{isEditing && (
							<IonButton
								fill="clear"
								color="medium"
								className={styles.delete}
								aria-label={`${event.title}を消す`}
								onClick={() => onDelete(event)}
							>
								<IonIcon slot="icon-only" icon={trashOutline} />
							</IonButton>
						)}
					</div>
					{event.isNew && <NewBadge />}
				</div>
			))}
			{dayEvents.length === 0 && (
				<p className={styles.empty}>この日の予定はありません</p>
			)}
		</section>
	);
};

export default PublicDayEvents;
