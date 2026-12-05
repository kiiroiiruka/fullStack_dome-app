//「担当変更を求む」ボタンと確認シート（今は食当で使っている。ほかの担当でも使い回せる）
// 募集中は「代わりの人を募集中です」と「やっぱり自分でやる」ボタンに変わる
import { IonButton } from "@ionic/react";
import { arrowUndo, swapHorizontal } from "ionicons/icons";
import { useState } from "react";
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import Confirmed from "@/components/button/Confirmed"; //処理中は押せなくなる確定ボタン
import WantedNotice from "@/components/duty/common/card/WantedNotice"; //「代わりの人を募集中」の表示
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字

//型
type Props = {
	dutyName: string; // 担当の名前（例：食当）。シートの文に使う
	isRequested: boolean; // もう担当変更を求めている（代わりの人を募集中）かどうか
	onRequest: () => Promise<boolean>; // 担当変更を求める（成功したら true）
	onCancel: () => Promise<boolean>; // 担当変更の依頼を取り消して、自分でやる（成功したら true）
};

//関数
const ChangeRequestButton = ({
	dutyName,
	isRequested,
	onRequest,
	onCancel,
}: Props) => {
	// 開いているシート（募集を始めるシート・やめるシート・なし）
	const [openSheet, setOpenSheet] = useState<"request" | "cancel" | null>(null);

	// シートで確定したとき：成功したらシートを閉じる（失敗したら開いたまま）
	const handleRequest = async () => {
		if (await onRequest()) setOpenSheet(null);
	};
	const handleCancel = async () => {
		if (await onCancel()) setOpenSheet(null);
	};

	return (
		<>
			{isRequested ? (
				// 募集中：募集していることを伝えて、やっぱり自分でやるボタンを出す
				<>
					<WantedNotice />
					<ActionButton
						kind="view"
						icon={arrowUndo}
						parts={["やっぱり", "自分でやる"]}
						onClick={() => setOpenSheet("cancel")}
					/>
				</>
			) : (
				<ActionButton
					kind="request"
					icon={swapHorizontal}
					parts={["担当変更を", "求む"]}
					onClick={() => setOpenSheet("request")}
				/>
			)}

			{/* 「担当変更を求む」を押したときの確認シート */}
			<BottomSheet
				isOpen={openSheet === "request"}
				onClose={() => setOpenSheet(null)}
				title="担当変更を求む"
				icon={swapHorizontal}
				message={
					<Phrases
						parts={[
							`今日の${dutyName}を`,
							"代わりにやってくれる人を",
							"ホームのみんなから",
							"募集します。",
							"よろしいですか？",
						]}
					/>
				}
				notice={
					<Phrases
						parts={[
							"※ホームの全員に",
							"通知が届きます。",
							"誰かが引き受けるまでは、",
							"あなたが担当のままです",
						]}
					/>
				}
			>
				<Confirmed label="変更を求める" onConfirm={handleRequest} />
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setOpenSheet(null)}
				>
					やめる
				</IonButton>
			</BottomSheet>

			{/* 「やっぱり自分でやる」を押したときの確認シート */}
			<BottomSheet
				isOpen={openSheet === "cancel"}
				onClose={() => setOpenSheet(null)}
				title="やっぱり自分でやる"
				icon={arrowUndo}
				message={
					<Phrases
						parts={[
							"代わりの人の募集をやめて、",
							`今日の${dutyName}を`,
							"あなたがやります。",
							"よろしいですか？",
						]}
					/>
				}
				notice={
					<Phrases
						parts={["※募集をやめたことが、", "ホームの全員に", "通知されます"]}
					/>
				}
			>
				<Confirmed label="自分でやる" onConfirm={handleCancel} />
				{/* 「やめる」だと「募集をやめる」と紛らわしいので「戻る」にする */}
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setOpenSheet(null)}
				>
					戻る
				</IonButton>
			</BottomSheet>
		</>
	);
};

export default ChangeRequestButton;
