//その他の担当（米茶ポレなど）の「完了」ボタンと確認シート、完了後の「完了を取り消す」（担当かどうかに関係なく、全員が使える）
// 担当順序が「順番」のときは、確認シートの代わりに、次の担当をどうするかを選ぶシートを出す（決めると完了になる）
import { IonButton } from "@ionic/react";
import { checkmarkDone } from "ionicons/icons";
import { useState } from "react";
import type { ExtraDutyStatus } from "@/api/duty"; //作業状況の種類
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import Confirmed from "@/components/button/Confirmed"; //処理中は押せなくなる確定ボタン
import UndoLink from "@/components/duty/common/card/UndoLink"; //取り消し用の小さい文字のボタン
import HandOverSheet from "@/components/duty/common/handOver/HandOverSheet"; //次の担当を選ぶシート
import BottomSheet from "@/components/modal/BottomSheet"; //下から出てくるシート
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字

//型
type Props = {
	dutyName: string; // 担当の名前（例：米茶ポレ。シートの文に使う）
	status: ExtraDutyStatus; // 作業状況
	assigneeName: string | null; // 今の担当の人（「順番」のときに、次の人を決めるのに使う）
	rotation: string[] | null; // 担当順序が「順番」のときの並び（「曜日」「カレンダー」のときは null）
	onComplete: (nextMemberId?: string) => Promise<boolean>; // 完了にする（「順番」のときは次の担当の人も渡す。成功したら true）
	onUndo: () => Promise<boolean>; // 完了を取り消して未完了に戻す（成功したら true）
};

//関数
const CompleteButton = ({
	dutyName,
	status,
	assigneeName,
	rotation,
	onComplete,
	onUndo,
}: Props) => {
	// 開いているシート（完了にするシート・取り消すシート・なし）
	const [openSheet, setOpenSheet] = useState<"complete" | "undo" | null>(null);

	// シートで確定したとき：成功したらシートを閉じる（失敗したら開いたまま）
	const handleComplete = async () => {
		if (await onComplete()) setOpenSheet(null);
	};
	// 「順番」のとき：次の担当の人を決めたら、完了にする
	const handleHandOver = async (memberId: string) => {
		const done = await onComplete(memberId);
		if (done) setOpenSheet(null);
		return done;
	};
	const handleUndo = async () => {
		if (await onUndo()) setOpenSheet(null);
	};

	return (
		<>
			{status === "notStarted" ? (
				<ActionButton
					kind="report"
					icon={checkmarkDone}
					parts={["完了"]}
					onClick={() => setOpenSheet("complete")}
				/>
			) : (
				<UndoLink label="完了を取り消す" onClick={() => setOpenSheet("undo")} />
			)}

			{/* 「順番」のときに「完了」を押したら出す、次の担当を選ぶシート */}
			{rotation && (
				<HandOverSheet
					isOpen={openSheet === "complete"}
					dutyName={dutyName}
					currentName={assigneeName}
					order={rotation}
					decideLabel="決定して完了にする"
					backLabel="やめる"
					onClose={() => setOpenSheet(null)}
					onDecide={handleHandOver}
				/>
			)}

			{/* 「完了」を押したときの確認シート（「曜日」「カレンダー」のとき） */}
			<BottomSheet
				isOpen={openSheet === "complete" && !rotation}
				onClose={() => setOpenSheet(null)}
				title={`${dutyName}を完了にする`}
				icon={checkmarkDone}
				message={
					<Phrases
						parts={[
							`今日の${dutyName}の`,
							"作業を",
							"完了にします。",
							"よろしいですか？",
						]}
					/>
				}
				notice={
					<Phrases
						parts={["※ホームの全員に", "完了したことが", "通知されます"]}
					/>
				}
			>
				<Confirmed label="完了にする" onConfirm={handleComplete} />
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setOpenSheet(null)}
				>
					やめる
				</IonButton>
			</BottomSheet>

			{/* 「完了を取り消す」を押したときの確認シート */}
			<BottomSheet
				isOpen={openSheet === "undo"}
				onClose={() => setOpenSheet(null)}
				title="完了を取り消す"
				icon={checkmarkDone}
				message={
					<Phrases
						parts={[
							"作業状況を",
							"「未完了」に",
							"戻します。",
							"よろしいですか？",
						]}
					/>
				}
				notice={
					<Phrases
						parts={["※ホームの全員に", "取り消したことが", "通知されます"]}
					/>
				}
			>
				<Confirmed label="取り消す" onConfirm={handleUndo} />
				<IonButton
					fill="outline"
					color="medium"
					onClick={() => setOpenSheet(null)}
				>
					やめる
				</IonButton>
			</BottomSheet>
		</>
	);
};

export default CompleteButton;
