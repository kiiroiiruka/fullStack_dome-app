//予定の一覧（「06:30〜07:00 訓読会」の形で縦に並べる。終わる時刻を書いていなければ、次の予定が始まる時刻）
// 1日分の時間の帯では短い予定の名前が入りきらないので、帯の下に置いて全部読めるようにする
// 行の左の丸は、時間の帯の予定と同じ色。onSelect を渡すと行を押せるようになり、選んだ行は光る
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import { eventColorOf } from "@/components/schedule/common/eventColors"; //予定の色
import { isOngoing, toScheduleRanges } from "@/utils/schedule"; //予定の終わる時刻の計算
import styles from "./EventList.module.css";

//型
type Props = {
	events: ScheduleEvent[]; // 予定
	now: number; // 今の時刻（0時からの分）。今やっている予定を目立たせる
	selectedStart?: string | null; // 選んでいる予定の始まる時刻（選んでいなければ null）
	onSelect?: (start: string) => void; // 行を押したとき（渡さなければ押せない）
};

//関数
const EventList = ({ events, now, selectedStart = null, onSelect }: Props) => {
	if (events.length === 0)
		return <p className={styles.empty}>予定はありません</p>;

	return (
		<ul className={styles.list}>
			{toScheduleRanges(events).map((event) => {
				const isNow = isOngoing(event, now);
				const isSelected = event.start === selectedStart;
				const className = [
					styles.item,
					isNow ? styles.current : "",
					isSelected ? styles.selected : "",
				].join(" ");
				const content = (
					<>
						<span
							className={styles.dot}
							style={{ background: eventColorOf(event.index).border }}
							aria-hidden="true"
						/>
						<span className={styles.time}>
							{event.start}〜{event.end}
						</span>
						<span className={styles.title}>{event.title}</span>
						{isNow && <span className={styles.nowLabel}>今</span>}
					</>
				);
				return (
					<li key={`${event.start}-${event.title}`}>
						{onSelect ? (
							<button
								type="button"
								className={`${className} ${styles.button}`}
								aria-pressed={isSelected}
								onClick={() => onSelect(event.start)}
							>
								{content}
							</button>
						) : (
							<div className={className}>{content}</div>
						)}
					</li>
				);
			})}
		</ul>
	);
};

export default EventList;
