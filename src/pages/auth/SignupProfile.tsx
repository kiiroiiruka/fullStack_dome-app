//アカウント作成 3：個人情報を入れる（名前・性別・生年月日・アイコン）
// ・性別だけ必須。名前を入れなければ、ユーザー ID を名前にする
// ・「完了」で保存すると、App.tsx が完了の画面（ホームに招待されるのを待つ）に切り替える
// ・アカウントはもうできているので、前の画面には戻れない（戻るボタンは出さない）
import { IonButton, IonInput } from "@ionic/react";
import { useState } from "react";
import { type Gender, updateSignupProfile } from "@/api/auth"; //アカウントの API
import IconPicker from "@/components/auth/IconPicker"; //アイコンを選ぶ
import SignupSteps from "@/components/auth/SignupSteps"; //アカウント作成の進み具合
import Confirmed from "@/components/button/Confirmed"; //押すと「処理中…」になるボタン
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import styles from "./Auth.module.css";

const MAX_NAME_LENGTH = 20; // 名前の最大の長さ
const GENDERS: { value: Gender; label: string }[] = [
	{ value: "男性", label: "男" },
	{ value: "女性", label: "女" },
];

const SignupProfile = () => {
	const { me, setMe } = useSession();
	const [name, setName] = useState("");
	const [gender, setGender] = useState<Gender | null>(null);
	const [birthday, setBirthday] = useState("");
	const [iconUrl, setIconUrl] = useState<string | null>(me?.iconUrl ?? null);
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async () => {
		if (!gender) return;
		setError(null);
		try {
			setMe(
				await updateSignupProfile({
					name: name.trim(),
					gender,
					birthday: birthday || null,
					iconUrl,
				}),
			);
		} catch (e) {
			setError(e instanceof Error ? e.message : "個人情報の保存に失敗しました");
		}
	};

	return (
		<PageLayout
			title="アカウント作成"
			showHeaderIcon={false}
			footer={
				<div className={styles.footer}>
					<Confirmed
						label="完了"
						disabled={gender === null}
						onConfirm={handleSubmit}
					/>
				</div>
			}
		>
			<div className={styles.body}>
				<SignupSteps current={2} />
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>あなたの名前</p>
						<InputBox>
							<IonInput
								aria-label="あなたの名前"
								value={name}
								maxlength={MAX_NAME_LENGTH}
								placeholder="アプリ上で表示されるあなたの名前"
								onIonInput={(event) => setName(event.detail.value ?? "")}
							/>
						</InputBox>
						<p className={styles.note}>
							※未記入の場合は、ユーザーID（{me?.userId}
							）がそのまま名前として表示されます。あとから変更できます
						</p>
					</div>

					<div className={styles.field}>
						<p className={styles.label} id="gender-label">
							性別<span className={styles.required}>(必須)</span>
						</p>
						<div
							className={styles.choices}
							role="radiogroup"
							aria-labelledby="gender-label"
						>
							{GENDERS.map((option) => (
								<IonButton
									key={option.value}
									role="radio"
									aria-checked={gender === option.value}
									fill={gender === option.value ? "solid" : "outline"}
									color={gender === option.value ? "report" : "medium"}
									onClick={() => setGender(option.value)}
								>
									{option.label}
								</IonButton>
							))}
						</div>
					</div>

					<div className={styles.field}>
						<p className={styles.label}>生年月日</p>
						<InputBox>
							<IonInput
								aria-label="生年月日"
								type="date"
								value={birthday}
								max={new Date().toISOString().slice(0, 10)}
								onIonInput={(event) => setBirthday(event.detail.value ?? "")}
							/>
						</InputBox>
					</div>

					<div className={styles.field}>
						<p className={styles.label}>あなたのアイコン</p>
						<IconPicker
							name={name.trim() || (me?.userId ?? "")}
							iconUrl={iconUrl}
							gender={gender}
							onChange={setIconUrl}
						/>
					</div>
					{error && <p className={styles.error}>※{error}</p>}
				</div>
			</div>
		</PageLayout>
	);
};

export default SignupProfile;
