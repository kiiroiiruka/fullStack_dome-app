//アカウント作成 1：メールアドレスを確かめる
// ・メールアドレスを入れて「メールを送信」を押すと、5 けたの番号がメールで届く（送り直しは 30 秒後から）
// ・届いた番号を 5 けた入れると、自動で確かめて、次（パスワード・ユーザー ID）へ進む
// ・仮のバックエンドのときは、メールは届かないので、番号を画面に出す
import { IonButton, IonInput, IonSpinner, useIonRouter } from "@ionic/react";
import { useEffect, useState } from "react";
import { sendEmailCode, verifyEmailCode } from "@/api/auth"; //アカウントの API
import CodeInput from "@/components/auth/CodeInput"; //5 けたの番号の欄
import SignupSteps from "@/components/auth/SignupSteps"; //アカウント作成の進み具合
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import { useCountdown } from "@/hooks/useCountdown"; //送り直せるまでの秒数
import { saveSignupDraft } from "@/utils/signupDraft"; //次の画面に渡すもの
import styles from "./Auth.module.css";

const CODE_LENGTH = 5; // 番号のけた数
const RESEND_SECONDS = 30; // 送り直せるまでの秒数

// メールアドレスのだいたいの形（@ と . がある）
const looksLikeEmail = (value: string) =>
	/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const SignupEmail = () => {
	const router = useIonRouter();
	const [email, setEmail] = useState("");
	const [sentEmail, setSentEmail] = useState<string | null>(null); // 番号を送ったメールアドレス
	const [devCode, setDevCode] = useState<string | null>(null); // 仮のバックエンドが返した番号
	const [code, setCode] = useState("");
	const [isSending, setIsSending] = useState(false);
	const [isVerifying, setIsVerifying] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const resend = useCountdown(RESEND_SECONDS);

	const trimmedEmail = email.trim();

	const handleSend = async () => {
		setError(null);
		setIsSending(true);
		try {
			const result = await sendEmailCode(trimmedEmail);
			setSentEmail(trimmedEmail);
			setDevCode(result.devCode ?? null);
			setCode("");
			resend.start();
		} catch (e) {
			setError(e instanceof Error ? e.message : "メールの送信に失敗しました");
		} finally {
			setIsSending(false);
		}
	};

	// 5 けた入ったら、自動で確かめる
	// biome-ignore lint/correctness/useExhaustiveDependencies: 番号が変わったときだけ確かめるため
	useEffect(() => {
		if (code.length !== CODE_LENGTH || !sentEmail) return;
		let cancelled = false;
		(async () => {
			setError(null);
			setIsVerifying(true);
			try {
				const { signupToken } = await verifyEmailCode(sentEmail, code);
				if (cancelled) return;
				saveSignupDraft({ email: sentEmail, signupToken });
				router.push("/signup/account");
			} catch (e) {
				if (cancelled) return;
				setError(e instanceof Error ? e.message : "番号の確認に失敗しました");
				setCode(""); // 入れ直しやすいように消す
			} finally {
				if (!cancelled) setIsVerifying(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [code]);

	return (
		<PageLayout title="アカウント作成" backHref="/start" showHeaderIcon={false}>
			<div className={styles.body}>
				<SignupSteps current={0} />
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>メールアドレスを入力</p>
						<InputBox>
							<IonInput
								aria-label="メールアドレス"
								type="email"
								inputmode="email"
								autocomplete="email"
								value={email}
								placeholder="example@mail.com"
								onIonInput={(event) => setEmail(event.detail.value ?? "")}
							/>
						</InputBox>
						<IonButton
							color="success"
							className={styles.sendButton}
							disabled={
								!looksLikeEmail(trimmedEmail) || isSending || resend.isRunning
							}
							onClick={handleSend}
						>
							{isSending ? (
								<IonSpinner name="crescent" />
							) : sentEmail ? (
								"メールを送り直す"
							) : (
								"メールを送信"
							)}
						</IonButton>
						<p className={styles.note}>
							{resend.isRunning
								? `※あと ${resend.secondsLeft} 秒で、番号を送り直せます`
								: `※番号は${RESEND_SECONDS}秒後に再発行できます`}
						</p>
					</div>

					{/* 送ったあとだけ、番号の欄を出す */}
					{sentEmail && (
						<div className={styles.field}>
							<p className={`${styles.label} ${styles.centerText}`}>
								メールに送られた{CODE_LENGTH}桁の番号を入力
							</p>
							<p className={`${styles.note} ${styles.centerText}`}>
								{sentEmail} に送りました
							</p>
							<div className={styles.codeArea}>
								<CodeInput
									length={CODE_LENGTH}
									value={code}
									onChange={setCode}
									disabled={isVerifying}
								/>
							</div>
							{isVerifying && (
								<p className={`${styles.note} ${styles.centerText}`}>
									確かめています…
								</p>
							)}
							{/* 仮のバックエンドのときだけ：メールは届かないので、番号を出す */}
							{devCode && (
								<p className={styles.devBox}>
									（試すとき）メールの代わりに番号を出しています：
									<strong>{devCode}</strong>
								</p>
							)}
						</div>
					)}
					{error && <p className={styles.error}>※{error}</p>}
				</div>
			</div>
		</PageLayout>
	);
};

export default SignupEmail;
