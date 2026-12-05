//消す・抜けるなど、取り消せない操作の前に「本当にいいか」を聞く、下から出るシート
// 赤い文字のボタン（buttonText）を押したときだけ action を呼ぶ。「やめる」なら何もしない
//
// 使い方：const confirm = useConfirmSheet();
//         confirm("「黙祷」を削除しますか？", "削除する", () => 消す());
import { useIonActionSheet } from "@ionic/react";
import { useCallback } from "react";

export const useConfirmSheet = () => {
	const [presentActionSheet] = useIonActionSheet();

	return useCallback(
		(header: string, buttonText: string, action: () => void) =>
			presentActionSheet({
				header,
				buttons: [
					{ text: buttonText, role: "destructive", handler: action },
					{ text: "やめる", role: "cancel" },
				],
			}),
		[presentActionSheet],
	);
};
