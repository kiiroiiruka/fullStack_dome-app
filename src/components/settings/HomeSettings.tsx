//ホームの設定（ホーム名・メンバー・担当の共有・テンプレ・公的予定の編集権限・代表権限・代表者の交代・ホームを抜ける・ホームの削除）
// ホームの設定は代表者だけが変えられる。代表者ではない人には、見るだけにする（ホームを抜けるだけはできる）
// 司会テンプレ・担当テンプレの編集は、それぞれ別のページで行う
import {
	IonButton,
	IonIcon,
	IonItem,
	IonRadio,
	IonRadioGroup,
	useIonActionSheet,
	useIonRouter,
} from "@ionic/react";
import { add } from "ionicons/icons";
import { useState } from "react";
import {
	deleteHome,
	deleteTemplate,
	type HomeAuthority,
	type HomeChanges,
	inviteMember,
	leaveHome,
	type Settings,
	transferRepresentative,
	updateDutyTemplateShared,
	updateHome,
	updateMemberPublicEdit,
} from "@/api/settings"; //設定ページの API
import MemberAvatar from "@/components/avatar/MemberAvatar"; //丸いアイコン
import DateRangeInputs from "@/components/form/DateRangeInputs"; //「いつから」「いつまで」の入力欄
import { toDateKey } from "@/utils/time";
import SettingGroup from "./SettingGroup"; //小見出しと中身のまとまり
import styles from "./Settings.module.css";
import TemplateRow from "./TemplateRow"; //テンプレ1つ分の行
import TextFieldRow from "./TextFieldRow"; //入力欄と「変更」ボタン
import ToggleRow from "./ToggleRow"; //名前と ON/OFF のスイッチ

// 代表権限の選択肢
const AUTHORITY_OPTIONS: { value: HomeAuthority; label: string }[] = [
	{ value: "representativeOnly", label: "代表者だけ全ホームの設定を可にする" },
	{ value: "membersAll", label: "メンバー設定のみ全員可" },
	{ value: "temporaryAll", label: "一時メンバー設定のみ全員可" },
];

//型
type Props = {
	settings: Settings;
	onChange: (settings: Settings) => void; // 画面の中身を変えたいとき
	// API を呼んで、成功・失敗のメッセージを出す（成功したら true）
	run: (task: () => Promise<void>, successMessage: string) => Promise<boolean>;
};

