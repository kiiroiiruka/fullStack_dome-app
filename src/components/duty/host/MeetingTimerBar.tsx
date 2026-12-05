//会の画面の下（「前へ」「次へ」のすぐ上）に出す、好きな分数のタイマー
// 「タイマー」を押して分を選ぶと数え始める。0 になったら音と振動で知らせる
// 項目が変わっても止まらない（会の全体で使えるように）
import { IonButton, IonIcon, useIonActionSheet } from "@ionic/react";
import { close, pause, play, timer } from "ionicons/icons";
import { formatTimer, useAlarmTimer } from "@/hooks/useAlarmTimer"; //止めたり再開したりできるタイマー
import styles from "./MeetingTimerBar.module.css";

// タイマーで選べる分
const MINUTE_CHOICES = [1, 2, 3, 5, 7, 10, 15];

//関数
const MeetingTimerBar = () => {
	const alarm = useAlarmTimer();
	const [presentActionSheet] = useIonActionSheet();

	// 「タイマー」を押したとき：何分にするかを下から選ぶ
	const chooseMinutes = () =>
		presentActionSheet({
			header: "何分のタイマーにしますか？",
			buttons: [
				...MINUTE_CHOICES.map((m) => ({
					text: `${m}分`,
					handler: () => alarm.start(m),
				})),
				{ text: "やめる", role: "cancel" },
			],
		});

	return (
		<div className={styles.bar}>
			{alarm.minutes === null ? (
				<IonButton
					fill="outline"
					color="success"
					className={styles.setButton}
					onClick={chooseMinutes}
				>
					<IonIcon slot="start" icon={timer} aria-hidden="true" />
					タイマー
				</IonButton>
			) : (
				<div
					className={`${styles.alarm} ${alarm.isFinished ? styles.finished : ""}`}
				>
					<span className={styles.alarmTime} role="timer" aria-live="off">
						{alarm.isFinished ? "時間です" : formatTimer(alarm.secondsLeft)}
					</span>
					{!alarm.isFinished && (
						<IonButton
							fill="clear"
							size="small"
							color={alarm.isRunning ? "medium" : "success"}
							aria-label={alarm.isRunning ? "一時停止" : "再開"}
							onClick={() => (alarm.isRunning ? alarm.pause() : alarm.start())}
						>
							<IonIcon slot="icon-only" icon={alarm.isRunning ? pause : play} />
						</IonButton>
					)}
					<IonButton
						fill="clear"
						size="small"
						color="medium"
						aria-label="タイマーを消す"
						onClick={alarm.reset}
					>
						<IonIcon slot="icon-only" icon={close} />
					</IonButton>
				</div>
			)}
		</div>
	);
};

export default MeetingTimerBar;
