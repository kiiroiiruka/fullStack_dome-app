//担当テンプレの編集ページ（設定ページの「その他の担当」の編集ボタン・「その他の担当を作る」を押すと開く）
// 名前・担当順序（誰がいつ担当か）・作業内容（司会の原稿と同じ項目の並び）・担当ページに出すか（共有の有無）を決める
// 変えた内容は、下の「確定する」を押すまで保存しない
// URL が /tabs/settings/duty-template/new のときは、新しい担当テンプレを作る
import { IonInput } from "@ionic/react";
import { useParams } from "react-router-dom";
import { emptyRule } from "@/api/assignment"; //新しく作るときの担当順序
import {
	createDutyTemplate,
	type DutyTemplate,
	type DutyTemplateChanges,
	fetchDutyTemplate,
	MAX_DUTY_TITLE_LENGTH,
	saveDutyTemplate,
} from "@/api/dutyTemplate"; //担当テンプレの API
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import AssignmentRuleEditor from "@/components/settings/template/AssignmentRuleEditor"; //担当順序の設定
import ManuscriptEditor from "@/components/settings/template/ManuscriptEditor"; //項目の並びの設定（司会の原稿と同じ部品）
import type { SectionLabels } from "@/components/settings/template/SectionEditSheet"; //項目を編集するシートの言葉
import TemplateEditPage from "@/components/settings/template/TemplateEditPage"; //テンプレの編集ページの枠
import TemplateSection from "@/components/settings/template/TemplateSection"; //見出し付きのまとまり
import { NEW_TEMPLATE_ID, useTemplateEditor } from "@/hooks/useTemplateEditor"; //テンプレの編集の仕組み

// 作業内容の項目を編集するシートの言葉（司会の原稿の「司会が読む文」の代わり）
const WORK_LABELS: SectionLabels = {
	titlePlaceholder: "例：お米を研ぐ",
	body: "説明",
	bodyPlaceholder: "例：お米を3合はかって、水が透明になるまで研ぎます。",
};

// 保存するときに送るもの（ID は送らない）
const toChanges = ({ id: _, ...changes }: DutyTemplate): DutyTemplateChanges =>
	changes;

const DutyTemplateEdit = () => {
	// URL（/tabs/settings/duty-template/tea など）から、どの担当テンプレかを読み取る
	const { templateId = "" } = useParams();
	const editor = useTemplateEditor<DutyTemplate>({
		templateId,
		fetchTemplate: fetchDutyTemplate,
		// 新しく作るときは、空の担当テンプレから始める（担当ページには出す）
		emptyTemplate: (members) => ({
			id: NEW_TEMPLATE_ID,
			title: "",
			rule: emptyRule(members.map((m) => m.memberId)),
			sections: [],
			shared: true,
		}),
		create: (draft) => createDutyTemplate(toChanges(draft)),
		update: (draft) => saveDutyTemplate(draft.id, toChanges(draft)),
		savedMessage: (template, isNew) =>
			isNew
				? `「${template.title}」を作りました${template.shared ? "。担当ページに出ます" : ""}`
				: `${template.title}担当を保存しました`,
		loadError: "担当テンプレの読み込みに失敗しました",
		saveError: "担当テンプレの保存に失敗しました",
	});
	const { draft, saved, locked } = editor;

	return (
		<TemplateEditPage
			editor={editor}
			title={
				editor.isNew
					? "その他の担当を作る"
					: saved
						? `${saved.title}担当`
						: "担当"
			}
			lockedNotice="※担当テンプレは代表者だけが変更できます"
			canSave={draft !== null && draft.title.trim() !== ""}
		>
			{(draft, change) => (
				<>
					<TemplateSection title="担当の名前">
						<InputBox>
							<IonInput
								aria-label="担当の名前"
								value={draft.title}
								placeholder="例：お風呂掃除"
								maxlength={MAX_DUTY_TITLE_LENGTH}
								disabled={locked}
								onIonInput={(event) =>
									change({ title: event.detail.value ?? "" })
								}
							/>
						</InputBox>
					</TemplateSection>

					<TemplateSection
						title="担当ページに出す"
						toggle={{
							label: "担当ページに出す",
							checked: draft.shared,
							disabled: locked,
							onChange: (shared) => change({ shared }),
						}}
						note="※ON にすると、担当ページの食当・司会の下に、この担当のカード（担当者・作業内容を見る・完了）が出ます"
					/>

					<TemplateSection title="担当順序">
						<AssignmentRuleEditor
							rule={draft.rule}
							members={editor.members}
							disabled={locked}
							onChange={(rule) => change({ rule })}
						/>
					</TemplateSection>

					<TemplateSection
						title="作業内容"
						note="※カードの「作業内容を見る」を押すと、ここの項目が「次へ」で1つずつ出ます（司会の原稿と同じ）"
					>
						<ManuscriptEditor
							sections={draft.sections}
							labels={WORK_LABELS}
							disabled={locked}
							onChange={(sections) => change({ sections })}
						/>
					</TemplateSection>
				</>
			)}
		</TemplateEditPage>
	);
};

export default DutyTemplateEdit;
