//今日のその他の担当カード（米茶ポレなど。設定ページの担当テンプレで「共有の有無」が ON のもの）
// 担当かどうかに関係なく、全員に同じ表示を出す（作業内容を見る・完了）
// 担当者が何人もいるときは、名前を1人ずつ改行して出す。誰もいなければ「未定」
import { documentText } from "ionicons/icons";
import type { ExtraDuty } from "@/api/duty"; //その他の担当の型
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/common/card/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/common/card/Assignee"; //担当者の表示
import cardStyles from "@/components/duty/common/card/DutyCard.module.css"; //担当カードで共通のレイアウト
import StatusLine from "@/components/duty/common/card/StatusLine"; //作業の状況の表示
import CompleteButton from "@/components/duty/extra/CompleteButton"; //「完了」ボタンと確認シート

//型
type Props = {
	duty: ExtraDuty; // 今日のその他の担当
	onComplete: (nextMemberId?: string) => Promise<boolean>; // 完了にする（「順番」のときは次の担当の人も渡す。成功したら true）
	onUndo: () => Promise<boolean>; // 完了を取り消す（成功したら true）
};

//関数
const ExtraDutyCard = ({ duty, onComplete, onUndo }: Props) => {
	const isDone = duty.status === "done";

	return (
		<SectionCard title={`今日の${duty.title}`}>
			<div className={cardStyles.row}>
				<Assignee
					name={
						duty.assigneeNames.length > 0 ? duty.assigneeNames.join("\n") : null
					}
					iconSrc={duty.assigneeIconUrl ?? undefined}
					gender={duty.assigneeGender}
				/>
				<div className={cardStyles.actions}>
					<ActionBox direction="column">
						{/* 完了したら、いちばん上に「作業完了」を出す */}
						{isDone && <StatusLine done parts={["作業完了"]} />}
						<ActionButton
							kind="view"
							icon={documentText}
							parts={["作業内容を", "見る"]}
							routerLink={`/tabs/duty/work/${encodeURIComponent(duty.id)}`}
						/>
						{/* 完了前は「完了」ボタン、完了後は「完了を取り消す」 */}
						<CompleteButton
							dutyName={duty.title}
							status={duty.status}
							assigneeName={duty.assigneeNames[0] ?? null}
							rotation={duty.rotation}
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

export default ExtraDutyCard;
