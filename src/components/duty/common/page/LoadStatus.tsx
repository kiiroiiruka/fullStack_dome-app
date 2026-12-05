//読み込み中・読み込み失敗の表示（担当ページから開く画面で使い回す）
// 失敗したときは、メッセージと「もう一度読み込む」ボタンを出す
import { IonButton, IonSpinner, IonText } from "@ionic/react";

//型
type Props = {
	error: string | null; // 失敗したときのメッセージ（null なら読み込み中）
	onRetry: () => void; // 「もう一度読み込む」を押したとき
};

//関数
const LoadStatus = ({ error, onRetry }: Props) => {
	return (
		<div className="ion-text-center ion-padding">
			{error ? (
				<>
					<IonText color="danger">
						<p>{error}</p>
					</IonText>
					<IonButton onClick={onRetry}>もう一度読み込む</IonButton>
				</>
			) : (
				// 読み込み中：くるくる回る表示
				<IonSpinner name="crescent" />
			)}
		</div>
	);
};

export default LoadStatus;
