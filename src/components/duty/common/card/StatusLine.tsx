//黄色い枠の中に出す、作業の状況（食当の「食事はまだ未完成／食事完成」、米茶ポレの「作業はまだ未完了／作業完了」）
import { IonIcon } from "@ionic/react";
import { checkmarkCircle, hourglass } from "ionicons/icons";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./StatusLine.module.css";

//型
type Props = {
	done: boolean; // 終わっているかどうか（アイコンと色が変わる）
	parts: string[]; // 状況の文字。改行してもいい位置で区切る（例：["食事はまだ", "未完成"]）
	detail?: string[]; // 下の行に出す補足（例：["今日の料理：", "カレー"]）。なければ出さない
};

//関数
const StatusLine = ({ done, parts, detail }: Props) => {
	return (
		<>
			<p className={`${styles.state} ${done ? styles.done : styles.notDone}`}>
				{/* 終わっていなければ砂時計（赤）、終わっていればチェック（緑） */}
				<IonIcon icon={done ? checkmarkCircle : hourglass} aria-hidden="true" />
				<Phrases parts={parts} />
			</p>
			{detail && (
				<p className={styles.detail}>
					<Phrases parts={detail} />
				</p>
			)}
		</>
	);
};

export default StatusLine;
