//1日のスケジュール（黄色い箱。メンバーの画面と、自分のスケホの画面で使う）
// 午前と午後の2本の時間の帯と、その下の予定の一覧。帯か一覧で予定を押すと、両方の同じ予定が光る
// showList を false にすると、一覧を出さずに帯だけにする（自分のスケホの画面のように、小さく見せたいとき）

import { useState } from "react";
import type { ScheduleEvent } from "@/api/schedule"; //予定1つ分の型
import DinnerBadge from "@/components/schedule/common/DinnerBadge"; //夕飯の有り／無し
import TimeBar from "@/components/schedule/common/TimeBar"; //時間の帯
import { minutesOfDay } from "@/utils/time"; //時刻の計算
import styles from "./DaySchedule.module.css";
import EventList from "./EventList"; //予定の一覧

// 午前と午後の帯（0時からの分）
// 1日分を1本にすると短い予定の名前が入らないので、2本に分ける（1時間あたりの幅が2倍になる）
const HALF_DAYS = [
	{ label: "午前", from: 0, to: 12 * 60 },
	{ label: "午後", from: 12 * 60, to: 24 * 60 },
];

//型
type Props = {
	events: ScheduleEvent[]; // その日の予定
	hasDinner: boolean; // 寮で夕飯を食べるかどうか
	now: Date | null; // 今の時刻（今の位置の印に使う）。明日の予定など、今の印を出さないときは null
	showList?: boolean; // 帯の下に予定の一覧を出すか（省略すると出す）
};

//関数
const DaySchedule = ({ events, hasDinner, now, showList = true }: Props) => {
	// 選んでいる予定（帯か一覧を押すと選ぶ。同じ予定をもう一度押すとやめる）
	// count は選ぶたびに増やして、帯の予定が大きくなる動きを毎回動かすのに使う
	const [selected, setSelected] = useState<{
		start: string;
		count: number;
	} | null>(null);
	const handleSelect = (start: string) =>
		setSelected((prev) =>
			prev?.start === start ? null : { start, count: (prev?.count ?? 0) + 1 },
		);
	const nowMinutes = now ? minutesOfDay(now) : -1; // -1：帯の外なので、今の印も「今」の強調も出ない

	return (
		<section className={styles.day}>
			<div className={styles.dayHeader}>
				<h2 className={styles.dayTitle}>一日のスケジュール</h2>
				<DinnerBadge hasDinner={hasDinner} />
			</div>
			{HALF_DAYS.map((half) => (
				<div key={half.label} className={styles.halfDay}>
					<span className={styles.halfDayLabel}>{half.label}</span>
					<TimeBar
						events={events}
						from={half.from}
						to={half.to}
						tickStep={3 * 60}
						now={nowMinutes}
						selectedStart={selected?.start ?? null}
						selectCount={selected?.count ?? 0}
						onSelect={handleSelect}
					/>
				</div>
			))}
			{/* 帯では短い予定の名前が入りきらないので、下に一覧でも出す */}
			{/* 行を押すと、帯の同じ予定が光る（帯を押すと、一覧の同じ行が光る） */}
			{showList && (
				<EventList
					events={events}
					now={nowMinutes}
					selectedStart={selected?.start ?? null}
					onSelect={handleSelect}
				/>
			)}
		</section>
	);
};

export default DaySchedule;
