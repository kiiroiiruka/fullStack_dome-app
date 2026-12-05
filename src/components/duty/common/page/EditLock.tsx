//同時に1人しか編集できないものの「今編集している人」の表示と、編集ボタン（担当表などで使い回す）
// 誰かが編集している間は、編集ボタンを押せないようにする
// children（カレンダーなど）は、上の「編集している人」と下の「編集ボタン」の間に表示する
import { IonAvatar, IonButton, IonIcon } from "@ionic/react";
import { create, person } from "ionicons/icons";
import type { ReactNode } from "react";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./EditLock.module.css";

//型
type Props = {
	editorName: string | null; // 今編集している人の名前（誰もいなければ null）
	onEdit: () => void; // 編集ボタンを押したとき
	children: ReactNode; // 編集するもの（カレンダーなど）
};

//関数
const EditLock = ({ editorName, onEdit, children }: Props) => {
	const isLocked = editorName !== null; // 誰かが編集中なら、自分は編集できない

	return (
		<div className={styles.editLock}>
			{/* 上：今編集している人 */}
			<div className={styles.editor}>
				<span className={styles.editorLabel}>
					{isLocked ? "現在編集している人" : "現在編集している人はいません"}
				</span>
				{isLocked && (
					<div className={styles.editorPerson}>
						<IonAvatar className={styles.avatar}>
							<IonIcon icon={person} className={styles.placeholder} />
						</IonAvatar>
						<span className={styles.editorName}>{editorName}</span>
					</div>
				)}
			</div>
			<p className={styles.note}>
				<Phrases
					parts={[
						"※同時に編集することはできない為、",
						"ほかの人が編集している間は",
						"編集することが出来ません。",
					]}
				/>
			</p>

			{/* 真ん中：編集するもの（カレンダーなど） */}
			{children}

			{/* 下：編集中の人がいるときの案内と、編集ボタン */}
			{isLocked && (
				<p className={styles.waiting}>
					<Phrases
						parts={[`※${editorName}の操作が`, "終わるまで", "お待ちください"]}
					/>
				</p>
			)}
			<IonButton
				className={styles.editButton}
				onClick={onEdit}
				disabled={isLocked}
			>
				<IonIcon slot="start" icon={create} aria-hidden="true" />
				編集する
			</IonButton>
		</div>
	);
};

export default EditLock;
