//担当テンプレの編集ページ（設定ページの「その他の担当」の編集ボタン・「その他の担当を作る」を押すと開く）
// 名前・担当順序（誰がいつ担当か）・作業内容の画像・担当ページに出すか（共有の有無）を決める
// 変えた内容は、下の「確定する」を押すまで保存しない
// URL が /tabs/settings/duty-template/new のときは、新しい担当テンプレを作る
import {
	IonButton,
	IonInput,
	IonToggle,
	useIonRouter,
	useIonToast,
} from "@ionic/react";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
	createDutyTemplate,
	type DutyTemplate,
	fetchDutyTemplate,
	MAX_DUTY_TITLE_LENGTH,
	saveDutyTemplate,
} from "@/api/dutyTemplate"; //担当テンプレの API
import type { Member } from "@/api/member"; //メンバーの型
import { fetchSettings } from "@/api/settings"; //設定ページの API（新しく作るときに、メンバーを取るのに使う）
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import AssignmentRuleEditor from "@/components/settings/template/AssignmentRuleEditor"; //担当順序の設定
import WorkImagesEditor from "@/components/settings/template/WorkImagesEditor"; //作業内容の画像の設定
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./HostTemplateEdit.module.css";

// 新しく作るときの URL の ID
const NEW_ID = "new";

// 新しく作るときの、空の担当テンプレ（担当順序は曜日で、まだ誰もいない。担当ページには出す）
const emptyTemplate = (members: Member[]): DutyTemplate => ({
	id: NEW_ID,
	title: "",
	rule: {
		mode: "weekday",
		weekdays: [[], [], [], [], [], [], []],
		rotation: members.map((m) => m.memberId),
	},
	workImages: [],
	shared: true,
});

const DutyTemplateEdit = () => {
	// URL（/tabs/settings/duty-template/tea など）から、どの担当テンプレかを読み取る
	const { templateId = "" } = useParams();
	const isNew = templateId === NEW_ID; // 新しく作るとき
	// 保存されている担当テンプレ（変えたかどうかを比べるのに使う）
	const [saved, setSaved] = useState<DutyTemplate | null>(null);
	// 画面で編集している中身
	const [draft, setDraft] = useState<DutyTemplate | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [canEdit, setCanEdit] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const [presentToast] = useIonToast();
	const router = useIonRouter();

	// 担当テンプレを取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			if (isNew) {
				const settings = await fetchSettings();
				const memberList = settings.members.map(
					({ memberId, name, iconUrl }) => ({ memberId, name, iconUrl }),
				);
				setSaved(null);
				setDraft(emptyTemplate(memberList));
				setMembers(memberList);
				setCanEdit(settings.canEditHome);
				return;
			}
			const result = await fetchDutyTemplate(templateId);
			setSaved(result.template);
			setDraft(result.template);
			setMembers(result.members);
			setCanEdit(result.canEdit);
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "担当テンプレの読み込みに失敗しました",
			);
		}
	}, [templateId, isNew]);

	useEffect(() => {
		load();
	}, [load]);

	const isChanged = JSON.stringify(saved) !== JSON.stringify(draft);
	const titleOk = draft !== null && draft.title.trim() !== "";
	const locked = !canEdit;

	// 「確定する」「作成する」を押したとき：保存して、設定ページに戻る
	const handleSave = async () => {
		if (!draft) return;
		setIsSaving(true);
		try {
			const { id: _, ...changes } = draft;
			const updated = isNew
				? await createDutyTemplate(changes)
				: await saveDutyTemplate(draft.id, changes);
			setSaved(updated);
			setDraft(updated);
			presentToast({
				message: isNew
					? `「${updated.title}」を作りました${updated.shared ? "。担当ページに出ます" : ""}`
					: `${updated.title}担当を保存しました`,
				duration: 2000,
				color: "success",
			});
			router.goBack();
		} catch (e) {
			presentToast({
				message:
					e instanceof Error ? e.message : "担当テンプレの保存に失敗しました",
				duration: 2500,
				color: "danger",
			});
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<PageLayout
			title={
				isNew ? "その他の担当を作る" : saved ? `${saved.title}担当` : "担当"
			}
			backHref="/tabs/settings"
			footer={
				draft && (
					<div className={styles.footer}>
						<IonButton
							expand="block"
							color="success"
							disabled={locked || !isChanged || !titleOk || isSaving}
							onClick={handleSave}
						>
							{isNew ? "作成する" : "確定する"}
						</IonButton>
					</div>
				)
			}
		>
			{draft === null ? (
				<LoadStatus error={error} onRetry={load} />
			) : (
				<>
					{locked && (
						<p className={styles.notice}>
							※担当テンプレは代表者だけが変更できます
						</p>
					)}

					<section className={styles.section}>
						<h2 className={styles.heading}>担当の名前</h2>
						<div className={styles.inputBox}>
							<IonInput
								aria-label="担当の名前"
								value={draft.title}
								placeholder="例：お風呂掃除"
								maxlength={MAX_DUTY_TITLE_LENGTH}
								disabled={locked}
								onIonInput={(event) =>
									setDraft({ ...draft, title: event.detail.value ?? "" })
								}
							/>
						</div>
					</section>

					<section className={styles.section}>
						<div className={styles.headingRow}>
							<h2 className={styles.heading}>担当ページに出す</h2>
							<IonToggle
								aria-label="担当ページに出す"
								checked={draft.shared}
								disabled={locked}
								onIonChange={(event) =>
									setDraft({ ...draft, shared: event.detail.checked })
								}
							/>
						</div>
						<p className={styles.shareNote}>
							※ON
							にすると、担当ページの食当・司会の下に、この担当のカード（担当者・作業内容を見る・完了）が出ます
						</p>
					</section>

					<section className={styles.section}>
						<h2 className={styles.heading}>担当順序</h2>
						<AssignmentRuleEditor
							rule={draft.rule}
							members={members}
							disabled={locked}
							onChange={(rule) => setDraft({ ...draft, rule })}
						/>
					</section>

					<section className={styles.section}>
						<h2 className={styles.heading}>作業内容</h2>
						<p className={styles.shareNote}>
							※カードの「作業内容を見る」を押すと、ここの画像が上から順に出ます
						</p>
						<WorkImagesEditor
							images={draft.workImages}
							disabled={locked}
							onChange={(workImages) => setDraft({ ...draft, workImages })}
						/>
					</section>
				</>
			)}
		</PageLayout>
	);
};

export default DutyTemplateEdit;
