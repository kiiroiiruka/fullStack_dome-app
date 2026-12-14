//今日の食当カード
// まだ誰も担当していない日は、担当者のところに「未定」、右側に「今日の食当は未定です」と「食当をやる」を出す
import { IonButton, IonIcon } from "@ionic/react";
import { calendar, people, restaurant } from "ionicons/icons";
import type { Gender } from "@/api/auth"; //性別
import type { MealStatus } from "@/api/duty"; //料理状況の種類
import SectionCard from "@/components/card/SectionCard"; //見出し付きのカード
import ActionBox from "@/components/duty/common/card/ActionBox"; //ボタンをまとめる黄色い枠
import Assignee from "@/components/duty/common/card/Assignee"; //担当者の表示
import ChangeRequestButton from "@/components/duty/common/card/ChangeRequestButton"; //「担当変更を求む」ボタンと確認シート
import cardStyles from "@/components/duty/common/card/DutyCard.module.css"; //3つのカードで共通のレイアウト
import StatusLine from "@/components/duty/common/card/StatusLine"; //作業の状況の表示
import TakeOverButton from "@/components/duty/common/card/TakeOverButton"; //「代わりにやる」ボタンと確認シート
import WantedNotice from "@/components/duty/common/card/WantedNotice"; //「代わりの人を募集中」の表示
import MealReportButton from "@/components/duty/meal/MealReportButton"; //「料理完成を報告」ボタンと報告シート
import styles from "./MealDutyCard.module.css";

//型
type Props = {
	assigneeName: string | null; // 今日の食当の担当者（null：未定）
	assigneeIconUrl: string | null; // 担当者のアイコン（なければ null。仮の人の絵を出す）
	assigneeGender: Gender | null; // 担当者の性別（アイコンの枠の色に使う）
	status: MealStatus; // 料理状況
	dishName: string | null; // 今日の料理名（完成を報告したときに入れたもの）
	dinnerCount: number; // 今日寮で夕飯を食べる人数
	isMine: boolean; // 自分が今日の食当の担当かどうか
	changeRequested: boolean; // 担当の人が担当変更を求めているかどうか
	onReportDone: (dishName: string | null) => Promise<boolean>; // 料理完成を報告する（成功したら true）
	onUndoDone: () => Promise<boolean>; // 報告を取り消して未完成に戻す（成功したら true）
	onTakeOver: () => Promise<boolean>; // 代わりに食当を引き受ける（成功したら true）
	onRequestChange: () => Promise<boolean>; // 担当変更を求める（成功したら true）
	onCancelChangeRequest: () => Promise<boolean>; // 担当変更の依頼を取り消す（成功したら true）
};

//関数
const MealDutyCard = ({
	assigneeName,
	assigneeIconUrl,
	assigneeGender,
	status,
	dishName,
	dinnerCount,
	isMine,
	changeRequested,
	onReportDone,
	onUndoDone,
	onTakeOver,
	onRequestChange,
	onCancelChangeRequest,
}: Props) => {
	// 食事の状況（未完成／食事完成）と、完成していれば料理名。担当の人にも担当ではない人にも出す
	const mealStateLines =
		status === "done" ? (
			<StatusLine
				done
				parts={["食事完成"]}
				detail={dishName ? ["今日の料理：", dishName] : undefined}
			/>
		) : (
			<StatusLine done={false} parts={["食事はまだ", "未完成"]} />
		);

	return (
		<SectionCard
			title="今日の食当"
			icon={restaurant}
			headerAction={
				// routerLink：押すとこの URL の画面へ移動する（Ionic の機能。戻るボタンで戻れる）
				<IonButton
					size="small"
					className={styles.settingButton}
					routerLink="/tabs/duty/meal-schedule"
				>
					<IonIcon slot="start" icon={calendar} aria-hidden="true" />
					食当担当日の設定
				</IonButton>
			}
		>
			{/* 今日夕飯を食べる人数（みんなのスケホの夕飯「有り」の数。食当が作る量を決めるのに使う） */}
			<p className={styles.dinner}>
				<IonIcon icon={people} aria-hidden="true" />
				今日夕飯を食べる人数
				<strong className={styles.dinnerCount}>{dinnerCount}人</strong>
			</p>
			<div className={cardStyles.row}>
				<Assignee
					name={assigneeName}
					iconSrc={assigneeIconUrl ?? undefined}
					gender={assigneeGender}
				/>
				{/* アイコンの右側：自分が担当かどうかで中身を切り替える */}
				<div className={cardStyles.actions}>
					{isMine ? (
						// 担当の人だけ
						// 完成前：担当変更と、料理完成を報告するボタン
						//   （代わりの人を募集中は、自分で料理しないので「料理完成を報告」は出さない。
						//     「代わりの人を募集中です」と「やっぱり自分でやる」だけになる）
						// 完成後：完成した料理名と「報告を取り消す」（担当変更はもういらないので出さない）
						<ActionBox direction="column">
							{status === "notStarted" ? (
								<ChangeRequestButton
									dutyName="食当"
									isRequested={changeRequested}
									onRequest={onRequestChange}
									onCancel={onCancelChangeRequest}
								/>
							) : (
								mealStateLines
							)}
							{!(status === "notStarted" && changeRequested) && (
								<MealReportButton
									status={status}
									onReport={onReportDone}
									onUndo={onUndoDone}
								/>
							)}
						</ActionBox>
					) : (
						// 担当ではない人だけ：代わりにやるボタンと、その下に食事の状況
						// 完成したら、代わりにやる必要はないのでボタンを押せなくする
						<ActionBox direction="column">
							{/* 未定のとき：「今日の食当は未定です」 */}
							{assigneeName === null && (
								<WantedNotice parts={["今日の食当は", "未定です"]} />
							)}
							{/* 担当の人が代わりの人を募集しているとき（完成前だけ） */}
							{changeRequested && status === "notStarted" && <WantedNotice />}
							<TakeOverButton
								dutyName="食当"
								assigneeName={assigneeName}
								parts={
									assigneeName === null
										? ["食当をやる"]
										: ["代わりに", "食当をやる"]
								}
								disabled={status === "done"}
								onTakeOver={onTakeOver}
							/>
							{mealStateLines}
						</ActionBox>
					)}
				</div>
			</div>
		</SectionCard>
	);
};

export default MealDutyCard;
