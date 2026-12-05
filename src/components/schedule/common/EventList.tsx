//予定の一覧（「06:30〜07:00 訓読会」の形で縦に並べる）
// 1日分の時間の帯では短い予定の名前が入りきらないので、帯の下に置いて全部読めるようにする
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import { toMinutes } from "@/utils/time"; //時刻の計算
import styles from "./EventList.module.css";

//型
type Props = {
	events: ScheduleEvent[]; // 予定
	now: number; // 今の時刻（0時からの分）。今やっている予定を目立たせる
};

//関数
const EventList = ({ events, now }: Props) => {
	if (events.length === 0)
		return <p className={styles.empty}>予定はありません</p>;

	return (
		<ul className={styles.list}>
			{[...events]
				.sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
				.map((event) => {
					const isNow =
						toMinutes(event.start) <= now && now < toMinutes(event.end);
					return (
						<li
							key={`${event.start}-${event.title}`}
							className={`${styles.item} ${isNow ? styles.current : ""}`}
						>
							<span className={styles.time}>
								{event.start}〜{event.end}
							</span>
							<span className={styles.title}>{event.title}</span>
							{isNow && <span className={styles.nowLabel}>今</span>}
						</li>
					);
				})}
		</ul>
	);
};

export default EventList;
