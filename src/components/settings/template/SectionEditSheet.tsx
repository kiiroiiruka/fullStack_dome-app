//原稿の項目を追加・編集するシート（項目の名前と、司会が読む文）
import { IonButton, IonInput, IonTextarea } from "@ionic/react";
import { documentText } from "ionicons/icons";
import { useState } from "react";
import {
	MAX_SECTION_BODY_LENGTH,
	MAX_SECTION_TITLE_LENGTH,
	type ManuscriptSection,
} from "@/api/hostTemplate"; //原稿の型と、文字数の上限
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import styles from "./Template.module.css";

//型
type Props = {
	isOpen: boolean;
	section: ManuscriptSection | null; // 編集する項目（null なら新しく追加する）
	onClose: () => void;
	onSave: (title: string, body: string) => void; // 「保存」を押したとき
};

//関数
const SectionEditSheet = ({ isOpen, section, onClose, onSave }: Props) => {
	const [title, setTitle] = useState("");
	const [body, setBody] = useState("");

	// シートを開いた瞬間に、編集する項目の中身を入れる（追加のときは空）
	const [wasOpen, setWasOpen] = useState(isOpen);
	if (isOpen !== wasOpen) {
		setWasOpen(isOpen);
		if (isOpen) {
			setTitle(section?.title ?? "");
			setBody(section?.body ?? "");
		}
	}

	const canSave = title.trim() !== "";

	return (
		<BottomSheet
			isOpen={isOpen}
			onClose={onClose}
			title={section ? "項目を編集" : "項目を追加"}
			icon={documentText}
			content={
				<div className={styles.sheetFields}>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>項目の名前</span>
						<div className={styles.inputBox}>
							<IonInput
								aria-label="項目の名前"
								value={title}
								placeholder="例：黙祷"
								maxlength={MAX_SECTION_TITLE_LENGTH}
								onIonInput={(event) => setTitle(event.detail.value ?? "")}
							/>
						</div>
					</div>
					<div className={styles.field}>
						<span className={styles.fieldLabel}>司会が読む文</span>
						<div className={styles.inputBox}>
							<IonTextarea
								aria-label="司会が読む文"
								value={body}
								placeholder="例：ただいまより祈祷会を始めます。"
								rows={6}
								maxlength={MAX_SECTION_BODY_LENGTH}
								onIonInput={(event) => setBody(event.detail.value ?? "")}
							/>
						</div>
					</div>
				</div>
			}
		>
			<IonButton disabled={!canSave} onClick={() => onSave(title.trim(), body)}>
				保存
			</IonButton>
			<IonButton fill="outline" color="medium" onClick={onClose}>
				やめる
			</IonButton>
		</BottomSheet>
	);
};

export default SectionEditSheet;
