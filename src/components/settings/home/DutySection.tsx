//ホームの設定のうち、担当に関わるもの（担当の共有・司会テンプレ・その他の担当）
// テンプレの中身の編集は、それぞれ別のページ（pages/settings/HostTemplateEdit・DutyTemplateEdit）で行う
import { IonButton, IonIcon, useIonRouter } from "@ionic/react";
import { add } from "ionicons/icons";
import { deleteTemplate, updateDutyTemplateShared } from "@/api/settings"; //設定ページの API
import SettingGroup from "@/components/settings/SettingGroup"; //小見出しと中身のまとまり
import styles from "@/components/settings/Settings.module.css";
import TemplateRow from "@/components/settings/TemplateRow"; //テンプレ1つ分の行
import ToggleRow from "@/components/settings/ToggleRow"; //名前と ON/OFF のスイッチ
import type { HomeSectionProps } from "@/components/settings/types"; //まとまり1つ分が受け取るもの
import { useConfirmSheet } from "@/hooks/useConfirmSheet"; //取り消せない操作の前の確認
import { NEW_TEMPLATE_ID } from "@/hooks/useTemplateEditor"; //新しく作るときの URL の ID

//関数
const DutySection = ({
	settings,
	onChange,
	run,
	locked,
	changeHome,
}: HomeSectionProps) => {
	const { home } = settings;
	const confirm = useConfirmSheet();
	const router = useIonRouter();
	// 司会テンプレの編集ページを開く（id が new なら新しく作る）
	const openHostTemplate = (id: string) =>
		router.push(`/tabs/settings/host-template/${encodeURIComponent(id)}`);
	// 担当テンプレの編集ページを開く（id が new なら新しく作る）
	const openDutyTemplate = (id: string) =>
		router.push(`/tabs/settings/duty-template/${encodeURIComponent(id)}`);

	return (
		<>
			<SettingGroup title="担当の共有">
				<ToggleRow
					label="食当担当の共有"
					note="OFF にすると、担当ページに食当のカードを出しません"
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
					note="OFF にすると、担当ページに司会のカードを出しません"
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
					onClick={() => openHostTemplate(NEW_TEMPLATE_ID)}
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
					onClick={() => openDutyTemplate(NEW_TEMPLATE_ID)}
				>
					<IonIcon slot="start" icon={add} aria-hidden="true" />
					その他の担当を作る
				</IonButton>
			</SettingGroup>
		</>
	);
};

export default DutySection;
