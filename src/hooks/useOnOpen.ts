//シートなどが開いた瞬間に1回だけ、中身を入れ直す仕組み
//
// 描くたびに入れ直すと入力できなくなるので、「閉じている → 開いている」に変わったときだけ呼ぶ。
// useEffect ではなく描く途中で呼ぶので、古い中身が一瞬見えることがない（React のおすすめのやり方）。
//
// 使い方：useOnOpen(isOpen, () => setTitle(section?.title ?? ""));
import { useState } from "react";

export const useOnOpen = (isOpen: boolean, onOpen: () => void) => {
	const [wasOpen, setWasOpen] = useState(isOpen);
	if (isOpen !== wasOpen) {
		setWasOpen(isOpen);
		if (isOpen) onOpen();
	}
};
