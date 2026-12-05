//全員に追加の連絡を送る入力欄と送信ボタン（自分のスケホの画面の下に固定）
import { IonButton, IonInput } from "@ionic/react";
import { useState } from "react";
import styles from "./MessageForm.module.css";

// 連絡の最大の長さ（バックエンドと同じ）
const MAX_LENGTH = 200;

//型
type Props = {
	onSend: (message: string) => Promise<boolean>; // 送る（送れたら true。true なら入力欄を空にする）
};

//関数
const MessageForm = ({ onSend }: Props) => {
	const [message, setMessage] = useState("");
	const [isSending, setIsSending] = useState(false);
	const trimmed = message.trim();

	const send = async () => {
		if (trimmed === "" || isSending) return;
		setIsSending(true);
		const sent = await onSend(trimmed);
		setIsSending(false);
		if (sent) setMessage("");
	};

	return (
		<form
			className={styles.form}
			onSubmit={(event) => {
				event.preventDefault(); // ページを読み込み直さない
				send();
			}}
		>
			<IonInput
				className={styles.input}
				placeholder="全体に追加でメッセージを送る"
				aria-label="全体に送るメッセージ"
				maxlength={MAX_LENGTH}
				value={message}
				onIonInput={(event) => setMessage(event.detail.value ?? "")}
			/>
			<IonButton
				type="submit"
				className={styles.send}
				disabled={trimmed === "" || isSending}
			>
				{isSending ? "送信中…" : "送信"}
			</IonButton>
		</form>
	);
};

export default MessageForm;
