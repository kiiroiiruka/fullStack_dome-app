//メールに送られた番号を入れる欄（5 つの四角に、1 けたずつ出す）
// 中身は 1 つの入力欄を四角の上に透明に重ねている（iPhone の「メールの番号を自動で入れる」や、貼り付けが使えるように）
import { useRef, useState } from "react";
import styles from "./CodeInput.module.css";

//型
type Props = {
	length: number; // 何けたか
	value: string; // 入れた番号
	onChange: (value: string) => void; // 数字だけにして渡す
	disabled?: boolean;
};

//関数
const CodeInput = ({ length, value, onChange, disabled = false }: Props) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isFocused, setIsFocused] = useState(false);

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: 四角のどこを押しても、上に重ねた入力欄に入れられるようにするため（入力欄そのものも押せる）
		// biome-ignore lint/a11y/useKeyWithClickEvents: キーボードでは、上に重ねた入力欄に直接入れられるため
		<div className={styles.code} onClick={() => inputRef.current?.focus()}>
			{Array.from({ length }, (_, index) => (
				<span
					// biome-ignore lint/suspicious/noArrayIndexKey: けたの位置そのものが四角の目印で、並びは変わらないため
					key={index}
					className={`${styles.box} ${isFocused && index === Math.min(value.length, length - 1) ? styles.active : ""}`}
					aria-hidden="true"
				>
					{value[index] ?? ""}
				</span>
			))}
			<input
				ref={inputRef}
				className={styles.input}
				value={value}
				inputMode="numeric"
				autoComplete="one-time-code"
				aria-label={`メールに送られた${length}けたの番号`}
				maxLength={length}
				disabled={disabled}
				onFocus={() => setIsFocused(true)}
				onBlur={() => setIsFocused(false)}
				onChange={(event) =>
					onChange(event.target.value.replace(/\D/g, "").slice(0, length))
				}
			/>
		</div>
	);
};

export default CodeInput;
