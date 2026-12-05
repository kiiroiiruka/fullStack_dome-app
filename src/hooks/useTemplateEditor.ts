//テンプレ（司会テンプレ・担当テンプレ）の編集ページで使い回す仕組み
//
// ・URL の ID が "new" なら新しく作る（空のテンプレから始める）。それ以外は保存されているテンプレを読み込む
// ・画面で編集している中身（draft）と、保存されている中身（saved）を分けて持ち、変えたかどうかを比べる
// ・save で保存して、成功したらメッセージを出して設定ページに戻る（失敗したらメッセージだけ出す）
//
// 使い方：const editor = useTemplateEditor({ templateId, fetchTemplate, emptyTemplate, ... });
import { useIonRouter, useIonToast } from "@ionic/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Member, toMember } from "@/api/member"; //メンバーの型
import { fetchSettings } from "@/api/settings"; //設定ページの API（新しく作るときに、メンバーを取るのに使う）

// 新しく作るときの URL の ID
export const NEW_TEMPLATE_ID = "new";

// テンプレ1つ分を読み込んだときの返事（担当にできるメンバーと、自分が変えられるか）
type Loaded<T> = { template: T; members: Member[]; canEdit: boolean };

type Options<T> = {
	templateId: string; // URL のテンプレの ID
	fetchTemplate: (id: string) => Promise<Loaded<T>>; // 保存されているテンプレを読み込む
	emptyTemplate: (members: Member[]) => T; // 新しく作るときの空のテンプレ
	create: (draft: T) => Promise<T>; // 新しく作る
	update: (draft: T) => Promise<T>; // 保存する
	savedMessage: (template: T, isNew: boolean) => string; // 保存できたときのメッセージ
	loadError: string; // 読み込みに失敗したときのメッセージ
	saveError: string; // 保存に失敗したときのメッセージ
};

export const useTemplateEditor = <T>(options: Options<T>) => {
	const { templateId } = options;
	const isNew = templateId === NEW_TEMPLATE_ID; // 新しく作るとき
	// 保存されているテンプレ（変えたかどうかを比べるのに使う。新しく作るときは null）
	const [saved, setSaved] = useState<T | null>(null);
	// 画面で編集している中身（null：まだ読み込み中）
	const [draft, setDraft] = useState<T | null>(null);
	const [members, setMembers] = useState<Member[]>([]); // 担当にできるメンバー
	const [canEdit, setCanEdit] = useState(false); // 自分が変えられるか（代表者だけ）
	const [error, setError] = useState<string | null>(null); // 読み込みに失敗したときのメッセージ
	const [isSaving, setIsSaving] = useState(false);
	const [presentToast] = useIonToast();
	const router = useIonRouter();
	// 渡される関数はページから毎回新しく渡るので、最新を覚えておく
	const optionsRef = useRef(options);
	optionsRef.current = options;

	// テンプレを取ってくる
	const load = useCallback(async () => {
		const { fetchTemplate, emptyTemplate, loadError } = optionsRef.current;
		setError(null);
		try {
			if (isNew) {
				// 新しく作るとき：ホームのメンバーを取って、空のテンプレから始める
				const settings = await fetchSettings();
				const memberList = settings.members.map(toMember);
				setSaved(null);
				setDraft(emptyTemplate(memberList));
				setMembers(memberList);
				setCanEdit(settings.canEditHome);
				return;
			}
			const result = await fetchTemplate(templateId);
			setSaved(result.template);
			setDraft(result.template);
			setMembers(result.members);
			setCanEdit(result.canEdit);
		} catch (e) {
			setError(e instanceof Error ? e.message : loadError);
		}
	}, [templateId, isNew]);

	useEffect(() => {
		load();
	}, [load]);

	// 「作成する」「確定する」を押したとき：保存して、設定ページに戻る
	const save = async () => {
		if (!draft) return;
		const { create, update, savedMessage, saveError } = optionsRef.current;
		setIsSaving(true);
		try {
			const updated = isNew ? await create(draft) : await update(draft);
			setSaved(updated);
			setDraft(updated);
			presentToast({
				message: savedMessage(updated, isNew),
				duration: 2000,
				color: "success",
			});
			router.goBack();
		} catch (e) {
			presentToast({
				message: e instanceof Error ? e.message : saveError,
				duration: 2500,
				color: "danger",
			});
		} finally {
			setIsSaving(false);
		}
	};

	return {
		isNew,
		saved,
		draft,
		setDraft,
		members,
		locked: !canEdit, // 変えられないとき（代表者ではない）
		error,
		load,
		isSaving,
		isChanged: JSON.stringify(saved) !== JSON.stringify(draft), // 保存されている中身から変えたか
		save,
	};
};

// useTemplateEditor が返すもの（TemplateEditPage に渡す）
export type TemplateEditor<T> = ReturnType<typeof useTemplateEditor<T>>;
