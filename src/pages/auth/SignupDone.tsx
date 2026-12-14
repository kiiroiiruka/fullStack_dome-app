//アカウント作成 4：完了（ホームに招待されるのを待つ）
// ・自分のユーザー ID を出して、ホームのメンバーに伝えてもらう（コピーできる）
// ・招待されると、SessionProvider が数秒ごとに確かめているので、自動で担当の画面に切り替わる
// ・自分が代表者として新しくホームを作るときは、「こちらを選択！」からホーム作成へ進む
// ・仮のバックエンドのときは、「招待されたことにする」ボタンで試せる
import {
	IonButton,
	IonContent,
	IonPage,
	IonSpinner,
	useIonRouter,
	useIonToast,
} from "@ionic/react";
import { useState } from "react";
import { devInviteMe, logOut } from "@/api/auth"; //アカウントの API
import SignupSteps from "@/components/auth/SignupSteps"; //アカウント作成の進み具合
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import StatusBarFill from "@/components/layout/StatusBarFill"; //いちばん上のステータスバーを黄色く塗る
import { useConfirmSheet } from "@/hooks/useConfirmSheet"; //取り消せない操作の前の確認
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import { copyText } from "@/utils/clipboard"; //文字をコピーする
import { isMockApi } from "@/utils/mockApi"; //仮のバックエンドを使っているか
import styles from "./Auth.module.css";
import doneStyles from "./SignupDone.module.css";

const SignupDone = () => {
	const { me, setMe } = useSession();
	const router = useIonRouter();
	const [presentToast] = useIonToast();
	const confirm = useConfirmSheet();
	const [isInviting, setIsInviting] = useState(false);

	if (!me) return null;

	const toast = (message: string, color: "success" | "danger") =>
		presentToast({ message, duration: 2000, color });

	const copyUserId = async () => {
		if (await copyText(me.userId)) {
			toast("ユーザーIDをコピーしました", "success");
		} else {
			toast("コピーできませんでした", "danger");
		}
	};

	// （仮のバックエンドだけ）招待されたことにする。画面は、数秒以内に自動で担当の画面に切り替わる
	const inviteMe = async () => {
		setIsInviting(true);
		try {
			await devInviteMe();
		} catch {
			toast("招待に失敗しました", "danger");
			setIsInviting(false);
		}
	};

	const handleLogout = () =>
		confirm("ログアウトしますか？", "ログアウトする", async () => {
			try {
				await logOut();
				setMe(null);
			} catch {
				toast("ログアウトに失敗しました", "danger");
			}
		});

	return (
		<IonPage>
			{/* ヘッダーがないので、ステータスバーだけ黄色く塗る（ほかの画面と同じ見た目にする） */}
			<StatusBarFill />
			<IonContent className="ion-padding">
				<div className={`${styles.body} ${doneStyles.done}`}>
					<SignupSteps current={3} />
					<h1 className={doneStyles.title}>
						アカウントが
						<br />
						作成されました！
					</h1>
					<MemberAvatar
						name={me.name}
						iconUrl={me.iconUrl}
						gender={me.gender}
						size="large"
					/>
					<p className={doneStyles.name}>{me.name}</p>
					<p className={doneStyles.idLabel}>ユーザーID</p>
					<p className={doneStyles.userId}>{me.userId}</p>
					<IonButton color="success" size="small" onClick={copyUserId}>
						ユーザーIDをコピーする
					</IonButton>
					<p className={doneStyles.invite}>
						あなたのIDをホームのメンバーに
						<br />
						伝えて招待してもらおう！
					</p>

					{/* 招待を待っている間の表示（招待されたら、自動で担当の画面に切り替わる） */}
					<div className={doneStyles.waiting} aria-live="polite">
						<IonSpinner name="dots" />
						<p>
							招待を待っています。招待されると、
							<br />
							自動でホームの画面に切り替わります
						</p>
					</div>

					<button
						type="button"
						className={styles.linkButton}
						onClick={() => router.push("/home/new")}
					>
						※代表者として新しくホームを作成したい場合はこちらを選択！
					</button>

					{/* 仮のバックエンドのときだけ：ほかの人に招待されたことにする */}
					{isMockApi && (
						<div className={styles.devBox}>
							（試すとき）ほかの人に大宮ホームへ招待されたことにします
							<br />
							<IonButton
								size="small"
								fill="outline"
								color="medium"
								disabled={isInviting}
								onClick={inviteMe}
							>
								招待されたことにする
							</IonButton>
						</div>
					)}

					<button
						type="button"
						className={doneStyles.logout}
						onClick={handleLogout}
					>
						ログアウト
					</button>
				</div>
			</IonContent>
		</IonPage>
	);
};

export default SignupDone;
