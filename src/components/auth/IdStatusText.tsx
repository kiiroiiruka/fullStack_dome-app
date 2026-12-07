//ID の入力欄の下に出す一言（「※このIDはすでに使用されています」など）
import type { IdStatus } from "@/hooks/useIdCheck"; //ID が使えるかの状態
import styles from "./IdStatusText.module.css";

// 状態ごとの一言と色（empty のときは何も出さない）
const MESSAGES: Record<
	Exclude<IdStatus, "empty">,
	{ text: string; tone: "ok" | "ng" | "info" }
> = {
	invalid: {
		text: "※半角の英数字・-・_ で3〜20文字にしてください",
		tone: "ng",
	},
	checking: { text: "確かめています…", tone: "info" },
	available: { text: "このIDは使えます", tone: "ok" },
	taken: { text: "※このIDはすでに使用されています", tone: "ng" },
	error: { text: "※IDを確かめられませんでした", tone: "ng" },
};

//型
type Props = {
	status: IdStatus;
};

//関数
const IdStatusText = ({ status }: Props) => {
	if (status === "empty") return null;
	const { text, tone } = MESSAGES[status];
	return (
		<p className={`${styles.text} ${styles[tone]}`} aria-live="polite">
			{text}
		</p>
	);
};

export default IdStatusText;
