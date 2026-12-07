//スタート画面（ログインしていないときに最初に出る）
// 「アカウントを作成する」でアカウント作成へ、「ログインはこちら」でログインへ進む
import { IonButton, IonContent, IonPage, useIonRouter } from "@ionic/react";
import StatusBarFill from "@/components/layout/StatusBarFill"; //いちばん上のステータスバーを黄色く塗る
import styles from "./Start.module.css";

const Start = () => {
	const router = useIonRouter();

	return (
		<IonPage>
			{/* ヘッダーがないので、ステータスバーだけ黄色く塗る（ほかの画面と同じ見た目にする） */}
			<StatusBarFill />
			<IonContent className="ion-padding">
				<div className={styles.start}>
					<h1 className={styles.appName}>大宮ホーム</h1>
					<p className={styles.welcome}>ホームにようこそ！</p>
					<img
						src="/icons/icon-192.png"
						alt=""
						className={styles.icon}
						width={144}
						height={144}
					/>
					<IonButton
						color="success"
						className={styles.createButton}
						onClick={() => router.push("/signup/email")}
					>
						アカウントを作成する
					</IonButton>
					<p className={styles.loginText}>
						アカウントをお持ちの方は
						<button
							type="button"
							className={styles.loginLink}
							onClick={() => router.push("/login")}
						>
							ログインはこちら
						</button>
					</p>
				</div>
			</IonContent>
		</IonPage>
	);
};

export default Start;
