//ホームの設定のうち、ホームの情報（ホーム名・ホーム ID）とメンバー（一覧・招待・一時メンバーの招待）
import { useState } from "react";
import { inviteMember } from "@/api/settings"; //設定ページの API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import DateRangeInputs from "@/components/form/DateRangeInputs"; //「いつから」「いつまで」の入力欄
import SettingGroup from "@/components/settings/SettingGroup"; //小見出しと中身のまとまり
import styles from "@/components/settings/Settings.module.css";
import TextFieldRow from "@/components/settings/TextFieldRow"; //入力欄と「変更」ボタン
import type { HomeSectionProps } from "@/components/settings/types"; //まとまり1つ分が受け取るもの
import { toDateKey } from "@/utils/time";

//関数
const MembersSection = ({
	settings,
	run,
	locked,
	changeHome,
}: HomeSectionProps) => {
	const { home } = settings;
	// 一時メンバーの滞在期間（最初は今日から今日まで）
	const today = toDateKey(new Date());
	const [stay, setStay] = useState({ startDate: today, endDate: today });

	return (
		<>
			<SettingGroup title="ホームの情報">
				<TextFieldRow
					label="ホーム名"
					value={home.name}
					disabled={locked}
					onSave={(name) => changeHome({ name }, "ホーム名を変更しました")}
				/>
				<TextFieldRow
					label="ホームID"
					value={home.homeId}
					disabled={locked}
					onSave={(homeId) => changeHome({ homeId }, "ホームIDを変更しました")}
				/>
			</SettingGroup>

			{/* メンバー（代表者がいちばん前） */}
			<SettingGroup title="メンバー">
				<div className={styles.members}>
					{settings.members.map((member) => (
						<div key={member.memberId} className={styles.member}>
							<MemberAvatar
								name={member.name}
								iconUrl={member.iconUrl}
								gender={member.gender}
								size="small"
							/>
							{member.name}
							{member.isRepresentative && (
								<span className={styles.memberTag}>代表</span>
							)}
							{member.isTemporary && (
								<span
									className={`${styles.memberTag} ${styles.memberTagTemporary}`}
								>
									一時
								</span>
							)}
						</div>
					))}
				</div>
			</SettingGroup>

			<SettingGroup title="メンバーの追加">
				<TextFieldRow
					label="招待するメンバーのユーザーID"
					value=""
					placeholder="例：pengin"
					buttonText="招待"
					disabled={locked}
					clearOnSave
					onSave={(userId) =>
						run(() => inviteMember(userId), `${userId} を招待しました（仮）`)
					}
				/>
			</SettingGroup>

			<SettingGroup title="一時メンバーの追加">
				<p className={styles.hint}>
					滞在期間が終わると、自動でメンバーから外れます
				</p>
				<div className={styles.field}>
					<span className={styles.fieldLabel}>滞在期間</span>
					<DateRangeInputs
						startDate={stay.startDate}
						endDate={stay.endDate}
						onChange={(startDate, endDate) => setStay({ startDate, endDate })}
					/>
				</div>
				<TextFieldRow
					label="招待するメンバーのユーザーID"
					value=""
					placeholder="例：guest01"
					buttonText="招待"
					disabled={locked}
					clearOnSave
					onSave={(userId) =>
						run(
							() => inviteMember(userId, stay),
							`${userId} を一時メンバーとして招待しました（仮）`,
						)
					}
				/>
			</SettingGroup>
		</>
	);
};

export default MembersSection;
