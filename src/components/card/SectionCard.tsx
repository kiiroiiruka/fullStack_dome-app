//見出し付きのカード（担当ページの「今日の食等」などで使い回す）
import { IonCard, IonIcon } from "@ionic/react";
import type { ReactNode } from "react";
import styles from "./SectionCard.module.css";

//型
type Props = {
	title: string; // 見出しの文字（例：今日の食等）
	icon?: string; // 見出しの横のアイコン（ionicons/icons から import したもの）
	headerAction?: ReactNode; // 見出しの右側に置くもの（ボタンなど）
	children: ReactNode; // カードの中身
};

//関数
const SectionCard = ({ title, icon, headerAction, children }: Props) => {
	return (
		<IonCard className={styles.card}>
			{/* 見出し：左にタイトルとアイコン、右にボタンなど */}
			<div className={styles.header}>
				<h2 className={styles.title}>
					{title}
					{icon && <IonIcon icon={icon} className={styles.icon} />}
				</h2>
				{headerAction && <div>{headerAction}</div>}
			</div>
			{/* 中身。IonCardContent だと見出しや文字の大きさが Ionic に上書きされるので、普通の div にする */}
			<div className={styles.content}>{children}</div>
		</IonCard>
	);
};

export default SectionCard;
