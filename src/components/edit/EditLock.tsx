//同時に1人しか編集できないものの「今編集している人」の表示と、編集ボタン（担当表・公的な予定表で使い回す）
// ほかの人が編集している間は、編集ボタンを押せないようにする
// 自分が編集しているときは（isMine）、編集ボタンの代わりに「編集を終える」ボタンを出す
// children（カレンダーなど）は、上の「編集している人」と下の「編集ボタン」の間に表示する
import { IonAvatar, IonButton, IonIcon } from "@ionic/react";
import { checkmark, create, person } from "ionicons/icons";
import type { ReactNode } from "react";
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./EditLock.module.css";

//型
type Props = {
	editorName: string | null; // 今編集している人の名前（誰もいなければ null）
	isMine?: boolean; // 自分が編集しているか
	onEdit: () => void; // 編集ボタンを押したとき
	onFinish?: () => void; // 「編集を終える」を押したとき（自分が編集しているとき）
	children: ReactNode; // 編集するもの（カレンダーなど）
};

//関数
const EditLock = ({
	editorName,
	isMine = false,
	onEdit,
	onFinish,
	children,
}: Props) => {
	const isLocked = editorName !== null && !isMine; // ほかの人が編集中なら、自分は編集できない

	return (
		<div className={styles.editLock}>
			{/* 上：今編集している人 */}
			<div className={styles.editor}>
				<span className={styles.editorLabel}>
					{isMine
						? "あなたが編集中です"
						: isLocked
							? "現在編集している人"
							: "現在編集している人はいません"}
				</span>
				{editorName !== null && (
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
			{isMine ? (
				<IonButton
					className={styles.editButton}
					fill="outline"
					onClick={onFinish}
				>
					<IonIcon slot="start" icon={checkmark} aria-hidden="true" />
					編集を終える
				</IonButton>
			) : (
				<IonButton
					className={styles.editButton}
					onClick={onEdit}
					disabled={isLocked}
				>
					<IonIcon slot="start" icon={create} aria-hidden="true" />
					編集する
				</IonButton>
			)}
		</div>
	);
};

export default EditLock;
