//今日のみんなの予定の、1人分のカード（押すとその人の画面を開く）
// 時間の帯は、今の時刻を真ん中にして、前後2時間（4時間分）だけ表示する
import { IonCard } from "@ionic/react";
import type { MemberSchedule } from "@/api/schedule"; //1人分の予定の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import DinnerBadge from "@/components/schedule/common/DinnerBadge"; //夕飯の有り／無し
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import TimeBar from "@/components/schedule/common/TimeBar"; //時間の帯
import styles from "./MemberScheduleCard.module.css";

const DAY_MINUTES = 24 * 60;

const HALF_WINDOW = 2 * 60; // 今の時刻から前後に何分ぶん表示するか（2時間）

// 今の時刻を真ん中にして、前後2時間を表示する
// 0時・24時をまたぐときは、はみ出さないようにずらす（そのときだけ、今の点は真ん中からずれる）
const windowAround = (now: number) => {
	const from = Math.min(
		Math.max(now - HALF_WINDOW, 0),
		DAY_MINUTES - HALF_WINDOW * 2,
	);
	return { from, to: from + HALF_WINDOW * 2 };
};

//型
type Props = {
	member: MemberSchedule; // 1人分の今日の予定
	now: number; // 今の時刻（0時からの分）
};

//関数
const MemberScheduleCard = ({ member, now }: Props) => {
	const { from, to } = windowAround(now);

	return (
		// 「新着」の印はカードの外にはみ出して表示したいので、カード（中身がはみ出すと切れる）の外に置く
		<div className={newBadgeStyles.wrapper}>
			<IonCard
				button
				routerLink={`/tabs/schedule/member/${member.memberId}`}
				className={styles.card}
			>
				{/* 新着の赤い線は、IonCard そのものに付けると中の背景に隠れるので、中身の箱に付ける */}
				<div
					className={`${styles.inner} ${member.isNew ? newBadgeStyles.newCard : ""}`}
				>
					<MemberAvatar name={member.name} iconUrl={member.iconUrl} />
					<div className={styles.body}>
						<div
							className={`${styles.top} ${member.isNew ? styles.withNew : ""}`}
						>
							<span className={styles.name}>{member.name}</span>
							{member.isEdited && (
								<span className={styles.edited}>※一部編集</span>
							)}
							<span className={styles.spacer} />
							<DinnerBadge hasDinner={member.hasDinner} />
						</div>
						<TimeBar
							events={member.events}
							from={from}
							to={to}
							tickStep={60}
							now={now}
						/>
					</div>
				</div>
			</IonCard>
			{/* 今日の予定が新しく登録されたときの印 */}
			{member.isNew && <NewBadge />}
		</div>
	);
};

export default MemberScheduleCard;
