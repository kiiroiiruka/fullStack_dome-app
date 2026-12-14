//入力欄と送信ボタン（画面の下に固定して使う。自分のスケホの「予定変更を全員に連絡」・在庫の「足りないものを書く」）
// title を渡すと、入力欄の上に「何を送る欄か」を小さく出す
// 入力欄は LINE のように、文が長くなったり改行したりすると下に広がる（5行まで。それより長いと、入力欄の中で動かして見る）
// 改行キーは改行になる（送るのは送信ボタン）
import { IonButton, IonIcon } from "@ionic/react";
import { useLayoutEffect, useRef, useState } from "react";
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
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	// 文に合わせて入力欄の高さを変える（一番高くなるのは CSS の max-height まで。それより長いと中で動かせる）
	// 送って空になったときも、1行の高さに戻す
	// biome-ignore lint/correctness/useExhaustiveDependencies: 文が変わるたびに高さを測り直す
	useLayoutEffect(() => {
		const textarea = textareaRef.current;
		if (!textarea) return;
		textarea.style.height = "auto"; // 一度縮めてから、中身の高さを測る
		textarea.style.height = `${textarea.scrollHeight + 2}px`; // 2px は上下の枠の分
	}, [message]);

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
				<textarea
					ref={textareaRef}
					className={styles.input}
					rows={1}
					placeholder={placeholder}
					aria-label={label}
					maxLength={maxLength}
					value={message}
					onChange={(event) => setMessage(event.target.value)}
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
