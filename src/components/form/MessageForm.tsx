//1行の入力欄と送信ボタン（画面の下に固定して使う。自分のスケホの「予定変更を全員に連絡」・在庫の「足りないものを書く」）
// title を渡すと、入力欄の上に「何を送る欄か」を小さく出す
import { IonButton, IonIcon, IonInput } from "@ionic/react";
import { useState } from "react";
import styles from "./MessageForm.module.css";

//型
type Props = {
	placeholder: string; // 入力欄に薄く出す説明
	label: string; // 読み上げ用の、入力欄の名前
	maxLength: number; // 最大の長さ（バックエンドと同じにする）
	sendText?: string; // ボタンの文字（省略すると「送信」）
	title?: string; // 入力欄の上に出す、何を送る欄かの説明（省略すると出さない）
	titleIcon?: string; // 説明の前に出すアイコン
	onSend: (message: string) => Promise<boolean>; // 送る（送れたら true。true なら入力欄を空にする）
};

//関数
const MessageForm = ({
	placeholder,
	label,
	maxLength,
	sendText = "送信",
	title,
	titleIcon,
	onSend,
}: Props) => {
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
			className={styles.wrapper}
			onSubmit={(event) => {
				event.preventDefault(); // ページを読み込み直さない
				send();
			}}
		>
			{title && (
				<p className={styles.title}>
					{titleIcon && <IonIcon icon={titleIcon} aria-hidden="true" />}
					{title}
				</p>
			)}
			<div className={styles.form}>
				<IonInput
					className={styles.input}
					placeholder={placeholder}
					aria-label={label}
					maxlength={maxLength}
					value={message}
					onIonInput={(event) => setMessage(event.detail.value ?? "")}
				/>
				<IonButton
					type="submit"
					className={styles.send}
					disabled={trimmed === "" || isSending}
				>
					{isSending ? `${sendText}中…` : sendText}
				</IonButton>
			</div>
		</form>
	);
};

export default MessageForm;
