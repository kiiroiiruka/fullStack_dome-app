//ボタンをまとめる黄色い枠（「担当変更を求む」「料理完成を報告」など）
import type { ReactNode } from "react";
import styles from "./ActionBox.module.css";

//型
type Props = {
	direction?: "row" | "column"; // ボタンの並べ方（row：横並び、column：縦並び）。省略すると横並び
	children: ReactNode; // 中に並べるボタン
};

//関数
const ActionBox = ({ direction = "row", children }: Props) => {
	return (
		<div
			className={`${styles.box} ${direction === "column" ? styles.column : ""}`}
		>
			{children}
		</div>
	);
};

export default ActionBox;
