//テンプレ（司会テンプレ・担当テンプレ）の編集ページの枠
// 読み込み中・失敗の表示、代表者ではないときの注意、下の「作成する」「確定する」ボタンをまとめて出す
// 中身は children に関数で渡す（読み込めたテンプレと、一部を変える関数を受け取る）
import { IonButton } from "@ionic/react";
import type { ReactNode } from "react";
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import type { TemplateEditor } from "@/hooks/useTemplateEditor"; //テンプレの編集の仕組み
import styles from "./TemplateEdit.module.css";

//型
type Props<T> = {
	editor: TemplateEditor<T>; // useTemplateEditor が返したもの
	title: string; // 画面の上のタイトル
	lockedNotice: string; // 代表者ではないときに出す注意
	canSave: boolean; // 保存してもいい中身か（名前が空ではない、など）
	children: (draft: T, change: (changes: Partial<T>) => void) => ReactNode;
};

//関数
const TemplateEditPage = <T,>({
	editor,
	title,
	lockedNotice,
	canSave,
	children,
}: Props<T>) => {
	const { draft, setDraft, locked, isNew, isChanged, isSaving } = editor;

	return (
		<PageLayout
			title={title}
			backHref="/tabs/settings"
			footer={
				draft && (
					<div className={styles.footer}>
						<IonButton
							expand="block"
							color="success"
							disabled={locked || !isChanged || !canSave || isSaving}
							onClick={editor.save}
						>
							{isNew ? "作成する" : "確定する"}
						</IonButton>
					</div>
				)
			}
		>
			{draft === null ? (
				<LoadStatus error={editor.error} onRetry={editor.load} />
			) : (
				<>
					{locked && <p className={styles.notice}>{lockedNotice}</p>}
					{children(draft, (changes) => setDraft({ ...draft, ...changes }))}
				</>
			)}
		</PageLayout>
	);
};

export default TemplateEditPage;
