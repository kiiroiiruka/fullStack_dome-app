//設定の小さなまとまり（小見出しと、その下の中身）
// 中身は小見出しより少し右から始めて、左に縦線を引く（どの見出しの中身かがわかるように）
import type { ReactNode } from "react";
import styles from "./Settings.module.css";

//型
type Props = {
	title: string; // 小見出し（例：メンバーの追加）
	children: ReactNode; // 中身
};

//関数
const SettingGroup = ({ title, children }: Props) => {
	return (
		<section className={styles.group}>
			<h3 className={styles.subTitle}>{title}</h3>
			<div className={styles.groupBody}>{children}</div>
		</section>
	);
};

export default SettingGroup;
