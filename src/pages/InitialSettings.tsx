//初期設定ページ
import Confirmed from "@/components/button/Confirmed"; //ボタンコンポーネント

const InitialSettings = () => {
	return (
		<div>
			<h1>Initial Settings</h1>
			<p>Configure your initial settings here.</p>
			<Confirmed label="アカウントを作成する" onConfirm={() => {}} />
		</div>
	);
};

export default InitialSettings;
