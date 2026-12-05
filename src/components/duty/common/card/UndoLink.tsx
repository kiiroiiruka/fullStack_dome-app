//「報告を取り消す」などの、取り消し用の小さい文字のボタン
// 間違えて報告したとき用。うっかり押さないように、目立たない小さい文字にしている
import styles from "./UndoLink.module.css";

//型
type Props = {
	label: string; // ボタンの文字（例：報告を取り消す）
	onClick: () => void; // 押したとき
};

//関数
const UndoLink = ({ label, onClick }: Props) => {
	return (
		<button type="button" className={styles.undoLink} onClick={onClick}>
			{label}
		</button>
	);
};

export default UndoLink;
