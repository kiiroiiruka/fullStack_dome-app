//見出しが開いているかどうかを、その端末に覚えておく（スケホの「今日のみんなの予定」「今日のみんなの予定変更連絡」で使う）
//
// 閉じたら次に開いたときも閉じたまま、開いたら開いたまま。初めて使うときは開いた状態にする
// 画面の見え方の好みなので、バックエンドではなく、その端末のブラウザ（ローカルストレージ）に覚える
//
// 使い方：const [isOpen, setIsOpen] = useStoredOpen("schedule-members");
//        <FoldSection isOpen={isOpen} onOpenChange={setIsOpen} …>
import { useCallback, useState } from "react";

const keyOf = (name: string) => `dormapp-open:${name}`;

export const useStoredOpen = (name: string, defaultOpen = true) => {
	const [isOpen, setIsOpenState] = useState(() => {
		const saved = localStorage.getItem(keyOf(name));
		return saved === null ? defaultOpen : saved === "true";
	});

	const setIsOpen = useCallback(
		(open: boolean) => {
			setIsOpenState(open);
			localStorage.setItem(keyOf(name), String(open));
		},
		[name],
	);

	return [isOpen, setIsOpen] as const;
};
