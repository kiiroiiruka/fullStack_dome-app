//全体に送った連絡を、LINE のトーク画面のように並べる
// 古い順（上が古く、一番下が最新）に、日付ごとにまとめて出す
// 日付の見出し（今日・昨日・12月3日）は、スクロールしても画面の上に残る
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import NoticeCard from "@/components/schedule/common/NoticeCard"; //連絡1つ分のカード
import { formatDayLabel, toDateKey } from "@/utils/time"; //日付の計算
import styles from "./NoticeTimeline.module.css";

//型
type Props = {
	notices: Notice[]; // 出す連絡（古い順）
	now: Date; // 今の時刻（「今日」「昨日」の表示に使う）
	emptyText: string; // 1件もないときの文
};

//関数
const NoticeTimeline = ({ notices, now, emptyText }: Props) => {
	// 日付ごとにまとめる（古い順のまま。12月3日 → 昨日 → 今日 の順になる）
	const groups: { dateKey: string; label: string; notices: Notice[] }[] = [];
	for (const notice of notices) {
		const postedAt = new Date(notice.postedAt);
		const dateKey = toDateKey(postedAt);
		const last = groups.at(-1);
		if (last?.dateKey === dateKey) {
			last.notices.push(notice);
		} else {
			groups.push({
				dateKey,
				label: formatDayLabel(postedAt, now),
				notices: [notice],
			});
		}
	}

	if (groups.length === 0) return <p className={styles.empty}>{emptyText}</p>;

	return (
		<div className={styles.timeline}>
			{groups.map((group) => (
				// 1日分ずつ枠に入れる（日付の見出しが、その日の連絡を見ている間だけ上に残るように）
				<section key={group.dateKey} className={styles.day}>
					<p className={styles.dayLabel}>{group.label}</p>
					{group.notices.map((notice) => (
						<NoticeCard key={notice.id} notice={notice} />
					))}
				</section>
			))}
		</div>
	);
};

export default NoticeTimeline;
