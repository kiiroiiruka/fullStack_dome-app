//足りないもの1件分のカード（書いた人・何が足りないか・ボタン）
// ボタンは、担当がいなければ「担当する」、自分が担当なら「担当しない」、
// ほかの人が担当なら押せない「担当する」。担当がいれば、カードの下に「〇〇から 一言」を出す（一言は担当するときに書く）
// 「担当中のタスク」では、ボタンを「補充した」にする（task）
// ボタンは押しやすいよう、カードの右側に大きめの正方形で出す。「新着」の印は、その右上の角に少し重ねて出す
import { IonIcon } from "@ionic/react";
import {
	checkmarkCircle,
	closeCircle,
	handRight,
	returnDownForward,
} from "ionicons/icons";
import type { StockItem } from "@/api/stock"; //足りないもの1件分の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import SquareButton from "@/components/button/SquareButton"; //大きめの正方形のボタン
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import styles from "./StockCard.module.css";

//型
type Props = {
	item: StockItem; // 足りないもの1件分
	isBusy: boolean; // 通信中（ボタンを押せないようにする）
	task?: boolean; // 「担当中のタスク」に出すか（ボタンを「補充した」にし、返答は出さない）
	onTake: (item: StockItem) => void; // 「担当する」を押したとき
	onRelease: (item: StockItem) => void; // 「担当しない」を押したとき
	onComplete: (item: StockItem) => void; // 「補充した」を押したとき
};

//関数
const StockCard = ({
	item,
	isBusy,
	task = false,
	onTake,
	onRelease,
	onComplete,
}: Props) => {
	const { reporter, assignee } = item;

	// 右のボタン
	const button = task ? (
		<SquareButton
			icon={checkmarkCircle}
			label="補充した"
			disabled={isBusy}
			onClick={() => onComplete(item)}
		/>
	) : item.isMine ? (
		<SquareButton
			icon={closeCircle}
			label="担当しない"
			color="danger"
			disabled={isBusy}
			onClick={() => onRelease(item)}
		/>
	) : (
		// ほかの人が担当しているときは、押せない（薄く見える）
		<SquareButton
			icon={handRight}
			label="担当する"
			disabled={isBusy || assignee !== null}
			onClick={() => onTake(item)}
		/>
	);

	return (
		<div className={styles.item}>
			<div className={newBadgeStyles.wrapper}>
				<div
					className={`${styles.card} ${item.isNew && !task ? newBadgeStyles.newCard : ""}`}
				>
					<MemberAvatar
						name={reporter.name}
						iconUrl={reporter.iconUrl}
						gender={reporter.gender}
						size="small"
					/>
					<div className={styles.body}>
						<span className={styles.by}>by {reporter.name}</span>
						<p className={styles.message}>{item.message}</p>
					</div>
					{button}
				</div>
				{item.isNew && !task && <NewBadge />}
			</div>

			{/* 担当している人の返答（右に寄せて、矢印で返答だとわかるようにする）
			    上の段にアイコンと「by 名前」、下の段にメッセージの2段にする */}
			{assignee && !task && (
				<div className={styles.reply}>
					<IonIcon
						icon={returnDownForward}
						className={styles.arrow}
						aria-hidden="true"
					/>
					<span className={styles.replyLabel}>返答</span>
					<div className={styles.replyCard}>
						<div className={styles.replyFrom}>
							<MemberAvatar
								name={assignee.name}
								iconUrl={assignee.iconUrl}
								gender={assignee.gender}
								size="xsmall"
							/>
							<span className={styles.replyBy}>by {assignee.name}</span>
						</div>
						<p className={styles.replyMessage}>{item.assigneeMessage}</p>
					</div>
				</div>
			)}
		</div>
	);
};

export default StockCard;
