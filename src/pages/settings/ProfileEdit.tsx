//個人アカウントの編集ページ（設定ページの「個人アカウント設定」の「編集する」を押すと開く）
// アイコン・名前・性別・生年月日・自己紹介を変えられる（ユーザー ID と役職は変えられない）
// 変えた内容は、下の「保存する」を押すまで保存しない。保存したら設定ページに戻る
// 入力の部品（アイコンを選ぶ・性別の 男／女）は、アカウント作成の個人情報入力と同じものを使う
import {
	IonButton,
	IonInput,
	IonTextarea,
	useIonRouter,
	useIonToast,
} from "@ionic/react";
import { useState } from "react";
import { fetchMe, type Gender } from "@/api/auth"; //アカウントの API
import {
	fetchSettings,
	MAX_BIO_LENGTH,
	MAX_PROFILE_NAME_LENGTH,
	type Profile,
	updateProfile,
} from "@/api/settings"; //設定ページの API
import IconPicker from "@/components/auth/IconPicker"; //アイコンを選ぶ
import Confirmed from "@/components/button/Confirmed"; //押すと「処理中…」になるボタン
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import { useLoad } from "@/hooks/useLoad"; //画面を開くたびに読み込む
import { useOnOpen } from "@/hooks/useOnOpen"; //読み込めた瞬間に入力欄へ入れる
import { useSession } from "@/hooks/useSession"; //ログインしている自分
import styles from "./ProfileEdit.module.css";

const GENDERS: { value: Gender; label: string }[] = [
	{ value: "男性", label: "男" },
	{ value: "女性", label: "女" },
];

// 入力欄の中身
type Draft = {
	name: string;
	gender: Gender | null;
	birthday: string; // 「2000-04-01」（入れていなければ空）
	iconUrl: string | null;
	bio: string;
};

// 今のアカウントから、入力欄の中身を作る
const toDraft = (profile: Profile): Draft => ({
	name: profile.name,
	gender:
		profile.gender === "男性" || profile.gender === "女性"
			? profile.gender
			: null,
	birthday: profile.birthday ?? "",
	iconUrl: profile.iconUrl,
	bio: profile.bio,
});

const ProfileEdit = () => {
	// 今のアカウント（設定ページと同じ API から取る）
	const {
		data: settings,
		error,
		load,
	} = useLoad(fetchSettings, "個人アカウントの読み込みに失敗しました");
	const profile = settings?.profile ?? null;
	const [draft, setDraft] = useState<Draft | null>(null);
	const [saveError, setSaveError] = useState<string | null>(null);
	const { setMe } = useSession();
	const router = useIonRouter();
	const [presentToast] = useIonToast();

	// 読み込めた瞬間に、今のアカウントを入力欄に入れる（入力している途中で読み込み直しても、消さない）
	useOnOpen(profile !== null, () => {
		if (profile) setDraft(toDraft(profile));
	});

	const change = (changes: Partial<Draft>) =>
		setDraft((prev) => prev && { ...prev, ...changes });

	const handleSave = async () => {
		if (!draft?.gender) return;
		setSaveError(null);
		try {
			await updateProfile({
				name: draft.name.trim(),
				gender: draft.gender,
				birthday: draft.birthday || null,
				iconUrl: draft.iconUrl,
				bio: draft.bio,
			});
			// 名前・アイコンはほかの画面でも使うので、ログインしている自分も読み直す
			setMe(await fetchMe());
			presentToast({
				message: "個人アカウントを保存しました",
				duration: 2000,
				color: "success",
			});
			if (router.canGoBack()) router.goBack();
			else router.push("/tabs/settings", "back");
		} catch (e) {
			setSaveError(
				e instanceof Error ? e.message : "個人アカウントの保存に失敗しました",
			);
		}
	};

	return (
		<PageLayout
			title="個人アカウントの編集"
			backHref="/tabs/settings"
			footer={
				draft && (
					<div className={styles.footer}>
						<Confirmed
							label="保存する"
							disabled={draft.gender === null}
							onConfirm={handleSave}
						/>
					</div>
				)
			}
		>
			{draft === null || profile === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<div className={styles.form}>
					<div className={styles.field}>
						<p className={styles.label}>アイコン</p>
						<IconPicker
							name={draft.name.trim() || profile.userId}
							iconUrl={draft.iconUrl}
							gender={draft.gender}
							onChange={(iconUrl) => change({ iconUrl })}
						/>
					</div>

					<div className={styles.field}>
						<p className={styles.label}>名前</p>
						<InputBox>
							<IonInput
								aria-label="名前"
								value={draft.name}
								maxlength={MAX_PROFILE_NAME_LENGTH}
								placeholder="アプリ上で表示されるあなたの名前"
								onIonInput={(event) =>
									change({ name: event.detail.value ?? "" })
								}
							/>
						</InputBox>
						<p className={styles.note}>
							※空にすると、ユーザーID（{profile.userId}
							）がそのまま名前として表示されます
						</p>
					</div>

					<div className={styles.field}>
						<p className={styles.label} id="profile-gender-label">
							性別<span className={styles.required}>(必須)</span>
						</p>
						<div
							className={styles.choices}
							role="radiogroup"
							aria-labelledby="profile-gender-label"
						>
							{GENDERS.map((option) => (
								<IonButton
									key={option.value}
									role="radio"
									aria-checked={draft.gender === option.value}
									fill={draft.gender === option.value ? "solid" : "outline"}
									color={draft.gender === option.value ? "report" : "medium"}
									onClick={() => change({ gender: option.value })}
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
								value={draft.birthday}
								max={new Date().toISOString().slice(0, 10)}
								onIonInput={(event) =>
									change({ birthday: event.detail.value ?? "" })
								}
							/>
						</InputBox>
						<p className={styles.note}>
							※設定ページには、生年月日から出した年齢が表示されます
						</p>
					</div>

					<div className={styles.field}>
						<p className={styles.label}>自己紹介</p>
						<InputBox>
							<IonTextarea
								aria-label="自己紹介"
								value={draft.bio}
								rows={4}
								maxlength={MAX_BIO_LENGTH}
								counter
								placeholder="例：よろしくお願いします！"
								onIonInput={(event) =>
									change({ bio: event.detail.value ?? "" })
								}
							/>
						</InputBox>
					</div>

					{/* 変えられないもの（見るだけ） */}
					<dl className={styles.fixedList}>
						<dt>ユーザーID</dt>
						<dd>{profile.userId}</dd>
						<dt>役職</dt>
						<dd>{profile.role || "なし"}</dd>
					</dl>
					<p className={styles.note}>※ユーザーIDと役職は変更できません</p>

					{saveError && <p className={styles.error}>※{saveError}</p>}
				</div>
			)}
		</PageLayout>
	);
};

export default ProfileEdit;
