//「代わりの人を募集中」の表示（担当の人が「担当変更を求む」を押したとき、担当ではない人に見せる）
// parts を渡すと文を変えられる（例：担当が未定のときの「今日の食当は未定です」）
import { IonIcon } from "@ionic/react";
import { megaphone } from "ionicons/icons";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./WantedNotice.module.css";

//型
type Props = {
	parts?: string[]; // 表示する文。改行してもいい位置で区切る（省略すると「代わりの人を募集中です」）
};

//関数
const WantedNotice = ({ parts = ["代わりの人を", "募集中です"] }: Props) => {
	return (
		<p className={styles.wanted}>
			<IonIcon icon={megaphone} aria-hidden="true" />
			<Phrases parts={parts} />
		</p>
	);
};

export default WantedNotice;
