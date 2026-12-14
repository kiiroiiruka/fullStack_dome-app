//原稿の設定（会の進め方・作業の手順の項目を、上から順に線でつないで並べる）
// 司会テンプレの原稿と、担当テンプレ（米茶ポレなど）の作業内容で使う
// 項目の名前を押すと、文と画像が開く。開いた項目の右下に「編集」「削除」を出す
// 一番下の「追加する」で項目を足せる。並べ替えは上下の矢印で行う
import { IonButton, IonIcon } from "@ionic/react";
import {
	add,
	arrowDown,
	arrowUp,
	chevronDown,
	chevronForward,
	create,
	image as imageIcon,
	timer,
	trash,
} from "ionicons/icons";
import { useState } from "react";
import type { ManuscriptSection } from "@/api/manuscript"; //原稿の型
import { useConfirmSheet } from "@/hooks/useConfirmSheet"; //取り消せない操作の前の確認
import SectionEditSheet, {
	MANUSCRIPT_LABELS,
	type SectionLabels,
} from "./SectionEditSheet"; //項目を追加・編集するシート
import styles from "./Template.module.css";

//型
type Props = {
	sections: ManuscriptSection[];
	labels?: SectionLabels; // 項目を編集するシートに出す言葉（何も渡さないときは、司会の原稿の言葉）
	disabled?: boolean; // true なら変えられない（代表者ではないとき）
	onChange: (sections: ManuscriptSection[]) => void;
};

//関数
const ManuscriptEditor = ({
	sections,
	labels = MANUSCRIPT_LABELS,
	disabled,
	onChange,
}: Props) => {
	const confirm = useConfirmSheet();
	// 文を開いている項目の ID
	const [openIds, setOpenIds] = useState<string[]>([]);
	// シートで編集している項目（"new"：追加、null：閉じている）
	const [editing, setEditing] = useState<ManuscriptSection | "new" | null>(
		null,
	);

	const toggleOpen = (id: string) =>
		setOpenIds((prev) =>
			prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
		);

	// 項目を上（-1）か下（+1）に動かす
	const move = (index: number, step: -1 | 1) => {
		const next = [...sections];
		const [moved] = next.splice(index, 1);
		next.splice(index + step, 0, moved);
		onChange(next);
	};

	const confirmDelete = (section: ManuscriptSection) =>
		confirm(`「${section.title}」を削除しますか？`, "削除する", () =>
			onChange(sections.filter((s) => s.id !== section.id)),
		);

	return (
		<div>
			<ol className={styles.timeline}>
				{sections.map((section, index) => {
					const isOpen = openIds.includes(section.id);
					return (
						<li key={section.id} className={styles.step}>
							<span className={styles.dot} aria-hidden="true" />
							<button
								type="button"
								className={styles.stepTitle}
								aria-expanded={isOpen}
								onClick={() => toggleOpen(section.id)}
							>
								{section.title}
								<IonIcon
									icon={isOpen ? chevronDown : chevronForward}
									aria-hidden="true"
								/>
							</button>
							{/* 画像・タイマーがあれば、名前の下に小さく出す（例：🖼 画像　⏱ 1分・3分） */}
							{(section.imageUrl ||
								(section.timers && section.timers.length > 0)) && (
								<span className={styles.stepTimers}>
									{section.imageUrl && (
										<>
											<IonIcon icon={imageIcon} aria-hidden="true" />
											画像
										</>
									)}
									{section.timers && section.timers.length > 0 && (
										<>
											<IonIcon icon={timer} aria-hidden="true" />
											{section.timers.map((m) => `${m}分`).join("・")}
										</>
									)}
								</span>
							)}
							{isOpen && (
								<>
									{(section.body || !section.imageUrl) && (
										<p className={styles.stepBody}>
											{section.body || "（文はまだありません）"}
										</p>
									)}
									{section.imageUrl && (
										<img
											src={section.imageUrl}
											alt={`${section.title}の画像`}
											className={styles.stepImage}
										/>
									)}
									{!disabled && (
										<div className={styles.stepActions}>
											<IonButton
												fill="clear"
												size="small"
												color="medium"
												disabled={index === 0}
												aria-label={`${section.title}を上へ`}
												onClick={() => move(index, -1)}
											>
												<IonIcon slot="icon-only" icon={arrowUp} />
											</IonButton>
											<IonButton
												fill="clear"
												size="small"
												color="medium"
												disabled={index === sections.length - 1}
												aria-label={`${section.title}を下へ`}
												onClick={() => move(index, 1)}
											>
												<IonIcon slot="icon-only" icon={arrowDown} />
											</IonButton>
											<IonButton
												fill="clear"
												size="small"
												color="success"
												aria-label={`${section.title}を編集する`}
												onClick={() => setEditing(section)}
											>
												<IonIcon slot="icon-only" icon={create} />
											</IonButton>
											<IonButton
												fill="clear"
												size="small"
												color="danger"
												aria-label={`${section.title}を削除する`}
												onClick={() => confirmDelete(section)}
											>
												<IonIcon slot="icon-only" icon={trash} />
											</IonButton>
										</div>
									)}
								</>
							)}
						</li>
					);
				})}
			</ol>
			{sections.length === 0 && (
				<p className={styles.undecided}>まだ項目がありません</p>
			)}
			{!disabled && (
				<IonButton
					fill="clear"
					className={styles.addStep}
					onClick={() => setEditing("new")}
				>
					<IonIcon slot="start" icon={add} aria-hidden="true" />
					追加する
				</IonButton>
			)}

			<SectionEditSheet
				isOpen={editing !== null}
				section={editing === "new" ? null : editing}
				labels={labels}
				onClose={() => setEditing(null)}
				onSave={(changes) => {
					if (editing === "new") {
						const id = `sec-${Date.now()}`;
						onChange([...sections, { id, ...changes }]);
						setOpenIds((prev) => [...prev, id]);
					} else if (editing) {
						onChange(
							sections.map((s) =>
								s.id === editing.id ? { ...s, ...changes } : s,
							),
						);
					}
					setEditing(null);
				}}
			/>
		</div>
	);
};

export default ManuscriptEditor;
