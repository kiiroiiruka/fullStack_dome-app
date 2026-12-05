//追加の連絡1つ分のカード（連絡した人・時刻・内容と、その連絡への返答）
// ※「反応する」ボタンを押したあとの処理はまだ作っていない
import { IonButton, IonIcon } from "@ionic/react";
import { returnDownForward } from "ionicons/icons";
import type { Notice } from "@/api/schedule"; //連絡1つ分の型
import MemberAvatar from "@/components/avatar/MemberAvatar"; //メンバーの丸いアイコン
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
			<div className={styles.card}>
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
					<IonButton
						size="small"
						className={styles.react}
						onClick={() => onReact(notice)}
					>
						反応する
					</IonButton>
				)}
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
