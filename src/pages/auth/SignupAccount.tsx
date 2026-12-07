//アカウント作成 2：パスワードとユーザー ID を決める
// ・パスワードは 2 回入れる（違っていたら「※パスワードが一致しません」）
// ・ユーザー ID は、入れている途中にもう使われていないか確かめる
// ・「次へ」でアカウントを作る。作れたらログインした状態になり、App.tsx が個人情報入力の画面に切り替える
import { IonInput, IonInputPasswordToggle } from "@ionic/react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { checkUserId, signUp } from "@/api/auth"; //アカウントの API
import IdStatusText from "@/components/auth/IdStatusText"; //ID が使えるかの一言
import SignupSteps from "@/components/auth/SignupSteps"; //アカウント作成の進み具合
import Confirmed from "@/components/button/Confirmed"; //押すと「処理中…」になるボタン
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import { useIdCheck } from "@/hooks/useIdCheck"; //ID が使えるかを確かめる
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import { clearSignupDraft, loadSignupDraft } from "@/utils/signupDraft"; //前の画面から受け取るもの
import styles from "./Auth.module.css";

const MIN_PASSWORD_LENGTH = 8; // パスワードの最低の長さ

const SignupAccount = () => {
	const { setMe } = useSession();
	const [draft] = useState(loadSignupDraft); // メールを確かめたときの合言葉
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [userId, setUserId] = useState("");
	const [error, setError] = useState<string | null>(null);
	const idStatus = useIdCheck(userId, checkUserId);

	// メールを確かめずにこの画面を開いたら、メールの画面に戻す
	if (!draft) return <Navigate to="/signup/email" replace />;

	const isPasswordShort =
		password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
	const isMismatch = confirmPassword.length > 0 && password !== confirmPassword;
	const canSubmit =
		password.length >= MIN_PASSWORD_LENGTH &&
		password === confirmPassword &&
		idStatus === "available";

	const handleSubmit = async () => {
		setError(null);
		try {
			const me = await signUp({
				signupToken: draft.signupToken,
				password,
				userId,
			});
			clearSignupDraft();
			setMe(me);
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "アカウントの作成に失敗しました",
			);
		}
	};

	return (
		<PageLayout
			title="アカウント作成"
			backHref="/signup/email"
			showHeaderIcon={false}
			footer={
				<div className={styles.footer}>
					<Confirmed
						label="次へ"
						disabled={!canSubmit}
						onConfirm={handleSubmit}
					/>
				</div>
			}
		>
			<div className={styles.body}>
				<SignupSteps current={1} />
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>パスワード</p>
						<InputBox>
							<IonInput
								aria-label="パスワード"
								type="password"
								autocomplete="new-password"
								value={password}
								placeholder={`パスワード設定（${MIN_PASSWORD_LENGTH}文字以上）`}
								onIonInput={(event) => setPassword(event.detail.value ?? "")}
							>
								<IonInputPasswordToggle slot="end" />
							</IonInput>
						</InputBox>
						{isPasswordShort && (
							<p className={styles.error}>
								※パスワードは{MIN_PASSWORD_LENGTH}文字以上にしてください
							</p>
						)}
					</div>
					<div className={styles.field}>
						<p className={styles.label}>パスワード（確認用）</p>
						<InputBox>
							<IonInput
								aria-label="パスワード（確認用）"
								type="password"
								autocomplete="new-password"
								value={confirmPassword}
								placeholder="確認用にパスワードを再入力"
								onIonInput={(event) =>
									setConfirmPassword(event.detail.value ?? "")
								}
							>
								<IonInputPasswordToggle slot="end" />
							</IonInput>
						</InputBox>
						{isMismatch && (
							<p className={styles.error}>※パスワードが一致しません</p>
						)}
					</div>
					<div className={styles.field}>
						<p className={styles.label}>ユーザーID</p>
						<InputBox>
							<IonInput
								aria-label="ユーザーID"
								value={userId}
								autocapitalize="off"
								autocomplete="username"
								placeholder="半角でオリジナルのID"
								onIonInput={(event) =>
									setUserId((event.detail.value ?? "").trim())
								}
							/>
						</InputBox>
						<IdStatusText status={idStatus} />
						<p className={styles.note}>
							ホームに招待してもらうときに、この ID をメンバーに伝えます
						</p>
					</div>
					{error && <p className={styles.error}>※{error}</p>}
				</div>
			</div>
		</PageLayout>
	);
};

export default SignupAccount;
