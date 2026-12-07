//ヘッダーのない画面で、いちばん上のステータスバー（時計・電池のところ）を黄色く塗る
// ほかの画面は黄色いヘッダーがステータスバーの裏まで伸びているので、それと同じ見た目にする
// 高さはステータスバーの分だけ（ブラウザで開いたときなど、ステータスバーが重ならないときは高さ 0 で見えない）
// 使い方：<IonPage><StatusBarFill /><IonContent>…</IonContent></IonPage>
import { IonHeader, IonToolbar } from "@ionic/react";
import styles from "./StatusBarFill.module.css";

//関数
const StatusBarFill = () => (
	<IonHeader className="ion-no-border" aria-hidden="true">
		<IonToolbar className={`app-toolbar ${styles.fill}`} />
	</IonHeader>
);

export default StatusBarFill;
