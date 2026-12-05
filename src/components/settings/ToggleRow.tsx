//1行：左に名前、右に ON/OFF のスイッチ（食当担当の共有・通知の ON/OFF など）
// 押したら、まず見た目を変えて、失敗したら元に戻す（onChange が false を返したとき）
import { IonToggle } from "@ionic/react";
import { type ReactNode, useEffect, useState } from "react";
import styles from "./Settings.module.css";

//型
type Props = {
	label: ReactNode; // 名前
	note?: string; // 名前の下の小さな説明（「※代表者は OFF にできません」など）
	checked: boolean; // 今 ON かどうか
	disabled?: boolean; // true なら押せない
	onChange: (checked: boolean) => Promise<boolean>; // 押したとき（うまくいったら true）
};

//関数
const ToggleRow = ({ label, note, checked, disabled, onChange }: Props) => {
	// 画面に出している状態（押した直後は、返事を待たずに変える）
	const [shown, setShown] = useState(checked);
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		setShown(checked);
	}, [checked]);

	const handleChange = async (next: boolean) => {
		setShown(next);
		setIsSaving(true);
		try {
			if (!(await onChange(next))) setShown(!next); // 失敗したら元に戻す
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<div className={styles.row}>
			<span className={styles.rowLabel}>
				{label}
				{note && <span className={styles.rowNote}>{note}</span>}
			</span>
			<IonToggle
				aria-label={typeof label === "string" ? label : undefined}
				checked={shown}
				disabled={disabled || isSaving}
				onIonChange={(event) => handleChange(event.detail.checked)}
			/>
		</div>
	);
};

export default ToggleRow;
