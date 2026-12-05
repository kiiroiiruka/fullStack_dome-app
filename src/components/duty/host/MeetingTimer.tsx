//会の項目ごとのタイマー（例：全体祈祷 3分、精誠 7分。司会テンプレの項目に設定したもの）
// ・最初は「▶ 3分タイマー」のボタンだけ出す。押すと数え始める
// ・数えている間は残りの時間を大きく出し、「一時停止」「再開」「リセット」ができる
// ・0 になったら「時間です」と赤く出し、音を鳴らして端末を震わせる
import { IonButton, IonIcon } from "@ionic/react";
import { pause, play, refresh, timer } from "ionicons/icons";
import { formatTimer, useAlarmTimer } from "@/hooks/useAlarmTimer"; //止めたり再開したりできるタイマー
import styles from "./MeetingTimer.module.css";

//型
type Props = {
	minutes: number; // 何分のタイマーか
};

//関数
const MeetingTimer = ({ minutes }: Props) => {
	const alarm = useAlarmTimer();

	// まだ始めていないとき：ボタンだけ
	if (alarm.minutes === null) {
		return (
			<IonButton
				fill="outline"
				color="success"
				className={styles.startButton}
				onClick={() => alarm.start(minutes)}
			>
				<IonIcon slot="start" icon={timer} aria-hidden="true" />
				{minutes}分タイマー
			</IonButton>
		);
	}

	return (
		<div
			className={`${styles.timer} ${alarm.isFinished ? styles.finished : ""}`}
		>
			<div className={styles.display} role="timer" aria-live="off">
				<span className={styles.label}>{minutes}分タイマー</span>
				<span className={styles.time}>
					{alarm.isFinished ? "時間です" : formatTimer(alarm.secondsLeft)}
				</span>
			</div>
			<div className={styles.buttons}>
				{!alarm.isFinished &&
					(alarm.isRunning ? (
						<IonButton color="medium" onClick={alarm.pause}>
							<IonIcon slot="start" icon={pause} aria-hidden="true" />
							一時停止
						</IonButton>
					) : (
						<IonButton color="success" onClick={() => alarm.start()}>
							<IonIcon slot="start" icon={play} aria-hidden="true" />
							再開
						</IonButton>
					))}
				<IonButton fill="outline" color="medium" onClick={alarm.reset}>
					<IonIcon slot="start" icon={refresh} aria-hidden="true" />
					リセット
				</IonButton>
			</div>
		</div>
	);
};

export default MeetingTimer;
