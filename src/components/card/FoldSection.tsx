//開いたり閉じたりできる見出し付きの枠（スケホの「今日のみんなの予定」など）
// 見出しを押すと、中身が開いたり閉じたりする。最初は開いている
import {
	IonAccordion,
	IonAccordionGroup,
	IonItem,
	IonLabel,
} from "@ionic/react";
import type { ReactNode } from "react";
import styles from "./FoldSection.module.css";

//型
type Props = {
	title: string; // 見出しの文字
	children: ReactNode; // 中身
};

//関数
const FoldSection = ({ title, children }: Props) => {
	return (
		<IonAccordionGroup value="content" className={styles.group}>
			<IonAccordion value="content" className={styles.accordion}>
				<IonItem slot="header" lines="none" className={styles.header}>
					<IonLabel className={styles.title}>{title}</IonLabel>
				</IonItem>
				<div slot="content" className={styles.content}>
					{children}
				</div>
			</IonAccordion>
		</IonAccordionGroup>
	);
};

export default FoldSection;
