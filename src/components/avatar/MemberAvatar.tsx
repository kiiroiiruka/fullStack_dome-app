//メンバーの丸いアイコン（男性は青い枠・女性は赤い枠・性別がわからなければ灰色の枠。画像がなければ仮の人のアイコン）
import { IonAvatar, IonIcon } from "@ionic/react";
import { person } from "ionicons/icons";
import type { Gender } from "@/api/auth";
import styles from "./MemberAvatar.module.css";

//型
type Props = {
	name: string; // メンバーの名前（画像の説明に使う）
	iconUrl: string | null; // アイコン画像の URL（なければ null）
	gender?: Gender | null; // 性別（枠の色を決める。わからなければ null）
	size?: "tiny" | "xsmall" | "small" | "medium" | "large"; // 大きさ（省略すると medium）
};

// 性別 → 枠の色のクラス
export const genderClass = (gender: Gender | null): string =>
	gender === "男性"
		? styles.male
		: gender === "女性"
			? styles.female
			: styles.unknown;

//関数
const MemberAvatar = ({
	name,
	iconUrl,
	gender = null,
	size = "medium",
}: Props) => {
	return (
		<IonAvatar
			className={`${styles.avatar} ${styles[size]} ${genderClass(gender)}`}
		>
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
