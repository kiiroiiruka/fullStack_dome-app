//司会テンプレの編集ページ（設定ページの「訓読会テンプレ」「祈祷会テンプレ」などの編集ボタンを押すと開く）
// 上に「担当順序」（誰がいつ司会をするか）、下に「原稿」（会の進め方の項目）を並べる
// 自分で作ったテンプレだけ、名前も変えられる（訓読会・祈祷会は名前を変えられない）
// 変えた内容は、下の「確定する」を押すまで保存しない
// URL が /tabs/settings/host-template/new のときは、新しいテンプレを作る（名前も自分で付ける）
import { IonInput } from "@ionic/react";
import { useParams } from "react-router-dom";
import { emptyRule } from "@/api/assignment"; //新しく作るときの担当順序
import {
	createHostTemplate,
	fetchHostTemplate,
	type HostTemplate,
	type HostTemplateChanges,
	MAX_TEMPLATE_TITLE_LENGTH,
	saveHostTemplate,
} from "@/api/hostTemplate"; //司会テンプレの API
import InputBox from "@/components/form/InputBox"; //入力欄の枠
import AssignmentRuleEditor from "@/components/settings/template/AssignmentRuleEditor"; //担当順序の設定
import ManuscriptEditor from "@/components/settings/template/ManuscriptEditor"; //原稿の設定
import TemplateEditPage from "@/components/settings/template/TemplateEditPage"; //テンプレの編集ページの枠
import TemplateSection from "@/components/settings/template/TemplateSection"; //見出し付きのまとまり
import { NEW_TEMPLATE_ID, useTemplateEditor } from "@/hooks/useTemplateEditor"; //テンプレの編集の仕組み

// 保存するときに送るもの（ID と、最初からあるテンプレかどうかは送らない）
const toChanges = ({
	title,
	rule,
	sections,
	shareManuscript,
}: HostTemplate): HostTemplateChanges => ({
	title,
	rule,
	sections,
	shareManuscript,
});

const HostTemplateEdit = () => {
	// URL（/tabs/settings/host-template/prayer など）から、どのテンプレかを読み取る
	const { templateId = "" } = useParams();
	const editor = useTemplateEditor<HostTemplate>({
		templateId,
		fetchTemplate: fetchHostTemplate,
		// 新しく作るときは、空のテンプレから始める（順番で回すときは、ホームのメンバー全員を並べておく）
		emptyTemplate: (members) => ({
			id: NEW_TEMPLATE_ID,
			title: "",
			isBuiltIn: false,
			rule: emptyRule(members.map((m) => m.memberId)),
			sections: [],
			shareManuscript: false,
		}),
		create: (draft) => createHostTemplate(toChanges(draft)),
		update: (draft) => saveHostTemplate(draft.id, toChanges(draft)),
		savedMessage: (template, isNew) =>
			isNew
				? `「${template.title}」を作りました。今日の司会から始められます`
				: `${template.title}テンプレを保存しました`,
		loadError: "テンプレの読み込みに失敗しました",
		saveError: "テンプレの保存に失敗しました",
	});
	const { draft, saved, locked } = editor;

	return (
		<TemplateEditPage
			editor={editor}
			title={
				editor.isNew
					? "司会テンプレを作る"
					: saved
						? `${saved.title}テンプレ`
						: "テンプレ"
			}
			lockedNotice="※テンプレは代表者だけが変更できます"
			canSave={draft !== null && (draft.isBuiltIn || draft.title.trim() !== "")}
		>
			{(draft, change) => (
				<>
					{/* 自分で作ったテンプレだけ、名前を変えられる */}
					{!draft.isBuiltIn && (
						<TemplateSection title="テンプレの名前">
							<InputBox>
								<IonInput
									aria-label="テンプレの名前"
									value={draft.title}
									placeholder="例：朝の集い"
									maxlength={MAX_TEMPLATE_TITLE_LENGTH}
									disabled={locked}
									onIonInput={(event) =>
										change({ title: event.detail.value ?? "" })
									}
								/>
							</InputBox>
						</TemplateSection>
					)}

					<TemplateSection title="担当順序">
						<AssignmentRuleEditor
							rule={draft.rule}
							members={editor.members}
							disabled={locked}
							onChange={(rule) => change({ rule })}
						/>
					</TemplateSection>

					<TemplateSection
						title={`${draft.title || "テンプレ"}原稿`}
						toggle={{
							label: "原稿の共有",
							showLabel: true,
							checked: draft.shareManuscript,
							disabled: locked,
							onChange: (shareManuscript) => change({ shareManuscript }),
						}}
						note={`※ON にすると、${draft.title || "会"}の最中に通信を申し込んだメンバーにも、原稿を見せられるようになります`}
					>
						<ManuscriptEditor
							sections={draft.sections}
							disabled={locked}
							onChange={(sections) => change({ sections })}
						/>
					</TemplateSection>
				</>
			)}
		</TemplateEditPage>
	);
};

export default HostTemplateEdit;
