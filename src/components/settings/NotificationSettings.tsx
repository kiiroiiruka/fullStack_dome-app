//通知設定（通知の ON/OFF・担当の日の個別の通知・通知のタイミング）
// タイミングは「毎日同じ時刻に通知」か「担当の何分前に通知」のどちらか
import { IonInput, IonItem, IonRadio, IonRadioGroup } from "@ionic/react";
import {
	type NotificationSettings as Notification,
	type NotificationTiming,
	updateNotification,
} from "@/api/settings"; //設定ページの API
import styles from "./Settings.module.css";
import ToggleRow from "./ToggleRow"; //名前と ON/OFF のスイッチ

//型
type Props = {
	notification: Notification;
	onChange: (notification: Notification) => void; // 画面の中身を変えたいとき
	// API を呼んで、成功・失敗のメッセージを出す（成功したら true）
	run: (task: () => Promise<void>, successMessage: string) => Promise<boolean>;
};

//関数
const NotificationSettings = ({ notification, onChange, run }: Props) => {
	// 通知設定を変える
	const change = (changes: Partial<Notification>, message: string) =>
		run(async () => onChange(await updateNotification(changes)), message);

	const off = !notification.enabled; // 通知が OFF なら、ほかは変えられない

	return (
		<div>
			<ToggleRow
				label="通知のON/OFF"
				checked={notification.enabled}
				onChange={(enabled) =>
					change(
						{ enabled },
						enabled ? "通知を ON にしました" : "通知を OFF にしました",
					)
				}
			/>
			<ToggleRow
				label="食当や司会の日は個別に通知が来るようにする"
				checked={notification.perDuty}
				disabled={off}
				onChange={(perDuty) => change({ perDuty }, "通知設定を変更しました")}
			/>

			<h3 className={styles.subTitle}>通知のタイミング</h3>
			<IonRadioGroup
				value={notification.timing}
				onIonChange={(event) => {
					// 中の入力欄の変化も伝わってくるので、この選択肢そのものの変化だけを見る
					if (event.target !== event.currentTarget) return;
					change(
						{ timing: event.detail.value as NotificationTiming },
						"通知のタイミングを変更しました",
					);
				}}
			>
				<IonItem lines="none" className={styles.radio}>
					<IonRadio value="fixedTime" disabled={off} justify="space-between">
						毎日同じ時刻に通知
					</IonRadio>
				</IonItem>
				{notification.timing === "fixedTime" && (
					<div className={`${styles.inputRow} ${styles.field}`}>
						<div className={styles.inputBox}>
							<IonInput
								type="time"
								aria-label="通知する時刻"
								value={notification.time}
								disabled={off}
								// 決まった時刻を選び終えたら（入力欄から離れたら）保存する
								onIonChange={(event) => {
									const time = event.detail.value ?? "";
									if (time && time !== notification.time) {
										change({ time }, `毎日 ${time} に通知します`);
									}
								}}
							/>
						</div>
						<span>にセット</span>
					</div>
				)}
				<IonItem lines="none" className={styles.radio}>
					<IonRadio
						value="beforeMinutes"
						disabled={off}
						justify="space-between"
					>
						毎回何分前に通知
					</IonRadio>
				</IonItem>
				{notification.timing === "beforeMinutes" && (
					<div className={`${styles.inputRow} ${styles.field}`}>
						<div className={styles.inputBox}>
							<IonInput
								type="number"
								inputmode="numeric"
								min={1}
								max={180}
								aria-label="何分前に通知するか"
								value={notification.minutesBefore}
								disabled={off}
								onIonChange={(event) => {
									const minutes = Number(event.detail.value);
									if (
										Number.isInteger(minutes) &&
										minutes !== notification.minutesBefore
									) {
										change(
											{ minutesBefore: minutes },
											`${minutes}分前に通知します`,
										);
									}
								}}
							/>
						</div>
						<span>分前にセット</span>
					</div>
				)}
			</IonRadioGroup>
		</div>
	);
};

export default NotificationSettings;
