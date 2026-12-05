//全ページ共通の画面の枠（ヘッダー＋本文）
import {
	IonBackButton,
	IonButtons,
	IonContent,
	IonFooter,
	IonHeader,
	IonPage,
	IonTitle,
	IonToolbar,
} from "@ionic/react";
import type { ReactNode } from "react";
import HeaderIcon from "@/components/layout/HeaderIcon"; //右上のアイコン

//型
type Props = {
	title: string; // ヘッダーの左上に表示するページ名
	backHref?: string; // 指定すると戻るボタンを表示する（履歴がないときはこのパスに戻る）
	children: ReactNode; // 画面の中身
	footer?: ReactNode; // 画面の下に固定して出すもの（入力欄と送信ボタンなど）。スクロールしても動かない
};

//関数
const PageLayout = ({ title, backHref, children, footer }: Props) => {
	return (
		// IonPage：1画面分の枠。ページ切り替えのアニメーションはこの単位で動く
		<IonPage>
			<IonHeader>
				<IonToolbar className="app-toolbar">
					{backHref && (
						<IonButtons slot="start">
							<IonBackButton defaultHref={backHref} text="戻る" />
						</IonButtons>
					)}
					{/* 戻るボタンがないときは、ページ名を左寄せにする */}
					<IonTitle className={backHref ? undefined : "app-title-start"}>
						{title}
					</IonTitle>
					{/* 右上のアイコン */}
					<IonButtons slot="end">
						<HeaderIcon />
					</IonButtons>
				</IonToolbar>
			</IonHeader>
			{/* ion-padding：Ionic が用意している余白のクラス */}
			<IonContent className="ion-padding">{children}</IonContent>
			{footer && <IonFooter className="app-footer">{footer}</IonFooter>}
		</IonPage>
	);
};

export default PageLayout;
