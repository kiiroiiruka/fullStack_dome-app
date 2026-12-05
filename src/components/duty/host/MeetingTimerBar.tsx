//会の画面の下（「前へ」「次へ」のすぐ上）に出す、時間を計る段
// ・左：今の項目を始めてから何分経ったか（ストップウォッチ）。「次へ」「前へ」で項目が変わると 0:00 から数え直す
//       「何分経ったから次へ進もう」と決めやすくする
// ・右：好きな分数のタイマー。「タイマー」を押して分を選ぶと数え始める。0 になったら音と振動で知らせる
//       項目が変わっても止まらない（会の全体で使えるように）
import { IonButton, IonIcon, useIonActionSheet } from "@ionic/react";
import { close, pause, play, stopwatch, timer } from "ionicons/icons";
import { useState } from "react";
import { formatTimer, useAlarmTimer } from "@/hooks/useAlarmTimer"; //止めたり再開したりできるタイマー
import { useNow } from "@/hooks/useNow"; //今の時刻
import styles from "./MeetingTimerBar.module.css";

// タイマーで選べる分
const MINUTE_CHOICES = [1, 2, 3, 5, 7, 10, 15];

//型
type Props = {
	stepIndex: number; // 今の項目の番号（変わったらストップウォッチを 0:00 に戻す）
};

//関数
const MeetingTimerBar = ({ stepIndex }: Props) => {
	const now = useNow(1000); // 1秒ごとに更新する
	const alarm = useAlarmTimer();
	const [presentActionSheet] = useIonActionSheet();

	// 今の項目を始めた時刻（項目が変わった瞬間に、今の時刻にする）
	const [step, setStep] = useState(stepIndex);
	const [stepStartedAt, setStepStartedAt] = useState(() => Date.now());
	if (step !== stepIndex) {
		setStep(stepIndex);
		setStepStartedAt(Date.now());
	}
	const stepSeconds = Math.floor(
		Math.max(0, now.getTime() - stepStartedAt) / 1000,
	);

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
			{/* 左：この項目の経過時間 */}
			<div className={styles.stopwatch} role="timer" aria-live="off">
				<IonIcon icon={stopwatch} aria-hidden="true" />
				<span className={styles.label}>この項目</span>
				<span className={styles.time}>{formatTimer(stepSeconds)}</span>
			</div>

			{/* 右：タイマー */}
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
