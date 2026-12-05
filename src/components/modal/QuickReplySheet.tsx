//一言（や絵文字）を書いて送るシート（画面の下から出てくる）
// 連絡の「反応する」や、足りないものの「担当する」を押したときに使い回す
// 何への返答かを上に出し、絵文字（タブで種類を切り替えて選ぶ。showEmoji={false} なら出さない）を押すか、一言を書いて送る
// 絵文字を押すと、入力欄の最後に足される（そのまま送っても、一言と組み合わせてもいい）
// 一言は短く 15 文字まで（絵文字は 1 つで 1 文字）。今何文字かを入力欄の下に出す
import { IonButton, IonInput } from "@ionic/react";
import { useEffect, useState } from "react";
import EmojiPicker from "@/components/form/EmojiPicker"; //絵文字を選ぶ部品
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { countChars } from "@/utils/text"; //見た目の文字数
import styles from "./QuickReplySheet.module.css";

const MAX_LENGTH = 15; // 一言の最大の長さ（バックエンドと同じ。絵文字は 1 つで 1 文字）

//型
type Props = {
	isOpen: boolean; // true のあいだシートを出す
	title: string; // シートの見出し（「連絡に反応する」など）
	icon: string; // 見出しの横のアイコン
	quote: { name: string; message: string } | null; // 何への返答か（上の黄色い箱に出す）
	placeholder: string; // 入力欄に薄く出す説明
	sendText: string; // 送るボタンの文字（「返答を送る」など）
	initialMessage?: string; // 開いたときに、入力欄に最初から入れておく一言（省略すると空）
	showEmoji?: boolean; // 絵文字を選ぶ欄を出すか（省略すると出す）
	inputLabel?: string; // 入力欄の枠の上に出す名前（「一言」など。省略すると出さない）
	onClose: () => void; // シートを閉じたとき
	onSend: (message: string) => Promise<boolean>; // 送る（送れたら true。true ならシートを閉じる）
};

//関数
const QuickReplySheet = ({
	isOpen,
	title,
	icon,
	quote,
	placeholder,
	sendText,
	initialMessage = "",
	showEmoji = true,
	inputLabel,
	onClose,
	onSend,
}: Props) => {
	const [message, setMessage] = useState(initialMessage);
	const [isSending, setIsSending] = useState(false);
	const trimmed = message.trim();
	const length = countChars(trimmed);
	const isTooLong = length > MAX_LENGTH;
	const canSend = !isSending && trimmed !== "" && !isTooLong;

	// 開くたびに、入力欄を最初の一言に戻す
	useEffect(() => {
		if (isOpen) setMessage(initialMessage);
	}, [isOpen, initialMessage]);

	// 絵文字を、入力欄の最後に足す（長さの上限を超えるときは足さない）
	const addEmoji = (emoji: string) => {
		if (countChars(message + emoji) > MAX_LENGTH) return;
		setMessage(message + emoji);
	};

	const send = async () => {
		if (!canSend) return;
		setIsSending(true);
		const ok = await onSend(trimmed);
		setIsSending(false);
		if (ok) onClose();
	};

	return (
		<BottomSheet
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			icon={icon}
			content={
				<div className={styles.fields}>
					{/* 何への返答か */}
					{quote && (
						<div className={styles.quote}>
							<span className={styles.quoteName}>{quote.name}</span>
							<p className={styles.quoteMessage}>{quote.message}</p>
						</div>
					)}

					{/* 絵文字（タブで種類を切り替えて選ぶ。押すと入力欄に足される） */}
					{showEmoji && <EmojiPicker onSelect={addEmoji} />}

					{/* 一言（名前を渡されたら、枠の上に出す） */}
					<div className={styles.field}>
						{inputLabel && <span className={styles.label}>{inputLabel}</span>}
						{/* 枠と余白は外の箱に付ける（Ionic の入力欄の中の余白は、版によって効き方が変わるため） */}
						<div className={styles.inputBox}>
							<IonInput
								className={styles.input}
								aria-label={inputLabel ?? "一言"}
								placeholder={placeholder}
								value={message}
								onIonInput={(event) => setMessage(event.detail.value ?? "")}
								onKeyDown={(event) => {
									if (event.key === "Enter") send();
								}}
							/>
						</div>
					</div>
					{/* 今の文字数（多すぎるときは赤） */}
					<p
						className={`${styles.counter} ${isTooLong ? styles.counterOver : ""}`}
					>
						{isTooLong
							? `${MAX_LENGTH}文字までにしてください（${length}/${MAX_LENGTH}）`
							: `${length}/${MAX_LENGTH}`}
					</p>
				</div>
			}
		>
			<IonButton disabled={!canSend} onClick={send}>
				{isSending ? "送信中…" : sendText}
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default QuickReplySheet;
