//名前の付いた入力欄と、右の「変更」ボタン（ホーム名・ホーム ID など）
// 入力を変えたときだけ「変更」を押せる。押すと onSave に新しい値を渡す
import { IonButton, IonInput } from "@ionic/react";
import { useEffect, useState } from "react";
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import styles from "./Settings.module.css";

//型
type Props = {
	label: string; // 入力欄の上の名前
	value: string; // 今の値
	buttonText?: string; // ボタンの文字（省略すると「変更」）
	placeholder?: string;
	disabled?: boolean; // true なら入力もボタンも使えない（代表者ではないときなど）
	clearOnSave?: boolean; // true なら、うまくいったら入力欄を空に戻す（招待のときなど）
	onSave: (value: string) => Promise<boolean>; // 押したとき（うまくいったら true）
};

//関数
const TextFieldRow = ({
	label,
	value,
	buttonText = "変更",
	placeholder,
	disabled,
	clearOnSave,
	onSave,
}: Props) => {
	// 入力中の文字
	const [draft, setDraft] = useState(value);
	// 送っている途中かどうか（2回押せないようにする）
	const [isSaving, setIsSaving] = useState(false);

	// 元の値が変わったら（読み込み直したときなど）、入力欄もそろえる
	useEffect(() => {
		setDraft(value);
	}, [value]);

	const trimmed = draft.trim();
	const canSave = !disabled && !isSaving && trimmed !== "" && trimmed !== value;

	const handleSave = async () => {
		setIsSaving(true);
		try {
			if ((await onSave(trimmed)) && clearOnSave) setDraft("");
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className={styles.field}>
			<span className={styles.fieldLabel}>{label}</span>
			<div className={styles.inputRow}>
				<InputBox>
					<IonInput
						aria-label={label}
						value={draft}
						placeholder={placeholder}
						disabled={disabled}
						onIonInput={(event) => setDraft(event.detail.value ?? "")}
					/>
				</InputBox>
				<IonButton color="success" disabled={!canSave} onClick={handleSave}>
					{buttonText}
				</IonButton>
			</div>
		</div>
	);
};

export default TextFieldRow;
