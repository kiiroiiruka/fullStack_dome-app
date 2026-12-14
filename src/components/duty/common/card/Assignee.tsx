//担当者の表示（丸いアイコン＋名前）
// まだ誰も担当していないとき（name が null）は、灰色の「？」のアイコンと「未定」を出す
import { IonAvatar, IonIcon } from "@ionic/react";
import { help, person } from "ionicons/icons";
import type { Gender } from "@/api/auth";
import { genderClass } from "@/components/avatar/MemberAvatar"; //性別 → 枠の色
import styles from "./Assignee.module.css";

//型
type Props = {
	name: string | null; // 担当者の名前（null：未定）
	iconSrc?: string; // アイコン画像の URL。ないときは仮のアイコンを表示する
	gender?: Gender | null; // 性別（枠の色に使う。男性：青・女性：赤・わからなければ灰色）
};

//関数
const Assignee = ({ name, iconSrc, gender = null }: Props) => {
	// 未定のとき
	if (name === null) {
		return (
			<div className={styles.assignee}>
				<IonAvatar className={`${styles.avatar} ${styles.undecided}`}>
					<IonIcon icon={help} className={styles.placeholder} />
				</IonAvatar>
				<span className={`${styles.name} ${styles.undecidedName}`}>未定</span>
			</div>
		);
	}
	return (
		<div className={styles.assignee}>
			<IonAvatar className={`${styles.avatar} ${genderClass(gender)}`}>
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
