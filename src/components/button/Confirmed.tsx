//確定ボタンコンポーネント
import { useState } from "react";

//型
type Props = {
	label: string;
	onConfirm: () => Promise<void> | void; // 非同期でも普通の関数でも受け取れる
};

//関数
const Confirmed = ({ label, onConfirm }: Props) => {
	const [isPending, setIsPending] = useState(false);

	const handleClick = async () => {
		setIsPending(true);
		try {
			await onConfirm(); // 受け取った関数を実行して、終わるまで待つ
		} finally {
			setIsPending(false); // 成功しても失敗しても、処理中を解除する
		}
	};

	return (
		<button
			type="button"
			onClick={handleClick}
			disabled={isPending} // 処理中は押せないようにする（二重送信を防ぐ）
			className="btn btn-primary"
		>
			{isPending ? "処理中…" : label}
		</button>
	);
};

export default Confirmed;
