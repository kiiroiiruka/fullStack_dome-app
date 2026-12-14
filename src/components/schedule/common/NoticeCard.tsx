//追加の連絡1つ分のカード（連絡した人・時刻・内容と、その連絡への返答）
// まだ読んでいない連絡には、右上に「新着」の印を付ける
// 「反応する」ボタンは、押しやすいよう右側に大きめの正方形で出す。「新着」の印は、その右上の角に少し重ねて出す
// 反応は1つの連絡に1人1回。自分がもう反応した連絡では、同じ場所のボタンが「反応を消す」に変わる
// 自分の連絡には「反応する」の代わりに「削除する」を出す（onDelete を渡したとき）
import { IonIcon } from "@ionic/react";
import { closeCircle, happy, returnDownForward, trash } from "ionicons/icons";
import type { Notice, NoticeReply } from "@/api/schedule"; //連絡1つ分の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import SquareButton from "@/components/button/SquareButton"; //大きめの正方形のボタン
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import { formatMinutes, minutesOfDay } from "@/utils/time"; //時刻の計算
import styles from "./NoticeCard.module.css";

//型
type Props = {
	notice: Notice; // 連絡1つ分
	onReact?: (notice: Notice) => void; // 「反応する」を押したとき（省略するとボタンを出さない。自分の連絡にも出さない）
	onRemoveReact?: (notice: Notice, reply: NoticeReply) => void; // 「反応を消す」を押したとき（自分の反応を渡す）
	onDelete?: (notice: Notice) => void; // 自分の連絡の「削除する」を押したとき（省略するとボタンを出さない）
};

//関数
const NoticeCard = ({ notice, onReact, onRemoveReact, onDelete }: Props) => {
	// 自分がこの連絡にした反応（まだなら undefined）
	const myReply = notice.replies.find((reply) => reply.isMine);
	return (
		<div className={styles.notice}>
			{/* 「新着」の印はカードの右上に少しはみ出して出す */}
			<div className={newBadgeStyles.wrapper}>
				<div
					className={`${styles.card} ${notice.isRead ? "" : newBadgeStyles.newCard}`}
				>
					<MemberAvatar
						name={notice.memberName}
						iconUrl={notice.iconUrl}
						gender={notice.gender}
						size="small"
					/>
					<div className={styles.body}>
						<div className={styles.top}>
							<span className={styles.name}>{notice.memberName}</span>
							<time className={styles.time} dateTime={notice.postedAt}>
								{formatMinutes(minutesOfDay(new Date(notice.postedAt)))}
							</time>
						</div>
						<p className={styles.message}>{notice.message}</p>
					</div>
					{/* 自分の連絡には「削除する」 */}
					{onDelete && notice.isMine && (
						<SquareButton
							icon={trash}
							label="削除する"
							color="danger"
							onClick={() => onDelete(notice)}
						/>
					)}
					{/* 自分がもう反応していたら「反応を消す」、まだなら「反応する」 */}
					{onReact &&
						!notice.isMine &&
						(myReply ? (
							<SquareButton
								icon={closeCircle}
								label="反応を消す"
								color="medium"
								onClick={() => onRemoveReact?.(notice, myReply)}
							/>
						) : (
							<SquareButton
								icon={happy}
								label="反応する"
								onClick={() => onReact(notice)}
							/>
						))}
				</div>
				{!notice.isRead && <NewBadge />}
			</div>

			{/* この連絡への返答（右に寄せて、矢印で返答だとわかるようにする。自分の返答は色を変える） */}
			{notice.replies.map((reply) => (
				<div
					key={reply.id}
					className={`${styles.reply} ${reply.isMine ? styles.replyMine : ""}`}
				>
					<IonIcon icon={returnDownForward} aria-hidden="true" />
					<span>
						<strong>{reply.memberName}</strong>：{reply.message}
					</span>
				</div>
			))}
		</div>
	);
};

export default NoticeCard;
