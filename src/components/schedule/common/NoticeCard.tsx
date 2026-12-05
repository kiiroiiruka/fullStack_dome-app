//追加の連絡1つ分のカード（連絡した人・時刻・内容と、その連絡への返答）
// まだ読んでいない連絡には、右上に「新着」の印を付ける
// 「反応する」ボタンは、押しやすいよう右側に大きめの正方形で出す。「新着」の印は、その右上の角に少し重ねて出す
// ※「反応する」ボタンを押したあとの処理はまだ作っていない
import { IonButton, IonIcon } from "@ionic/react";
import { happy, returnDownForward } from "ionicons/icons";
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
import NewBadge, {
	newBadgeStyles,
} from "@/components/schedule/common/NewBadge"; //「新着」の赤い丸
import { formatMinutes, minutesOfDay } from "@/utils/time"; //時刻の計算
import styles from "./NoticeCard.module.css";

//型
type Props = {
	notice: Notice; // 連絡1つ分
	onReact?: (notice: Notice) => void; // 「反応する」を押したとき（省略するとボタンを出さない）
};

//関数
const NoticeCard = ({ notice, onReact }: Props) => {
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
					{onReact && (
						<IonButton className={styles.react} onClick={() => onReact(notice)}>
							{/* アイコンの下に文字を置く */}
							<span className={styles.reactInner}>
								<IonIcon icon={happy} aria-hidden="true" />
								<span>反応する</span>
							</span>
						</IonButton>
					)}
				</div>
				{!notice.isRead && <NewBadge />}
			</div>

			{/* この連絡への返答（右に寄せて、矢印で返答だとわかるようにする） */}
			{notice.replies.map((reply) => (
				<div key={reply.memberName} className={styles.reply}>
					<IonIcon icon={returnDownForward} aria-hidden="true" />
					<span>
						<strong>{reply.memberName}</strong> から返答
					</span>
				</div>
			))}
		</div>
	);
};

export default NoticeCard;
