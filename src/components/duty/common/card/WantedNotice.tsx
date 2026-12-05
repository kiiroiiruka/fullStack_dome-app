//「代わりの人を募集中」の表示（担当の人が「担当変更を求む」を押したとき、担当ではない人に見せる）
import { IonIcon } from "@ionic/react";
import { megaphone } from "ionicons/icons";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./WantedNotice.module.css";

//関数
const WantedNotice = () => {
	return (
		<p className={styles.wanted}>
			<IonIcon icon={megaphone} aria-hidden="true" />
			<Phrases parts={["代わりの人を", "募集中です"]} />
		</p>
	);
};

export default WantedNotice;
