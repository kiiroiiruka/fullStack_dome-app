//担当者の表示（丸いアイコン＋名前）
import { IonAvatar, IonIcon } from "@ionic/react";
import { person } from "ionicons/icons";
import styles from "./Assignee.module.css";

//型
type Props = {
	name: string; // 担当者の名前
	iconSrc?: string; // アイコン画像の URL。ないときは仮のアイコンを表示する
};

//関数
const Assignee = ({ name, iconSrc }: Props) => {
	return (
		<div className={styles.assignee}>
			<IonAvatar className={styles.avatar}>
				{iconSrc ? (
					<img src={iconSrc} alt={`${name}のアイコン`} />
				) : (
					<IonIcon icon={person} className={styles.placeholder} />
				)}
			</IonAvatar>
			<span className={styles.name}>{name}</span>
		</div>
	);
};

export default Assignee;
