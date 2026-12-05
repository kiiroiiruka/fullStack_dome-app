//「代わりにやる」ボタンと、押したときの確認シート（今は食当で使っている。ほかの担当でも使い回せる）
// 担当が未定のとき（assigneeName が null）は、「代わりに」ではなく「〇〇をやる」の文にする
import { IonButton } from "@ionic/react";
import { handRight } from "ionicons/icons";
import { useState } from "react";
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import Confirmed from "@/components/button/Confirmed"; //処理中は押せなくなる確定ボタン
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字

//型
type Props = {
	dutyName: string; // 担当の名前（例：食当）。シートの文に使う
	assigneeName: string | null; // 今の担当者の名前（シートの文に使う。null：未定）
	parts: string[]; // ボタンの文字。改行してもいい位置で区切る（例：["代わりに", "食当をやる"]）
	disabled?: boolean; // true なら押せない（料理が完成したあとなど）
	onTakeOver: () => Promise<boolean>; // 代わりに引き受ける（成功したら true）
};

//関数
const TakeOverButton = ({
	dutyName,
	assigneeName,
	parts,
	disabled,
	onTakeOver,
}: Props) => {
	// 確認シートを出しているかどうか
	const [isSheetOpen, setIsSheetOpen] = useState(false);

	// シートの「引き受ける」を押したとき：成功したらシートを閉じる（失敗したら開いたまま）
	const handleConfirm = async () => {
		if (await onTakeOver()) setIsSheetOpen(false);
	};

	return (
		<>
			<ActionButton
				kind="volunteer"
				icon={handRight}
				parts={parts}
				onClick={() => setIsSheetOpen(true)}
				disabled={disabled}
			/>

			{/* 「代わりにやる」を押したときの確認シート */}
			<BottomSheet
				isOpen={isSheetOpen}
				onClose={() => setIsSheetOpen(false)}
				title={
					assigneeName === null
						? `${dutyName}をやる`
						: `代わりに${dutyName}をやる`
				}
				icon={handRight}
				message={
					<Phrases
						parts={
							assigneeName === null
								? [
										`今日の${dutyName}を、`,
										"あなたが",
										"担当します。",
										"よろしいですか？",
									]
								: [
										`今日の${dutyName}の担当が、`,
										`${assigneeName}から`,
										"あなたに",
										"変わります。",
										"よろしいですか？",
									]
						}
					/>
				}
				notice={
					<Phrases
						parts={[
							"※担当が",
							"変わったことは、",
							"ホームの全員に",
							"報告されます",
						]}
					/>
				}
			>
				<Confirmed label="引き受ける" onConfirm={handleConfirm} />
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setIsSheetOpen(false)}
				>
					やめる
				</IonButton>
			</BottomSheet>
		</>
	);
};

export default TakeOverButton;
