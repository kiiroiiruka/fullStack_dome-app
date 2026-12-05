//会の画面のいちばん上に出す時計（今の時刻を秒まで出す。1秒ごとに動く）
// 項目ごとの時間を計るときは、項目の下のタイマー（MeetingTimer）を使う
import { useNow } from "@/hooks/useNow"; //今の時刻
import styles from "./MeetingClock.module.css";

// 2けたにする（7 → "07"）
const pad = (n: number) => String(n).padStart(2, "0");

//関数
const MeetingClock = () => {
	const now = useNow(1000); // 1秒ごとに更新する

	return (
		<div className={styles.clock}>
			<span className={styles.label}>現在時刻</span>
			<time className={styles.time}>
				{pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}
			</time>
		</div>
	);
};

export default MeetingClock;
