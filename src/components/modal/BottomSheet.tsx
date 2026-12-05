//画面の下から出てくるシート（「代わりにやる」を押したときの確認などで使い回す）
import { IonIcon, IonModal } from "@ionic/react";
import type { ReactNode } from "react";
import styles from "./BottomSheet.module.css";

//型
type Props = {
	isOpen: boolean; // true のあいだシートを出す
	onClose: () => void; // シートが閉じたとき（下にスワイプ・外側をタップしたときも呼ばれる）
	title: string; // シートの見出し
	icon?: string; // 見出しの横のアイコン（ionicons/icons から import したもの）
	message?: ReactNode; // 説明の文
	content?: ReactNode; // 説明の下に置くもの（入力欄など）
	notice?: ReactNode; // 注意書き（黄色い枠で目立たせる）
	children: ReactNode; // シートの下に縦に並べるボタン
};

//関数
const BottomSheet = ({
	isOpen,
	onClose,
	title,
	icon,
	message,
	content,
	notice,
	children,
}: Props) => {
	return (
		<IonModal
			className={styles.sheet}
			isOpen={isOpen}
			onDidDismiss={onClose}
			// 0：閉じた状態、1：中身の高さぶん開いた状態。下にスワイプすると閉じる
			breakpoints={[0, 1]}
			initialBreakpoint={1}
			handle // 上に、つまんで動かせる線を出す
		>
			<div className={styles.body}>
				<h2 className={styles.title}>
					{icon && <IonIcon icon={icon} aria-hidden="true" />}
					{title}
				</h2>
				{message && <p className={styles.message}>{message}</p>}
				{content}
				{notice && <p className={styles.notice}>{notice}</p>}
				<div className={styles.buttons}>{children}</div>
			</div>
		</IonModal>
	);
};

export default BottomSheet;
