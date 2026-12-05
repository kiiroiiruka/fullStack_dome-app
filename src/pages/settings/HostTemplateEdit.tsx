//司会テンプレの編集ページ（設定ページの「訓読会テンプレ」「祈祷会テンプレ」などの編集ボタンを押すと開く）
// 上に「担当順序」（誰がいつ司会をするか）、下に「原稿」（会の進め方の項目）を並べる
// 自分で作ったテンプレだけ、名前も変えられる（訓読会・祈祷会は名前を変えられない）
// 変えた内容は、下の「確定する」を押すまで保存しない
// URL が /tabs/settings/host-template/new のときは、新しいテンプレを作る（名前も自分で付ける）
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
	createHostTemplate,
	fetchHostTemplate,
	type HostTemplate,
	MAX_TEMPLATE_TITLE_LENGTH,
	saveHostTemplate,
} from "@/api/hostTemplate"; //司会テンプレの API
import type { Member } from "@/api/member"; //メンバーの型
import { fetchSettings } from "@/api/settings"; //設定ページの API（新しく作るときに、メンバーを取るのに使う）
import PageLayout from "@/components/layout/PageLayout"; //画面の枠
import AssignmentRuleEditor from "@/components/settings/template/AssignmentRuleEditor"; //担当順序の設定
import ManuscriptEditor from "@/components/settings/template/ManuscriptEditor"; //原稿の設定
import LoadStatus from "@/components/status/LoadStatus"; //読み込み中・読み込み失敗の表示
import styles from "./HostTemplateEdit.module.css";

// 新しく作るときの URL の ID
const NEW_ID = "new";

// 新しく作るときの、空のテンプレ（順番で回すときは、ホームのメンバー全員を並べておく）
const emptyTemplate = (members: Member[]): HostTemplate => ({
	id: NEW_ID,
	title: "",
	isBuiltIn: false,
	rule: {
		mode: "weekday",
		weekdays: [[], [], [], [], [], [], []],
		rotation: members.map((m) => m.memberId),
	},
	sections: [],
	shareManuscript: false,
});

const HostTemplateEdit = () => {
	// URL（/tabs/settings/host-template/prayer など）から、どのテンプレかを読み取る
	const { templateId = "" } = useParams();
	const isNew = templateId === NEW_ID; // 新しく作るとき
	// 保存されているテンプレ（変えたかどうかを比べるのに使う）
	const [saved, setSaved] = useState<HostTemplate | null>(null);
	// 画面で編集している中身
	const [draft, setDraft] = useState<HostTemplate | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [canEdit, setCanEdit] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const [presentToast] = useIonToast();
	const router = useIonRouter();

	// テンプレを取ってくる
	const load = useCallback(async () => {
		setError(null);
		try {
			if (isNew) {
				// 新しく作るとき：空のテンプレから始める（担当順序は曜日で、まだ誰もいない）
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
			const result = await fetchHostTemplate(templateId);
			setSaved(result.template);
			setDraft(result.template);
			setMembers(result.members);
			setCanEdit(result.canEdit);
		} catch (e) {
			setError(
				e instanceof Error ? e.message : "テンプレの読み込みに失敗しました",
			);
		}
	}, [templateId, isNew]);

	useEffect(() => {
		load();
	}, [load]);

	const isChanged = JSON.stringify(saved) !== JSON.stringify(draft);
	const titleOk =
		draft !== null && (draft.isBuiltIn || draft.title.trim() !== "");

	// 「確定する」を押したとき：保存して、設定ページに戻る
	const handleSave = async () => {
		if (!draft) return;
		setIsSaving(true);
		try {
			const changes = {
				title: draft.title,
				rule: draft.rule,
				sections: draft.sections,
				shareManuscript: draft.shareManuscript,
			};
			const updated = isNew
				? await createHostTemplate(changes)
				: await saveHostTemplate(draft.id, changes);
			setSaved(updated);
			setDraft(updated);
			presentToast({
				message: isNew
					? `「${updated.title}」を作りました。今日の司会から始められます`
					: `${updated.title}テンプレを保存しました`,
				duration: 2000,
				color: "success",
			});
			router.goBack();
		} catch (e) {
			presentToast({
				message:
					e instanceof Error ? e.message : "テンプレの保存に失敗しました",
				duration: 2500,
				color: "danger",
			});
		} finally {
			setIsSaving(false);
		}
	};

	const locked = !canEdit;

	return (
		<PageLayout
			title={
				isNew
					? "司会テンプレを作る"
					: saved
						? `${saved.title}テンプレ`
						: "テンプレ"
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
						<p className={styles.notice}>※テンプレは代表者だけが変更できます</p>
					)}

					{/* 自分で作ったテンプレだけ、名前を変えられる */}
					{!draft.isBuiltIn && (
						<section className={styles.section}>
							<h2 className={styles.heading}>テンプレの名前</h2>
							<div className={styles.inputBox}>
								<IonInput
									aria-label="テンプレの名前"
									value={draft.title}
									placeholder="例：朝の集い"
									maxlength={MAX_TEMPLATE_TITLE_LENGTH}
									disabled={locked}
									onIonInput={(event) =>
										setDraft({ ...draft, title: event.detail.value ?? "" })
									}
								/>
							</div>
						</section>
					)}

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
						<div className={styles.headingRow}>
							<h2 className={styles.heading}>
								{draft.title || "テンプレ"}原稿
							</h2>
							<IonToggle
								className={styles.shareToggle}
								checked={draft.shareManuscript}
								disabled={locked}
								onIonChange={(event) =>
									setDraft({ ...draft, shareManuscript: event.detail.checked })
								}
							>
								原稿の共有
							</IonToggle>
						</div>
						<p className={styles.shareNote}>
							※ON にすると、{draft.title || "会"}
							の最中に通信を申し込んだメンバーにも、原稿を見せられるようになります
						</p>
						<ManuscriptEditor
							sections={draft.sections}
							disabled={locked}
							onChange={(sections) => setDraft({ ...draft, sections })}
						/>
					</section>
				</>
			)}
		</PageLayout>
	);
};

export default HostTemplateEdit;
