//通知設定（通知の ON/OFF と、担当の日に通知する時刻）
// 食当や司会の担当になった日は、毎日決めた時刻に通知が来る（例：担当の日は毎朝 7:00 に通知）
// 親子の関係がわかるように、「通知の ON/OFF」の下の項目は少し右から始める
import { IonInput } from "@ionic/react";
import {
	type NotificationSettings as Notification,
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
			<div className={styles.groupBody}>
				<ToggleRow
					label="食当や司会の担当の日に通知する"
					checked={notification.perDuty}
					disabled={off}
					onChange={(perDuty) =>
						change(
							{ perDuty },
							perDuty ? "担当の日に通知します" : "担当の日の通知をやめました",
						)
					}
				/>
				<div className={styles.groupBody}>
					<div className={styles.timeRow}>
						<span>毎日</span>
						<div className={styles.timeBox}>
							<IonInput
								type="time"
								aria-label="通知する時刻"
								value={notification.time}
								disabled={off || !notification.perDuty}
								// 時刻を選び終えたら（入力欄から離れたら）保存する
								onIonChange={(event) => {
									const time = event.detail.value ?? "";
									if (time && time !== notification.time) {
										change({ time }, `担当の日は毎日 ${time} に通知します`);
									}
								}}
							/>
						</div>
						<span>に通知</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default NotificationSettings;
