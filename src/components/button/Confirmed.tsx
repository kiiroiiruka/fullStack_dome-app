//確定ボタンコンポーネント
import { IonButton, IonSpinner } from "@ionic/react";
import { useState } from "react";

//型
type Props = {
	label: string;
	onConfirm: () => Promise<void> | void; // 非同期でも普通の関数でも受け取れる
	disabled?: boolean; // true なら押せない（入力が足りないときなど）
};

//関数
const Confirmed = ({ label, onConfirm, disabled = false }: Props) => {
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
		<IonButton
			color="primary" // 色は index.css の --ion-color-primary で決まる
			onClick={handleClick}
			disabled={disabled || isPending} // 処理中は押せないようにする（二重送信を防ぐ）
		>
			{isPending ? (
				<>
					<IonSpinner name="crescent" slot="start" />
					処理中…
				</>
			) : (
				label
			)}
		</IonButton>
	);
};

export default Confirmed;
