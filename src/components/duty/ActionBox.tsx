//ボタンをまとめる黄色い枠（「担当変更を求む」「料理を始める」など）
import type { ReactNode } from "react";
import styles from "./ActionBox.module.css";

//型
type Props = {
	children: ReactNode; // 中に並べるボタン
};

//関数
const ActionBox = ({ children }: Props) => {
	return <div className={styles.box}>{children}</div>;
};

export default ActionBox;
