//初期設定ページ
import { IonText } from "@ionic/react";
import Confirmed from "@/components/button/Confirmed"; //ボタンコンポーネント
import PageLayout from "@/components/layout/PageLayout"; //画面の枠

//型
type Props = {
	isLoggedIn: boolean; // ログインしているかどうか
};

const InitialSettings = ({ isLoggedIn }: Props) => {
	return (
		<PageLayout title="初期設定">
			<h1>Initial Settings</h1>
			<IonText color="medium">
				<p>Configure your initial settings here.</p>
			</IonText>
			<Confirmed label="アカウントを作成する" onConfirm={() => {}} />

			<IonText>
				{isLoggedIn ? <p>ログインしています</p> : <p>ログインしていません</p>}
			</IonText>
		</PageLayout>
	);
};

export default InitialSettings;
