//今日の食当カード
import { IonButton, IonIcon } from "@ionic/react";
import {
	calendar,
	checkmarkCircle,
	handRight,
	hourglass,
	megaphone,
	restaurant,
	swapHorizontal,
} from "ionicons/icons";
import type { MealStatus } from "@/api/duty"; //料理状況の種類
import ActionButton from "@/components/button/ActionButton"; //役割ごとに色とアイコンが決まるボタン
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/Assignee"; //担当者の表示
import Phrases from "@/components/text/Phrases"; //かたまりごとに改行する文字
import styles from "./DutyCard.module.css";

// 担当ではない人に見せる、食事の状況（アイコンと文字）
const mealStateView: Record<MealStatus, { icon: string; parts: string[] }> = {
	notStarted: { icon: hourglass, parts: ["食事はまだ", "未完成"] },
	done: { icon: checkmarkCircle, parts: ["食事完成"] },
};

//型
type Props = {
	assigneeName: string; // 今日の食当の担当者
	status: MealStatus; // 料理状況
	isMine: boolean; // 自分が今日の食当の担当かどうか
	isUpdating: boolean; // 料理状況を更新している途中かどうか（二重に押せないようにする）
	onReportDone: () => void; // 料理完成を報告する（未着手 → 完成）
};

//関数
const MealDutyCard = ({
	assigneeName,
	status,
	isMine,
	isUpdating,
	onReportDone,
}: Props) => {
	return (
		<SectionCard
			title="今日の食当"
			icon={restaurant}
			headerAction={
				<IonButton size="small">
					<IonIcon slot="start" icon={calendar} aria-hidden="true" />
					食当の日を設定する
				</IonButton>
			}
		>
			<div className={styles.row}>
				<Assignee name={assigneeName} />
				{/* アイコンの右側：自分が担当かどうかで中身を切り替える */}
				<div className={styles.actions}>
					{isMine ? (
						// 担当の人だけ：担当変更と、料理の進み具合を伝えるボタン
						<ActionBox direction="column">
							<ActionButton
								kind="request"
								icon={swapHorizontal}
								parts={["担当変更を", "求む"]}
							/>
							{/* 完成前は「料理完成を報告」、完成後は押せない「完成済み」を出す */}
							{status === "notStarted" && (
								<ActionButton
									kind="report"
									icon={megaphone}
									parts={["料理完成を", "報告"]}
									onClick={onReportDone}
									disabled={isUpdating}
								/>
							)}
							{status === "done" && (
								<ActionButton
									kind="view"
									icon={checkmarkCircle}
									parts={["完成済み"]}
									disabled
								/>
							)}
						</ActionBox>
					) : (
						// 担当ではない人だけ：代わりにやるボタンと、その下に食事の状況
						// 完成したら、代わりにやる必要はないのでボタンを押せなくする
						<ActionBox direction="column">
							<ActionButton
								kind="volunteer"
								icon={handRight}
								parts={["代わりに", "食当をやる"]}
								disabled={status === "done"}
							/>
							<p
								className={`${styles.mealState} ${status === "done" ? styles.mealDone : styles.mealNotDone}`}
							>
								<IonIcon icon={mealStateView[status].icon} aria-hidden="true" />
								<Phrases parts={mealStateView[status].parts} />
							</p>
						</ActionBox>
					)}
				</div>
			</div>
		</SectionCard>
	);
};

export default MealDutyCard;