//関数
const HomeSettings = ({ settings, onChange, run }: Props) => {
	const [presentActionSheet] = useIonActionSheet();
	const router = useIonRouter();
	// 司会テンプレの編集ページを開く
	const openHostTemplate = (id: string) =>
		router.push(`/tabs/settings/host-template/${encodeURIComponent(id)}`);
	// 担当テンプレの編集ページを開く（id が new なら新しく作る）
	const openDutyTemplate = (id: string) =>
		router.push(`/tabs/settings/duty-template/${encodeURIComponent(id)}`);
	// 一時メンバーの滞在期間（最初は今日から今日まで）
	const today = toDateKey(new Date());
	const [stay, setStay] = useState({ startDate: today, endDate: today });
	const { home, canEditHome, isRepresentative } = settings;
	const locked = !canEditHome; // 代表者ではないので変えられない

	// ホームの設定を変える
	const changeHome = (changes: HomeChanges, message: string) =>
		run(async () => {
			const updated = await updateHome(changes);
			onChange({ ...settings, home: { ...settings.home, ...updated } });
		}, message);

	// 赤いボタンを押したときの確認（下から出るシート）
	const confirm = (header: string, buttonText: string, action: () => void) =>
		presentActionSheet({
			header,
			buttons: [
				{ text: buttonText, role: "destructive", handler: action },
				{ text: "やめる", role: "cancel" },
			],
		});

	return (
		<div>
			{locked && (
				<p className={styles.notice}>※ホームの設定は代表者だけが変更できます</p>
			)}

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

			<hr className={styles.divider} />

			<SettingGroup title="担当の共有">
				<ToggleRow
					label="食当担当の共有"
					checked={home.shareMeal}
					disabled={locked}
					onChange={(shareMeal) =>
						changeHome(
							{ shareMeal },
							shareMeal ? "食当担当を共有します" : "食当担当の共有をやめました",
						)
					}
				/>
				<ToggleRow
					label="司会担当の共有"
					checked={home.shareHost}
					disabled={locked}
					onChange={(shareHost) =>
						changeHome(
							{ shareHost },
							shareHost ? "司会担当を共有します" : "司会担当の共有をやめました",
						)
					}
				/>
			</SettingGroup>

			{/* 司会テンプレ（訓読会・祈祷会は最初からあって、削除はできない） */}
			<SettingGroup title="司会テンプレ">
				<TemplateRow
					title="訓読会テンプレ"
					onEdit={() => openHostTemplate("kundoku")}
				/>
				<TemplateRow
					title="祈祷会テンプレ"
					onEdit={() => openHostTemplate("prayer")}
				/>
				{settings.hostTemplates.map((template) => (
					<TemplateRow
						key={template.id}
						title={template.title}
						disabled={locked}
						onEdit={() => openHostTemplate(template.id)}
						onDelete={() =>
							confirm(`「${template.title}」を削除しますか？`, "削除する", () =>
								run(async () => {
									await deleteTemplate("host", template.id);
									onChange({
										...settings,
										hostTemplates: settings.hostTemplates.filter(
											(t) => t.id !== template.id,
										),
									});
								}, "司会テンプレを削除しました"),
							)
						}
					/>
				))}
				<IonButton
					fill="outline"
					className={styles.addButton}
					disabled={locked}
					onClick={() => openHostTemplate("new")}
				>
					<IonIcon slot="start" icon={add} aria-hidden="true" />
					その他の司会テンプレを作る
				</IonButton>
			</SettingGroup>

			{/* 担当テンプレ（米茶ポレなど。担当ページにカードとして出す） */}
			<SettingGroup title="その他の担当">
				{settings.dutyTemplates.map((template) => (
					<div key={template.id} className={styles.dutyTemplate}>
						<TemplateRow
							title={`${template.title}担当`}
							disabled={locked}
							onEdit={() => openDutyTemplate(template.id)}
							onDelete={() =>
								confirm(
									`「${template.title}担当」を削除しますか？`,
									"削除する",
									() =>
										run(async () => {
											await deleteTemplate("duty", template.id);
											onChange({
												...settings,
												dutyTemplates: settings.dutyTemplates.filter(
													(t) => t.id !== template.id,
												),
											});
										}, "担当テンプレを削除しました"),
								)
							}
						/>
						<ToggleRow
							label="共有の有無"
							checked={template.shared}
							disabled={locked}
							onChange={(shared) =>
								run(
									async () => {
										const updated = await updateDutyTemplateShared(
											template.id,
											shared,
										);
										onChange({
											...settings,
											dutyTemplates: settings.dutyTemplates.map((t) =>
												t.id === updated.id ? updated : t,
											),
										});
									},
									shared
										? "担当ページに出します"
										: "担当ページに出さないようにしました",
								)
							}
						/>
					</div>
				))}
				<IonButton
					fill="outline"
					className={styles.addButton}
					disabled={locked}
					onClick={() => openDutyTemplate("new")}
				>
					<IonIcon slot="start" icon={add} aria-hidden="true" />
					その他の担当を作る
				</IonButton>
			</SettingGroup>

			<hr className={styles.divider} />

			<SettingGroup title="公的予定の編集権限">
				{settings.members.map((member) => (
					<ToggleRow
						key={member.memberId}
						label={
							<span className={styles.inputRow}>
								<MemberAvatar
									name={member.name}
									iconUrl={member.iconUrl}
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

			<hr className={styles.divider} />

			<SettingGroup title="代表権限">
				<p className={styles.hint}>
					※代表者のアカウント紛失時の連絡先：{home.contactEmail}
				</p>
				<IonRadioGroup
					value={home.authority}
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

			<hr className={styles.divider} />

			<SettingGroup title="代表者の移行">
				<p className={styles.notice}>
					※交代する際は、必ず先にホームメンバーとして招待させる必要があります。一時メンバーを代表にすることはできません
				</p>
				<TextFieldRow
					label="交代先のユーザーID"
					value=""
					buttonText="交代する"
					disabled={locked}
					onSave={async (userId) => {
						// 確認のシートを出すだけ（入力はそのまま残す）
						confirm(
							`代表者を ${userId} に交代しますか？`,
							"代表者を交代する",
							() =>
								run(
									() => transferRepresentative(userId),
									`代表者を ${userId} に交代する依頼を送りました（仮）`,
								),
						);
						return false;
					}}
				/>
			</SettingGroup>

			<SettingGroup title="ホームを抜ける">
				<p className={styles.notice}>
					※代表者の場合はホームを抜けることはできません
				</p>
				<IonButton
					color="danger"
					expand="block"
					className={styles.dangerButton}
					disabled={isRepresentative}
					onClick={() =>
						confirm("ホームを抜けますか？", "ホームを抜ける", () =>
							run(() => leaveHome(), "ホームを抜けました（仮）"),
						)
					}
				>
					ホームを抜ける
				</IonButton>
			</SettingGroup>

			<SettingGroup title="ホームの削除">
				<p className={styles.notice}>
					※代表者の権限によりホームを完全に削除します。滞在していたメンバーは、どのホームにも所属していない最初の状態に戻ります
				</p>
				<IonButton
					color="danger"
					expand="block"
					className={styles.dangerButton}
					disabled={locked}
					onClick={() =>
						confirm(
							`「${home.name}」を完全に削除しますか？元に戻せません`,
							"ホームを削除する",
							() => run(() => deleteHome(), "ホームを削除しました（仮）"),
						)
					}
				>
					ホームを削除する
				</IonButton>
			</SettingGroup>
		</div>
	);
};

export default HomeSettings;
