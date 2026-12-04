//ヘッダー右上のアイコン（ホームのアイコン）
import { IonIcon } from "@ionic/react";
import { home } from "ionicons/icons";
import styles from "./HeaderIcon.module.css";

//型
type Props = {
	src?: string; // アイコン画像の URL。ないときは仮のアイコンを表示する
};

//関数
const HeaderIcon = ({ src }: Props) => {
	return (
		<div className={styles.icon}>
			{src ? (
				<img src={src} alt="ホームのアイコン" className={styles.image} />
			) : (
				<IonIcon icon={home} aria-label="ホームのアイコン" />
			)}
		</div>
	);
};

export default HeaderIcon;
