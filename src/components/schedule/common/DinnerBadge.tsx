//夕飯の「有り／無し」（寮で夕飯を食べるかどうか。食当が人数を把握するのに使う）
import styles from "./DinnerBadge.module.css";

//型
type Props = {
	hasDinner: boolean; // 寮で夕飯を食べるかどうか
};

//関数
const DinnerBadge = ({ hasDinner }: Props) => {
	return (
		<span className={styles.dinner}>
			夕飯
			<span className={`${styles.pill} ${hasDinner ? styles.yes : styles.no}`}>
				{hasDinner ? "有り" : "無し"}
			</span>
		</span>
	);
};

export default DinnerBadge;
