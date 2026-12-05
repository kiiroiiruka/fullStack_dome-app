//文字を「かたまり」ごとに改行する（例：「料理を始め／る」ではなく「料理を／始める」で改行する）
import styles from "./Phrases.module.css";

//型
type Props = {
	parts: string[]; // 改行してもいい位置で区切った文字（例：["料理を", "始める"]）
};

//関数
const Phrases = ({ parts }: Props) => {
	return (
		// 全体を1つにまとめる（ボタンの中でも、かたまりの間で折り返せるようにする）
		<span className={styles.text}>
			{parts.map((part) => (
				// かたまりの途中では改行しない
				<span key={part} className={styles.phrase}>
					{part}
				</span>
			))}
		</span>
	);
};

export default Phrases;
