//大きめの正方形のボタン（アイコンを上、文字を下に並べる）
// カードの右側に置いて、押しやすくするのに使う（連絡の「反応する」、足りないものの「担当する」「担当をやめる」「補充した」など）
import { IonButton, IonIcon } from "@ionic/react";
import styles from "./SquareButton.module.css";

//型
type Props = {
	icon: string; // 上に出すアイコン（ionicons/icons から import したもの）
	label: string; // 下に出す文字（短く。「反応する」など）
	color?: string; // ボタンの色（Ionic の色の名前。省略すると緑）
	disabled?: boolean; // true なら押せない
	onClick: () => void; // 押したとき
};

//関数
const SquareButton = ({ icon, label, color, disabled, onClick }: Props) => {
	return (
		<IonButton
			className={styles.button}
			color={color}
			disabled={disabled}
			onClick={onClick}
		>
			<span className={styles.inner}>
				<IonIcon icon={icon} aria-hidden="true" />
				<span>{label}</span>
			</span>
		</IonButton>
	);
};

export default SquareButton;
