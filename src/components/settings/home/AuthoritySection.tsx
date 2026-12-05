//ホームの設定のうち、代表権限（ホームの設定を誰が変えられるか）
import { IonItem, IonRadio, IonRadioGroup } from "@ionic/react";
import type { HomeAuthority } from "@/api/settings"; //代表権限の型
import SettingGroup from "@/components/settings/SettingGroup"; //小見出しと中身のまとまり
import styles from "@/components/settings/Settings.module.css";
import type { HomeSectionProps } from "@/components/settings/types"; //まとまり1つ分が受け取るもの

// 代表権限の選択肢
const AUTHORITY_OPTIONS: { value: HomeAuthority; label: string }[] = [
	{ value: "representativeOnly", label: "代表者だけ全ホームの設定を可にする" },
	{ value: "membersAll", label: "メンバー設定のみ全員可" },
	{ value: "temporaryAll", label: "一時メンバー設定のみ全員可" },
];

//関数
const AuthoritySection = ({
	settings,
	locked,
	changeHome,
}: HomeSectionProps) => (
	<SettingGroup title="代表権限">
		<p className={styles.hint}>
			※代表者のアカウント紛失時の連絡先：{settings.home.contactEmail}
		</p>
		<IonRadioGroup
			value={settings.home.authority}
			onIonChange={(event) => {
				// 中の入力欄の変化も伝わってくるので、この選択肢そのものの変化だけを見る
				if (event.target !== event.currentTarget) return;
				changeHome(
					{ authority: event.detail.value as HomeAuthority },
					"代表権限を変更しました",
				);
			}}
		>
			{AUTHORITY_OPTIONS.map((option) => (
				<IonItem key={option.value} lines="none" className={styles.radio}>
					{/* mode="md"：iPhone でも丸いラジオボタンにする（iPhone の見た目だとチェックだけで、押せるとわかりにくい） */}
					<IonRadio
						mode="md"
						value={option.value}
						disabled={locked}
						labelPlacement="end"
						justify="start"
					>
						{option.label}
					</IonRadio>
				</IonItem>
			))}
		</IonRadioGroup>
	</SettingGroup>
);

export default AuthoritySection;
