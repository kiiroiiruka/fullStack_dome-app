//アカウント作成の、今どこまで進んだかの線（メール → パスワード・ユーザーID → 個人情報入力 → 完了!!）
// 終わったところまで紫の線でつなぎ、今のところの丸を大きくする
import styles from "./SignupSteps.module.css";

const STEPS = ["メール", "パスワード\nユーザーID", "個人情報\n入力", "完了!!"];

//型
type Props = {
	current: 0 | 1 | 2 | 3; // 今のところ（0：メール 〜 3：完了）
};

//関数
const SignupSteps = ({ current }: Props) => {
	return (
		<ol
			className={styles.steps}
			aria-label={`アカウント作成 ${current + 1} / ${STEPS.length}`}
		>
			{STEPS.map((label, index) => (
				<li
					key={label}
					className={`${styles.step} ${index <= current ? styles.reached : ""} ${index === current ? styles.current : ""}`}
					aria-current={index === current ? "step" : undefined}
				>
					<span className={styles.dot} aria-hidden="true" />
					<span className={styles.label}>{label}</span>
				</li>
			))}
		</ol>
	);
};

export default SignupSteps;
