//テンプレ1つ分の行（名前と、右に「編集」「削除」のアイコンボタン）
// 訓読会・祈祷会テンプレは削除できないので、onDelete を渡さない
import { IonButton, IonIcon } from "@ionic/react";
import { create, trash } from "ionicons/icons";
import styles from "./Settings.module.css";

//型
type Props = {
	title: string; // テンプレの名前
	disabled?: boolean; // true なら押せない（代表者ではないとき）
	onEdit: () => void; // 「編集」を押したとき
	onDelete?: () => void; // 「削除」を押したとき（省略すると削除ボタンを出さない）
};

//関数
const TemplateRow = ({ title, disabled, onEdit, onDelete }: Props) => {
	return (
		<div className={styles.template}>
			<span className={styles.templateTitle}>{title}</span>
			<IonButton
				fill="clear"
				color="success"
				disabled={disabled}
				aria-label={`${title}を編集する`}
				onClick={onEdit}
			>
				<IonIcon slot="icon-only" icon={create} />
			</IonButton>
			{onDelete && (
				<IonButton
					fill="clear"
					color="danger"
					disabled={disabled}
					aria-label={`${title}を削除する`}
					onClick={onDelete}
				>
					<IonIcon slot="icon-only" icon={trash} />
				</IonButton>
			)}
		</div>
	);
};

export default TemplateRow;
