//個人アカウント設定（自分のアイコン・名前・ユーザー ID・役職・性別・年齢・自己紹介）
// 「編集する」を押すと、個人アカウントの編集ページ（pages/settings/ProfileEdit.tsx）を開く
import { IonButton, IonIcon } from "@ionic/react";
import { create } from "ionicons/icons";
import type { Profile } from "@/api/settings"; //自分のアカウントの型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import styles from "./Settings.module.css";

//型
type Props = {
	profile: Profile;
	onEdit: () => void; // 「編集する」を押したとき
};

//関数
const ProfileCard = ({ profile, onEdit }: Props) => {
	return (
		<div>
			<div className={styles.profileTop}>
				<MemberAvatar
					name={profile.name}
					iconUrl={profile.iconUrl}
					gender={
						profile.gender === "男性" || profile.gender === "女性"
							? profile.gender
							: null
					}
				/>
				<p className={styles.profileName}>{profile.name}</p>
				<IonButton color="success" onClick={onEdit}>
					<IonIcon slot="start" icon={create} aria-hidden="true" />
					編集する
				</IonButton>
			</div>
			<dl className={styles.profileList}>
				<dt>ユーザーID</dt>
				<dd>{profile.userId}</dd>
				<dt>役職</dt>
				<dd>{profile.role}</dd>
				<dt>性別</dt>
				<dd>{profile.gender}</dd>
				<dt>年齢</dt>
				<dd>{profile.age === null ? "未設定" : `${profile.age}歳`}</dd>
				<dt>自己紹介</dt>
				<dd>{profile.bio || "未設定"}</dd>
			</dl>
		</div>
	);
};

export default ProfileCard;
