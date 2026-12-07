//ログインページ（メールアドレスかユーザー ID と、パスワードで入る）
// ログインできたら、App.tsx がその人の状態に合った画面（担当・個人情報入力・完了）に切り替える
import {
	IonButton,
	IonInput,
	IonInputPasswordToggle,
	useIonRouter,
} from "@ionic/react";
import { useState } from "react";
import { logIn } from "@/api/auth"; //アカウントの API
import Confirmed from "@/components/button/Confirmed"; //押すと「処理中…」になるボタン
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import { DEMO_ACCOUNT, isMockApi } from "@/utils/mockApi"; //仮のバックエンドを使っているか・試すときのアカウント
import styles from "./Auth.module.css";

const Login = () => {
	const { setMe } = useSession();
	const router = useIonRouter();
	const [loginId, setLoginId] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);

	const handleLogin = async () => {
		setError(null);
		try {
			setMe(await logIn(loginId.trim(), password));
		} catch (e) {
			setError(e instanceof Error ? e.message : "ログインに失敗しました");
		}
	};

	return (
		<PageLayout
			title="ログイン"
			backHref="/start"
			showHeaderIcon={false}
			footer={
				<div className={styles.footer}>
					<Confirmed
						label="ログイン"
						disabled={!loginId.trim() || !password}
						onConfirm={handleLogin}
					/>
				</div>
			}
		>
			<div className={styles.body}>
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>メールアドレスかユーザーID</p>
						<InputBox>
							<IonInput
								aria-label="メールアドレスかユーザーID"
								value={loginId}
								autocomplete="username"
								placeholder="example@mail.com"
								onIonInput={(event) => setLoginId(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>
					<div className={styles.field}>
						<p className={styles.label}>パスワード</p>
						<InputBox>
							<IonInput
								aria-label="パスワード"
								type="password"
								value={password}
								autocomplete="current-password"
								onIonInput={(event) => setPassword(event.detail.value ?? "")}
							>
								<IonInputPasswordToggle slot="end" />
							</IonInput>
						</InputBox>
						{error && <p className={styles.error}>※{error}</p>}
					</div>
				</div>

				<button
					type="button"
					className={styles.linkButton}
					onClick={() => router.push("/signup/email")}
				>
					アカウントをお持ちでない方は、アカウントを作成する
				</button>

				{/* 仮のバックエンドのときだけ：最初からあるアカウントを入れるボタン */}
				{isMockApi && (
					<div className={styles.devBox}>
						（試すとき）最初からあるアカウント
						<br />
						<strong>{DEMO_ACCOUNT.email}</strong> ／{" "}
						<strong>{DEMO_ACCOUNT.password}</strong>
						<br />
						<IonButton
							size="small"
							fill="outline"
							color="medium"
							onClick={() => {
								setLoginId(DEMO_ACCOUNT.email);
								setPassword(DEMO_ACCOUNT.password);
							}}
						>
							このアカウントを入れる
						</IonButton>
					</div>
				)}
			</div>
		</PageLayout>
	);
};

export default Login;
