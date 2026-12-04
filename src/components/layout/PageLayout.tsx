//全ページ共通の画面の枠（ヘッダー＋本文）
import {
	IonBackButton,
	IonButtons,
	IonContent,
	IonHeader,
	IonPage,
	IonTitle,
	IonToolbar,
} from "@ionic/react";
import type { ReactNode } from "react";

//型
type Props = {
	title: string; // ヘッダーに表示するタイトル
	backHref?: string; // 指定すると戻るボタンを表示する（履歴がないときはこのパスに戻る）
	children: ReactNode; // 画面の中身
};

//関数
const PageLayout = ({ title, backHref, children }: Props) => {
	return (
		// IonPage：1画面分の枠。ページ切り替えのアニメーションはこの単位で動く
		<IonPage>
			<IonHeader>
				<IonToolbar color="primary">
					{backHref && (
						<IonButtons slot="start">
							<IonBackButton defaultHref={backHref} />
						</IonButtons>
					)}
					<IonTitle>{title}</IonTitle>
				</IonToolbar>
			</IonHeader>
			{/* ion-padding：Ionic が用意している余白のクラス */}
			<IonContent className="ion-padding">{children}</IonContent>
		</IonPage>
	);
};

export default PageLayout;
