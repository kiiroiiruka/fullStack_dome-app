//連絡に返答するシート（今日の追加の連絡の「反応する」を押すと、画面の下から出てくる）
// どの連絡への返答かを上に出し、よく使う絵文字を押すか、一言を書いて送る
// 絵文字を押すと、入力欄の最後に足される（そのまま送っても、一言と組み合わせてもいい）
// 送ると、連絡のカードの下に「〇〇：返答」として出る（反応は1人1回。消すときは、カードの「反応を消す」を押す）
// 返答は短く 15 文字まで（絵文字は 1 つで 1 文字）。今何文字かを入力欄の下に出す
import { IonButton, IonInput } from "@ionic/react";
import { chatbubbleEllipses } from "ionicons/icons";
import { useState } from "react";
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import { countChars } from "@/utils/text"; //見た目の文字数
import styles from "./NoticeReplySheet.module.css";

const MAX_LENGTH = 15; // 返答の最大の長さ（バックエンドと同じ。絵文字は 1 つで 1 文字）

// よく使う絵文字
const EMOJIS = [
	"👍",
	"🙏",
	"😊",
	"😂",
	"😢",
	"🎉",
	"👌",
	"🙆",
	"🙇",
	"💪",
	"❤️",
	"🍚",
];

//型
type Props = {
	notice: Notice | null; // 返答する連絡（null のあいだはシートを閉じる）
	onClose: () => void; // シートを閉じたとき
	onSend: (notice: Notice, message: string) => Promise<boolean>; // 返答を送る（送れたら true。true ならシートを閉じる）
};

//関数
const NoticeReplySheet = ({ notice, onClose, onSend }: Props) => {
	const [message, setMessage] = useState("");
	const [isSending, setIsSending] = useState(false);
	const trimmed = message.trim();
	const length = countChars(trimmed);
	const isTooLong = length > MAX_LENGTH;
	const canSend = !isSending && trimmed !== "" && !isTooLong;

	// 閉じたら、次に開いたときのために中身を空に戻す
	const close = () => {
		setMessage("");
		onClose();
	};

	// 絵文字を、入力欄の最後に足す（長さの上限を超えるときは足さない）
	const addEmoji = (emoji: string) => {
		if (countChars(message + emoji) > MAX_LENGTH) return;
		setMessage(message + emoji);
	};

	const send = async () => {
		if (!notice || !canSend) return;
		setIsSending(true);
		const ok = await onSend(notice, trimmed);
		setIsSending(false);
		if (ok) close();
	};

	return (
		<BottomSheet
			isOpen={notice !== null}
			onClose={close}
			title="連絡に反応する"
			icon={chatbubbleEllipses}
			content={
				<div className={styles.fields}>
					{/* どの連絡への返答か */}
					{notice && (
						<div className={styles.quote}>
							<span className={styles.quoteName}>{notice.memberName}</span>
							<p className={styles.quoteMessage}>{notice.message}</p>
						</div>
					)}

					{/* よく使う絵文字（押すと入力欄に足される） */}
					<div className={styles.emojis}>
						{EMOJIS.map((emoji) => (
							<button
								key={emoji}
								type="button"
								className={styles.emoji}
								aria-label={`${emoji} を入れる`}
								onClick={() => addEmoji(emoji)}
							>
								{emoji}
							</button>
						))}
					</div>

					{/* 一言 */}
					<IonInput
						className={styles.input}
						aria-label="返答"
						placeholder="一言を書く（例：了解です！）"
						value={message}
						onIonInput={(event) => setMessage(event.detail.value ?? "")}
						onKeyDown={(event) => {
							if (event.key === "Enter") send();
						}}
					/>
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
				{isSending ? "送信中…" : "返答を送る"}
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={close}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default NoticeReplySheet;
