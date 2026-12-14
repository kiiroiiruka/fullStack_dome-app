//メンバーの丸いアイコン（青い枠。画像がなければ仮の人のアイコン）
import { IonAvatar, IonIcon } from "@ionic/react";
import { person } from "ionicons/icons";
import styles from "./MemberAvatar.module.css";

//型
type Props = {
	name: string; // メンバーの名前（画像の説明に使う）
	iconUrl: string | null; // アイコン画像の URL（なければ null）
	size?: "tiny" | "xsmall" | "small" | "medium" | "large"; // 大きさ（省略すると medium）
};

//関数
const MemberAvatar = ({ name, iconUrl, size = "medium" }: Props) => {
	return (
		<IonAvatar className={`${styles.avatar} ${styles[size]}`}>
			{iconUrl ? (
				<img src={iconUrl} alt={`${name}のアイコン`} />
			) : (
				<IonIcon
					icon={person}
					className={styles.placeholder}
					aria-hidden="true"
				/>
			)}
		</IonAvatar>
	);
};

export default MemberAvatar;
