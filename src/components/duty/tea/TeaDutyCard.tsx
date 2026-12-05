//今日の米茶ポレカード
// 担当かどうかに関係なく、全員に同じ表示を出す（作業内容を見る・完了）
import { documentText } from "ionicons/icons";
import type { TeaStatus } from "@/api/duty"; //米茶ポレの作業状況の種類
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/common/card/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/common/card/Assignee"; //担当者の表示
import cardStyles from "@/components/duty/common/card/DutyCard.module.css"; //3つのカードで共通のレイアウト
import StatusLine from "@/components/duty/common/card/StatusLine"; //作業の状況の表示
import TeaCompleteButton from "@/components/duty/tea/TeaCompleteButton"; //「完了」ボタンと確認シート

//型
type Props = {
	assigneeName: string | null; // 今日の米茶ポレの担当者（null：未定）
	status: TeaStatus; // 作業状況
	onComplete: () => Promise<boolean>; // 完了にする（成功したら true）
	onUndo: () => Promise<boolean>; // 完了を取り消す（成功したら true）
};

//関数
const TeaDutyCard = ({ assigneeName, status, onComplete, onUndo }: Props) => {
	const isDone = status === "done";

	return (
		<SectionCard title="今日の米茶ポレ">
			<div className={cardStyles.row}>
				<Assignee name={assigneeName} />
				<div className={cardStyles.actions}>
					<ActionBox direction="column">
						{/* 完了したら、いちばん上に「作業完了」を出す */}
						{isDone && <StatusLine done parts={["作業完了"]} />}
						<ActionButton
							kind="view"
							icon={documentText}
							parts={["作業内容を", "見る"]}
							routerLink="/tabs/duty/tea-work"
						/>
						{/* 完了前は「完了」ボタン、完了後は「完了を取り消す」 */}
						<TeaCompleteButton
							status={status}
							onComplete={onComplete}
							onUndo={onUndo}
						/>
						{!isDone && (
							<StatusLine done={false} parts={["作業はまだ", "未完了"]} />
						)}
					</ActionBox>
				</div>
			</div>
		</SectionCard>
	);
};

export default TeaDutyCard;
