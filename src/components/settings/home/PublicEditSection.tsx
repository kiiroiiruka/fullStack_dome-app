//ホームの設定のうち、公的予定の編集権限（メンバーごとの ON/OFF。代表者はいつも ON）
import { updateMemberPublicEdit } from "@/api/settings"; //設定ページの API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import SettingGroup from "@/components/settings/SettingGroup"; //小見出しと中身のまとまり
import styles from "@/components/settings/Settings.module.css";
import ToggleRow from "@/components/settings/ToggleRow"; //名前と ON/OFF のスイッチ
import type { HomeSectionProps } from "@/components/settings/types"; //まとまり1つ分が受け取るもの

//関数
const PublicEditSection = ({
	settings,
	onChange,
	run,
	locked,
}: HomeSectionProps) => (
	<SettingGroup title="公的予定の編集権限">
		{settings.members.map((member) => (
			<ToggleRow
				key={member.memberId}
				label={
					<span className={styles.inputRow}>
						<MemberAvatar
							name={member.name}
							iconUrl={member.iconUrl}
							gender={member.gender}
							size="xsmall"
						/>
						{member.name}
					</span>
				}
				note={
					member.isRepresentative ? "※代表者は OFF にできません" : undefined
				}
				checked={member.canEditPublic}
				disabled={locked || member.isRepresentative}
				onChange={(canEditPublic) =>
					run(
						async () => {
							const updated = await updateMemberPublicEdit(
								member.memberId,
								canEditPublic,
							);
							onChange({
								...settings,
								members: settings.members.map((m) =>
									m.memberId === updated.memberId ? updated : m,
								),
							});
						},
						`${member.name}の編集権限を${canEditPublic ? "ON" : "OFF"}にしました`,
					)
				}
			/>
		))}
	</SettingGroup>
);

export default PublicEditSection;
