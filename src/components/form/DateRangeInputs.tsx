//「いつから」「いつまで」の日付の入力欄（行ってきます・ただいまの人で使う）
// 日付は「2026-12-05」の形。スマホでは、押すと端末のカレンダーが出る
import { IonInput } from "@ionic/react";
import styles from "./DateRangeInputs.module.css";

//型
type Props = {
	startDate: string; // いつから
	endDate: string; // いつまで
	onChange: (startDate: string, endDate: string) => void; // どちらかが変わったとき
};

//関数
const DateRangeInputs = ({ startDate, endDate, onChange }: Props) => {
	return (
		<div className={styles.range}>
			<IonInput
				className={styles.input}
				type="date"
				label="いつから"
				labelPlacement="stacked"
				value={startDate}
				onIonInput={(event) => {
					const start = event.detail.value ?? "";
					// 「いつまで」が「いつから」より前になったら、同じ日にそろえる
					onChange(start, endDate && endDate < start ? start : endDate);
				}}
			/>
			<span className={styles.tilde} aria-hidden="true">
				〜
			</span>
			<IonInput
				className={styles.input}
				type="date"
				label="いつまで"
				labelPlacement="stacked"
				value={endDate}
				min={startDate || undefined}
				onIonInput={(event) => onChange(startDate, event.detail.value ?? "")}
			/>
		</div>
	);
};

export default DateRangeInputs;
